const CACHE='ubch-pharmacy-v4.2';
const ASSETS=['./','./index.html','./styles.css','./config.js','./auth.js','./app.js','./manifest.webmanifest','./assets/ubch-mark.png','./assets/ubch-logo-full.png','./assets/lotus-mascot.png','./assets/pharmacist-mascot.png','./assets/icon-192.png','./assets/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin||url.pathname.includes('/api/'))return;
  e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r;}).catch(()=>caches.match(e.request).then(cached=>cached||caches.match('./index.html'))));
});
