/* Our Ancestors: lets the app open fast and work offline.
   Updates: the page and the family data are always fetched fresh when there is internet,
   so new finds show up the next time anyone opens the app. Photos are saved after the first look.
   Change VERSION whenever photos are replaced with new ones of the same name. */
const VERSION='oa-2026-12-03a';
const CORE=['./','./index.html','./family.json','./book.json','./stories.json','./bourne.json','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const fresh=req=>fetch(req,{cache:'no-store'}).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp))}return r}).catch(()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./index.html')));
const saved=req=>caches.match(req).then(hit=>hit||fetch(req).then(r=>{if(r&&(r.ok||r.type==='opaque')){const cp=r.clone();caches.open(VERSION).then(c=>c.put(req,cp))}return r}));
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(req.headers.has('range'))return; /* music streaming: let the browser handle it */
  if(u.origin===location.origin){
    if(req.mode==='navigate'||/\.(html|json|webmanifest|js)$/.test(u.pathname)||u.pathname.endsWith('/'))e.respondWith(fresh(req));
    else e.respondWith(saved(req));
    return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(saved(req));
});
