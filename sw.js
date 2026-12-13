// Sennheiser EW-D aksi: offline support.
// The app is saved on first open and then works without internet.
// After changing any file, raise VERSION so installed copies update on their next online launch.
const VERSION='v3';
const CACHE='ewd-aksi-'+VERSION;
const FILES=['./','index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable-512.png',
 'inter-latin-400-normal.woff2','inter-latin-500-normal.woff2','inter-latin-ext-400-normal.woff2','inter-latin-ext-500-normal.woff2',
 'inter-tight-latin-300-normal.woff2','inter-tight-latin-500-normal.woff2','inter-tight-latin-ext-300-normal.woff2','inter-tight-latin-ext-500-normal.woff2'];

self.addEventListener('install',e=>{
 // cache:'reload' skips the browser's HTTP cache, so a new version never precaches stale files.
 e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ewd-aksi-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
 if(req.mode==='navigate'){
  // App page: answer from the saved copy instantly; fall back to the network only if nothing is saved.
  e.respondWith(caches.match('index.html').then(hit=>hit||fetch(req)));
  return;
 }
 e.respondWith(caches.match(req,{ignoreSearch:true}).then(hit=>hit||fetch(req).then(r=>{
  if(r&&r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(req,copy))}
  return r;
 })));
});
