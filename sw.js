// Offline copy of the app itself. Entries are never touched here, they live in IndexedDB.
const C='journal-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icons/192.png','icons/180.png',
  'fonts/figtree-latin-wght-normal.woff2','fonts/literata-latin-wght-normal.woff2','fonts/young-serif-latin-400-normal.woff2'])))});
// Other apps on the same github.io address have their own caches: remove only old ones of this app
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('journal-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  const fresh=()=>fetch(r).then(a=>{if(a.ok){const b=a.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,b)))}return a});
  if(/\/(fonts|icons)\//.test(r.url))e.respondWith(caches.match(r).then(m=>m||fresh()));
  else e.respondWith(fresh().catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('./'):Response.error()))));
});
