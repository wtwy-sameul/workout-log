// Offline support: keeps a copy of the app on the phone and refreshes it in the background when online.
const V='workout-log-1';
const SHELL=["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "barlow-400.woff2", "barlow-500.woff2", "barlow-600.woff2", "barlow-condensed-700.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(caches.open(V).then(async c=>{
  const hit=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await c.match('index.html'):undefined);
  const net=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x});
  if(!hit)return net;
  e.waitUntil(net.catch(()=>{}));return hit;
 }));
});
