import {accountPage,loadAccount,submitAccount,accountCommand} from './account.js';
import {submitOperations} from './operations-ui.js';
import {archives,areas,categories,regions} from '../archives.js';
import {stories,experiences,brands} from '../platform-data.js';
import {esc,href,arrow,currency,today,formData,download,intro,heading,empty} from './shared.js';
import {culturePage,storiesPage,storyPage,learningPage,comparePage,layerCards,pathPanel,detailBridge,layerRoutes} from './culture.js';
import {marketPage,experiencePage,cartPage,bookingsPage,getExperience,experienceCard} from './market.js';
import {industryPage,merchantArchivePage,draftFromArchive,blankStep,promotionText} from './industry.js';
import {ecosystemPage,brandPage,worldPage,worldCardText,mascotPage} from './ecosystem.js';
import {initializeAssistant,assistantPage,generateAnswer,rank,spokenAnswer,voiceSpeak,voiceStop,listenToVoice} from './assistant.js';

import {graphPage,cuisinesPage,venuesPage} from './knowledge.js';
import {recognizePage,runRecognition,motionPage,runMotion,runCloudVision,visionJourneyPanel} from './vision.js';
import {adminPage,loadAdmin,adminCommand,submitAdmin,communityPage,communityLoad,submitCommunity,communityInteraction} from './admin.js';
import {api,profileId,switchProfile,backendReady} from './persistence.js';
import {quizPanel,passportPage,agentFeature} from './passport.js';
import {buildTour,tourPage,cocreatePage} from './tour.js';
import {creativePage,makeCreative,saveCreativeImage,exhibitionPage} from './creative.js';
import {simulatorPage,setupSimulator,simInput,simClick} from './simulator.js';
import {learningPlanPage,buildLearningPlan} from './learning-plan.js';
import {planAction,cloudAction,personalAnswer} from './agent-actions.js';
const byId=id=>archives.find(a=>a.id===id);
const pages=new Set(['culture','stories','story','learning','compare','market','experience','cart','bookings','industry','merchant-archive','ecosystem','assistant','brand','world','mascot','tour','co-create','passport','community','admin','recognize','motion','graph','cuisines','venues','creative','exhibition','simulator','learning-plan','me','feedback','account']);
const labels={culture:'文化探索',stories:'食艺故事',story:'食艺故事',learning:'数字工坊',compare:'技法对照台',market:'体验预约',experience:'体验详情',cart:'体验清单',bookings:'我的预约',industry:'产业赋能', 'merchant-archive':'共创档案',ecosystem:'生态拓展',assistant:'小食匠智能体',brand:'品牌联名',world:'国际文化传播',mascot:'角色设计',tour:'个性化文旅', 'co-create':'用户共创',passport:'研习护照',community:'食艺社区',admin:'运营工作台',recognize:'美食图像识别',motion:'动作辅助分析',graph:'文化知识图谱',cuisines:'八大菜系',venues:'文化场所',creative:'数字文创',exhibition:'数字展厅',simulator:'交互工坊','learning-plan':'研习计划',me:'我的食艺',feedback:'体验反馈',account:'我的账号'};
export function createPlatform(base){
 const defaults={cart:[],bookings:[],merchant:null,workDraft:null,workorders:[],campaigns:[],promotionDraft:null,collabs:[],chat:[],voiceAuto:true,voiceStyle:99,voiceSpeed:1.05,voiceRevision:0,assistantMode:'retrieval',assistantModeChosen:false,pathArchive:'xiaolong',contributions:[],tourDraft:null,tours:[],quizRecords:{},agent3d:false,communityLocal:[],motionAnalyses:[],lastRecognized:null,visionJourney:null,feedbackPending:[]};
 const state={...defaults,...base.read('platform-v3',{})};if(state.voiceRevision!==3){state.voiceRevision=3;state.voiceStyle=99;state.voiceSpeed=1.05;}let asking=false,panelOpen=false,pendingAction=null;
 const ctx={...base,state,admin:{},communityPosts:null};const persist=()=>base.write('platform-v3',state);const nav=(page,id='',params={})=>{location.hash=href(page,id,params);};
 const refresh=()=>base.render(false);ctx.refresh=refresh;ctx.persist=persist;
 ctx.visualReply=(kind,item)=>{
   if(!item.prompt?.chat||!item.cloudResult?.answer)return;
   const motion=kind==='motion',answer=item.cloudResult.answer;
   const entry={question:item.prompt.question||(motion?'分析这段练习视频':'这张照片里是什么食物？'),category:motion?'视频分析':'美食识别',archive:item.archive||null,body:answer,model:item.cloudResult.model||'',mode:'小食匠 · 画面分析',links:[],sources:[],trace:[],success:true,createdAt:new Date().toISOString()};
   state.chat=[...state.chat,entry].slice(-60);persist();
   if(state.voiceAuto&&['recognize','motion','assistant'].includes(current().page))voiceSpeak(answer,base.notify,99,state.voiceSpeed);
 };
 const current=()=>base.getRoute();
 if(backendReady&&state.feedbackPending?.length){Promise.allSettled(state.feedbackPending.map(sendFeedback)).then(results=>{state.feedbackPending=state.feedbackPending.filter((_,i)=>results[i].status!=='fulfilled');persist();});}

 const update=(key,value)=>{const route=current(),params=Object.fromEntries(route.params);if(value)params[key]=value;else delete params[key];nav(route.page,route.id,params);};
 const noteRecords=()=>base.getObservations();
 function actionResult(entry,success,message){base.eventLog?.('agent_tool',{feature:'assistant',archive:entry.command?.archive||'',command:entry.command?.type,success});base.eventLog?.('ai_task_complete',{feature:'assistant',task:entry.task||'knowledge_answer',success});entry.status=success?'已完成':'需要操作';entry.body=message;entry.trace??=[];entry.trace.push({name:'实际执行',detail:success?entry.command?.label||'已完成':message});persist();base.notify(message);const node=document.querySelector('#agent-last-action');if(node)node.textContent=message;if(state.voiceAuto&&entry.command?.type!=='video'&&entry.command?.command!=='play')voiceSpeak(message,base.notify,state.voiceStyle,state.voiceSpeed);}
 async function perform(entry){const action=entry.command;if(!action)return;const player=document.querySelector('video.native-player');
  if(action.type==='video'||action.command==='play'){voiceStop();if(!player){actionResult(entry,false,'正在加载技艺影像，请稍后再试。');return;}try{player.muted=false;player.volume=1;await player.play();actionResult(entry,true,'已为你播放制作影像。');}catch{try{player.muted=true;await player.play();actionResult(entry,true,'制作影像已播放，可点击播放器开启声音。');}catch{actionResult(entry,false,'已打开正确的制作影像，请点击播放器开始播放。');}}return;}
  if(action.type==='player'){if(!player){actionResult(entry,false,'当前页面没有可以控制的制作影像。');return;}if(action.command==='pause'){player.pause();actionResult(entry,true,'影像已暂停。');}else if(action.command==='rate'){player.playbackRate=action.rate;document.querySelector('[data-rate="'+action.rate+'"]')?.click();actionResult(entry,true,'播放速度已调整为 '+action.rate+' 倍。');}return;}
  if(action.type==='favorite'){const saved=base.getFavorites().has(action.archive);if(saved!==action.save)document.querySelector('[data-favorite="'+action.archive+'"]')?.click();const done=base.getFavorites().has(action.archive)===action.save;actionResult(entry,done,done?action.label+'成功。':'已打开档案，请点击收藏。');return;}
  if(action.type==='complete'){if(!document.querySelector('.done-pill'))document.querySelector('[data-complete]')?.click();actionResult(entry,Boolean(document.querySelector('.done-pill')),'本环节学习记录已更新。');return;}
  if(action.unavailable){actionResult(entry,false,'这个环节的准确制作实拍尚未取得。我已打开对应工序，你可以听我讲解制作方法。');return;}
  actionResult(entry,true,'已为你'+action.label+'。');
 }
 ctx.ask=async(question,voice=false)=>{
   const q=question.trim();if(!q||asking)return;asking=true;const started=Date.now(),task=/^(你是谁|你叫什么|你好|嗨|哈喽|想吃|想不想|在吗|你好吗|谢谢|早安|晚安)/.test(q)?'general_dialogue':'knowledge_answer';base.eventLog?.('ai_task',{feature:'assistant',task});
   const input=document.querySelector('#assistant-question'),button=document.querySelector('#assistant-send'),status=document.querySelector('#agent-status');
   if(input)input.disabled=true;if(button){button.disabled=true;button.textContent='处理中…';}if(status)status.textContent=state.assistantMode!=='retrieval'?'正在检索技艺资料并组织回答…':'正在检索相关技艺资料…';
   try{
    let command=planAction(q,rank(q),ctx);const personal=personalAnswer(q,ctx);if(!command&&!personal&&state.assistantMode==='cloud-llm'&&/帮我|给我|请.*(?:播放|打开|规划|安排|查看|生成)/.test(q))command=await cloudAction(q,ctx);
    const entry=command?{question:q,category:'平台操作',body:'好的，我来'+command.label+'。',links:command.url?[{label:command.label,url:command.url}]:[],archive:command.archive||null,mode:'领域智能体 · 平台工具调用',command,trace:[{name:'任务理解',detail:command.label},{name:'工具选择',detail:command.type==='video'?'工序片段播放器':command.type==='tour'?'文化文旅规划':command.type==='learning-plan'?'个人学习计划':'平台操作'}],status:'正在执行',task,createdAt:new Date().toISOString()}:personal?{question:q,category:'我的食艺记录',body:personal,links:[{label:'打开我的食艺',url:'#/me'}],archive:null,mode:'实时读取本地记录',createdAt:new Date().toISOString()}:await generateAnswer(q,state.chat,state.assistantMode,ctx);
    state.chat=[...state.chat,entry].slice(-60);persist();if(!command)base.eventLog?.('ai_task_complete',{feature:'assistant',task,archive:entry.archive||'',model:entry.model||'',durationMs:Date.now()-started,success:entry.success!==false});
    if(command){if(command.type==='learning-plan'){state.learningPlan=buildLearningPlan(command.data,ctx);persist();}if(command.type==='tour'){state.tourDraft=buildTour(command.data,[...base.getFavorites()]);persist();}pendingAction=entry;if(command.url&&location.hash!==command.url){panelOpen=false;location.hash=command.url;}else{pendingAction=null;await perform(entry);if(command.type!=='player'&&command.type!=='video')refresh();else{if(input){input.disabled=false;input.value='';}if(button){button.disabled=false;button.textContent='发送';}}}}else{if(current().page!=='assistant'){panelOpen=true;refreshFloating();}else refresh();const list=document.querySelector('#chat-messages');if(list)list.scrollTop=list.scrollHeight;document.querySelector('#assistant-question')?.focus({preventScroll:true});if(voice||state.voiceAuto)voiceSpeak(spokenAnswer(entry),base.notify,state.voiceStyle,state.voiceSpeed);}
   }catch(error){base.eventLog?.('ai_task_complete',{feature:'assistant',task,durationMs:Date.now()-started,success:false});base.notify('问答服务暂时无法处理，请再试一次。');if(input)input.disabled=false;if(button){button.disabled=false;button.textContent='发送';}if(status)status.textContent='可以继续提问';}finally{asking=false;}
 };
 function refreshFloating(){const node=document.querySelector('.floating-agent');if(node)node.outerHTML=floatingAgent();else refresh();}
 function floatingAgent(){const latest=state.chat.at(-1);return `<div class="floating-agent"><button type="button" class="agent-fab" id="agent-toggle" aria-expanded="${panelOpen}" aria-label="与小食匠交流"><img src="./media/assistant-mascot.png" alt=""><span>${panelOpen?'收起对话':'问小食匠'}</span></button>${panelOpen?`<section class="agent-popover"><header><img src="./media/assistant-mascot.png" alt=""><div><b>小食匠</b><small id="agent-status">随时为你操作平台</small></div><button id="agent-close" aria-label="关闭">×</button></header><p id="agent-last-action">${latest?esc(latest.body):'你好！可以说“播放粽子第2步制作视频”或“打开四川文化地图”。'}</p><form id="assistant-form"><div class="chat-input"><button type="button" class="voice-listen" id="voice-listen">◉</button><input id="assistant-question" name="question" required maxlength="400" autocomplete="off" placeholder="告诉小食匠想做什么"><button type="submit" class="button primary" id="assistant-send">发送</button></div><small id="voice-hint">支持语音和文字指令</small></form><a class="line-link" href="#/assistant">查看完整对话 →</a></section>`:''}</div>`;} function mePage(){const notes=noteRecords(),favorites=base.getFavorites(),completed=archives.reduce((sum,a)=>sum+base.progressFor(a).done.length,0);return `<main class="inner-page">${intro('我的食艺 / MY LEARNING','我的文化研习记录','收藏、学习、体验预约与参与共创的个人记录。')}<section class="wrap platform-section"><div class="personal-grid"><a href="#/archives?saved=1"><b>${favorites.size}</b><h3>收藏技艺</h3><p>收藏的数字文化档案</p>${arrow}</a><a href="#/services"><b>${completed}</b><h3>已完成环节</h3><p>个人研习学习进度</p>${arrow}</a><a href="#/bookings"><b>${state.bookings.filter(x=>x.status==='已保存').length}</b><h3>预约意向</h3><p>已保存的体验计划</p>${arrow}</a><a href="#/industry?tab=archive"><b>${state.contributions.length}</b><h3>共创线索</h3><p>待核实的技艺观察记录</p>${arrow}</a></div>${visionJourneyPanel(ctx)}${heading('最近观察记录','从工坊视频时间点形成可追溯的研习笔记。')}<div class="work-records">${notes.length?notes.slice(0,12).map(n=>`<article class="business-record"><div><b>${esc(byId(n.archive)?.short||'技艺记录')} · ${esc(n.dimension)}</b><p>${esc(n.note)}</p></div><a class="button secondary" href="${href('workshop',n.archive,{step:String(n.step),clip:n.mediaId,...(Number.isFinite(n.seconds)?{at:String(n.seconds)}:{})})}">回到观察 ${arrow}</a></article>`).join(''):empty('尚无个人观察记录','在数字工坊中记录你看到的关键动作。',href('workshop'),'进入工坊')}</div><div class="world-actions"><button id="export-personal" class="button primary">导出我的食艺记录 ↓</button><a class="button secondary" href="#/assistant">查看智能体历史对话</a><a class="button secondary" href="#/learning-plan">我的研习计划</a><a class="button secondary" href="#/feedback">提交体验反馈</a></div><div class="commerce-note"><b>账号与个人记录</b><p>当前浏览器保存学习、收藏、体验意向和观察记录。跨设备同步尚未接通。</p><a class="button secondary" href="#/account">查看记录存储说明</a></div></section></main>`;}
 function feedbackPage(){
  return `<main class="inner-page">${intro('用户共创 / EXPERIENCE FEEDBACK','分享你的真实体验','帮助团队了解文化导览、数字研习与体验服务的使用情况。')}<section class="wrap platform-section"><form id="feedback-form" class="industry-form"><label class="x-field"><span>你的使用场景</span><select name="audience" required><option>美食爱好者</option><option>青年学生</option><option>文旅用户</option><option>餐饮从业者</option><option>海外中餐爱好者</option><option>其他</option></select></label><label class="x-field"><span>体验功能</span><select name="module" required><option>小食匠智能体</option><option>数字工坊</option><option>文化图谱与地图</option><option>体验预约</option><option>国际传播</option><option>整体平台</option></select></label><label class="x-field"><span>操作便捷程度</span><select name="usability" required>${[5,4,3,2,1].map(n=>`<option value="${n}">${n} 分</option>`).join('')}</select></label><label class="x-field"><span>内容帮助程度</span><select name="value" required>${[5,4,3,2,1].map(n=>`<option value="${n}">${n} 分</option>`).join('')}</select></label><label class="x-field wide"><span>使用感受或建议</span><textarea name="comment" rows="4" maxlength="1000" placeholder="你实际尝试了哪些操作？哪些地方还需要改进？"></textarea></label><button class="button primary" type="submit">提交真实体验反馈 ${arrow}</button></form><div class="commerce-note">反馈用于项目功能验证及改进，提交后进入运营工作台。${state.feedbackPending?.length?' 当前有 '+state.feedbackPending.length+' 条离线待同步反馈。':''}</div></section></main>`;
 }
 async function sendFeedback(item){
  if(!backendReady)throw Error('尚未连接平台服务');
  return api('/api/feedback',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({profile:profileId,item})});
 }
 function renderPage(route){const views={culture:()=>culturePage(ctx),stories:()=>storiesPage(ctx,route),story:()=>storyPage(ctx,route.id),learning:()=>learningPage(ctx),compare:()=>comparePage(ctx,route),market:()=>marketPage(ctx,route),experience:()=>experiencePage(ctx,route.id),cart:()=>cartPage(ctx),bookings:()=>bookingsPage(ctx),industry:()=>industryPage(ctx,route), 'merchant-archive':()=>merchantArchivePage(ctx,route.id),ecosystem:()=>ecosystemPage(ctx),assistant:()=>assistantPage(ctx),brand:()=>brandPage(ctx,route),world:()=>worldPage(ctx,route),mascot:mascotPage,tour:()=>tourPage(ctx,route),'co-create':()=>cocreatePage(ctx),passport:()=>passportPage(ctx),community:()=>communityPage(ctx),admin:()=>adminPage(ctx,route),recognize:()=>recognizePage(ctx),motion:()=>motionPage(ctx),graph:()=>graphPage(ctx,route),cuisines:()=>cuisinesPage(ctx,route),venues:()=>venuesPage(ctx,route),creative:()=>creativePage(ctx,route),exhibition:()=>exhibitionPage(ctx,route),simulator:()=>simulatorPage(ctx,route),'learning-plan':()=>learningPlanPage(ctx,route),me:mePage,feedback:feedbackPage,account:()=>accountPage(ctx)};return views[route.page]?.()||null;}
 function collectWork(form){const {title,region,category,introduction,creator,license}=formData(form);const steps=[...form.querySelectorAll('.draft-step')].map(el=>Object.fromEntries(['name','key','action','judgment','issue','mediaUrl'].map(k=>[k,el.querySelector(`[name="step-${k}"]`).value.trim()])));return {title:title.trim(),region:region.trim(),category,introduction:introduction.trim(),creator:creator.trim(),license:license.trim(),steps};}
 function saveBooking(item){state.bookings.unshift({...item,id:crypto.randomUUID(),status:'已保存',createdAt:new Date().toISOString()});base.eventLog?.('booking_created',{experience:item.experience});}
 function selectCompareExport(){const r=current(),left=byId(document.querySelector('#compare-left').value),right=byId(document.querySelector('#compare-right').value),leftStep=Number(document.querySelector('#compare-step-left').value),rightStep=Number(document.querySelector('#compare-step-right').value);return {type:'技法对照记录',left:{name:left.name,step:left.steps[leftStep]},right:{name:right.name,step:right.steps[rightStep]},createdAt:new Date().toISOString()};}
 function handleClick(event){
  const t=event.target.closest('button,a');if(!t)return false;
  const id=t.id;
  if(current().page==='simulator'&&simClick(ctx,t))return true;
  if(id==='creative-download'){saveCreativeImage(ctx);return true;}
  if(id==='creative-save'&&ctx.creativeConfig){state.creativeWorks??=[];state.creativeWorks.unshift({...ctx.creativeConfig,createdAt:new Date().toISOString()});persist();base.notify('作品已加入个人记录');return true;}
  if(id==='exhibition-export'){download('食艺有数-数字展厅.json',state.exhibitionDraft||{});return true;}
  if(id==='learning-plan-export'&&state.learningPlan){download('食艺有数-研习计划.json',state.learningPlan);return true;}
  if(id==='visual-speak'){
   const item=current().page==='motion'?ctx.motionState:ctx.visionState;
   if(item?.cloudResult?.answer)voiceSpeak(item.cloudResult.answer,base.notify,99,state.voiceSpeed);
   return true;
  }
  if(id==='photo-choose'){document.getElementById('vision-photo')?.click();return true;}
  if(id==='photo-retry'&&ctx.visionState?.image){void runRecognition(ctx,null,ctx.visionState.image,false,ctx.visionState.prompt);return true;}
  if(id==='photo-local'&&ctx.visionState?.image){void runRecognition(ctx,null,ctx.visionState.image,true);return true;}
  if(id==='cloud-food-analyze'||id==='cloud-motion-analyze'){runCloudVision(ctx,id==='cloud-motion-analyze'?'motion':'food');return true;}
  if(t.dataset.visionSample){runRecognition(ctx,null,t.dataset.visionSample);return true;}
  if(t.dataset.visionJourney){
    const a=byId(t.dataset.visionJourney);if(!a)return true;
    state.lastRecognized=a.id;
    state.learningPlan=buildLearningPlan({archive:a.id,days:3,minutes:25,level:'入门'},ctx);
    state.tourDraft=buildTour({region:a.region,archive:a.id,duration:'半日',days:1,budget:300,interest:a.category,audience:'个人文化体验'},[a.id,...base.getFavorites()]);
    state.visionJourney={archive:a.id,days:state.learningPlan.days.length,minutes:25,budget:300,learningPlan:state.learningPlan,tour:state.tourDraft,createdAt:new Date().toISOString()};
    if(!state.tours.some(t=>t.id===state.tourDraft.id))state.tours.unshift(state.tourDraft);
    persist();base.eventLog?.('visual_learning_journey',{archive:a.id});refresh();document.querySelector('.vision-journey')?.scrollIntoView({behavior:'smooth',block:'start'});base.notify('文化研习方案已生成并保存');return true;
  }
  if(id==='vision-journey-export'&&state.visionJourney){download('食艺有数-文化研习方案.json',state.visionJourney);return true;}
  if(t.dataset.journeyOpen&&state.visionJourney){event.preventDefault();if(t.dataset.journeyOpen==='plan'){state.learningPlan=state.visionJourney.learningPlan||state.learningPlan;persist();nav('learning-plan','',{dish:state.visionJourney.archive});}else{state.tourDraft=state.visionJourney.tour||state.tourDraft;persist();nav('tour','',{region:byId(state.visionJourney.archive).region});}return true;}
  if(t.dataset.visionConfirm){state.lastRecognized=t.dataset.visionConfirm;persist();nav('assistant');setTimeout(()=>ctx.ask('请介绍'+byId(t.dataset.visionConfirm)?.short+'的文化与制作技艺'),160);return true;}
  if(t.dataset.motionSample){runMotion(ctx,null,t.dataset.practiceArchive||'wok',t.dataset.motionSample);return true;}
  if(id==='motion-save'&&ctx.motionState?.report){state.motionAnalyses.unshift(ctx.motionState.report);persist();base.notify('动作分析已加入个人研习记录');return true;}
  if(current().page==='admin'&&(id.startsWith('admin-')||t.dataset.adminEdit||t.dataset.adminArchive||t.dataset.reviewPost)){adminCommand(ctx,t,current().params.get('tab')||'operations').catch(e=>base.notify(e.message));return true;}
  if(id==='community-refresh'){communityLoad(ctx);return true;}
  if(t.dataset.communityLike){communityInteraction(ctx,'like',t.dataset.communityLike).catch(e=>base.notify(e.message));return true;}
  if(id==='account-logout'||id==='account-delete'){accountCommand(ctx,id).catch(e=>base.notify(e.message));return true;}
  if(t.dataset.agentRating){base.eventLog?.('ai_rating',{feature:'assistant',rating:Number(t.dataset.agentRating)});base.notify('感谢你的实际体验反馈');t.closest('.agent-rating')?.remove();return true;}
  if(id==='copy-profile'){navigator.clipboard?.writeText(profileId).then(()=>base.notify('已复制个人同步码')).catch(()=>base.notify(profileId));return true;}
  if(t.dataset.quizArchive){const a=byId(t.dataset.quizArchive),n=Number(t.dataset.quizStep);if(a&&a.steps[n]){const value={archive:a.id,step:n,index:Number(t.dataset.quizIndex),correct:t.dataset.quizCorrect==='true',createdAt:new Date().toISOString()};state.quizRecords[a.id+'-'+n]=value;persist();base.eventLog?.('judgment_practice',{archive:a.id,step:n,correct:value.correct});const panel=document.querySelector('#judgment-quiz');if(panel)panel.outerHTML=quizPanel(ctx,a,n);base.notify(value.correct?'已记录正确判断':'已保存练习，请回看影像。');}return true;}
  if(id==='passport-export'){download('食艺有数-研习护照.json',{progress:archives.map(a=>({archive:a.id,...base.progressFor(a)})).filter(a=>a.done.length),judgments:Object.values(state.quizRecords),observations:noteRecords(),simulations:state.simResults||[],motionAnalyses:state.motionAnalyses||[]});return true;}
  if(id==='agent-3d-toggle'){state.agent3d=!state.agent3d;persist();refresh();return true;}
  if(t.dataset.modelAngle){const viewer=document.querySelector('#mascot-model');if(viewer){viewer.removeAttribute('auto-rotate');viewer.cameraOrbit=t.dataset.modelAngle;viewer.jumpCameraToGoal?.();document.querySelector('#model-rotate').textContent='自动旋转';}return true;}
  if(id==='model-play'){const viewer=document.querySelector('#mascot-model');if(viewer){if(viewer.paused){viewer.play();t.textContent='暂停动作';}else{viewer.pause();t.textContent='播放动作';}}return true;}
  if(id==='model-rotate'){const viewer=document.querySelector('#mascot-model');if(viewer){const rotating=viewer.hasAttribute('auto-rotate');viewer.toggleAttribute('auto-rotate',!rotating);t.textContent=rotating?'自动旋转':'停止旋转';}return true;}
  if(id==='tour-save'&&state.tourDraft){if(!state.tours.some(t=>t.id===state.tourDraft.id))state.tours.unshift(state.tourDraft);persist();refresh();base.notify('文旅路线已保存');return true;}
  if(id==='tour-export'&&state.tourDraft){download('中华食艺-文旅研习路线.json',state.tourDraft);return true;}
  if(t.dataset.tourOpen){state.tourDraft=state.tours.find(x=>x.id===t.dataset.tourOpen);persist();refresh();return true;}
  if(id==='agent-toggle'||id==='agent-close'){panelOpen=id==='agent-toggle'?!panelOpen:false;refreshFloating();if(panelOpen)document.querySelector('#assistant-question')?.focus();return true;}
  if(id==='market-search-button'){update('q',document.querySelector('#market-search').value.trim());return true;}
  if(t.dataset.confirmCart){const item=state.cart.find(x=>x.id===t.dataset.confirmCart);if(item){saveBooking(item);state.cart=state.cart.filter(x=>x.id!==item.id);persist();base.notify('预约意向已保存，可进入课前研习');refresh();}return true;}
  if(t.dataset.removeCart){state.cart=state.cart.filter(x=>x.id!==t.dataset.removeCart);persist();refresh();return true;}
  if(id==='confirm-all-cart'){state.cart.forEach(saveBooking);state.cart=[];persist();nav('bookings');base.notify('体验清单已保存为预约意向');return true;}
  if(t.dataset.cancelBooking){state.bookings=state.bookings.map(x=>x.id===t.dataset.cancelBooking?{...x,status:'已取消'}:x);persist();refresh();base.notify('已取消本地预约意向');return true;}
  if(id==='export-bookings'){download('中华食艺-预约意向.json',{type:'本地演示预约',bookings:state.bookings});return true;}
  if(id==='merchant-export'&&state.merchant){download('中华食艺-商家入驻资料.json',state.merchant);return true;}
  if(id==='apply-archive-template'){const selectedId=document.querySelector('#archive-template').value;state.workDraft=draftFromArchive(selectedId);persist();nav('industry','',{tab:'archive',...(selectedId?{archive:selectedId}:{})});refresh();base.notify('已应用技艺模板，可编辑工序');return true;}
  if(id==='add-draft-step'||t.dataset.removeDraftStep!==undefined||id==='save-work-draft'){const form=document.querySelector('#merchant-archive-form');if(!form)return true;const draft=collectWork(form);if(id==='add-draft-step')draft.steps.push(blankStep());else if(t.dataset.removeDraftStep!==undefined&&draft.steps.length>1)draft.steps.splice(Number(t.dataset.removeDraftStep),1);state.workDraft=draft;persist();refresh();if(id==='save-work-draft')base.notify('建档草稿已保存');return true;}
  if(t.dataset.exportWork){const data=state.workorders.find(x=>x.id===t.dataset.exportWork);if(data)download('中华食艺-共创技艺档案.json',data);return true;}
  if(t.dataset.exportCampaign){const data=state.campaigns.find(x=>x.id===t.dataset.exportCampaign);if(data)download('中华食艺-推广方案.txt',data.title+'\n\n'+data.body+'\n\n'+data.outline,'text/plain;charset=utf-8');return true;}
  if(t.dataset.selectBrand){nav('brand','',{theme:t.dataset.selectBrand});setTimeout(()=>document.querySelector('#brand-form-section')?.scrollIntoView({block:'start'}),100);return true;}
  if(t.dataset.exportBrand){const data=state.collabs.find(x=>x.id===t.dataset.exportBrand);if(data)download('中华食艺-联名意向.json',data);return true;}
  if(t.dataset.copyWorld){const text=worldCardText(t.dataset.copyWorld,current().params.get('lang')||'en');navigator.clipboard?.writeText(text).then(()=>base.notify('已复制双语文化卡')).catch(()=>{download('中华食艺-双语文化卡.txt',text,'text/plain;charset=utf-8');base.notify('已下载双语文化卡');});if(!navigator.clipboard){download('中华食艺-双语文化卡.txt',text,'text/plain;charset=utf-8');base.notify('已下载双语文化卡');}return true;}
  if(t.dataset.exportWorld){download('中华食艺-双语文化卡.txt',worldCardText(t.dataset.exportWorld,current().params.get('lang')||'en'),'text/plain;charset=utf-8');return true;}
  if(t.dataset.question){ctx.ask(t.dataset.question);return true;}
  if(t.dataset.speakAnswer!==undefined){const answer=state.chat[Number(t.dataset.speakAnswer)];if(answer)voiceSpeak(answer.body,base.notify,state.voiceStyle,state.voiceSpeed);return true;}
  if(id==='voice-listen'){listenToVoice(ctx);return true;}
  if(id==='voice-preview'){voiceStop();voiceSpeak('你好，我是小食匠。想了解哪道菜的做法？我们可以从你感兴趣的地方开始。',base.notify,state.voiceStyle,state.voiceSpeed);return true;}
  if(id==='voice-stop'){voiceStop();return true;}
  if(id==='agent-clear'){voiceStop();state.chat=[];persist();refresh();return true;}
  if(id==='compare-play'||id==='compare-pause'){const players=[...document.querySelectorAll('.compare-visual video.native-player')];if(!players.length){base.notify('这两个工序当前以照片或原站记录为主。');return true;}for(const player of players){if(id==='compare-play'){player.currentTime=0;player.muted=true;player.play().catch(()=>base.notify('可点击视频原生播放按钮。'));}else player.pause();}return true;}
  if(id==='compare-export'){download('中华食艺-技法对照记录.json',selectCompareExport());base.notify('已导出本次技法对照');return true;}
  if(t.dataset.contributeNote){const note=noteRecords().find(x=>x.id===t.dataset.contributeNote);if(note&&!state.contributions.some(c=>c.noteId===note.id)){state.contributions.unshift({...note,noteId:note.id,id:crypto.randomUUID(),status:'待核实',createdAt:new Date().toISOString()});persist();refresh();base.notify('已保存为共创线索，待核实');}return true;}
  if(t.dataset.exportContribution){const record=state.contributions.find(c=>c.id===t.dataset.exportContribution);if(record)download('中华食艺-共创线索.json',record);return true;}
  if(id==='export-local-events'){let events=[];try{events=JSON.parse(localStorage.getItem('shiyi-web-events-pending')||'[]')}catch{}download('食艺有数-本机运营事件.json',{scope:'本机浏览器',events});return true;}
  if(id==='export-personal'){download('中华食艺-个人记录.json',{bookings:state.bookings,observations:noteRecords(),favorites:[...base.getFavorites()],contributions:state.contributions,learningPlan:state.learningPlan,tours:state.tours,chat:state.chat,visionJourney:state.visionJourney});return true;}
  return false;
 }
 function handleSubmit(event){const form=event.target,id=form.id;
  if(id==='account-form'||id==='account-preferences'){event.preventDefault();submitAccount(ctx,form,event.submitter).catch(e=>base.notify(e.message));return true;}
  if(id==='admin-ops-filter'||id==='admin-ops-transaction'||id==='admin-ops-cloud-import'){event.preventDefault();submitOperations(ctx,form,()=>loadAdmin(ctx,'operations')).catch(e=>base.notify(e.message));return true;}
  if(id==='feedback-form'){event.preventDefault();const item={...formData(form),id:crypto.randomUUID(),createdAt:new Date().toISOString()};const button=form.querySelector('button[type=submit]');button.disabled=true;sendFeedback(item).then(()=>{form.reset();base.notify('感谢反馈，已提交至平台。');}).catch(()=>{state.feedbackPending??=[];state.feedbackPending.push(item);persist();base.notify('反馈已保存在本机，连接后同步。');}).finally(()=>{button.disabled=false;});return true;}

  if(id==='creative-form'){event.preventDefault();const data=formData(form);makeCreative(ctx,data).then(()=>{ctx.creativeConfig=data;refresh();}).catch(e=>base.notify(e.message));return true;}
  if(id==='exhibition-form'){event.preventDefault();state.exhibitionDraft=formData(form);persist();refresh();base.notify('数字展厅已生成');return true;}
  if(id==='learning-plan-form'){event.preventDefault();state.learningPlan=buildLearningPlan(formData(form),ctx);persist();refresh();base.notify('研习计划已生成');return true;}
  if(id==='vision-form'){event.preventDefault();runRecognition(ctx,form.elements.photo.files[0]);return true;}
  if(id==='motion-form'){event.preventDefault();runMotion(ctx,form.elements.video.files[0],form.elements.archive.value);return true;}
  if(id==='admin-cloud-form'){event.preventDefault();const data=formData(form);api('/api/admin/cloud',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,clearKey:form.elements.clearKey.checked})}).then(()=>{initializeAssistant();return loadAdmin(ctx,'agent');}).then(()=>base.notify('云端配置已保存')).catch(e=>base.notify(e.message));return true;}
  if(id==='admin-rag-form'){event.preventDefault();api('/api/rag-search',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:form.elements.question.value})}).then(result=>{ctx.admin.ragResults=result;refresh();}).catch(e=>base.notify(e.message));return true;}
  if(id==='admin-step-video-form'){event.preventDefault();const file=form.elements['admin-clip-file']?.files?.[0]||document.querySelector('#admin-clip-file')?.files?.[0];if(!file)return true;
    const query=new URLSearchParams(Object.fromEntries(new FormData(form)));query.set('confirmed',form.elements.confirmed.checked?'1':'');const button=form.querySelector('button[type=submit]');button.disabled=true;button.textContent='正在上传并合成讲解…';
    api('/api/admin/step-video?'+query,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:file}).then(()=>{base.notify('专项实拍已发布，正在刷新工坊。');location.reload();}).catch(e=>{base.notify(e.message);button.disabled=false;button.textContent='上传、裁剪与合成讲解';});return true;
  }
  if(id==='admin-editor-form'){event.preventDefault();submitAdmin(ctx,form).catch(e=>base.notify(e.message));return true;}
  if(id==='community-form'){event.preventDefault();submitCommunity(ctx,form).catch(e=>base.notify(e.message));return true;}
  if(form.dataset.communityComment){event.preventDefault();communityInteraction(ctx,'comment',form.dataset.communityComment,form.elements.text.value).catch(e=>base.notify(e.message));return true;}
  if(id==='profile-form'){event.preventDefault();if(!switchProfile(form.elements.code.value.trim()))base.notify('同步码无效');return true;}
  if(id==='tour-form'){event.preventDefault();state.tourDraft=buildTour(formData(form),[...base.getFavorites()]);persist();refresh();base.notify('已为你生成食艺文旅路线');return true;}
  if(id==='assistant-form'){event.preventDefault();ctx.ask(form.elements.question.value);return true;}
  if(id==='experience-booking'){event.preventDefault();const item=getExperience(form.dataset.experience),data=formData(form),quantity=Number(data.quantity);if(!item||!Number.isInteger(quantity)||quantity<1||quantity>item.capacity||!data.date||data.date<today()){base.notify('请选择有效日期及人数');return true;}const record={id:crypto.randomUUID(),experience:item.id,archive:item.archive,date:data.date,slot:data.slot,quantity,total:item.price*quantity,note:data.note.trim(),createdAt:new Date().toISOString()};if(event.submitter?.value==='cart'){state.cart.unshift(record);persist();base.notify('已加入体验清单');nav('cart');}else{saveBooking(record);persist();base.notify('预约意向已保存，可进行课前研习');nav('bookings');}return true;}
  if(id==='merchant-form'){event.preventDefault();const data=formData(form);if(!data.name.trim()||!data.intro.trim()||!data.region.trim()){base.notify('请填写完整的机构名称、地域和简介');return true;}state.merchant={...data,name:data.name.trim(),updatedAt:new Date().toISOString(),status:'本地已保存'};persist();refresh();base.notify('商家档案已保存');return true;}
  if(id==='merchant-archive-form'){event.preventDefault();const draft=collectWork(form);if(!draft.title||!draft.creator||!draft.license||!draft.introduction||!draft.steps.length||draft.steps.some(s=>!s.name||!s.action||!s.key||!s.judgment)){base.notify('请完整填写资料及工序的必填信息');return true;}const record={...draft,id:crypto.randomUUID(),createdAt:new Date().toISOString(),status:'共创草稿'};state.workorders.unshift(record);state.workDraft=null;persist();base.notify('数字档案已保存，支持预览和导出');nav('merchant-archive',record.id);return true;}
  if(id==='promotion-form'){event.preventDefault();const data=formData(form);if(!data.brand.trim()||!data.goal.trim()){base.notify('请填写品牌与推广目标');return true;}state.promotionDraft=data;state.campaigns.unshift({...data,...promotionText(data),id:crypto.randomUUID(),createdAt:new Date().toISOString()});persist();refresh();base.notify('推广草案已生成');return true;}
  if(id==='brand-form'){event.preventDefault();const data=formData(form);if(!data.brand.trim()||!data.goal.trim()){base.notify('请填写品牌或机构名称及共创需求');return true;}state.collabs.unshift({...data,theme:form.dataset.theme,id:crypto.randomUUID(),createdAt:new Date().toISOString(),status:'本地意向'});persist();refresh();base.notify('品牌共创意向已保存');return true;}
  return false;
 }
 function handleChange(event){const {id,value,checked}=event.target;if(event.target.dataset.orderStatus){api('/api/admin/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:event.target.dataset.orderStatus,status:value})}).then(()=>base.notify('订单状态已保存')).catch(e=>base.notify(e.message));return true;}
  if(id==='admin-clip-archive'){ctx.admin.clipArchive=value;refresh();return true;}
  if(id==='admin-clip-file'){const file=event.target.files?.[0],preview=document.querySelector('#admin-clip-preview');if(file&&preview){if(preview.src.startsWith('blob:'))URL.revokeObjectURL(preview.src);preview.src=URL.createObjectURL(file);preview.hidden=false;}return true;}
  if(id==='vision-photo'&&event.target.files?.[0]){void runRecognition(ctx,event.target.files[0]);return true;}
  if(id==='agent-photo'||id==='agent-video'){
    const file=event.target.files?.[0];if(!file)return true;
    const prompt={question:document.querySelector('#assistant-question')?.value?.trim().slice(0,300)||'',chat:true};
    voiceStop();
    if(id==='agent-photo'){nav('recognize');void runRecognition(ctx,file,null,false,prompt);}
    else{const archive=state.lastRecognized||state.chat.slice().reverse().find(c=>c.archive)?.archive||'wok';nav('motion');void runMotion(ctx,file,byId(archive)?.id||'wok',null,prompt);}
    return true;
  }
  if(id==='graph-dish'){nav('graph','',{dish:value});return true;}
  if(id==='venue-region'){nav('venues','',value?{region:value}:{});return true;}
  if(id==='path-archive'){state.pathArchive=value;persist();const node=document.querySelector('#innovation-path');if(node)node.outerHTML=pathPanel(ctx);return true;}
  if(id==='market-type'||id==='market-region'||id==='market-search'){update({'market-type':'type','market-region':'region','market-search':'q'}[id],value.trim());return true;}
  if(id==='world-dish'){nav('world','',{lang:current().params.get('lang')||'zh',dish:value});return true;}
  if(id==='voice-speed'){state.voiceSpeed=Number(value);persist();voiceStop();return true;}
  if(id==='voice-style'){state.voiceStyle=Number(value);persist();voiceStop();return true;}
  if(id==='voice-auto'){state.voiceAuto=checked;persist();return true;}
  if(id==='assistant-mode'){state.assistantMode=value;state.assistantModeChosen=true;persist();return true;}
  if(id.startsWith('compare-')){const left=document.querySelector('#compare-left').value,right=document.querySelector('#compare-right').value,ls=id==='compare-left'?'0':document.querySelector('#compare-step-left').value,rs=id==='compare-right'?'0':document.querySelector('#compare-step-right').value;nav('compare','',{left,right,ls,rs});return true;}
  return false;
 }
 function handleInput(event){if(current().page==='simulator'&&simInput(event))return true;if(event.target.id==='booking-quantity'){const form=document.querySelector('#experience-booking'),item=getExperience(form.dataset.experience),n=Math.max(1,Math.min(item.capacity,Number(event.target.value)||1));document.querySelector('#booking-total').textContent=currency(n*item.price);return true;}return false;}
 function afterRender(route){setupSimulator(route);if(route.page==='account'&&!ctx.accountLoaded){ctx.accountLoaded=true;loadAccount(ctx);}if(route.page==='admin'){const tab=route.params.get('tab')||'operations';if(ctx.admin.tab!==tab&&!ctx.admin.loading)loadAdmin(ctx,tab);}if(route.page==='community'&&ctx.communityPosts===null){ctx.communityPosts=[];communityLoad(ctx);}if(route.page==='assistant'){const list=document.querySelector('#chat-messages');if(list)list.scrollTop=list.scrollHeight;}if(pendingAction){const entry=pendingAction;pendingAction=null;setTimeout(()=>perform(entry),80);}}
 return {agentFeature,quizPanel:(a,n)=>quizPanel(ctx,a,n),floatingAgent,initialize:async()=>{const info=await initializeAssistant();if(!state.assistantModeChosen&&info.modelInfo?.cloud?.configured){state.assistantMode='cloud-llm';persist();}return info;},handles:page=>pages.has(page),label:page=>labels[page],renderPage,handleClick,handleSubmit,handleChange,handleInput,afterRender,layerCards:()=>layerCards(ctx),pathPanel:()=>pathPanel(ctx),detailBridge:a=>detailBridge(ctx,a),contributionSaved:id=>state.contributions.some(c=>c.noteId===id),contributions:()=>state.contributions,marketPreview:()=>experiences.slice(0,3).map(item=>experienceCard(ctx,item)).join(''),state,layerRoutes};
}











