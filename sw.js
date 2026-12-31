// Offline support. Online, the newest version opens. With no or slow internet, the copy on the phone opens.
const V='workout-log-2';
const SHELL=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('workout-log-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 const page=r.mode==='navigate',key=page?'./':r;
 const net=fetch(page?u.pathname:r,{cache:'no-cache'}).then(async x=>{if(x.ok&&!x.redirected)await(await caches.open(V)).put(key,x.clone());return x});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{
  const hit=await(await caches.open(V)).match(key,{ignoreSearch:true});if(!hit)return net;
  if(!page)return hit;
  const late=new Promise(z=>setTimeout(z,1000,hit));
  return Promise.race([net.then(x=>x.ok?x:hit,()=>hit),late]);
 })());
});
