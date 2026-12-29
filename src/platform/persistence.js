import {apiFetch} from '../web-service.js';
import {archives} from '../archives.js';
import {experiences,stories} from '../platform-data.js';
export let backendReady=false;
export let profileId='';
const prefix='shiyi-';
let sessionId='',lastActivity=0,heartbeatStarted=false,flushing=null;
const eventQueueKey=prefix+'web-events-pending';
function activitySession(){const stamp=Date.now();if(!sessionId||stamp-lastActivity>30*60*1000){sessionId=crypto.randomUUID();}lastActivity=stamp;return sessionId;}
function channel(){const ua=navigator.userAgent||'';if(window.ShiyiNative)return 'android';if(/Electron/i.test(ua))return 'windows';return 'web';}
function device(){const ua=navigator.userAgent||'';return /iPad|Tablet/i.test(ua)?'tablet':/Android|iPhone|Mobile/i.test(ua)?'mobile':'desktop';}
function source(){const ref=document.referrer;try{if(ref){const host=new URL(ref).hostname;return /baidu|google|bing|so\.com|sogou/i.test(host)?'search':host===location.hostname?'internal':'referral';}}catch{}return 'direct';}
export function telemetryHeaders(){const token=localStorage.getItem(prefix+'account-token')||'';return {'X-Shiyi-Profile':profileId,'X-Shiyi-Session':activitySession(),'X-Shiyi-Channel':channel(),'X-Shiyi-Device':device(),...(token?{'X-Shiyi-Token':token}:{})};}
export function accountToken(){return localStorage.getItem(prefix+'account-token')||'';}
export async function accountRequest(path,data){return api(path,{...(data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})});}
export function setAccountToken(token){if(token)localStorage.setItem(prefix+'account-token',token);else localStorage.removeItem(prefix+'account-token');}

export async function initializePersistence(){
 profileId=localStorage.getItem(prefix+'profile-id')||crypto.randomUUID();
 localStorage.setItem(prefix+'profile-id',profileId);
 if(!heartbeatStarted){heartbeatStarted=true;setInterval(()=>{if(!document.hidden)eventLog('heartbeat',{feature:location.hash.split('/')[1]||'home'});},30000);window.addEventListener('online',()=>{void flushEventQueue();});document.addEventListener('visibilitychange',()=>{if(!document.hidden)void flushEventQueue();});}
 void flushEventQueue();
 try{
  const response=await apiFetch('/api/catalog',{signal:AbortSignal.timeout(3500)});
  if(!response.ok)throw Error();
  const catalog=await response.json();backendReady=true;
  if(catalog.archives?.length)archives.splice(0,archives.length,...catalog.archives);
  if(catalog.experiences?.length)experiences.splice(0,experiences.length,...catalog.experiences);
  if(catalog.stories?.length)stories.splice(0,stories.length,...catalog.stories);
  const state=await apiFetch('/api/state?profile='+encodeURIComponent(profileId),{headers:telemetryHeaders(),signal:AbortSignal.timeout(2500)}).then(r=>r.json());
  for(const [key,record] of Object.entries(state.records||{})){
   const existing=localStorage.getItem(prefix+key),date=localStorage.getItem(prefix+'updated-'+key);
   if(existing===null||(date&&date<record.updatedAt)||key==='platform-v3'&&date<=record.updatedAt){const value=key==='platform-v3'?{...record.value,chat:(existing?JSON.parse(existing).chat:[])||[]}:record.value;localStorage.setItem(prefix+key,JSON.stringify(value));localStorage.setItem(prefix+'updated-'+key,record.updatedAt);}
  }
  for(const key of ['favorites','progress','submissions','draft','observations','plans','intentions','platform-v3']){const raw=localStorage.getItem(prefix+key);if(raw&&(!state.records?.[key]||(localStorage.getItem(prefix+'updated-'+key)||'')>state.records[key].updatedAt))try{syncState(key,JSON.parse(raw));}catch{}}
  if(!heartbeatStarted){heartbeatStarted=true;setInterval(()=>{if(!document.hidden)eventLog('heartbeat',{feature:location.hash.split('/')[1]||'home'});},30000);window.addEventListener('online',()=>{void flushEventQueue();void initializePersistence();});document.addEventListener('visibilitychange',()=>{if(!document.hidden)void flushEventQueue();});}void flushEventQueue();
  return catalog;
 }catch{return null;}
}
export async function syncState(key,value){
 if(!backendReady)return;
 try{let payload=value;if(key==='platform-v3'&&value){payload={...value};delete payload.chat;delete payload.cloudResult;delete payload.imageUpload;delete payload.videoUpload;if(Array.isArray(payload.motionAnalyses))payload.motionAnalyses=payload.motionAnalyses.map(({screenshot,image,video,...report})=>report);}const result=await apiFetch('/api/state',{method:'POST',headers:{'Content-Type':'application/json',...telemetryHeaders()},body:JSON.stringify({profile:profileId,key,value:payload})}).then(r=>r.json());if(result.updatedAt)localStorage.setItem(prefix+'updated-'+key,result.updatedAt);}
 catch{}
}
function pendingEvents(){try{return JSON.parse(localStorage.getItem(eventQueueKey)||'[]');}catch{return [];}}
async function flushEventQueue(){
 if(flushing||!navigator.onLine)return flushing;
 flushing=(async()=>{
   while(true){const entries=pendingEvents();if(!entries.length)return true;const batch=entries.slice(0,30).map(row=>({...row,feature:pageFeature(row.feature),detail:cleanPageDetail(row.detail)}));
   try{const r=await apiFetch('/api/events',{method:'POST',headers:{'Content-Type':'application/json',...telemetryHeaders()},body:JSON.stringify({events:batch}),keepalive:true,signal:AbortSignal.timeout(20000)});if(!r.ok||!(await r.json()).ok)return false;const sent=new Set(batch.map(event=>event.eventId));localStorage.setItem(eventQueueKey,JSON.stringify(pendingEvents().filter(e=>!sent.has(e.eventId))));}catch{return false;}
  }
 })().finally(()=>{flushing=null;});return flushing;
}
// Drop route parameters both on capture and on retry of previously queued visits.
function pageFeature(value){
 const page=String(value||'home').split(/[?#]/,1)[0];
 return /^[a-zA-Z0-9_:-]{1,60}$/.test(page)?page:'other';
}
function cleanPageDetail(detail){
 const cleaned={...detail};
 for(const key of ['feature','page'])if(cleaned[key])cleaned[key]=pageFeature(cleaned[key]);
 return cleaned;
}
export function eventLog(type,detail={}){
 if(!profileId)return;
 const headers=telemetryHeaders(),feature=pageFeature(detail.feature||detail.page||location.hash.split('/')[1]),resource=detail.archive||detail.experience||detail.id||'';
 detail=cleanPageDetail(detail);
 if(type==='session_start'){
  const ua=navigator.userAgent||'',w=window.innerWidth||0;
  detail.platform=/iPhone|iPad|iPod/i.test(ua)?'iOS':/Android/i.test(ua)?'Android':/Windows/i.test(ua)?'Windows':/Macintosh/i.test(ua)?'macOS':/Linux/i.test(ua)?'Linux':'其他';
  detail.screenClass=!w?'未知':w<600?'小屏':w<1024?'中屏':'大屏';
 }
 const event={eventId:crypto.randomUUID(),profile:profileId,session:headers['X-Shiyi-Session'],channel:headers['X-Shiyi-Channel'],device:headers['X-Shiyi-Device'],type,feature,resource,occurredAt:new Date().toISOString(),detail:{...detail,source:source()}};
 const entries=pendingEvents();if(entries.length<3000){entries.push(event);try{localStorage.setItem(eventQueueKey,JSON.stringify(entries));}catch{}}
 void flushEventQueue();
}
export async function api(path,options={}){
 const response=await apiFetch(path,{...options,headers:{...telemetryHeaders(),...(options.headers||{})}});const data=await response.json();if(!response.ok)throw Error(data.error||'请求失败');return data;
}
export function switchProfile(code){
 if(!/^[a-zA-Z0-9_-]{12,90}$/.test(code))return false;
 const keys=['favorites','progress','submissions','draft','observations','plans','intentions','platform-v3'];
 for(const key of keys){localStorage.removeItem(prefix+key);localStorage.removeItem(prefix+'updated-'+key);}
 localStorage.setItem(prefix+'profile-id',code);location.reload();return true;
}
