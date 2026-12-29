const CACHE='shiyi-pages-v3-visual-question';
const shell=['./','./src/main.js','./src/style.css','./src/platform.css','./media.json','./assistant-model.json','./app-icon-192.png','./manifest.webmanifest','./brand-mark.svg','./brand-wordmark.png','./fonts/Shiyi-Display.woff2'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(x=>x.startsWith('shiyi-pages-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==location.origin||url.pathname.includes('/api/')||request.headers.has('range')||/\.(mp4|webm|blend|glb|onnx|wasm|task)$/.test(url.pathname))return;event.respondWith(fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}return response;}).catch(()=>caches.match(request).then(response=>response||new Response('资源暂不可用',{status:503}))));});

