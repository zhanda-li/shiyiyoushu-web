import {apiFetch} from '../web-service.js';
import {telemetryHeaders} from './persistence.js';
import {archives,areas,regions,categories} from '../archives.js';
import {experiences,stories} from '../platform-data.js';
import {href} from './shared.js';
import {stepSegments} from '../step-segments.js';

const navigation=[
 [/数字文创|海报|明信片/,'creative','数字文创工坊'],
 [/数字展厅|文化展厅/,'exhibition','品牌数字展厅'],
 [/模拟|虚拟烹饪|交互工坊/,'simulator','交互式数字工坊'],
 [/八大菜系/,'cuisines','八大菜系专题'],
 [/文化场所|博物馆|老字号/,'venues','真实文化场所索引'],
 [/食艺社区|用户社区|投稿/,'community','食艺社区'],
 [/识别.*(照片|图片|美食)|上传.*(照片|图片)/,'recognize','美食图像识别'],
 [/动作分析|视频分析|练习视频/,'motion','动作辅助分析'],
 [/知识图谱|知识关系/,'graph','中餐知识图谱'],
 [/研习护照|学习护照/,'passport','个人研习护照'],
 [/文旅|路线|行程/,'tour','个性化文旅路线'],
 [/用户共创|共创线索/,'co-create','用户共创中心'],
 [/地图|地域索引|地域文化|文化地图/,'regions','地域文化地图'],
 [/技艺档案|档案库|非遗档案/,'archives','技艺档案'],
 [/故事|历史/,'stories','食艺故事'],
 [/数字工坊|学习工坊|传承工坊/,'workshop','数字传承工坊'],
 [/体验清单|购物车/,'cart','体验清单'],
 [/我的预约|预约记录/,'bookings','预约记录'],
 [/商家|入驻/,'industry','商家共创中心',{tab:'merchant'}],
 [/征集|提交资料/,'submit','技艺资料征集'],
 [/推广|宣传/,'industry','内容推广',{tab:'promotion'}],
 [/联名|品牌合作/,'brand','品牌联名'],
 [/双语|国际|海外|英文/,'world','国际传播'],
 [/收藏|我的食艺|学习记录/,'me','我的食艺'],
 [/视频|影像/,'films','技艺影像库'],
 [/首页|主页/,'home','首页'],
 [/体验|课程|研学|预约/,'market','体验预约']
];
function plan(type,label,url,extra={}){return {type,label,url,...extra};}
export function planAction(question,matched,ctx){
 const q=question.trim(),r=ctx.getRoute(),a=matched[0]||archives.find(x=>x.id===r.id)||archives.find(x=>x.id===ctx.state.chat.slice().reverse().find(c=>c.archive)?.archive);
 const region=regions.find(x=>q.includes(x))||areas.find(x=>q.includes(x.name))?.regions[0];
 const area=areas.find(x=>q.includes(x.name))?.name;
 const wants=/打开|播放|开始|暂停|继续|停止|帮我|带我|跳转|进入|查看|看看|给我看|找一下|搜索|推荐|收藏|取消收藏|上一|下一|切换|标记|完成|回到|返回|调到|快进|倍速|预约|显示|导出/.test(q);
 if(!wants&&!/生成|定制|制定|规划|安排/.test(q))return null;
 if((/文旅|路线|行程/.test(q)||(/半天|半日|周末|体验/.test(q)&&region))&&/生成|定制|规划|安排/.test(q)){const days=q.match(/([123一二两三])\s*[天日]/)?.[1],n=({'一':1,'二':2,'两':2,'三':3})[days]||Number(days)||2;const budget=Number(q.match(/(?:预算|人均)\s*(\d+)/)?.[1]||500);const interest=categories.find(c=>q.includes(c))||'全部技艺';return plan('tour','生成个人文旅研习路线',href('tour'),{data:{region:region||a?.region||'四川',days:/半天|半日/.test(q)?1:n,duration:/半天|半日/.test(q)?'半日':'完整日程',budget,interest,audience:/亲子|家庭/.test(q)?'亲子家庭':'个人文化体验'}});}
 if(/学习计划|研习计划|学习安排|学习路径/.test(q)&&/生成|制定|安排|规划|帮我|创建/.test(q)){const days=Number(q.match(/(\d+)\s*天/)?.[1]||3),minutes=Number(q.match(/(\d+)\s*分钟/)?.[1]||25);return plan('learning-plan','制定个人研习计划',href('learning-plan','',a?{dish:a.id}:{}),{archive:a?.id,data:{archive:a?.id,days,minutes,level:/进阶|有基础/.test(q)?'进阶':'入门'}});}
 if(/知识图谱|知识关系/.test(q))return plan('navigate','打开知识图谱',href('graph','',a?{dish:a.id}:{}),{archive:a?.id});
 if(/海报|明信片|数字文创/.test(q))return plan('navigate','打开数字文创工坊',href('creative','',a?{dish:a.id}:{}),{archive:a?.id});
 if(/模拟|虚拟烹饪|交互式工坊|交互工坊/.test(q)){const mode=/拉面/.test(q)?'pull':/粽子|节庆/.test(q)?'festival':/摆盘/.test(q)?'plating':/菜系/.test(q)?'cuisine':/火候|炒锅/.test(q)?'heat':/刀工|切菜/.test(q)?'knife':/味型/.test(q)?'taste':'fold';return plan('navigate','打开交互式技艺工坊',href('simulator','',{mode}));}
 if(/数字展厅/.test(q))return plan('navigate','打开数字展厅',href('exhibition','',a?{dish:a.id}:{}),{archive:a?.id});
 if(/暂停|停止播放/.test(q))return plan('player','暂停影像',null,{command:'pause'});
 if(/继续播放|恢复播放/.test(q)&&document.querySelector('video.native-player'))return plan('player','继续播放影像',null,{command:'play'});
 if(/倍速|慢放|慢一点|快一点/.test(q)){const rate=/0\.5|半速|慢/.test(q)?.5:/1\.5|快/.test(q)?1.5:1;return plan('player',rate+' 倍速',null,{command:'rate',rate});}
 if(/下一步|下一环节|上一步|上一环节/.test(q)&&r.page==='workshop'&&a){const n=Number(r.params.get('step')||ctx.progressFor(a).step);return plan('navigate','切换学习环节',href('workshop',a.id,{step:String(Math.max(0,Math.min(a.steps.length-1,n+(/下一/.test(q)?1:-1))))}));}
 if(/标记.*完成|完成.*环节/.test(q)&&r.page==='workshop'&&a)return plan('complete','记录本环节学习进度',null);
 if(/取消收藏|收藏/.test(q)&&!/收藏夹|我的收藏|已收藏|收藏记录/.test(q)&&a)return plan('favorite',(/取消/.test(q)?'取消收藏':'收藏')+a.short,href('detail',a.id),{archive:a.id,save:!q.includes('取消')});
 if(/播放|看.*视频|制作视频|影像|视频/.test(q)&&a){
  const stageMatch=q.match(/第\s*([1-9一二三四五六七八九])\s*(步|环节)/);
  const stageNumber=stageMatch?({'一':1,'二':2,'三':3,'四':4,'五':5,'六':6,'七':7,'八':8,'九':9}[stageMatch[1]]||Number(stageMatch[1])):null;
  const named=a.steps.findIndex(s=>q.includes(s.name)||s.name.split('与').some(part=>part.length>=2&&q.includes(part)));
  const requested=stageNumber?Math.max(0,Math.min(a.steps.length-1,stageNumber-1)):named;
  const first=a.steps.findIndex((_,i)=>stepSegments(a,i).some(s=>s.reviewed===true&&ctx.available(s.media)));
  const step=requested>=0?requested:Math.max(0,first);
  const clip=stepSegments(a,step).find(s=>s.reviewed===true&&ctx.available(s.media));
  if(clip)return plan('video','播放'+a.short+(requested>=0?'的'+a.steps[step].name:'工序影像'),href('workshop',a.id,{step:String(step),play:'1',...(requested<0?{continuous:'1'}:{})}),{archive:a.id,media:clip.media});
  return plan('navigate','打开'+a.short+'的技艺资料',href('workshop',a.id,{step:String(step)}),{archive:a.id,unavailable:true});

 }
 if(/比较|对比|对照|区别/.test(q)&&matched.length>=2)return plan('navigate','打开技法对照台',href('compare','',{left:matched[0].id,right:matched[1].id}));
 if(/地图|地域|菜系|哪个地方|哪里的/.test(q))return plan('navigate','打开地域探索',href('regions','',area?{area}:region?{region}:{}));
 if(/体验|研学|预约|课程/.test(q)){const e=a&&experiences.find(x=>x.archive===a.id);return plan('navigate',e?e.title:'查看体验预约',e?href('experience',e.id):href('market','',region?{region}:{}));}
 if(/学习|工坊|制作步骤|操作环节/.test(q)&&a)return plan('navigate','开始'+a.short+'学习',href('workshop',a.id),{archive:a.id});
 if(/英文|英语|双语|国际/.test(q)&&a)return plan('navigate','打开双语文化卡',href('world','',{dish:a.id,lang:'en'}));
 if(/档案|介绍|查看|打开|找|搜索/.test(q)&&a&&matched.length)return plan('navigate','打开'+a.short+'档案',href('detail',a.id),{archive:a.id});
 if(/搜索|找/.test(q)&&region)return plan('navigate','搜索'+region+'技艺',href('archives','',{region}));
 for(const [re,page,label,params] of navigation)if(re.test(q))return plan('navigate',label,href(page,'',params||{}));
 return null;
}

export function personalAnswer(q,ctx){
 if(!/我的|我已经|我收藏|我学|我预约|我提交/.test(q))return null;
 const fav=archives.filter(a=>ctx.getFavorites().has(a.id)),done=archives.map(a=>({a,n:ctx.progressFor(a).done.length})).filter(x=>x.n),bookings=ctx.state.bookings.filter(x=>x.status==='已保存');
 const lines=[];
 if(/收藏|我的食艺/.test(q))lines.push('你目前收藏 '+fav.length+' 门技艺'+(fav.length?'，包括 '+fav.map(a=>a.short).join('、'):'')+'。');
 if(/学习|进度|我学|我的食艺/.test(q))lines.push('已完成 '+done.reduce((sum,x)=>sum+x.n,0)+' 个研习环节，保存 '+(ctx.state.simResults||[]).length+' 次互动研习、'+(ctx.state.motionAnalyses||[]).length+' 次动作分析。'+done.map(x=>x.a.short+'：'+x.n+'/'+x.a.steps.length).join('；'));
 if(/预约|体验|我的食艺/.test(q))lines.push('已保存 '+bookings.length+' 条预约意向。'+bookings.map(b=>experiences.find(e=>e.id===b.experience)?.title||'体验').join('、'));
 if(/提交|共创|观察/.test(q))lines.push('你保存了 '+ctx.getObservations().length+' 条动作观察记录和 '+ctx.state.contributions.length+' 条共创线索。');
 return lines.length?lines.join('\n'):null;
}





export async function cloudAction(question,ctx){
 try{const r=await apiFetch('/api/assistant-plan',{method:'POST',headers:{'Content-Type':'application/json',...telemetryHeaders()},body:JSON.stringify({question}),signal:AbortSignal.timeout(50000)});if(!r.ok)return null;const {tool}=await r.json();if(!tool)return null;const {name,args}=tool,a=archives.find(x=>x.id===args.archive);
  if(name==='open_archive'&&a)return plan('navigate','打开'+a.short+'档案',href('detail',a.id),{archive:a.id});
  if(name==='play_video'&&a){const step=Math.max(0,Math.min(a.steps.length-1,Number(args.step||1)-1));const clip=stepSegments(a,step).find(s=>s.reviewed===true&&ctx.available(s.media));return clip?plan('video','播放'+a.short+'对应工序片段',href('workshop',a.id,{step:String(step),play:'1'}),{archive:a.id}):plan('navigate','打开'+a.short+'工序讲解',href('workshop',a.id,{step:String(step)}),{archive:a.id,unavailable:true});}
  if(name==='learning_plan'&&a)return plan('learning-plan','制定个人研习计划',href('learning-plan','',{dish:a.id}),{archive:a.id,data:{archive:a.id,days:args.days||3,minutes:args.minutes||25,level:args.level||'入门'}});
  if(name==='tour_plan'&&regions.includes(args.region))return plan('tour','生成个人文旅研习路线',href('tour'),{data:{region:args.region,days:args.days||1,budget:args.budget||500,duration:args.duration||'完整日程',interest:'全部技艺',audience:'个人文化体验'}});
  if(name==='open_graph'&&a)return plan('navigate','打开知识图谱',href('graph','',{dish:a.id}),{archive:a.id});
  if(name==='open_experiences')return plan('navigate','打开体验服务',href('market','',{...(args.region?{region:args.region}:{}),...(a?{archive:a.id}:{})}));
  if(name==='open_creative')return plan('navigate','打开数字文创',href('creative','',a?{dish:a.id}:{}));
 }catch{}return null;
}
