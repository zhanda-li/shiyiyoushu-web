/** Prepare a whole utterance for speech without introducing artificial sentence breaks. */
export function speechText(value,maxLength=600){
 const text=String(value??'')
  .replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g,'$1')
  .replace(/[\[【](?:资料|来源|参考|证据)\s*\d+(?:\s*[,，、-]\s*\d+)*[\]】]/g,'')
  .replace(/https?:\/\/[^\s，。！？；、）】]+/g,'')
  .replace(/^\s*(?:#{1,6}\s+|[-*•·]\s+|\d+[.、)]\s*)/gm,'')
  .replace(/\*\*|__|\x60/g,'')
  .replace(/捏、提、转、合/g,'捏提转合')
  .replace(/\r/g,'');
 const utterance=text.split(/\n+/).map(line=>line.trim()).filter(Boolean).reduce((result,line)=>{
  if(!result)return line;
  return result+(/[。！？；，、,.!?;]$/.test(result)?'':'，')+line;
 },'').replace(/\s+/g,' ').replace(/([。！？；，、])\s+(?=[\p{Script=Han}])/gu,'$1')
  .replace(/^[，。！？；、\s]+/,'').replace(/([。！？；，、])(?:[。！？；，、])+/g,'$1').trim();
 if(utterance.length<=maxLength)return utterance;
 const complete=utterance.slice(0,maxLength);
 const boundary=Math.max(...['。','！','？','；','.','!','?'].map(mark=>complete.lastIndexOf(mark)));
 if(boundary>=maxLength*.5)return complete.slice(0,boundary+1);
 const clause=Math.max(complete.lastIndexOf('，'),complete.lastIndexOf(','));
 return clause>0?complete.slice(0,clause)+'。':complete;
}
