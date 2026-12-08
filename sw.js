/* Fangbuch service worker: app shell offline, map tiles cached as you browse. */
const V="fangbuch-v17";
const SHELL=["./","./index.html","./styles.css","./app.js","./data.js","./fish.js","./bait.js","./config.js","./manifest.webmanifest","./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png",
 "./vendor/leaflet/leaflet.js","./vendor/leaflet/leaflet.css","./vendor/leaflet/images/marker-icon.png","./vendor/leaflet/images/marker-icon-2x.png","./vendor/leaflet/images/marker-shadow.png",
 "./vendor/supabase/supabase.js","./vendor/supabase/591.supabase.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(new Request(u,{mode:u.startsWith("http")?"cors":"same-origin"})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=="fangbuch-tiles").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function trimTiles(c){const ks=await c.keys();for(let i=0;i<ks.length-600;i++)await c.delete(ks[i])}
self.addEventListener("fetch",e=>{
 const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.hostname.endsWith("supabase.co")||u.hostname.endsWith("open-meteo.com"))return;
 if(u.hostname==="tile.openstreetmap.org"){
  e.respondWith(caches.open("fangbuch-tiles").then(async c=>{const hit=await c.match(r);if(hit)return hit;try{const res=await fetch(r);if(res.ok||res.type==="opaque"){c.put(r,res.clone());trimTiles(c)}return res}catch(x){return new Response("",{status:504})}}));return}
 if(u.origin===location.origin){
  e.respondWith((async()=>{const c=await caches.open(V);
   try{const res=await Promise.race([fetch(r),new Promise((_,j)=>setTimeout(()=>j(0),4000))]);if(res.ok)c.put(r,res.clone());return res}
   catch(x){return (await c.match(r,{ignoreSearch:true}))||(r.mode==="navigate"?await c.match("./index.html"):Response.error())}})());return}
 e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const cl=res.clone();caches.open(V).then(c=>c.put(r,cl))}return res})));
});
