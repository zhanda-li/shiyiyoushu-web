export const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
export const href=(page,id='',params={})=>'#/'+page+(id?'/'+id:'')+(Object.keys(params).length?'?'+new URLSearchParams(params):'');
export const arrow='<span aria-hidden="true">→</span>';
export const selected=(value,expected)=>value===expected?' selected':'';
export const currency=value=>'¥'+Number(value).toLocaleString('zh-CN');
export const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
export const shortDate=value=>String(value||'').slice(0,10);
export const formData=form=>Object.fromEntries(new FormData(form));
export const field=(label,name,value='',type='text',required=false,placeholder='')=>`<label class="x-field"><span>${esc(label)}${required?' *':''}</span><input type="${type}" name="${name}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${required?'required':''}></label>`;
export const textarea=(label,name,value='',required=false,placeholder='')=>`<label class="x-field wide"><span>${esc(label)}${required?' *':''}</span><textarea name="${name}" rows="3" placeholder="${esc(placeholder)}" ${required?'required':''}>${esc(value)}</textarea></label>`;
export const selectField=(label,name,values,value='',required=true)=>`<label class="x-field"><span>${esc(label)}${required?' *':''}</span><select name="${name}" ${required?'required':''}>${values.map(item=>{const v=typeof item==='string'?item:item.value,t=typeof item==='string'?item:item.label;return `<option value="${esc(v)}"${selected(v,value)}>${esc(t)}</option>`;}).join('')}</select></label>`;
export function intro(label,title,description,extra=''){return `<div class="page-intro wrap platform-intro"><div><div class="eyebrow"><i></i>${esc(label)}</div><h1>${esc(title)}</h1><p>${esc(description)}</p></div>${extra}</div>`;}
export function heading(title,text='',target='',label='查看全部'){return `<div class="section-head platform-head"><div><h2>${esc(title)}</h2>${text?'<p>'+esc(text)+'</p>':''}</div>${target?`<a class="line-link" href="${target}">${esc(label)} ${arrow}</a>`:''}</div>`;}
export function empty(title,description='',link='',text='开始探索'){return `<div class="empty compact-empty"><h3>${esc(title)}</h3>${description?`<p>${esc(description)}</p>`:''}${link?`<a class="button secondary" href="${link}">${esc(text)} ${arrow}</a>`:''}</div>`;}
export function download(name,content,type='application/json'){const value=typeof content==='string'?content:JSON.stringify(content,null,2);if(window.ShiyiNative){const bytes=new TextEncoder().encode(value);let binary='';for(const b of bytes)binary+=String.fromCharCode(b);window.ShiyiNative.saveFile(name,btoa(binary),type);return;}const blob=new Blob([value],{type});const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}

