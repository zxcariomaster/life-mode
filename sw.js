const C='lifemode-v6',T='lifemode-tiles-v3';
const CORE=['./','./index.html','./manifest.json','./leaflet.js','./leaflet.css','./icon-180.png','./icon-192.png','./icon-512.png'];
let puts=0;
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==T).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function trim(c){c.keys().then(k=>{if(k.length>3000)return Promise.all(k.slice(0,600).map(x=>c.delete(x)))})}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  // address search and routing always go to the network
  if(u.hostname==='nominatim.openstreetmap.org'||u.hostname==='router.project-osrm.org')return;
  // map tiles: keep the ones you have seen, so the map works without signal
  if(u.hostname==='tile.openstreetmap.org'||u.hostname.endsWith('tile.openstreetmap.fr')||u.hostname==='server.arcgisonline.com'){
    e.respondWith(caches.open(T).then(async c=>{const hit=await c.match(r);if(hit)return hit;const res=await fetch(r);if(res.ok){c.put(r,res.clone()).catch(()=>{});if(++puts%50===0)trim(c)}return res}).catch(()=>fetch(r)));
    return;
  }
  if(r.mode==='navigate'){e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put('./index.html',cp));return res}).catch(()=>caches.match('./index.html')));return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})));
});
