import {apiFetch} from './web-service.js';
import {archives,categories,regions,areas} from './archives.js';
import {stepClips,filmDescriptions,servicePlans,serviceKinds} from './experience.js';
import {createPlatform} from './platform/index.js';
import {stepSegments} from './step-segments.js';
import {initializePersistence,syncState,eventLog,profileId,backendReady} from './platform/persistence.js';
import {download as sharedDownload} from './platform/shared.js';
import {heritageReference} from './platform-data.js';

if(!crypto.randomUUID)crypto.randomUUID=()=>[4,2,2,2,6].map((n,i)=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('')).join('-');
const app = document.querySelector('#app');
const catalog=await initializePersistence();
const assets = catalog?.media||await fetch('./media.json').then(response=>response.json());
const local = await fetch('./media-status.json').then(r=>r.json());
const media = Object.fromEntries(assets.map(asset=>[asset.id,asset]));
const byId = id=>archives.find(archive=>archive.id===id);
const read = (key,fallback)=>{try{return JSON.parse(localStorage.getItem('shiyi-'+key))??fallback;}catch{return fallback;}};
const write = (key,value)=>{try{localStorage.setItem('shiyi-'+key,JSON.stringify(value));localStorage.setItem('shiyi-updated-'+key,new Date().toISOString());syncState(key,value);return true;}catch{notify('当前浏览器无法保存本地数据。');return false;}};
let favorites = new Set(read('favorites',[]));
let progress = read('progress',{});
let submissions = read('submissions',[]);
let draft = read('draft',{});
let observations = read('observations',[]);
let activePlans = new Set(read('plans',[]));
let intentions = read('intentions',[]);
let timer;
let route = {page:'home',id:'',params:new URLSearchParams()};
const arrow = '<span aria-hidden="true">↗</span>';
const nextArrow = '<span aria-hidden="true">→</span>';
const nav = [['home','首页'],['culture','文化探索'],['learning','数字工坊'],['market','体验预约'],['industry','产业赋能'],['ecosystem','生态拓展']];
const navGroup=page=>({archives:'culture',detail:'culture',films:'culture',regions:'culture',story:'culture',stories:'culture',passport:'learning',workshop:'learning',compare:'learning',services:'learning',experience:'market',cart:'market',bookings:'market',submit:'industry','merchant-archive':'industry',assistant:'ecosystem',brand:'ecosystem',world:'ecosystem',mascot:'ecosystem',tour:'market','co-create':'ecosystem',community:'ecosystem',admin:'industry',recognize:'ecosystem',motion:'learning',graph:'culture',cuisines:'culture',venues:'market',creative:'ecosystem',exhibition:'industry',simulator:'learning','learning-plan':'learning'}[page]||page);
const escape = value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const link = (page,id='',params={})=>'#/'+page+(id?'/'+id:'')+(Object.keys(params).length?'?'+new URLSearchParams(params):'');
const openLink = (url,text='原始来源')=>'<a class="text-link" href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+escape(text)+' '+arrow+'</a>';
const tag = (archive)=>'<span class="status '+(archive.status==='国家级非遗'?'heritage':'')+'">'+archive.status+'</span>';
const dataCount = archives.reduce((sum,archive)=>sum+archive.steps.length,0);
const selected = (value,expected)=>value===expected?' selected':'';
const options = (values,value,all)=>`<option value="">${all}</option>`+values.map(item=>`<option${selected(item,value)}>${item}</option>`).join('');
const remoteAsset=asset=>asset?.uploadedStepClip&&window.ShiyiNative?.backendAddress?.()?window.ShiyiNative.backendAddress().replace(/\/$/,'')+'./media/':null;
const assetURL = asset=>asset?.local&&(local[asset.id]||remoteAsset(asset))?(remoteAsset(asset)||'./media/')+asset.local:asset?.download;
const fallbackFor = id=>({'mapo':'mapo-pexels','lanzhou':'shanghai-noodle','wok-photo':'wok-reference','duck-roasting':'duck-reference','peng-video':'noodle-yunnan'})[id];
const displayAsset = id=>{
  const asset=media[id]; const fallback=media[fallbackFor(id)];
  return asset&&local[id]?asset:fallback&&local[fallback.id]?fallback:asset;
};
const available = id=>Boolean(local[id]||remoteAsset(media[id]));
const playable=id=>Boolean(media[id]?.type==="video"&&available(id)&&(!media[id].generatedStepClip||media[id].reviewed===true));

function notify(message){
  const el=document.querySelector('#notice'); el.textContent=message; el.classList.add('visible');
  clearTimeout(timer); timer=setTimeout(()=>el.classList.remove('visible'),3000);
}
function photo(id,cls='',label='',eager=false,sourceLink=true){
  const asset=displayAsset(id);
  if (!asset) return '<div class="media-placeholder">影像待征集</div>';
  const title=label||asset.title;
  const originalLink=sourceLink?openLink(asset.source,'查看原始影像'):'<span>查看档案中的素材来源</span>';
  if(asset.type==='video') {
    return local[asset.id]?'<div class="photo '+cls+'"><video muted playsinline preload="metadata" src="'+assetURL(asset)+'#t=0.15" aria-label="'+escape(title)+'"></video><span class="image-credit">动作影像</span></div>':
    '<div class="media-placeholder '+cls+'"><span class="film-symbol">▷</span><span>'+escape(title)+'</span>'+originalLink+'</div>';
  }
  const missing=!local[asset.id];
  const isReference=asset.id!==id;
  if(missing){return '<div class="media-placeholder '+cls+'"><span class="film-symbol">▧</span><span>'+escape(asset.title)+'</span>'+originalLink+'</div>';}
  return `<div class="photo ${cls} ${missing?'missing':''}"><img src="${escape(assetURL(asset)||'')}" alt="${escape(title)}" ${eager?'fetchpriority="high"':'loading="lazy"'} onerror="this.closest('.photo').classList.add('failed');this.hidden=true"><div class="image-failure"><span class="film-symbol">▧</span><span>${escape(title)}</span>${originalLink}</div>${isReference?'<span class="image-credit">技法参考 · '+escape(asset.title)+'</span>':''}</div>`;
}
function assetCaption(id){
  const a=displayAsset(id); return a?`<div class="caption">${escape(a.title)} · ${escape(a.description)}</div>`:'';
}
function favoriteButton(archive,cls=''){
  const saved=favorites.has(archive.id);
  return `<button class="favorite ${cls} ${saved?'saved':''}" data-favorite="${archive.id}" aria-label="${saved?'取消收藏':'收藏'} ${archive.short}" aria-pressed="${saved}" title="${saved?'取消收藏':'收藏'}"><span aria-hidden="true">${saved?'★':'☆'}</span><span class="sr-only">${saved?'已收藏':'收藏'}</span></button>`;
}
function header(){
  return `<header class="site-header"><div class="header-inner"><a class="brand" href="#/home" aria-label="食艺有数首页"><img class="brand-symbol" src="./brand-mark.svg" alt=""><span><b>食艺有数</b><small>SHIYI · CULINARY HERITAGE</small></span></a><button class="menu-toggle" aria-label="打开导航" aria-expanded="false">☰</button><nav aria-label="主导航">${nav.map(([page,title])=>`<a href="${link(page)}" class="${navGroup(route.page)===page?'active':''}">${title}</a>`).join('')}</nav><a class="my-link" href="#/me" aria-label="我的食艺，已收藏${favorites.size}项"><span>☆</span> 我的食艺 <b>${favorites.size}</b></a></div></header>`;
}
function footer(){return `<footer class="site-footer"><div class="wrap footer-grid platform-footer"><div><a class="brand" href="#/home"><img class="brand-symbol" src="./brand-mark.svg" alt=""><span><b>食艺有数</b><small>SHIYI · CULINARY HERITAGE</small></span></a><p>中餐技艺数字传承与产业赋能平台</p></div><div><h3>文化与研习</h3><a href="#/archives">技艺档案</a><a href="#/regions">文化地图</a><a href="#/graph">知识图谱</a><a href="#/cuisines">八大菜系</a><a href="#/stories">食艺故事</a><a href="#/workshop">传承工坊</a></div><div><h3>体验与共创</h3><a href="#/market">体验预约</a><a href="#/venues">文化场所</a><a href="#/industry">商家工作台</a><a href="#/submit">素材征集</a><a href="#/learning-plan">研习计划</a><a href="#/simulator">互动工坊</a><a href="#/passport">研习护照</a></div><div><h3>生态拓展</h3><a href="#/assistant">小食匠助手</a><a href="#/brand">品牌联名</a><a href="#/world">多语言文化传播</a><a href="#/tour">个性化文旅</a><a href="#/co-create">用户共创</a><a href="#/community">食艺社区</a><a href="#/creative">数字文创</a><a href="#/mobile">手机访问</a><a href="#/feedback">体验反馈</a><a href="#/sources">资料授权</a><a href="https://shiyiyoushu.top/admin/" data-owner-login>站长登录</a><a href="#review-settings" data-review-settings>问答记录设置</a></div></div><div class="wrap footer-bottom"><span>食艺有数 · 中餐技艺数字传承与产业赋能平台</span><a href="#/sources">资料与许可 ${arrow}</a><a class="owner-badge" href="https://shiyiyoushu.top/admin/" aria-label="站长登录"><svg width="13" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true"><rect x="3" y="7" width="10" height="8" rx="2"/><path d="M5 7V5a3 3 0 0 1 6 0v2M8 10v2"/></svg>站长登录</a></div></footer>`;}
function pageIntro(eyebrow,title,description,extra=''){
  return `<div class="page-intro wrap"><div><div class="eyebrow"><i></i>${eyebrow}</div><h1>${title}</h1><p>${description}</p></div>${extra}</div>`;
}
function sectionHead(label,title,description,href,action){
  return `<div class="section-head"><div><div class="eyebrow"><i></i>${label}</div><h2>${title}</h2>${description?'<p>'+description+'</p>':''}</div>${href?`<a class="line-link" href="${href}">${action} ${nextArrow}</a>`:''}</div>`;
}
function card(archive){
  return `<article class="archive-card"><div class="card-visual"><a href="${link('detail',archive.id)}" aria-label="查看${archive.short}">${photo(archive.image,'card-photo','',false,false)}</a><div class="card-tag">${tag(archive)}</div>${favoriteButton(archive)}</div><a class="card-body" href="${link('detail',archive.id)}"><div class="metadata">${archive.region} · ${archive.category}</div><h3>${archive.name}</h3><p>${archive.description}</p><div class="card-bottom"><span>${archive.steps.length} 个学习环节</span><span>查看档案 ${nextArrow}</span></div></a></article>`;
}
function home(){
  const hero=available('hero-photo')?'hero-photo':'xiaolong';const motion=available('fold-video')?media['fold-video']:null;
  const featured=['xiaolong','kungpao','dimsum','yunnan','duck','zongzi'].map(byId);
  return `<main>
  <section class="hero platform-hero"><div class="hero-photo">${motion?`<video id="hero-motion" class="hero-motion" autoplay muted loop playsinline preload="metadata" poster="${posterURL(motion)||assetURL(media[hero])}" src="${assetURL(motion)}" aria-label="手工中式面点制作现场"></video>`:photo(hero,'hero-img','真实中餐制作现场',true)}</div><div class="hero-content wrap"><div class="hero-kicker"><span class="hero-line"></span> 中餐技艺数字传承与产业赋能平台</div><h1 class="hero-wordart">食艺有数</h1><div class="hero-subtitle">掌中技艺，智享中华</div><p>把厨师的手法与状态判断化成可学习的数字知识。<br>让小食匠连接技艺研习、文化体验与餐饮服务。</p><div class="hero-actions"><a class="button primary" href="#/assistant">与小食匠交流 ${nextArrow}</a><a class="button ghost" href="#/simulator">进入数字工坊 ${nextArrow}</a></div></div><div class="hero-caption"><b>制作纪实</b><span>手工中式面点</span>${motion?'<button type="button" id="hero-toggle" aria-label="暂停或播放现场影像">Ⅱ 暂停现场影像</button><button type="button" id="hero-sound">开启现场声音</button>':''}</div></section>
  <section class="home-innovation" aria-label="平台核心功能"><div class="wrap home-innovation-grid"><a href="#/assistant"><span class="innovation-glyph">问</span><div><h2>中餐垂直智能体</h2><p>图像识别、领域知识问答、实际调用平台服务</p></div>${nextArrow}</a><a href="#/learning"><span class="innovation-glyph">艺</span><div><h2>技艺数字化传承</h2><p>工序、关键动作、火候与食材状态判断</p></div>${nextArrow}</a><a href="#/tour"><span class="innovation-glyph">游</span><div><h2>文化体验与消费</h2><p>连接研习路线、文化场所与体验预约</p></div>${nextArrow}</a></div></section>
  ${platform.agentFeature()}
  <section class="wrap home-lab-feature" aria-labelledby="home-lab-title">
    <div class="home-lab-visual"><img id="home-lab-preview" src="./workshop3d/fold-09.jpg" width="900" height="560" alt="Blender小笼面皮取褶工序仿真" loading="lazy"><div class="home-lab-scrub"><label for="home-lab-range">小笼捏褶工序 <b id="home-lab-counter">9 / 18 褶</b></label><input id="home-lab-range" type="range" min="0" max="18" value="9" aria-label="小笼捏褶进度"><div><span>面皮制胚</span><span>完整收口</span></div></div></div>
    <div class="home-lab-copy"><div class="eyebrow"><i></i> 交互式数字工坊</div><h2 id="home-lab-title">把经验化成可练习的技艺</h2><p>理解指尖的褶皱、食材形态与火候判断。使用三维工序模型重复实践，再将学习成果和观察记录存入研习档案。</p><div class="home-lab-actions"><a class="button primary" href="#/simulator">进入操作台 ${nextArrow}</a><a class="line-link" href="#/workshop/xiaolong?step=2">查看捏褶工序 ${nextArrow}</a></div><div class="home-lab-topics"><a href="#/simulator?mode=pull"><img src="./workshop3d/references/hand-pulling.jpg" width="72" height="58" alt="" loading="lazy"><span>拉面</span></a><a href="#/simulator?mode=heat"><img src="./workshop3d/references/wok-reference.jpg" width="72" height="58" alt="" loading="lazy"><span>火候</span></a><a href="#/simulator?mode=festival"><img src="./workshop3d/references/zongzi-shape.jpg" width="72" height="58" alt="" loading="lazy"><span>包粽</span></a></div></div>
  </section><section class="wrap platform-section home-platform"><div class="section-head platform-head"><div><div class="eyebrow"><i></i> 食艺服务</div><h2>从一项技艺出发</h2><p>文化探索、数字传承、体验服务、产业赋能与国际传播。</p></div></div>${platform.layerCards()}</section>
  ${platform.pathPanel()}
  <section class="wrap page-section">${sectionHead('技艺档案 / ARCHIVE','寻味中华，读懂手艺','来自不同地域的美食与制作知识，连接到数字工坊和文化体验。','#/archives','全部技艺')}<div class="archive-grid featured-grid">${featured.map(card).join('')}</div></section>
  <section class="experience-home"><div class="wrap">${sectionHead('文化体验 / EXPERIENCES','从看见到亲手体验','探索非遗美食、线下课程和研学活动的服务方案。','#/market','全部体验') }<div class="experience-grid">${platform.marketPreview()}</div></div></section>
  ${homeFilmSection()}
  
  <section class="wrap page-section region-home">${sectionHead('地域风味 / REGION','一方水土，一方食艺','从地域文化中理解技艺差异。','#/regions','探索地域')}<div class="region-preview">${areas.filter(area=>area.name!=='跨地域').map(area=>`<a href="${link('regions','',{area:area.name})}"><b>${area.name}</b><span>${area.subtitle}</span><span>${area.regions.join(' · ')} ${nextArrow}</span></a>`).join('')}</div></section></main>`;
}
function archiveResults(){
  const q=(route.params.get('q')||'').trim().toLowerCase(), category=route.params.get('category')||'', region=route.params.get('region')||'', status=route.params.get('status')||'', saved=route.params.get('saved')==='1';
  return archives.filter(a=>(!q||[a.name,a.short,a.region,a.city,a.category,a.cuisine,a.description,...a.skills].join(' ').toLowerCase().includes(q))&&(!category||a.category===category)&&(!region||a.region===region)&&(!status||a.status===status)&&(!saved||favorites.has(a.id)));
}
function resultMarkup(){
  const found=archiveResults();
  return `<div class="results-heading"><strong>${found.length} 项档案</strong><span>文化记录 · 动作观察 · 技艺研习</span></div><div class="archive-grid">${found.length?found.map(card).join(''):'<div class="empty"><h3>没有找到符合条件的档案</h3><p>尝试清除搜索词或更改筛选条件。</p><a class="button secondary" href="#/archives">浏览全部档案</a></div>'}</div>`;
}
function archivePage(){
  const {params}=route;
  return `<main class="inner-page">${pageIntro('数字档案 / ARCHIVES','中餐技艺数字档案','将厨师的操作经验整理为可检索的动作、工序、食材状态与判断依据。')}<section class="wrap archive-section"><div class="filter-panel"><div class="search-box"><span aria-hidden="true">⌕</span><input id="search" type="search" placeholder="搜索技艺、地域、动作关键词…" value="${escape(params.get('q')||'')}" aria-label="搜索技艺档案"></div><select id="region-filter" aria-label="地域筛选">${options(regions,params.get('region'),'全部地域')}</select><select id="status-filter" aria-label="名录状态筛选">${options([...new Set(archives.map(a=>a.status))],params.get('status'),'全部档案类型')}</select><button id="saved-filter" class="button subtle ${params.get('saved')==='1'?'is-active':''}" aria-pressed="${params.get('saved')==='1'}">☆ 我的收藏</button></div><div class="tabs" aria-label="技艺类别">${['',...categories].map(c=>`<button data-category="${c}" class="${(params.get('category')||'')===c?'active':''}">${c||'全部技艺'}</button>`).join('')}</div><div id="archive-results">${resultMarkup()}</div></section></main>`;
}
function detailPage(id){
  const a=byId(id); if(!a)return notFound();
  const videos=[...new Set(a.steps.flatMap((_,i)=>stepSegments(a,i).map(s=>s.media)))].filter(playable);
  const ids=[...new Set([...a.images,a.image,...videos,...a.steps.map(s=>s.media),displayAsset(a.image)?.id].filter(Boolean))];
  const gallery=a.images.filter(id=>local[id]&&id!==displayAsset(a.image)?.id);
  const knowledge=`<div class="detail-knowledge-links"><h3>关联知识</h3><div class="path-chips">${(a.ingredients||[]).map(v=>`<a href="${link('graph','',{dish:a.id,rel:'食材',value:v})}">${escape(v)} →</a>`).join('')}${(a.tools||[]).map(v=>`<a href="${link('graph','',{dish:a.id,rel:'器具',value:v})}">${escape(v)} →</a>`).join('')}</div><a class="line-link" href="${link('graph','',{dish:a.id})}">打开关系图谱 →</a></div>`;const reference=a.reference?`<div class="reference-box"><span>${a.reference.title}</span>${openLink(a.reference.url,'查阅官方名录')}</div>`:'';
  return `<main class="inner-page detail-page"><div class="wrap"><div class="breadcrumb"><a href="#/archives">技艺档案</a> / ${a.short}</div><div class="detail-hero"><div>${photo(a.image,'detail-photo')}${assetCaption(a.image)}</div><div class="detail-title"><div class="metadata">${a.area} / ${a.region} / ${a.city}</div>${tag(a)}<h1>${a.name}</h1><p class="lead">${a.description}</p>${reference}<div class="skill-list">${a.skills.map(x=>'<span>'+x+'</span>').join('')}</div><div class="detail-actions"><a class="button primary" href="${link('workshop',a.id)}">进入传承工坊 ${nextArrow}</a><button class="button secondary" data-favorite="${a.id}" aria-pressed="${favorites.has(a.id)}">${favorites.has(a.id)?'★ 已收藏':'☆ 收藏档案'}</button></div></div></div><div class="detail-layout"><section><h2>技艺与文化</h2><p class="body-text">${a.background}</p>${knowledge}<h2>制作流程</h2><div class="timeline">${a.steps.map((step,i)=>`<a href="${link('workshop',a.id,{step:String(i)})}"><span class="step-num">${String(i+1).padStart(2,'0')}</span><div><h3>${step.name}</h3><p>${step.action}</p><small>动作要点 · ${step.key}</small></div>${nextArrow}</a>`).join('')}</div><p class="editor-note">学习环节为基于公开资料整理的观察提纲，具体制作标准及传承人口述待后续核对。</p>${gallery.length?'<h2>补充影像</h2><div class="detail-gallery">'+gallery.map(id=>'<div>'+photo(id,'compact-photo')+assetCaption(id)+'</div>').join('')+'</div>':''}</section><aside><h2>相关影像</h2><div class="detail-video-list">${videos.length?videos.map(id=>`<a class="detail-film" href="${link('films','',{clip:id})}"><span class="detail-film-thumb">${filmThumb({id,asset:media[id],title:media[id].title})}</span><div><b>${escape(media[id].title)}</b><small>动作观察 · ${media[id].duration?formatTime(media[id].duration):'完整工艺视频'}</small></div><span>${nextArrow}</span></a>`).join(''):'<p class="caption">本档案的对应实拍待补充，可进入工坊听取工序讲解。</p>'}</div><a class="line-link" href="#/films">更多技艺影像 ${nextArrow}</a></aside></div>${platform.detailBridge(a)}<details class="detail-sources compact-sources"><summary>档案资料与素材授权</summary><div class="sources-grid">${ids.map(id=>sourceRow(media[id])).join('')}</div><a class="line-link" href="#/sources">全部素材清单 ${nextArrow}</a></details></div><section class="wrap page-section"><button class="button secondary" id="share-technique">分享这项技艺</button></section></main>`;
}
function sourceRow(asset){
  if(!asset)return '';
  return `<div class="source-row"><b>${escape(asset.title)}</b><p>${escape(asset.author)} · ${asset.licenseUrl?openLink(asset.licenseUrl,asset.license):escape(asset.license)}</p><p>${escape(asset.description)}</p><div>${/^https?:\/\//.test(asset.source)?openLink(asset.source,'原始页面'):`<span>${escape(asset.source)}</span>`}${asset.local?'<small>'+ (local[asset.id]?'本地素材':'公开资料')+'</small>':''}</div></div>`;
}
function segmentHeader(segment,asset){
 const match=segment?.match||asset?.clipMatch;
 if(!match)return '';
 const labels={D:'对应制作实拍',T:'共用工序实拍'};
 return `<div class="segment-heading"><div><span class="segment-tag">${labels[match]||'工序影像'}</span><b>${escape(segment?.sourceTitle||asset?.sourceTitle||asset?.title)}</b></div><div><strong>${formatTime(segment?.duration||asset?.duration)}</strong><small>本地工序片段</small></div></div>`;
}
function mediaBlock(id,compact=false,segment=null){
 const a=media[id];if(!a||!playable(id))return '';
 const match=segment?.match||a.clipMatch;
 const note=segment?.observation||a.reviewNote||'';
 return `<div class="media-block">${segmentHeader(segment,a)}<video class="native-player" controls playsinline preload="metadata" ${a.poster?`poster="${posterURL(a)}"`:''} src="${assetURL(a)}" aria-label="${escape(a.title)}"></video><div class="media-label"><div><b>${escape(a.title)}</b><small>${escape(a.audio||'真实制作动作影像')}</small></div><button class="sound-control" data-video-sound>播放并开启声音</button></div>${note?`<p class="clip-coverage-note">${note}</p>`:''}</div>`;
}
function progressFor(a){
  const raw=progress[a.id]||{};
  return {step:Math.min(a.steps.length-1,Math.max(0,Number(raw.step)||0)),done:Array.isArray(raw.done)?raw.done.filter(n=>Number.isInteger(n)&&n>=0&&n<a.steps.length):[]};
}
function workshopPage(id){
  if(!id) {
    const ordered=[byId('zongzi'),byId('wonton'),byId('peng'),byId('wok'),...archives.filter(a=>!['zongzi','wonton','peng','wok'].includes(a.id))];
    return `<main class="inner-page">${pageIntro('数字传承 / WORKSHOP','数字传承工坊','按工序研习手法，理解食材状态和火候，积累个人观察与实践记录。')}<section class="wrap workshop-catalog"><div class="workshop-banner"><div>${photo(available('hero-photo')?'hero-photo':'xiaolong','catalog-photo')}</div><div><div class="eyebrow"><i></i> 端午食艺</div><h2>从一片粽叶开始</h2><p>跟随真实包粽实拍，学习折叶、填米、收口与扎束，理解制作中的经验判断。</p><div class="promo-actions"><a class="button primary" href="#/workshop/zongzi">开始学习 ${nextArrow}</a><a class="button ghost" href="#/films">查看全部影像 ▶</a></div></div></div><div class="workshop-list">${ordered.map(a=>{const p=progressFor(a);return `<a class="workshop-card" href="${link('workshop',a.id)}">${photo(a.image,'workshop-thumb','',false,false)}<div><div class="metadata">${a.category} · ${a.region}</div><h3>${a.name}</h3><div class="progress-track"><span style="width:${p.done.length/a.steps.length*100}%"></span></div><small>已完成 ${p.done.length}/${a.steps.length} 环节</small></div><span>${nextArrow}</span></a>`;}).join('')}</div></section></main>`;
  }
  const a=byId(id); if(!a)return notFound();
  const p=progressFor(a);
  const n=route.params.has('step')?Math.min(a.steps.length-1,Math.max(0,parseInt(route.params.get('step'),10)||0)):p.step;
  const s=a.steps[n]; const percent=Math.round(p.done.length/a.steps.length*100);
  const segment=activeStepSegment(a,n),visual=segment?.media||selectedVisual(a,n);
  const choices=stepVideoChoices(a,n), aMedia=media[visual],segments=stepSegments(a,n);
  const related='';
  const continuous=route.params.get('continuous')==='1'||route.params.get('full')==='1';
  const clipSelector=`<div class="step-segment-select"><div class="clip-status"><b>${segments.length?'本环节实拍':'本环节讲解'}</b><small>${segments.length?'画面与工序已核对':'对应制作录像待取得'}</small></div><a class="line-link" href="${link('workshop',a.id,continuous?{step:String(n)}:{step:'0',continuous:'1',play:'1'})}">${continuous?'退出连续研习':'连续研习全部环节'} →</a></div>${continuous?`<div class="continuous-play-status">连续研习 · 第 ${n+1} / ${a.steps.length} 环节</div>`:''}${segments.length>1?`<label class="clip-select extra-clips"><span>选择核验片段</span><select id="step-segment">${segments.map((clip,i)=>`<option value="${clip.id}"${selected(clip.id,segment?.id)}>${escape(clip.label)} · ${formatTime(clip.duration)}</option>`).join('')}</select></label>`:''}`;
  const narration=`<div class="step-voice-panel"><div><span class="metadata">小食匠工序讲解</span><h3>${escape(s.name)}</h3></div><audio class="step-narration" controls preload="metadata" src="./voice/steps/${a.id}-${n+1}.mp3" aria-label="${escape(s.name)}语音讲解"></audio></div>`;
  const missing=`<section class="missing-step-video"><div class="missing-step-icon">影</div><h3>对应制作实拍待补充</h3><p>当前尚未取得与${escape(a.short)}「${escape(s.name)}」画面一致的可用录像。</p><a class="line-link" href="#/submit">提供本工序真实影像 ${nextArrow}</a></section>`;


  return `<main class="inner-page learning-page"><div class="wrap"><div class="breadcrumb"><a href="#/workshop">传承工坊</a> / ${a.short}</div><div class="learning-title"><div><div class="eyebrow"><i></i> 学习档案</div><h1>${a.name}</h1><p>${a.region} · ${a.category} · ${a.steps.length} 个环节</p></div><a class="button secondary" href="${link('detail',a.id)}">查看完整档案 ${nextArrow}</a></div><div class="learning-grid"><aside class="learning-sidebar"><div class="learn-progress"><div><b>学习进度</b><span>${percent}%</span></div><div class="progress-track"><span style="width:${percent}%"></span></div><small>${p.done.length} / ${a.steps.length} 环节已完成</small></div><div class="step-list">${a.steps.map((step,i)=>`<a class="${n===i?'current':''}" href="${link('workshop',a.id,{step:String(i)})}"><span class="step-num">${p.done.includes(i)?'✓':String(i+1).padStart(2,'0')}</span><div><small>环节 ${i+1}${stepSegments(a,i)[0]?' · '+formatTime(stepSegments(a,i)[0].duration):''}</small><b>${step.name}</b></div><span>${n===i?'→':''}</span></a>`).join('')}</div><label for="work-switch">切换学习档案</label><select id="work-switch">${archives.map(x=>`<option value="${x.id}"${selected(x.id,a.id)}>${x.short}</option>`).join('')}</select></aside><section class="learning-main"><div class="lesson-head"><div><div class="metadata">环节 ${String(n+1).padStart(2,'0')} / ${String(a.steps.length).padStart(2,'0')}</div><h2>${s.name}</h2></div>${p.done.includes(n)?'<span class="done-pill">✓ 已完成</span>':''}</div><div class="lesson-content"><div class="lesson-media">${clipSelector}${visual?mediaBlock(visual,false,segment)+playerControls():missing}${narration}${videoFrameStrip(aMedia,a.id,n)}${related}</div><div class="lesson-knowledge"><article><span class="knowledge-mark">做</span><div><h3>操作步骤</h3><p>${s.action}</p></div></article><article><span class="knowledge-mark">势</span><div><h3>关键动作</h3><p>${s.key}</p></div></article><article><span class="knowledge-mark">辨</span><div><h3>技艺判断依据</h3><p>${s.judgment}</p></div></article><article><span class="knowledge-mark">问</span><div><h3>常见问题</h3><p>${s.issue}</p></div></article></div></div><div class="lesson-agent-actions"><button class="button secondary" data-question="${escape(a.short+'的'+s.name+'怎么判断完成？')}">请小食匠解释判断依据 →</button><a class="button secondary" href="${link('learning-plan','',{dish:a.id})}">制定本技艺研习计划</a><a class="button secondary" href="${link('graph','',{dish:a.id})}">探索相关知识</a></div>${platform.quizPanel(a,n)}<div class="lesson-actions"><a class="button secondary ${n===0?'disabled':''}" ${n===0?'aria-disabled="true"':`href="${link('workshop',a.id,{step:String(n-1)})}"`}>← 上一环节</a><button class="button primary" data-complete="${a.id}" data-step="${n}">${p.done.includes(n)?'取消完成标记':'✓ 标记本环节完成'}</button><a class="button secondary ${n===a.steps.length-1?'disabled':''}" ${n===a.steps.length-1?'aria-disabled="true"':`href="${link('workshop',a.id,{step:String(n+1)})}"`}>下一环节 →</a></div>${observationPanel(a,n,visual)}<p class="caption learning-footnote">学习记录可通过个人同步码与服务端同步；学习提纲供技艺观察与研究。</p></section></div></div></main>`;
}
function formatTime(seconds){
  if(!Number.isFinite(seconds))return '—';
  return `${Math.floor(seconds/60).toString().padStart(2,'0')}:${Math.floor(seconds%60).toString().padStart(2,'0')}`;
}
function filmList(){
 return archives.flatMap(a=>a.steps.flatMap((step,i)=>stepSegments(a,i).filter(s=>s.reviewed===true&&playable(s.media)).map(s=>({id:s.media,archive:a.id,step:i,category:a.category,title:media[s.media].title,observation:s.observation||step.key,asset:media[s.media]}))));
}function posterURL(asset){return asset?.poster?(remoteAsset(asset)||'./media/')+asset.poster:'';}
function filmThumb(film){
  const poster=posterURL(film.asset);
  return poster?`<img src="${poster}" alt="${escape(film.title)}" loading="lazy">`:`<video muted playsinline preload="metadata" src="${assetURL(film.asset)}#t=0.25" aria-hidden="true"></video>`;
}
function filmCard(film,active=false){
  return `<a class="film-card ${active?'selected':''}" href="${link('films','',{...(route.page==='films'&&route.params.get('category')?{category:route.params.get('category')}:{}),clip:film.id})}" ${active?'aria-current="true"':''}><div class="film-thumb">${filmThumb(film)}<span class="film-play">▶</span>${film.asset.duration?`<span class="film-duration">${formatTime(film.asset.duration)}</span>`:''}</div><div class="film-card-body"><span>${film.category}</span><h3>${film.title}</h3><small>${film.observation}</small></div></a>`;
}
function playerControls(){
  return `<div class="player-tools"><span>观察速度</span><div role="group" aria-label="视频播放速度">${[.5,1,1.5].map(rate=>`<button type="button" data-rate="${rate}" class="${rate===1?'active':''}" aria-pressed="${rate===1}">${rate}×</button>`).join('')}</div></div>`;
}
function filmPage(){
  const all=filmList(), category=route.params.get('category')||'';
  const films=all.filter(f=>!category||f.category===category);
  const current=route.params.has('clip')?films.find(f=>f.id===route.params.get('clip')):films[0];
  return `<main class="inner-page film-page">${pageIntro('技艺影像 / MOTION ARCHIVE','在动作中读懂技艺','从实际拍摄中观察手法、火候与食材状态，回到对应工序继续研习。')}<section class="wrap film-section"><div class="tabs film-tabs">${['',...categories].map(c=>`<a href="${link('films','',c?{category:c}:{})}" class="${category===c?'active':''}">${c||'全部影像'}</a>`).join('')}</div>${current?`<div class="film-stage"><div class="film-stage-player">${mediaBlock(current.id)}${current.asset.type==='video'?playerControls():''}</div><div class="film-stage-info"><div class="eyebrow"><i></i> ${current.category} · 动作观察</div><h2>${current.title}</h2><p>${current.observation}</p><div class="film-observe"><span>观察重点</span><b>${byId(current.archive).steps[current.step].key}</b></div><p class="caption">技法参考影像 · 可结合对应学习环节进行记录</p><a class="button primary" href="${link('workshop',current.archive,{step:String(current.step),clip:current.id})}">进入对应研习环节 ${nextArrow}</a></div></div><div class="results-heading"><strong>${films.length} 段影像</strong><span>点击影像进行观看</span></div><div class="film-grid">${films.map(f=>filmCard(f,f.id===current.id)).join('')}</div>`:'<div class="empty"><h3>当前片段不可用或待专项核验</h3><a href="#/films" class="button secondary">查看全部影像</a></div>'}</section></main>`;
}
function homeFilmSection(){
  const all=filmList(), preferred=['segment-zongzi-2-verified','segment-wonton-3-verified','segment-peng-2-verified'];
  const films=[...preferred.map(id=>all.find(f=>f.id===id)).filter(Boolean),...all.filter(f=>!preferred.includes(f.id))].slice(0,3);
  return `<section class="wrap page-section home-films">${sectionHead('技艺影像 / MOTION ARCHIVE','在镜头里，看见手上功夫','从真实制作片段进入分步技艺研习。','#/films','全部影像')}<div class="film-grid">${films.map(f=>filmCard(f)).join('')}</div></section>`;
}
function homeServiceSection(){
  return `<section class="service-home"><div class="wrap">${sectionHead('食艺应用 / LEARNING SERVICES','让技艺走进课堂与生活','将数字技艺档案转化为可学习、可体验、可共建的文化服务。','#/services','体验研习服务')}<div class="journey-flow"><a href="#/submit"><span>01</span><b>技艺共创</b><small>厨师与传承人资料征集</small></a><span class="flow-arrow">→</span><a href="#/archives"><span>02</span><b>数字档案</b><small>结构化技艺资源整理</small></a><span class="flow-arrow">→</span><a href="#/workshop"><span>03</span><b>动作研习</b><small>视频学习与观察标注</small></a><span class="flow-arrow">→</span><a href="#/services"><span>04</span><b>场景应用</b><small>个人学习、院校及文旅服务</small></a></div><div class="home-service-bottom"><div><h3>让每一次学习，都成为可沉淀的记录。</h3><p>从个人研习到院校实训和地域文化体验，探索知识服务与文化传播的应用路径。</p></div><a href="#/services" class="button primary">查看研习方案 ${nextArrow}</a></div></div></section>`;
}
function planProgress(plan){
  const list=plan.archives.map(byId).filter(Boolean);
  const total=list.reduce((sum,a)=>sum+a.steps.length,0);
  const done=list.reduce((sum,a)=>sum+progressFor(a).done.length,0);
  const next=list.find(a=>progressFor(a).done.length<a.steps.length)||list[0];
  const nextStep=next?next.steps.findIndex((_,i)=>!progressFor(next).done.includes(i)):0;
  return {total,done,next,nextStep:Math.max(0,nextStep)};
}
function servicesPage(){
  const current=serviceKinds.find(kind=>kind.id===route.params.get('service'))||serviceKinds[0];
  const saved=servicePlans.filter(plan=>activePlans.has(plan.id));
  const allDone=archives.reduce((sum,a)=>sum+progressFor(a).done.length,0);
  return `<main class="inner-page services-page">${pageIntro('研习与应用 / LEARNING SERVICES','食艺研习服务','以数字档案为内容基础，将传统技艺融入个人学习、院校实训与文化体验。')}<section class="wrap service-section"><div class="service-overview"><div>${photo('hero-photo','service-overview-photo')}</div><div><div class="eyebrow"><i></i> 数字研习</div><h2>把手上功夫<br>带入你的学习计划。</h2><p>开放试学、分步观察和个人记录，从真实的技艺动作出发，将学习内容转化为自己的研习成果。</p><div class="service-stat"><div><b>${allDone}</b><span>已完成环节</span></div><div><b>${observations.length}</b><span>个人观察记录</span></div><div><b>${saved.length}</b><span>已加入计划</span></div></div><button class="button secondary" id="export-learning">导出我的研习记录 ↓</button></div></div>${sectionHead('个人研习','选择你的技艺主题','每个主题都可以立即试学，并将进度保存在本机。')}<div class="plan-grid">${servicePlans.map(plan=>{const p=planProgress(plan),active=activePlans.has(plan.id);return `<article class="plan-card"><div class="plan-photo">${photo(plan.image,'card-photo')}</div><div class="plan-body"><span class="plan-label">${plan.category}</span><h3>${plan.title}</h3><p class="plan-subtitle">${plan.subtitle}</p><p>${plan.benefit}</p><div class="plan-meta"><span>${plan.archives.length} 项档案</span><span>${p.total} 个环节</span><span>开放试学</span></div><p class="plan-delivery">${plan.delivery}</p><div class="plan-actions"><button class="button ${active?'secondary':'primary'}" data-plan="${plan.id}" aria-pressed="${active}">${active?'✓ 已加入计划':plan.action}</button><a class="button secondary" href="${link('workshop',p.next.id,{step:String(p.nextStep)})}">${active?'继续研习':'立即试学'} ${nextArrow}</a></div></div></article>`;}).join('')}</div><section class="my-learning"><div class="section-head"><div><div class="eyebrow"><i></i> 我的研习</div><h2>学习计划与进度</h2><p>学习进度根据你已经完成的研习环节实时计算。</p></div><button class="button secondary" id="export-learning-list">导出记录 ↓</button></div>${saved.length?`<div class="saved-plans">${saved.map(plan=>{const p=planProgress(plan);return `<article><div><h3>${plan.title}</h3><p>${p.done}/${p.total} 个环节已完成</p><div class="progress-track"><span style="width:${p.done/p.total*100}%"></span></div></div><a class="button primary" href="${link('workshop',p.next.id,{step:String(p.nextStep)})}">继续研习 ${nextArrow}</a><button type="button" class="plain-link" data-plan="${plan.id}">移出计划</button></article>`;}).join('')}</div>`:'<div class="empty mini-empty"><h3>你的研习计划为空</h3><p>加入上方任意方案，生成属于自己的学习路径。</p></div>'}</section>${sectionHead('场景应用','技艺数字服务拓展','面向院校、文旅体验与内容共创的服务原型。')}<div class="service-kind-grid">${serviceKinds.map(k=>`<article class="service-kind ${current.id===k.id?'current':''}"><span class="plan-label">${k.model}</span><h3>${k.title}</h3><p>${k.audience}</p><p>${k.description}</p><a class="line-link" href="${link('services','',{service:k.id})}" data-service="${k.id}">登记合作意向 ${nextArrow}</a></article>`).join('')}</div><section class="business-plans"><div><div class="eyebrow"><i></i> 服务模式</div><h3>从内容资源到持续服务</h3><p>开放档案与试学带动需求验证，数字课程、机构服务和文化体验是待实践验证的增值路径。</p></div><div class="business-paths"><article><b>个人学习</b><span>专题研习课程包 · 学习记录</span></article><article><b>机构合作</b><span>课程资源包 · 数字档案定制</span></article><article><b>文化体验</b><span>研学活动 · 共创内容服务</span></article></div></section><div class="service-intent" id="service-intent"><div class="intent-intro"><div class="eyebrow"><i></i> 需求登记</div><h2>${current.title}</h2><p>${current.description}</p><p class="caption">展示原型 · 意向记录仅保存在本机，供团队验证需求及导出整理。</p></div><form id="intent-form" data-kind="${current.id}"><label class="field"><span>意向对象</span><select name="role" required><option>个人学习者</option><option>职业院校 / 培训机构</option><option>文旅 / 文化机构</option><option>餐饮品牌 / 传承人</option><option>其他</option></select></label><label class="field"><span>感兴趣的技艺</span><select name="technique" required>${archives.map(a=>`<option>${a.name}</option>`).join('')}</select></label><label class="field wide"><span>希望体验或合作的内容</span><textarea name="need" rows="3" required placeholder="例如：希望体验中式面点制作课，了解课程内容与适用人群。"></textarea></label><button type="submit" class="button primary">保存意向 ${nextArrow}</button></form></div><div class="intent-records"><div class="results-heading"><strong>本地意向记录 · ${intentions.length}</strong><button class="button secondary" id="export-intentions" ${!intentions.length?'disabled':''}>导出意向记录 ↓</button></div>${intentions.length?intentions.map(item=>`<article><div><b>${escape(serviceKinds.find(k=>k.id===item.kind)?.title||'合作意向')}</b><p>${escape(item.role)} · ${escape(item.technique)}</p><small>${escape(item.need)}</small></div><span>已保存</span></article>`).join(''):'<p class="caption">暂无本地意向记录。</p>'}</div></section></main>`;
}
function stepVideoChoices(archive,n){
 return stepSegments(archive,n).filter(s=>s.reviewed===true&&playable(s.media)).map(s=>s.media);
}
function activeStepSegment(archive,n){
 const choices=stepSegments(archive,n).filter(s=>s.reviewed===true&&playable(s.media));
 const selectedId=route.params.get('segment'),clip=route.params.get('clip');
 return choices.find(s=>s.id===selectedId||s.media===clip)||choices[0]||null;
}
function selectedVisual(archive,n){
 return activeStepSegment(archive,n)?.media||'';
}
function videoFrameStrip(asset,id,n){return asset?.frames?.length?`<div class="video-frame-strip"><b>关键画面定位</b><div>${asset.frames.map(frame=>`<a href="${link('workshop',id,{step:String(n),clip:asset.id,at:String(frame.at)})}"><img src="./media/${frame.image}" alt="制作影像的${formatTime(frame.at)}画面"><span>${formatTime(frame.at)}</span></a>`).join('')}</div></div>`:'';}
function observationPanel(archive,n,visual){
  const canTime=media[visual]?.type==='video'&&available(visual);
  const notes=observations.filter(note=>note.archive===archive.id&&note.step===n);
  return `<section class="observation-panel" id="observation-panel"><div class="observation-heading"><div><div class="metadata">数字技艺记录</div><h3>动作观察标注</h3><p>记录观察到的动作、食材变化和判断依据，沉淀自己的研习笔记。</p></div><button class="button secondary" id="export-observations" ${!observations.length?'disabled':''}>导出记录 ↓</button></div><form id="observation-form" data-archive="${archive.id}" data-step="${n}" data-visual="${visual}"><label class="field"><span>观察维度</span><select name="dimension"><option>关键动作</option><option>工具与手法</option><option>火候与状态</option><option>疑问与反馈</option></select></label>${canTime?'<div class="annotation-time"><span>当前影像时间</span><b id="annotation-clock">00:00</b></div>':'<label class="field"><span>影像时间（秒，选填）</span><input name="timestamp" type="number" min="0" step="1" placeholder="例如 45"></label>'}<label class="field observation-text"><span>观察笔记</span><textarea name="note" rows="2" required maxlength="500" placeholder="例如：在收口阶段，手指需要连续转动并控制面皮的拉伸幅度。"></textarea></label><button type="submit" class="button primary">${canTime?'标注当前时间点':'记录本环节观察'} ${nextArrow}</button></form><div class="observations-list">${notes.length?notes.map(note=>`<article><div class="note-time">${Number.isFinite(note.seconds)?`<a href="${link('workshop',archive.id,{step:String(n),clip:note.mediaId,at:String(note.seconds)})}" data-note-seek="${note.seconds}" data-note-media="${escape(note.mediaId)}" aria-label="跳转到 ${formatTime(note.seconds)}">▶ ${formatTime(note.seconds)}</a>`:'<span>环节记录</span>'}</div><div><b>${escape(note.dimension)}</b><p>${escape(note.note)}</p></div><div class="note-actions"><button type="button" class="plain-link" data-contribute-note="${escape(note.id)}" ${platform.contributionSaved(note.id)?'disabled':''}>${platform.contributionSaved(note.id)?'已提交线索':'提交共创线索'}</button><button type="button" class="plain-link" data-delete-note="${escape(note.id)}" aria-label="删除该条观察记录">移除</button></div></article>`).join(''):'<div class="note-empty">尚无观察记录。可暂停视频，在关键画面写下你的第一条记录。</div>'}</div></section>`;
}
function exportJSON(name,payload){if(window.ShiyiNative){sharedDownload(name,payload);return;}
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob), anchor=document.createElement('a');anchor.href=url;anchor.download=name;anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportLearning(){
  exportJSON('中华食艺-研习记录.json',{type:'个人研习记录',plans:[...activePlans],progress,observations});notify('已导出本机研习记录');
}
function updatePlayerClock(){
  const player=document.querySelector('.lesson-media .native-player');
  const clock=document.querySelector('#annotation-clock');if(player&&clock)clock.textContent=formatTime(player.currentTime);
}
function bindPlayers(){
  for(const player of document.querySelectorAll('video.native-player')){
    const {page,id}=route;let last=0,watched=0;
    const report=()=>{if(watched>0){eventLog('video_watch',{page,id,archive:id,duration:Math.round(watched*100)/100,media:player.currentSrc});watched=0;}};
    player.addEventListener('play',()=>{last=performance.now();eventLog('video_play',{page,id,archive:id,media:player.currentSrc});});
    player.addEventListener('timeupdate',()=>{if(player.paused)return;const current=performance.now();if(last)watched+=Math.min(2,Math.max(0,(current-last)/1000));last=current;if(watched>=10)report();});
    player.addEventListener('pause',report);player.addEventListener('ended',()=>{report();eventLog('video_complete',{page,id,archive:id,media:player.currentSrc});});
  }
  const player=document.querySelector('.lesson-media .native-player');
  if(player){
    player.addEventListener('timeupdate',updatePlayerClock);player.addEventListener('seeked',updatePlayerClock);updatePlayerClock();
    const at=route.params.get('clip')&&!stepVideoChoices(byId(route.id),Number(route.params.get('step')||0)).includes(route.params.get('clip'))?null:route.params.get('at');
    if(at!==null&&Number.isFinite(Number(at))){
      const seek=()=>{player.currentTime=Math.max(0,Math.min(Number(at),player.duration||0));};
      if(player.readyState>=1)seek();else player.addEventListener('loadedmetadata',seek,{once:true});
    }
    const continuous=route.params.get('continuous')==='1'||route.params.get('full')==='1';
    if(continuous){
      const archive=byId(route.id),step=Number(route.params.get('step')||0);
      player.addEventListener('ended',()=>{
        if(step<archive.steps.length-1)location.hash=link('workshop',archive.id,{step:String(step+1),continuous:'1',play:'1'});
        else notify('本档案全部工序影像已播放。');
      });
      if(route.params.get('play')==='1')player.play().catch(()=>notify('请点击播放器继续研习。'));
    }
  }
  const narration=document.querySelector('.step-narration');
  if(narration&&!player&&(route.params.get('continuous')==='1'||route.params.get('full')==='1')){
    const archive=byId(route.id),step=Number(route.params.get('step')||0);
    narration.addEventListener('ended',()=>{if(step<archive.steps.length-1)location.hash=link('workshop',archive.id,{step:String(step+1),continuous:'1',play:'1'});});
    if(route.params.get('play')==='1')narration.play().catch(()=>{});
  }
  if(player&&narration){player.addEventListener('play',()=>narration.pause());narration.addEventListener('play',()=>player.pause());}
  if(route.page==='home'){const hero=document.querySelector('#hero-motion');if(hero&&matchMedia('(prefers-reduced-motion: reduce)').matches){hero.pause();const toggle=document.querySelector('#hero-toggle');if(toggle)toggle.textContent='▶ 播放现场影像';}}
}

function regionsPage(){
  const area=route.params.get('area')||'', region=route.params.get('region')||'', cuisine=route.params.get('cuisine')||'', category=route.params.get('category')||'';
  const found=archives.filter(a=>(!area||a.area===area)&&(!region||a.region===region)&&(!cuisine||a.cuisine===cuisine)&&(!category||a.category===category));
  return `<main class="inner-page">${pageIntro('风土探索 / REGIONS','中华食艺地域索引','按地域、菜系、制作技艺探索中餐文化。','<div class="intro-mark"><b>'+(regions.filter(r=>r!=='通用').length)+'</b> 个省级地区</div>')}<section class="wrap region-section"><div class="region-explore"><aside><div class="eyebrow"><i></i> 地域索引</div><h2>循风土<br>识食艺</h2><p>点击一个地域，查看已有档案与对应的制作方式。</p><button class="region-reset" data-area="">全部地域 →</button></aside><div class="region-index">${areas.map(item=>`<button data-area="${item.name}" class="${area===item.name?'selected':''}"><span class="region-name">${item.name}</span><div><b>${item.subtitle}</b><small>${item.regions.join(' · ')}</small></div><span>${archives.filter(a=>a.area===item.name).length} 项 ${nextArrow}</span></button>`).join('')}</div></div><div class="region-filters"><select id="region-select" aria-label="选择省市">${options(regions,region,'全部省市 / 跨地域')}</select><select id="cuisine-select" aria-label="选择菜系">${options([...new Set(archives.map(a=>a.cuisine))],cuisine,'全部菜系 / 风味')}</select><select id="region-category" aria-label="选择技艺类别">${options(categories,category,'全部技艺类别')}</select><a href="#/regions" class="button subtle">重置筛选</a></div><div class="results-heading"><strong>${area||'全部地域'} · ${found.length} 项技艺</strong><span>本版使用行政地域索引</span></div><div class="archive-grid">${found.length?found.map(card).join(''):'<div class="empty"><h3>此组合暂无档案</h3><a href="#/regions" class="button secondary">重置筛选</a></div>'}</div></section></main>`;
}
const formFields=[['name','技艺名称','text','例如：手工拉面制作技艺',true],['region','地域','text','省市、区县或具体流布区域',true],['category','技艺类别','select','',true],['description','技艺介绍及关键动作','textarea','介绍制作流程、关键动作、食材状态及判断依据…',true],['imageSource','图片来源 URL','textarea','填写原始页面或素材出处，多项可分行'],['videoSource','视频来源 URL','textarea','填写视频原始页面，多项可分行'],['creator','创作者 / 权利人','text','作者、摄制者或机构名称',true],['license','授权协议及说明','textarea','如原创授权、CC BY-SA 4.0、仅原站链接等',true],['additional','其他补充材料','textarea','口述记录、拍摄日期、器具、联系方式或其他信息']];
function submitPage(){
  const fieldMarkup = formFields.map(([key,label,type,placeholder,required])=>`<label class="field ${type==='textarea'?'wide':''}"><span>${label}${required?' <em>*</em>':''}</span>${type==='select'?'<select name="'+key+'" required><option value="">请选择技艺类别</option>'+[...categories,'其他'].map(c=>'<option'+selected(c,draft[key])+'>'+c+'</option>').join('')+'</select>':type==='textarea'?'<textarea name="'+key+'" rows="3" placeholder="'+placeholder+'" '+(required?'required':'')+'>'+escape(draft[key]||'')+'</textarea>':'<input name="'+key+'" placeholder="'+placeholder+'" value="'+escape(draft[key]||'')+'" '+(required?'required':'')+'>'}</label>`).join('');
  return `<main class="inner-page">${pageIntro('技艺征集 / CONTRIBUTION','每一份记录，都值得被保存。','面向厨师、传承人、研究者及相关机构，征集带有来源和授权的中餐技艺资料。')}<section class="wrap submit-layout"><aside class="contribute-info"><div class="eyebrow"><i></i> 资料征集</div><h2>记录一门技艺</h2><p>建议记录实际操作过程、关键动作、食材状态、工具，以及可分享的原始素材来源。</p><ul><li>提供明确的拍摄或创作信息</li><li>说明可使用的范围和授权</li><li>区分观察记录与个人口述</li></ul><div class="local-note"><b>展示版 · 本地存储</b><p>草稿和提交记录仅保存在当前浏览器，支持导出 JSON，暂无线上审核服务。</p></div><a class="line-link" href="#/sources">查看授权示例 ${nextArrow}</a></aside><section class="form-shell"><h2>技艺资料表</h2><p>带 * 的项目为必填项。</p><form id="contribution-form"><div class="fields">${fieldMarkup}</div><label class="checkline"><input type="checkbox" name="confirm" ${draft.confirm?'checked':''} required> 我确认已填写所知的素材权利信息，并同意将记录保存在本机。</label><div class="form-actions"><button type="button" id="save-draft" class="button secondary">保存草稿</button><button type="submit" class="button primary">保存演示记录 ${nextArrow}</button></div></form><div class="records"><div><h3>本地提交记录 <small>${submissions.length}</small></h3><button class="button secondary" id="export-records" ${!submissions.length?'disabled':''}>导出 JSON ↓</button></div>${submissions.length?submissions.map(item=>`<article><b>${escape(item.name)}</b><span>${escape(item.region)} · ${escape(item.category)} · ${escape(item.createdAt.slice(0,10))}</span></article>`).join(''):'<p>暂无本地记录。</p>'}</div></section></section></main>`;
}
function sourcesPage(){
  const localCount=assets.filter(a=>a.local&&local[a.id]).length;
  return `<main class="inner-page">${pageIntro('素材与授权 / SOURCES','素材授权清单','公开来源、创作者及许可协议均可查询。工坊及影像馆直接播放已保存的制作片段。','<div class="intro-mark"><b>'+localCount+'</b> 项本地素材</div>')}<section class="wrap sources-section"><p class="editor-note">开放许可图片使用网页裁切，原始权利信息保留。授权信息随素材记录保存。来源清单核对时间为项目制作期间。</p><div class="sources-grid">${assets.filter(a=>a.type!=='embedded-video').map(a=>sourceRow(a)).join('')}</div><a class="button secondary" href="./media.json" download="中华食艺-素材授权清单.json">下载素材授权清单 JSON ↓</a></section></main>`;
}
function mobilePage(){const url=new URL('.',document.baseURI).href;return `<main class="inner-page"><div class="page-intro wrap"><div><div class="eyebrow"><i></i> 移动端</div><h1>手机体验食艺有数</h1><p>通过手机浏览器直接访问食艺有数，随时查看技艺、实拍和研习记录。</p></div></div><section class="wrap platform-section mobile-access"><article><h2>在线访问</h2><a class="mobile-url" href="${escape(url)}">${escape(url)}</a><p>在手机浏览器打开此链接。支持添加到主屏幕。</p></article></section></main>`;}
function updateMobileInfo(){}
function notFound(){return '<main class="wrap empty"><h1>未找到档案</h1><a class="button primary" href="#/archives">查看全部档案</a></main>';}
function parseRoute(){
  const hash=(location.hash||'#/home').slice(2);
  const [pathname,query='']=hash.split('?');
  const [page,id='']=pathname.split('/');
  return {page:page||'home',id,params:new URLSearchParams(query)};
}
function render(scroll=false){
  route=parseRoute();
  const core={home,archives:archivePage,detail:()=>detailPage(route.id),workshop:()=>workshopPage(route.id),regions:regionsPage,films:filmPage,services:servicesPage,submit:submitPage,sources:sourcesPage,mobile:mobilePage};
  const page=platform.handles(route.page)?platform.renderPage(route):(core[route.page]||notFound)();
  app.innerHTML=header()+page+footer()+(route.page==='assistant'?'':platform.floatingAgent()); document.title='食艺有数 · '+(platform.label(route.page)||nav.find(x=>x[0]===navGroup(route.page))?.[1]||byId(route.id)?.short||(route.page==='films'?'技艺影像':'素材来源'));
  if(scroll){eventLog('page_view',{page:route.page,id:route.id});if(route.page==='detail'&&route.id)eventLog('archive_view',{page:'detail',archive:route.id});if(route.page==='workshop'&&route.id)eventLog('workshop_start',{page:'workshop',archive:route.id});if(route.page==='experience'&&route.id)eventLog('course_view',{page:'experience',experience:route.id});if(route.page==='market'||route.page==='services')eventLog('service_query',{page:route.page});window.scrollTo({top:0,behavior:'instant'});document.querySelector('#notice').classList.remove('visible');}
  bindPlayers();
  platform.afterRender(route);
  updateMobileInfo();
  if(route.page==='workshop'&&route.id&&byId(route.id)){
    const a=byId(route.id), p=progressFor(a), step=Math.min(a.steps.length-1,Math.max(0,parseInt(route.params.get('step')??p.step,10)||0));
    progress={...progress,[a.id]:{...p,step}}; write('progress',progress);
  }
}
function updateFilters(key,value,replace=false){
  const params=new URLSearchParams(route.params);
  if(value)params.set(key,value);else params.delete(key);
  const target=link(route.page,route.id,Object.fromEntries(params));
  if(replace){
    history.replaceState(null,'',target); route=parseRoute(); document.querySelector('#archive-results').innerHTML=resultMarkup();
  }else location.hash=target;
}
function collectForm(){
  const form=document.querySelector('#contribution-form');
  const fields=Object.fromEntries(new FormData(form));
  for(const key of Object.keys(fields)) fields[key]=fields[key].trim();
  fields.confirm=form.elements.confirm.checked;
  return fields;
}
function refreshFavoriteButtons(id){
  const saved=favorites.has(id), a=byId(id);
  document.querySelectorAll('[data-favorite="'+id+'"]').forEach(button=>{
    button.setAttribute('aria-pressed',String(saved));button.classList.toggle('saved',saved);
    if(button.classList.contains('favorite')){button.innerHTML='<span aria-hidden="true">'+(saved?'★':'☆')+'</span><span class="sr-only">'+(saved?'已收藏':'收藏')+'</span>';button.title=saved?'取消收藏':'收藏';button.setAttribute('aria-label',(saved?'取消收藏':'收藏')+' '+a.short);}
    else button.textContent=saved?'★ 已收藏':'☆ 收藏档案';
  });
  document.querySelector('.my-link b').textContent=favorites.size;
}
const platform=createPlatform({photo,card,media,available,playable,mediaBlock,filmList,filmCard,progressFor,read,write,notify,getRoute:()=>route,render:()=>render(false),getObservations:()=>observations,getFavorites:()=>favorites,getKnowledge:()=>catalog?.knowledge||[],eventLog,profileId:()=>profileId,backendReady:()=>backendReady});
await platform.initialize();eventLog('session_start');
app.addEventListener('click',event=>{
  const clicked=event.target.closest('button,a');if(clicked&&route.page!=='admin'){const target=clicked.id||clicked.dataset.favorite||clicked.dataset.complete||clicked.getAttribute('href')?.split('?')[0]||'control';eventLog('feature_click',{page:route.page,id:route.id,target});}
  if(platform.handleClick(event))return;
  const sound=event.target.closest('[data-video-sound],#hero-sound');if(sound){const video=sound.id==='hero-sound'?document.querySelector('#hero-motion'):sound.closest('.media-block')?.querySelector('video');if(video){video.muted=false;video.volume=1;video.play().catch(()=>{});sound.textContent='声音已开启';}return;}
  const rate=event.target.closest('[data-rate]');
  if(rate){const video=document.querySelector('.native-player');if(video){video.playbackRate=Number(rate.dataset.rate);document.querySelectorAll('[data-rate]').forEach(button=>{const active=button===rate;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});}return;}
  if(event.target.closest('#hero-toggle')){const button=event.target.closest('#hero-toggle'), video=document.querySelector('#hero-motion');if(video.paused){video.play().then(()=>button.textContent='Ⅱ 暂停现场影像').catch(()=>notify('点击播放以查看现场影像'));}else{video.pause();button.textContent='▶ 播放现场影像';}return;}
  const plan=event.target.closest('[data-plan]');
  if(plan){const id=plan.dataset.plan;if(activePlans.has(id)){activePlans.delete(id);notify('已移出研习计划');}else{activePlans.add(id);notify('已加入研习计划');}write('plans',[...activePlans]);render();return;}
  const service=event.target.closest('[data-service]');
  if(service){event.preventDefault();const target=link('services','',{service:service.dataset.service});if(location.hash===target)document.querySelector('#service-intent').scrollIntoView({block:'start'});else{location.hash=target;setTimeout(()=>document.querySelector('#service-intent')?.scrollIntoView({block:'start'}),120);}return;}
  if(event.target.closest('#export-learning,#export-learning-list')){exportLearning();return;}
  if(event.target.closest('#export-observations')){exportJSON('中华食艺-动作观察记录.json',{type:'动作观察记录',observations});notify('已导出动作观察记录');return;}
  if(event.target.closest('#export-intentions')&&intentions.length){exportJSON('中华食艺-服务意向.json',{type:'本地服务意向记录',intentions});notify('已导出本机服务意向');return;}
  const seek=event.target.closest('[data-note-seek]');
  if(seek){const panel=document.querySelector('#observation-form'),player=document.querySelector('.lesson-media .native-player');if(player&&panel.dataset.visual===seek.dataset.noteMedia){event.preventDefault();player.currentTime=Math.min(Number(seek.dataset.noteSeek),player.duration||0);player.pause();updatePlayerClock();return;}}
  const removeNote=event.target.closest('[data-delete-note]');
  if(removeNote){const panel=document.querySelector('#observation-form'), updated=observations.filter(note=>note.id!==removeNote.dataset.deleteNote);if(write('observations',updated)){observations=updated;eventLog('observation_deleted',{archive:panel.dataset.archive,step:Number(panel.dataset.step)});document.querySelector('#observation-panel').outerHTML=observationPanel(byId(panel.dataset.archive),Number(panel.dataset.step),panel.dataset.visual);updatePlayerClock();notify('已移除记录');}return;}
  const fav=event.target.closest('[data-favorite]');
  if(fav){const id=fav.dataset.favorite; if(favorites.has(id)){favorites.delete(id);notify('已取消收藏');}else{favorites.add(id);notify('已收藏此档案');}write('favorites',[...favorites]);eventLog('favorite',{archive:id,success:favorites.has(id),result:favorites.has(id)?'added':'removed'});refreshFavoriteButtons(id);if(route.page==='archives'&&route.params.get('saved')==='1')document.querySelector('#archive-results').innerHTML=resultMarkup();return;}
  const category=event.target.closest('[data-category]');
  if(category){updateFilters('category',category.dataset.category);return;}
  const area=event.target.closest('[data-area]');
  if(area){location.hash=link('regions','',area.dataset.area?{area:area.dataset.area}:{});return;}
  const complete=event.target.closest('[data-complete]');
  if(complete){const a=byId(complete.dataset.complete),step=Number(complete.dataset.step),p=progressFor(a); const done=p.done.includes(step)?p.done.filter(i=>i!==step):[...p.done,step];progress={...progress,[a.id]:{step,done}};write('progress',progress);eventLog('learning_progress',{archive:a.id,step,completed:done.includes(step),totalSteps:a.steps.length});if(done.length===a.steps.length&&p.done.length<a.steps.length)eventLog('workshop_complete',{archive:a.id,totalSteps:a.steps.length,success:true});render();notify(done.includes(step)?'已记录学习进度':'已取消完成标记');return;}
  if(event.target.closest('#share-technique')){const currentUrl=location.href;if(navigator.share)navigator.share({title:document.title,url:currentUrl}).then(()=>eventLog('share',{page:route.page,id:route.id,method:'native_share'})).catch(()=>{});else navigator.clipboard?.writeText(currentUrl).then(()=>{eventLog('share',{page:route.page,id:route.id,method:'copy_link'});notify('分享链接已复制');}).catch(()=>notify('复制失败，请使用浏览器分享'));return;}
  if(event.target.closest('#saved-filter')){updateFilters('saved',route.params.get('saved')==='1'?'':'1');return;}
  if(event.target.closest('.menu-toggle')){const button=event.target.closest('.menu-toggle');const expanded=button.getAttribute('aria-expanded')==='true';button.setAttribute('aria-expanded',String(!expanded));document.querySelector('.site-header nav').classList.toggle('open',!expanded);return;}
  if(event.target.closest('#save-draft')){draft=collectForm();if(write('draft',draft))notify('草稿已保存');return;}
  if(event.target.closest('#export-records')&&submissions.length){const blob=new Blob([JSON.stringify({type:'中华食艺演示记录',records:submissions},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='中华食艺-技艺征集.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify('已导出本地记录');}
});
let searchTelemetryTimer;app.addEventListener('input',event=>{if(platform.handleInput(event))return;if(event.target.id==='search'){const queryLength=event.target.value.trim().length;updateFilters('q',event.target.value,true);clearTimeout(searchTelemetryTimer);if(queryLength)searchTelemetryTimer=setTimeout(()=>eventLog('search',{page:'archives',queryLength,resultCount:document.querySelectorAll('.archive-card').length}),650);}if(event.target.id==='home-lab-range'){const value=Number(event.target.value);document.querySelector('#home-lab-counter').textContent=value+' / 18 褶';document.querySelector('#home-lab-preview').src='./workshop3d/fold-'+String(value).padStart(2,'0')+'.jpg';}});
app.addEventListener('change',event=>{
  if(platform.handleChange(event))return;
  const {id,value}=event.target;
  const filterMap={'region-filter':'region','status-filter':'status','region-select':'region','cuisine-select':'cuisine','region-category':'category'};
  if(filterMap[id])updateFilters(filterMap[id],value);
  if(id==='work-switch')location.hash=link('workshop',value);
  if(id==='step-clip'||id==='step-segment'){const panel=document.querySelector('#observation-form');location.hash=link('workshop',panel.dataset.archive,{step:panel.dataset.step,...(value?{[id==='step-segment'?'segment':'clip']:value}:{})});}
});
app.addEventListener('submit',event=>{
  if(platform.handleSubmit(event))return;
  if(event.target.id==='observation-form'){
    event.preventDefault();const form=event.target, data=Object.fromEntries(new FormData(form)), note=data.note.trim();if(!note){notify('请填写观察笔记');return;}
    const player=document.querySelector('.lesson-media .native-player'), seconds=player&&Number.isFinite(player.currentTime)?Math.round(player.currentTime*10)/10:(data.timestamp?Number(data.timestamp):null);
    const entry={id:crypto.randomUUID(),archive:form.dataset.archive,step:Number(form.dataset.step),mediaId:form.dataset.visual,seconds,dimension:data.dimension,note,createdAt:new Date().toISOString()};
    const updated=[entry,...observations];if(write('observations',updated)){observations=updated;eventLog('observation_saved',{archive:entry.archive,step:entry.step});document.querySelector('#observation-panel').outerHTML=observationPanel(byId(entry.archive),entry.step,entry.mediaId);updatePlayerClock();notify('已保存动作观察记录');}return;
  }
  if(event.target.id==='intent-form'){
    event.preventDefault();const form=event.target, data=Object.fromEntries(new FormData(form));if(!data.need.trim()){notify('请填写希望体验或合作的内容');return;}
    const updated=[{...data,need:data.need.trim(),kind:form.dataset.kind,id:crypto.randomUUID(),createdAt:new Date().toISOString()},...intentions];
    if(write('intentions',updated)){intentions=updated;render();document.querySelector('.intent-records').scrollIntoView({block:'nearest'});notify('意向已保存在本机');}return;
  }
  if(event.target.id!=='contribution-form')return;
  event.preventDefault();const record=collectForm();
  const updated=[{...record,id:crypto.randomUUID(),createdAt:new Date().toISOString()},...submissions];
  if(write('submissions',updated)){submissions=updated;draft={};write('draft',draft);render();notify('演示记录已保存至本机');}
});
window.addEventListener('hashchange',()=>render(true));
render();


if('serviceWorker' in navigator && window.isSecureContext && !window.ShiyiNative)navigator.serviceWorker.register('./sw.js').catch(()=>{});







document.addEventListener('submit',event=>{if(event.target.id!=='android-backend-form')return;event.preventDefault();const val=event.target.elements.address.value.trim();if(window.ShiyiNative?.setBackendAddress(val)){location.reload();}else notify('请输入有效的局域网或 HTTPS 平台地址');});
