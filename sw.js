
const NAME='pq-shell-102658ad46ad',FILES=["./app-192.png", "./app-512.png", "./app.js", "./apple-icon.png", "./art.js", "./assets.js", "./credits.js", "./dining.js", "./icon.svg", "./index.html", "./island.js", "./leaflet.css", "./leaflet.js", "./licences.txt", "./manifest.webmanifest", "./places.js", "./style.css", "./terrain.js"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(NAME);await c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const n of await caches.keys())if(n!==NAME&&n.startsWith('pq-shell-'))await caches.delete(n);
 await clients.claim()
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
 const key='./'+(u.pathname.slice(scope.pathname.length)||'index.html');
 if(!FILES.includes(key))return;
 e.respondWith(caches.open(NAME).then(async c=>(await c.match(key))||fetch(e.request)))
});
