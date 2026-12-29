import {apiFetch} from '../web-service.js';
import {telemetryHeaders} from './persistence.js';
import {speechText} from './speech-text.js';
import {listenLocal,stopRecording} from './local-speech.js';
import {archives} from '../archives.js';
import {experiences,stories,translations,heritageReference} from '../platform-data.js';
import {venues} from '../knowledge-data.js';
import {esc,href,arrow,intro,empty} from './shared.js';
const aliases={lanzhou:['兰州','牛肉面','拉面','抻拉'],duck:['烤鸭','挂炉'],xiaolong:['小笼包','小笼馒头','南翔','小笼'],knife:['刀削面','削面'],wok:['炒锅','炒制','翻炒','锅气'],peng:['彭州','挤压面'],mapo:['麻婆豆腐','麻婆'],yunnan:['云南米线','蒙自','过桥米线','米线'],dimsum:['广式点心','早茶','茶点'],zongzi:['粽子','端午'],mooncake:['月饼','中秋'],dumpling:['水饺','包饺子'],tangyuan:['汤圆','元宵'],shumai:['烧卖','烧麦'],kungpao:['宫保鸡丁','宫保'],hotpot:['火锅'],'fried-rice':['炒饭','扬州炒饭']};

export const quickQuestions=['上海本帮菜，周末半天，帮我安排美食体验','我有豆腐和鸡蛋，可以做哪些菜？','帮我制定三天拉面学习计划','播放粽子第2步制作视频','兰州拉面和刀削面有什么不同？','怎么判断炒制的火候？','有哪些可以预约的研学体验？','中餐什么时候列入世界非遗名录？','如何给餐厅建立数字档案？'];
let intentModel=null,modelInfo={configured:false},ragInfo={configured:false,chunks:0,vectors:0},offlineRecognition=false,voiceAudio=null,voiceRequest=null,voiceAudioUrl=null;
export async function initializeAssistant(){
 try{const response=await fetch('./assistant-model.json');if(response.ok)intentModel=await response.json();}catch{}
 try{const response=await apiFetch('/api/assistant-config');if(response.ok)modelInfo=await response.json();}catch{}
 try{const response=await apiFetch('/api/rag-status');if(response.ok)ragInfo=await response.json();}catch{}

 try{const status=await apiFetch('/api/asr-status').then(r=>r.json());offlineRecognition=Boolean(status.ready);}catch{} return {intentModel,modelInfo};
}
export function getModelInfo(){return {trained:intentModel,external:modelInfo,rag:ragInfo};}
export function predict(question){
 if(!intentModel)return 'archive';const m=intentModel, text=question.toLowerCase().replace(/\s+/g,' '),chars=[...text],counts=new Map();
 for(let i=0;i<chars.length;i++)for(let n=1;n<=3&&i+n<=chars.length;n++){const key=chars.slice(i,i+n).join(''),ind=m.vocabulary[key];if(ind!==undefined)counts.set(ind,(counts.get(ind)||0)+1);}
 const values=[...counts].map(([i,count])=>[i,(1+Math.log(count))*m.idf[i]]);const norm=Math.sqrt(values.reduce((sum,[,value])=>sum+value*value,0))||1;
 const scores=m.weights.map((weight,k)=>values.reduce((sum,[i,value])=>sum+weight[i]*value/norm,m.bias[k]));
 return m.labels[scores.indexOf(Math.max(...scores))]||'archive';
}
export function rank(query){const q=query.toLowerCase().replace(/[\s，。？！、,.?!]/g,'');return archives.map(a=>{
 const names=[a.short,a.name,...(aliases[a.id]||[])].map(v=>v.toLowerCase()).filter(v=>v.length>1);const matches=names.filter(n=>q.includes(n));let score=matches.reduce((sum,n)=>sum+n.length*3,0);if(q.includes(a.region)&&a.region!=='通用')score+=4;if(q.includes(a.cuisine))score+=3;
 if(!score&&q.length>=4){for(let i=0;i<q.length-1;i++){const pair=q.slice(i,i+2);if(names.some(n=>n.includes(pair)))score+=0.7;}}
 return {a,score};}).filter(x=>x.score>=3).sort((a,b)=>b.score-a.score).map(x=>x.a);}
const action=(label,url)=>({label,url});
function archiveLinks(a){return [action('查看技艺档案',href('detail',a.id)),action('进入数字工坊',href('workshop',a.id)),action('寻找相关体验',href('market','',{archive:a.id}))];}
function classify(question,matched){const q=question.toLowerCase();if(/视频.*(分析|评价)|分析.*(动作|练习视频)/.test(q))return 'motion';if(/怎样判断|如何判断|怎么判断|判断依据|注意什么|常见问题|火候/.test(q)&&!/模拟|学习计划/.test(q))return 'judgment';if(/申遗|人类非遗|联合国教科文组织|世界非遗/.test(q)&&/中餐|中国菜/.test(q))return 'heritage';if(/对比|比较|区别|对照|不同/.test(q)&&matched.length>=2)return 'compare';return predict(question);}
export function answerFor(question,previous=[],ctx={}){
 const matched=rank(question),last=[...previous].reverse().find(entry=>entry.archive),contextArchive=last?archives.find(a=>a.id===last.archive):null;
 const followup=/^(那|它|这个|刚才|继续|如何|怎么|为什么|下一步|上一步|还有|可以).{0,30}$/.test(question)||/这门技艺|那个|该工序|这项/.test(question);
 const route=ctx.getRoute?.(),currentArchive=route?.page==='workshop'?archives.find(x=>x.id===route.id):null;const a=matched[0]||(followup?(currentArchive||contextArchive):null),intent=classify(question,matched);
 let body,links=[],category,archive=a?.id||null;
 const ingredientQuery=/食材|手头|家里有|冰箱|可以做|能做|搭配|有什么原料/.test(question);
 const ingredientNames=[...new Set(archives.flatMap(a=>a.ingredients||[]))].filter(x=>x.length>=2&&question.includes(x));
 if(ingredientQuery&&ingredientNames.length&&/推荐|有哪些|什么菜|可以做|能做|做哪些/.test(question)){
  const options=archives.map(a=>({a,common:(a.ingredients||[]).filter(x=>ingredientNames.includes(x))})).filter(x=>x.common.length).sort((a,b)=>b.common.length-a.common.length).slice(0,4);
  category='食材适配';body='有 '+ingredientNames.join('、')+' 的话，可以从这些技艺档案里选择：\n'+options.map(({a,common})=>a.short+' · 可利用 '+common.join('、')+'，主要食材：'+a.ingredients.join('、')).join('\n')+'\n看一下需要补充的原料，再进入对应工坊。';links=options.map(({a})=>action(a.short+' · 制作工坊',href('workshop',a.id)));archive=options[0]?.a.id||null;
 }else if(intent==='heritage'){
  category='文化背景';body='2026年，“中餐——中国人关于食物烹饪及享用的知识和实践”列入联合国教科文组织人类非物质文化遗产代表作名录。\n这项遗产包含食材选择、加工、组配、烹调与分享等知识和实践。平台记录的具体地方技艺仍保留各自的名录状态。';links=[action('阅读中餐非遗故事',href('story','heritage')),action('联合国教科文组织名录',heritageReference.unesco)];
 }else if(intent==='graph'){
  category='文化知识关系';body=a?a.name+'与'+a.region+'、'+a.cuisine+'、'+(a.ingredients||[]).join('、')+'以及'+(a.tools||[]).join('、')+'相关。一起打开图谱探索这些关联。':'从地域、菜系、食材、器具、技法和文化故事探索关联实体。';links=[action('查看知识图谱',href('graph','',a?{dish:a.id}:{}))];
 }else if(intent==='venue'){
  const places=venues.filter(v=>question.includes(v.region)||a&&v.archives.includes(a.id));const items=(places.length?places:venues).slice(0,4);category='真实文化场所';body=items.map(v=>v.name+' · '+v.city+'。'+v.description).join('\n');links=[action('查看场所与官方资料',href('venues','',places.length?{region:places[0].region}:{})),...items.map(v=>action(v.name,v.source))];
 }else if(['recognition','motion','creative','learning_plan','simulator'].includes(intent)&&!a){
  const tools={recognition:['美食图像识别','recognize','上传照片后，本地图像模型会返回相似候选。确认菜品可继续查询文化、技艺和学习内容。'],motion:['视频动作辅助分析','motion','上传清晰的烹饪练习视频，观察手腕轨迹和肘部角度，结合实际工坊内容复盘。'],creative:['数字文创','creative','从真实档案选择文化主题，生成可导出的海报和明信片。'],learning_plan:['学习计划','learning-plan','根据你已完成的工序、学习水平和可用时间生成研习安排。'],simulator:['互动工坊','simulator','可以练习捏褶、火候阶段、刀工间距和复合味型。']};const t=tools[intent];category=t[0];body=t[2];links=[action('打开'+t[0],href(t[1]))];
 }else if(intent==='merchant'){
  category='产业服务';body='可以先在产业共创中心保存商家入驻资料，再选择技艺模板生成结构化工序档案。每个工序可记录操作、关键动作、状态判断、问题及原始影像地址。保存后可预览和导出，之后还可以生成推广方案。';links=[action('商家入驻',href('industry','',{tab:'merchant'})),action('创建数字档案',href('industry','',{tab:'archive',...(archive?{archive}:{})})),action('内容推广',href('industry','',{tab:'promotion'}))];
 }else if(intent==='brand'){
  category='品牌合作';body='平台目前设计了节令食礼、地域食艺体验季及手艺与器物三个联名主题方案。品牌可以选择相关技艺和主题，登记合作需求，形成待验证的共创方案。';links=[action('品牌联名方案',href('brand')),action('产业内容推广',href('industry','',{tab:'promotion'}))];
 }else if(intent==='booking'){
  category='体验推荐';const specifically=a?experiences.filter(x=>x.archive===a.id):[];const regionMatches=experiences.filter(x=>question.includes(x.region));const items=(specifically.length?specifically:regionMatches.length?regionMatches:experiences).slice(0,3);
  body='可以从以下体验方案开始了解：\n'+items.map(item=>`· ${item.title}｜${item.region}｜${item.duration}分钟｜参考试算 ¥${item.price}/人`).join('\n')+'\n选择日期和人数后可保存本地预约意向，实际排期与付款尚未接入。';links=items.map(item=>action(item.title,href('experience',item.id)));links.push(action('浏览全部体验',href('market')));
 }else if(intent==='compare'){
  category='技法对照';const left=a||archives.find(x=>x.id==='lanzhou');const second=matched.find(x=>x.id!==left.id)||archives.find(x=>x.id===(left.id==='knife'?'lanzhou':left.category==='面食制艺'?'knife':'wok')&&x.id!==left.id)||archives.find(x=>x.id==='xiaolong');archive=left.id;
  body=`${left.short}：${left.description}\n${second.short}：${second.description}\n可以在技法对照台分别选择两项工序，比较工具、动作和状态判断，也能进入对应学习环节记录视频时间点。`;links=[action('打开技法对照台',href('compare','',{left:left.id,right:second.id})),action(left.short,href('detail',left.id)),action(second.short,href('detail',second.id))];
 }else if(intent==='world'){
  category='国际传播';if(a&&translations[a.id]){const t=translations[a.id];body=`${a.name}\n${t[0]}\n${t[1]}\n这张双语技艺卡可以进一步进入对应档案和体验方案。`;links=[action('打开双语文化卡片',href('world','',{dish:a.id,lang:'en'})),...archiveLinks(a).slice(0,1)];}else{body='国际文化传播页面提供中英双语技艺介绍，可选择菜式、切换语言并复制或导出文化卡片。请告诉我你希望介绍哪一种食物。';links=[action('浏览国际文化卡片',href('world'))];}
 }else if(/有哪些|哪些|特色|代表|介绍|文化/.test(question)&&!matched.some(v=>question.includes(v.short)||question.includes(v.name))&&archives.some(v=>v.region!=='通用'&&question.includes(v.region))){
  const region=archives.find(v=>v.region!=='通用'&&question.includes(v.region)).region,items=archives.filter(v=>v.region===region),places=venues.filter(v=>v.region===region);category='地域文化';body=region+'的食艺档案包括 '+items.map(v=>v.short+'（'+v.category+'）').join('、')+'。'+(places.length?'\n可进一步探索真实场所：'+places.map(v=>v.name).join('、')+'。':'');links=[action('打开地域文化地图',href('regions','',{region})),...items.slice(0,4).map(v=>action(v.short,href('detail',v.id))),action('规划当地食艺体验',href('tour','',{region}))];
 }else if(a){
  archive=a.id;
  if(intent==='process'){
   category='制作工序';body=`${a.name}共有 ${a.steps.length} 个观察环节：\n`+a.steps.map((s,i)=>`${i+1}. ${s.name}：${s.action}\n   动作要点：${s.key}`).join('\n')+'\n可以进入数字工坊逐步学习并添加观察记录。';links=archiveLinks(a);
  }else if(intent==='judgment'){
   category='状态判断';const preferred=a.steps.filter(s=>question.includes(s.name)||s.name.split(/[与和及]/).some(part=>part.length>=2&&question.includes(part)));const currentStep=currentArchive?.id===a.id?Number(route.params.get('step')||0):-1;const steps=preferred.length?preferred:currentStep>=0&&a.steps[currentStep]?[a.steps[currentStep]]:a.steps;body=`观察${a.short}时，可以关注以下状态：\n`+steps.map(s=>`· ${s.name}：${s.judgment}\n  常见问题：${s.issue}`).join('\n')+'\n具体操作标准需结合实际食材和专业教学情境。';links=archiveLinks(a);
  }else if(intent==='story'){
   category='文化故事';body=`${a.name}\n${a.background}`;const story=stories.find(s=>s.archives.includes(a.id));links=[...(story?[action(story.title,href('story',story.id))]:[]),...archiveLinks(a)];
  }else{category='技艺档案';body=`${a.name} · ${a.region} · ${a.cuisine}\n${a.description}\n${a.background}\n主要观察点：${a.skills.join('、')}。`;links=archiveLinks(a);}
  if(a.reference?.url)links.push(action('档案参考资料',a.reference.url));
 }else{
  category='继续交流';body='我需要更明确的技艺或体验主题，才能从本地资料中找到准确的内容。可以告诉我食物名称、制作动作、地域，或你想了解的研学活动。例如“蒙自过桥米线有哪些工序”“怎样判断炒饭火候”。';links=[action('浏览技艺档案',href('archives')),action('查看食艺故事',href('stories')),action('查看体验活动',href('market'))];
 }
 const sources=[];const record=archives.find(x=>x.id===archive);
 if(record){if(record.reference?.url)sources.push({title:record.reference.title,url:record.reference.url});for(const id of [record.image,record.fullVideo]){const m=ctx.media?.[id];if(m?.source)sources.push({title:m.title,url:m.source});}}
 const docs=(ctx.getKnowledge?.()||[]).filter(d=>{const t=(d.title||'')+' '+(d.text||d.content||'');return (d.title&&question.includes(d.title))||(record&&(d.archive===record.id||d.archives?.includes(record.id)||t.includes(record.short)));}).slice(0,3);
 for(const d of docs){const content=d.text||d.content||'';if(content&&d.title&&question.includes(d.title))body+='\n知识库补充：'+String(content).slice(0,450);if(d.source)sources.push({title:d.title||'知识库资料',url:d.source});}
 return {question,category,body,links,archive,sources:[...new Map(sources.filter(x=>typeof x.url==='string').map(x=>[x.url,x])).values()],mode:'本地意图模型 · 知识库检索',createdAt:new Date().toISOString()};
}
function attachRetrieval(answer,retrieval){
 if(!retrieval?.results?.length)return answer;
 const hits=retrieval.results.slice(0,5);ragInfo=retrieval.stats||ragInfo;
 const evidence=hits.map((c,i)=>({number:i+1,title:c.title,text:c.text.slice(0,280),url:c.url,source:c.source,sourceTitle:c.sourceTitle,archive:c.archive,step:c.step,type:c.type,segment:c.segment}));
 const sources=[...(answer.sources||[]),...hits.filter(c=>c.source).map(c=>({title:c.sourceTitle||c.title,url:c.source}))];
 const top=hits[0],confident=top.score>=.45;
 let result={...answer,sources:[...new Map(sources.map(c=>[c.url,c])).values()],evidence,retrievalMode:retrieval.mode,trace:[{name:'领域知识检索',detail:retrieval.mode==='bge+bm25'?'BGE 语义向量与关键词混合检索':'关键词检索'},{name:'证据定位',detail:hits.length+' 条关联资料'}],mode:retrieval.mode==='bge+bm25'?'领域知识库 · 语义与关键词混合检索':'领域知识库 · 关键词检索'};
 if((answer.category==='继续交流'||!answer.archive&&top.score>=.75)&&confident&&answer.question.length>=3){
  const record=archives.find(a=>a.id===top.archive);
  const links=[...(top.url?[action(top.title,top.url)]:[]),...(record?archiveLinks(record):[])];
  result={...result,category:top.type||'美食知识',archive:record?.id||null,body:top.text,links};
 }
 return result;
}
export async function generateAnswer(question,previous,mode,ctx={}){
 const answer=answerFor(question,previous,ctx),route=ctx.getRoute?.();
 const casual=/^(你是谁|你叫什么|你好|嗨|哈喽|想吃|想不想|在吗|你好吗|谢谢|早安|晚安|干嘛呢|你在干嘛|你在做什么|吃了吗|想我吗)/.test(question);
 if(casual&&!modelInfo.cloud?.configured){
  const replies=[
   [/^(你是谁|你叫什么)/,'我是小食匠，食艺有数的研习伙伴。你可以和我聊天，也可以问我食物、做法和中餐文化。'],
   [/^(想吃|想不想)/,'听起来很香呀！是什么美食？给我看看，我们一起了解它的做法。'],
   [/^谢谢/,'不客气，随时来找小食匠。'],
   [/^晚安/,'晚安，祝你今晚做个好梦。'],
   [/^早安/,'早安！今天想研究什么美食？'],
   [/^(你好吗|在吗)/,'我在呀，有什么想聊的？'],
   [/^(干嘛呢|你在干嘛|你在做什么)/,'在这里等你呀。今天想聊点什么？'],
   [/^(你好|嗨|哈喽)/,'你好呀，我是小食匠。今天吃了什么好吃的？']
  ];
  const reply=replies.find(([pattern])=>pattern.test(question));
  if(reply)return {...answer,category:'日常交流',body:reply[1],links:[],sources:[],archive:null,mode:'本地日常回应',success:true};
 }
 const resolved=casual&&modelInfo.cloud?.configured?'cloud-llm':mode;
 const history=previous.slice(-4).flatMap(entry=>[{role:'user',content:String(entry.question||'').slice(0,600)},{role:'assistant',content:String(entry.body||'').slice(0,600)}]);
 const payload={question,evidence:resolved==='cloud-llm'?'':answer.body,archive:casual?null:answer.archive||null,step:route?.page==='workshop'&&route.id===answer.archive?Number(route.params.get('step')||0):undefined,history,task:casual?'general_dialogue':'knowledge_answer'};
 if((resolved==='local-llm'&&modelInfo.configured)||(resolved==='cloud-llm'&&modelInfo.cloud?.configured)){
  try{
   const response=await apiFetch('/api/assistant-answer',{method:'POST',headers:{'Content-Type':'application/json',...telemetryHeaders()},body:JSON.stringify({...payload,mode:resolved}),signal:AbortSignal.timeout(110000)});
   const data=await response.json();if(!response.ok||!data.answer)throw Error(data.error||'模型未返回有效回答');
   const matched=data.retrieval?.results?.length>0;const grounded=matched?attachRetrieval(answer,data.retrieval):{...answer,links:[],sources:[],archive:null,category:casual?'日常交流':'美食问答'};
   return {...grounded,body:data.answer,success:true,model:data.model||'',trace:[...(grounded.trace||[]),{name:'生成答复',detail:resolved==='cloud-llm'?(data.model||modelInfo.cloud.model):'本地 Qwen'}],mode:resolved==='cloud-llm'?(data.model||modelInfo.cloud.model)+' · 小食匠':'Qwen 本地推理 · 中餐知识检索增强'};
  }catch(error){return {...answer,category:'服务暂时不可用',body:'云端暂未返回回答，请稍后重试。'+(error.message?' '+error.message:''),success:false,links:[],sources:[],mode:'实际服务状态'};}
 }
 try{const response=await apiFetch('/api/rag-search',{method:'POST',headers:{'Content-Type':'application/json',...telemetryHeaders()},body:JSON.stringify({question,archive:payload.archive,step:payload.step}),signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('索引暂不可用');return {...attachRetrieval(answer,await response.json()),success:true};}catch{return {...answer,success:false};}
}
export function spokenAnswer(entry){return speechText(entry.body);}
function avatar(){return `<span class="agent-avatar"><img src="./media/assistant-mascot.png" alt="小食匠"></span>`;}
export function assistantPage(ctx){const {trained,external,rag}=getModelInfo();return `<main class="inner-page assistant-page">${intro('生态拓展层 / AI AGENT','与小食匠聊中餐','你的中餐文化与技艺研习小助手，帮助查询档案、理解动作、寻找体验并继续学习。')}<section class="wrap agent-layout"><aside class="agent-profile"><div class="agent-mascot-large">${ctx.state.agent3d?`<model-viewer id="assistant-model" src="./models/xiaoshijiang.glb" loading="eager" poster="./media/assistant-mascot.png" camera-controls animation-name="小食匠问候与表情" exposure="0.82" environment-image="neutral" alt="小食匠三维动作角色"></model-viewer>`:'<img src="./media/assistant-mascot.png" alt="原创食艺小助手形象">'}</div><div class="agent-profile-info"><span class="agent-live"><i></i> 小食匠 · ${external.cloud?.configured?'在线研习伙伴':'本地在线'}</span><h2>你好，我是小食匠。</h2><p>日常聊天、食物识别、制作知识与文化体验都可以问我。</p><div class="agent-model"><b>中餐垂直智能体</b><span>本地知识检索 · 任务规划 · 多模态工具</span></div><button type="button" class="button secondary" id="agent-3d-toggle">${ctx.state.agent3d?'切换角色渲染':'开启 3D 互动'}</button><label class="x-field"><span>小食匠声音</span><select id="voice-style" disabled aria-label="小程序原声"><option value="99" selected>小食匠 · 原声男声</option></select>
</label><label class="x-field"><span>说话速度</span><select id="voice-speed"><option value="0.95" ${ctx.state.voiceSpeed===0.95?'selected':''}>从容</option><option value="1.05" ${ctx.state.voiceSpeed===1.05?'selected':''}>正常语速</option><option value="1.15" ${ctx.state.voiceSpeed===1.15?'selected':''}>更快一点</option></select></label><button type="button" class="button secondary" id="voice-preview">▶ 试听小食匠声音</button><a class="line-link" href="#/mascot">角色三视图与设计 ${arrow}</a><details class="agent-details"><summary>了解本地模型</summary><p>使用本地自训意图识别、结构化技艺知识，以及 BGE 语义向量与 BM25 关键词混合检索。${external.configured?'已配置本地 Qwen 生成模型，可切换知识检索增强模式。':'本地大模型生成服务可安装后选用。'}</p>${external.public?'':'<a class="line-link" href="#/admin?tab=agent">云端模型配置 →</a>'}</details></div></aside><section class="agent-chat"><div class="agent-chat-header"><div><b>小食匠</b><span id="agent-status">准备交流</span></div><div><button class="button secondary" id="agent-clear">清空对话</button><button class="button secondary" id="voice-stop" title="停止朗读">停止语音</button></div></div><div class="chat-messages" id="chat-messages"><div class="chat-row agent-row">${avatar()}<div class="chat-bubble"><b>你好！</b><p>今天想聊什么？你也可以发一张美食照片或一段练习视频，让我帮你看看。</p></div></div>${ctx.state.chat.map((entry,index)=>`<div class="chat-row user-row"><div class="chat-bubble">${esc(entry.question)}</div><span class="user-avatar">我</span></div><div class="chat-row agent-row">${avatar()}<article class="chat-bubble answer-bubble"><div class="answer-meta"><b>${esc(entry.category)}</b><button type="button" class="plain-link" data-speak-answer="${index}">▶ 朗读</button></div><p>${esc(entry.body)}</p><div class="answer-links">${entry.links.map(l=>`<a href="${esc(l.url)}" ${l.url.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':''}>${esc(l.label)} ${arrow}</a>`).join('')}</div><small>${esc(entry.mode)}</small>${entry.trace?.length?`<div class="agent-trace">${entry.trace.map(t=>`<span><i>✓</i><b>${esc(t.name)}</b><small>${esc(t.detail)}</small></span>`).join('')}</div>`:''}${entry.sources?.length?`<details class="agent-details"><summary>资料依据</summary>${entry.sources.filter(m=>/^https?:\/\//.test(m.url)).map(m=>`<a class="line-link" href="${esc(m.url)}" target="_blank" rel="noopener">${esc(m.title)} ↗</a>`).join('')}</details>`:''}${entry.evidence?.length?`<details class="agent-details agent-evidence"><summary>检索证据 · ${entry.evidence.length} 条</summary>${entry.evidence.map(c=>`<article><b>[${c.number}] ${esc(c.title)}</b>${c.segment?`<small>工序视频 ${Math.floor(c.segment.start)}–${Math.floor(c.segment.end)} 秒</small>`:''}<p>${esc(c.text)}</p><a class="line-link" href="${esc(c.url)}">查看对应资料 →</a>${c.source&&/^https?:\/\//.test(c.source)?`<a class="line-link" href="${esc(c.source)}" target="_blank" rel="noopener">来源 ↗</a>`:''}</article>`).join('')}</details>`:''}</article></div>`).join('')}</div><div class="agent-tools"><label class="agent-attachment" for="agent-photo">＋ 上传美食照片<input class="sr-only" id="agent-photo" type="file" accept="image/*"></label><label class="agent-attachment" for="agent-video">＋ 上传练习视频<input class="sr-only" id="agent-video" type="file" accept="video/*"></label><a href="#/recognize">看图识食艺 →</a><a href="#/motion">动作分析 →</a><a href="#/graph">查知识关系 →</a><a href="#/tour">规划文化体验 →</a><a href="#/learning-plan">生成研习计划 →</a><a href="#/creative">创作文化作品 →</a></div><div class="quick-questions">${quickQuestions.map(q=>`<button data-question="${esc(q)}">${esc(q)}</button>`).join('')}</div>${ctx.state.chat.length?'<div class="agent-rating"><span>这次回答对你有帮助吗？</span>'+[1,2,3,4,5].map(r=>`<button type="button" class="button secondary" data-agent-rating="${r}">${r}</button>`).join('')+'</div>':''}<form id="assistant-form"><div class="chat-options"><label class="x-check"><input type="checkbox" id="voice-auto" ${ctx.state.voiceAuto?'checked':''}> 语音陪伴</label>${external.configured||external.cloud?.configured?`<select id="assistant-mode" aria-label="模型模式"><option value="retrieval"${ctx.state.assistantMode==='retrieval'?' selected':''}>快速知识检索</option>${external.configured?`<option value="local-llm"${ctx.state.assistantMode==='local-llm'?' selected':''}>本地 Qwen · RAG生成</option>`:''}${external.cloud?.configured?`<option value="cloud-llm"${ctx.state.assistantMode==='cloud-llm'?' selected':''}>云端 ${esc(external.cloud.model)} · RAG生成</option>`:''}</select>`:'<span>知识库模式 · 离线问答</span>'}</div><div class="chat-input"><button type="button" id="voice-listen" class="voice-listen" aria-label="点击麦克风说话">◉ <span>说话</span></button><input id="assistant-question" name="question" type="text" required maxlength="400" autocomplete="off" placeholder="例如：兰州拉面和刀削面有什么区别？"><button type="submit" class="button primary" id="assistant-send">发送 ${arrow}</button></div><div class="voice-hint" id="voice-hint">点击说话需授予麦克风权限，录音将送至云端转为文字。</div></form></section></section></main>`;}
let recognition=null;
// The portable and hosted pages share the original 24 kHz mini-program voice.
const welcome='你好，我是小食匠。想了解哪道菜的做法？我们可以从你感兴趣的地方开始。';
const originalRecordings={};
const replay=new Map();
let ctxAudio=null,sourceAudio=null;
function enablePlayback(){
 try{
  if(!window.AudioContext)return;
  ctxAudio??=new AudioContext();
  if(ctxAudio.state==='suspended')ctxAudio.resume().catch(()=>{});
 }catch{}
}
for(const kind of ['click','keydown'])document.addEventListener(kind,event=>{
 if(event.target?.closest?.('#assistant-question,#assistant-send,#voice-listen,#voice-preview,#visual-speak,[data-speak-answer],.assistant-page,.floating-agent,.agent-panel'))enablePlayback();
},true);
function partsOf(text){
 const parts=[];
 while(text.length>215){
  let n=215;
  const excerpt=text.slice(0,n);
  const boundary=Math.max(...['。','！','？','；','\n'].map(m=>excerpt.lastIndexOf(m)));
  if(boundary>=80)n=boundary+1;
  else {const pos=excerpt.lastIndexOf('，');if(pos>100)n=pos+1;}
  if(/[\ud800-\udbff]/.test(text[n-1]))n--;
  parts.push(text.slice(0,n));text=text.slice(n);
 }
 if(text)parts.push(text);
 return parts;
}
function hintVoice(message){
 const hint=document.querySelector('#voice-hint');
 if(hint)hint.textContent=message||('点击说话需授予麦克风权限。'+(typeof Portable==='undefined'?'语音将送至云端转为文字。':''));
}
async function originalAudio(text,speed,recording,signal){
 const key=speed+'|'+text;
 if(replay.has(key))return replay.get(key);
 if(recording){
  try{
   const r=typeof Portable!=='undefined'?await Portable.read(recording):await fetch(recording,{signal});
   if(!r.ok)throw Error('file');
   const b=await r.blob();
   if(b.size<100||/html/.test(b.type))throw Error('file');
   return b;
  }catch(e){if(signal.aborted||typeof Portable!=='undefined')throw e;}
 }
 const response=await apiFetch('/api/tts',{method:'POST',headers:{'Content-Type':'application/json',...telemetryHeaders()},body:JSON.stringify({speaker:99,speed,text}),signal});
 if(!response.ok)throw Error((await response.json().catch(()=>null))?.error||'合成未完成，请点朗读重试。');
 const b=await response.blob();
 if(b.size<=44||b.type!=='audio/wav')throw Error('原声音频没有完整收到，请点朗读重试。');
 if(replay.size>=12)replay.delete(replay.keys().next().value);
 replay.set(key,b);
 return b;
}
async function playPart(blob,rate,request){
 const signal=request.signal;
 const ensure=()=>{if(signal.aborted||voiceRequest!==request)throw new DOMException('停止朗读','AbortError')};
 ensure();
 let buffer=null;
 if(rate===1&&ctxAudio?.state==='running'){
  try{buffer=await ctxAudio.decodeAudioData(await blob.arrayBuffer())}catch{}
 }
 ensure();
 const viewer=document.querySelector('#assistant-model');
 return new Promise((resolve,reject)=>{
  const end=()=>{signal.removeEventListener('abort',end);resolve()};
  signal.addEventListener('abort',end,{once:true});
  if(buffer&&ctxAudio.state==='running'){
   const node=ctxAudio.createBufferSource();node.buffer=buffer;sourceAudio=node;
   node.connect(ctxAudio.destination);node.onended=end;node.start();viewer?.play?.();return;
  }
  voiceAudioUrl=URL.createObjectURL(blob);
  const audio=voiceAudio=new Audio(voiceAudioUrl);
  audio.playbackRate=rate;audio.preservesPitch=true;
  audio.onplaying=()=>viewer?.play?.();audio.onended=end;
  audio.onerror=()=>reject(Error('音频加载未完成，请重新点击朗读。'));
  audio.play().catch(()=>reject(Error('点击“朗读”播放原声。')));
 });
}
function releaseAudio(){
 if(sourceAudio){try{sourceAudio.stop();sourceAudio.disconnect();}catch{}sourceAudio=null;}
 if(voiceAudio){voiceAudio.pause();voiceAudio=null;}
 if(voiceAudioUrl){URL.revokeObjectURL(voiceAudioUrl);voiceAudioUrl=null;}
}
function stopNeuralVoice(){
 if(voiceRequest){voiceRequest.abort();voiceRequest=null;}
 releaseAudio();document.querySelector('#assistant-model')?.pause?.();hintVoice('');
}
export function voiceSpeak(value,notify,speaker=99,speed=1.05){
 const text=speechText(value);if(!text)return false;
 stopNeuralVoice();enablePlayback();
 const request=voiceRequest=new AbortController();
 const recording=text===welcome?'./voice/xiaoshijiang-welcome.wav':originalRecordings[text];
 const offline=typeof Portable!=='undefined';
 if(offline&&!recording){
  voiceRequest=null;hintVoice('这条回答需联网生成原声。工序讲解可直接离线收听。');
  notify('点击上方「在线问小食匠」可使用原声朗读新回答。');
  return false;
 }
 const pieces=recording?[text]:partsOf(text);
 hintVoice('正在准备小食匠原声…');
 const get=i=>originalAudio(pieces[i],speed,recording,request.signal).then(blob=>({blob}),error=>({error}));
 (async()=>{
   let pending=get(0);
   for(let i=0;i<pieces.length;i++){
    const {blob,error}=await pending;
    if(request.signal.aborted)return;
    if(error)throw error;
    if(i+1<pieces.length)pending=get(i+1);
    hintVoice('小食匠正在朗读…');
    await playPart(blob,recording?speed/1.05:1,request);
    if(request.signal.aborted)return;
    releaseAudio();
   }
   if(voiceRequest===request)stopNeuralVoice();
 })().catch(error=>{
  if(voiceRequest!==request)return;
  stopNeuralVoice();
  const message=/^.{1,60}[\u4e00-\u9fff]/.test(error.message||'')?error.message:'还没收到原声，请重新点击朗读。';
  hintVoice(message);notify(message);
 });
 return true;
}
export function voiceStop(){stopRecording();stopNeuralVoice();if(window.ShiyiNative)window.ShiyiNative.stopVoice();if(recognition){try{recognition.stop();}catch{}recognition=null;}}
export function listenToVoice(ctx){if(window.ShiyiNative){window.shiyiNativeSpeech=value=>{if(value)ctx.ask(value,true);};window.ShiyiNative.listen();return;}if(offlineRecognition&&navigator.mediaDevices?.getUserMedia){stopNeuralVoice();listenLocal(ctx);return;}const button=document.querySelector('#voice-listen'),hint=document.querySelector('#voice-hint'),input=document.querySelector('#assistant-question');const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Speech){hint.textContent='当前浏览器不支持网页语音识别，可用系统输入法语音或文字发送。';ctx.notify('未检测到浏览器语音识别接口');return;}
 if(recognition){recognition.stop();return;}
 stopNeuralVoice();const instance=new Speech();recognition=instance;instance.lang='zh-CN';instance.continuous=false;instance.interimResults=true;
 instance.onstart=()=>{button.classList.add('listening');button.innerHTML='◉ <span>正在听</span>';hint.textContent='正在聆听，请说出你的问题…';};
 instance.onresult=event=>{let transcript='';for(let i=event.resultIndex;i<event.results.length;i++)transcript+=event.results[i][0].transcript;input.value=transcript;if(event.results[event.results.length-1].isFinal&&transcript.trim()){recognition=null;instance.stop();ctx.ask(transcript.trim(),true);}};
 instance.onerror=event=>{hint.textContent=event.error==='not-allowed'?'麦克风权限不可用。手机请使用 HTTPS 或通过输入法语音输入。':'语音识别暂不可用，请重试或使用文字输入。';};
 instance.onend=()=>{if(recognition===instance)recognition=null;if(button.isConnected){button.classList.remove('listening');button.innerHTML='◉ <span>说话</span>';if(hint.textContent.includes('正在聆听'))hint.textContent='点击说话，或者直接输入文字。';}};
 try{instance.start();}catch{recognition=null;hint.textContent='麦克风无法启动，可继续文字交流。';}
}






