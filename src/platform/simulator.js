import {href,esc,intro,arrow} from './shared.js';

const modes=[
 {id:'fold',title:'小笼褶皱与收口',image:'xiaolong',archive:'xiaolong',hint:'沿着面皮边缘顺时针捏褶。',goal:'让褶皱连续、均匀，并向中心收拢。'},
 {id:'pull',title:'兰州拉面',image:'lanzhou',archive:'lanzhou',hint:'按住面团两端向外拉伸。',goal:'反复对折、拉伸，观察面条数量与均匀程度。'},
 {id:'heat',title:'中餐火候',image:'wok-reference',archive:'wok',hint:'调整火力，拖动锅铲翻炒食材。',goal:'掌握预热、投料、翻炒和离火的先后关系。'},
 {id:'knife',title:'中华刀工',image:'cucumber-photo',archive:'knife',hint:'按住刀柄向下切配。',goal:'通过相同间距，完成较为均匀的食材切片。'},
 {id:'taste',title:'中国味型',image:'kungpao-photo',archive:'kungpao',hint:'调节不同味型的相对比例。',goal:'认识酸甜咸辣鲜的组合与主次。'},
 {id:'festival',title:'节庆包粽',image:'zongzi-photo',archive:'zongzi',hint:'按顺序操作叶片和糯米。',goal:'完成折叶、填米、合拢、扎束四个工序。'},
 {id:'plating',title:'中餐摆盘',image:'banquet-photo',archive:'dimsum',hint:'直接拖动盘中的食材，安排位置。',goal:'观察构图的视觉重心、对称和留白。'},
 {id:'cuisine',title:'八大菜系研习',image:'dimsum-photo',archive:'mapo',hint:'将代表美食和地方菜系匹配。',goal:'通过三道题理解地域风味与技艺。'}
];
const references={fold:'steamed-xiaolong',pull:'hand-pulling',heat:'wok-reference',knife:'cucumber-photo',taste:'kungpao-photo',festival:'zongzi-shape',plating:'banquet-photo',cuisine:'dimsum-photo'};
const referencePairs={fold:['xiaolong','steamed-xiaolong'],pull:['hand-pulling','dough-photo'],heat:['wok-reference'],knife:['cucumber-photo'],taste:['kungpao-photo'],festival:['zongzi-photo','zongzi-shape'],plating:['banquet-photo','dimsum-photo'],cuisine:['dimsum-photo','kungpao-photo']};
const stateCounts={fold:19,pull:6,heat:5,knife:9,festival:5,plating:1,taste:1};
const quiz=[
 {dish:'麻婆豆腐',photo:'mapo-pexels.jpg',clue:'麻辣鲜香 · 豆腐烧制',answer:'川菜'},
 {dish:'广式肠粉',photo:'changfen.jpg',clue:'薄米皮 · 蒸制与卷制',answer:'粤菜'},
 {dish:'糖醋鲤鱼',photo:'sweet-carp.jpg',clue:'刀工成形 · 糖醋味汁',answer:'鲁菜'}
];
let sim={};
function fresh(mode){return {mode,folds:0,pulls:0,stretch:0,heat:45,stage:-1,stirs:0,spoonAngle:.6,spacing:6,cuts:0,bladeX:60,bladeY:-45,tastes:[50,50,50,50,50],festival:-1,plateCount:6,plateMode:0,items:[],quizIndex:0,quizCorrect:0,feedback:'',drag:null,view3d:false};}
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
const pct=()=>({fold:sim.folds/18,pull:sim.pulls/5,heat:sim.stage===3?1:Math.min(.94,(Math.max(0,sim.stage+1)+Math.min(1,sim.stirs/6))/4),knife:sim.cuts/8,taste:sim.tasteDone?1:0,festival:(sim.festival+1)/4,plating:sim.plateDone?1:0,cuisine:sim.quizIndex/quiz.length}[sim.mode]||0);
function controls(mode){
 switch(mode){
 case 'fold':return '<div class="lab-control-row"><button id="sim-add" class="button primary">沿边缘捏一褶 +</button><button id="sim-reset" class="button secondary">重新开始</button></div>';
 case 'pull':return '<div class="lab-control-row"><button id="sim-pull" class="button primary">对折并拉伸一次</button><button id="sim-pull-reset" class="button secondary">重新开始</button></div>';
 case 'heat':return '<label class="x-field"><span>火力 <b id="sim-value">中火</b></span><input id="sim-heat" type="range" min="0" max="100" value="45"></label><div class="sim-buttons">'+['预热','投料','翻炒','离火'].map((v,i)=>'<button class="button secondary" data-sim-stage="'+i+'">'+v+'</button>').join('')+'</div><button id="sim-stir" class="button primary">翻动锅铲</button>';
 case 'knife':return '<label class="x-field"><span>食材切配间距 <b id="sim-value">中等</b></span><input id="sim-spacing" type="range" min="1" max="12" value="6"></label><div class="lab-control-row"><button id="sim-cut" class="button primary">切下一片</button><button id="sim-knife-reset" class="button secondary">重新切配</button></div>';
 case 'taste':return '<div id="sim-tastes">'+['酸','甜','咸','辣','鲜'].map((name,i)=>'<label class="x-field"><span>'+name+' <b data-taste-value="'+i+'">50</b></span><input data-taste="'+i+'" type="range" min="0" max="100" value="50"></label>').join('')+'</div><button id="sim-taste" class="button primary">确认复合味型</button>';
 case 'festival':return '<div class="sim-buttons">'+['折叶成斗','填入糯米','合拢叶片','扎紧成形'].map((v,i)=>'<button class="button secondary" data-festival-stage="'+i+'">'+v+'</button>').join('')+'</div><button id="sim-festival-reset" class="button secondary">重新开始</button>';
 case 'plating':return '<label class="x-field"><span>主料数量 <b id="sim-value">6</b></span><input id="sim-plate-count" type="range" min="3" max="12" value="6"></label><div class="sim-buttons">'+['环形','对称','留白'].map((v,i)=>'<button class="button secondary" data-plate="'+i+'">'+v+'</button>').join('')+'</div><button id="sim-plate-done" class="button primary">完成摆盘</button>';
 default:return '<label class="x-field"><span id="sim-quiz-question">麻婆豆腐属于哪个菜系？</span><select id="sim-cuisine-answer"><option>请选择</option>'+['川菜','粤菜','鲁菜','淮扬菜','浙菜','闽菜','湘菜','徽菜'].map(v=>'<option>'+v+'</option>').join('')+'</select></label><button id="sim-cuisine" class="button primary">确认判断</button><a class="line-link" href="#/cuisines">探索八大菜系 →</a>';
 }
}
export function simulatorPage(ctx,route){
 const mode=modes.find(m=>m.id===route.params.get('mode'))||modes[0];
 const reference=references[mode.id];
 const model=mode.id!=='cuisine';
 return `<main class="inner-page lab-page"><div class="wrap lab-title"><div><div class="eyebrow"><i></i> 技艺传承 · 数字工坊</div><h1>动手研习</h1><p>先观察真实手法，再在操作台练习。每一步都可以回到对应的制作影像。</p></div><a class="line-link" href="#/passport">我的研习记录 ${arrow}</a></div><section class="wrap lab-section"><nav class="lab-mode-grid" aria-label="选择练习主题">${modes.map(m=>`<a href="${href('simulator','',{mode:m.id})}" class="lab-mode ${m.id===mode.id?'active':''}" ${m.id===mode.id?'aria-current="page"':''}><img src="./workshop3d/references/${references[m.id]}.jpg" alt="" width="160" height="104" loading="lazy"><span>${m.title}</span></a>`).join('')}</nav><section class="lab-workbench"><div class="lab-stage"><header class="lab-stage-head"><div><span class="lab-status"><i></i> ${model?'三维研习 · 操作台':'实景研习'}</span><h2>${mode.title}</h2></div><div class="lab-stage-progress"><b id="sim-percent">0%</b><small>练习进度</small><div class="lab-progress-track"><span id="sim-progress"></span></div></div></header><div class="lab-toolbar"><span id="sim-stage-label">准备操作</span>${model?'<button class="lab-view-button" type="button" id="sim-view3d" aria-pressed="false">◈ 三维查看</button><button class="lab-view-button" type="button" id="sim-reset-view" hidden>恢复视角</button>':''}</div><div class="lab-canvas-frame"><canvas id="sim-canvas" width="900" height="560" aria-label="${mode.title}交互操作台" tabindex="0"></canvas>${model?`<model-viewer id="sim-model" alt="${mode.title}三维工序模型" camera-controls touch-action="pan-y" shadow-intensity="1" exposure="1.15" camera-orbit="0deg 36deg 94%" field-of-view="33deg" interaction-prompt="none" hidden></model-viewer>`:''}<div class="lab-gesture" id="sim-gesture">${mode.hint}</div></div><div class="lab-feedback"><span class="lab-feedback-mark">验</span><div><b>技艺判断</b><p id="sim-feedback" aria-live="polite">开始操作，观察每一步状态变化。</p></div></div></div><aside class="lab-panel"><div class="lab-objective"><div class="eyebrow"><i></i> 本节目标</div><h2>${mode.title}</h2><p>${mode.goal}</p></div><div class="lab-controls">${controls(mode.id)}</div><div class="lab-panel-result"><b id="sim-counter" aria-live="polite">准备练习</b><span>观察食材及工序的变化</span></div><button id="sim-save" class="button primary lab-save">保存本次研习 ${arrow}</button><a href="${href('workshop',mode.archive)}" class="lab-real-link"><img src="./workshop3d/references/${reference}.jpg" alt="对应真实技艺参考照片" width="96" height="72" loading="lazy"><div><small>真实制作影像</small><b>回看操作手法</b><span>进入数字工坊 ${arrow}</span></div></a><details class="lab-reference-details"><summary>实物参照 <span>观察形态与材质</span></summary><div class="lab-reference-grid">${referencePairs[mode.id].map(id=>`<a href="./workshop3d/references/${id}.jpg" target="_blank" rel="noopener" aria-label="放大真实参考照片"><img src="./workshop3d/references/${id}.jpg" alt="真实技艺与食材参照" width="400" height="280" loading="lazy"></a>`).join('')}</div></details></aside></section></section></main>`;
}
const frames=new Map();
let lastFrame=null,motion=null,frameRequest=0;
const framePath=(mode,index,ext='jpg')=>'./workshop3d/'+mode+'-'+String(index).padStart(2,'0')+'.'+ext;
function getImage(url){
 if(!frames.has(url)){
  const img=new Image();img.decoding='async';
  img.onload=()=>{if(document.querySelector('#sim-canvas'))draw();};
  frames.set(url,img);img.src=url;
 }
 return frames.get(url);
}
function stageIndex(){
 if(sim.mode==='heat'){
  const phase=sim.stage+1,heat=sim.heat,low=heat<=35,high=heat>70;
  if(phase===1)return low?5:high?6:1;
  if(phase===2)return low?7:high?8:2;
  if(phase===3)return low?(sim.stirs%2?12:9):high?(sim.stirs%2?13:10):sim.stirs%2?11:3;
  return phase;
 }
 if(sim.mode==='knife')return sim.cuts?(sim.spacing<4?10:sim.spacing>=8?20:0)+sim.cuts:0;
 return {fold:sim.folds,pull:sim.pulls,festival:sim.festival+1,plating:0,taste:0}[sim.mode]||0;
}
function paintFrame(g,img,path){
 const now=performance.now(),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(lastFrame?.path!==path){
  motion=!reduced&&lastFrame?.mode===sim.mode?{from:lastFrame.img,started:now,path}:null;
  lastFrame={mode:sim.mode,img,path};
 }
 if(motion?.path===path){
  const progress=Math.min(1,(now-motion.started)/125);
  g.drawImage(motion.from,0,0,900,560);
  g.globalAlpha=progress;g.drawImage(img,0,0,900,560);g.globalAlpha=1;
  if(progress<1){if(!frameRequest)frameRequest=requestAnimationFrame(()=>{frameRequest=0;draw();});}
  else motion=null;
 }else g.drawImage(img,0,0,900,560);
}
function cover(g,img,x,y,w,h){
 const ratio=Math.max(w/img.naturalWidth,h/img.naturalHeight),dw=img.naturalWidth*ratio,dh=img.naturalHeight*ratio;
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);g.restore();
}
function label(g,text,x=450,y=531){
 g.font='600 17px "Microsoft YaHei",sans-serif';g.textAlign='center';const w=g.measureText(text).width+32;
 g.fillStyle='#1c2825d9';g.beginPath();g.roundRect(x-w/2,y-27,w,34,5);g.fill();
 g.fillStyle='#fff9ea';g.fillText(text,x,y-5);
}
function focusPoint(g,x,y,text){
 g.fillStyle='#ba432e';g.strokeStyle='#fff6e5';g.lineWidth=3;g.beginPath();g.arc(x,y,10,0,Math.PI*2);g.fill();g.stroke();
 if(text){g.font='600 14px "Microsoft YaHei",sans-serif';g.textAlign='center';g.fillStyle='#fff9ed';g.fillText(text,x,y+5);}
}
function plateItems(){
 sim.items=Array.from({length:sim.plateCount},(_,i)=>{
  const t=i*2*Math.PI/sim.plateCount;let x=Math.cos(t)*135,y=Math.sin(t)*94;
  if(sim.plateMode===1){x=(i%2?-1:1)*(67+Math.floor(i/2)*12);y=(Math.floor(i/2)-(sim.plateCount/4))*34;}
  if(sim.plateMode===2){x=(i%4)*37-128;y=Math.floor(i/4)*35-40;}
  return {x,y,kind:i%3};
 });
}
function garnish(g){
 if(!sim.items.length)plateItems();
 for(const item of sim.items){
  const src='./workshop3d/plating-piece-'+item.kind+'.png',img=getImage(src);
  if(img.complete&&img.naturalWidth){const w=sim.items.length>8?71:90,h=w*.86;g.save();g.shadowColor='#382d2255';g.shadowBlur=7;g.shadowOffsetY=3;g.drawImage(img,450+item.x-w/2,280+item.y-h/2,w,h);g.restore();}
 }
}
function overlay(g){
 if(sim.mode==='fold'){
  if(sim.folds<18){const t=sim.folds*2*Math.PI/18;focusPoint(g,450+148*Math.sin(t),293-88*Math.cos(t),'');}
  label(g,sim.folds+' / 18 褶 · '+(sim.folds===18?'收口完成':'顺时针取褶'));
 }else if(sim.mode==='pull'){
  if(sim.drag){const p=sim.drag;g.strokeStyle='#ac3828';g.lineWidth=3;g.setLineDash([5,7]);g.beginPath();g.moveTo(450+p.x,280+p.y);g.lineTo(450+p.x+Math.sign(p.x||1)*sim.stretch*112,280+p.y);g.stroke();g.setLineDash([]);}
  label(g,2**sim.pulls+' 股 · '+sim.pulls+' 次对折拉伸');
 }else if(sim.mode==='heat')label(g,['准备锅具','锅具预热','食材入锅','翻炒阶段','离火完成'][sim.stage+1]+' · '+(sim.heat>70?'旺火':sim.heat>35?'中火':'小火')+' · 翻炒 '+sim.stirs+' 次');
 else if(sim.mode==='knife')label(g,sim.cuts+' / 8 片 · '+(sim.spacing<4?'细切':sim.spacing<8?'中等':'粗切'));
 else if(sim.mode==='festival')label(g,['准备粽叶','已折叶','已填糯米','已经合拢','扎束完成'][sim.festival+1]);
 else if(sim.mode==='plating'){garnish(g);label(g,sim.items.length+' 份主料 · 拖动调整构图');}
 else if(sim.mode==='taste'){
  const names=['酸','甜','咸','辣','鲜'];
  for(let i=0;i<5;i++){
   const x=450+(i-2)*152,y=418;
   g.fillStyle='#222b24d9';g.beginPath();g.roundRect(x-61,y,122,60,5);g.fill();
   g.fillStyle='#dbbc7e';g.fillRect(x-43,y+39,86*sim.tastes[i]/100,5);
   g.font='600 19px "Microsoft YaHei",sans-serif';g.fillStyle='#fff9ea';g.textAlign='center';g.fillText(names[i]+' '+sim.tastes[i],x,y+25);
  }
 }
}
function draw(){
 const canvas=document.querySelector('#sim-canvas');if(!canvas)return;
 const g=canvas.getContext('2d');g.clearRect(0,0,900,560);g.fillStyle='#333d36';g.fillRect(0,0,900,560);
 let title='';
 if(sim.mode==='cuisine'){
  const q=quiz[Math.min(sim.quizIndex,quiz.length-1)],img=getImage('./media/'+q.photo);
  if(img.complete&&img.naturalWidth)cover(g,img,0,0,900,560);
  const grad=g.createLinearGradient(0,300,0,560);grad.addColorStop(0,'#10180c00');grad.addColorStop(1,'#10180ce8');g.fillStyle=grad;g.fillRect(0,300,900,260);
  g.fillStyle='#fff6e8';g.font='600 40px "Microsoft YaHei",sans-serif';g.textAlign='left';g.fillText(sim.quizIndex===quiz.length?'研习完成':q.dish,45,447);g.fillStyle='#e2c498';g.font='20px sans-serif';g.fillText(sim.quizIndex===quiz.length?'正确判断 '+sim.quizCorrect+' / '+quiz.length:q.clue,45,484);
  title='菜系辨识 '+Math.min(sim.quizIndex+1,quiz.length)+' / '+quiz.length;
 }else{
  const k=stageIndex(),path=framePath(sim.mode,k),img=getImage(path);
  if(img.complete&&img.naturalWidth){paintFrame(g,img,path);canvas.dataset.frame=path;}
  else if(lastFrame?.mode===sim.mode)g.drawImage(lastFrame.img,0,0,900,560);
  else{const ref=getImage('./workshop3d/references/'+references[sim.mode]+'.jpg');if(ref.complete&&ref.naturalWidth)cover(g,ref,0,0,900,560);label(g,'正在加载三维工序…');}
  for(const next of [k+1,k-1])if(next>=0&&next<stateCounts[sim.mode])getImage(framePath(sim.mode,next));
  overlay(g);
  title=sim.mode==='fold'?'捏褶 '+sim.folds+' / 18':sim.mode==='pull'?'对折 '+sim.pulls+' / 5':sim.mode==='heat'?['准备','预热','投料','翻炒','离火'][sim.stage+1]:sim.mode==='knife'?'切配 '+sim.cuts+' / 8':sim.mode==='festival'?['准备','折叶','填米','合拢','扎束'][k]:sim.mode==='plating'?'食材构图':'味型调配';
  const viewer=document.querySelector('#sim-model');
  if(viewer){viewer.hidden=!sim.view3d;canvas.hidden=sim.view3d;document.querySelector('#sim-gesture').hidden=sim.view3d;const toggle=document.querySelector('#sim-view3d');toggle.setAttribute('aria-pressed',String(sim.view3d));toggle.textContent=sim.view3d?'↩ 返回操作台':sim.mode==='plating'?'◈ 标准摆盘模型':'◈ 三维查看';document.querySelector('#sim-reset-view').hidden=!sim.view3d;if(sim.view3d){const modelPath=framePath(sim.mode,sim.mode==='plating'?1:k,'glb');if(viewer.getAttribute('src')!==modelPath)viewer.setAttribute('src',modelPath);}}
 }
 document.querySelector('#sim-stage-label').textContent=title;
 const f=document.querySelector('#sim-feedback');if(f)f.textContent=sim.feedback||'开始操作，观察每一步状态变化。';
 const progress=Math.round(clamp(pct(),0,1)*100),p=document.querySelector('#sim-progress'),n=document.querySelector('#sim-percent'),counter=document.querySelector('#sim-counter');
 if(p)p.style.width=progress+'%';if(n)n.textContent=progress+'%';if(counter)counter.textContent=progress>=100?'已完成本次练习':progress?('当前操作进度 '+progress+'%'):'等待你的操作';
}
function addFold(){sim.folds=Math.min(18,sim.folds+1);sim.feedback=sim.folds===18?'褶皱分布完成。观察褶皱中心收拢，再回看真实制作影像。':'已捏 '+sim.folds+' 褶，保持沿边缘连续转动。';}
function pull(){sim.pulls=Math.min(5,sim.pulls+1);sim.stretch=0;sim.feedback='当前 '+2**sim.pulls+' 股。保持两端受力均匀，观察面条粗细。';}
function stir(){if(sim.stage===3){sim.feedback='离火完成，重新练习可再次观察火候。';return;}if(sim.stage<1){sim.feedback='先预热与投料，再进行翻炒。';return;}if(sim.stage===1)sim.stage=2;sim.stirs++;sim.spoonAngle+=.28;sim.feedback='翻炒 '+sim.stirs+' 次，'+(sim.heat>75?'注意高火下食材状态变化。':'观察食材受热与翻动。');}
function cut(){sim.cuts=Math.min(8,sim.cuts+1);sim.bladeY=-45;sim.feedback='已切 '+sim.cuts+' 片。'+(sim.spacing<4?'当前间距较细，注意控制刀具。':sim.spacing>8?'当前切片较厚，关注同步受热。':'保持间距一致。');}
function festival(n){if(n===sim.festival+1){sim.festival=n;sim.feedback=['粽叶折成斗状，角部接缝完整。','填米适量，预留合拢空间。','覆盖糯米，观察叶片包合。','扎束完成，回看真实视频观察手法。'][n];}else sim.feedback='请遵循折叶、填米、合拢、扎束的顺序。';}
function pointer(c,event){const r=c.getBoundingClientRect();return {x:(event.clientX-r.left)*c.width/r.width-c.width/2,y:(event.clientY-r.top)*c.height/r.height-c.height/2};}
function bindCanvas(c){
 c.onpointerdown=e=>{if(sim.view3d)return;const p=pointer(c,e);c.setPointerCapture?.(e.pointerId);sim.drag={x:p.x,y:p.y,lastX:p.x,lastY:p.y,turns:0};
  if(sim.mode==='fold'){const r=Math.hypot(p.x/148,(p.y-13)/88);if(r>=.62&&r<=1.42){const angle=(Math.atan2((p.y-13)/88,p.x/148)+Math.PI/2+Math.PI*2)%(Math.PI*2),target=sim.folds*2*Math.PI/18,distance=Math.abs(Math.atan2(Math.sin(angle-target),Math.cos(angle-target)));if(distance<.75)addFold();else sim.feedback='从朱红提示点开始，沿着边缘顺序取褶。';}}
  if(sim.mode==='plating'){sim.drag.item=sim.items.findIndex(x=>Math.hypot(x.x-p.x,x.y-p.y)<45);}
  if(sim.mode==='festival'&&sim.festival<3)festival(sim.festival+1);
  draw();};
 c.onpointermove=e=>{if(!sim.drag)return;const p=pointer(c,e);
  if(sim.mode==='fold'&&sim.folds<18){const angle=(Math.atan2((p.y-13)/88,p.x/148)+Math.PI/2+6.283)%6.283,target=sim.folds*6.283/18;if(Math.hypot(p.x/148,(p.y-13)/88)>.65&&Math.hypot(p.x/148,(p.y-13)/88)<1.42&&Math.abs(Math.atan2(Math.sin(angle-target),Math.cos(angle-target)))<.27)addFold();}
  if(sim.mode==='pull'){sim.stretch=clamp(Math.abs(p.x-sim.drag.x)/105,0,1);sim.feedback='拉伸 '+Math.round(sim.stretch*100)+'%，继续向外拉至稳定位置。';}
  if(sim.mode==='heat'){sim.spoonAngle=Math.atan2(-p.y,p.x);if(Math.hypot(p.x-sim.drag.lastX,p.y-sim.drag.lastY)>38){stir();sim.drag.lastX=p.x;sim.drag.lastY=p.y;}}
  if(sim.mode==='knife'){sim.bladeX=clamp(p.x,-90,170);sim.bladeY=clamp(p.y,-90,65);if(p.y-sim.drag.y>85&&sim.cuts<8){cut();sim.drag.y=p.y;}}
  if(sim.mode==='plating'&&sim.drag.item>=0){const item=sim.items[sim.drag.item],d=Math.hypot(p.x/230,p.y/150),scale=d>1?1/d:1;item.x=p.x*scale;item.y=p.y*scale;sim.feedback='观察食材间距与盘面留白。';}
  draw();};
 c.onpointerup=e=>{if(sim.drag&&sim.mode==='pull'){const p=pointer(c,e);const distance=Math.max(sim.stretch,Math.abs(p.x-sim.drag.x)/105);if(distance>.60)pull();else{sim.stretch=0;sim.feedback='拉伸幅度不足，继续从面团一端向外拉。';}}sim.drag=null;draw();};
 c.onpointercancel=()=>{sim.drag=null;sim.stretch=0;draw();};
}
export function setupSimulator(route){if(route.page!=='simulator')return;const mode=modes.some(m=>m.id===route.params.get('mode'))?route.params.get('mode'):'fold';if(sim.mode!==mode)sim=fresh(mode);const c=document.querySelector('#sim-canvas');if(c){bindCanvas(c);c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();const button=document.querySelector('#sim-add,#sim-pull,#sim-cut,#sim-stir')||document.querySelector('[data-festival-stage="'+(sim.festival+1)+'"]');button?.click();}};}draw();}
export function simInput(event){const {id,value,dataset}=event.target;
 if(id==='sim-heat'){sim.heat=Number(value);document.querySelector('#sim-value').textContent=sim.heat>70?'旺火':sim.heat>35?'中火':'小火';}
 else if(id==='sim-spacing'){sim.spacing=Number(value);document.querySelector('#sim-value').textContent=sim.spacing<4?'细切':sim.spacing<8?'中等':'粗切';}
 else if(id==='sim-plate-count'){sim.plateCount=Number(value);document.querySelector('#sim-value').textContent=value;plateItems();}
 else if(dataset.taste!==undefined){const i=Number(dataset.taste);sim.tastes[i]=Number(value);document.querySelector('[data-taste-value="'+i+'"]').textContent=value;}
 else return false;draw();return true;
}
export function simClick(ctx,t){const id=t.id;
 if(id==='sim-view3d'){sim.view3d=!sim.view3d;}
 else if(id==='sim-reset-view'){const viewer=document.querySelector('#sim-model');viewer.cameraOrbit='0deg 36deg 94%';viewer.fieldOfView='33deg';viewer.jumpCameraToGoal?.();}
 else if(id==='sim-add')addFold();
 else if(id==='sim-reset'){sim=fresh('fold');sim.feedback='已重新准备面皮。';}
 else if(id==='sim-pull')pull();
 else if(id==='sim-pull-reset'){sim=fresh('pull');sim.feedback='已重新准备面团。';}
 else if(id==='sim-cut')cut();
 else if(id==='sim-knife-reset'){sim=fresh('knife');sim.feedback='已重新准备食材。';}
 else if(id==='sim-stir')stir();
 else if(t.dataset.simStage!==undefined){const n=Number(t.dataset.simStage);if(n!==sim.stage+1)sim.feedback='先完成前一个环节。';else if(n===3&&sim.stirs<3)sim.feedback='先完成至少三次翻炒，再观察离火状态。';else{sim.stage=n;sim.feedback=['锅具预热，观察热状态。','投料，保持食材均匀接触锅面。','翻炒，观察色泽及熟化变化。','离火后整理食材，确认熟化。'][n];}}
 else if(t.dataset.festivalStage!==undefined)festival(Number(t.dataset.festivalStage));
 else if(id==='sim-festival-reset'){sim=fresh('festival');sim.feedback='重新准备粽叶。';}
 else if(id==='sim-taste'){const top=sim.tastes.map((n,i)=>({n,name:['酸','甜','咸','辣','鲜'][i]})).sort((a,b)=>b.n-a.n);sim.tasteDone=true;sim.feedback='当前主味为'+top[0].name+'，次味为'+top[1].name+'。调整比例，观察复合味型变化。';}
 else if(t.dataset.plate!==undefined){sim.plateMode=Number(t.dataset.plate);plateItems();sim.feedback=['环形构图，注意间距和中心留白。','对称构图，观察左右数量与形状。','留白构图，保持视觉重心。'][sim.plateMode];}
 else if(id==='sim-plate-done'){sim.plateDone=true;sim.feedback='摆盘已完成，观察主料分布与视觉重心。';}
 else if(id==='sim-cuisine'){const q=quiz[sim.quizIndex];if(!q)return true;const val=document.querySelector('#sim-cuisine-answer').value;if(val===q.answer){sim.quizCorrect++;sim.feedback='答对了！'+q.dish+'体现'+q.answer+'的风味特色。';sim.quizIndex++;document.querySelector('#sim-quiz-question').textContent=quiz[sim.quizIndex]?quiz[sim.quizIndex].dish+'属于哪个菜系？':'三道研习题已完成';document.querySelector('#sim-cuisine-answer').value='请选择';}else sim.feedback='再看看'+q.clue+'的风味与地域提示。';}
 else if(id==='sim-save'){ctx.state.simResults??=[];const {drag,view3d,...record}=sim;ctx.state.simResults.unshift({...record,completion:Math.round(pct()*100),createdAt:new Date().toISOString()});ctx.persist();ctx.eventLog?.('simulation_practice',{mode:sim.mode,completion:Math.round(pct()*100)});ctx.notify('本次交互研习已保存');return true;}
 else return false;draw();return true;
}
