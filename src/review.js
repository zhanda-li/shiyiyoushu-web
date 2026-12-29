// Consent applies to future model calls in this tab only. Never upload local chat history for review.
const key='shiyi-review-v1';
let memory='',pending;
function preference(){
  try{return memory||sessionStorage.getItem(key)||'';}catch{return memory;}
}
function choice(settings=false){
  if(pending)return pending;
  const old=preference();
  if(!settings&&old)return Promise.resolve(old==='yes');
  if(typeof document==='undefined'||!document.body||!document.createElement)return Promise.resolve(false);
  const box=document.createElement('dialog');
  if(!box.showModal)return Promise.resolve(false);
  box.className='review-consent';
  box.setAttribute('aria-labelledby','review-title');
  box.innerHTML='<small>食艺有数　/　隐私选择</small><h2 id="review-title">允许站长查看问答吗？</h2>'+
    '<p>小食匠会将你的输入和必要上下文发送给云端模型。为改进回答，若你同意，本站会另行加密保存本标签页后续的提问、模型回复和匿名访客编号，供站长在 30 天内查看。</p>'+
    '<p>视觉分析只在问答记录中保存分析请求和回复，不保存原图或视频。请勿输入密码、手机号等敏感信息。</p>'+
    '<p>不保存也能使用 AI。你可以随时在页脚「问答记录设置」更改后续选择。本机聊天记录和匿名用量统计另行保留。</p>'+
    '<div class="review-actions"><button type="button" data-option="no" autofocus>不保存问答</button><button type="button" data-option="yes">同意保存问答</button></div>';
  if(settings){
    const info=document.createElement('p');
    info.textContent='当前选择　'+(old==='yes'?'同意保存问答':old==='no'?'不保存问答':'尚未选择');
    box.querySelector('h2').after(info);
  }
  document.body.append(box);
  pending=new Promise(resolve=>{
    box.addEventListener('close',()=>{
      const value=box.returnValue;
      if(value==='yes'||value==='no'){
        memory=value;
        try{sessionStorage.setItem(key,value);}catch{}
      }
      box.remove();pending=null;
      resolve(value==='yes');
    },{once:true});
    for(const btn of box.querySelectorAll('button'))btn.onclick=()=>box.close(btn.dataset.option);
    box.showModal();
  });
  return pending;
}
export async function reviewPermission(){
  try{return await choice()?'review-v1':'off';}catch{return 'off';}
}
if(typeof document!=='undefined')document.addEventListener('click',event=>{
  const button=event.target.closest?.('[data-review-settings]');
  if(button){event.preventDefault();void choice(true);}
});
