const C='giochi-v3';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.json','qrcode.js'])));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(u.origin===location.origin){
    // no-cache: chiede sempre al server se c'e una versione nuova (GitHub Pages fa tenere i file 10 minuti)
    e.respondWith(fetch(r.url,{cache:'no-cache'}).then(x=>{if(x.redirected)x=new Response(x.body,x);if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r)));
    return;
  }
  if(u.pathname.includes('/storage/v1/object/public/'))
    e.respondWith(caches.open(C).then(async c=>{const m=await c.match(r);return m||fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(r,x.clone());return x})}));
});
