/* Fish illustrations in the same style as the pike motif (pikeSvg in data.js):
   side view facing left, viewBox 0 0 600 200, gradient body, clipped pattern,
   fins with rays, yellow-ringed eye. One spec per species, built by fishArt(). */
const FISH_SPECS={
 Zander:{ht:40,hb:38,pm:.36,k:1.5,st:.3,c:["#3f4d44","#8a978a","#eef0e6"],fin:"#8d927c",finD:"#3c4234",
  dors:[[.3,.5,48,"spiny"],[.53,.76,40,"soft"]],anal:[[.66,.8,30,"soft"]],tail:"fork",pat:"zbars",finSpots:1,eye:{r:11,iris:"#d8d0a6"},mouth:64,pelv:.3},
 Barsch:{ht:60,hb:48,pm:.38,k:2,st:.22,c:["#334a1c","#86a03c","#f1ead0"],fin:"#7f8f5a",finD:"#2f3a1c",lowFin:"#e2552a",
  dors:[[.24,.5,62,"spiny"],[.52,.72,46,"soft"]],anal:[[.66,.78,32,"soft"]],tail:"fork",tailCol:"#c8643a",pat:"pbars",dorsSpot:1,mouth:46,pelv:.3},
 Wels:{ht:44,hb:50,pm:.22,k:3.4,st:.22,c:["#262b26","#565c4c","#d8d2c0"],fin:"#3d4236",finD:"#1c1f18",
  dors:[[.2,.25,16,"soft"]],anal:[[.36,.98,26,"long"]],tail:"round",tl:58,pat:"marble",eye:{r:5},mouth:56,barbels:"wels",pelv:.36,len:.97},
 Rapfen:{ht:44,hb:42,pm:.37,k:1.6,st:.22,c:["#38505c","#8ea2ab","#f3f5f5"],fin:"#8a959a",finD:"#3a4448",lowFin:"#c49484",
  dors:[[.44,.56,52,"soft"]],anal:[[.66,.8,30,"soft"]],tail:"deep",pat:"shine",mouth:60,mouthUp:1,pelv:.42},
 Aal:{ht:17,hb:17,pm:.18,k:2.4,st:.3,c:["#2a2e1c","#5e5e32","#e0d59e"],fin:"#4a4a2a",finD:"#22220f",
  dors:[[.36,1,14,"long"]],anal:[[.46,1,14,"long"]],tail:"round",tl:22,pat:"none",eye:{r:5},mouth:24,pelv:0,len:1.08},
 Quappe:{ht:34,hb:34,pm:.2,k:3,st:.3,c:["#40361c","#7a6a3a","#e2d6ae"],fin:"#6a5a30",finD:"#2c2410",
  dors:[[.3,.38,20,"soft"],[.41,.92,22,"long"]],anal:[[.5,.92,20,"long"]],tail:"round",pat:"marble",eye:{r:6},mouth:34,barbels:"chin",pelv:.22},
 Döbel:{ht:44,hb:44,pm:.37,k:2.6,st:.3,c:["#33413f","#8c9894","#f0f1ec"],fin:"#4d5650",finD:"#232a26",lowFin:"#d8643a",
  dors:[[.45,.56,44,"soft"]],anal:[[.66,.78,30,"soft"]],tail:"fork",tailCol:"#3e4744",pat:"netscales",mouth:46,pelv:.42},
 Aland:{ht:52,hb:52,pm:.4,k:2.2,st:.27,c:["#46545a","#a6aeaa","#f2f0e6"],fin:"#cf6a4a",finD:"#7a3020",
  dors:[[.45,.56,46,"soft"]],anal:[[.65,.79,30,"soft"]],tail:"fork",pat:"scales",mouth:34,pelv:.42},
 Karpfen:{ht:70,hb:58,pm:.4,k:2.4,st:.3,c:["#4a3c14","#a8862e","#ecd9a0"],fin:"#8a5a2a",finD:"#4a2c10",
  dors:[[.38,.78,42,"carp"]],anal:[[.72,.8,30,"soft"]],tail:"fork",pat:"bigscales",mouth:22,barbels:"carp",pelv:.42},
 Schleie:{ht:52,hb:50,pm:.38,k:2.6,st:.44,c:["#283814","#596c24","#c8b860"],fin:"#36441a",finD:"#18200a",
  dors:[[.44,.56,40,"round"]],anal:[[.68,.78,30,"round"]],tail:"square",pat:"fine",eye:{r:6,iris:"#d2402a"},mouth:22,barbels:"tiny",pelv:.4},
 Brasse:{ht:92,hb:78,pm:.42,k:2.6,st:.18,c:["#403c2a","#9a9070","#e8e2cc"],fin:"#605a4a",finD:"#2a2618",
  dors:[[.46,.56,56,"soft"]],anal:[[.56,.86,32,"long"]],tail:"deep",pat:"scales",mouth:22,pelv:.42},
 Rotauge:{ht:56,hb:54,pm:.4,k:2.2,st:.24,c:["#36505c","#b8c2c4","#f6f6f2"],fin:"#d4583a",finD:"#7a2a1a",
  dors:[[.44,.56,46,"soft"]],anal:[[.66,.78,30,"soft"]],tail:"fork",tailCol:"#a07a6a",pat:"scales",eye:{iris:"#d02a1e"},mouth:24,pelv:.42},
 Rotfeder:{ht:60,hb:56,pm:.42,k:2.2,st:.24,c:["#46511e","#b9ad6e","#f1e6c2"],fin:"#d8382a",finD:"#7a1a10",
  dors:[[.5,.6,44,"soft"]],anal:[[.64,.78,30,"soft"]],tail:"fork",pat:"scales",eye:{iris:"#e07a2a"},mouth:24,mouthUp:1,pelv:.42},
 Karausche:{ht:92,hb:76,pm:.42,k:2.6,st:.3,c:["#54420f","#a8852c","#e6d088"],fin:"#8a6a2a",finD:"#3e2c0c",
  dors:[[.38,.8,40,"carp"]],anal:[[.72,.8,30,"soft"]],tail:"notch",pat:"bigscales",mouth:22,pelv:.42},
 Barbe:{ht:40,hb:34,pm:.38,k:1.7,st:.25,c:["#4e4526","#a89a6a","#f0e8d0"],fin:"#8a7a52",finD:"#3c3420",lowFin:"#c47a4a",
  dors:[[.42,.52,48,"soft"]],anal:[[.68,.78,32,"soft"]],tail:"fork",pat:"fine",mouth:30,mouthDown:1,barbels:"barbe",pelv:.42},
 Bachforelle:{ht:46,hb:44,pm:.38,k:2,st:.32,c:["#4e3f1e","#a89048","#f3e8c2"],fin:"#b08a4a",finD:"#5a4220",
  dors:[[.4,.52,40,"soft"]],adi:.78,anal:[[.66,.76,30,"soft"]],tail:"notch",pat:"trout",finSpots:1,mouth:58,pelv:.46},
 Regenbogenforelle:{ht:46,hb:44,pm:.38,k:2,st:.32,c:["#40503e","#9aa494","#f4f1ee"],fin:"#8a9286",finD:"#3e4638",
  dors:[[.4,.52,40,"soft"]],adi:.78,anal:[[.66,.76,30,"soft"]],tail:"notch",pat:"rainbow",finSpots:1,mouth:58,pelv:.46},
 Meerforelle:{ht:44,hb:42,pm:.38,k:1.8,st:.3,c:["#3f525e","#bac6cc","#f6f7f7"],fin:"#7d8a92",finD:"#33404a",
  dors:[[.4,.52,40,"soft"]],adi:.78,anal:[[.66,.76,30,"soft"]],tail:"square",pat:"xspots",mouth:56,pelv:.46},
 Äsche:{ht:46,hb:40,pm:.38,k:1.8,st:.26,c:["#46525a","#a6aeac","#eeeee8"],fin:"#8a6a76",finD:"#4a2a3a",
  dors:[[.28,.56,80,"sail"]],adi:.78,anal:[[.68,.78,28,"soft"]],tail:"fork",pat:"aesche",finSpots:1,mouth:22,pelv:.44,sailCol:"#7a4a6a"},
 Saibling:{ht:46,hb:44,pm:.38,k:2,st:.3,c:["#33432f","#7a8a64","#f2884a"],fin:"#7a6a4a",finD:"#3a2e1c",lowFin:"#e0603a",
  dors:[[.4,.52,40,"soft"]],adi:.78,anal:[[.66,.76,30,"soft"]],tail:"notch",pat:"char",mouth:50,pelv:.46},
 Huchen:{ht:40,hb:38,pm:.38,k:1.6,st:.28,c:["#423828","#a08a70","#efe2d4"],fin:"#8a7860",finD:"#3e3220",
  dors:[[.42,.53,38,"soft"]],adi:.8,anal:[[.68,.77,28,"soft"]],tail:"notch",pat:"xspots",mouth:66,pelv:.48},
 Lachs:{ht:46,hb:44,pm:.4,k:1.8,st:.26,c:["#344a5e","#b4c2cc","#f7f8f8"],fin:"#6a7a88",finD:"#2a3844",
  dors:[[.4,.52,42,"soft"]],adi:.78,anal:[[.66,.76,30,"soft"]],tail:"notch",pat:"xspots",mouth:56,pelv:.46},
 Dorsch:{ht:50,hb:46,pm:.34,k:2.4,st:.2,c:["#5e5636","#a8a070","#ece8d8"],fin:"#7e7650",finD:"#3a3420",
  dors:[[.3,.42,38,"soft"],[.46,.62,30,"soft"],[.66,.8,28,"soft"]],anal:[[.46,.62,26,"soft"],[.66,.8,26,"soft"]],tail:"square",pat:"cod",mouth:40,barbels:"chin",pelv:.24},
 Wolfsbarsch:{ht:46,hb:42,pm:.4,k:1.8,st:.22,c:["#3e4e5c","#aab6bf","#f4f6f7"],fin:"#7a8690",finD:"#2c3640",
  dors:[[.32,.48,48,"spiny"],[.52,.7,38,"soft"]],anal:[[.66,.8,30,"soft"]],tail:"fork",pat:"shine",gillSpot:1,mouth:56,pelv:.32},
 Makrele:{ht:36,hb:32,pm:.45,k:1.7,st:.1,c:["#164e5e","#3aa0a0","#f3f6f5"],fin:"#5a7a80",finD:"#203a40",
  dors:[[.3,.42,38,"spiny"],[.55,.64,24,"soft"]],anal:[[.58,.66,22,"soft"]],finlets:1,tail:"deep",pat:"mackerel",mouth:36,pelv:.34},
 Hering:{ht:38,hb:38,pm:.42,k:1.7,st:.16,c:["#244266","#9ab4c8","#f4f6f8"],fin:"#7a8a98",finD:"#2a3644",
  dors:[[.42,.54,40,"soft"]],anal:[[.74,.84,18,"soft"]],tail:"deep",pat:"shine",mouth:30,mouthUp:1,pelv:.48},
 Hornhecht:{ht:15,hb:15,pm:.55,k:1.2,st:.5,c:["#1f5a50","#4a9a8a","#eef2f0"],fin:"#4a7a70",finD:"#1a3a34",
  dors:[[.78,.9,22,"soft"]],anal:[[.74,.88,22,"soft"]],tail:"fork",tl:60,pat:"shine",beak:1,eye:{r:6},mouth:0,pelv:.6,x0:70,len:.9},
 Seelachs:{ht:44,hb:40,pm:.38,k:1.8,st:.18,c:["#262f36","#6a7680","#dfe3e6"],fin:"#4a545c",finD:"#1c2228",
  dors:[[.3,.42,36,"soft"],[.46,.62,30,"soft"],[.66,.8,26,"soft"]],anal:[[.46,.62,24,"soft"],[.66,.8,24,"soft"]],tail:"fork",pat:"pollack",mouth:46,pelv:.26},
 Scholle:{flat:1,c:["#7a6040","#a08460","#a08460"],fin:"#8a7050",finD:"#4a3820",pat:"plaice"},
 Flunder:{flat:1,c:["#5a5038","#7e7254","#7e7254"],fin:"#6a6048",finD:"#3a3220",pat:"flounder"}
};
FISH_SPECS.Weißfisch={ht:48,hb:46,pm:.4,k:2.2,st:.24,c:["#3e4e56","#a6b0b2","#f2f3f0"],fin:"#8a8e88",finD:"#3a3e38",dors:[[.45,.56,44,"soft"]],anal:[[.66,.78,28,"soft"]],tail:"fork",pat:"scales",mouth:28,pelv:.42};

function fishArt(name,o={}){
 const nm=String(name||"").trim();
 if(nm.toLowerCase()==="hecht"&&typeof pikeSvg==="function")return pikeSvg(o);
 const key=Object.keys(FISH_SPECS).find(k=>k.toLowerCase()===nm.toLowerCase());
 let S=key?FISH_SPECS[key]:null;
 if(!S){const l=typeof LEXMAP!=="undefined"&&LEXMAP[nm.toLowerCase()];S={...FISH_SPECS.Weißfisch};if(l){const [r,b,be]=l[9];S.c=[shade(b,-.25),b,be];S.ht=S.hb=Math.max(20,Math.min(80,r*190))}}
 const id="fa"+Math.random().toString(36).slice(2,8);
 const cls=o.cls?` class="${o.cls}"`:"";
 if(S.flat)return flatArt(S,id,cls);
 const r1=v=>Math.round(v*10)/10;
 const x0=S.x0||18,len=480*(S.len||1),xt=x0+len,cy=100;
 const X=t=>x0+len*t;
 const sh=t=>{const pm=S.pm,st=S.st;if(t<=pm){const a=t/pm;return 1-Math.pow(1-a,S.k)}const a=(t-pm)/(1-pm);return st+(1-st)*(.5+.5*Math.cos(Math.PI*a))};
 const mo=S.mouthUp?-4:S.mouthDown?5:0;
 const top=t=>cy+mo-S.ht*sh(t)-(S.beak?0:0), bot=t=>cy+mo+S.hb*sh(t);
 // body outline via sampled points, smoothed (Catmull-Rom to Bezier)
 const N=36,pts=[];
 for(let i=0;i<=N;i++){const t=i/N;pts.push([X(t),top(t)])}
 for(let i=N;i>=0;i--){const t=i/N;pts.push([X(t),bot(t)])}
 let body=`M${r1(pts[0][0])} ${r1(pts[0][1])}`;
 for(let i=0;i<pts.length-1;i++){const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
  if(i===N){body+=`L${r1(p2[0])} ${r1(p2[1])}`;continue}
  body+=`C${r1(p1[0]+(p2[0]-p0[0])/6)} ${r1(p1[1]+(p2[1]-p0[1])/6)} ${r1(p2[0]-(p3[0]-p1[0])/6)} ${r1(p2[1]-(p3[1]-p1[1])/6)} ${r1(p2[0])} ${r1(p2[1])}`}
 body+="Z";
 const fin=S.fin,finD=S.finD,low=S.lowFin||fin;
 let back="",front="",defs="";
 const rays=(path,lines,col,op=.45)=>{const cid=id+"r"+Math.random().toString(36).slice(2,6);defs+=`<clipPath id="${cid}"><path d="${path}"/></clipPath>`;return `<g clip-path="url(#${cid})" stroke="${col}" stroke-width="2.2" opacity="${op}" fill="none">${lines}</g>`};
 // dorsal and anal fins
 const finPath=(a,b,h,type,up)=>{const s=up?-1:1,xs=X(a),xe=X(b),w=xe-xs,ys=(up?top(a):bot(a))-s*3,ye=(up?top(b):bot(b))-s*3;
  if(type==="spiny"){let d=`M${r1(xs)} ${r1(ys)}`;const n=Math.max(5,Math.round(w/14));for(let i=1;i<=n;i++){const t=i/n,x=xs+w*t,base=ys+(ye-ys)*t,hh=h*(t<.25?.75+t:1.05-.55*t);d+=`L${r1(x-w/n*.5)} ${r1(base+s*hh*.62)}L${r1(x-w/n*.15)} ${r1(base+s*hh)}`}return d+`L${r1(xe)} ${r1(ye)}Z`}
  if(type==="sail")return `M${r1(xs)} ${r1(ys)}C${r1(xs+w*.08)} ${r1(ys+s*h*.7)} ${r1(xs+w*.55)} ${r1(ys+s*h*1.05)} ${r1(xe+w*.12)} ${r1(ye+s*h*.82)}C${r1(xe+w*.05)} ${r1(ye+s*h*.3)} ${r1(xe)} ${r1(ye+s*h*.1)} ${r1(xe)} ${r1(ye)}Z`;
  if(type==="long")return `M${r1(xs)} ${r1(ys)}C${r1(xs+w*.04)} ${r1(ys+s*h)} ${r1(xe-w*.08)} ${r1(ye+s*h)} ${r1(xe+6)} ${r1(ye+s*h*.5)}L${r1(xe)} ${r1(ye)}Z`;
  if(type==="carp")return `M${r1(xs)} ${r1(ys)}L${r1(xs+w*.05)} ${r1(ys+s*h*1.15)}C${r1(xs+w*.3)} ${r1(ys+s*h*.75)} ${r1(xe-w*.2)} ${r1(ye+s*h*.55)} ${r1(xe+4)} ${r1(ye+s*h*.45)}L${r1(xe)} ${r1(ye)}Z`;
  if(type==="round")return `M${r1(xs)} ${r1(ys)}C${r1(xs+w*.05)} ${r1(ys+s*h*1.1)} ${r1(xe+w*.25)} ${r1(ye+s*h*1.2)} ${r1(xe+w*.12)} ${r1(ye+s*h*.2)}L${r1(xe)} ${r1(ye)}Z`;
  return `M${r1(xs)} ${r1(ys)}C${r1(xs+w*.12)} ${r1(ys+s*h*1.05)} ${r1(xs+w*.5)} ${r1(ys+s*h*1.05)} ${r1(xe+w*.18)} ${r1(ye+s*h*.62)}C${r1(xe+w*.08)} ${r1(ye+s*h*.25)} ${r1(xe)} ${r1(ye+s*h*.08)} ${r1(xe)} ${r1(ye)}Z`};
 const finRays=(a,b,h,up)=>{const s=up?-1:1,xs=X(a),xe=X(b),w=xe-xs;let l="";const n=Math.max(3,Math.round(w/12));for(let i=1;i<n;i++){const t=i/n,x=xs+w*t,base=(up?top(a+(b-a)*t):bot(a+(b-a)*t));l+=`<path d="M${r1(x)} ${r1(base)}L${r1(x+w*.12)} ${r1(base+s*h*1.3)}"/>`}return l};
 (S.dors||[]).forEach(([a,b,h,type],i)=>{const p=finPath(a,b,h,type,1),col=type==="sail"&&S.sailCol?S.sailCol:fin;
  back+=`<path d="${p}" fill="${col}"/>`+rays(p,type==="spiny"?"":finRays(a,b,h,1),finD,.5);
  if(type==="spiny")back+=`<g opacity=".5">${(()=>{let l="";const xs=X(a),xe=X(b),w=xe-xs,n=Math.max(5,Math.round(w/14));for(let j=1;j<=n;j++){const t=j/n,x=xs+w*t-w/n*.15,yb=top(a+(b-a)*t);l+=`<path d="M${r1(x-3)} ${r1(yb)}L${r1(x)} ${r1(yb-h*(t<.25?.75+t:1.05-.55*t))}" stroke="${finD}" stroke-width="2"/>`}return l})()}</g>`;
  if(S.finSpots||type==="sail"){let sp="",s=13+i;const xs=X(a),xe=X(b);for(let j=0;j<(type==="sail"?14:6);j++){s=s*16807%2147483647;const x=xs+(s%1000)/1000*(xe-xs);s=s*16807%2147483647;const yb=top(a+(x-xs)/(xe-xs)*(b-a));const y=yb-((s%1000)/1000)*h*.7-4;sp+=`<circle cx="${r1(x)}" cy="${r1(y)}" r="${type==="sail"?3:2.6}" fill="${S.pat==="rainbow"?"#2a2a20":type==="sail"?"#2a1424":"#2a2010"}" opacity=".6"/>`}back+=rays(p,sp,"none",1)}
  if(type==="sail")back+=`<path d="${p}" fill="none" stroke="#c0403a" stroke-width="3" opacity=".55"/>`;
  if(S.dorsSpot&&type==="spiny")back+=`<ellipse cx="${r1(X(b)-12)}" cy="${r1(top(b)-h*.4)}" rx="9" ry="12" fill="#151a10" opacity=".85"/>`});
 if(S.adi){const a=S.adi,x=X(a),y=top(a);back+=`<path d="M${r1(x-10)} ${r1(y+3)}C${r1(x-6)} ${r1(y-14)} ${r1(x+12)} ${r1(y-16)} ${r1(x+16)} ${r1(y+3)}Z" fill="${S.pat==="trout"?"#c8563a":fin}"/>`}
 if(S.finlets){for(let i=0;i<5;i++){const t=.72+i*.045,x=X(t);back+=`<path d="M${r1(x)} ${r1(top(t)+2)}l8 -9l3 9Z" fill="${fin}"/><path d="M${r1(x)} ${r1(bot(t)-2)}l8 9l3 -9Z" fill="${fin}"/>`}}
 (S.anal||[]).forEach(([a,b,h,type])=>{const p=finPath(a,b,h,type,0);back+=`<path d="${p}" fill="${low}"/>`+rays(p,finRays(a,b,h,0),finD,.45);if(S.whiteEdge)back+=`<path d="M${r1(X(a))} ${r1(bot(a))}l6 ${h*.9}" stroke="#fff" stroke-width="3.5" opacity=".9"/>`});
 // tail
 const yT=top(1),yB=bot(1),tl=S.tl||84,tH=Math.max(30,Math.min(78,(S.ht+S.hb)*.62)),xs=xt-10,tc=S.tailCol||fin,cyt=(yT+yB)/2;
 let tail="",tr="";
 if(S.tail==="eel"){tail=""}
 else if(S.tail==="round"){tail=`M${r1(xs)} ${r1(yT)}C${r1(xt+tl*.6)} ${r1(yT-tH*.55)} ${r1(xt+tl*1.05)} ${r1(cyt-tH*.5)} ${r1(xt+tl)} ${r1(cyt)}C${r1(xt+tl*1.05)} ${r1(cyt+tH*.5)} ${r1(xt+tl*.6)} ${r1(yB+tH*.55)} ${r1(xs)} ${r1(yB)}Z`}
 else{const nd={deep:.5,fork:.66,notch:.86,square:.95}[S.tail]||.7,U=[xt+tl,cyt-tH],L=[xt+tl,cyt+tH],Nn=[xt+tl*nd,cyt];
  tail=`M${r1(xs)} ${r1(yT)}Q${r1(xt+tl*.45)} ${r1(yT-tH*.3)} ${r1(U[0])} ${r1(U[1])}Q${r1(xt+tl*(nd+.06))} ${r1(cyt-tH*.4)} ${r1(Nn[0])} ${r1(Nn[1])}Q${r1(xt+tl*(nd+.06))} ${r1(cyt+tH*.4)} ${r1(L[0])} ${r1(L[1])}Q${r1(xt+tl*.45)} ${r1(yB+tH*.3)} ${r1(xs)} ${r1(yB)}Z`}
 if(tail){for(let i=-4;i<=4;i++){if(!i)continue;tr+=`<path d="M${r1(xt)} ${r1(cyt+i*2)}L${r1(xt+tl*1.05)} ${r1(cyt+i*tH/4.2)}"/>`}
  back+=`<path d="${tail}" fill="${tc}"/>`+rays(tail,tr,finD,.4);
  if(S.finSpots&&S.pat==="rainbow"){let sp="",s=5;for(let j=0;j<16;j++){s=s*16807%2147483647;const x=xt+8+(s%1000)/1000*tl*.8;s=s*16807%2147483647;const y=cyt+((s%1000)/1000-.5)*tH*1.3;sp+=`<circle cx="${r1(x)}" cy="${r1(y)}" r="2.4" fill="#2a2a20" opacity=".6"/>`}back+=rays(tail,sp,"none",1)}}
 // pattern inside body
 let pat="",s=17;const rnd=()=>{s=s*16807%2147483647;return(s%10000)/10000};
 const bandY=t=>[top(t),bot(t)];
 switch(S.pat){
  case"zbars":for(let i=0;i<9;i++){const t=.28+i*.075,x=X(t);pat+=`<path d="M${r1(x)} ${r1(top(t)-4)}q${r1(8+rnd()*6)} ${r1(S.ht*.6)} -2 ${r1(S.ht*1.1)}" stroke="#2e382c" stroke-width="${r1(10+rnd()*6)}" opacity=".32" fill="none" stroke-linecap="round"/>`}break;
  case"pbars":for(let i=0;i<7;i++){const t=.26+i*.09,x=X(t),w=i%2?9:14;pat+=`<path d="M${r1(x)} ${r1(top(t)-4)}C${r1(x+8)} ${r1(cy-S.ht*.3)} ${r1(x+4)} ${r1(cy+S.hb*.1)} ${r1(x-2)} ${r1(cy+S.hb*.4)}" stroke="#1d2a10" stroke-width="${w}" opacity=".7" fill="none" stroke-linecap="round"/>`}break;
  case"marble":for(let i=0;i<34;i++){const t=.1+rnd()*.85,[a,b]=bandY(t),y=a+(b-a)*rnd()*.75;pat+=`<ellipse cx="${r1(X(t))}" cy="${r1(y)}" rx="${r1(8+rnd()*14)}" ry="${r1(4+rnd()*6)}" fill="#1c1a10" opacity=".32"/>`}break;
  case"netscales":case"scales":case"bigscales":{const sz=S.pat==="bigscales"?18:S.pat==="netscales"?13:11,col=S.pat==="netscales"?"#1e2622":"#ffffff",op=S.pat==="netscales"?.45:S.pat==="bigscales"?.3:.22;const sc=S.pat==="bigscales"?"#3a2a08":col;
   for(let x=X(.2);x<xt;x+=sz)for(let y=cy-S.ht-10;y<cy+S.hb+10;y+=sz*.8){const off=Math.round((y-cy)/(sz*.8))%2?sz/2:0;pat+=`<path d="M${r1(x+off)} ${r1(y)}a${r1(sz*.55)} ${r1(sz*.55)} 0 0 1 0 ${r1(sz*.9)}" stroke="${sc}" stroke-width="${S.pat==="bigscales"?2:1.4}" fill="none" opacity="${op}"/>`}break}
  case"fine":for(let i=0;i<80;i++){const t=.15+rnd()*.8,[a,b]=bandY(t);pat+=`<circle cx="${r1(X(t))}" cy="${r1(a+(b-a)*rnd())}" r="1.3" fill="#000" opacity=".15"/>`}break;
  case"trout":for(let i=0;i<26;i++){const t=.14+rnd()*.74,[a,b]=bandY(t),y=a+(b-a)*(.12+rnd()*.5);pat+=`<circle cx="${r1(X(t))}" cy="${r1(y)}" r="${r1(3+rnd()*2.5)}" fill="#24180a" opacity=".75"/>`}
   for(let i=0;i<12;i++){const t=.2+rnd()*.62,y=cy+mo-S.ht*sh(t)*.05+(rnd()-.5)*S.hb*.5;pat+=`<circle cx="${r1(X(t))}" cy="${r1(y)}" r="6.5" fill="#f2ece0" opacity=".85"/><circle cx="${r1(X(t))}" cy="${r1(y)}" r="4" fill="#d0281c"/>`}break;
  case"rainbow":pat+=`<path d="M${X(.12)} ${cy-2}C${X(.4)} ${cy-10} ${X(.7)} ${cy-8} ${xt} ${cy-4}" stroke="#e07a8a" stroke-width="${r1(S.ht*.42)}" fill="none" opacity=".75" stroke-linecap="round"/>`;
   for(let i=0;i<60;i++){const t=.1+rnd()*.88,[a,b]=bandY(t),y=a+(b-a)*rnd()*.55;pat+=`<circle cx="${r1(X(t))}" cy="${r1(y)}" r="${r1(1.6+rnd()*1.6)}" fill="#22281c" opacity=".65"/>`}break;
  case"xspots":for(let i=0;i<22;i++){const t=.14+rnd()*.7,[a]=bandY(t),y=a+(cy-a)*(.2+rnd()*.8),x=X(t);pat+=`<path d="M${r1(x-3)} ${r1(y-3)}l6 6M${r1(x+3)} ${r1(y-3)}l-6 6" stroke="#1a1e22" stroke-width="2.4" opacity=".7"/>`}break;
  case"aesche":for(let i=0;i<14;i++){const t=.1+rnd()*.3,[a,b]=bandY(t),y=a+(b-a)*(.25+rnd()*.4);pat+=`<circle cx="${r1(X(t))}" cy="${r1(y)}" r="2.6" fill="#1a1a1a" opacity=".7"/>`}
   for(let j=0;j<7;j++)pat+=`<path d="M${X(.16)} ${r1(cy-S.ht*.6+j*12)}L${xt} ${r1(cy-S.ht*.25+j*8)}" stroke="#4a3a5a" stroke-width="2" opacity=".18"/>`;break;
  case"char":for(let i=0;i<30;i++){const t=.12+rnd()*.78,[a,b]=bandY(t),y=a+(b-a)*(.1+rnd()*.55),red=i%3===0;pat+=`<circle cx="${r1(X(t))}" cy="${r1(y)}" r="${red?3.4:4}" fill="${red?"#e0402a":"#e8e0b0"}" opacity="${red?.9:.75}"/>`}break;
  case"cod":for(let i=0;i<60;i++){const t=.1+rnd()*.85,[a,b]=bandY(t),y=a+(b-a)*rnd()*.6;pat+=`<circle cx="${r1(X(t))}" cy="${r1(y)}" r="${r1(2+rnd()*3)}" fill="#4a3a1a" opacity=".38"/>`}
   pat+=`<path d="M${X(.16)} ${cy-S.ht*.55}C${X(.3)} ${cy-S.ht*.7} ${X(.5)} ${cy-S.ht*.2} ${xt} ${cy-2}" stroke="#f4f0e0" stroke-width="3" fill="none" opacity=".8"/>`;break;
  case"pollack":pat+=`<path d="M${X(.16)} ${cy-S.ht*.4}C${X(.4)} ${cy-S.ht*.45} ${X(.7)} ${cy-S.ht*.2} ${xt} ${cy-2}" stroke="#d8dee2" stroke-width="3" fill="none" opacity=".8"/>`;break;
  case"mackerel":for(let i=0;i<13;i++){const t=.2+i*.058,x=X(t);pat+=`<path d="M${r1(x)} ${r1(top(t)-4)}q10 ${r1(S.ht*.25)} 0 ${r1(S.ht*.45)}t0 ${r1(S.ht*.45)}" stroke="#0c2228" stroke-width="5" fill="none" opacity=".75"/>`}break;
 }
 // lateral line and shine
 pat+=`<path d="M${X(.2)} ${r1(cy+mo-S.ht*.3)}C${X(.45)} ${r1(cy+mo-S.ht*.36)} ${X(.75)} ${r1(cy+mo-S.ht*.12)} ${xt} ${r1(cy+mo-2)}" stroke="#20261c" stroke-width="1.6" fill="none" opacity=".25"/>`;
 pat+=`<ellipse cx="${X(.42)}" cy="${r1(cy+mo-S.ht*.55)}" rx="${len*.3}" ry="${r1(S.ht*.16)}" fill="#fff" opacity=".12"/>`;
 // gill cover
 const tg=S.pm*.5+.03,gx=X(tg);
 pat+=`<path d="M${r1(gx-6)} ${r1(top(tg)+S.ht*.12)}C${r1(gx+10)} ${r1(cy+mo-S.ht*.2)} ${r1(gx+10)} ${r1(cy+mo+S.hb*.3)} ${r1(gx-8)} ${r1(bot(tg)-S.hb*.08)}" stroke="#1a2014" stroke-width="3" fill="none" opacity=".45"/>`;
 if(S.gillSpot)pat+=`<ellipse cx="${r1(gx-2)}" cy="${r1(cy+mo-S.ht*.2)}" rx="6" ry="9" fill="#1a2028" opacity=".55"/>`;
 // pectoral and pelvic fins (in front of body)
 const pt=S.pect||tg+.04,px=X(pt),py=cy+mo+S.hb*.3;
 const pect=`M${r1(px)} ${r1(py)}C${r1(px+18)} ${r1(py+2)} ${r1(px+44)} ${r1(py+12)} ${r1(px+52)} ${r1(py+24)}C${r1(px+36)} ${r1(py+28)} ${r1(px+14)} ${r1(py+20)} ${r1(px-2)} ${r1(py+8)}Z`;
 front+=`<path d="${pect}" fill="${low}" opacity=".9"/>`+rays(pect,[8,16,24,32,40].map(d=>`<path d="M${r1(px)} ${r1(py+4)}L${r1(px+d+12)} ${r1(py+d*.5+8)}"/>`).join(""),finD,.4);
 if(S.pelv){const vx=X(S.pelv),vy=bot(S.pelv)-3,pv=`M${r1(vx)} ${r1(vy)}C${r1(vx+14)} ${r1(vy+6)} ${r1(vx+34)} ${r1(vy+20)} ${r1(vx+42)} ${r1(vy+28)}C${r1(vx+26)} ${r1(vy+28)} ${r1(vx+8)} ${r1(vy+16)} ${r1(vx-4)} ${r1(vy+2)}Z`;
  back+=`<path d="${pv}" fill="${low}"/>`+rays(pv,[6,14,22,30].map(d=>`<path d="M${r1(vx)} ${r1(vy)}L${r1(vx+d+10)} ${r1(vy+d*.6+6)}"/>`).join(""),finD,.4);
  if(S.whiteEdge)back+=`<path d="M${r1(vx-2)} ${r1(vy+1)}C${r1(vx+12)} ${r1(vy+8)} ${r1(vx+30)} ${r1(vy+22)} ${r1(vx+40)} ${r1(vy+28)}" stroke="#fff" stroke-width="3" fill="none" opacity=".9"/>`}
 // head: mouth, beak, barbels, eye
 const ex=X(S.eye?.t||(S.pm*.2+.025)),er=S.eye?.r||Math.max(6,Math.min(10,(S.ht+S.hb)*.09)),ey=cy+mo-S.ht*sh(S.eye?.t||(S.pm*.2+.025))*.5;
 let head="";
 if(S.beak)back+=`<path d="M${x0+4} ${cy-2}L${x0-14} ${cy-1}L${x0-50} ${cy+1}L${x0+4} ${cy+3}Z" fill="${S.c[0]}"/><path d="M${x0+6} ${cy+1}L${x0-62} ${cy+3}L${x0+6} ${cy+6}Z" fill="${S.c[1]}"/>`;
 if(S.mouth)head+=`<path d="M${x0+2} ${cy+mo+(S.mouthDown?S.hb*.15:1)}C${r1(x0+S.mouth*.4)} ${cy+mo+3} ${r1(x0+S.mouth*.75)} ${cy+mo+4} ${r1(x0+S.mouth)} ${cy+mo+(S.mouthDown?2:1)}" stroke="#1a1c10" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
 const bc="#3a3020";
 if(S.barbels==="wels")head+=`<path d="M${x0+10} ${cy+mo-2}C${x0+40} ${cy-34} ${x0+90} ${cy-30} ${x0+130} ${cy+6}" stroke="${bc}" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M${x0+14} ${cy+mo+6}c-4 14 -2 22 6 30M${x0+22} ${cy+mo+8}c0 12 4 18 12 22" stroke="${bc}" stroke-width="1.8" fill="none"/>`;
 if(S.barbels==="carp")head+=`<path d="M${x0+3} ${cy+mo+2}c-2 8 0 12 6 16M${x0+16} ${cy+mo+5}c0 7 2 10 7 12" stroke="${bc}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
 if(S.barbels==="barbe")head+=`<path d="M${x0+4} ${cy+mo+S.hb*.15}c-3 8 -2 14 4 18M${x0+12} ${cy+mo+S.hb*.17}c-1 8 1 12 6 16M${x0+22} ${cy+mo+S.hb*.2}c0 8 3 12 8 14" stroke="${bc}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
 if(S.barbels==="tiny")head+=`<path d="M${x0+6} ${cy+mo+3}c-1 5 0 7 4 9" stroke="${bc}" stroke-width="1.8" fill="none"/>`;
 if(S.barbels==="chin")head+=`<path d="M${x0+18} ${r1(cy+mo+S.hb*.4)}c0 8 2 12 -2 18" stroke="${bc}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
 head+=`<circle cx="${r1(ex)}" cy="${r1(ey)}" r="${r1(er)}" fill="${S.eye?.iris||"#f1d36a"}"/><circle cx="${r1(ex+er*.12)}" cy="${r1(ey)}" r="${r1(er*.52)}" fill="#111"/><circle cx="${r1(ex-er*.18)}" cy="${r1(ey-er*.25)}" r="${r1(Math.max(1.2,er*.18))}" fill="#fff"/>`;
 const [cb,cm,cbe]=S.c;
 return `<svg viewBox="0 0 600 200"${cls} aria-hidden="true"><defs><clipPath id="${id}"><path d="${body}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cb}"/><stop offset=".42" stop-color="${cm}"/><stop offset=".6" stop-color="${mix(cm,cbe,.55)}"/><stop offset=".72" stop-color="${cbe}"/><stop offset="1" stop-color="${cbe}"/></linearGradient>${defs}</defs>
 ${back}<path d="${body}" fill="url(#${id}g)"/><g clip-path="url(#${id})">${pat}</g>${front}${head}</svg>`;
}
function flatArt(S,id,cls){
 const [cb,cm]=S.c;let spots="",s=9;const rnd=()=>{s=s*16807%2147483647;return(s%10000)/10000};
 for(let i=0;i<(S.pat==="plaice"?16:40);i++){const a=rnd()*Math.PI*2,rr=Math.sqrt(rnd());const x=300+Math.cos(a)*rr*190,y=100+Math.sin(a)*rr*58;
  spots+=S.pat==="plaice"?`<circle cx="${x|0}" cy="${y|0}" r="${(6+rnd()*4)|0}" fill="#e8642a" opacity=".9"/>`:`<circle cx="${x|0}" cy="${y|0}" r="${(2+rnd()*4)|0}" fill="#2a2414" opacity=".35"/>`}
 let rays="";for(let i=0;i<44;i++){const a=Math.PI*(.12+i/44*1.76)*-1;rays+=`<path d="M${(300+Math.cos(a)*210)|0} ${(100+Math.sin(a)*64)|0}L${(300+Math.cos(a)*236)|0} ${(100+Math.sin(a)*84)|0}"/>`;rays+=`<path d="M${(300+Math.cos(-a)*210)|0} ${(100+Math.sin(-a)*64)|0}L${(300+Math.cos(-a)*236)|0} ${(100+Math.sin(-a)*84)|0}"/>`}
 return `<svg viewBox="0 0 600 200"${cls} aria-hidden="true"><defs><radialGradient id="${id}g" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="${cm}"/><stop offset="1" stop-color="${cb}"/></radialGradient><clipPath id="${id}"><ellipse cx="300" cy="100" rx="228" ry="70"/></clipPath></defs>
 <path d="M500 100L586 56L572 100L586 144Z" fill="${S.fin}"/><path d="M510 100L580 62M510 100L576 100M510 100L580 138" stroke="${S.finD}" stroke-width="2" opacity=".4"/>
 <ellipse cx="300" cy="100" rx="240" ry="88" fill="${S.fin}"/><g stroke="${S.finD}" stroke-width="2" opacity=".35">${rays}</g>
 <ellipse cx="300" cy="100" rx="228" ry="70" fill="url(#${id}g)"/><g clip-path="url(#${id})">${spots}<path d="M120 100C240 92 380 92 520 100" stroke="#2a2010" stroke-width="2" fill="none" opacity=".35"/><path d="M118 40C140 70 140 130 118 160" stroke="#2a2010" stroke-width="3" fill="none" opacity=".4"/></g>
 <path d="M66 112c10 4 22 4 30 -2" stroke="#1a1408" stroke-width="3" fill="none"/>
 <circle cx="92" cy="80" r="8" fill="#f1d36a"/><circle cx="93" cy="80" r="4.2" fill="#111"/><circle cx="104" cy="96" r="8" fill="#f1d36a"/><circle cx="105" cy="96" r="4.2" fill="#111"/></svg>`;
}
function hexRgb(h){h=h.replace("#","");return[0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
function mix(a,b,t){const A=hexRgb(a),B=hexRgb(b);return"#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join("")}
function shade(a,t){return mix(a,t<0?"#000000":"#ffffff",Math.abs(t))}
