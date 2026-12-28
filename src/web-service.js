const json = (data, status=200) => new Response(JSON.stringify(data), {
  status, headers: {'Content-Type':'application/json'}
});
let knowledgePromise;
function knowledge() {
  knowledgePromise ??= fetch('./knowledge-index.json').then(r => {
    if (!r.ok) throw Error('知识索引暂不可用');
    return r.json();
  });
  return knowledgePromise;
}
function grams(value) {
  const chars = Array.from(String(value||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' '));
  const result = new Set();
  for (let i=0;i<chars.length-1;i++) {
    const pair=chars[i]+chars[i+1];
    if (!pair.includes(' ')) result.add(pair);
  }
  return result;
}
const stats = chunks => ({configured:true,chunks,vectors:0,mode:'keyword'});
async function retrieve({question='',archive,step}) {
  const chunks = await knowledge();
  const query = [...grams(question)];
  if (!query.length && !archive) return {results:[],mode:'keyword',stats:stats(chunks.length)};
  const documents = chunks.map(item => {
    const title = grams(item.title), text = grams(item.text);
    const matched = query.filter(pair=>text.has(pair)||title.has(pair));
    const titleMatch = matched.filter(pair=>title.has(pair)).length;
    let score=(matched.length+titleMatch)/(2*Math.max(1,query.length));
    if (archive && item.archive===archive) score+=.35;
    if (step!=null && item.archive===archive && item.step===step) score+=.2;
    return {...item,score};
  });
  return {
    results:documents.filter(item=>item.score>=.15).sort((a,b)=>b.score-a.score).slice(0,5),
    mode:'keyword',stats:stats(chunks.length)
  };
}

export async function apiFetch(path, options={}) {
  const route=path.split('?')[0];
  try {
    if (route==='/api/rag-status') return json(stats((await knowledge()).length));
    if (route==='/api/rag-search') return json(await retrieve(JSON.parse(options.body||'{}')));
    if (route==='/api/assistant-config') return json({configured:false,cloud:{configured:false}});
    if (route==='/api/tts-status'||route==='/api/asr-status') return json({ready:false});
    return json({error:'当前网页版尚未接通该云端服务。'},503);
  } catch(error) {
    return json({error:error.message||'服务暂不可用'},503);
  }
}
