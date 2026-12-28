const dimension=512;
const queryPrefix='为这个句子生成表示以用于检索相关文章：';
let sessionPromise;

export function tokenIds(text,vocab){
  const words=[];
  let current='';
  const flush=()=>{if(current){words.push(current);current='';}};
  for(const char of queryPrefix+String(text)){
    const code=char.codePointAt(0);
    if(/\s/u.test(char)){flush();continue;}
    if(code===0||code===0xfffd||/\p{C}/u.test(char))continue;
    if(/\p{Unified_Ideograph}|\p{P}/u.test(char)||(code>=33&&code<=47)||(code>=58&&code<=64)||(code>=91&&code<=96)||(code>=123&&code<=126)){
      flush();words.push(char);
    }else current+=char;
  }
  flush();
  const output=[vocab['[CLS]']];
  for(const word of words){
    const chars=Array.from(word);
    if(chars.length>100){output.push(vocab['[UNK]']);continue;}
    const parts=[];
    let start=0;
    while(start<chars.length){
      let end=chars.length,id;
      for(;end>start;end--){
        const fragment=(start?'##':'')+chars.slice(start,end).join('');
        if(Object.hasOwn(vocab,fragment)){id=vocab[fragment];break;}
      }
      if(id===undefined){parts.length=0;parts.push(vocab['[UNK]']);break;}
      parts.push(id);start=end;
    }
    output.push(...parts);
  }
  return [...output.slice(0,255),vocab['[SEP]']];
}

async function openSession(base){
  const [ort,tokenizer,vectors]=await Promise.all([
    import(new URL('./vendor/ort/ort.wasm.min.mjs',base).href),
    fetch(new URL('./models/rag/tokenizer.json',base)).then(r=>{if(!r.ok)throw Error('语义分词器未加载');return r.json();}),
    fetch(new URL('./models/rag/vectors.bin',base)).then(r=>{if(!r.ok)throw Error('语义索引未加载');return r.arrayBuffer();})
  ]);
  ort.env.wasm.wasmPaths=new URL('./vendor/ort/',base).href;
  ort.env.wasm.numThreads=1;
  const model=await ort.InferenceSession.create(new URL('./models/rag/model_int8.onnx',base).href,{executionProviders:['wasm']});
  return {ort,model,vocab:tokenizer.model.vocab,vectors:new Float32Array(vectors)};
}

export async function semanticScores(question,count,base=document.baseURI){
  sessionPromise??=openSession(base).catch(err=>{sessionPromise=null;throw err;});
  const {ort,model,vocab,vectors}=await sessionPromise;
  if(vectors.length!==count*dimension)throw Error('语义索引与知识库版本不匹配');
  const ids=tokenIds(question,vocab),dims=[1,ids.length];
  const data={
    input_ids:new BigInt64Array(ids.map(BigInt)),
    attention_mask:new BigInt64Array(ids.length).fill(1n),
    token_type_ids:new BigInt64Array(ids.length)
  };
  const inputs=Object.fromEntries(model.inputNames.map(name=>[name,new ort.Tensor('int64',data[name],dims)]));
  const result=await model.run(inputs);
  const embedding=result[model.outputNames[0]].data.slice(0,dimension);
  let norm=0;
  for(const value of embedding)norm+=value*value;
  norm=Math.sqrt(norm)||1;
  const scores=[];
  for(let i=0;i<count;i++){
    let dot=0;
    for(let j=0;j<dimension;j++)dot+=embedding[j]*vectors[i*dimension+j]/norm;
    scores.push(dot);
  }
  return scores;
}
