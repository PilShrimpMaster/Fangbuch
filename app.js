/* Fangbuch app. Local-first: IndexedDB on the device, optional sync through Supabase. */
{
const SUPA_JS="vendor/supabase/supabase.js";
const DEF_LOC={lat:51.2,lon:10.4};

/* ================= helpers ================= */
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nf=new Intl.NumberFormat("de-DE",{maximumFractionDigits:1});
const fmtW=g=>g==null||g===""||isNaN(g)?"–":g>=1000?nf.format(g/1000)+" kg":Math.round(g)+" g";
const fmtL=c=>c==null||c===""?"–":nf.format(c)+" cm";
const dt=s=>new Date(s);
const fmtD=s=>{const d=dt(s);return isNaN(d)?"–":d.toLocaleDateString("de-DE",{day:"numeric",month:"short",year:"numeric"})};
const fmtT=s=>{const d=dt(s);return isNaN(d)?"":d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})};
const fmtHM=d=>d&&!isNaN(d)?d.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"}):"–";
const localISO=d=>{const x=new Date(d);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,16)};
const nowLocal=()=>localISO(new Date());
const dayKey=s=>String(s||"").slice(0,10);
const ddmm=md=>md?md.slice(3)+"."+md.slice(0,2)+".":"";
const uid=p=>(p||"")+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const num=v=>{const x=parseFloat(String(v??"").replace(",","."));return isNaN(x)?undefined:x};
const pl=(n,a,b)=>n+" "+(n===1?a:b);
const has=v=>v!=null&&v!=="";
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("on"),2800)}
const lsGet=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:v}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=rej;document.head.append(s)})}
const ic={
 pin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
 hook:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3v11a4 4 0 0 1-8 0v-2l3 2"/><circle cx="12" cy="3" r="1"/></svg>',
 wt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8h12l2 12H4z"/><circle cx="12" cy="5" r="2"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
 warn:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/></svg>',
 loc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>',
 cloud:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18a5 5 0 0 1-.6-9.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/></svg>'
};
function fishSvg(name){return fishArt(name)}

/* ================= astronomy ================= */
function moon(d){const age=(((d.getTime()/864e5+2440587.5-2451550.1)/29.530588853)%1+1)%1;const idx=Math.round(age*8)%8;const names=["Neumond","Zunehmende Sichel","Erstes Viertel","Zunehmender Mond","Vollmond","Abnehmender Mond","Letztes Viertel","Abnehmende Sichel"];const em=["🌑","🌒","🌓","🌔","🌕","🌖","🌗","🌘"];return{age,idx,name:names[idx],em:em[idx],illum:(1-Math.cos(2*Math.PI*age))/2}}
function sun(date,lat,lon){
 const rad=Math.PI/180,d=new Date(date);d.setHours(12,0,0,0);
 const n=Math.round(d.getTime()/864e5+2440587.5-2451545),J=n-lon/360;
 const M=(357.5291+.98560028*J)%360,C=1.9148*Math.sin(M*rad)+.02*Math.sin(2*M*rad)+.0003*Math.sin(3*M*rad);
 const L=(M+C+282.9372)%360,Jt=2451545+J+.0053*Math.sin(M*rad)-.0069*Math.sin(2*L*rad);
 const sd=Math.sin(L*rad)*Math.sin(23.4397*rad),cd=Math.cos(Math.asin(sd));
 const cw=(Math.sin(-.833*rad)-Math.sin(lat*rad)*sd)/(Math.cos(lat*rad)*cd);
 if(cw<-1||cw>1)return null;
 const w=Math.acos(cw)/rad,toD=j=>new Date((j-2440587.5)*864e5);
 return{rise:toD(Jt-w/360),set:toD(Jt+w/360)};
}
const hourOf=d=>d.getHours()+d.getMinutes()/60;

/* ================= local database ================= */
const DB={d:null,mem:{items:new Map(),photos:new Map(),meta:new Map()},
 open(){return new Promise(res=>{try{const r=indexedDB.open("fangbuch",1);r.onupgradeneeded=()=>{const d=r.result;["items","photos","meta"].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n)})};r.onsuccess=()=>{DB.d=r.result;res(true)};r.onerror=()=>res(false)}catch(e){res(false)}})},
 req(s,mode,fn){if(!DB.d){const m=DB.mem[s];const r=fn({get:k=>({result:m.get(k)}),put:(v,k)=>m.set(k,v),delete:k=>m.delete(k),getAll:()=>({result:[...m.values()]}),clear:()=>m.clear()});return Promise.resolve(r?r.result:undefined)}
  return new Promise((res,rej)=>{const t=DB.d.transaction(s,mode),rq=fn(t.objectStore(s));t.oncomplete=()=>res(rq?rq.result:undefined);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})},
 get:(s,k)=>DB.req(s,"readonly",o=>o.get(k)),
 put:(s,k,v)=>DB.req(s,"readwrite",o=>o.put(v,k)),
 del:(s,k)=>DB.req(s,"readwrite",o=>o.delete(k)),
 all:s=>DB.req(s,"readonly",o=>o.getAll()),
 clear:s=>DB.req(s,"readwrite",o=>o.clear())
};
let metaQ=Promise.resolve();
const metaDo=fn=>metaQ=metaQ.then(fn).catch(()=>{});
const metaGet=async(k,d)=>(await DB.get("meta",k))??d;
const markItem=(id,op)=>metaDo(async()=>{const o=await metaGet("outbox",{});o[id]=op;await DB.put("meta","outbox",o)});
const metaListAdd=(k,v)=>metaDo(async()=>{const a=await metaGet(k,[]);if(!a.includes(v))a.push(v);await DB.put("meta",k,a)});
const metaListRemove=(k,v)=>metaDo(async()=>{const a=await metaGet(k,[]);await DB.put("meta",k,a.filter(x=>x!==v))});

/* ================= state ================= */
let items=[],ready=false;
let view="home",q="",spFilter="",sort="date",logMode="list",statYear="all",statSp="",fcSp="",reviewYear=null,evoSpecies="",lexQ="",lexGroup="";
let editing=null,formPhotos=[],formGeo=null,fcData=null,fcLoading=false;
const isCatch=x=>!x.kind||x.kind==="catch";
const catches=()=>items.filter(isCatch);
const sessions=()=>items.filter(x=>x.kind==="session");
const spotDocs=()=>items.filter(x=>x.kind==="spot");
/* equipment: items of kind "gear" with cat = the catch field they fill */
const GEARCATS=[["bait","Köder","z. B. Gummifisch 12 cm, Motoroil"],["rod","Ruten","z. B. Hechtrute 2,70 m"],["rig","Montagen","z. B. Texas-Rig, Dropshot"],["hook","Haken & Vorfächer","z. B. Stahlvorfach 40 cm"]];
const OLDCATS=[["reel","Rollen (älter)",""],["line","Schnüre (älter)",""]];
const BAITSUBS=[["shad","Gummifisch / Shad"],["jerk","Jerkbait"],["twitch","Twitchbait"],["crank","Crankbait / Wobbler"],["swim","Swimbait"],["spinnerbait","Spinnerbait"],["chatter","Chatterbait"],["spinner","Spinner"],["spoon","Blinker / Löffel"],["top","Topwater"],["jig","Jig / Jighead"],["ds","Dropshot-Köder"],["creature","Creature / Krebs"],["dead","Dead Bait"],["natural","Naturköder"],["boilie","Boilie / Pellet / Mais"],["fly","Fliege"],["other","Sonstiges"]];
const guessSub=n=>{n=String(n||"").toLowerCase();const r=[[/gummi|shad|gufi|kopyto|easy shiner/,"shad"],[/jerk/,"jerk"],[/twitch/,"twitch"],[/wobbler|crank/,"crank"],[/swim/,"swim"],[/spinnerbait/,"spinnerbait"],[/chatter/,"chatter"],[/spinner|mepps/,"spinner"],[/blinker|löffel|spoon/,"spoon"],[/popper|topwater|stickbait|walk/,"top"],[/jig/,"jig"],[/dropshot|drop shot/,"ds"],[/krebs|creature|craw/,"creature"],[/köderfisch|dead ?bait|totes?/,"dead"],[/wurm|made|maden|tauwurm|mistwurm|teig|brot/,"natural"],[/boilie|pellet|mais/,"boilie"],[/fliege|nymphe|streamer/,"fly"]];const m=r.find(([re])=>re.test(n));return m?m[1]:undefined};
const subName=k=>(BAITSUBS.find(x=>x[0]===k)||[,""])[1];
const gearDocs=cat=>items.filter(x=>x.kind==="gear"&&(!cat||x.cat===cat)).sort((a,b)=>(a.name||"").localeCompare(b.name||"","de"));
const settings=()=>items.find(x=>x.id==="settings")||{id:"settings",kind:"settings"};
const rules=()=>settings().rulesRegion===RULES_REGION&&settings().rules||DEFAULT_RULES;
const FAVS=()=>Array.isArray(settings().favs)&&settings().favs.length?settings().favs:["Hecht","Zander","Barsch"];
const goalsList=()=>settings().goals||[];
async function saveDoc(c){
 c.updatedAt=new Date().toISOString();
 Object.keys(c).forEach(k=>(c[k]===undefined||(typeof c[k]==="number"&&isNaN(c[k])))&&delete c[k]);
 await DB.put("items",c.id,c);
 const i=items.findIndex(x=>x.id===c.id);if(i>=0)items[i]=c;else items.push(c);
 await markItem(c.id,"set");render();scheduleSync();
}
async function deleteDoc(c){
 await DB.del("items",c.id);items=items.filter(x=>x.id!==c.id);
 await markItem(c.id,"del");for(const p of photoRefs(c))await removePhoto(p.pid);
 render();scheduleSync();
}
async function saveSettings(patch){await saveDoc({...settings(),...patch,kind:"settings",id:"settings"})}

/* ================= photos ================= */
const photoRefs=c=>Array.isArray(c.photos)?c.photos.filter(p=>p&&typeof p.pid==="string"):[];
const urlCache=new Map();
async function pidUrl(pid){
 if(urlCache.has(pid))return urlCache.get(pid);
 let b=await DB.get("photos",pid);
 if(!b&&sb&&session&&navigator.onLine){try{const {data,error}=await sb.storage.from("photos").download(session.user.id+"/"+pid+".jpg");if(!error&&data){b=data;await DB.put("photos",pid,b)}}catch(e){}}
 if(!b)return"";const u=URL.createObjectURL(b);urlCache.set(pid,u);return u;
}
function hydrate(root){(root||document).querySelectorAll("img[data-pid]:not([src])").forEach(async im=>{const u=await pidUrl(im.dataset.pid);if(u)im.src=u})}
new MutationObserver(ms=>{for(const m of ms)m.addedNodes.forEach(n=>{if(n.nodeType===1)hydrate(n)})}).observe(document.body,{childList:true,subtree:true});
const pimg=(pid,alt="",extra="")=>`<img data-pid="${esc(pid)}" alt="${esc(alt)}" ${extra}>`;
async function shrink(file,max,qq){
 const url=URL.createObjectURL(file);
 try{const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url});
  const s=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));const cv=document.createElement("canvas");cv.width=Math.round(img.naturalWidth*s);cv.height=Math.round(img.naturalHeight*s);
  cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);return await new Promise(r=>cv.toBlob(r,"image/jpeg",qq))}
 finally{URL.revokeObjectURL(url)}
}
async function addPhoto(blob){const pid=uid("ph_");await DB.put("photos",pid,blob);await metaListAdd("photoUp",pid);return pid}
async function removePhoto(pid){await DB.del("photos",pid);const u=urlCache.get(pid);if(u)URL.revokeObjectURL(u);urlCache.delete(pid);await metaListRemove("photoUp",pid);await metaListAdd("photoDel",pid)}

/* ================= sync (Supabase) ================= */
let sb=null,session=null,syncing=false,syncTimer=null,lastSyncAt=null,syncErr="";
function cfg(){const c=window.FB_CONFIG||{};if(c.supabaseUrl&&c.supabaseKey)return{url:c.supabaseUrl,key:c.supabaseKey,fixed:true};try{const l=JSON.parse(lsGet("fb.cfg","null"));if(l&&l.url&&l.key)return{...l,fixed:false}}catch(e){}return null}
function setSync(s){const b=$("#syncbtn");if(b)b.dataset.s=s}
async function initSync(){
 const c=cfg();if(!c){setSync("off");return}
 try{
  if(!window.supabase)await loadScript(SUPA_JS);
  sb=window.supabase.createClient(c.url,c.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  const {data}=await sb.auth.getSession();session=data.session;setSync(session?"ok":"off");
  sb.auth.onAuthStateChange((ev,s)=>{session=s;setSync(s?"ok":"off");if(s&&(ev==="SIGNED_IN"||ev==="INITIAL_SESSION"))sync()});
  if(session)sync();
 }catch(e){sb=null;setSync("error");syncErr="Sync-Bibliothek konnte nicht geladen werden."}
}
function scheduleSync(){clearTimeout(syncTimer);syncTimer=setTimeout(sync,1500)}
async function sync(){
 if(!sb||!session||!navigator.onLine)return;
 if(syncing){scheduleSync();return}
 syncing=true;setSync("sync");
 try{
  const me=session.user.id,owner=await metaGet("owner",null);
  if(owner&&owner!==me){await DB.clear("items");await DB.clear("photos");await DB.clear("meta");items=[];urlCache.clear()}
  await DB.put("meta","owner",me);
  const bucket=sb.storage.from("photos");
  for(const pid of await metaGet("photoUp",[])){const b=await DB.get("photos",pid);if(b){const {error}=await bucket.upload(me+"/"+pid+".jpg",b,{upsert:true,contentType:"image/jpeg"});if(error)throw error}await metaListRemove("photoUp",pid)}
  const dels=await metaGet("photoDel",[]);if(dels.length){await bucket.remove(dels.map(p=>me+"/"+p+".jpg"));for(const p of dels)await metaListRemove("photoDel",p)}
  const ob={...await metaGet("outbox",{})},ids=Object.keys(ob);
  for(let i=0;i<ids.length;i+=200){
   const rows=[];for(const id of ids.slice(i,i+200)){if(ob[id]==="del")rows.push({id,data:{},deleted:true});else{const it=await DB.get("items",id);if(it)rows.push({id,data:it,deleted:false})}}
   if(rows.length){const {error}=await sb.from("items").upsert(rows,{onConflict:"user_id,id"});if(error)throw error}
  }
  await metaDo(async()=>{const cur=await metaGet("outbox",{});ids.forEach(id=>{if(cur[id]===ob[id])delete cur[id]});await DB.put("meta","outbox",cur)});
  const last=await metaGet("lastPull","1970-01-01T00:00:00Z"),pending=await metaGet("outbox",{});let max=last,from=0,changed=false;
  for(;;){
   const {data,error}=await sb.from("items").select("id,data,deleted,synced_at").gt("synced_at",last).order("synced_at").range(from,from+999);if(error)throw error;
   for(const r of data){
    if(r.synced_at>max)max=r.synced_at;if(pending[r.id])continue;
    if(r.deleted){if(await DB.get("items",r.id)){await DB.del("items",r.id);changed=true}}
    else{const loc=await DB.get("items",r.id);if(!loc||String(r.data.updatedAt||"")>=String(loc.updatedAt||"")){await DB.put("items",r.id,{...r.data,id:r.id});changed=true}}
   }
   if(data.length<1000)break;from+=1000;
  }
  await DB.put("meta","lastPull",max);
  if(changed){items=await DB.all("items");render()}
  lastSyncAt=new Date();syncErr="";setSync("ok");
 }catch(e){syncErr=(e&&e.message)||"Unbekannter Fehler";setSync("error")}
 finally{syncing=false;const a=$("#acctstate");if(a)a.innerHTML=acctState()}
}

/* ================= location & weather ================= */
function getPos(){return new Promise((res,rej)=>{if(!navigator.geolocation)return rej(new Error("Standort wird nicht unterstützt"));navigator.geolocation.getCurrentPosition(p=>res({lat:p.coords.latitude,lon:p.coords.longitude,acc:Math.round(p.coords.accuracy)}),e=>rej(new Error(e.code===1?"Standortzugriff wurde nicht erlaubt":"Standort nicht gefunden")),{enableHighAccuracy:true,timeout:15000,maximumAge:60000})})}
const dist=(a,b)=>{const R=6371e3,r=Math.PI/180,dl=(b.lat-a.lat)*r,dn=(b.lon-a.lon)*r,x=Math.sin(dl/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))};
function nearestSpot(p,max=500){let best=null,bd=1e12;spotDocs().forEach(s=>{if(s.lat==null)return;const d=dist(p,{lat:+s.lat,lon:+s.lon});if(d<bd){bd=d;best=s}});return bd<=max?best:null}
function spotLoc(name){const s=spotDocs().find(x=>x.name===name);return s&&s.lat!=null?{lat:+s.lat,lon:+s.lon}:null}
function homeLoc(){
 const s=spotDocs().filter(x=>x.lat!=null);const top=count(catches(),"spot").map(x=>x[0]);
 const best=top.map(t=>s.find(x=>x.name===t)).find(Boolean)||s[0];if(best)return{lat:+best.lat,lon:+best.lon,name:best.name};
 const c=sortedCatches().find(c=>c.lat!=null);if(c)return{lat:+c.lat,lon:+c.lon,name:c.spot||"letzter Fang"};
 try{const g=JSON.parse(lsGet("fb.lastpos","null"));if(g)return{...g,name:"deinem Standort"}}catch(e){}
 return{...DEF_LOC,name:"Mitte Deutschlands"};
}
const WMO=c=>c===0?"Sonnig":c<=2?"Leicht bewölkt":c===3?"Bedeckt":c===45||c===48?"Nebel":(c>=71&&c<=77)||c===85||c===86?"Schnee":c>=95?"Gewitter":(c>=51&&c<=67)||(c>=80&&c<=82)?"Regen":"Bedeckt";
const BFT=[.3,1.6,3.4,5.5,8,10.8,13.9,17.2,20.8,24.5,28.5,32.7];const bft=ms=>BFT.filter(t=>ms>=t).length;
const dir8=deg=>WINDDIR[Math.round((((deg%360)+360)%360)/45)%8];
async function fetchWeather(lat,lon,at){
 const d=at.slice(0,10),ago=(Date.now()-new Date(at))/864e5;
 if(ago<-14)throw new Error("Für dieses Datum gibt es noch keine Wetterdaten");
 const base=ago>60?"https://archive-api.open-meteo.com/v1/archive":"https://api.open-meteo.com/v1/forecast";
 const pv=new Date(d+"T12:00");pv.setDate(pv.getDate()-1);
 const url=`${base}?latitude=${(+lat).toFixed(4)}&longitude=${(+lon).toFixed(4)}&start_date=${localISO(pv).slice(0,10)}&end_date=${d}&hourly=temperature_2m,pressure_msl,wind_speed_10m,wind_direction_10m,weather_code&wind_speed_unit=ms&timezone=auto`;
 const r=await fetch(url);if(!r.ok)throw new Error("Wetterdienst nicht erreichbar");const j=await r.json();
 const H=j.hourly,i=H?H.time.indexOf(d+"T"+at.slice(11,13)+":00"):-1;if(i<0||H.pressure_msl[i]==null)throw new Error("Keine Wetterdaten für diese Uhrzeit");
 let wx=WMO(H.weather_code[i]);const ws=H.wind_speed_10m[i];if(bft(ws)>=6&&["Sonnig","Leicht bewölkt","Bedeckt"].includes(wx))wx="Windig";
 return{weather:wx,airTemp:Math.round(H.temperature_2m[i]*10)/10,pressure:Math.round(H.pressure_msl[i]),pressureTrend:Math.round((H.pressure_msl[i]-H.pressure_msl[Math.max(0,i-3)])*10)/10,wind:bft(ws),windDir:dir8(H.wind_direction_10m[i])};
}
/* Weather for a fishing session: aggregates the hourly values over the time window.
   Window: from–to if known (or from/to ± duration); otherwise daylight (sunrise–sunset). */
const hm=t=>{const m=String(t||"").match(/^(\d{1,2}):(\d{2})/);return m?+m[1]*60+ +m[2]:null};
const hmStr=min=>{min=((min%1440)+1440)%1440;return String(Math.floor(min/60)).padStart(2,"0")+":"+String(Math.round(min%60)).padStart(2,"0")};
function sessionWindow(from,to,hours){
 let a=hm(from),b=hm(to);const h=+hours>0?+hours*60:null;
 if(a!=null&&b==null&&h)b=a+h;else if(b!=null&&a==null&&h)a=b-h;
 if(a!=null&&b!=null){if(b<=a)b+=1440;return{a,b}}
 if(a!=null)return{a,b:a+60};if(b!=null)return{a:b-60,b};
 return null;
}
async function fetchSessionWeather(lat,lon,date,from,to,hours){
 const ago=(Date.now()-new Date(date+"T12:00"))/864e5;
 if(ago<-14)throw new Error("Für dieses Datum gibt es noch keine Wetterdaten");
 const base=ago>60?"https://archive-api.open-meteo.com/v1/archive":"https://api.open-meteo.com/v1/forecast";
 const dd=k=>{const x=new Date(date+"T12:00");x.setDate(x.getDate()+k);return localISO(x).slice(0,10)};
 const url=`${base}?latitude=${(+lat).toFixed(4)}&longitude=${(+lon).toFixed(4)}&start_date=${dd(-1)}&end_date=${ago<1.5?date:dd(1)}&hourly=temperature_2m,pressure_msl,wind_speed_10m,wind_direction_10m,weather_code,precipitation&daily=sunrise,sunset&wind_speed_unit=ms&timezone=auto`;
 const r=await fetch(url);if(!r.ok)throw new Error("Wetterdienst nicht erreichbar");const j=await r.json(),H=j.hourly;
 if(!H)throw new Error("Keine Wetterdaten für diesen Tag");
 const t0=H.time.indexOf(date+"T00:00");if(t0<0)throw new Error("Keine Wetterdaten für diesen Tag");
 let w=sessionWindow(from,to,hours),day=false;
 if(!w){const di=j.daily?.time?.indexOf(date)??-1,sr=di>=0?hm(String(j.daily.sunrise[di]).slice(11)):null,ss=di>=0?hm(String(j.daily.sunset[di]).slice(11)):null;w={a:sr??360,b:ss??1200};day=true}
 // hourly samples whose hour overlaps the window (an hour value stands for its full hour)
 const idx=[];for(let m=Math.floor(w.a/60)*60;m<w.b;m+=60){const i=t0+m/60;if(i>=0&&i<H.time.length&&H.pressure_msl[i]!=null)idx.push(i)}
 if(!idx.length)throw new Error("Keine Wetterdaten für diesen Zeitraum");
 const vals=k=>idx.map(i=>H[k][i]).filter(v=>v!=null),avg=a=>a.reduce((x,y)=>x+y,0)/a.length,r1=v=>Math.round(v*10)/10;
 const T=vals("temperature_2m"),P=vals("pressure_msl"),W=vals("wind_speed_10m"),rain=vals("precipitation").reduce((x,y)=>x+y,0);
 const cats={};idx.forEach(i=>{const c=WMO(H.weather_code[i]);cats[c]=(cats[c]||0)+1});
 let wx=Object.entries(cats).sort((a,b)=>b[1]-a[1])[0][0];
 if(cats.Gewitter)wx="Gewitter";else if((cats.Schnee||0)>=idx.length/3)wx="Schnee";else if((cats.Regen||0)>=idx.length/3)wx="Regen";
 const wAvg=avg(W);if(bft(wAvg)>=6&&["Sonnig","Leicht bewölkt","Bedeckt"].includes(wx))wx="Windig";
 let sx=0,sy=0;idx.forEach(i=>{const d=H.wind_direction_10m[i],v=H.wind_speed_10m[i];if(d!=null&&v!=null){sx+=v*Math.sin(d*Math.PI/180);sy+=v*Math.cos(d*Math.PI/180)}});
 const mid=idx[Math.floor(idx.length/2)],pAt=i=>H.pressure_msl[Math.max(0,i)];
 return{weather:wx,airTemp:r1(avg(T)),airMin:r1(Math.min(...T)),airMax:r1(Math.max(...T)),pressure:Math.round(avg(P)),
  pressureTrend:r1(pAt(mid)-pAt(mid-3)),pressureChange:r1(P[P.length-1]-pAt(idx[0]-1)),
  wind:bft(wAvg),windMax:bft(Math.max(...W)),windDir:(sx||sy)?dir8(Math.atan2(sx,sy)*180/Math.PI):"",rain:r1(rain),
  wxFrom:hmStr(w.a),wxTo:hmStr(w.b),wxDaylight:day};
}
function sessionWxText(w){
 if(!w||!w.weather)return"";
 const t=has(w.airMin)&&has(w.airMax)&&w.airMin!==w.airMax?`${nf.format(w.airMin)}–${nf.format(w.airMax)} °C`:has(w.airTemp)?nf.format(w.airTemp)+" °C":"";
 const pc=has(w.pressureChange)?`${w.pressure} hPa (${w.pressureChange>0?"+":""}${nf.format(w.pressureChange)} im Zeitraum)`:has(w.pressure)?w.pressure+" hPa":"";
 return [w.weather,t,pc,has(w.wind)?`Wind ${w.wind}${w.windMax>w.wind?"–"+w.windMax:""} Bft${w.windDir?" aus "+w.windDir:""}`:"",has(w.rain)&&w.rain>0?nf.format(w.rain)+" mm Regen":""].filter(Boolean).join(", ")+
  (w.wxFrom?` · ${w.wxDaylight?"tagsüber ":""}${w.wxFrom}–${w.wxTo} Uhr`:"");
}
async function getForecast(){
 const loc=homeLoc(),key="fb.fc";
 try{const c=JSON.parse(lsGet(key,"null"));if(c&&Date.now()-c.t<30*6e4&&Math.abs(c.loc.lat-loc.lat)<.01&&Math.abs(c.loc.lon-loc.lon)<.01)return c}catch(e){}
 try{
  const url=`https://api.open-meteo.com/v1/forecast?latitude=${loc.lat.toFixed(3)}&longitude=${loc.lon.toFixed(3)}&hourly=temperature_2m,pressure_msl,weather_code,wind_speed_10m,precipitation_probability&daily=sunrise,sunset,weather_code,temperature_2m_max,temperature_2m_min,wind_speed_10m_max,precipitation_probability_max&wind_speed_unit=ms&timezone=auto&past_days=1&forecast_days=7`;
  const r=await fetch(url);if(!r.ok)throw 0;const j=await r.json();if(!j.daily)throw 0;const c={t:Date.now(),loc,j};lsSet(key,JSON.stringify(c));return c;
 }catch(e){try{return JSON.parse(lsGet(key,"null"))}catch(x){return null}}
}

/* ================= derived ================= */
const sortedCatches=()=>catches().sort((a,b)=>String(b.at).localeCompare(String(a.at)));
const yearOf=s=>dt(s).getFullYear();
function bests(list=catches()){const m={};list.forEach(c=>{const k=c.species;if(!k)return;if(!m[k]||(+c.lengthCm||0)>(+m[k].lengthCm||0))m[k]=c});return m}
function count(list,key){const m={};list.forEach(c=>{const v=String(c[key]??"").trim();if(v)m[v]=(m[v]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])}
function uniq(key){return[...new Set(catches().map(c=>String(c[key]||"").trim()).filter(Boolean))]}
const spotNames=()=>[...new Set([...spotDocs().map(s=>s.name),...uniq("spot")])].filter(Boolean);
function fishingDays(list=catches(),ss=sessions()){
 const m={};const get=k=>m[k]||(m[k]={date:k,catches:[],sessions:[],spots:new Set(),weather:new Set(),baits:new Set(),hours:0});
 ss.forEach(s=>{const d=get(dayKey(s.date));d.sessions.push(s);if(s.spot)d.spots.add(s.spot);if(s.weather)d.weather.add(s.weather);String(s.baits||"").split(",").map(x=>x.trim()).filter(Boolean).forEach(b=>d.baits.add(b));d.hours+=+s.hours||0});
 list.forEach(c=>{const d=get(dayKey(c.at));d.catches.push(c);if(c.spot)d.spots.add(c.spot);if(c.weather)d.weather.add(c.weather);if(c.bait)d.baits.add(c.bait)});
 return Object.values(m).map(dayConds).sort((a,b)=>b.date.localeCompare(a.date));
}
/* Conditions of a fishing day, for success rates and the forecast. A logged session (also one without a catch)
   wins over values taken from the day's catches. */
const MOONN=["Neumond","Zun. Sichel","Erstes Viertel","Zun. Mond","Vollmond","Abn. Mond","Letztes Viertel","Abn. Sichel"];
const tempBin=t=>Math.max(-1,Math.min(5,Math.floor(t/5))),TEMPL=["unter 0 °C","0–5 °C","5–10 °C","10–15 °C","15–20 °C","20–25 °C","ab 25 °C"];
const windBin=w=>Math.min(4,Math.floor(w/2)),WINDL=["0–1 Bft","2–3 Bft","4–5 Bft","6–7 Bft","ab 8 Bft"];
function dayConds(d){
 const pick=k=>{const sv=d.sessions.map(s=>s[k]).filter(has).map(Number);if(sv.length)return avg(sv);const cv=d.catches.map(c=>c[k]).filter(has).map(Number);return cv.length?avg(cv):null};
 const dd=new Date(d.date+"T12:00"),t=pick("airTemp"),w=pick("wind"),tr=pick("pressureTrend");
 d.month=dd.getMonth();d.moon=moon(dd).idx;d.tB=t==null?null:tempBin(t);d.wB=w==null?null:windBin(w);d.trend=tr==null?"":trendLabel(tr);
 d.monthS=new Set([MON[d.month]]);d.moonS=new Set([MOONN[d.moon]]);d.tempS=new Set(d.tB==null?[]:[TEMPL[d.tB+1]]);d.windS=new Set(d.wB==null?[]:[WINDL[d.wB]]);d.trendS=new Set(d.trend?["Luftdruck "+d.trend]:[]);
 return d;
}
/* Catch rate per condition relative to the overall rate (catches per fishing day), shrunk towards 1 for few days. */
function rateFactors(days,keyFn,a=3){
 const R=days.reduce((x,d)=>x+d.catches.length,0)/(days.length||1),m={};if(!R)return{};
 days.forEach(d=>{const k=keyFn(d);if(k==null||k==="")return;const e=m[k]||(m[k]={c:0,n:0});e.c+=d.catches.length;e.n++});
 const out={};for(const k in m)out[k]=((m[k].c+a*R)/(m[k].n+a))/R;return out;
}
function quota(days,key){const m={};days.forEach(d=>d[key].forEach(v=>{m[v]=m[v]||[0,0];m[v][1]++;if(d.catches.length)m[v][0]++}));return Object.entries(m).sort((a,b)=>b[1][0]/b[1][1]-a[1][0]/a[1][1]||b[1][1]-a[1][1])}
const trendLabel=t=>t==null||t===""?"":t<=-1?"fallend":t>=1?"steigend":"stabil";
function ruleWarn(species,len,at){
 const r=rules()[species];if(!r)return[];const out=[];
 if(r.min&&len&&len<r.min)out.push(`Unter dem Mindestmaß von ${r.min} cm`);
 if(r.from&&r.to&&at){const md=String(at).slice(5,10);const inC=r.from<=r.to?md>=r.from&&md<=r.to:md>=r.from||md<=r.to;if(inC)out.push(r.from==="01-01"&&r.to==="12-31"?"Ganzjährig geschützt":`In der Schonzeit (${ddmm(r.from)}–${ddmm(r.to)})`)}
 return out;
}

/* ================= views ================= */
const VIEWS={home:"Start",log:"Fänge",stats:"Statistik",gear:"Equipment",forecast:"Prognose",goals:"Erfolge",days:"Angeltage",spots:"Karte",review:"Rückblick",lexicon:"Lexikon",rules:"Regeln"};
function setView(v){
 if(v==="more"){openMore();return}
 if(!VIEWS[v])v="home";
 closeSheet(true);view=v;markNav();
 try{history.replaceState(null,"","#"+v)}catch(e){}
 render();scrollTo({top:0});
}
function markNav(){document.querySelectorAll("[data-v]").forEach(b=>b.setAttribute("aria-current",b.dataset.v===view||(b.dataset.v==="more"&&!["home","log","stats"].includes(view))))}
let maps=[];
function render(){
 const app=$("#app");if(!app)return;
 maps.forEach(m=>m.remove());maps=[];
 if(!ready){app.innerHTML='<div class="loading">Fangbuch wird geladen …</div>';return}
 const empty=!catches().length&&!sessions().length;
 if(empty&&["log","stats","goals","days","review"].includes(view)){app.innerHTML=emptyView();return}
 const fn={home:homeView,log:logView,stats:statsView,forecast:forecastView,goals:goalsView,days:daysView,spots:spotsView,gear:gearView,review:reviewView,lexicon:lexView,rules:rulesView}[view];
 app.innerHTML=fn()+footer();
 drawAll();
}
function footer(){
 const where=session?"Synchronisiert mit deinem Konto.":cfg()?"Melde dich an, um zwischen Geräten zu synchronisieren.":"Auf diesem Gerät gespeichert.";
 const demo=items.some(c=>c.demo)?'<button class="btn sm" data-act="cleardemo">Beispieldaten entfernen</button>':"";
 return `<div class="wrap foot"><span>${where}</span><button class="btn sm" data-act="account">Konto & Sync</button><button class="btn sm" data-act="export">Export (CSV)</button><button class="btn sm" data-act="backup">Backup (ohne Fotos)</button><button class="btn sm" data-act="backupfull">Backup mit Fotos</button><button class="btn sm" data-act="import">Backup laden</button>${demo}</div>`;
}
function slimBand(title,sub,side=""){return `<section class="band slim"><div class="wrap"><div><h1>${title}</h1><p class="sub">${sub}</p></div>${side?`<div class="side">${side}</div>`:""}</div></section>`}
function emptyView(){
 return `<section class="wrap empty"><div><h2>Dein Fangbuch ist noch leer.</h2><p>Trag deinen ersten Fang mit Art, Länge, Gewicht, Fotos, Standort und Wetter ein. Ab dem ersten Eintrag siehst du hier Saison, Rekorde, Beißzeiten und deine Prognose.</p><div class="btns"><button class="btn pri" data-add>Ersten Fang eintragen</button><button class="btn" data-act="demo">Mit Beispieldaten ausprobieren</button><button class="btn" data-act="account">Anmelden & synchronisieren</button></div></div>
 <svg viewBox="0 0 400 260" aria-hidden="true"><defs><linearGradient id="wg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#145247"/><stop offset="1" stop-color="#0e3a34"/></linearGradient></defs><rect x="0" y="110" width="400" height="150" rx="18" fill="url(#wg)"/><path d="M0 118q25-10 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0" stroke="#9cc8a8" stroke-width="3" fill="none"/><path d="M200 10v86" stroke="currentColor" stroke-width="1.5" opacity=".5"/><circle cx="200" cy="112" r="20" fill="#fff"/><path d="M180 112a20 20 0 0 1 40 0z" fill="#ff5a1f"/><rect x="198" y="80" width="4" height="14" rx="2" fill="#ff5a1f"/><path d="M200 132v58" stroke="#9cc8a8" stroke-width="1.2" stroke-dasharray="3 4"/><path d="M200 190v14a8 8 0 0 1-16 0" stroke="#e8f0ec" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M250 200c14-16 40-18 58-4l14-10-4 14 4 14-14-10c-18 14-44 12-58-4z" fill="#9cc8a8"/><path d="M60 170c9-10 26-12 38-3l9-6-3 9 3 9-9-6c-12 9-29 7-38-3z" fill="#9cc8a8" opacity=".5"/><path d="M20 260c10-40 6-70 14-100M34 260c4-30 14-50 12-80M360 260c-6-30-2-60-10-90M374 260c0-30 8-50 6-70" stroke="#9cc8a8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg></section>`;
}

/* ---------- home ---------- */
function bestWindow(v){const best=v.reduce((a,x,i)=>x>v[a]?i:a,0),nb=best+1<24&&(best===0||v[best+1]>=v[best-1])?best+1:best-1;return[Math.min(best,nb),Math.max(best,nb)+1]}
function greet(){const h=new Date().getHours();return h<5?"Gute Nacht":h<11?"Guten Morgen":h<17?"Petri Heil":h<22?"Guten Abend":"Gute Nacht"}
const inClosed=(r,md)=>r.from&&r.to&&(r.from<=r.to?md>=r.from&&md<=r.to:md>=r.from||md<=r.to);
function heroBand(sub,actions){
 return `<section class="hero"><div class="wrap"><div class="htxt"><h1>${greet()}!</h1><p class="sub">${sub}</p><div class="hbtns">${actions}</div></div><div class="pikewrap">${pikeSvg({cls:"pike"})}</div></div><svg class="waves" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22q50-14 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0V40H0Z" fill="var(--bg)"/></svg></section>`;
}
let gearSub="",gearPh=null;
function lureSvg(sub){
 const k=sub||"other",c="#ff5a1f",d="#7a2a0a",hook=`<path d="M0 0" />`;
 const treble=(x,y)=>`<path d="M${x} ${y}v14M${x} ${y+14}c-6 0-8-6-8-9M${x} ${y+14}c6 0 8-6 8-9" stroke="#c9ccc8" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3" fill="none" stroke="#c9ccc8" stroke-width="2"/>`;
 const body={
  shad:`<path d="M20 50C30 32 80 30 120 40L140 46L172 30L166 50L172 70L140 54L120 60C80 70 30 68 20 50Z" fill="${c}"/><circle cx="36" cy="46" r="4" fill="#111"/>`,
  jerk:`<path d="M18 50C30 36 110 36 160 48C110 62 30 64 18 50Z" fill="${c}"/><circle cx="34" cy="47" r="4" fill="#111"/>${treble(70,58)}${treble(130,56)}`,
  twitch:`<path d="M30 48C40 36 110 36 160 48C110 60 40 62 30 48Z" fill="${c}"/><path d="M30 50L8 58L28 44Z" fill="#dde2e0" opacity=".8"/><circle cx="44" cy="46" r="4" fill="#111"/>${treble(80,56)}${treble(132,54)}`,
  crank:`<path d="M34 50C40 26 120 28 150 48C120 70 40 72 34 50Z" fill="${c}"/><path d="M36 54L8 68L32 44Z" fill="#dde2e0" opacity=".8"/><circle cx="50" cy="44" r="4.5" fill="#111"/>${treble(80,64)}${treble(130,58)}`,
  swim:`<path d="M16 50C30 30 70 28 92 42L104 36L116 50L104 64L92 58C70 72 30 70 16 50Z" fill="${c}"/><path d="M116 50L132 34L128 50L132 66Z" fill="${c}"/><path d="M60 34v32M92 42v16" stroke="${d}" stroke-width="2"/><circle cx="32" cy="46" r="4" fill="#111"/>`,
  spinnerbait:`<path d="M20 60L80 26L150 30" stroke="#c9ccc8" stroke-width="3" fill="none"/><ellipse cx="150" cy="30" rx="16" ry="8" fill="#e8d070"/><circle cx="20" cy="60" r="10" fill="${c}"/><path d="M26 60C50 56 70 70 100 74" stroke="${c}" stroke-width="10" stroke-linecap="round"/>`,
  chatter:`<path d="M22 46L40 38L44 58Z" fill="#c9ccc8"/><circle cx="50" cy="50" r="10" fill="${c}"/><path d="M56 50C90 46 120 56 160 62" stroke="${c}" stroke-width="10" stroke-linecap="round"/>`,
  spinner:`<path d="M12 50H170" stroke="#c9ccc8" stroke-width="2.5"/><ellipse cx="56" cy="40" rx="24" ry="12" fill="#e8d070" transform="rotate(-18 56 40)"/><path d="M80 44h50a6 6 0 0 1 0 12h-50z" fill="${c}"/>${treble(150,50)}`,
  spoon:`<path d="M20 50C30 30 120 28 150 46C120 70 30 70 20 50Z" fill="#e0d070"/><path d="M40 46C70 38 110 40 140 48" stroke="#fff" stroke-width="5" opacity=".6"/>${treble(158,48)}`,
  top:`<path d="M20 52C24 38 120 34 150 48C120 64 24 66 20 52Z" fill="${c}"/><path d="M20 52h0C14 42 18 36 26 40Z" fill="#dde2e0"/><path d="M10 74q20-8 40 0t40 0t40 0t40 0" stroke="#9cc8a8" stroke-width="3" fill="none"/>${treble(80,58)}`,
  jig:`<circle cx="40" cy="44" r="16" fill="#c9ccc8"/><path d="M52 46C90 40 130 48 170 44M52 50C90 52 130 58 168 62" stroke="${c}" stroke-width="10" stroke-linecap="round"/><path d="M40 44C40 74 70 78 74 60" stroke="#9aa09c" stroke-width="3" fill="none"/>`,
  ds:`<path d="M20 50C60 40 120 44 170 50C120 56 60 60 20 50Z" fill="${c}"/><path d="M50 20v60M50 80c0 8 8 8 8 0" stroke="#c9ccc8" stroke-width="2.5" fill="none"/><ellipse cx="50" cy="88" rx="6" ry="8" fill="#9aa09c"/>`,
  creature:`<path d="M30 50C40 36 90 36 120 46C90 60 40 64 30 50Z" fill="${c}"/><path d="M118 44L160 28M118 52L162 70M80 40L100 22M80 58L100 76" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`,
  natural:`<path d="M20 60C40 30 60 80 80 50S120 30 140 52S170 70 176 46" stroke="#c46a6a" stroke-width="12" fill="none" stroke-linecap="round"/>`,
  boilie:`<circle cx="70" cy="50" r="26" fill="#d8b070"/><circle cx="120" cy="52" r="20" fill="#e0c060"/><circle cx="62" cy="42" r="6" fill="#fff" opacity=".35"/>`,
  fly:`<path d="M40 50L130 50" stroke="#2a2a2a" stroke-width="8"/><path d="M50 46C80 20 130 22 160 34C130 40 90 44 54 50Z" fill="#9a7a4a"/><path d="M40 50C40 80 70 80 70 64" stroke="#c9ccc8" stroke-width="3" fill="none"/>`,
  other:`<path d="M20 50C30 32 110 32 150 46C110 64 30 68 20 50Z" fill="${c}"/><circle cx="36" cy="46" r="4" fill="#111"/>${treble(110,58)}`
 }[k];
 if(k==="dead")return fishArt("Rotauge");
 return `<svg viewBox="0 0 180 100" aria-hidden="true">${body||""}</svg>`;
}
const gearThumb=x=>{const ph=photoRefs(x)[0];if(ph)return pimg(ph.pid,"",'loading="lazy"');if(x.cat!=="bait")return"";const nk=x.art||natBaitKey(x.name);return nk?natBaitSvg(nk):lureSvg(x.sub)};
function gearStats(x){const cs=catches().filter(c=>String(c[x.cat]||"").trim()===x.name);const b=[...cs].sort((a,b)=>(+b.lengthCm||0)-(+a.lengthCm||0))[0];return cs.length?pl(cs.length,"Fang","Fänge")+(b&&b.lengthCm?` · bester ${esc(b.species)} ${fmtL(b.lengthCm)}`:""):"noch kein Fang"}
function gearView(){
 const total=gearDocs().filter(x=>GEARCATS.some(c=>c[0]===x.cat)).length;
 const sec=([cat,label,ph])=>{const g=gearDocs(cat);if(!g.length&&!ph)return"";
  const rows=g.map(x=>{const sub=cat==="rod"?[x.reel,x.line].filter(Boolean).map(esc).join(" · "):esc(x.notes||"");
   return `<button class="row2 gr" data-gear="${esc(x.id)}"><span><b>${esc(x.name)}</b>${sub?`<small>${sub}</small>`:""}</span><small>${gearStats(x)}</small></button>`}).join("");
  return `<div class="panel"><div class="ph2"><h2>${label}</h2>${ph?`<button class="btn sm" data-gearnew="${cat}">+ Neu</button>`:""}</div>${rows?`<div class="rows2">${rows}</div>`:`<p class="hint">Noch nichts angelegt. ${ph}</p>`}</div>`};
 const baits=gearDocs("bait"),subs=BAITSUBS.filter(([k])=>baits.some(b=>(b.sub||"other")===k));
 if(gearSub&&!subs.some(x=>x[0]===gearSub))gearSub="";
 const shown=baits.filter(b=>!gearSub||(b.sub||"other")===gearSub);
 const baitPanel=`<div class="panel w"><div class="ph2"><h2>Köder</h2><button class="btn sm" data-gearnew="bait">+ Neu</button></div>
  ${subs.length>1?`<div class="chips" style="margin-bottom:12px"><button class="chip" aria-pressed="${!gearSub}" data-gsub="">Alle (${baits.length})</button>${subs.map(([k,l])=>`<button class="chip" aria-pressed="${gearSub===k}" data-gsub="${k}">${l} (${baits.filter(b=>(b.sub||"other")===k).length})</button>`).join("")}</div>`:""}
  ${shown.length?`<div class="baits">${shown.map(x=>`<button class="bait" data-gear="${esc(x.id)}"><span class="bpic">${gearThumb(x)}</span><span class="btx"><b>${esc(x.name)}</b><small>${esc(subName(x.sub)||"Ohne Kategorie")}</small><small>${gearStats(x)}</small></span></button>`).join("")}</div>`:'<p class="hint">Noch keine Köder angelegt. Mit Foto erkennst du sie später auf einen Blick.</p>'}</div>`;
 const missing=GEARCATS.reduce((n,[cat])=>n+uniq(cat).filter(v=>!gearDocs(cat).some(x=>x.name===v)).length,0);
 return slimBand("Equipment",total?pl(total,"Teil","Teile")+" in deiner Ausrüstung":"Köder, Ruten, Montagen und Vorfächer",missing?`<button class="bandbtn" data-act="gearimport">${missing} aus deinen Fängen übernehmen</button>`:"")+`<div class="wrap"><p class="note">Was du hier anlegst, wählst du beim Eintragen eines Fangs mit einem Tipp aus. Eine Rute speicherst du zusammen mit Rolle und Schnur, so wie du sie fischst.</p><div class="sgrid gearg">${baitPanel}${GEARCATS.slice(1).map(sec).join("")}${OLDCATS.map(sec).join("")}</div></div>`;
}
function openGear(id,cat){
 const d=items.find(x=>x.id===id);const e=d?{...d}:{id:uid("g_"),kind:"gear",cat:cat||"bait",name:""};editing=e;
 const ph=photoRefs(e)[0];gearPh=ph?{pid:ph.pid}:null;
 const cats=OLDCATS.some(c=>c[0]===e.cat)?[...GEARCATS,...OLDCATS.filter(c=>c[0]===e.cat)]:GEARCATS;
 openSheet(d?"Equipment bearbeiten":"Equipment hinzufügen",`<form id="gearf" class="fgrid" novalidate>
 <div class="f w"><label for="q-cat">Kategorie</label><select id="q-cat">${cats.map(([k,l])=>`<option value="${k}"${e.cat===k?" selected":""}>${l}</option>`).join("")}</select></div>
 ${fld("q-name","Bezeichnung",e.name,{w:1,ph:(GEARCATS.find(x=>x[0]===e.cat)||GEARCATS[0])[2]})}
 <div class="f w" data-only="bait"><label for="q-sub">Köderart</label><select id="q-sub"><option value="">–</option>${BAITSUBS.map(([k,l])=>`<option value="${k}"${e.sub===k?" selected":""}>${l}</option>`).join("")}</select></div>
 <div class="f w" id="natpick" hidden><span class="lb">Naturköder wählen <small>(Bild wird übernommen)</small></span><div class="natgrid">${NATBAITS.map(([k,l])=>`<button type="button" class="nat" data-nat="${k}" aria-pressed="${(e.art||natBaitKey(e.name))===k}">${natBaitSvg(k)}<span>${l}</span></button>`).join("")}</div></div>
 <div class="f w" data-only="bait"><span class="lb">Eigenes Foto <small>(optional)</small></span><div class="thumbs" id="qthumb"></div></div>
 <div class="w" data-only="rod"><div class="fgrid">${fld("q-reel","Rolle",e.reel,{ph:"z. B. Stationärrolle 3000"})}${fld("q-line","Schnur",e.line,{ph:"z. B. Geflecht 0,12 mm"})}</div></div>
 <div class="f w"><label for="q-no">Details</label><textarea id="q-no" placeholder="Farbe, Gewicht, Länge, Hersteller …">${esc(e.notes)}</textarea></div>
 ${d?'<p class="note w" style="margin:0">Wenn du den Namen änderst, werden deine bisherigen Fänge mit diesem Teil automatisch angepasst.</p>':""}
 <p class="err f w" id="qerr" hidden></p><div id="cfm" class="w"></div></form>`,
 `${d?`<button class="btn dng" data-del="${esc(e.id)}">Löschen</button>`:`<button class="btn" data-close>Abbrechen</button>`}<button class="btn pri" form="gearf" type="submit">Speichern</button>`);
 gearCatUi();drawGearThumb();
}
function gearCatUi(){const c=$("#q-cat")?.value;document.querySelectorAll("#gearf [data-only]").forEach(el=>el.hidden=el.dataset.only!==c);const np=$("#natpick");if(np)np.hidden=!(c==="bait"&&$("#q-sub")?.value==="natural");const n=$("#q-name");if(n)n.placeholder=(GEARCATS.find(x=>x[0]===c)||GEARCATS[0])[2]}
function drawGearThumb(){const t=$("#qthumb");if(!t)return;t.innerHTML=gearPh?`<div>${gearPh.url?`<img src="${esc(gearPh.url)}" alt="">`:pimg(gearPh.pid)}<button type="button" data-act="gearphrm" aria-label="Foto entfernen">${ic.x}</button></div>`:`<label class="addph">${ic.cam}<span>Foto</span><input id="q-ph" type="file" accept="image/*"></label>`}
async function submitGear(ev){
 ev.preventDefault();const name=$("#q-name").value.trim(),cat=$("#q-cat").value,err=$("#qerr");
 if(!name){err.textContent="Bitte gib eine Bezeichnung an.";err.hidden=false;return}
 if(gearDocs(cat).some(x=>x.name===name&&x.id!==editing.id)){err.textContent="Das gibt es in dieser Kategorie schon.";err.hidden=false;return}
 const old=items.find(x=>x.id===editing.id),g={...editing,cat,name,notes:$("#q-no").value.trim()};
 if(cat==="bait"){g.sub=$("#q-sub").value||undefined;g.art=g.sub==="natural"||g.sub==="boilie"?(editing.art||natBaitKey(name)||undefined):undefined;
  const oldPh=photoRefs(editing)[0];let refs=[];
  if(gearPh?.file){const b=await shrink(gearPh.file,1000,.84);refs=[{pid:await addPhoto(b)}];URL.revokeObjectURL(gearPh.url)}else if(gearPh?.pid)refs=[{pid:gearPh.pid}];
  if(oldPh&&!refs.some(r=>r.pid===oldPh.pid))await removePhoto(oldPh.pid);
  g.photos=refs}
 if(cat==="rod"){g.reel=$("#q-reel").value.trim()||undefined;g.line=$("#q-line").value.trim()||undefined}
 await saveDoc(g);
 if(old&&old.name!==name&&old.cat===cat)for(const c of catches().filter(c=>c[cat]===old.name))await saveDoc({...c,[cat]:name});
 gearPh=null;closeSheet();toast("Gespeichert");
}
async function gearImport(){
 let n=0;for(const [cat] of GEARCATS)for(const v of uniq(cat))if(!gearDocs(cat).some(x=>x.name===v)){const demo=catches().filter(c=>c[cat]===v).every(c=>c.demo);await saveDoc({id:uid("g_"),kind:"gear",cat,name:v,...(cat==="bait"&&guessSub(v)?{sub:guessSub(v)}:{}),...(demo?{demo:true}:{})});n++}
 toast(n?pl(n,"Teil","Teile")+" übernommen":"Schon alles übernommen");
}
function gearChips(cat,id){const g=gearDocs(cat);if(!g.length)return"";
 const list=cat==="bait"?[...g].sort((a,b)=>BAITSUBS.findIndex(x=>x[0]===(a.sub||"other"))-BAITSUBS.findIndex(x=>x[0]===(b.sub||"other"))||a.name.localeCompare(b.name,"de")):g;
 return `<div class="qs gq${cat==="bait"?" gqb":""}" data-for="${id}">${list.map(x=>`<button type="button" data-gq="${id}|${esc(x.name)}">${cat==="bait"?`<span class="gt">${gearThumb(x)}</span>`:""}<span>${esc(x.name)}${cat==="bait"&&x.sub?`<small>${esc(subName(x.sub))}</small>`:cat==="rod"&&(x.reel||x.line)?`<small>${[x.reel,x.line].filter(Boolean).map(esc).join(" · ")}</small>`:""}</span></button>`).join("")}</div>`}
function markGq(id){const el=$("#"+id),box=document.querySelector(`.gq[data-for="${id}"]`);if(!el||!box)return;box.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.gq.slice(id.length+1)===el.value.trim()))}
function favPanel(){
 const b=bests();
 const card=sp=>{const c=b[sp]&&b[sp].lengthCm?b[sp]:catches().filter(x=>x.species===sp).sort((x,y)=>(+y.weightG||0)-(+x.weightG||0))[0];const n=catches().filter(x=>x.species===sp).length;
  return `<button class="fav"${c?` data-open="${esc(c.id)}"`:" data-add"}><span class="fpic">${fishSvg(sp)}</span><span class="ftx"><small>${esc(sp)}</small>${c?`<b>${c.lengthCm?fmtL(c.lengthCm):c.weightG?nf.format(c.weightG/1000)+" kg":"PB"}</b><span>${[c.lengthCm&&c.weightG?nf.format(c.weightG/1000)+" kg":"",fmtD(c.at),c.spot?esc(c.spot):""].filter(Boolean).join(" · ")}</span><span>${pl(n,"Fang","Fänge")} insgesamt</span>`:`<b>–</b><span>Noch kein ${esc(sp)} im Fangbuch</span>`}</span></button>`};
 return `<div class="panel w"><div class="ph2"><h2>Meine Zielfische</h2><button class="btn sm" data-v="stats">Statistik</button></div><div class="favs">${FAVS().map(card).join("")}</div></div>`;
}
function homeView(){
 const yr=new Date().getFullYear(),cs=catches(),ty=cs.filter(c=>yearOf(c.at)===yr);
 const acts=`<button class="btn pri" data-add>Fang eintragen</button><button class="bandbtn" data-act="session">Angeltag ohne Fang</button>`;
 if(!cs.length&&!sessions().length)return heroBand("Willkommen in deinem Fangbuch. Trag deinen ersten Fang ein oder schau dir die App mit Beispieldaten an.",acts+`<button class="bandbtn" data-act="demo">Beispieldaten</button>`)+`<div class="wrap sgrid">${todayPanel()}<div class="panel"><h2>So geht's los</h2><p class="hint">Fischart wählen, Länge eintragen, fertig. Standort, Wetter und Mondphase übernimmt die App automatisch, Fotos sind optional.</p><p class="hint">Unter „Mehr“ findest du Karte, Angeltage, Lexikon und die Schonzeiten.</p></div></div>`;
 if(!fcData&&!fcLoading&&navigator.onLine){fcLoading=true;getForecast().then(c=>{fcData=c;fcLoading=false;if(view==="home"||view==="forecast")render()})}
 const days=fishingDays().filter(d=>d.date.startsWith(String(yr))),blank=days.filter(d=>!d.catches.length).length,lens=ty.map(c=>+c.lengthCm).filter(Boolean);
 const best=[...ty].filter(c=>c.lengthCm).sort((a,b)=>b.lengthCm-a.lengthCm)[0];
 const sub=`Saison ${yr}: ${pl(ty.length,"Fang","Fänge")} an ${pl(days.length,"Angeltag","Angeltagen")}${best?`. Größter: ${esc(best.species)} mit ${fmtL(best.lengthCm)}`:""}.`;
 const last=sortedCatches().slice(0,4).map(c=>{const ph=photoRefs(c)[0];return `<button class="mini" data-open="${esc(c.id)}"><span class="mth">${ph?pimg(ph.pid,"",'loading="lazy"'):fishSvg(c.species)}</span><span><b>${esc(c.species)}</b><small>${fmtD(c.at)}${c.spot?" · "+esc(c.spot):""}</small></span><em>${c.lengthCm?fmtL(c.lengthCm):""}</em></button>`}).join("");
 const pbs=Object.values(bests()).filter(c=>c.lengthCm).sort((a,b)=>b.lengthCm-a.lengthCm).slice(0,5);
 const gl=goalsList().filter(g=>(+g.year||yr)===yr).slice(0,3);
 const nextB=badges().filter(b=>!b[2]&&b[5])[0];
 const md=nowLocal().slice(5,10),r=rules();
 const closed=Object.entries(r).filter(([,x])=>inClosed(x,md)&&!(x.from==="01-01"&&x.to==="12-31")).map(([k,x])=>`<div class="row2"><span><b>${esc(k)}</b></span><small>bis ${ddmm(x.to)}</small></div>`);
 const soon=Object.entries(r).filter(([,x])=>{if(!x.from||inClosed(x,md))return false;const f=new Date(yr+"-"+x.from+"T12:00");if(f<new Date())f.setFullYear(yr+1);return (f-new Date())/864e5<=30}).map(([k,x])=>`<div class="row2"><span>${esc(k)}</span><small>ab ${ddmm(x.from)}</small></div>`);
 return heroBand(sub,acts)+`<div class="wrap"><div class="sgrid">
 <div class="panel w"><div class="big"><div><b>${ty.length}</b><span>Fänge ${yr}</span></div><div><b>${new Set(ty.map(c=>c.species)).size}</b><span>Arten ${yr}</span></div><div><b>${days.length}</b><span>Angeltage</span></div><div><b>${days.length?Math.round((days.length-blank)/days.length*100):0} %</b><span>Tage mit Fang</span></div><div><b>${lens.length?Math.round(lens.reduce((a,b)=>a+b,0)/lens.length)+" cm":"–"}</b><span>Ø Länge</span></div></div></div>
 ${favPanel()}
 ${todayPanel()}
 <div class="panel"><div class="ph2"><h2>Letzte Fänge</h2><button class="btn sm" data-v="log">Alle Fänge</button></div><div class="minis">${last||'<p class="hint">Noch keine Fänge.</p>'}</div></div>
 <div class="panel t"><div class="ph2"><h2>Rekorde</h2><button class="btn sm" data-v="goals">Erfolge</button></div><div class="rows2">${pbs.map(c=>`<button class="row2" data-open="${esc(c.id)}"><span><b>${esc(c.species)}</b></span><small>${fmtL(c.lengthCm)}</small></button>`).join("")||'<p class="hint">Trag Längen ein, dann siehst du hier deine Bestwerte.</p>'}</div></div>
 <div class="panel t"><div class="ph2"><h2>Saisonziele</h2><button class="btn sm" data-act="goal">Ziel</button></div>${gl.length?gl.map(g=>{const p=goalProgress(g),pc=Math.min(100,p/(+g.target||1)*100);return `<div class="goal" style="padding:8px 0"><div class="gt"><span>${goalLabel(g)}</span><span class="gv" style="font-size:18px">${Math.round(pc)} %</span></div><div class="prog"><i class="${pc>=100?"done":""}" style="width:${pc}%"></i></div></div>`}).join(""):'<p class="hint">Noch keine Ziele für diese Saison.</p>'}${nextB?`<p class="hint" style="margin:12px 0 0">Nächstes Abzeichen: <b style="color:var(--ink)">${nextB[0]}</b> (${nextB[5]})</p>`:""}</div>
 <div class="panel t"><div class="ph2"><h2>Schonzeiten</h2><button class="btn sm" data-v="rules">Regeln</button></div>${closed.length?`<p class="hint" style="margin-bottom:6px">Gerade geschont:</p><div class="rows2">${closed.join("")}</div>`:'<p class="hint">Aktuell keine Schonzeit in deinen Regeln.</p>'}${soon.length?`<p class="hint" style="margin:12px 0 6px">Beginnt in den nächsten 30 Tagen:</p><div class="rows2">${soon.join("")}</div>`:""}</div>
 </div></div>`;
}
function todayPanel(){
 const fm=forecastModel(),fd=fcDays(),t0=fd&&fd[0]&&fd[0].date===nowLocal().slice(0,10)?fd[0]:null;
 const {st,v}=fm.curve(new Date(),t0&&t0.rise?{rise:t0.rise,set:t0.set}:null),[a,b]=bestWindow(v),r=fm.dayScore(new Date(),t0?.wx,t0?.trend,t0?(t0.tmax+t0.tmin)/2:null,t0?.wind).r,mo=moon(new Date());
 const next=[1,2,3].map(i=>{const d=new Date();d.setDate(d.getDate()+i);const f=fd?.find(x=>x.date===localISO(d).slice(0,10));const sc=fm.dayScore(d,f?.wx,f?.trend,f?(f.tmax+f.tmin)/2:null,f?.wind);return `<div><span class="tl">${d.toLocaleDateString("de-DE",{weekday:"short"})}</span><div class="hooks dark">${[1,2,3,4,5].map(k=>`<i class="${k<=sc.r?"on":""}"></i>`).join("")}</div></div>`}).join("");
 return `<div class="panel"><div class="ph2"><h2>Heute am Wasser</h2><button class="btn sm" data-v="forecast">Prognose</button></div>
 <div class="today"><div><span class="tl">Beste Zeit</span><b>${a}–${b} Uhr</b></div><div><span class="tl">Chance</span><div class="hooks dark" aria-label="${r} von 5">${[1,2,3,4,5].map(k=>`<i class="${k<=r?"on":""}"></i>`).join("")}</div></div><div><span class="tl">Sonne</span><b>${fmtHM(st?.rise)}–${fmtHM(st?.set)}</b></div><div><span class="tl">Mond</span><b>${mo.em} ${mo.name}</b></div>${t0?`<div><span class="tl">Wetter</span><b>${esc(t0.wx)}, ${Math.round(t0.tmin)}–${Math.round(t0.tmax)} °C</b></div><div><span class="tl">Luftdruck</span><b>${t0.pr?Math.round(t0.pr)+" hPa, "+t0.trend:"–"}</b></div>`:""}</div><p class="hint" style="margin:12px 0 6px">Chance die nächsten Tage</p><div class="today nextd">${next}</div></div>`;
}
/* ---------- log ---------- */
function seasonBand(){
 const yr=new Date().getFullYear(),cs=catches(),ty=cs.filter(c=>yearOf(c.at)===yr);
 const best=[...cs].sort((a,b)=>(+b.lengthCm||0)-(+a.lengthCm||0))[0];
 const days=fishingDays().filter(d=>d.date.startsWith(String(yr)));
 const sub=best&&best.lengthCm?`Größter Fang: ${esc(best.species)} mit ${fmtL(best.lengthCm)}, ${fmtD(best.at)}`:"Alle Fänge auf einen Blick";
 return `<section class="band"><div class="wrap"><div><h1>Saison ${yr}</h1><p class="sub">${sub}</p>
 <div class="kpis"><div class="kpi"><b>${ty.length}</b><span>Fänge ${yr}</span></div><div class="kpi"><b>${new Set(ty.map(c=>c.species)).size}</b><span>Arten ${yr}</span></div><div class="kpi"><b>${days.length}</b><span>Angeltage ${yr}</span></div></div></div>
 <div class="season" id="season" aria-label="Fänge pro Monat, letzte 12 Monate"></div></div></section>`;
}
function last12(){const now=new Date(),out=[];for(let i=11;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);out.push({y:d.getFullYear(),m:d.getMonth(),n:0})}catches().forEach(c=>{const d=dt(c.at);const b=out.find(o=>o.y===d.getFullYear()&&o.m===d.getMonth());if(b)b.n++});return out}
function drawSeason(s){
 const Wd=s.clientWidth,H=s.clientHeight;if(!Wd)return;
 const d=last12(),max=Math.max(1,...d.map(o=>o.n)),top=34,bot=24,step=Wd/12,y=n=>H-bot-(H-bot-top)*n/max;
 let line=`M0 ${y(d[0].n)}`;d.forEach((o,i)=>{const x=step*i+step/2,px=i?step*(i-1)+step/2:0,py=i?y(d[i-1].n):y(o.n);line+=` C${px+step/2} ${py} ${x-step/2} ${y(o.n)} ${x} ${y(o.n)}`});line+=` L${Wd} ${y(d[11].n)}`;
 const peak=d.reduce((a,o,i)=>o.n>d[a].n?i:a,0);
 const lbl=d.map((o,i)=>(Wd<520&&i%2)?"":`<text x="${Math.max(16,Math.min(Wd-16,step*i+step/2))}" y="${H-7}" text-anchor="middle" font-size="12" fill="rgb(241 247 244/.65)">${MON[o.m]}</text>`).join("");
 const nums=d.map((o,i)=>o.n?`<text x="${step*i+step/2}" y="${y(o.n)-8}" text-anchor="middle" font-size="13" font-weight="700" fill="${i===peak?"#ff8a5c":"#f1f7f4"}">${o.n}</text>`:"").join("");
 s.innerHTML=`<svg viewBox="0 0 ${Wd} ${H}"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc8a8" stop-opacity=".55"/><stop offset="1" stop-color="#9cc8a8" stop-opacity=".08"/></linearGradient></defs><path d="${line} L${Wd} ${H} L0 ${H}Z" fill="url(#sg)"/><path d="${line}" fill="none" stroke="#9cc8a8" stroke-width="2.5"/>${d[peak].n?`<circle cx="${step*peak+step/2}" cy="${y(d[peak].n)}" r="6" fill="#ff5a1f" stroke="#0e3a34" stroke-width="2"/>`:""}${nums}${lbl}</svg>`;
}
function catchCard(c,pb){
 const ph=photoRefs(c),isPb=pb&&pb[c.species]&&pb[c.species].id===c.id&&c.lengthCm,w=!c.released&&ruleWarn(c.species,c.lengthCm,c.at).length;
 return `<button class="card" data-open="${esc(c.id)}"><div class="ph">${ph[0]?pimg(ph[0].pid,"",'loading="lazy"'):`<div class="nofoto">${fishSvg(c.species)}</div>`}<span class="tag">${fmtD(c.at)}${fmtT(c.at)?" · "+fmtT(c.at):""}</span>${c.released?'<span class="tag cr">Zurückgesetzt</span>':""}${ph.length>1?`<span class="tag cnt">${ph.length} Fotos</span>`:""}</div>
 <div class="cb"><div class="ct"><h3>${esc(c.species||"Unbekannt")}${isPb?'<span class="pb">PB</span>':""}</h3><span class="size">${c.lengthCm?fmtL(c.lengthCm):""}</span></div>
 <div class="meta">${c.weightG?`<span>${ic.wt}${fmtW(c.weightG)}</span>`:""}${c.spot?`<span>${ic.pin}${esc(c.spot)}</span>`:""}${c.bait?`<span>${ic.hook}${esc(c.bait)}</span>`:""}</div>${w?`<span class="wbadge">${ic.warn}Regel beachten</span>`:""}</div></button>`;
}
function filteredLog(){
 const ql=q.toLowerCase();
 const list=sortedCatches().filter(c=>(!spFilter||c.species===spFilter)&&(!ql||[c.species,c.spot,c.bait,c.method,c.notes,c.rig].join(" ").toLowerCase().includes(ql)));
 if(sort==="len")list.sort((a,b)=>(+b.lengthCm||0)-(+a.lengthCm||0));
 if(sort==="wt")list.sort((a,b)=>(+b.weightG||0)-(+a.weightG||0));
 return list;
}
function logView(){
 const pb=bests(),list=filteredLog();
 const chips=[["","Alle",catches().length],...count(catches(),"species").map(([k,n])=>[k,k,n])].map(([k,l,n])=>`<button class="chip" data-sp="${esc(k)}" aria-pressed="${spFilter===k}">${esc(l)}<small>${n}</small></button>`).join("");
 let body;
 if(logMode==="gal"){
  const ph=[];list.forEach(c=>photoRefs(c).forEach(p=>ph.push({p,c})));
  body=ph.length?`<div class="gal">${ph.map((x,k)=>`<button data-lbgal="${k}">${pimg(x.p.pid,"",'loading="lazy"')}<span>${esc(x.c.species)}${x.c.lengthCm?" · "+fmtL(x.c.lengthCm):""}</span></button>`).join("")}</div>`:'<p class="loading">Noch keine Fotos. Füge beim Eintragen Fotos hinzu.</p>';
 }else body=list.length?`<div class="grid">${list.map(c=>catchCard(c,pb)).join("")}</div>`:`<p class="loading">${catches().length?"Keine Fänge passen zu deiner Suche.":"Noch keine Fänge, nur Angeltage."}</p>`;
 return seasonBand()+`<div class="wrap"><div class="bar"><label class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="q" type="search" placeholder="Suche nach Art, Spot, Köder …" value="${esc(q)}" aria-label="Suche"></label>
 <select class="sel" id="sort" aria-label="Sortierung"><option value="date"${sort==="date"?" selected":""}>Neueste zuerst</option><option value="len"${sort==="len"?" selected":""}>Längste zuerst</option><option value="wt"${sort==="wt"?" selected":""}>Schwerste zuerst</option></select>
 <div class="seg" role="group" aria-label="Ansicht"><button data-lm="list" aria-pressed="${logMode==="list"}">Liste</button><button data-lm="gal" aria-pressed="${logMode==="gal"}">Galerie</button></div></div>
 <div class="chips">${chips}</div>${body}</div>`;
}
/* ---------- stats ---------- */
function rowsHtml(entries,fmt=n=>n){
 if(!entries.length)return'<p class="hint">Noch keine Angaben.</p>';
 const max=Math.max(...entries.map(e=>e[2]??e[1]))||1;
 return `<div class="rows">${entries.map((e,i)=>`<div class="row"><span title="${esc(e[0])}">${esc(e[0])}</span><div class="tr"><i class="${i?"":"hi"}" style="width:${((e[2]??e[1])/max*100).toFixed(1)}%"></i></div><b>${fmt(e[1],e)}</b></div>`).join("")}</div>`;
}
function yearChips(cur,attr){const ys=[...new Set(catches().map(c=>yearOf(c.at)).filter(y=>!isNaN(y)))].sort((a,b)=>b-a);return `<div class="chips">${attr==="sy"?`<button class="chip" data-sy="all" aria-pressed="${cur==="all"}">Alle Jahre</button>`:""}${ys.map(y=>`<button class="chip" data-${attr}="${y}" aria-pressed="${String(cur)===String(y)}">${y}</button>`).join("")}</div>`}
function statsView(){
 const csY=catches().filter(c=>statYear==="all"||yearOf(c.at)===+statYear);
 if(statSp&&!catches().some(c=>c.species===statSp))statSp="";
 const SP=statSp,cs=SP?csY.filter(c=>c.species===SP):csY;
 const ss=sessions().filter(s=>statYear==="all"||String(s.date).startsWith(String(statYear)));
 const days=fishingDays(csY,ss).map(d=>SP?{...d,catches:d.catches.filter(c=>c.species===SP)}:d),blank=days.filter(d=>!d.catches.length).length,hrs=days.reduce((a,d)=>a+d.hours,0);
 const tot=cs.length,wSum=cs.reduce((a,c)=>a+(+c.weightG||0),0),nW=cs.filter(c=>+c.weightG>0).length,lens=cs.map(c=>+c.lengthCm).filter(Boolean);
 const avgL=lens.length?lens.reduce((a,b)=>a+b,0)/lens.length:0,rel=cs.filter(c=>c.released).length;
 const hours=Array(24).fill(0);cs.forEach(c=>{const d=dt(c.at);if(!isNaN(d))hours[d.getHours()]++});
 const hb=[];for(let i=0;i<24;i+=2)hb.push({l:i,n:hours[i]+hours[i+1]});
 const hmax=Math.max(1,...hb.map(h=>h.n)),hpeak=hb.reduce((a,h,i)=>h.n>hb[a].n?i:a,0);
 const months=Array(12).fill(0);cs.forEach(c=>{const d=dt(c.at);if(!isNaN(d))months[d.getMonth()]++});
 const mmax=Math.max(1,...months),mpeak=months.indexOf(Math.max(...months));
 const heat=Array.from({length:7},()=>Array(12).fill(0));cs.forEach(c=>{const d=dt(c.at);if(!isNaN(d))heat[(d.getDay()+6)%7][d.getHours()>>1]++});
 const hx=Math.max(1,...heat.flat()),wd=heat.map(r=>r.reduce((a,b)=>a+b,0));
 const avgBy=Object.entries(cs.reduce((m,c)=>{(m[c.species]=m[c.species]||[]).push(c);return m},{})).map(([sp,l])=>{const L=l.map(c=>+c.lengthCm).filter(Boolean),G=l.map(c=>+c.weightG).filter(Boolean);return{sp,n:l.length,al:L.length?L.reduce((a,b)=>a+b,0)/L.length:0,ml:L.length?Math.max(...L):0,ag:G.length?G.reduce((a,b)=>a+b,0)/G.length:0}}).sort((a,b)=>b.n-a.n);
 const baitQ=count(cs,"bait").slice(0,8).map(([b,n])=>{const L=cs.filter(c=>c.bait===b).map(c=>+c.lengthCm).filter(Boolean);return[b,n,n,L.length?L.reduce((x,y)=>x+y,0)/L.length:0]});
 const qfmt=v=>`${Math.round(v[0]/v[1]*100)} % <small>${v[0]}/${pl(v[1],"Tag","Tage")}</small>`;
 const qrows=(list,k=8)=>rowsHtml(list.slice(0,k).map(([k,v])=>[k,v,v[0]/v[1]]),qfmt);
 const species=[...new Set(cs.map(c=>c.species))];if(SP)evoSpecies=SP;else if(!species.includes(evoSpecies))evoSpecies=count(cs,"species")[0]?.[0]||"";
 const pres=cs.filter(c=>has(c.pressure)),pr=[["unter 1005",0,1005],["1005–1015",1005,1015],["1015–1025",1015,1025],["über 1025",1025,9999]].map(([l,a,b])=>[l+" hPa",pres.filter(c=>c.pressure>=a&&c.pressure<b).length]).filter(x=>x[1]);
 const tr=count(cs.filter(c=>has(c.pressureTrend)).map(c=>({t:trendLabel(c.pressureTrend)})),"t").map(([k,n])=>["Luftdruck "+k,n]);
 const moonC=Array(8).fill(0);cs.forEach(c=>{const d=dt(c.at);if(!isNaN(d))moonC[moon(d).idx]++});
 const mnames=["Neumond","Zun. Sichel","Erstes Viertel","Zun. Mond","Vollmond","Abn. Mond","Letztes Viertel","Abn. Sichel"];
 return slimBand(SP?"Statistik: "+esc(SP):"Statistik",(statYear==="all"?"Alle Jahre":"Saison "+statYear)+(SP?` · ${pl(cs.length,"Fang","Fänge")}`:""),SP?`<button class="bandbtn" data-fcsp="${esc(SP)}">Prognose für ${esc(SP)}</button>`:"")+`<div class="wrap"><div style="padding-top:16px">${yearChips(statYear,"sy")}</div>${spChips(SP,"stsp")}<div class="sgrid" style="padding-top:8px">
 ${SP?spProfile(SP,cs,csY):""}
 <div class="panel w"><div class="big"><div><b>${tot}</b><span>Fänge</span></div><div><b>${days.length}</b><span>Angeltage</span></div><div><b>${blank}</b><span>${SP?"Tage ohne "+esc(SP):"Schneidertage"}</span></div><div><b>${days.length?nf.format(tot/days.length):"–"}</b><span>Fänge pro Angeltag</span></div>${hrs?`<div><b>${nf.format(tot/hrs)}</b><span>Fänge pro Stunde</span></div>`:""}<div><b>${wSum?fmtW(wSum):"–"}</b><span>Gewicht gesamt${nW<tot?` (${nW} von ${tot} gewogen)`:""}</span></div><div><b>${avgL?nf.format(avgL)+" cm":"–"}</b><span>Ø Länge${lens.length<tot?` (${lens.length} gemessen)`:""}</span></div><div><b>${tot?Math.round(rel/tot*100):0} %</b><span>Zurückgesetzt</span></div></div></div>
 <div class="panel"><h2>Beißzeiten</h2><p class="hint">${hb[hpeak].n?`Die meisten Bisse zwischen ${hb[hpeak].l} und ${hb[hpeak].l+2} Uhr`:"Noch keine Uhrzeiten"}</p><div class="cols">${hb.map((h,i)=>`<div class="col"><i class="${i===hpeak&&h.n?"hi":""}" style="height:${h.n/hmax*100}%">${h.n?`<em>${h.n}</em>`:""}</i><small>${h.l}</small></div>`).join("")}</div></div>
 <div class="panel"><h2>Beste Monate</h2><p class="hint">${months[mpeak]?`${MON[mpeak]} ist dein stärkster Monat`:"Noch keine Daten"}</p><div class="cols">${months.map((n,i)=>`<div class="col"><i class="${i===mpeak&&n?"hi":""}" style="height:${n/mmax*100}%">${n?`<em>${n}</em>`:""}</i><small>${MON[i].slice(0,innerWidth<520?1:3)}</small></div>`).join("")}</div></div>
 <div class="panel w"><h2>Wann es beißt: Wochentag und Uhrzeit</h2><p class="hint">Je kräftiger das Feld, desto mehr Fänge. Stärkster Tag: ${wd.some(Boolean)?WD[wd.indexOf(Math.max(...wd))]:"–"}</p><div class="scroll"><div class="heat" style="min-width:420px"><span></span>${Array.from({length:12},(_,i)=>`<span class="hx">${i*2}</span>`).join("")}${heat.map((r,di)=>`<span>${WD[di]}</span>${r.map((v,hi)=>`<i title="${WD[di]} ${hi*2}–${hi*2+2} Uhr: ${v}" style="background:${v?`color-mix(in srgb,var(--bob) ${Math.round(18+v/hx*82)}%,var(--surf))`:"var(--surf)"}"></i>`).join("")}`).join("")}</div></div></div>
 <div class="panel w"><div class="ph2"><div><h2>Entwicklung</h2><p class="hint">Länge jedes Fangs über die Zeit, die Linie zeigt den gleitenden Schnitt</p></div><select class="sel" id="evo" aria-label="Fischart">${species.map(s=>`<option${s===evoSpecies?" selected":""}>${esc(s)}</option>`).join("")}</select></div><div class="fig" id="evofig"></div></div>
 ${SP?"":`<div class="panel w"><h2>Durchschnittsgrößen je Art</h2><p class="hint">Anzahl, Durchschnitt und Bestwert</p><div class="scroll"><table><thead><tr><th>Art</th><th class="n">Fänge</th><th class="n">Ø Länge</th><th class="n">Max.</th><th class="n">Ø Gewicht</th></tr></thead><tbody>${avgBy.map(r=>`<tr><td>${esc(r.sp)}</td><td class="n">${r.n}</td><td class="n">${r.al?fmtL(Math.round(r.al*10)/10):"–"}</td><td class="n">${r.ml?fmtL(r.ml):"–"}</td><td class="n">${r.ag?fmtW(r.ag):"–"}</td></tr>`).join("")}</tbody></table></div></div>`}
 <div class="panel t"><h2>Erfolgsquote je Spot</h2><p class="hint">Anteil der Angeltage mit Fang</p>${qrows(quota(days,"spots"))}</div>
 <div class="panel t"><h2>Erfolgsquote je Wetter</h2><p class="hint">Anteil der Angeltage mit Fang</p>${qrows(quota(days,"weather"))}</div>
 <div class="panel t"><h2>Erfolgsquote je Temperatur</h2><p class="hint">Lufttemperatur, Tage mit Fang von allen Angeltagen</p>${qrows(quota(days,"tempS").sort((a,b)=>TEMPL.indexOf(a[0])-TEMPL.indexOf(b[0])))}</div>
 <div class="panel t"><h2>Erfolgsquote je Wind</h2><p class="hint">Windstärke, Tage mit Fang von allen Angeltagen</p>${qrows(quota(days,"windS").sort((a,b)=>WINDL.indexOf(a[0])-WINDL.indexOf(b[0])))}</div>
 <div class="panel t"><h2>Erfolgsquote je Druckverlauf</h2><p class="hint">Luftdruck in den 3 Stunden davor</p>${qrows(quota(days,"trendS"))}</div>
 <div class="panel t"><h2>Erfolgsquote je Mondphase</h2><p class="hint">Tage mit Fang von allen Angeltagen</p>${qrows(quota(days,"moonS").sort((a,b)=>MOONN.indexOf(a[0])-MOONN.indexOf(b[0])))}</div>
 <div class="panel t"><h2>Erfolgsquote je Monat</h2><p class="hint">Tage mit Fang von allen Angeltagen</p>${qrows(quota(days,"monthS").sort((a,b)=>MON.indexOf(a[0])-MON.indexOf(b[0])),12)}</div>
 <div class="panel t"><h2>Erfolgsquote je Köder</h2><p class="hint">Tage mit Fang, an denen der Köder im Einsatz war</p>${qrows(quota(days,"baits"))}</div>
 ${SP?"":`<div class="panel t"><h2>Arten</h2><p class="hint">Fänge je Fischart</p>${rowsHtml(count(cs,"species").slice(0,10))}</div>`}
 <div class="panel t"><h2>Top-Köder</h2><p class="hint">Fänge und Ø Länge</p>${rowsHtml(baitQ,(n,e)=>`${n}${e[3]?` <small>Ø ${Math.round(e[3])} cm</small>`:""}`)}</div>
 <div class="panel t"><h2>Methoden</h2><p class="hint">Fänge je Angelmethode</p>${rowsHtml(count(cs,"method").slice(0,8))}</div>
 <div class="panel t"><h2>Mondphase</h2><p class="hint">Automatisch berechnet</p>${rowsHtml(moonC.map((n,i)=>[mnames[i],n]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]))}</div>
 <div class="panel t"><h2>Luftdruck</h2><p class="hint">${pres.length?`Bei ${pres.length} Fängen erfasst`:"Wird mit Standort automatisch erfasst"}</p>${rowsHtml(pr)}</div>
 <div class="panel t"><h2>Druckverlauf</h2><p class="hint">Luftdruck in den 3 Stunden vor dem Fang</p>${rowsHtml(tr)}</div>
 ${varPanels(cs)}
 </div></div>`;
}
function spChips(cur,attr){
 const sp=count(catches(),"species").map(x=>x[0]);if(!sp.length)return"";
 const fav=FAVS().filter(f=>sp.includes(f)),rest=sp.filter(x=>!fav.includes(x));
 return `<div class="chips spchips"><button class="chip" data-${attr}="" aria-pressed="${!cur}">Alle Arten</button>${[...fav,...rest].map(x=>`<button class="chip spc" data-${attr}="${esc(x)}" aria-pressed="${cur===x}"><span class="sct">${fishSvg(x)}</span>${esc(x)}</button>`).join("")}</div>`;
}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
function binRows(cs,key,edges,unit,fmt=v=>nf.format(v)){
 const vals=cs.map(c=>c[key]).filter(has).map(Number);if(!vals.length)return[];
 const out=[];for(let i=0;i<edges.length-1;i++){const a=edges[i],b=edges[i+1];const n=vals.filter(v=>v>=a&&v<b).length;if(n)out.push([`${a===-Infinity?"unter "+fmt(b):b===Infinity?"ab "+fmt(a):fmt(a)+"–"+fmt(b)} ${unit}`,n])}return out;
}
function withLen(cs,key){return count(cs,key).slice(0,8).map(([k,n])=>{const L=cs.filter(c=>String(c[key]??"").trim()===k).map(c=>+c.lengthCm).filter(Boolean);return[k,n,n,avg(L)]})}
const lenFmt=(n,e)=>`${n}${e[3]?` <small>Ø ${Math.round(e[3])} cm</small>`:""}`;
function varPanels(cs){
 const P=(t,h,rows,fmt)=>`<div class="panel t"><h2>${t}</h2><p class="hint">${h}</p>${rowsHtml(rows,fmt)}</div>`;
 return [
  P("Spots","Fänge und Ø Länge je Spot",withLen(cs,"spot"),lenFmt),
  P("Wetter","Fänge je Wetterlage",withLen(cs,"weather"),lenFmt),
  P("Wassertemperatur","Bei welcher Wassertemperatur gefangen",binRows(cs,"waterTemp",[-Infinity,4,8,12,16,20,24,Infinity],"°C")),
  P("Lufttemperatur","Bei welcher Lufttemperatur gefangen",binRows(cs,"airTemp",[-Infinity,0,5,10,15,20,25,Infinity],"°C")),
  P("Wind","Windstärke beim Fang",binRows(cs,"wind",[0,2,4,6,8,Infinity],"Bft",v=>String(v))),
  P("Windrichtung","Wind aus Richtung",count(cs,"windDir").slice(0,8)),
  P("Tiefe","Gefangen in Wassertiefe",binRows(cs,"depth",[0,1,2,4,6,10,Infinity],"m")),
  P("Montagen","Fänge und Ø Länge je Montage",withLen(cs,"rig"),lenFmt),
  P("Ruten","Fänge und Ø Länge je Rute",withLen(cs,"rod"),lenFmt),
  P("Haken & Vorfach","Fänge und Ø Länge",withLen(cs,"hook"),lenFmt)
 ].join("");
}
function spProfile(sp,cs,csY){
 const L=cs.map(c=>+c.lengthCm).filter(Boolean),G=cs.map(c=>+c.weightG).filter(Boolean),r=rules()[sp];
 const pb=[...cs].sort((a,b)=>(+b.lengthCm||0)-(+a.lengthCm||0))[0],pbw=[...cs].sort((a,b)=>(+b.weightG||0)-(+a.weightG||0))[0];
 const sorted=[...cs].sort((a,b)=>String(a.at).localeCompare(String(b.at))),first=sorted[0],last=sorted[sorted.length-1];
 const over=r?.min&&L.length?Math.round(L.filter(l=>l>=r.min).length/L.length*100):null;
 const rel=cs.length?Math.round(cs.filter(c=>c.released).length/cs.length*100):0,share=csY.length?Math.round(cs.length/csY.length*100):0;
 // length distribution in 5 cm (or 10 cm) steps
 let hist="";if(L.length){const step=Math.max(...L)-Math.min(...L)>60?10:5,lo=Math.floor(Math.min(...L)/step)*step,hi=Math.floor(Math.max(...L)/step)*step,b=[];for(let x=lo;x<=hi;x+=step)b.push({l:x,n:L.filter(v=>v>=x&&v<x+step).length});const mx=Math.max(...b.map(x=>x.n));
  hist=`<div class="cols lcols">${b.map(x=>`<div class="col"><i class="${r?.min&&x.l+step<=r.min?"lo":x.n===mx?"hi":""}" style="height:${x.n/mx*100}%">${x.n?`<em>${x.n}</em>`:""}</i><small>${x.l}</small></div>`).join("")}</div><p class="hint" style="margin:6px 0 0">Länge in cm${r?.min?`, grau = unter dem Mindestmaß von ${r.min} cm`:""}</p>`}
 const f=(b,l)=>`<div><b>${b}</b><span>${l}</span></div>`;
 return `<div class="panel w spprof"><div class="sphead"><div class="spart">${fishSvg(sp)}</div><div class="big">
  ${f(cs.length,"Fänge"+(statSp&&csY.length?` (${share} % aller)`:""))}
  ${f(pb&&pb.lengthCm?fmtL(pb.lengthCm):"–","Rekord Länge")}
  ${f(pbw&&pbw.weightG?fmtW(pbw.weightG):"–","Rekord Gewicht")}
  ${f(L.length?Math.round(avg(L))+" cm":"–",`Ø Länge (${L.length} gemessen)`)}
  ${f(G.length?fmtW(avg(G)):"–",`Ø Gewicht (${G.length} gewogen)`)}
  ${f(rel+" %","Zurückgesetzt")}
  ${over!=null?f(over+" %",`über ${r.min} cm Mindestmaß`):""}
  ${f(first?fmtD(first.at):"–","Erster Fang")}
  ${f(last?fmtD(last.at):"–","Letzter Fang")}
 </div></div>${hist?`<h2 style="margin-top:18px">Längenverteilung</h2>${hist}`:""}</div>`;
}
function drawEvo(s){
 const Wd=s.clientWidth,H=s.clientHeight;if(!Wd)return;
 const l=catches().filter(c=>c.species===evoSpecies&&c.lengthCm&&(statYear==="all"||yearOf(c.at)===+statYear)).sort((a,b)=>String(a.at).localeCompare(String(b.at)));
 if(!l.length){s.innerHTML='<p class="hint">Keine Längen für diese Art.</p>';return}
 const ml=44,mr=16,mt=22,mb=28,t0=dt(l[0].at).getTime(),t1=Math.max(t0+864e5,dt(l[l.length-1].at).getTime());
 const L=l.map(c=>+c.lengthCm),lo=Math.floor(Math.min(...L)*.85/5)*5,hi=Math.ceil(Math.max(...L)*1.08/5)*5;
 const x=c=>ml+(Wd-ml-mr)*(l.length===1?.5:(dt(c.at).getTime()-t0)/(t1-t0)),y=v=>mt+(H-mt-mb)*(1-(v-lo)/(hi-lo||1));
 const step=Math.max(5,Math.ceil((hi-lo)/4/5)*5);let g="";for(let v=Math.ceil(lo/step)*step;v<=hi;v+=step)g+=`<line x1="${ml}" x2="${Wd-mr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${ml-8}" y="${y(v)+4}" text-anchor="end" font-size="12" fill="var(--mute)">${v}</text>`;
 const ma=l.map((c,i)=>{const w=l.slice(Math.max(0,i-2),i+1).map(z=>+z.lengthCm);return[x(c),y(w.reduce((a,b)=>a+b,0)/w.length)]});
 const best=l.reduce((a,c)=>+c.lengthCm>+a.lengthCm?c:a,l[0]);
 const tl=[l[0],l[l.length-1]].filter((c,i,a)=>i===0||a[0]!==c).map((c,i)=>`<text x="${x(c)}" y="${H-8}" text-anchor="${i?"end":"start"}" font-size="12" fill="var(--mute)">${fmtD(c.at)}</text>`).join("");
 s.innerHTML=`<svg viewBox="0 0 ${Wd} ${H}">${g}${l.length>2?`<polyline points="${ma.map(p=>p.join(",")).join(" ")}" fill="none" stroke="var(--lake2)" stroke-width="2.5"/>`:""}${l.map(c=>`<circle cx="${x(c)}" cy="${y(+c.lengthCm)}" r="${c===best?7:5}" fill="${c===best?"var(--bob)":"var(--reed)"}" stroke="var(--bg)" stroke-width="2"/>`).join("")}<text x="${Math.min(Wd-mr-30,Math.max(ml+30,x(best)))}" y="${y(+best.lengthCm)-12}" text-anchor="middle" font-size="13" font-weight="700" fill="var(--bobink)">${fmtL(best.lengthCm)}</text>${tl}</svg>`;
}
/* ---------- forecast ---------- */
function forecastModel(sp){
 const cs=sp?catches().filter(c=>c.species===sp):catches(),n=cs.length,w=n/(n+15),loc=homeLoc();
 const hist=Array(24).fill(0);cs.forEach(c=>{const d=dt(c.at);if(!isNaN(d))hist[d.getHours()]++});
 const sm=hist.map((v,i)=>.25*hist[(i+23)%24]+.5*v+.25*hist[(i+1)%24]),smMean=sm.reduce((a,b)=>a+b,0)/24||1;
 const mon=Array(12).fill(0);cs.forEach(c=>{const d=dt(c.at);if(!isNaN(d))mon[d.getMonth()]++});
 const mc=Array(8).fill(0);cs.forEach(c=>{const d=dt(c.at);if(!isNaN(d))mc[moon(d).idx]++});
 const wxC={},wxN=cs.filter(c=>c.weather).length;cs.forEach(c=>{if(c.weather)wxC[c.weather]=(wxC[c.weather]||0)+1});
 const trC={},trN=cs.filter(c=>has(c.pressureTrend)).length;cs.forEach(c=>{if(has(c.pressureTrend)){const k=trendLabel(c.pressureTrend);trC[k]=(trC[k]||0)+1}});
 const curve=(date,sunApi)=>{const st=sunApi||sun(date,loc.lat,loc.lon);const r=st?hourOf(st.rise):6,s=st?hourOf(st.set):20;
  const prior=Array.from({length:24},(_,h)=>.35+Math.exp(-((h+.5-r)**2)/4.5)+Math.exp(-((h+.5-s)**2)/4.5)),pm=prior.reduce((a,b)=>a+b,0)/24;
  return{st,v:prior.map((p,h)=>((1-w)*p/pm+w*sm[h]/smMean)*((1-bh)+bh*hf[h]))}};
 // days without a catch: turn "when did I catch" into "how likely was a catch when I went"
 const fdays=fishingDays().map(d=>sp?{...d,catches:d.catches.filter(c=>c.species===sp)}:d),blank=fdays.filter(d=>!d.catches.length).length,b=blank/(blank+4);
 const rf={month:rateFactors(fdays,d=>d.month),moon:rateFactors(fdays,d=>d.moon),wx:rateFactors(fdays,d=>[...d.weather][0]),trend:rateFactors(fdays,d=>d.trend),t:rateFactors(fdays,d=>d.tB),w:rateFactors(fdays,d=>d.wB)};
 const mix=(f,key,k)=>b&&k!=null&&k!==""?(1-b)*f+b*(rf[key][k]??1):f;
 // hours actually fished (sessions with Von/Bis) against catches in those hours
 const eff=Array(24).fill(0),hc=Array(24).fill(0);let timed=0;
 fdays.forEach(d=>{let tw=d.sessions.filter(x=>x.from||x.to).map(x=>sessionWindow(x.from,x.to,x.hours)).filter(Boolean);
  if(tw.length)timed++;else{const hs=d.catches.map(c=>dt(c.at).getHours()).filter(h=>!isNaN(h));if(!hs.length)return;tw=[{a:(Math.min(...hs)-1)*60,b:(Math.max(...hs)+2)*60}]} // untimed catch day: roughly around the bites
 
  tw.forEach(w=>{for(let mm=Math.floor(w.a/60)*60;mm<w.b;mm+=60)eff[((mm/60)%24+24)%24]+=1});d.catches.forEach(c=>{const x=dt(c.at);if(!isNaN(x))hc[x.getHours()]++})});
 const effT=eff.reduce((x,y)=>x+y,0),hR=effT?hc.reduce((x,y)=>x+y,0)/effT:0,bh=hR?timed/(timed+4):0;
 const hf=eff.map((e,h)=>hR?((hc[h]+2*hR)/(e+2))/hR:1);
 const tB=cs.filter(c=>has(c.airTemp)).map(c=>Math.floor(+c.airTemp/5)),tN=tB.length,wB=cs.filter(c=>has(c.wind)).map(c=>Math.min(4,Math.floor(+c.wind/2))),wN=wB.length;
 const dayScore=(date,wx,trend,tmp,wnd)=>{
  const m=date.getMonth(),mi=moon(date).idx;
  const mf=mix(n?(1-w)+w*(mon[m]*12/n):1,"month",m),mo=mix(n?(1-w*.6)+w*.6*(mc[mi]*8/n):1,"moon",mi);
  const w2=wxN/(wxN+20)*.6,wf=mix(wx&&wxN?(1-w2)+w2*((wxC[wx]||0)+1)/(wxN+8)*8:1,"wx",wx);
  const w3=trN/(trN+20)*.6,tf=mix(trend&&trN?(1-w3)+w3*((trC[trend]||0)+1)/(trN+3)*3:1,"trend",trend);
  let xf=1;
  if(tmp!=null){let f=1;if(tN){const bb=Math.floor(tmp/5),hit=tB.filter(x=>Math.abs(x-bb)<=0).length,near=tB.filter(x=>Math.abs(x-bb)===1).length,w4=tN/(tN+15)*.7;f=(1-w4)+w4*((hit+near*.4+.5)/(tN+2))*3.2}xf*=mix(f,"t",tempBin(tmp))}
  if(wnd!=null){let f=1;if(wN){const bb=Math.min(4,Math.floor(wnd/2)),hit=wB.filter(x=>x===bb).length,w5=wN/(wN+15)*.5;f=(1-w5)+w5*((hit+.5)/(wN+2))*3}xf*=mix(f,"w",windBin(wnd))}
  const s=Math.max(.05,mf*(.4+.6*mo)*wf*tf*xf);
  const r=sp&&rules()[sp]&&inClosed(rules()[sp],localISO(date).slice(5,10));
  return{s,r:Math.max(1,Math.min(5,Math.round(3+1.6*Math.log2(s)))),closed:!!r}};
 return{curve,dayScore,n,loc,sp,days:fdays.length,blank,timed};
}
function fcDays(){
 const j=fcData?.j;if(!j)return null;const D=j.daily,Hh=j.hourly;
 return D.time.map((t,i)=>{const p12=Hh.time.indexOf(t+"T12:00"),pPrev=p12-24;const pr=p12>=0?Hh.pressure_msl[p12]:null,pp=pPrev>=0?Hh.pressure_msl[pPrev]:null;
  return{date:t,wx:WMO(D.weather_code[i]),tmax:D.temperature_2m_max[i],tmin:D.temperature_2m_min[i],wind:bft(D.wind_speed_10m_max[i]||0),rain:D.precipitation_probability_max?.[i],rise:D.sunrise?.[i]?new Date(D.sunrise[i]):null,set:D.sunset?.[i]?new Date(D.sunset[i]):null,pr,trend:pr!=null&&pp!=null?(pr-pp<=-3?"fallend":pr-pp>=3?"steigend":"stabil"):""}}).filter(x=>x.date>=nowLocal().slice(0,10)).slice(0,7);
}
function forecastView(){
 if(!fcData&&!fcLoading&&navigator.onLine){fcLoading=true;getForecast().then(c=>{fcData=c;fcLoading=false;if(view==="forecast")render()})}
 if(fcSp&&!catches().some(c=>c.species===fcSp))fcSp="";
 const fm=forecastModel(fcSp),today=new Date(),fd=fcDays();
 const t0=fd&&fd[0]&&fd[0].date===nowLocal().slice(0,10)?fd[0]:null;
 const {st,v}=fm.curve(today,t0&&t0.rise?{rise:t0.rise,set:t0.set}:null);
 const [winA,winB]=bestWindow(v);
 const mo=moon(today);
 const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);const k=localISO(d).slice(0,10);const f=fd?.find(x=>x.date===k);return{d,f,...fm.dayScore(d,f?.wx,f?.trend,f?(f.tmax+f.tmin)/2:null,f?.wind),m:moon(d)}});
 const spFacts=fcSp?spInsights(fcSp):"";
 const topSp=spFacts||count(catches(),"species").slice(0,3).map(([sp])=>{const l=catches().filter(c=>c.species===sp),h=Array(24).fill(0),m=Array(12).fill(0);l.forEach(c=>{const d=dt(c.at);h[d.getHours()]++;m[d.getMonth()]++});return `<div class="fact"><b>${esc(sp)}</b><span>Bisher am besten um ${h.indexOf(Math.max(...h))} Uhr, bester Monat ${MON[m.indexOf(Math.max(...m))]}</span></div>`}).join("");
 const wxLine=t0?` · ${esc(t0.wx)}, ${Math.round(t0.tmin)}–${Math.round(t0.tmax)} °C${t0.pr?`, ${Math.round(t0.pr)} hPa ${t0.trend}`:""}`:"";
 return `<section class="band"><div class="wrap" style="grid-template-columns:minmax(0,1fr);gap:6px"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap"><div>${fcSp?`<p class="sub" style="margin:0 0 2px;font-weight:700;color:#ffb08f">Prognose für ${esc(fcSp)}</p>`:""}<h1>Heute beste Zeit: ${winA}–${winB} Uhr</h1><p class="sub" style="margin:0">Sonne ${fmtHM(st?.rise)}–${fmtHM(st?.set)} · ${mo.em} ${mo.name}${wxLine}</p></div><div class="kpi" style="min-width:150px"><div class="hooks" style="justify-content:flex-start;margin:2px 0 8px">${[1,2,3,4,5].map(k=>`<i class="${k<=days[0].r?"on":""}" style="width:12px;height:24px"></i>`).join("")}</div><span>Tageschance heute: ${days[0].r} von 5</span>${days[0].closed?`<span style="display:block;color:#ffb08f;font-weight:700">${esc(fcSp)} hat Schonzeit</span>`:""}</div></div>
 ${spChips(fcSp,"fcsp").replace('class="chips spchips"','class="chips spchips dark"')}
 <div class="season" id="fcfig" style="height:220px;margin-top:8px"></div>
 <div class="fc" style="padding-bottom:22px">${days.map((x,i)=>`<div class="fd"><b>${i?x.d.toLocaleDateString("de-DE",{weekday:"short"}):"Heute"}</b><small>${x.d.toLocaleDateString("de-DE",{day:"numeric",month:"numeric"})}</small><div class="hooks" aria-label="Chance ${x.r} von 5">${[1,2,3,4,5].map(k=>`<i class="${k<=x.r?"on":""}"></i>`).join("")}</div><small>${x.m.em} ${x.f?esc(x.f.wx):""}</small>${x.closed?`<small style="color:#ffb08f;font-weight:700">Schonzeit</small>`:""}${x.f?`<small>${Math.round(x.f.tmin)}–${Math.round(x.f.tmax)} °C · ${x.f.wind} Bft</small>${x.f.trend?`<small>Druck ${x.f.trend}</small>`:""}`:""}</div>`).join("")}</div></div></section>
 <div class="wrap"><div class="rv"><div class="facts wide"><div class="fact"><b>So entsteht die Prognose</b><span>Aus deinen ${pl(fm.n,"Fang","Fängen")}${fcSp?" von "+esc(fcSp):""} an ${pl(fm.days,"Angeltag","Angeltagen")}: Uhrzeit, Monat, Mondphase, Wetter, Temperatur, Wind und Druckverlauf, verglichen mit der Wettervorhersage. ${fm.blank?`Die ${pl(fm.blank,"Tag","Tage")} ohne ${fcSp?esc(fcSp):"Fang"} zählen mit: Bedingungen, bei denen du oft leer ausgegangen bist, werden schwächer bewertet.${fm.timed?` Bei ${pl(fm.timed,"Angeltag","Angeltagen")} mit Von/Bis rechnet die Uhrzeit mit Fängen pro geangelter Stunde.`:""}`:"Trag auch Tage ohne Fang ein, dann rechnet die Prognose mit echten Erfolgsquoten statt nur mit deinen Bissen."} Solange es wenige Fänge sind, ergänzt sie typische Beißzeiten um Morgen- und Abenddämmerung.</span></div><div class="fact"><b>Ort: ${esc(fm.loc.name)}</b><span>${fcData?`Wetter von Open-Meteo, Stand ${new Date(fcData.t).toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})} Uhr.`:navigator.onLine?"Wetter wird geladen …":"Offline: Prognose ohne aktuelles Wetter."} Die Prognose nutzt deinen meistbefischten Spot mit Koordinaten.</span></div></div><div class="facts">${topSp||'<div class="fact"><b>Noch keine Arten</b><span>Trag Fänge ein, dann siehst du hier die besten Zeiten je Art.</span></div>'}</div></div></div>`;
}
function spInsights(sp){
 const l=catches().filter(c=>c.species===sp);if(!l.length)return"";
 const h=Array(24).fill(0),m=Array(12).fill(0),mc=Array(8).fill(0);l.forEach(c=>{const d=dt(c.at);if(isNaN(d))return;h[d.getHours()]++;m[d.getMonth()]++;mc[moon(d).idx]++});
 const top=k=>count(l,k)[0];const F=(b,t)=>`<div class="fact"><b>${b}</b><span>${t}</span></div>`;
 const wt=l.map(c=>c.waterTemp).filter(has).map(Number),at=l.map(c=>c.airTemp).filter(has).map(Number);
 const rng=a=>{const s=[...a].sort((x,y)=>x-y);return`${nf.format(s[Math.floor(s.length*.2)])}–${nf.format(s[Math.min(s.length-1,Math.ceil(s.length*.8)-1)])} °C`};
 const mn=["Neumond","zunehmender Sichel","erstem Viertel","zunehmendem Mond","Vollmond","abnehmendem Mond","letztem Viertel","abnehmender Sichel"];
 const out=[F("Beste Uhrzeit",`${h.indexOf(Math.max(...h))}–${h.indexOf(Math.max(...h))+1} Uhr`),F("Bester Monat",MON[m.indexOf(Math.max(...m))])];
 if(top("spot"))out.push(F("Bester Spot",`${esc(top("spot")[0])} (${pl(top("spot")[1],"Fang","Fänge")})`));
 if(top("bait"))out.push(F("Bester Köder",`${esc(top("bait")[0])} (${pl(top("bait")[1],"Fang","Fänge")})`));
 if(top("weather"))out.push(F("Bestes Wetter",esc(top("weather")[0])));
 if(wt.length>=2)out.push(F("Wassertemperatur",`meist ${rng(wt)}`));else if(at.length>=2)out.push(F("Lufttemperatur",`meist ${rng(at)}`));
 if(l.length>=3)out.push(F("Mond",`am häufigsten bei ${mn[mc.indexOf(Math.max(...mc))]}`));
 out.push(`<div class="fact"><b>Alle Zahlen</b><span><button class="linkbtn" data-stgo="${esc(sp)}">Statistik für ${esc(sp)} öffnen</button></span></div>`);
 return out.join("");
}
function drawForecast(s){
 const Wd=s.clientWidth,H=s.clientHeight;if(!Wd)return;
 const fd=fcDays(),t0=fd&&fd[0]&&fd[0].date===nowLocal().slice(0,10)?fd[0]:null;
 const fm=forecastModel(fcSp),{st,v}=fm.curve(new Date(),t0&&t0.rise?{rise:t0.rise,set:t0.set}:null),mx=Math.max(...v),mt=24,mb=24,x=h=>Wd*h/24,y=val=>mt+(H-mt-mb)*(1-val/mx);
 let p=`M0 ${y(v[0])}`;v.forEach((val,h)=>p+=` L${x(h+.5)} ${y(val)}`);p+=` L${Wd} ${y(v[23])}`;
 const best=v.indexOf(mx),now=new Date();
 const mark=(d,l)=>d?`<line x1="${x(hourOf(d))}" x2="${x(hourOf(d))}" y1="${mt-6}" y2="${H-mb}" stroke="rgb(241 247 244/.45)" stroke-dasharray="3 4"/><text x="${Math.min(Wd-44,Math.max(44,x(hourOf(d))))}" y="${mt-10}" text-anchor="middle" font-size="12" fill="rgb(241 247 244/.8)">${l} ${fmtHM(d)}</text>`:"";
 const ticks=[0,3,6,9,12,15,18,21].filter((h,i)=>Wd>=520||i%2===0).map(h=>`<text x="${x(h)+2}" y="${H-7}" font-size="12" fill="rgb(241 247 244/.65)">${h}</text>`).join("");
 s.innerHTML=`<svg viewBox="0 0 ${Wd} ${H}"><defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5a1f" stop-opacity=".55"/><stop offset="1" stop-color="#9cc8a8" stop-opacity=".06"/></linearGradient></defs><path d="${p} L${Wd} ${H-mb} L0 ${H-mb}Z" fill="url(#fg)"/><path d="${p}" fill="none" stroke="#ffb08f" stroke-width="2.5"/>${mark(st?.rise,"Aufgang")}${mark(st?.set,"Untergang")}<line x1="${x(hourOf(now))}" x2="${x(hourOf(now))}" y1="${mt}" y2="${H-mb}" stroke="#fff" stroke-width="2"/><circle cx="${x(best+.5)}" cy="${y(mx)}" r="6" fill="#ff5a1f" stroke="#0e3a34" stroke-width="2"/>${ticks}</svg>`;
}
/* ---------- goals, badges, species list ---------- */
const GOALTYPES={count:"Fänge",species:"verschiedene Arten",days:"Angeltage",length:"cm Mindestlänge einer Art",speciesCount:"Fänge einer Art",weight:"kg Gesamtgewicht"};
function goalProgress(g){
 const yr=+g.year||new Date().getFullYear(),cs=catches().filter(c=>yearOf(c.at)===yr);
 switch(g.type){
  case"count":return cs.length;
  case"species":return new Set(cs.map(c=>c.species)).size;
  case"days":return fishingDays().filter(d=>d.date.startsWith(String(yr))).length;
  case"length":return Math.max(0,...cs.filter(c=>c.species===g.species).map(c=>+c.lengthCm||0));
  case"speciesCount":return cs.filter(c=>c.species===g.species).length;
  case"weight":return Math.round(cs.reduce((a,c)=>a+(+c.weightG||0),0)/100)/10;
 }return 0;
}
const goalLabel=g=>g.type==="length"?`${esc(g.species)} ab ${g.target} cm`:g.type==="speciesCount"?`${g.target} × ${esc(g.species)}`:`${g.target} ${GOALTYPES[g.type]}`;
function badges(){
 const cs=catches(),n=cs.length,sp=new Set(cs.map(c=>c.species)).size,L=s2=>Math.max(0,...cs.filter(c=>!s2||c.species===s2).map(c=>+c.lengthCm||0));
 const hr=c=>dt(c.at).getHours(),days=fishingDays(),perDay=Math.max(0,...days.map(d=>d.catches.length));
 const seasons=new Set(cs.map(c=>[0,0,1,1,1,2,2,2,3,3,3,0][dt(c.at).getMonth()])).size;
 const spots=new Set(cs.map(c=>c.spot).filter(Boolean)).size,baits=new Set(cs.map(c=>c.bait).filter(Boolean)).size,rel=cs.filter(c=>c.released).length;
 let streak=0,comeback=false;[...days].reverse().forEach(d=>{if(d.catches.length){if(streak>=3)comeback=true;streak=0}else streak++});
 const wx=new Set(cs.map(c=>c.weather).filter(Boolean));
 return[
  ["Petri Heil","Erster Fang eingetragen",n>=1,"#ff5a1f","1"],
  ["Zehner","10 Fänge",n>=10,"#5fa37a","10",`${Math.min(n,10)}/10`],
  ["Fünfziger","50 Fänge",n>=50,"#2f7a5a","50",`${Math.min(n,50)}/50`],
  ["Hunderter","100 Fänge",n>=100,"#145247","100",`${Math.min(n,100)}/100`],
  ["Artenkenner","5 verschiedene Arten",sp>=5,"#c9a227","5",`${Math.min(sp,5)}/5`],
  ["Artenprofi","10 verschiedene Arten",sp>=10,"#d97a1f","10",`${Math.min(sp,10)}/10`],
  ["Meterfisch","Ein Fisch ab 100 cm",L()>=100,"#c0322b","1m"],
  ["Krokodil","Hecht ab 80 cm",L("Hecht")>=80,"#5f7a3a","H"],
  ["Glasauge","Zander ab 70 cm",L("Zander")>=70,"#7d8a78","Z"],
  ["Kapitaler Barsch","Barsch ab 40 cm",L("Barsch")>=40,"#6e8a3a","B"],
  ["Frühaufsteher","Fang vor 6 Uhr",cs.some(c=>hr(c)<6&&hr(c)>=3),"#e0a020","☀"],
  ["Nachteule","Fang zwischen 22 und 3 Uhr",cs.some(c=>hr(c)>=22||hr(c)<3),"#3b4a8a","☾"],
  ["Doppelschlag","3 Fänge an einem Tag",perDay>=3,"#ff7a45","×3"],
  ["Allwetter","Fänge bei 4 Wetterlagen",wx.size>=4,"#5c8fb0","4W"],
  ["Vier Jahreszeiten","Fänge in jeder Jahreszeit",seasons>=4,"#8a6d2e","4"],
  ["Spot-Sammler","5 verschiedene Spots",spots>=5,"#2f6a6a","5",`${Math.min(spots,5)}/5`],
  ["Köder-Tester","10 verschiedene Köder",baits>=10,"#a0522d","10",`${Math.min(baits,10)}/10`],
  ["Fair Play","10 Fische zurückgesetzt",rel>=10,"#1d7a4f","C&R",`${Math.min(rel,10)}/10`],
  ["Durchhalter","Fang nach 3 Schneidertagen in Folge",comeback,"#6b5e3a","!"]
 ];
}
function badgeSvg(col,t){return `<svg viewBox="0 0 60 60"><path d="M30 3l7 6 9-1 3 9 8 4-3 9 3 9-8 4-3 9-9-1-7 6-7-6-9 1-3-9-8-4 3-9-3-9 8-4 3-9 9 1z" fill="${col}"/><circle cx="30" cy="30" r="17" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/><text x="30" y="35.5" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="${t.length>2?13:16}" fill="#fff" style="stroke:none">${esc(t)}</text></svg>`}
function goalsView(){
 const yr=new Date().getFullYear(),gl=goalsList().filter(g=>(+g.year||yr)===yr),bs=badges(),done=bs.filter(b=>b[2]).length;
 const caught={};catches().forEach(c=>{const k=String(c.species||"").toLowerCase();if(k&&(!caught[k]||String(c.at)<String(caught[k].at)))caught[k]=c});
 const lexCaught=LEX.filter(l=>caught[l[0].toLowerCase()]).length,extra=Object.keys(caught).filter(k=>!LEXMAP[k]);
 const goalsHtml=gl.length?gl.map(g=>{const p=goalProgress(g),pc=Math.min(100,p/(+g.target||1)*100);return `<div class="goal"><div class="gt"><b>${goalLabel(g)}</b><span class="gv">${g.type==="length"?(p?p+" cm":"–"):nf.format(p)} / ${nf.format(g.target)}</span></div><div class="prog"><i class="${pc>=100?"done":""}" style="width:${pc}%"></i></div><div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--mute)"><span>${pc>=100?"Geschafft!":Math.round(pc)+" %"}</span><button class="btn sm" data-delgoal="${esc(g.id)}" style="min-height:30px;padding:3px 10px">Entfernen</button></div></div>`}).join(""):'<p class="hint">Noch keine Ziele für diese Saison. Leg los mit einem Vorschlag:</p>';
 const sugg=[["count",50],["species",10],["days",30],["length",100,"Hecht"]].map(([t,v,s])=>`<button class="chip" data-sugg="${t}|${v}|${s||""}">${goalLabel({type:t,target:v,species:s})}</button>`).join("");
 return slimBand("Erfolge",`${done} von ${bs.length} Abzeichen · ${lexCaught} von ${LEX.length} Arten gefangen`)+`<div class="wrap"><div class="sgrid">
 <div class="panel w"><div class="ph2"><div><h2>Saisonziele ${yr}</h2><p class="hint">Der Fortschritt zählt automatisch mit</p></div><button class="btn sm pri" data-act="goal">Ziel hinzufügen</button></div>${goalsHtml}${gl.length<3?`<div class="chips" style="flex-wrap:wrap;margin-top:8px">${sugg}</div>`:""}</div>
 <div class="panel w"><h2>Abzeichen</h2><p class="hint">${done} freigeschaltet</p><div class="badges">${bs.map(b=>`<div class="bd ${b[2]?"":"off"}">${badgeSvg(b[3],b[4])}<b>${b[0]}</b><span>${b[1]}${!b[2]&&b[5]?` · ${b[5]}`:""}</span></div>`).join("")}</div></div>
 <div class="panel w"><h2>Artenliste</h2><p class="hint">Europäische Arten zum Abhaken. Gefangene werden automatisch markiert, tippe für das Lexikon.</p>
 ${SPGROUPS.map(g=>`<div class="grh">${groupName(g)}</div><div class="splist">${LEX.filter(l=>l[2]===g).map(l=>{const c=caught[l[0].toLowerCase()];return `<button class="sp ${c?"on":""}" data-lex="${esc(l[0])}"><span class="ck">${c?ic.check:""}</span><span><b>${esc(l[0])}</b><small>${c?"Erstfang "+fmtD(c.at):"Noch offen"}</small></span></button>`}).join("")}</div>`).join("")}
 ${extra.length?`<div class="grh">Weitere</div><div class="splist">${extra.map(k=>`<div class="sp on"><span class="ck">${ic.check}</span><span><b>${esc(caught[k].species)}</b><small>Erstfang ${fmtD(caught[k].at)}</small></span></div>`).join("")}</div>`:""}</div>
 </div></div>`;
}
/* ---------- days ---------- */
function daysView(){
 const days=fishingDays(),blank=days.filter(d=>!d.catches.length).length;
 const list=days.map(d=>{const dd=new Date(d.date+"T12:00"),s=d.sessions[0],best=d.catches.reduce((a,c)=>(+c.lengthCm||0)>(+a?.lengthCm||0)?c:a,null);
  return `<button class="li" ${s?`data-session="${esc(s.id)}"`:`data-day="${esc(d.date)}"`}><div class="d">${dd.getDate()}<small>${MON[dd.getMonth()]} ${String(dd.getFullYear()).slice(2)}</small></div><div><h3>${esc([...d.spots].join(", ")||"Ohne Spot")}</h3><p>${[d.hours?nf.format(d.hours)+" h":"",[...d.weather].join(", "),[...d.baits].slice(0,3).join(", ")].filter(Boolean).map(esc).join(" · ")||"Keine Details"}</p></div><div class="r ${d.catches.length?"":"sch"}">${d.catches.length?pl(d.catches.length,"Fang","Fänge"):"Schneider"}<small>${best&&best.lengthCm?esc(best.species)+" "+fmtL(best.lengthCm):""}</small></div></button>`}).join("");
 return slimBand("Angeltage",`${pl(days.length,"Angeltag","Angeltage")}, davon ${blank} ohne Fang`,'<button class="bandbtn" data-act="session">Angeltag eintragen</button>')+`<div class="wrap"><p class="note">Trag auch Tage ohne Fang ein. Nur so stimmen Erfolgsquoten, Fänge pro Angeltag und die Prognose. Tage mit Fängen erscheinen automatisch.</p><div class="list">${list||'<p class="loading">Noch keine Angeltage.</p>'}</div></div>`;
}
/* ---------- spots & map ---------- */
function spotsView(){
 const days=fishingDays();
 const rows=spotNames().map(nm=>{const doc=spotDocs().find(s=>s.name===nm),cs=catches().filter(c=>c.spot===nm),dd=days.filter(d=>d.spots.has(nm)),b=cs.reduce((a,c)=>(+c.lengthCm||0)>(+a?.lengthCm||0)?c:a,null),tb=count(cs,"bait")[0];return{nm,doc,cs,dd,b,tb}}).sort((a,b)=>b.cs.length-a.cs.length);
 const withLoc=rows.filter(r=>r.doc&&r.doc.lat!=null).length,geoC=catches().filter(c=>c.lat!=null).length;
 return slimBand("Karte & Spots",`${pl(rows.length,"Spot","Spots")}, ${withLoc} auf der Karte · ${geoC} Fänge mit GPS`,'<button class="bandbtn" data-act="spot">Spot anlegen</button>')+`<div class="wrap">
 <div class="panel" style="margin-top:16px;padding:10px"><div class="map" id="spotmap"></div><p class="hint" style="margin:8px 4px 0">Orange: deine Spots, Größe nach Anzahl Fänge. Grün: einzelne Fänge mit GPS-Standort. Kartendaten © OpenStreetMap.</p></div>
 <div class="grid" style="padding-top:16px">${rows.map(r=>`<div class="card"><div class="cb" style="gap:8px"><div class="ct"><h3>${esc(r.nm)}</h3><span class="size">${r.cs.length}</span></div>
 <div class="meta">${r.doc?.water?`<span>${esc(r.doc.water)}</span>`:""}<span>${pl(r.dd.length,"Angeltag","Angeltage")}</span><span>Quote ${r.dd.length?Math.round(r.dd.filter(d=>d.catches.length).length/r.dd.length*100):0} %</span></div>
 ${r.b?`<div class="meta"><span>Bester: ${esc(r.b.species)} ${fmtL(r.b.lengthCm)}</span>${r.tb?`<span>${ic.hook}${esc(r.tb[0])}</span>`:""}</div>`:""}
 ${r.doc?.notes?`<div class="meta">${esc(r.doc.notes)}</div>`:""}
 <div style="display:flex;gap:8px;flex-wrap:wrap">${r.doc&&r.doc.lat!=null?`<a class="btn sm" href="https://maps.apple.com/?daddr=${+r.doc.lat},${+r.doc.lon}&q=${encodeURIComponent(r.nm)}" target="_blank" rel="noopener">Route</a><button class="btn sm" data-focus="${esc(r.nm)}">Auf Karte zeigen</button>`:""}<button class="btn sm" data-spotedit="${esc(r.nm)}">${r.doc?"Bearbeiten":"Auf Karte setzen"}</button></div></div></div>`).join("")||'<p class="loading">Noch keine Spots. Leg einen an oder trag einen Fang mit Spot ein.</p>'}</div></div>`;
}
const tiles=()=>L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"});
let spotMap=null;
function catchPop(c){const ph=photoRefs(c)[0];return `<div class="mpop">${ph?pimg(ph.pid,"",'class="mpimg"'):`<div class="mpfish">${fishSvg(c.species)}</div>`}<b>${esc(c.species)}${c.lengthCm?" · "+fmtL(c.lengthCm):""}</b><span>${fmtD(c.at)}${fmtT(c.at)?", "+fmtT(c.at)+" Uhr":""}</span>${c.spot?`<span>${esc(c.spot)}</span>`:""}<button class="btn sm" data-open="${esc(c.id)}">Fang öffnen</button></div>`}
function spotPop(s){const cs=sortedCatches().filter(c=>c.spot===s.name);
 return `<div class="mpop"><b>${esc(s.name)}</b><span>${[s.water,pl(cs.length,"Fang","Fänge")].filter(Boolean).map(esc).join(" · ")}</span>${cs.length?`<div class="mplist">${cs.slice(0,8).map(c=>`<button data-open="${esc(c.id)}"><span>${esc(c.species)}${c.lengthCm?" "+fmtL(c.lengthCm):""}</span><small>${fmtD(c.at)}</small></button>`).join("")}${cs.length>8?`<small>und ${cs.length-8} weitere</small>`:""}</div>`:""}<button class="btn sm" data-spotedit="${esc(s.name)}">Spot bearbeiten</button></div>`}
function drawSpotMap(el){
 if(!window.L){el.innerHTML='<p class="loading">Karte offline nicht verfügbar.</p>';return}
 const m=L.map(el,{zoomControl:true,attributionControl:true});maps.push(m);spotMap=m;tiles().addTo(m);
 m.createPane("spots").style.zIndex=610;m.createPane("fish").style.zIndex=620;
 const pts=[];
 // spots first (underneath), catches on top so every catch stays tappable
 spotDocs().filter(s=>s.lat!=null).forEach(s=>{const n=catches().filter(c=>c.spot===s.name).length;L.circleMarker([+s.lat,+s.lon],{pane:"spots",radius:Math.min(18,10+Math.sqrt(n)*2),color:"#fff",weight:2.5,fillColor:"#ff5a1f",fillOpacity:.88}).addTo(m).bindPopup(spotPop(s),{maxWidth:260});pts.push([+s.lat,+s.lon])});
 catches().filter(c=>c.lat!=null).forEach(c=>{L.circleMarker([+c.lat,+c.lon],{pane:"fish",radius:6,color:"#0e3a34",weight:2,fillColor:"#9cc8a8",fillOpacity:1}).addTo(m).bindPopup(catchPop(c),{maxWidth:240});pts.push([+c.lat,+c.lon])});
 if(pts.length)m.fitBounds(pts,{padding:[40,40],maxZoom:14});else{const h=homeLoc();m.setView([h.lat,h.lon],h.name==="Mitte Deutschlands"?6:12)}
}
function miniMap(el,lat,lon,onPick){
 if(!window.L)return null;const m=L.map(el,{zoomControl:true});maps.push(m);tiles().addTo(m);
 let mk=lat!=null?L.marker([lat,lon]).addTo(m):null;m.setView(lat!=null?[lat,lon]:[DEF_LOC.lat,DEF_LOC.lon],lat!=null?14:6);
 if(onPick)m.on("click",e=>{if(mk)mk.setLatLng(e.latlng);else mk=L.marker(e.latlng).addTo(m);onPick(e.latlng.lat,e.latlng.lng)});
 setTimeout(()=>m.invalidateSize(),300);
 return{map:m,clear(){if(mk){m.removeLayer(mk);mk=null}},set(la,lo){if(mk)mk.setLatLng([la,lo]);else mk=L.marker([la,lo]).addTo(m);m.setView([la,lo],15)}};
}
/* ---------- review ---------- */
function reviewView(){
 const ys=[...new Set(catches().map(c=>yearOf(c.at)).filter(y=>!isNaN(y)))].sort((a,b)=>b-a);
 if(!ys.length)return slimBand("Jahresrückblick","Noch keine Fänge");
 if(!ys.includes(+reviewYear))reviewYear=ys[0];
 const yr=+reviewYear,cs=catches().filter(c=>yearOf(c.at)===yr),prev=catches().filter(c=>yearOf(c.at)===yr-1);
 const before=new Set(catches().filter(c=>yearOf(c.at)<yr).map(c=>c.species)),newSp=[...new Set(cs.map(c=>c.species))].filter(s=>!before.has(s));
 const days=fishingDays(cs,sessions().filter(s=>String(s.date).startsWith(String(yr))));
 const longest=[...cs].sort((a,b)=>(+b.lengthCm||0)-(+a.lengthCm||0))[0],heaviest=[...cs].sort((a,b)=>(+b.weightG||0)-(+a.weightG||0))[0];
 const m=Array(12).fill(0);cs.forEach(c=>m[dt(c.at).getMonth()]++);const bm=m.indexOf(Math.max(...m));
 const tot=cs.reduce((a,c)=>a+(+c.lengthCm||0),0),diff=prev.length?Math.round((cs.length-prev.length)/prev.length*100):null;
 const hero=longest&&photoRefs(longest)[0];
 const f=(b,s)=>`<div class="fact"><b>${b}</b><span>${s}</span></div>`;
 return slimBand(`Jahresrückblick ${yr}`,`${pl(cs.length,"Fang","Fänge")} an ${pl(days.length,"Angeltag","Angeltagen")}${diff!=null?`, ${diff>=0?"+":""}${diff} % gegenüber ${yr-1}`:""}`)+`<div class="wrap"><div style="padding-top:16px">${yearChips(yr,"ry")}</div><div class="rv">
 <div class="hero">${hero?pimg(hero.pid):`<div style="position:absolute;inset:0;display:grid;place-items:center;padding:40px 15%">${fishSvg(longest?.species)}</div>`}<div class="cap"><span>Fisch des Jahres</span><b>${longest?esc(longest.species)+" · "+fmtL(longest.lengthCm):"–"}</b><span>${longest?fmtD(longest.at)+(longest.spot?" · "+esc(longest.spot):""):""}</span></div></div>
 <div class="facts">
 ${f(new Set(cs.map(c=>c.species)).size+" Arten",newSp.length?"Neu dabei: "+newSp.map(esc).join(", "):"Keine neuen Arten in diesem Jahr")}
 ${f(heaviest&&heaviest.weightG?fmtW(heaviest.weightG):"–","Schwerster Fisch"+(heaviest&&heaviest.weightG?": "+esc(heaviest.species):""))}
 ${f(m[bm]?MON[bm]:"–",m[bm]?`Stärkster Monat mit ${pl(m[bm],"Fang","Fängen")}`:"")}
 ${f(esc(count(cs,"spot")[0]?.[0]||"–"),"Lieblings-Spot")}
 ${f(esc(count(cs,"bait")[0]?.[0]||"–"),"Erfolgreichster Köder")}
 ${f(nf.format(Math.round(tot)/100)+" m","Alle Fische hintereinander gelegt")}
 ${f(days.filter(d=>!d.catches.length).length+" Schneidertage",`${cs.filter(c=>c.released).length} Fische zurückgesetzt`)}
 </div></div>
 <div class="gal">${cs.flatMap(c=>photoRefs(c).slice(0,1).map(p=>`<button data-open="${esc(c.id)}">${pimg(p.pid,"",'loading="lazy"')}<span>${esc(c.species)}</span></button>`)).slice(0,12).join("")}</div></div>`;
}
/* ---------- lexicon ---------- */
function lexView(){
 const ql=lexQ.toLowerCase(),r=rules();
 const list=LEX.filter(l=>(!lexGroup||l[2]===lexGroup)&&(!ql||(l[0]+" "+l[1]).toLowerCase().includes(ql)));
 return slimBand("Fischarten-Lexikon",`${LEX.length} Arten aus Süßwasser und Meer in Deutschland und Europa`)+`<div class="wrap"><div class="bar"><label class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="lq" type="search" placeholder="Art suchen …" value="${esc(lexQ)}" aria-label="Art suchen"></label></div>
 <div class="chips">${["",...SPGROUPS].map(g=>`<button class="chip" data-lg="${g}" aria-pressed="${lexGroup===g}">${g?groupName(g):"Alle"}</button>`).join("")}</div>
 <div class="lex">${list.map(l=>{const ru=r[l[0]],n=catches().filter(c=>c.species===l[0]).length;return `<button class="lx" data-lex="${esc(l[0])}"><div class="fi">${fishSvg(l[0])}</div><div class="lt"><h3>${esc(l[0])}</h3><i>${esc(l[1])}</i><p>${esc(l[3])} · ${esc(l[5])}</p><p>${n?`<span class="pill ok">${pl(n,"Fang","Fänge")}</span>`:""}${ru?.min?`<span class="pill">Mindestmaß ${ru.min} cm</span>`:""}${ru?.from?`<span class="pill">Schonzeit</span>`:""}</p></div></button>`}).join("")||'<p class="loading">Keine Art gefunden.</p>'}</div></div>`;
}
function openLex(name){
 const l=LEXMAP[String(name).toLowerCase()];if(!l)return;const ru=rules()[l[0]],cs=catches().filter(c=>c.species===l[0]),b=bests()[l[0]];
 const f=(a,v)=>`<div><dt>${a}</dt><dd>${esc(v)}</dd></div>`;
 openSheet(esc(l[0]),`<div style="background:var(--surf);border-radius:16px;padding:16px 30px;margin-bottom:14px;height:150px;display:grid;place-items:center">${fishSvg(l[0])}</div><i style="color:var(--mute)">${esc(l[1])} · ${esc(l[2])}</i><p>${esc(l[6])}</p>
 <dl class="dl">${f("Übliche Größe",l[3])}${f("Maximal",l[4])}${f("Lebensraum",l[5])}${f("Beste Köder",l[7])}${f("Beste Zeit",l[8])}${f("Mindestmaß Bayern",ru?.min?ru.min+" cm":"keins hinterlegt")}${f("Schonzeit Bayern",ru?.from?(ru.from==="01-01"&&ru.to==="12-31"?"ganzjährig":ddmm(ru.from)+"–"+ddmm(ru.to)):"keine hinterlegt")}${f("Deine Fänge",cs.length?`${cs.length}, Bestwert ${b&&b.lengthCm?fmtL(b.lengthCm):"–"}`:"noch keiner")}</dl>
 <p class="note">Werte nach der bayerischen Fischereiverordnung. Bezirk, Verein oder Erlaubnisschein können strengere Regeln haben. Unter „Regeln“ kannst du die Werte anpassen.</p>`);
}
/* ---------- rules ---------- */
function rulesView(){
 const r=rules(),names=[...new Set([...Object.keys(r),...uniq("species")])].sort((a,b)=>a.localeCompare(b,"de")),d=s=>s?s.slice(3)+"."+s.slice(0,2):"";
 return slimBand("Schonzeiten & Mindestmaße","Bayern, nach der Fischereiverordnung (AVBayFiG)",'<button class="bandbtn" data-act="resetrules">Bayerische Werte wiederherstellen</button>')+`<div class="wrap"><p class="note">Beim Eintragen warnt dich das Fangbuch, wenn ein entnommener Fisch unter dem Mindestmaß liegt oder in die Schonzeit fällt. Hinterlegt sind die Werte der bayerischen Fischereiverordnung (Stand 06/2025). Gemessen wird von der Kopfspitze bis zum Ende der zusammengelegten Schwanzflosse. Der Aal ist im Donaugebiet nicht geregelt, Seeforelle gilt nur in Donau- und Rheingebiet. Bezirke (z. B. Mittelfranken) und dein Verein können strengere oder abweichende Regeln haben, verbindlich ist immer dein Erlaubnisschein. Datum als TT.MM, leere Felder bedeuten „keine Regel“.</p>
 <form id="rulesform"><div class="panel" style="margin-top:14px;padding:6px 10px"><div class="scroll"><table><thead><tr><th>Art</th><th>Maß (cm)</th><th>Schonzeit ab</th><th>bis</th></tr></thead><tbody>
 ${names.map(n=>`<tr data-rn="${esc(n)}"><td><b>${esc(n)}</b></td><td><input inputmode="numeric" name="min" value="${r[n]?.min??""}" aria-label="Mindestmaß ${esc(n)}"></td><td><input name="from" placeholder="TT.MM" value="${d(r[n]?.from)}" aria-label="Schonzeit von ${esc(n)}"></td><td><input name="to" placeholder="TT.MM" value="${d(r[n]?.to)}" aria-label="Schonzeit bis ${esc(n)}"></td></tr>`).join("")}
 <tr data-rn=""><td><input name="name" placeholder="Weitere Art" list="dl-sp2" aria-label="Weitere Art"></td><td><input inputmode="numeric" name="min" aria-label="Mindestmaß"></td><td><input name="from" placeholder="TT.MM" aria-label="von"></td><td><input name="to" placeholder="TT.MM" aria-label="bis"></td></tr>
 </tbody></table></div></div><datalist id="dl-sp2">${SPECIES.map(s=>`<option value="${esc(s)}">`).join("")}</datalist>
 <div style="display:flex;justify-content:flex-end;padding-block:14px"><button class="btn pri" type="submit">Regeln speichern</button></div></form></div>`;
}
async function saveRules(e){
 e.preventDefault();const out={};let bad=false;
 const md=v=>{v=String(v||"").trim();if(!v)return"";const m=v.match(/^(\d{1,2})\.(\d{1,2})\.?$/);if(!m||+m[2]<1||+m[2]>12||+m[1]<1||+m[1]>31){bad=true;return""}return String(m[2]).padStart(2,"0")+"-"+String(m[1]).padStart(2,"0")};
 document.querySelectorAll("#rulesform tr[data-rn]").forEach(tr=>{const name=tr.dataset.rn||tr.querySelector("[name=name]")?.value.trim();if(!name)return;const min=num(tr.querySelector("[name=min]").value),from=md(tr.querySelector("[name=from]").value),to=md(tr.querySelector("[name=to]").value);const o={};if(min)o.min=min;if(from&&to){o.from=from;o.to=to}if(Object.keys(o).length)out[name]=o});
 if(bad){toast("Bitte Datum als TT.MM eingeben, z. B. 15.02");return}
 await saveSettings({rules:out,rulesRegion:RULES_REGION});toast("Regeln gespeichert");
}

/* ================= sheets ================= */
function openSheet(title,body,foot){
 closeSheet(true,true);
 const scrim=document.createElement("div");scrim.className="scrim";scrim.dataset.close="";
 const sh=document.createElement("div");sh.className="sheet";sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");
 sh.innerHTML=`<div class="sh"><h2>${title}</h2><button class="x" data-close aria-label="Schließen">${ic.x}</button></div><div class="sbody">${body}</div>${foot?`<div class="sfoot">${foot}</div>`:""}`;
 document.body.append(scrim,sh);document.documentElement.style.overflow="hidden";
 requestAnimationFrame(()=>{scrim.classList.add("on");sh.classList.add("on")});return sh;
}
let sheetMaps=[];
function closeSheet(now,keepForm){
 sheetMaps.forEach(m=>m.remove());sheetMaps=[];
 document.querySelectorAll(".sheet,.scrim").forEach(el=>{if(now){el.remove();return}el.classList.remove("on");setTimeout(()=>el.remove(),260)});
 document.documentElement.style.overflow="";if(keepForm)return;formPhotos.forEach(p=>p.file&&URL.revokeObjectURL(p.url));formPhotos=[];formGeo=null;formMap=null;formAtTouched=false;
}
const opts=(arr,v)=>`<option value="">–</option>`+arr.map(o=>`<option${o===v?" selected":""}>${esc(o)}</option>`).join("")+(v&&!arr.includes(v)?`<option selected>${esc(v)}</option>`:"");
const fld=(id,label,val,o={})=>`<div class="f${o.w?" w":""}"><label for="${id}">${label}</label>${o.unit?`<div class="unit">`:""}<input id="${id}" ${o.type?`type="${o.type}"`:""} ${o.im?`inputmode="${o.im}"`:""} ${o.step?`step="${o.step}"`:""} ${o.list?`list="${o.list}"`:""} value="${esc(val)}" placeholder="${esc(o.ph||"")}" autocomplete="off">${o.unit?`<span>${o.unit}</span></div>`:""}</div>`;
function openForm(c){
 const last=sortedCatches()[0];
 editing=c?{...c}:{id:uid("c_"),kind:"catch",at:nowLocal(),released:false,createdAt:new Date().toISOString()};
 formMap=null;formAtTouched=false;formMetaDone=false;formPhotos=photoRefs(editing).map(r=>({pid:r.pid}));formGeo=editing.lat!=null?{lat:+editing.lat,lon:+editing.lon,acc:editing.acc}:null;
 const e=editing,recent=count(catches(),"species").map(x=>x[0]).slice(0,6);
 const quick=(recent.length?recent:["Hecht","Zander","Barsch","Karpfen","Bachforelle","Brasse"]).map(s=>`<button type="button" data-qs="${esc(s)}">${esc(s)}</button>`).join("");
 const body=`<form id="cf" class="fgrid" novalidate>
 ${!c&&last?`<button type="button" class="quick w" data-act="quickfill"><b>Schnelleintrag:</b> wie zuletzt übernehmen (${esc([last.spot,last.bait,last.method].filter(Boolean).join(" · ")||"Spot, Köder, Ausrüstung")})</button>`:""}
 <p class="note w" style="margin:0">Nur die Fischart ist Pflicht. Leer gelassene Felder wie das Gewicht fließen in keine Statistik ein.</p>
 <div class="f w"><label for="f-sp">Fischart</label><input id="f-sp" list="dl-sp" value="${esc(e.species)}" placeholder="z. B. Hecht" autocomplete="off"><div class="qs">${quick}</div></div>
 ${fld("f-len","Länge",e.lengthCm,{type:"number",im:"decimal",step:"0.5",unit:"cm",ph:"0"})}
 ${fld("f-wt","Gewicht",e.weightG?+(e.weightG/1000).toFixed(3):"",{type:"number",im:"decimal",step:"0.01",unit:"kg",ph:"0,0"})}
 <div class="f w"><label for="f-at">Datum &amp; Uhrzeit</label><input id="f-at" type="datetime-local" value="${esc(e.at)}"></div>
 <div class="w" id="fwarn"></div>
 <div class="geo w"><span id="geotxt">${geoText()}</span><button type="button" class="btn sm" data-act="geo">${ic.loc}Standort</button><button type="button" class="btn sm" data-act="wx">Wetter laden</button></div>
 <div class="f w"><span class="lb">Fotos <small>(bis zu 6)</small></span><div class="thumbs" id="thumbs"></div></div>
 ${fld("f-spot","Gewässer / Spot",e.spot,{list:"dl-spot",ph:"z. B. Altrhein, Steg 3"})}
 <div class="w fmapw"><button type="button" class="btn sm" data-act="fmap">${ic.loc}Spot auf Karte markieren</button><div id="fmapbox" hidden><div class="map sm" id="fmap"></div><p class="hint" style="margin:6px 0 0">Tippe auf einen orangen Spot, um ihn zu übernehmen, oder tippe irgendwo hin, um die Stelle zu markieren. Mit Namen wird sie beim Speichern als neuer Spot angelegt.</p></div></div>
 <div class="w">${fld("f-bait","Köder",e.bait,{list:"dl-bait",ph:"z. B. Gummifisch 12 cm"})}${gearChips("bait","f-bait")}</div>
 <div class="f"><label for="f-me">Methode</label><select id="f-me">${opts(METHODS,e.method)}</select></div>
 ${fld("f-depth","Tiefe",e.depth,{type:"number",im:"decimal",step:"0.1",unit:"m",ph:"–"})}
 <details class="grp" id="grp-gear"${e.rig||e.rod||e.hook?" open":""}><summary>Ausrüstung</summary><div class="fgrid">
 ${[["rod","f-rod","Rute (mit Rolle & Schnur)","z. B. Hechtrute 2,70 m"],["rig","f-rig","Montage","z. B. Texas-Rig"],["hook","f-hook","Haken / Vorfach","z. B. Stahlvorfach"]].map(([k,id,l,ph])=>`<div class="w">${fld(id,l,e[k],{list:"dl-"+k,ph})}${gearChips(k,id)}</div>`).join("")}
 <p class="hint w" style="margin:0">Ausrüstung verwalten unter <button type="button" class="linkbtn" data-v="gear">Equipment</button>.</p></div></details>
 <details class="grp" id="grp-wx"${e.weather||has(e.pressure)?" open":""}><summary>Wetter &amp; Wasser <small id="wxsum">${e.weatherAuto?"automatisch":""}</small></summary><div class="fgrid">
 <div class="f"><label for="f-wx">Wetter</label><select id="f-wx">${opts(WEATHER,e.weather)}</select></div>
 ${fld("f-air","Lufttemperatur",e.airTemp,{type:"number",im:"decimal",step:"0.5",unit:"°C"})}
 ${fld("f-pr","Luftdruck",e.pressure,{type:"number",im:"numeric",step:"1",unit:"hPa",ph:"1013"})}
 ${fld("f-wtmp","Wassertemperatur",e.waterTemp,{type:"number",im:"decimal",step:"0.5",unit:"°C"})}
 ${fld("f-wind","Wind",e.wind,{type:"number",im:"numeric",step:"1",unit:"Bft",ph:"0–12"})}
 <div class="f"><label for="f-wd">Windrichtung</label><select id="f-wd">${opts(WINDDIR,e.windDir)}</select></div>
 </div></details>
 <div class="f w"><label class="tgl" for="f-cr"><span>Zurückgesetzt (Catch &amp; Release)</span><input id="f-cr" type="checkbox"${e.released?" checked":""}></label></div>
 <div class="f w"><label for="f-no">Notizen</label><textarea id="f-no" placeholder="Drill, Stelle, Besonderheiten …">${esc(e.notes)}</textarea></div>
 <datalist id="dl-sp">${[...new Set([...uniq("species"),...SPECIES])].map(s=>`<option value="${esc(s)}">`).join("")}</datalist>
 <datalist id="dl-spot">${spotNames().map(s=>`<option value="${esc(s)}">`).join("")}</datalist>
 ${["bait","rig","rod","hook"].map(k=>`<datalist id="dl-${k}">${[...new Set([...gearDocs(k).map(x=>x.name),...uniq(k)])].map(s=>`<option value="${esc(s)}">`).join("")}</datalist>`).join("")}
 <p class="err f w" id="ferr" hidden></p></form>`;
 openSheet(c?"Fang bearbeiten":"Neuer Fang",body,`<button class="btn" data-close>Abbrechen</button><button class="btn pri" id="saveBtn" form="cf" type="submit">Speichern</button>`);
 drawThumbs();updateWarn();["f-bait","f-rod","f-rig","f-hook"].forEach(markGq);
 if(!c&&lsGet("fb.autogeo","1")==="1")autoGeoWeather();
}
let formMap=null;
function toggleFormMap(){
 const box=$("#fmapbox");if(!box)return;box.hidden=!box.hidden;if(box.hidden)return;
 if(formMap){setTimeout(()=>formMap.map.invalidateSize(),50);return}
 if(!window.L){box.innerHTML='<p class="hint">Karte offline nicht verfügbar.</p>';return}
 const sl=spotLoc($("#f-spot")?.value.trim()),start=formGeo||sl;
 const pick=(la,lo,name)=>{formGeo={lat:la,lon:lo,picked:true};const t=$("#geotxt");
  const sf=$("#f-spot");if(name&&sf)sf.value=name;else if(sf&&!sf.value){const ns=nearestSpot(formGeo,150);if(ns)sf.value=ns.name}
  if(t)t.innerHTML=`<b>Auf Karte markiert:</b> ${la.toFixed(5)}, ${lo.toFixed(5)}`+(sf?.value?` · <b>${esc(sf.value)}</b>`:"");
  doWeather(true)};
 formMap=miniMap($("#fmap"),start?+start.lat:null,start?+start.lon:null,(la,lo)=>pick(la,lo));
 if(!formMap)return;maps.splice(maps.indexOf(formMap.map),1);sheetMaps.push(formMap.map);
 if(!start){const h=homeLoc();formMap.map.setView([h.lat,h.lon],h.name==="Mitte Deutschlands"?6:12)}
 spotDocs().filter(s=>s.lat!=null).forEach(s=>L.circleMarker([+s.lat,+s.lon],{radius:9,color:"#fff",weight:2,fillColor:"#ff5a1f",fillOpacity:.95,bubblingMouseEvents:false}).addTo(formMap.map).bindTooltip(esc(s.name)).on("click",()=>{formMap.set(+s.lat,+s.lon);pick(+s.lat,+s.lon,s.name)}));
}
function geoText(){return formGeo?`<b>GPS:</b> ${formGeo.lat.toFixed(5)}, ${formGeo.lon.toFixed(5)}${formGeo.acc?` (±${formGeo.acc} m)`:""}`:"Standort und Wetter werden automatisch übernommen, wenn du es erlaubst."}
/* ---------- photo metadata (EXIF in JPEG) ---------- */
async function readExif(file){
 try{
  const head=await file.slice(0,262144).arrayBuffer(),v=new DataView(head);
  if(v.byteLength>4&&v.getUint16(0)===0xFFD8){
   let o=2;
   while(o+4<v.byteLength){
    const mk=v.getUint16(o),len=v.getUint16(o+2);
    if(mk===0xFFE1&&v.getUint32(o+4)===0x45786966){const r=parseTiff(v,o+10);if(r)return r}
    if((mk&0xFF00)!==0xFF00||mk===0xFFDA)break;o+=2+len;
   }
  }
  // HEIC/HEIF, PNG, WebP or JPEGs with unusual layout: look for an embedded TIFF block anywhere in the file
  const all=file.size<=40e6?await file.arrayBuffer():head,u=new Uint8Array(all),dv=new DataView(all);
  for(let i=0;i<u.length-8;i++){
   const ii=u[i]===0x49&&u[i+1]===0x49&&u[i+2]===0x2A&&u[i+3]===0,mm=u[i]===0x4D&&u[i+1]===0x4D&&u[i+2]===0&&u[i+3]===0x2A;
   if(!ii&&!mm)continue;
   const pre=i>=6&&u[i-6]===0x45&&u[i-5]===0x78&&u[i-4]===0x69&&u[i-3]===0x66;
   if(!pre&&!/heic|heif|png|webp/i.test(file.type+file.name))continue;
   try{const r=parseTiff(dv,i);if(r)return r}catch(e){}
  }
 }catch(e){}
 return null;
}
function parseTiff(v,t){
 const le=v.getUint16(t)===0x4949,u16=o=>v.getUint16(o,le),u32=o=>v.getUint32(o,le);
 const str=(o,n)=>{let s="";for(let i=0;i<n;i++){const c=v.getUint8(o+i);if(!c)break;s+=String.fromCharCode(c)}return s};
 const rat=o=>{const d=u32(o+4);return d?u32(o)/d:0};
 const ifd=off=>{const out={};if(!off||t+off+2>v.byteLength)return out;const n=u16(t+off);if(n>500)return out;for(let i=0;i<n;i++){const e=t+off+2+i*12,tag=u16(e),type=u16(e+2),cnt=u32(e+4),vo=e+8,big=(type===2&&cnt>4)||(type===5)||(type===10);const at=big?t+u32(vo):vo;if(at+8>v.byteLength)continue;
   if(type===2)out[tag]=str(at,cnt);else if(type===3)out[tag]=u16(at);else if(type===4)out[tag]=u32(at);else if(type===5)out[tag]=Array.from({length:cnt},(_,j)=>rat(at+j*8))}return out};
 const r={},i0=ifd(u32(t+4));
 const ex=i0[0x8769]?ifd(i0[0x8769]):{},gps=i0[0x8825]?ifd(i0[0x8825]):{};
 const dt=ex[0x9003]||ex[0x9004]||i0[0x0132];
 if(dt){const m=dt.match(/(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2})/);if(m&&m[1]!=="0000")r.at=`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}`}
 const dms=a=>Array.isArray(a)&&a.length>=3?a[0]+a[1]/60+a[2]/3600:null;
 let la=dms(gps[2]),lo=dms(gps[4]);
 if(la!=null&&lo!=null&&(la||lo)){if(gps[1]==="S")la=-la;if(gps[3]==="W")lo=-lo;r.lat=la;r.lon=lo}
 return(r.at||r.lat!=null)?r:null;
}
let formAtTouched=false;
let formMetaDone=false;
async function photoMeta(files){
 if(formMetaDone)return;let m=null;for(const f of files){m=await readExif(f);if(m)break}
 if(m)formMetaDone=true;if(!$("#cf"))return;
 if(!m){const t=$("#geotxt");if(t&&!formGeo?.picked)t.innerHTML=`Dieses Foto enthält keine Aufnahmedaten (z. B. Screenshot oder per WhatsApp verschickt). ${formGeo?"Standort vom Handy übernommen.":"Markiere den Spot bei Bedarf auf der Karte."}`;return}
 const isNew=!items.some(x=>x.id===editing?.id),atEl=$("#f-at"),t=$("#geotxt"),done=[];
 const canAt=m.at&&atEl&&isNew&&!formAtTouched&&atEl.value!==m.at;
 const canLoc=m.lat!=null&&!(formGeo&&(formGeo.picked||formGeo.src==="photo"))&&(isNew||!formGeo);
 if(!isNew&&(m.at&&atEl.value!==m.at||m.lat!=null&&formGeo)){
  const b=$("#fwarn");if(b)b.insertAdjacentHTML("afterend",`<div class="w note exifask" style="margin:0">Das Foto enthält ${m.at?"Aufnahmezeit "+fmtD(m.at)+", "+m.at.slice(11)+" Uhr":""}${m.at&&m.lat!=null?" und ":""}${m.lat!=null?"einen Standort":""}. <button type="button" class="linkbtn" data-exif='${esc(JSON.stringify(m))}'>Übernehmen</button></div>`);
 }
 if(canAt){atEl.value=m.at;done.push("Datum & Uhrzeit");updateWarn()}
 if(canLoc){formGeo={lat:m.lat,lon:m.lon,src:"photo"};done.push("Ort");const ns=nearestSpot(formGeo);const sf=$("#f-spot");if(ns&&sf&&!sf.value)sf.value=ns.name;
  if(t)t.innerHTML=`<b>Ort aus Foto:</b> ${m.lat.toFixed(5)}, ${m.lon.toFixed(5)}`+(ns?` · nahe <b>${esc(ns.name)}</b>`:"")}
 if(canAt&&m.lat==null&&t&&!(formGeo&&formGeo.picked))t.innerHTML=`Das Foto hat keinen Ort gespeichert. Markiere den Spot auf der Karte, falls du nicht mehr am Wasser bist.`;
 if(done.length){toast(done.join(" und ")+" aus dem Foto übernommen");if(formGeo||spotLoc($("#f-spot")?.value.trim()))doWeather(true)}
}
function applyExif(m){const atEl=$("#f-at");if(m.at&&atEl){atEl.value=m.at;updateWarn()}
 if(m.lat!=null){formGeo={lat:m.lat,lon:m.lon,src:"photo"};const t=$("#geotxt");if(t)t.innerHTML=`<b>Ort aus Foto:</b> ${m.lat.toFixed(5)}, ${m.lon.toFixed(5)}`}
 document.querySelectorAll(".exifask").forEach(e=>e.remove());doWeather(true);toast("Aus dem Foto übernommen")}
async function doGeo(silent){
 if(silent&&formGeo&&(formGeo.picked||formGeo.src==="photo"))return formGeo;
 const t=$("#geotxt");if(t)t.textContent="Standort wird bestimmt …";
 try{const p=await getPos();if(!$("#cf"))return null;if(silent&&formGeo&&(formGeo.picked||formGeo.src==="photo"))return formGeo;formGeo=p;lsSet("fb.lastpos",JSON.stringify({lat:+p.lat.toFixed(3),lon:+p.lon.toFixed(3)}));
  const ns=nearestSpot(p);const sf=$("#f-spot");if(ns&&sf&&!sf.value)sf.value=ns.name;
  if(t)t.innerHTML=geoText()+(ns?` · nahe <b>${esc(ns.name)}</b>`:"");return p}
 catch(e){if(t)t.textContent=e.message+". Du kannst Spot und Wetter auch selbst eintragen.";if(!silent)toast(e.message);return null}
}
async function doWeather(silent){
 const at=$("#f-at")?.value||nowLocal(),loc=formGeo||spotLoc($("#f-spot")?.value.trim());
 if(!loc){if(!silent)toast("Kein Standort: erst Standort bestimmen oder einen Spot mit Koordinaten wählen");return}
 const s=$("#wxsum");if(s)s.textContent="lädt …";
 try{const w=await fetchWeather(loc.lat,loc.lon,at);if(!$("#cf"))return;
  const set=(id,v)=>{const el=$(id);if(el&&v!=null)el.value=v};
  set("#f-wx",w.weather);set("#f-air",w.airTemp);set("#f-pr",w.pressure);set("#f-wind",w.wind);set("#f-wd",w.windDir);
  editing.pressureTrend=w.pressureTrend;editing.weatherAuto=true;
  if(s)s.textContent=`automatisch: ${w.weather}, ${nf.format(w.airTemp)} °C, ${w.pressure} hPa ${trendLabel(w.pressureTrend)}`;
  if(!silent)toast("Wetter übernommen");
 }catch(e){if(s)s.textContent="";if(!silent)toast(navigator.onLine?e.message:"Offline: Wetter später über „Wetter laden“ nachtragen")}
}
async function autoGeoWeather(){const p=await doGeo(true);if(p||spotLoc($("#f-spot")?.value.trim()))await doWeather(true)}
function drawThumbs(){
 const t=$("#thumbs");if(!t)return;
 t.innerHTML=formPhotos.map((p,i)=>`<div>${p.url?`<img src="${esc(p.url)}" alt="">`:pimg(p.pid)}<button type="button" data-rmph="${i}" aria-label="Foto entfernen">${ic.x}</button></div>`).join("")+(formPhotos.length<6?`<label class="addph">${ic.cam}<span>Foto</span><input id="f-ph" type="file" accept="image/*" multiple></label>`:"");
}
function updateWarn(){const b=$("#fwarn");if(!b)return;const w=$("#f-cr").checked?[]:ruleWarn($("#f-sp").value.trim(),num($("#f-len").value),$("#f-at").value);b.innerHTML=w.length?`<div class="warnbox"><b>Achtung:</b> ${w.map(esc).join(" · ")}. Nach den hinterlegten Regeln müsste dieser Fisch zurückgesetzt werden.</div>`:""}
function quickFill(){
 const l=sortedCatches()[0];if(!l)return;
 const set=(id,v)=>{const el=$(id);if(el&&has(v))el.value=v};
 set("#f-spot",l.spot);set("#f-bait",l.bait);set("#f-me",l.method);set("#f-rig",l.rig);set("#f-rod",l.rod);set("#f-hook",l.hook);set("#f-depth",l.depth);
 if(dayKey(l.at)===dayKey(nowLocal())&&!$("#f-pr").value){set("#f-wx",l.weather);set("#f-air",l.airTemp);set("#f-pr",l.pressure);set("#f-wtmp",l.waterTemp);set("#f-wind",l.wind);set("#f-wd",l.windDir)}
 if(l.rig||l.rod)$("#grp-gear").open=true;["f-bait","f-rod","f-rig","f-hook"].forEach(markGq);
 toast("Vom letzten Fang übernommen");
}
async function submitForm(ev){
 ev.preventDefault();
 const v=id=>$(id).value.trim(),n=id=>num(v(id)),err=$("#ferr");
 if(!v("#f-sp")){err.textContent="Bitte gib eine Fischart an.";err.hidden=false;$("#f-sp").focus();return}
 const btn=$("#saveBtn");btn.disabled=true;btn.textContent="Speichern …";
 try{
  const wt=n("#f-wt");
  const c={...editing,kind:"catch",species:v("#f-sp"),lengthCm:n("#f-len")>0?n("#f-len"):undefined,weightG:wt>0?Math.round(wt*1000):undefined,at:v("#f-at")||nowLocal(),spot:v("#f-spot"),bait:v("#f-bait"),method:v("#f-me"),depth:n("#f-depth"),rig:v("#f-rig"),rod:v("#f-rod"),hook:v("#f-hook"),weather:v("#f-wx"),airTemp:n("#f-air"),pressure:n("#f-pr"),waterTemp:n("#f-wtmp"),wind:n("#f-wind"),windDir:v("#f-wd"),released:$("#f-cr").checked,notes:$("#f-no").value.trim()};
  if(formGeo){c.lat=+formGeo.lat.toFixed(6);c.lon=+formGeo.lon.toFixed(6);if(formGeo.acc)c.acc=formGeo.acc;else delete c.acc}
  if(formGeo?.picked&&c.spot){const sd=spotDocs().find(x=>x.name===c.spot);if(!sd)await saveDoc({id:uid("p_"),kind:"spot",name:c.spot,lat:c.lat,lon:c.lon});else if(sd.lat==null)await saveDoc({...sd,lat:c.lat,lon:c.lon})}
  const old=photoRefs(editing),refs=[];
  for(const p of formPhotos){if(p.file){const b=await shrink(p.file,1600,.84);refs.push({pid:await addPhoto(b)})}else refs.push({pid:p.pid})}
  c.photos=refs;
  for(const o of old)if(!refs.some(r=>r.pid===o.pid))await removePhoto(o.pid);
  const isNew=!items.some(x=>x.id===c.id);
  await saveDoc(c);closeSheet();
  const w=c.released?[]:ruleWarn(c.species,c.lengthCm,c.at);
  toast(w.length?"Gespeichert. Achtung: "+w[0]:isNew?"Petri Heil! Fang gespeichert.":"Änderungen gespeichert");
 }catch(e){err.textContent="Speichern fehlgeschlagen. Bitte versuch es noch einmal.";err.hidden=false;btn.disabled=false;btn.textContent="Speichern"}
}
function openDetail(id){
 const c=items.find(x=>x.id===id);if(!c)return;
 const ph=photoRefs(c),pb=bests()[c.species],mo=moon(dt(c.at)),loc=(c.lat!=null?{lat:+c.lat,lon:+c.lon}:spotLoc(c.spot))||DEF_LOC,st=sun(dt(c.at),loc.lat,loc.lon);
 const f=(l,v)=>v||v===0?`<div><dt>${l}</dt><dd>${v}</dd></div>`:"";
 const w=c.released?[]:ruleWarn(c.species,c.lengthCm,c.at);
 const body=`${ph.length?`<div class="car">${ph.map((p,i)=>`<button data-lbc="${esc(c.id)}|${i}">${pimg(p.pid,"Foto "+(i+1))}${ph.length>1?`<span>${i+1}/${ph.length}</span>`:""}</button>`).join("")}</div>`:""}
 <div class="dh"><h3>${esc(c.species)}${pb&&pb.id===c.id&&c.lengthCm?'<span class="pb">PB</span>':""}</h3><span class="size" style="font-size:34px">${c.lengthCm?fmtL(c.lengthCm):""}</span></div>
 ${w.length?`<div class="warnbox" style="margin-top:10px"><b>Regel:</b> ${w.map(esc).join(" · ")}</div>`:""}
 <dl class="dl">${f("Gewicht",c.weightG?fmtW(c.weightG):"")}${f("Datum",fmtD(c.at)+(fmtT(c.at)?", "+fmtT(c.at)+" Uhr":""))}${f("Spot",esc(c.spot))}${f("Köder",esc(c.bait))}${f("Methode",esc(c.method))}${f("Tiefe",has(c.depth)?nf.format(c.depth)+" m":"")}${f("Montage",esc(c.rig))}${f("Rute",esc(c.rod))}${f("Rolle",esc(c.reel))}${f("Schnur",esc(c.line))}${f("Haken / Vorfach",esc(c.hook))}${f("Wetter",esc(c.weather))}${f("Luft",has(c.airTemp)?nf.format(c.airTemp)+" °C":"")}${f("Luftdruck",has(c.pressure)?c.pressure+" hPa"+(has(c.pressureTrend)?", "+trendLabel(c.pressureTrend):""):"")}${f("Wind",has(c.wind)?c.wind+" Bft"+(c.windDir?" aus "+esc(c.windDir):""):"")}${f("Wasser",has(c.waterTemp)?nf.format(c.waterTemp)+" °C":"")}${f("Mond",mo.em+" "+mo.name)}${st?f("Sonne",`${fmtHM(st.rise)}–${fmtHM(st.set)}`):""}${f("Verbleib",c.released?"Zurückgesetzt":"Entnommen")}</dl>
 ${c.notes?`<div class="notes">${esc(c.notes)}</div>`:""}
 ${c.lat!=null?`<div class="map sm" id="dmap" style="margin-top:14px"></div><p class="hint" style="margin:6px 0 0;font-size:13px;color:var(--mute)">GPS ${(+c.lat).toFixed(5)}, ${(+c.lon).toFixed(5)} · <a href="https://maps.apple.com/?daddr=${+c.lat},${+c.lon}" target="_blank" rel="noopener">Route dorthin</a></p>`:""}
 <div id="cfm"></div>`;
 openSheet(fmtD(c.at),body,`<button class="btn dng" data-del="${esc(c.id)}">Löschen</button><button class="btn pri" data-edit="${esc(c.id)}">Bearbeiten</button>`);
 if(c.lat!=null){const el=$("#dmap");setTimeout(()=>{const mm=miniMap(el,+c.lat,+c.lon);if(mm){maps.splice(maps.indexOf(mm.map),1);sheetMaps.push(mm.map)}},50)}
}
let sessMap=null,sessWxT=null;
function openSession(s,date){
 const e=s?{...s}:{id:uid("s_"),kind:"session",date:date||nowLocal().slice(0,10),createdAt:new Date().toISOString()};editing=e;
 const dc=catches().filter(c=>dayKey(c.at)===e.date);
 openSheet(s?"Angeltag bearbeiten":"Angeltag eintragen",`<form id="sf" class="fgrid" novalidate>
 <div class="f"><label for="s-date">Datum</label><input id="s-date" type="date" value="${esc(e.date)}"></div>
 ${fld("s-h","Dauer",e.hours,{type:"number",im:"decimal",step:"0.5",unit:"Std.",ph:"z. B. 4"})}
 <div class="f"><label for="s-from">Von <small>(optional)</small></label><input id="s-from" type="time" value="${esc(e.from)}"></div>
 <div class="f"><label for="s-to">Bis <small>(optional)</small></label><input id="s-to" type="time" value="${esc(e.to)}"></div>
 ${fld("s-spot","Gewässer / Spot",e.spot,{list:"dl-spot",ph:"Wo warst du?",w:1})}
 <div class="w"><span class="lb">Ungefähre Stelle <small>(erscheint nicht auf der Fangkarte)</small></span><div class="map sm" id="smap"></div>
 <div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-act="sgeo">${ic.loc}Aktueller Standort</button><button type="button" class="btn sm" data-act="sclr" id="sclr"${e.lat!=null?"":" hidden"}>Stelle entfernen</button><span style="font-size:13px;color:var(--mute)" id="sllt">${e.lat!=null?"Stelle gesetzt":"oder auf die Karte tippen"}</span></div></div>
 <div class="geo w"><span id="swxsum">${e.weatherAuto?esc(sessionWxText(e))||"automatisch":"Wetter wird automatisch geladen, sobald Stelle und Datum feststehen."}</span><button type="button" class="btn sm" data-act="swx">Wetter laden</button></div>
 <div class="f"><label for="s-wx">Wetter</label><select id="s-wx">${opts(WEATHER,e.weather)}</select></div>
 ${fld("s-pr","Luftdruck",e.pressure,{type:"number",im:"numeric",unit:"hPa"})}
 ${fld("s-air","Lufttemperatur",e.airTemp,{type:"number",im:"decimal",unit:"°C"})}
 ${fld("s-wind","Wind",e.wind,{type:"number",im:"numeric",step:"1",unit:"Bft",ph:"0–12"})}
 <div class="f"><label for="s-wd">Windrichtung</label><select id="s-wd">${opts(WINDDIR,e.windDir)}</select></div>
 ${fld("s-wtmp","Wassertemperatur",e.waterTemp,{type:"number",im:"decimal",unit:"°C"})}
 ${fld("s-baits","Eingesetzte Köder",e.baits,{ph:"Mit Komma trennen",w:1})}
 <div class="f w"><label for="s-no">Notizen</label><textarea id="s-no" placeholder="Bedingungen, Beobachtungen …">${esc(e.notes)}</textarea></div>
 <p class="note w" style="margin:0">${dc.length?`An diesem Tag: ${pl(dc.length,"Fang","Fänge")}.`:"Kein Fang an diesem Tag, wird als Schneidertag gezählt."}</p>
 <datalist id="dl-spot">${spotNames().map(x=>`<option value="${esc(x)}">`).join("")}</datalist><div id="cfm" class="w"></div></form>`,
 `${s?`<button class="btn dng" data-del="${esc(e.id)}">Löschen</button>`:`<button class="btn" data-close>Abbrechen</button>`}<button class="btn pri" form="sf" type="submit">Speichern</button>`);
 setTimeout(()=>{
  const el=$("#smap");if(!el)return;
  sessMap=miniMap(el,e.lat!=null?+e.lat:null,e.lon!=null?+e.lon:null,(la,lo)=>setSessLoc(la,lo,false));
  if(!sessMap)return;maps.splice(maps.indexOf(sessMap.map),1);sheetMaps.push(sessMap.map);
  if(e.lat==null){const sl=spotLoc(e.spot);const h=sl||homeLoc();sessMap.map.setView([h.lat,h.lon],sl?14:h.name==="Mitte Deutschlands"?6:11)}
 },50);
}
function setSessLoc(la,lo,move){
 if(!editing||editing.kind!=="session")return;
 if(la==null){delete editing.lat;delete editing.lon}else{editing.lat=+la.toFixed(5);editing.lon=+lo.toFixed(5);if(move)sessMap?.set(la,lo)}
 const c=$("#sclr");if(c)c.hidden=la==null;const t=$("#sllt");if(t)t.textContent=la==null?"Stelle entfernt":"Stelle gesetzt";
 if(la==null)sessMap?.clear();
 sessWxSoon();
}
const sessLoc=()=>editing?.lat!=null?{lat:+editing.lat,lon:+editing.lon}:spotLoc($("#s-spot")?.value.trim());
function sessWxSoon(){
 clearTimeout(sessWxT);if(!$("#sf")||!sessLoc())return;
 // only refresh automatically if the weather came from the service or is still empty
 if(!editing.weatherAuto&&($("#s-wx").value||$("#s-pr").value||$("#s-air").value))return;
 sessWxT=setTimeout(()=>doSessWeather(true),500);
}
async function doSessWeather(silent){
 const loc=sessLoc(),s=$("#swxsum");
 if(!loc){if(!silent)toast("Setz erst die Stelle auf der Karte oder wähle einen Spot mit Koordinaten");return}
 const date=$("#s-date").value;if(!date)return;
 if(s)s.textContent="Wetter lädt …";
 try{const w=await fetchSessionWeather(loc.lat,loc.lon,date,$("#s-from").value,$("#s-to").value,num($("#s-h").value));if(!$("#sf"))return;
  const set=(id,v)=>{const el=$(id);if(el&&v!=null)el.value=v};
  set("#s-wx",w.weather);set("#s-air",w.airTemp);set("#s-pr",w.pressure);set("#s-wind",w.wind);set("#s-wd",w.windDir);
  Object.assign(editing,w);
  editing.weatherAuto=true;if(s)s.textContent="automatisch: "+sessionWxText({...editing,...w});
  if(!silent)toast("Wetter übernommen");
 }catch(er){if(s)s.textContent=navigator.onLine?er.message:"Offline: Wetter später über „Wetter laden“ nachtragen";if(!silent)toast(navigator.onLine?er.message:"Offline")}
}
function sessTimes(changed){
 // keep Von / Bis / Dauer consistent
 const a=hm($("#s-from").value),b=hm($("#s-to").value),h=num($("#s-h").value);
 if(a!=null&&b!=null&&changed!=="s-h"){let d=b-a;if(d<=0)d+=1440;$("#s-h").value=Math.round(d/30)/2}
 else if(a!=null&&b==null&&h>0)$("#s-to").value=hmStr(a+h*60);
 else if(a!=null&&b!=null&&changed==="s-h"&&h>0)$("#s-to").value=hmStr(a+h*60);
}
async function submitSession(ev){
 ev.preventDefault();const v=id=>$(id).value.trim(),n=id=>num(v(id));
 const s={...editing,date:v("#s-date")||nowLocal().slice(0,10),hours:n("#s-h"),from:v("#s-from"),to:v("#s-to"),spot:v("#s-spot"),weather:v("#s-wx"),pressure:n("#s-pr"),airTemp:n("#s-air"),wind:n("#s-wind"),windDir:v("#s-wd"),waterTemp:n("#s-wtmp"),baits:v("#s-baits"),notes:$("#s-no").value.trim()};
 if(!s.from)delete s.from;if(!s.to)delete s.to;
 if(s.weatherAuto&&(s.weather!==editing.weather&&editing.weather!=null||s.pressure!==editing.pressure&&editing.pressure!=null))s.weatherAuto=false;
 clearTimeout(sessWxT);await saveDoc(s);closeSheet();toast("Angeltag gespeichert");
}
let pickMap=null;
function openSpot(name){
 const d=spotDocs().find(s=>s.name===name);const e=d?{...d}:{id:uid("p_"),kind:"spot",name:name||""};editing=e;
 openSheet(d?"Spot bearbeiten":"Spot anlegen",`<form id="pf" class="fgrid" novalidate>
 ${fld("p-name","Name",e.name,{w:1,ph:"z. B. Altrhein, Steg 3"})}
 <div class="f"><label for="p-water">Gewässertyp</label><select id="p-water">${opts(WATERS,e.water)}</select></div>
 ${fld("p-ll","Koordinaten",e.lat!=null?`${e.lat}, ${e.lon}`:"",{ph:"52.5200, 13.4050"})}
 <div class="w"><div class="map sm" id="pmap"></div><div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap"><button type="button" class="btn sm" data-act="spotgeo">${ic.loc}Aktueller Standort</button><span style="font-size:13px;color:var(--mute)">oder auf die Karte tippen</span></div></div>
 <div class="f w"><label for="p-no">Notizen</label><textarea id="p-no" placeholder="Zufahrt, Parken, Tiefen, Erlaubnisschein …">${esc(e.notes)}</textarea></div><p class="err f w" id="perr" hidden></p><div id="cfm" class="w"></div></form>`,
 `${d?`<button class="btn dng" data-del="${esc(e.id)}">Löschen</button>`:`<button class="btn" data-close>Abbrechen</button>`}<button class="btn pri" form="pf" type="submit">Speichern</button>`);
 setTimeout(()=>{pickMap=miniMap($("#pmap"),e.lat!=null?+e.lat:null,e.lon!=null?+e.lon:null,(la,lo)=>{$("#p-ll").value=`${la.toFixed(5)}, ${lo.toFixed(5)}`});if(pickMap){maps.splice(maps.indexOf(pickMap.map),1);sheetMaps.push(pickMap.map)}},50);
}
async function submitSpot(ev){
 ev.preventDefault();const name=$("#p-name").value.trim(),err=$("#perr");
 if(!name){err.textContent="Bitte gib einen Namen an.";err.hidden=false;return}
 if(editing.name!==name&&spotDocs().some(s=>s.name===name&&s.id!==editing.id)){err.textContent="Diesen Spot gibt es schon.";err.hidden=false;return}
 const ll=$("#p-ll").value.trim();let lat,lon;
 if(ll){const m=ll.replace(/[°NE]/gi,"").match(/(-?\d+(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d+(?:[.,]\d+)?)/);if(!m||Math.abs(num(m[1]))>90||Math.abs(num(m[2]))>180){err.textContent="Koordinaten bitte als „52.52, 13.40“ eingeben.";err.hidden=false;return}lat=num(m[1]);lon=num(m[2])}
 const p={...editing,name,water:$("#p-water").value,lat,lon,notes:$("#p-no").value.trim()};
 if(lat==null){delete p.lat;delete p.lon}
 const oldName=editing.name;await saveDoc(p);
 if(oldName&&oldName!==name)for(const c of items.filter(c=>(isCatch(c)||c.kind==="session")&&c.spot===oldName))await saveDoc({...c,spot:name});
 closeSheet();toast("Spot gespeichert");
}
function openGoal(pre){
 const yr=new Date().getFullYear();editing={id:uid("g_"),year:yr};
 const spp=[...new Set([...uniq("species"),...SPECIES])];
 openSheet("Saisonziel",`<form id="gf" class="fgrid" novalidate>
 <div class="f w"><label for="g-type">Ziel</label><select id="g-type">${Object.entries(GOALTYPES).map(([k,l])=>`<option value="${k}"${pre?.type===k?" selected":""}>${k==="length"?"Fisch einer Art mit Mindestlänge":k==="speciesCount"?"Anzahl Fänge einer Art":"Anzahl "+l}</option>`).join("")}</select></div>
 <div class="f" id="g-spw"><label for="g-sp">Fischart</label><select id="g-sp">${spp.map(s=>`<option${pre?.species===s?" selected":""}>${esc(s)}</option>`).join("")}</select></div>
 ${fld("g-t","Zielwert",pre?.target||"",{type:"number",im:"numeric",ph:"z. B. 50"})}
 <p class="note w" style="margin:0">Gilt für die Saison ${yr}. Der Fortschritt wird automatisch berechnet.</p></form>`,
 `<button class="btn" data-close>Abbrechen</button><button class="btn pri" form="gf" type="submit">Ziel speichern</button>`);
 const upd=()=>{$("#g-spw").hidden=!["length","speciesCount"].includes($("#g-type").value)};upd();$("#g-type").addEventListener("change",upd);
}
async function submitGoal(ev){
 ev.preventDefault();const t=num($("#g-t").value);if(!t||t<=0){toast("Bitte einen Zielwert eingeben");return}
 const type=$("#g-type").value,g={id:editing.id,year:editing.year,type,target:t};if(["length","speciesCount"].includes(type))g.species=$("#g-sp").value;
 await saveSettings({goals:[...goalsList(),g]});closeSheet();toast("Ziel gespeichert");
}
function openMore(){
 const it=(v,t,s,svg)=>`<button data-v="${v}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${svg}</svg><span>${t}<small>${s}</small></span></button>`;
 openSheet("Mehr",`<div class="menu">
 ${it("forecast","Prognose","Beste Zeit heute und die nächsten 7 Tage",'<path d="M3 17l5-6 4 4 4-7 5 9"/>')}
 ${it("goals","Erfolge & Ziele","Abzeichen, Saisonziele, Artenliste",'<path d="M8 4h8v5a4 4 0 0 1-8 0zM12 13v4M8 20h8"/>')}
 ${it("spots","Karte & Spots","Spots und Fänge auf der Karte",'<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>')}
 ${it("gear","Equipment","Köder, Ruten, Rollen, Schnüre",'<path d="M6 3v12a4 4 0 0 0 8 0v-2"/><path d="M14 13l3-3M6 3l12 0"/>')}
 ${it("days","Angeltage","Auch Tage ohne Fang erfassen",'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>')}
 ${it("review","Jahresrückblick","Deine Saison auf einen Blick",'<path d="M4 4h16v16H4zM4 9h16M9 4v16"/>')}
 ${it("lexicon","Fischarten-Lexikon",LEX.length+" Arten aus Deutschland und Europa",'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5"/>')}
 ${it("rules","Schonzeiten & Mindestmaße","Regeln mit Warnung beim Eintragen",'<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/>')}
 <button data-act="account">${ic.cloud}<span>Konto & Sync<small>${session?"Angemeldet":"Zwischen iPhone und Desktop synchronisieren"}</small></span></button>
 </div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn sm" data-act="export">Export (CSV)</button><button class="btn sm" data-act="backup">Backup (ohne Fotos)</button><button class="btn sm" data-act="backupfull">Backup mit Fotos</button><button class="btn sm" data-act="import">Backup laden</button>${items.some(c=>c.demo)?'<button class="btn sm" data-act="cleardemo">Beispieldaten entfernen</button>':""}</div>`);
}
function acctState(){
 if(!cfg())return`<p class="note" style="margin-top:0"><b>Sync ist noch nicht eingerichtet.</b> Deine Daten liegen nur auf diesem Gerät.</p>`;
 if(!sb)return`<p class="note" style="margin-top:0"><b>Sync nicht verfügbar.</b> ${esc(syncErr||"Bitte mit Internet neu laden.")}</p>`;
 if(!session)return"";
 return `<p class="note" style="margin-top:0">Angemeldet als <b>${esc(session.user.email)}</b>.<br>${syncing?"Synchronisiert gerade …":lastSyncAt?`Zuletzt synchronisiert um ${lastSyncAt.toLocaleTimeString("de-DE",{hour:"2-digit",minute:"2-digit"})} Uhr.`:"Noch nicht synchronisiert."}${syncErr?`<br><span class="err">Fehler: ${esc(syncErr)}</span>`:""}</p>`;
}
function openAccount(){
 const c=cfg();
 const login=c&&sb&&!session?`<form id="af" class="fgrid" novalidate><div class="f w"><label for="a-mail">E-Mail</label><input id="a-mail" type="email" autocomplete="username" inputmode="email"></div><div class="f w"><label for="a-pw">Passwort</label><input id="a-pw" type="password" autocomplete="current-password" minlength="6"></div><p class="err f w" id="aerr" hidden></p><div class="w" style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn pri" type="submit" data-mode="in">Anmelden</button><button class="btn" type="button" data-act="signup">Konto erstellen</button></div></form><p class="note">Melde dich auf iPhone und Desktop mit demselben Konto an. Einträge, die du schon auf diesem Gerät gemacht hast, werden beim ersten Anmelden hochgeladen.</p>`:"";
 const loggedIn=session?`<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="btn pri" data-act="syncnow">Jetzt synchronisieren</button><button class="btn" data-act="signout">Abmelden</button></div>`:"";
 const setup=!c||!c.fixed?`<details class="grp" style="margin-top:14px"${!c?" open":""}><summary>Supabase verbinden</summary><div class="fgrid">${fld("c-url","Project URL",c?.url||"",{w:1,ph:"https://xyz.supabase.co"})}${fld("c-key","Anon / Publishable Key",c?.key||"",{w:1})}<div class="w" style="padding-bottom:14px"><button class="btn sm" data-act="savecfg">Verbinden</button></div></div></details>`:"";
 openSheet("Konto & Sync",`<div id="acctstate">${acctState()}</div>${login}${loggedIn}${setup}
 <label class="tgl" for="a-geo" style="margin-top:14px"><span>Standort und Wetter bei neuem Fang automatisch übernehmen</span><input id="a-geo" type="checkbox"${lsGet("fb.autogeo","1")==="1"?" checked":""}></label>
 <p class="note"><b>Als App installieren:</b> In Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“. Danach startet das Fangbuch wie eine App und funktioniert auch offline.</p>`);
}
async function doAuth(mode){
 const mail=$("#a-mail").value.trim(),pw=$("#a-pw").value,err=$("#aerr");err.hidden=true;
 if(!mail||pw.length<6){err.textContent="Bitte E-Mail und ein Passwort mit mindestens 6 Zeichen eingeben.";err.hidden=false;return}
 try{
  const r=mode==="up"?await sb.auth.signUp({email:mail,password:pw}):await sb.auth.signInWithPassword({email:mail,password:pw});
  if(r.error)throw r.error;
  if(mode==="up"&&!r.data.session){err.textContent="Konto erstellt. Bitte bestätige die E-Mail und melde dich dann an.";err.hidden=false;return}
  session=r.data.session;closeSheet();toast("Angemeldet. Daten werden synchronisiert.");sync();render();
 }catch(e){err.textContent=/invalid login/i.test(e.message||"")?"E-Mail oder Passwort stimmt nicht.":/already registered/i.test(e.message||"")?"Diese E-Mail hat schon ein Konto. Bitte anmelden.":(e.message||"Anmeldung fehlgeschlagen");err.hidden=false}
}
/* ---------- lightbox ---------- */
function lightbox(list,start){
 document.querySelector(".lbox")?.remove();
 const lb=document.createElement("div");lb.className="lbox";lb.setAttribute("role","dialog");lb.setAttribute("aria-label","Fotos");
 lb.innerHTML=`<button class="lbx" data-lbclose aria-label="Schließen">${ic.x}</button>${list.length>1?'<button class="lbn p" data-lbstep="-1" aria-label="Zurück">‹</button><button class="lbn n" data-lbstep="1" aria-label="Weiter">›</button>':""}<div class="lbs">${list.map(p=>`<figure>${pimg(p.pid)}<figcaption>${esc(p.cap)}</figcaption></figure>`).join("")}</div>`;
 document.body.append(lb);const s=lb.querySelector(".lbs");requestAnimationFrame(()=>s.scrollTo({left:s.clientWidth*start}));
}
const lbStep=d=>{const s=$(".lbs");if(s)s.scrollBy({left:d*s.clientWidth,behavior:"smooth"})};
const capOf=c=>[c.species,c.lengthCm?fmtL(c.lengthCm):"",fmtD(c.at)].filter(Boolean).join(" · ");

/* ================= export & import ================= */
async function saveFile(name,data,type){
 const blob=new Blob([data],{type});
 try{const file=new File([blob],name,{type});if(navigator.canShare&&navigator.canShare({files:[file]})&&/iPhone|iPad|Android/i.test(navigator.userAgent)){await navigator.share({files:[file],title:name});return}}catch(e){if(e&&e.name==="AbortError")return}
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},3000);
}
function exportCsv(){
 const cols=[["Datum","at"],["Art","species"],["Länge (cm)","lengthCm"],["Gewicht (g)","weightG"],["Spot","spot"],["Breite","lat"],["Länge (Geo)","lon"],["Köder","bait"],["Methode","method"],["Montage","rig"],["Rute","rod"],["Rolle","reel"],["Schnur","line"],["Haken","hook"],["Tiefe (m)","depth"],["Wetter","weather"],["Luft (°C)","airTemp"],["Luftdruck (hPa)","pressure"],["Druck 3h (hPa)","pressureTrend"],["Wind (Bft)","wind"],["Windrichtung","windDir"],["Wasser (°C)","waterTemp"],["Zurückgesetzt","released"],["Notizen","notes"]];
 const cell=v=>{v=v==null?"":typeof v==="boolean"?(v?"ja":"nein"):String(v);if(/^[=+\-@]/.test(v)&&isNaN(+v))v="'"+v;return/[";\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
 saveFile("fangbuch.csv","﻿"+[cols.map(c=>c[0]).join(";"),...sortedCatches().map(c=>cols.map(k=>cell(c[k[1]])).join(";"))].join("\n"),"text/csv");
}
function backup(){saveFile(`fangbuch-backup-${nowLocal().slice(0,10)}.json`,JSON.stringify({app:"fangbuch",v:3,items},null,1),"application/json")}
const blobToData=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(b)});
async function backupFull(){
 toast("Backup mit Fotos wird erstellt …");
 const out=[];for(const it of items){const c={...it};if(Array.isArray(it.photos)){c.photos=[];for(const p of it.photos){const b=await DB.get("photos",p.pid);c.photos.push(b?{pid:p.pid,data:await blobToData(b)}:{pid:p.pid})}}out.push(c)}
 saveFile(`fangbuch-backup-mit-fotos-${nowLocal().slice(0,10)}.json`,JSON.stringify({app:"fangbuch",v:3,photos:true,items:out}),"application/json");
}
async function importFile(file){
 try{const j=JSON.parse(await file.text());const arr=Array.isArray(j)?j:(j.items||j.catches);if(!Array.isArray(arr))throw 0;let n=0;
  for(const r of arr){if(!r||typeof r!=="object"||(!r.kind&&!r.species))continue;
   const c={...r,id:typeof r.id==="string"&&/^[\w-]{1,60}$/.test(r.id)?r.id:uid("c_")};
   const ph=[];
   for(const p of Array.isArray(r.photos)?r.photos:[]){if(!p)continue;const okPid=typeof p.pid==="string"&&/^[\w-]{1,60}$/.test(p.pid);
    if(typeof p.data==="string"&&p.data.startsWith("data:image/")){const b=await (await fetch(p.data)).blob();if(okPid){await DB.put("photos",p.pid,b);await metaListAdd("photoUp",p.pid);ph.push({pid:p.pid})}else ph.push({pid:await addPhoto(b)})}
    else if(okPid)ph.push({pid:p.pid})}
   if(typeof r.photoData==="string"&&r.photoData.startsWith("data:image/")){const b=await (await fetch(r.photoData)).blob();ph.push({pid:await addPhoto(b)})}
   delete c.photoData;delete c.photoId;if(ph.length||c.photos)c.photos=ph;
   await saveDoc(c);n++}
  toast(n+" Einträge geladen")}catch(e){toast("Diese Datei ist kein gültiges Fangbuch-Backup")}
}
async function loadDemo(){
 const d=(days,h,m)=>{const x=new Date();x.setDate(x.getDate()-days);x.setHours(h,m,0,0);return localISO(x)};
 const SP={"Altrhein, Steg 3":[49.012,8.335],"Altrhein, Buhne 7":[49.031,8.352],"Baggersee Nord":[49.06,8.41],"Vereinssee":[48.985,8.44],"Kanal km 12":[49.002,8.29],"Wiesenbach":[48.95,8.5]};
 const S=[["Hecht",88,4900,8,7,15,"Altrhein, Steg 3","Gummifisch 16 cm","Spinnfischen","Bedeckt",9,1008,-2.1,"Texas-Rig","Spinnrute 2,70 m, 40–80 g","Geflecht 0,15 mm","Stahlvorfach 7 kg",true,"Biss direkt an der Schilfkante."],["Barsch",34,520,12,17,40,"Baggersee Nord","Dropshot Wurm","Dropshot","Leicht bewölkt",12,1016,.2,"Dropshot-Rig","Spinnrute 2,40 m, 5–21 g","Geflecht 0,08 mm","Fluorocarbon 0,25 mm",false,""],["Zander",62,2100,20,20,5,"Altrhein, Buhne 7","Gummifisch 10 cm","Vertikalangeln","Bedeckt",11,1004,-1.6,"Jighead 14 g","","Geflecht 0,12 mm","Fluorocarbon 0,35 mm",true,"Dämmerung, sehr vorsichtiger Biss."],["Karpfen",71,8200,45,6,30,"Vereinssee","Boilie 20 mm","Ansitz","Sonnig",19,1021,.5,"Haarmontage","Karpfenrute 3,5 lb","Mono 0,35 mm","Gr. 4",true,"Nachtansitz, Biss um halb sieben."],["Barsch",29,310,52,18,10,"Baggersee Nord","Spinner Gr. 3","Spinnfischen","Sonnig",21,1019,1.2,"","Spinnrute 2,40 m, 5–21 g","Geflecht 0,08 mm","",true,""],["Schleie",42,1250,70,5,50,"Vereinssee","Mais","Posenangeln","Nebel",20,1012,0,"Liftmontage","","Mono 0,22 mm","Gr. 10",false,"Kurz nach Sonnenaufgang."],["Hecht",67,2300,95,9,0,"Altrhein, Steg 3","Wobbler 12 cm","Spinnfischen","Windig",16,1009,-1.2,"","Spinnrute 2,70 m, 40–80 g","Geflecht 0,15 mm","Stahlvorfach 7 kg",true,""],["Rotauge",24,180,110,16,20,"Vereinssee","Made","Feeder","Leicht bewölkt",18,1014,.4,"Schlaufenmontage","Feederrute 3,60 m","Mono 0,20 mm","Gr. 14",true,""],["Aal",68,690,130,22,45,"Kanal km 12","Tauwurm","Grundangeln","Gewitter",22,1002,-3,"Laufbleimontage","","Mono 0,30 mm","Gr. 4",false,"Nach dem Gewitter ging es los."],["Zander",54,1400,160,21,15,"Altrhein, Buhne 7","Köderfisch","Grundangeln","Bedeckt",14,1006,-.8,"","","Mono 0,30 mm","",true,""],["Bachforelle",36,540,200,7,30,"Wiesenbach","Spinner Gr. 2","Spinnfischen","Regen",10,1010,-.5,"","Ultralight 1,80 m","Mono 0,18 mm","",true,""],["Barsch",41,980,250,15,0,"Baggersee Nord","Gummifisch 7 cm","Spinnfischen","Bedeckt",8,1011,-1.1,"Jighead 7 g","Spinnrute 2,40 m, 5–21 g","Geflecht 0,08 mm","",true,"Größter Barsch bisher!"],["Hecht",44,700,30,16,20,"Altrhein, Steg 3","Spinner Gr. 4","Spinnfischen","Leicht bewölkt",13,1015,.1,"","","","",true,"Schniepel, schnell zurück."]];
 for(const [sp,len,g,days,h,m,spot,bait,method,weather,wt,pr,trd,rig,rod,line,hook,rel,notes] of S){const ll=SP[spot];await saveDoc({id:uid("c_"),kind:"catch",species:sp,lengthCm:len,weightG:g,at:d(days,h,m),spot,lat:ll[0]+(Math.random()-.5)*.004,lon:ll[1]+(Math.random()-.5)*.004,bait,method,weather,waterTemp:wt,pressure:pr,pressureTrend:trd,rig,rod,line,hook,released:rel,notes,demo:true,createdAt:new Date().toISOString()})}
 for(const [days,spot,h,wx,b] of [[3,"Altrhein, Steg 3",3,"Regen","Gummifisch 16 cm, Wobbler 12 cm"],[15,"Baggersee Nord",2.5,"Sonnig","Dropshot Wurm"],[16,"Altrhein, Buhne 7",4,"Leicht bewölkt","Gummifisch 10 cm"],[60,"Vereinssee",6,"Bedeckt","Boilie 20 mm"],[8,"Altrhein, Steg 3",5,"Bedeckt","Gummifisch 16 cm"]])await saveDoc({id:uid("s_"),kind:"session",date:d(days,12,0).slice(0,10),spot,hours:h,weather:wx,baits:b,demo:true});
 for(const [n,[la,lo]] of Object.entries(SP))await saveDoc({id:uid("p_"),kind:"spot",name:n,lat:la,lon:lo,water:n.includes("Altrhein")?"Fluss":n.includes("Kanal")?"Kanal":n.includes("bach")?"Bach":n.includes("Bagger")?"Baggersee":"See",demo:true});
 toast("Beispieldaten geladen");
}
async function clearDemo(){closeSheet();for(const c of items.filter(c=>c.demo))await deleteDoc(c);toast("Beispieldaten entfernt")}

/* ================= draw & events ================= */
const ROs=[];
function drawAll(){
 ROs.forEach(r=>r.disconnect());ROs.length=0;
 [["#season",drawSeason],["#evofig",drawEvo],["#fcfig",drawForecast]].forEach(([sel,fn])=>{const el=$(sel);if(!el)return;const ro=new ResizeObserver(()=>fn(el));ro.observe(el);ROs.push(ro)});
 const sm=$("#spotmap");if(sm)drawSpotMap(sm);
}
document.addEventListener("click",async e=>{
 const t=e.target.closest("[data-v],[data-add],[data-open],[data-close],[data-edit],[data-del],[data-delok],[data-delno],[data-sp],[data-qs],[data-act],[data-lm],[data-sy],[data-ry],[data-lg],[data-lex],[data-session],[data-day],[data-spotedit],[data-focus],[data-delgoal],[data-sugg],[data-rmph],[data-lbgal],[data-lbc],[data-lbclose],[data-lbstep],[data-gear],[data-gearnew],[data-gq],[data-gsub],[data-exif],[data-stsp],[data-fcsp],[data-stgo],[data-nat]");if(!t)return;
 const d=t.dataset;
 try{
 if(d.v)setView(d.v);
 else if("add" in d){closeSheet(true);openForm()}
 else if(d.open){document.querySelector(".lbox")?.remove();openDetail(d.open)}
 else if("close" in d){if(t.classList.contains("scrim")&&e.target!==t)return;closeSheet()}
 else if(d.edit){const c=items.find(x=>x.id===d.edit);if(c)openForm(c)}
 else if(d.del){$("#cfm").innerHTML=`<div class="confirm"><b>Wirklich löschen?</b><span style="font-size:14px">Das lässt sich nicht rückgängig machen.</span><div><button type="button" class="btn" data-delno>Behalten</button><button type="button" class="btn pri" style="background:var(--danger);border-color:var(--danger)" data-delok="${esc(d.del)}">Löschen</button></div></div>`;$("#cfm").scrollIntoView({behavior:"smooth",block:"nearest"})}
 else if("delno" in d)$("#cfm").innerHTML="";
 else if(d.delok){const c=items.find(x=>x.id===d.delok);closeSheet();if(c){await deleteDoc(c);toast("Gelöscht")}}
 else if("sp" in d){spFilter=d.sp;render()}
 else if(d.qs){$("#f-sp").value=d.qs;updateWarn()}
 else if(d.gq){const i=d.gq.indexOf("|"),id=d.gq.slice(0,i),el=$("#"+id);if(el){el.value=el.value.trim()===d.gq.slice(i+1)?"":d.gq.slice(i+1);markGq(id)}}
 else if(d.exif){try{applyExif(JSON.parse(d.exif))}catch(x){}}
 else if(d.gear)openGear(d.gear);
 else if("gsub" in d){gearSub=d.gsub;render()}
 else if(d.gearnew)openGear(null,d.gearnew);
 else if(d.lm){logMode=d.lm;render()}
 else if(d.sy){statYear=d.sy;render()}
 else if("stsp" in d){statSp=d.stsp;render()}
 else if(d.nat){const prev=NATBAITS.find(x=>x[0]===editing?.art),now=NATBAITS.find(x=>x[0]===d.nat),n=$("#q-name");editing.art=d.nat;
  if(n&&(!n.value.trim()||(prev&&n.value.trim()===prev[1])||natBaitKey(n.value)))n.value=now[1];
  document.querySelectorAll("[data-nat]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.nat===d.nat))}
 else if("fcsp" in d){fcSp=d.fcsp;setView("forecast")}
 else if("stgo" in d){statSp=d.stgo;setView("stats")}
 else if(d.ry){reviewYear=+d.ry;render()}
 else if("lg" in d){lexGroup=d.lg;render()}
 else if(d.lex)openLex(d.lex);
 else if(d.session){const s=items.find(x=>x.id===d.session);if(s)openSession(s)}
 else if(d.day)openSession(null,d.day);
 else if(d.spotedit)openSpot(d.spotedit);
 else if(d.focus){const s=spotDocs().find(x=>x.name===d.focus);if(s&&spotMap){spotMap.setView([+s.lat,+s.lon],15);$("#spotmap").scrollIntoView({behavior:"smooth",block:"center"})}}
 else if(d.delgoal){await saveSettings({goals:goalsList().filter(g=>g.id!==d.delgoal)});toast("Ziel entfernt")}
 else if(d.sugg){const [type,target,species]=d.sugg.split("|");openGoal({type,target:+target,species})}
 else if(d.rmph){const p=formPhotos.splice(+d.rmph,1)[0];if(p?.file)URL.revokeObjectURL(p.url);drawThumbs()}
 else if(d.lbgal){const ph=[];filteredLog().forEach(c=>photoRefs(c).forEach(p=>ph.push({pid:p.pid,cap:capOf(c)})));lightbox(ph,+d.lbgal)}
 else if(d.lbc){const [id,i]=d.lbc.split("|");const c=items.find(x=>x.id===id);if(c)lightbox(photoRefs(c).map(p=>({pid:p.pid,cap:capOf(c)})),+i)}
 else if("lbclose" in d)document.querySelector(".lbox")?.remove();
 else if(d.lbstep)lbStep(+d.lbstep);
 else if(d.act){const a=d.act;
  if(a==="demo")await loadDemo();else if(a==="cleardemo")await clearDemo();else if(a==="export")exportCsv();else if(a==="backup")backup();else if(a==="backupfull")await backupFull();else if(a==="import")$("#importFile").click();
  else if(a==="quickfill")quickFill();else if(a==="session")openSession();else if(a==="spot")openSpot("");else if(a==="goal")openGoal();
  else if(a==="geo"){const p=await doGeo(false);if(p)doWeather(true)}
  else if(a==="wx")doWeather(false);
  else if(a==="swx")doSessWeather(false);
  else if(a==="sclr")setSessLoc(null);
  else if(a==="sgeo"){try{const p=await getPos();setSessLoc(p.lat,p.lon,true)}catch(er){toast(er.message)}}
  else if(a==="fmap")toggleFormMap();
  else if(a==="gearimport")await gearImport();
  else if(a==="gearphrm"){if(gearPh?.url)URL.revokeObjectURL(gearPh.url);gearPh=null;drawGearThumb()}
  else if(a==="spotgeo"){try{const p=await getPos();$("#p-ll").value=`${p.lat.toFixed(5)}, ${p.lon.toFixed(5)}`;pickMap?.set(p.lat,p.lon)}catch(er){toast(er.message)}}
  else if(a==="account")openAccount();
  else if(a==="signup")doAuth("up");
  else if(a==="signout"){await sb.auth.signOut();session=null;setSync("off");closeSheet();toast("Abgemeldet. Deine Daten bleiben auf diesem Gerät.");render()}
  else if(a==="syncnow"){await sync();const s=$("#acctstate");if(s)s.innerHTML=acctState();toast(syncErr?"Sync fehlgeschlagen":"Synchronisiert")}
  else if(a==="savecfg"){const url=$("#c-url").value.trim(),key=$("#c-key").value.trim();if(!/^https:\/\/[\w.-]+\.supabase\.co\/?$/.test(url)||key.length<20){toast("Bitte URL (https://….supabase.co) und Key prüfen");return}lsSet("fb.cfg",JSON.stringify({url:url.replace(/\/$/,""),key}));location.reload()}
  else if(a==="resetrules"){await saveSettings({rules:DEFAULT_RULES,rulesRegion:RULES_REGION});toast("Bayerische Werte wiederhergestellt")}}
 }catch(er){toast("Das hat nicht geklappt. Bitte erneut versuchen.")}
});
document.addEventListener("submit",e=>{const id=e.target.id;e.preventDefault();
 const run=fn=>fn(e).catch(()=>toast("Speichern fehlgeschlagen"));
 if(id==="cf")submitForm(e);else if(id==="sf")run(submitSession);else if(id==="pf")run(submitSpot);else if(id==="gf")run(submitGoal);else if(id==="gearf")run(submitGear);else if(id==="rulesform")run(saveRules);else if(id==="af")doAuth("in")});
document.addEventListener("input",e=>{
 const id=e.target.id;
 if(id==="q"||id==="lq"){if(id==="q")q=e.target.value;else lexQ=e.target.value;const pos=e.target.selectionStart;render();const n=$("#"+id);if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}}
 if(["f-sp","f-len","f-at"].includes(id))updateWarn();
 if(id==="f-at")formAtTouched=true;
 if(["f-bait","f-rod","f-rig","f-hook"].includes(id))markGq(id);
});
document.addEventListener("change",async e=>{
 const id=e.target.id;
 if(id==="sort"){sort=e.target.value;render()}
 if(id==="evo"){evoSpecies=e.target.value;const el=$("#evofig");if(el)drawEvo(el)}
 if(id==="f-cr")updateWarn();
 if(id==="f-at"&&(formGeo||spotLoc($("#f-spot")?.value.trim()))&&editing?.weatherAuto)doWeather(true);
 if(["s-from","s-to","s-h"].includes(id)&&$("#sf")){sessTimes(id);sessWxSoon()}
 if(id==="s-date")sessWxSoon();
 if(id==="s-spot"&&$("#sf")){const sl=spotLoc(e.target.value.trim());if(sl&&editing.lat==null&&sessMap)sessMap.map.setView([sl.lat,sl.lon],14);sessWxSoon()}
 if(id==="a-geo")lsSet("fb.autogeo",e.target.checked?"1":"0");
 if(id==="q-ph"&&e.target.files[0]){const f=e.target.files[0];gearPh={file:f,url:URL.createObjectURL(f)};drawGearThumb()}
 if(id==="q-cat"||id==="q-sub")gearCatUi();
 if(id==="q-name"&&$("#q-sub")&&!$("#q-sub").value&&!editing?.sub){const g=guessSub(e.target.value);if(g)$("#q-sub").value=g}
 if(id==="f-ph"){const fs=[...e.target.files].slice(0,6-formPhotos.length);fs.forEach(f=>formPhotos.push({file:f,url:URL.createObjectURL(f)}));drawThumbs();if(fs.length)photoMeta(fs)}
 if(id==="importFile"&&e.target.files[0]){await importFile(e.target.files[0]);e.target.value=""}
});
document.addEventListener("keydown",e=>{
 if($(".lbox")){if(e.key==="Escape")$(".lbox").remove();if(e.key==="ArrowRight")lbStep(1);if(e.key==="ArrowLeft")lbStep(-1);return}
 if(e.key==="Escape"&&$(".sheet"))closeSheet();
});
addEventListener("hashchange",()=>{const h=location.hash.slice(1);if(VIEWS[h]&&h!==view)setView(h)});
const onl=()=>{$("#offline").hidden=navigator.onLine;if(navigator.onLine){sync();if(view==="forecast"&&!fcData)render()}};
addEventListener("online",onl);addEventListener("offline",onl);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"){sync();if(fcData&&Date.now()-fcData.t>30*6e4){fcData=null;if(view==="forecast")render()}}});
setInterval(sync,120000);

(async()=>{
 const lg=$(".brand .logo");if(lg)lg.innerHTML=pikeSvg();
 const h0=(location.hash||"").slice(1);if(VIEWS[h0])view=h0;markNav();
 await DB.open();
 items=(await DB.all("items"))||[];ready=true;render();onl();
 try{navigator.storage?.persist?.()}catch(e){}
 initSync();
 if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
})();
}
