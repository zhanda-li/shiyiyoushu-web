import {loadOrt} from '../ort-runtime.js';
import {apiFetch} from '../web-service.js';
import {telemetryHeaders} from './persistence.js';
import {archives} from '../archives.js';
import {getModelInfo} from './assistant.js';
import {href,esc,intro,heading,empty,arrow} from './shared.js';
let visionSession=null,poseSession=null,indexPromise=null,lastPoseTime=-1;
const mean=[.48145466,.4578275,.40821073],std=[.26862954,.26130258,.27577711];
function preprocess(image){
 const c=document.createElement('canvas');c.width=c.height=224;const ctx=c.getContext('2d',{willReadFrequently:true});
 const scale=Math.max(224/image.width,224/image.height),w=image.width*scale,h=image.height*scale;
 ctx.drawImage(image,(224-w)/2,(224-h)/2,w,h);
 const raw=ctx.getImageData(0,0,224,224).data,values=new Float32Array(3*224*224);
 for(let i=0;i<224*224;i++)for(let ch=0;ch<3;ch++)values[ch*224*224+i]=(raw[i*4+ch]/255-mean[ch])/std[ch];
 return values;
}
async function encoder(){
 if(!visionSession){const ort=await loadOrt();
 const config=await fetch('./cloud-web-config.json').then(r=>r.ok?r.json():null).catch(()=>null);
 let source='./models/vision/clip-vision-int8.onnx';
 if(config?.clipParts?.length){
  const parts=await Promise.all(config.clipParts.map(path=>fetch(path).then(r=>{if(!r.ok)throw Error('图像模型分片未加载');return r.arrayBuffer();})));
  const merged=new Uint8Array(parts.reduce((n,part)=>n+part.byteLength,0));
  let offset=0;for(const part of parts){merged.set(new Uint8Array(part),offset);offset+=part.byteLength;}source=merged;
 }
 visionSession={ort,session:await ort.InferenceSession.create(source,{executionProviders:['wasm'],graphOptimizationLevel:'all'})};}
 return visionSession;
}
export async function recognizeBitmap(bitmap){
 const {ort,session}=await encoder();
 indexPromise??=fetch('./models/vision/food-index.json').then(r=>{if(!r.ok)throw Error('参考图库索引未加载');return r.json();});
 const index=await indexPromise;
 const output=await session.run({pixel_values:new ort.Tensor('float32',preprocess(bitmap),[1,3,224,224])});
 const feature=output.image_embeds?.data||Object.values(output).find(x=>[512,768,1024].includes(x.data.length))?.data;
 if(!feature)throw Error('图像模型未返回有效特征');
 let norm=0;for(const v of feature)norm+=v*v;norm=Math.sqrt(norm)||1;
 const top=new Map();
 for(const item of index){if(item.embedding.length!==feature.length)continue;let score=0;for(let i=0;i<feature.length;i++)score+=feature[i]*item.embedding[i]/norm;const before=top.get(item.archive);if(!before||score>before.score)top.set(item.archive,{...item,score});}
 return [...top.values()].sort((a,b)=>b.score-a.score).slice(0,5).map(x=>({archive:x.archive,image:x.image,score:x.score}));
}
function loadImage(src){
 return new Promise((resolve,reject)=>{
  const im=new Image();
  const timer=setTimeout(()=>fail(),18000);
  function fail(){clearTimeout(timer);reject(Error('浏览器没能读取照片。若是 HEIC 或实况照片，可直接选这张照片的截图或 JPG。'))}
  im.onload=()=>{clearTimeout(timer);if(!im.naturalWidth||!im.naturalHeight)return fail();resolve(im)};
  im.onerror=fail;im.src=src;
 });
}
const onlinePage=location.protocol==='https:'||location.protocol==='http:';
async function preparePhoto(file,sample){
 let url=sample||(URL.createObjectURL&&URL.createObjectURL(file));
 let source;
 try{
  if(file&&file.size>32*1024*1024)throw Error('照片超过 32 MB，请选择较小的图片或截图。');
  if(file&&!file.size)throw Error('未能读取原图，请先将照片存到手机相册。');
  try{source=await loadImage(url)}
  catch(e){
   if(!file||typeof createImageBitmap!=='function')throw e;
   try{source=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{throw e}
  }
  const w=source.naturalWidth||source.width,h=source.naturalHeight||source.height;
  const canvas=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(w,h));
  canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
  const g=canvas.getContext('2d');if(!g)throw Error('手机可用内存不足，请关闭其他网页后再试。');
  g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height);g.drawImage(source,0,0,canvas.width,canvas.height);
  const small=canvas.toDataURL('image/jpeg',.88);canvas.width=canvas.height=1;
  if(!small.startsWith('data:image/jpeg;base64,'))throw Error('照片解码失败，请重选照片或截图。');
  return small;
 }finally{source?.close?.();if(file&&url)URL.revokeObjectURL(url);}
}
function showPhotoStatus(state){
 if(location.hash.split('?')[0]!=='#/recognize')return;
 const result=document.querySelector('.vision-layout>section');
 if(result&&innerWidth<=800)result.scrollIntoView({block:'start',behavior:'auto'});
}
export async function runRecognition(ctx,file,sample,localOnly=false,prompt=null){
 if(!file&&!sample)return;
 const state=ctx.visionState={loading:true,results:[],image:'',prompt};
 ctx.refresh();showPhotoStatus(state);
 try{
   state.image=await preparePhoto(file,sample);
   if(state!==ctx.visionState)return;
   if(onlinePage&&!localOnly){
    await runCloudVision(ctx,'food');
    if(state!==ctx.visionState)return;
    const found=state.cloudResult?.retrieval?.results?.find(x=>x.archive&&archives.some(a=>a.id===x.archive));
    state.recognizedArchive=found?.archive||null;
    if(!state.cloudResult)throw Error(state.cloudError||'分析未完成，可重试当前照片。');
   }else{
    const bitmap=await loadImage(state.image);state.results=await recognizeBitmap(bitmap);
   }
   ctx.eventLog?.('feature_click',{feature:'assistant',target:'visual_analysis',success:true});
 }catch(e){
   state.error=e.message||'没有读到照片，请重新选择图片。';
   ctx.eventLog?.('feature_click',{feature:'assistant',target:'visual_analysis',success:false});
 }finally{
  state.loading=false;
  if(ctx.visionState===state){ctx.refresh();showPhotoStatus(state);}
 }
}
export function visionJourneyPanel(ctx){
 const j=ctx.state.visionJourney,a=j&&archives.find(a=>a.id===j.archive);
 if(!a)return '';
 return `<section class="vision-journey"><div class="eyebrow"><i></i> 我的食艺探索</div><h2>${esc(a.short)} · 文化研习方案</h2><p>${esc(a.background)}</p><div class="journey-grid"><a href="${href('detail',a.id)}"><b>文化档案</b><span>${a.region} · ${a.cuisine}</span></a><a href="${href('workshop',a.id,{step:'0',continuous:'1',play:'1'})}"><b>工序影像</b><span>${a.steps.length} 个学习环节 · 本地视频</span></a><a href="${href('graph','',{dish:a.id})}"><b>知识关系</b><span>${esc((a.ingredients||[]).slice(0,4).join('、'))}</span></a><a data-journey-open="plan" href="${href('learning-plan','',{dish:a.id})}"><b>研习计划</b><span>${j.days} 天 · ${j.minutes} 分钟/天</span></a><a data-journey-open="tour" href="${href('tour','',{region:a.region})}"><b>文化体验路线</b><span>${a.region} · 半日 · ¥${j.budget} 预算</span></a><a href="${href('market','',{region:a.region})}"><b>体验服务</b><span>查询地域体验与预约渠道</span></a></div><div class="world-actions"><button class="button primary" data-question="${esc('请介绍'+a.short+'的文化渊源、关键动作和资料依据')}">继续与小食匠研习</button><button class="button secondary" id="vision-journey-export">导出研习方案 ↓</button></div></section>`;
}
export function recognizePage(ctx){
 const v=ctx.visionState||{};
 return `<main class="inner-page">${intro('小食匠 / VISUAL RECOGNITION','看图识食艺','上传真实美食照片，小食匠会分析实际可见的食物、食材与制作状态，检索相关技艺知识。')}<section class="wrap vision-layout"><div class="vision-upload"><h2>上传美食照片</h2><form id="vision-form"><label class="x-field"><span>选择照片后自动分析</span><input name="photo" id="vision-photo" type="file" accept="image/*" required></label><button class="button primary" type="button" id="photo-choose" ${v.loading?'disabled':''}>${v.loading?'照片分析中…':v.image?'重新选图分析':'选择照片并分析'} ${arrow}</button></form><p class="caption">根据画面辨认可能的菜品与食材。可确认的档案可以继续研习。</p><div class="vision-samples"><button class="button secondary" data-vision-sample="./media/mapo-pexels.jpg">试识别麻婆豆腐</button><button class="button secondary" data-vision-sample="./media/roujiamo.jpg">试识别肉夹馍</button><button class="button secondary" data-vision-sample="./media/luosifen.jpg">试识别螺蛳粉</button></div>${v.image?`<img class="vision-preview" src="${esc(v.image)}" alt="待识别美食照片">`:''}</div><section><h2>识别结果与文化知识</h2>${v.loading?'<div class="commerce-note" id="image-progress" role="status">正在读取照片…</div>':v.error?`<div class="commerce-note">${esc(v.error)}</div>${v.image?'<button type="button" id="photo-retry" class="button primary">重试这张照片</button> <button type="button" class="button secondary" id="photo-local">本机相似菜品比对</button>':''}<div hidden></div>`:v.results?.length?`<div class="vision-results">${v.results.map((r,i)=>{const a=archives.find(a=>a.id===r.archive);if(!a)return '';return `<article class="vision-result">${ctx.photo(a.image,'vision-result-photo')}<div><span class="metadata">${i===0?'最相近的候选':'候选菜品'} · ${a.region} · ${a.cuisine}</span><h3>${a.short}</h3><p>${a.description}</p><div class="path-chips"><span>图像相似度 ${Math.round(Math.max(0,r.score)*100)}%</span><span>${esc((a.ingredients||[]).slice(0,3).join('、'))}</span></div><div class="world-actions"><button class="button primary" data-vision-confirm="${a.id}">确认并让小食匠讲解</button><button class="button secondary" data-vision-journey="${a.id}">生成完整文化研习方案</button><a class="button secondary" href="${href('workshop',a.id)}">进入工坊</a><a class="line-link" href="${href('graph','',{dish:a.id})}">知识关系 ${arrow}</a></div></div></article>`;}).join('')}</div>${onlinePage?`<div class="cloud-visual-actions"><button class="button primary" id="cloud-food-analyze" ${v.cloudLoading?'disabled':''}>${v.cloudLoading?'正在进行云端视觉理解…':'云端深度识别'}</button><small>将当前照片与候选技艺发送至已配置的模型。</small></div>`:''}${cloudResult(v)}`:v.cloudResult?`${cloudResult(v)}${v.recognizedArchive?`<div class="world-actions"><a class="button secondary" href="${href('detail',v.recognizedArchive)}">查看技艺档案</a><a class="button primary" href="${href('workshop',v.recognizedArchive)}">进入数字工坊</a><button class="button secondary" data-vision-journey="${v.recognizedArchive}">生成文化研习方案</button></div>`:''}`:empty('等待识别照片','上传真实图片，或者选择档案示例进行识别。')}</section></section>${ctx.state.visionJourney?`<div class="wrap">${visionJourneyPanel(ctx)}</div>`:''}</main>`;
}
async function poseModel(){
 if(!poseSession){const {FilesetResolver,PoseLandmarker}=await import(new URL('./vendor/mediapipe/vision_bundle.js',document.baseURI).href);
 const files=await FilesetResolver.forVisionTasks(new URL('./vendor/mediapipe/wasm',document.baseURI).href);
 poseSession=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'./models/vision/pose_landmarker_lite.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.4,minPosePresenceConfidence:.4,minTrackingConfidence:.4});}
 return poseSession;
}
function metadata(video){return new Promise((resolve,reject)=>{if(video.readyState>=1)resolve();else{video.onloadedmetadata=resolve;video.onerror=reject;}});}
function seek(video,time){return new Promise((resolve,reject)=>{video.onseeked=resolve;video.onerror=reject;video.currentTime=time;if(Math.abs(video.currentTime-time)<.01&&time===0&&video.readyState>=2)resolve();});}
const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function elbowAngle(a,b,c){const ux=a.x-b.x,uy=a.y-b.y,vx=c.x-b.x,vy=c.y-b.y;return Math.acos(Math.min(1,Math.max(-1,(ux*vx+uy*vy)/(Math.hypot(ux,uy)*Math.hypot(vx,vy)||1))))*180/Math.PI;}
const edges=[[11,12],[11,13],[13,15],[12,14],[14,16]];
const armJoints=[11,12,13,14,15,16];
// Visibility is checked before any measurements. Use pixel coordinates so
// rectangular video frames do not skew projected angles or wrist travel.
function armSample(points,w,h,index){
 if(!w||!h||!armJoints.every(i=>{
  const p=points?.[i];
  return p&&p.visibility>=.75&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1;
 }))return null;
 const [l,r,le,re,left,right]=armJoints.map(i=>({x:points[i].x*w,y:points[i].y*h}));
 const shoulder=length(l,r);
 if(shoulder<.06*Math.min(w,h)||Math.abs(l.y-r.y)>.8*shoulder)return null;
 const bones=[length(l,le),length(le,left),length(r,re),length(re,right)];
 if(bones.some(n=>n<.1*shoulder||n>2.5*shoulder))return null;
 const leftAngle=elbowAngle(l,le,left),rightAngle=elbowAngle(r,re,right);
 if(Math.min(leftAngle,rightAngle)<12)return null;
 return {index,left,right,shoulder,leftAngle,rightAngle};
}
export async function runMotion(ctx,file,archive,sample,prompt=null){
 if(!file&&!sample)return;
 if(ctx.motionState?.loading||ctx.motionState?.cloudLoading)return;
 if(ctx.motionState?.userFile&&ctx.motionState.url)URL.revokeObjectURL(ctx.motionState.url);
 const url=sample||URL.createObjectURL(file);ctx.motionState={loading:true,url,archive,progress:0,userFile:!!file,prompt};ctx.refresh();
 if(getModelInfo().external.cloud?.video){
  try{const bytes=file||await fetch(sample).then(r=>{if(!r.ok)throw Error('示例影像未加载');return r.blob();});if(bytes.size>25*1024*1024)throw Error('云端支持25MB以内、30秒以内的练习视频，请裁剪后重试。');
   const question='请根据真实视频识别食物、观察实际关键动作和动作顺序，结合姿态统计给出研习建议。';
   const r=await apiFetch('/api/assistant-video?archive='+encodeURIComponent(archive||'')+'&question='+encodeURIComponent(question),{method:'POST',headers:{'Content-Type':'application/octet-stream',...telemetryHeaders()},body:bytes,signal:AbortSignal.timeout(120000)});const result=await r.json();if(!r.ok||!result.answer||!result.report)throw Error(result.error||'没有返回实际视频分析');
   ctx.motionState={...ctx.motionState,loading:false,report:result.report,cloudResult:result,progress:100};ctx.eventLog?.('feature_click',{feature:'assistant',target:'video_analysis',sampled:result.report.sampled,detected:result.report.detected,success:true});
  }catch(error){ctx.motionState={...ctx.motionState,loading:false,error:error.message};ctx.eventLog?.('feature_click',{feature:'assistant',target:'video_analysis',success:false});}ctx.refresh();return;
 }
 const video=document.createElement('video');video.muted=true;video.preload='auto';video.playsInline=true;video.src=url;
 try{
  if(file&&file.size>150*1024*1024)throw Error('请上传小于 150 MB 的练习视频');
  await metadata(video);if(!Number.isFinite(video.duration)||video.duration<1)throw Error('视频时长至少 1 秒');
  let model;
  try{model=await poseModel();}
  catch(error){
   if(!getModelInfo().external.cloud?.configured)throw Error('姿态模型未加载，请刷新后重试。');
   const report={archive,duration:Math.round(video.duration*10)/10,sampled:0,detected:0,poseUnavailable:true,createdAt:new Date().toISOString()};
   ctx.motionState={...ctx.motionState,loading:false,report};
   video.removeAttribute('src');video.load();ctx.refresh();
   await runCloudVision(ctx,'motion');
   return;
  }
  const frames=[],max=Math.min(18,Math.max(6,Math.ceil(video.duration*2))),start=Math.max(lastPoseTime+1,performance.now());let screenshot='';
  for(let i=0;i<max;i++){
   await seek(video,Math.max(.04,Math.min(video.duration-.05,(i+.5)*video.duration/max)));
   lastPoseTime=start+i*1000;
   const result=model.detectForVideo(video,lastPoseTime),points=result.landmarks?.[0];
   const sample=armSample(points,video.videoWidth,video.videoHeight,i);
   if(sample){
     frames.push(sample);
     if(!screenshot){const c=document.createElement('canvas');c.width=640;c.height=Math.round(640*video.videoHeight/video.videoWidth);const p=c.getContext('2d');p.drawImage(video,0,0,c.width,c.height);p.strokeStyle='#ffd16c';p.fillStyle='#a43a2f';p.lineWidth=3;
      for(const [a,b] of edges){p.beginPath();p.moveTo(points[a].x*c.width,points[a].y*c.height);p.lineTo(points[b].x*c.width,points[b].y*c.height);p.stroke();}
      for(const i of armJoints){p.beginPath();p.arc(points[i].x*c.width,points[i].y*c.height,4,0,Math.PI*2);p.fill();}
      screenshot=c.toDataURL('image/jpeg',.85);}
   }
   ctx.motionState.progress=Math.round((i+1)*100/max);const status=document.querySelector('#motion-progress');if(status)status.textContent=ctx.motionState.progress+'%';
  }
  let left=0,right=0,intervals=0;
  for(let i=1;i<frames.length;i++){
   const prev=frames[i-1],next=frames[i];
   if(next.index!==prev.index+1)continue;
   const width=(prev.shoulder+next.shoulder)/2;
   left+=length(prev.left,next.left)/width;
   right+=length(prev.right,next.right)/width;
   intervals++;
  }
  const report={archive,duration:Math.round(video.duration*10)/10,sampled:max,detected:frames.length,createdAt:new Date().toISOString()};
  if(intervals>=2){
   const angles=frames.flatMap(x=>[x.leftAngle,x.rightAngle]);
   Object.assign(report,{left:Math.round(left*100)/100,right:Math.round(right*100)/100,angleRange:[Math.round(Math.min(...angles)),Math.round(Math.max(...angles))],screenshot});
  }
  ctx.motionState={...ctx.motionState,loading:false,report};ctx.eventLog?.('motion_analysis',{archive,detected:frames.length,sampled:max});
 }catch(e){ctx.motionState={...ctx.motionState,loading:false,error:e.message||'无法分析视频'};}
 finally{poseSession?.close();poseSession=null;}
 video.removeAttribute('src');video.load();ctx.refresh();
 if(ctx.motionState.report&&getModelInfo().external.cloud?.configured)await runCloudVision(ctx,'motion');
}
export function motionPage(ctx){const s=ctx.motionState||{},r=s.report,a=archives.find(x=>x.id===r?.archive);return `<main class="inner-page">${intro('数字传承 / MOTION ANALYSIS','练习视频动作辅助分析','上传练习视频，使用实际 MediaPipe 姿态关键点模型观察双臂活动幅度和关节角度，关联中餐技艺关键步骤进行辅助复盘。')}<section class="wrap vision-layout"><div class="vision-upload"><h2>上传练习或观察视频</h2><form id="motion-form"><label class="x-field"><span>练习技艺</span><select name="archive">${archives.map(a=>`<option value="${a.id}"${s.archive===a.id?' selected':''}>${a.short}</option>`).join('')}</select></label><label class="x-field"><span>选择视频</span><input name="video" type="file" accept="video/*" required></label><button class="button primary" type="submit"${s.loading?' disabled':''}>开始动作分析 ${arrow}</button></form><button class="button secondary" data-motion-sample="./media/wok-commons.mp4">分析一段炒锅示例</button> <button class="button secondary" data-motion-sample="./media/segment-lanzhou-2-verified.mp4" data-practice-archive="lanzhou">分析拉面师傅的双臂动作</button><p class="caption">建议拍摄时让双肩、肘和手腕同时入镜。炒锅近景适合观察食材变化，拉面示例可观察双臂动作。</p>${s.url?`<video class="native-player" controls playsinline preload="metadata" src="${esc(s.url)}"></video>`:''}</div><section><h2>动作分析报告</h2>${s.loading?`<div class="commerce-note">正在读取真实视频并检测姿态关键点… <b id="motion-progress">${s.progress?s.progress+'%':''}</b></div>`:s.error?`<div class="commerce-note">${esc(s.error)}</div>`:r?`<div class="motion-report"><div class="passport-stats"><span><b>${r.sampled}</b>抽样帧</span><span><b>${r.detected}</b>有效姿态帧</span><span><b>${r.duration}s</b>视频时长</span></div>${r.angleRange?.length===2?`${r.screenshot?`<img class="motion-skeleton" src="${esc(r.screenshot)}" alt="实测人体关键点覆盖图">`:``}<div class="motion-metrics"><article>左腕累计移动（肩宽倍数）<b>${r.left}</b></article><article>右腕累计移动（肩宽倍数）<b>${r.right}</b></article><article>检测肘关节角度范围<b>${r.angleRange.join('° – ')}°</b></article></div><p>仅统计相邻有效画面的腕部移动。角度为画面中的二维估计，受机位影响，供练习复盘参考。</p>`:r.poseUnavailable?'<div class="commerce-note">本次未能加载姿态模型，无法计算关节角度。下方可单独分析视频关键画面。</div>':'<div class="commerce-note">画面中肩、肘和手腕连续可见的时间不足，未计算关节角度和位移。可换用拉面示例观察双臂动作。</div>'}<h3>${a?.short||'技艺复习'}</h3><div class="path-chips">${a?.steps.map(s=>`<span>${esc(s.name)} · ${esc(s.key)}</span>`).join('')||''}</div><div class="world-actions"><button class="button primary" id="motion-save">保存分析记录</button>${getModelInfo().external.cloud?.configured&&!s.cloudResult?`<button class="button secondary" id="cloud-motion-analyze" ${s.cloudLoading?'disabled':''}>${s.cloudLoading?'正在分析关键画面…':'云端动作理解'}</button>`:''}<a class="button secondary" href="${href('workshop',r.archive)}">返回技艺工坊</a></div>${cloudResult(s)}</div>`:empty('等待练习视频','上传本地视频后开始实际关键点分析。')}</section></section></main>`;}

function cloudResult(state){
 if(state.cloudError)return `<div class="commerce-note">${esc(state.cloudError)}</div>`;
 const d=state.cloudResult;if(!d)return '';
 return `<section class="cloud-visual-result"><div class="eyebrow"><i></i> 云端多模态 · 结合中餐知识库</div><h3>智能研习建议</h3><p>${esc(d.answer)}</p><div class="world-actions"><button type="button" class="plain-link" id="visual-speak">▶ 朗读</button><button type="button" class="plain-link" id="voice-stop">停止语音</button>${(d.retrieval?.results||[]).slice(0,3).map(r=>`<a class="button secondary" href="${esc(r.url)}">${esc(r.title)} →</a>`).join('')}</div></section>`;
}
function jpeg(image,w,h,label){const c=document.createElement('canvas'),scale=Math.min(1,(label.includes('视频')?640:1600)/Math.max(w,h));c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));c.getContext('2d').drawImage(image,0,0,c.width,c.height);let data,limit=label.includes('视频')?175000:1350000;
 for(const quality of [.81,.72,.6,.5,.38,.25]){data=c.toDataURL('image/jpeg',quality).split(',')[1];if(data&&data.length<=limit)break;}
 c.width=c.height=1;if(!data||data.length>limit)throw Error('画面转码失败，请尝试截图或较短的视频。');
 return {mime:'image/jpeg',data,label};}
export async function runCloudVision(ctx,kind){
 const state=kind==='motion'?ctx.motionState:ctx.visionState;if(!state||state.cloudLoading)return;
 state.cloudLoading=true;state.cloudError=null;ctx.refresh();
 try{let images=[],archive,question;
  if(kind==='motion'){const a=archives.find(x=>x.id===state.archive);archive=a?.id;const video=document.createElement('video');video.muted=true;video.preload='auto';video.playsInline=true;video.src=state.url;await metadata(video);
   for(let i=0;i<6;i++){const at=Math.max(.04,Math.min(video.duration-.05,(i+.5)*video.duration/6));await seek(video,at);images.push(jpeg(video,video.videoWidth,video.videoHeight,'用户练习视频 '+at.toFixed(1)+' 秒的关键画面'));}
   video.removeAttribute('src');video.load();question='请复盘这六张按时间抽取的烹饪画面。先说看到了什么食材，再选两三个变化最明显的时间点，分别写出秒数、可见动作和判断依据。对照'+(a?.short||'所选技艺')+'的工序（'+(a?.steps?.map(x=>x.name).join('、')||'以画面为准')+'），最后给一条下次练习能检查的具体建议。看不清就说明，不要猜测帧间动作、温度、熟度或打分。用自然中文分行回答，全文控制在220字以内。';
  }else{const image=await loadImage(state.image);images=[jpeg(image,image.naturalWidth,image.naturalHeight,'用户选中的真实美食照片')];archive=state.results?.[0]?.archive;const candidates=(state.results||[]).map(r=>archives.find(a=>a.id===r.archive)?.short).filter(Boolean);question='请只依据这张实拍照片识别食物，可包含档案外的菜品。先给出能确认的名称，结合颜色、形状与配料描述观察依据。有多种可能时说明差别，不要把看不清的配料说成确定事实。不要仅凭静态图推断出锅时间、具体火候或熟度。补充一条实用的制作建议。自然中文，180字内。';}
  if(kind==='food'){
   if(ctx.visionState!==state)return;
   const label=document.querySelector('#image-progress');if(label)label.textContent='正在上传并分析照片中的食物与食材…';
  }
  // A specific question replaces the guided analysis, including its default length and extra tips.
  if(state.prompt?.question?.trim())question=state.prompt.question.trim();
  const r=await apiFetch('/api/assistant-visual',{method:'POST',headers:{'Content-Type':'application/json',...telemetryHeaders()},body:JSON.stringify({question,archive,images}),onProgress:(i,n)=>{
   if((kind==='motion'?ctx.motionState:ctx.visionState)!==state)return;
   const box=document.querySelector(kind==='motion'?'#cloud-motion-analyze':'#image-progress');
   if(box)box.textContent=i<n?'分批上传 '+i+' / '+n+' · '+Math.round(i/n*100)+'%':'上传完成，正在分析…';
  },signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(100000):undefined});const result=await r.json();if(!r.ok||!result.answer?.trim())throw Error(result.error||'云端分析未返回解说，请重试。');if(state!==(kind==='motion'?ctx.motionState:ctx.visionState))return;state.cloudResult=result;ctx.visualReply?.(kind,state);ctx.eventLog?.('cloud_visual',{kind,archive});
 }catch(e){state.cloudError=kind==='food'&&/fetch|network|abort|timeout|load failed/i.test(e.message||'')?'照片已读取，网络传输未完成。请重试这张照片。':kind==='motion'&&e.message==='云服务暂时不可用'?'本次关键画面解说未能返回。可点「云端动作理解」再次分析，无需重新选择视频。':e.message||'云端分析暂时不可用';}finally{state.cloudLoading=false;ctx.refresh();}
}
