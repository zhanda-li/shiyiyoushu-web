import {archives,categories} from '../archives.js';
import {esc,href,intro,heading,arrow,download} from './shared.js';
export function buildLearningPlan(data,ctx){
 const a=archives.find(x=>x.id===data.archive)||archives[0], level=['入门','进阶'].includes(data.level)?data.level:'入门';
 const count=Math.max(1,Math.min(7,Number(data.days)||3)), minutes=Math.max(10,Math.min(120,Number(data.minutes)||25));
 const progress=ctx.progressFor(a);const remaining=a.steps.map((step,i)=>({step,i})).filter(x=>!progress.done.includes(x.i));
 const tasks=(remaining.length?remaining:a.steps.map((step,i)=>({step,i}))).map(({step,i})=>({step:i,title:step.name,objective:level==='进阶'?step.judgment:step.key}));
 const days=Array.from({length:Math.min(count,tasks.length)},(_,i)=>({day:i+1,tasks:tasks.filter((_,j)=>j%Math.min(count,tasks.length)===i)}));
 return {id:crypto.randomUUID(),archive:a.id,level,minutes,days,createdAt:new Date().toISOString()};
}
export function learningPlanPage(ctx,route){
 const current=ctx.state.learningPlan,a=archives.find(x=>x.id===(current?.archive||route.params.get('dish')))||archives[0];
 return `<main class="inner-page">${intro('数字传承 / MY LEARNING PLAN','我的技艺研习计划','结合个人进度、学习基础与每天可用的时间，逐步掌握技艺知识和状态判断。')}<section class="wrap platform-section"><form id="learning-plan-form" class="tour-form"><label class="x-field"><span>目标技艺</span><select name="archive">${archives.map(x=>`<option value="${x.id}" ${x.id===a.id?'selected':''}>${esc(x.short)}</option>`).join('')}</select></label><label class="x-field"><span>学习水平</span><select name="level"><option>入门</option><option ${current?.level==='进阶'?'selected':''}>进阶</option></select></label><label class="x-field"><span>计划天数</span><input name="days" type="number" min="1" max="7" value="${current?.days.length||3}" required></label><label class="x-field"><span>每日学习分钟</span><input name="minutes" type="number" min="10" max="120" value="${current?.minutes||25}" required></label><button class="button primary">生成研习计划 ${arrow}</button></form>${current?heading(a.short+' · '+current.level+'研习', '每天约 '+current.minutes+' 分钟，优先学习尚未完成的制作环节。'):`${heading('选择你的学习目标','你也可以从小食匠直接生成计划。')}<a href="#/assistant" class="button secondary">请小食匠安排 →</a>`}${current?`<div class="work-records">${current.days.map(d=>`<article class="business-record"><div><b>第 ${d.day} 天</b>${d.tasks.map(t=>`<p><a href="${href('workshop',a.id,{step:String(t.step)})}">${esc(t.title)} ${arrow}</a> · ${esc(t.objective)}</p>`).join('')}</div><a class="button secondary" href="${href('workshop',a.id,{step:String(d.tasks[0].step)})}">开始研习</a></article>`).join('')}</div><button class="button primary" id="learning-plan-export">导出计划 ↓</button> <a class="button secondary" href="#/passport">我的研习护照 →</a>`:''}</section></main>`;
}
