const CACHE='dreamgreen-offline-v7';
const FILES=['./','./index.html','./app.js','./manifest.webmanifest','./icon.png','./icon-512.png','./favicon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('dreamgreen-offline')&&k!==CACHE).map(k=>caches.delete(k)))),self.clients.claim()])));
// Reteaua are 3 secunde; la semnal slab se deschide copia salvata.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
  const net=fetch(e.request);
  e.waitUntil(net.then(r=>{if(!r.ok)return;const copy=r.clone();return caches.open(CACHE).then(c=>c.put(e.request,copy))}).catch(()=>{}));
  e.respondWith((async()=>{
    const saved=await caches.match(e.request);
    if(!saved)return net;
    return Promise.race([net.catch(()=>saved),new Promise(res=>setTimeout(()=>res(saved),3000))]);
  })());
});
