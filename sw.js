// Scoped to this GitHub Pages project. Online requests stay fresh; cached files
// make the game playable after a successful first load with no connection.
const CACHE='too-many-cats-offline-v5';
const FILES=['./','./index.html','./box.js?v=5','./cats.js?v=6','./finale.js?v=5','./sounds.js','./album.js?v=1','./extras.js?v=5','./journal.js?v=2','./progression.js?v=1','./manifest.webmanifest','./marmalade-192.png','./marmalade-512.png','./marmalade-180.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('too-many-cats-offline-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname))return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{const res=await fetch(req);if(res.ok){if(req.mode==='navigate')await cache.put(new URL('./',self.registration.scope).href,res.clone());else await cache.put(req,res.clone());}return res;}
    catch{const hit=await cache.match(req);if(hit)return hit;if(req.mode==='navigate')return (await cache.match(new URL('./',self.registration.scope).href))||Response.error();return Response.error();}
  })());
});
