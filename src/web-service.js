import {semanticScores} from './bge-search.js';
import {reviewPermission} from './review.js';
const json = (data, status=200) => new Response(JSON.stringify(data), {
  status, headers: {'Content-Type':'application/json'}
});
let knowledgePromise;
let cloudConfigPromise;
function requestTimeout(ms){
 if(typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout==='function')return AbortSignal.timeout(ms);
 const controller=new AbortController();setTimeout(()=>controller.abort(),ms);return controller.signal;
}
function cloudConfig(){
  cloudConfigPromise??=fetch('./cloud-web-config.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
  return cloudConfigPromise;
}
function encodeBytes(bytes){
 let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));
 return btoa(s);
}
async function transferImages(payload,options){
 const encoder=new TextEncoder();
 const content=encoder.encode(JSON.stringify(payload.images));
 if(content.byteLength<65536)return null;
 if(content.length>1500000)throw Error('附件压缩后仍然过大，请裁剪照片后再试。');
 if(!crypto.subtle)throw Error('请使用 HTTPS 安全连接上传照片。');
 const batch=crypto.randomUUID(),raw=crypto.getRandomValues(new Uint8Array(32)),iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt']);
 const sealed=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(batch)},key,content));
 const size=65536,parts=Math.ceil(sealed.length/size);
 let index=0,finished=0,failed=false;
 const post=async(action,data)=>cloudRequest(action,{batch,...data},{headers:options.headers,signal:requestTimeout(20000)});
 const clear=()=>post('discard',{}).catch(()=>{});
 async function worker(){
  while(!failed&&index<parts){
   if(options.signal?.aborted)throw Error('上传时间过长，请重试。');
   const seq=index++,part=encodeBytes(sealed.subarray(seq*size,(seq+1)*size));
   const attempt=async()=>{const r=await post('part',{seq,part});if(r.seq!==seq)throw Error('分片校验失败。')};
   try{await attempt()}catch{try{await attempt()}catch(error){failed=true;throw error}}
   options.onProgress?.(++finished,parts);
  }
 }
 const results=await Promise.allSettled(Array.from({length:Math.min(3,parts)},worker));
 if(results.some(r=>r.status==='rejected')||finished!==parts){
  await clear();throw Error('附件分批传输未完成，可重试当前照片或视频。');
 }
 delete payload.images;
 Object.assign(payload,{batch,parts,bytes:content.length,key:encodeBytes(raw),nonce:encodeBytes(iv)});
 return clear;
}

async function cloudRequest(action,data,options={}){
  const config=await cloudConfig();
  if(!config?.endpoint){cloudConfigPromise=null;throw Error('未连接到网页云服务，请重试。');}
  const h=options.headers||{},payload={...data,action,profile:h['X-Shiyi-Profile'],session:h['X-Shiyi-Session'],device:h['X-Shiyi-Device']};
  if(action==='chat'||action==='visual')payload.review=await reviewPermission();
  const discard=action==='visual'?await transferImages(payload,options):null;
  try{
  const response=await fetch(config.endpoint,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),
    signal:options.signal||requestTimeout(55000)
  });
  const result=await response.json().catch(()=>({ok:false,error:'云端连接中断，请重试。'}));
  if(!response.ok||!result.ok)throw Error(result.error||'云服务暂时不可用');
  return result;
  }catch(e){if(discard)void discard();throw e;}
}
function knowledge() {
  knowledgePromise ??= fetch('./knowledge-index.json').then(r => {
    if (!r.ok) throw Error('知识索引暂不可用');
    return r.json();
  });
  return knowledgePromise;
}
function terms(value){
  const words=String(value||'').toLowerCase().match(/[\p{Script=Han}]+|[a-z0-9]+/gu)||[],out=[];
  for(const word of words){
    if(/^[a-z0-9]+$/.test(word)){out.push(word);continue;}
    const chars=Array.from(word);
    for(let i=0;i<chars.length;i++){out.push(chars[i]);if(i+1<chars.length)out.push(chars[i]+chars[i+1]);}
  }
  return out;
}
function counts(list){
  const result=new Map();
  for(const term of list)result.set(term,(result.get(term)||0)+1);
  return result;
}
let lexical;
function lexicalIndex(chunks){
  const df=new Map();
  const docs=chunks.map(item=>{
    const tokens=terms(item.title+' '+item.text),tf=counts(tokens);
    for(const term of tf.keys())df.set(term,(df.get(term)||0)+1);
    return {tf,length:tokens.length};
  });
  return {docs,df,avg:docs.reduce((sum,doc)=>sum+doc.length,0)/docs.length};
}
function bm25(query,idx,i){
  const doc=idx.docs[i],n=idx.docs.length;
  let score=0;
  for(const [term,weight] of query){
    const f=doc.tf.get(term)||0;
    if(f){const df=idx.df.get(term)||0,idf=Math.log(1+(n-df+.5)/(df+.5));
      score+=idf*f*2.2/(f+1.2*(.25+.75*doc.length/Math.max(1,idx.avg)))*Math.min(2,weight);}
  }
  return score;
}
const stats=(chunks,semantic=false)=>({configured:true,chunks,vectors:semantic?chunks:0,mode:semantic?'bge+bm25':'bm25',model:semantic?'BGE-small-zh-v1.5 INT8':'BM25'});
// A cold BGE download can take longer than the cloud answer itself. Keep
// loading the shared session for later turns, even if BM25 wins this turn.
async function rankSemantic(question,count,waitMs){
  const scores=semanticScores(question,count);
  if(waitMs==null)return scores;
  let timer;
  try{
    return await Promise.race([scores,new Promise(resolve=>{
      timer=setTimeout(()=>resolve(null),waitMs);
    })]);
  }finally{clearTimeout(timer);}
}
async function retrieve({question='',archive,step},semanticWaitMs) {
  const chunks = await knowledge();
  const query=counts(terms(question));
  if(!query.size&&!archive)return {results:[],mode:'bm25',stats:stats(chunks.length)};
  lexical??=lexicalIndex(chunks);
  let semantic=null;
  try{semantic=await rankSemantic(question,chunks.length,semanticWaitMs);}catch(error){console.info('语义模型暂未就绪，使用关键词检索',error.message);}
  const lex=chunks.map((_,i)=>bm25(query,lexical,i));
  const max=Math.max(1,...lex),foodNames=item=>[item.food,...(item.aliases||[])].filter(name=>typeof name==='string'&&name.length>1);
  const names=chunks.filter(item=>item.name&&question.includes(item.name)).map(item=>item.archive).filter(Boolean);
  const preferred=new Set(names.length?names:archive?[archive]:[]);
  const exactFoods=new Set(chunks.filter(item=>item.food&&foodNames(item).some(name=>question.includes(name))).map(item=>item.food));
  const wantStep=/步骤|工序|怎样|如何|怎么|火候|动作|判断|状态|收口|熟|揉|蒸|切|拉伸|为什么失败/.test(question);
  const documents=chunks.map((item,i)=>{
    const sim=semantic?semantic[i]:0;
    const match=preferred.has(item.archive)||item.related?.some(id=>preferred.has(id));
    let score=semantic?.length?0.5*lex[i]/max+0.5*Math.max(0,sim):lex[i]/max;
    if(item.food&&exactFoods.has(item.food))score+=.3;
    if(match)score+=.2;
    if(wantStep&&item.type==='制作工序')score+=.09;
    if(item.region&&question.includes(item.region))score+=.12;
    if(match&&step!=null&&item.step===step)score+=.15;
    return {...item,score,semantic:sim};
  });
  let ranked=documents.filter(item=>item.score>=.16).sort((a,b)=>b.score-a.score);
  if(!preferred.size&&!exactFoods.size&&!/中餐|美食|食材|技艺|烹饪|菜系|工坊|饮食|菜|面|汤|包|米|肉|厨|火候|历史|文化|节日|地方|怎么做|做法|博物馆/.test(question)&&(!semantic||ranked[0]?.semantic<.58))ranked=[];
  return {
    results:ranked.slice(0,6),mode:semantic?'bge+bm25':'bm25',stats:stats(chunks.length,Boolean(semantic))
  };
}

export async function apiFetch(path, options={}) {
  const route=path.split('?')[0];
  try {
    if (route==='/api/rag-status') return json(stats((await knowledge()).length));
    if (route==='/api/rag-search') return json(await retrieve(JSON.parse(options.body||'{}')));
    if (route==='/api/assistant-config'){
      try{
        const status=await cloudRequest('status',{});
        return json({configured:false,cloud:{configured:status.configured,model:status.model,vision:true,video:false},telemetry:status.telemetry});
      }catch{return json({configured:false,cloud:{configured:false}});}
    }
    if(route==='/api/assistant-answer'){
      const data=JSON.parse(options.body||'{}');
      const retrieval=data.task==='general_dialogue'?{results:[]}:
        await retrieve({question:data.question,archive:data.archive,step:data.step},1500);
      const evidence=retrieval.results.map(item=>item.title+'：'+item.text.slice(0,550)).join('\n');
      const result=await cloudRequest('chat',{question:data.question,history:data.history,archive:data.archive,evidence},options);
      return json({...result,retrieval});
    }
    if(route==='/api/assistant-visual'){
      const data=JSON.parse(options.body||'{}');
      const result=await cloudRequest('visual',{question:data.question,archive:data.archive,images:data.images},options);
      let retrieval={results:[]};
      try{retrieval=await retrieve({question:result.answer.slice(0,400),archive:data.archive},500);}catch{}
      return json({...result,retrieval});
    }
    if(route==='/api/events'){
      const data=JSON.parse(options.body||'{}');
      return json(await cloudRequest('events',{events:data.events},options));
    }
    if(route==='/api/tts-status'||route==='/api/asr-status')return json({ready:true});
    if(route==='/api/assistant-plan')return json(await cloudRequest('plan',{question:JSON.parse(options.body).question},options));
    if(route==='/api/tts'){
      const {text,speed}=JSON.parse(options.body);
      const result=await cloudRequest('tts',{text,speed},options);
      if(result.voice!=='longze_v3.1'||result.model!=='qwen-audio-3.1-tts-flash'||!result.wav)throw Error('未收到小食匠原声，请重试。');
      const bytes=Uint8Array.from(atob(result.wav),c=>c.charCodeAt(0));
      if(bytes.length<45||String.fromCharCode(...bytes.slice(0,4))!=='RIFF'||new DataView(bytes.buffer).getUint32(24,true)!==24000)throw Error('原声传输不完整，请重试。');
      return new Response(bytes,{headers:{'Content-Type':'audio/wav'}});
    }
    if(route==='/api/asr'){
      const bytes=new Uint8Array(options.body);let str='';
      for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384));
      return json(await cloudRequest('asr',{pcm:btoa(str)},options));
    }
    return json({error:'当前网页版尚未接通该云端服务。'},503);
  } catch(error) {
    return json({error:error.message||'服务暂不可用'},503);
  }
}
