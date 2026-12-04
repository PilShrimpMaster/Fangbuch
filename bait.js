/* Ready-made illustrations for natural baits (Naturköder), same flat-gradient style as the fish.
   NATBAITS: [key, name, keywords]. natBaitSvg(key) returns an SVG (viewBox 0 0 300 150). */
const NATBAITS=[
 ["tauwurm","Tauwurm",/tauwurm|regenwurm|wurm$/],
 ["dendrobena","Dendrobena",/dendro/],
 ["mistwurm","Mistwurm / Rotwurm",/mistwurm|rotwurm|kompostwurm/],
 ["made","Made",/^made|maden|weiße made|rote made/],
 ["bienenmade","Bienenmade",/bienenmade|wachsmotte|wachsmade/],
 ["mehlwurm","Mehlwurm",/mehlwurm/],
 ["caster","Caster",/caster|puppe/],
 ["zuckmueckenlarve","Mückenlarve",/zuckmücke|mückenlarve|bloodworm|rote mückenlarve/],
 ["mais","Mais",/mais/],
 ["brot","Brotflocke",/brot/],
 ["teig","Teig",/teig|paste/],
 ["heuschrecke","Heuschrecke",/heuschrecke|grashüpfer|grille/]
];
const natBaitKey=name=>{const n=String(name||"").toLowerCase().trim();const m=NATBAITS.find(x=>x[2].test(n));return m?m[0]:null};
function natBaitSvg(key){
 const id="nb"+Math.random().toString(36).slice(2,7);
 const wrap=(inner,defs="")=>`<svg viewBox="0 0 300 150" aria-hidden="true"><defs>${defs}</defs>${inner}</svg>`;
 // a worm along a smooth curve: outline, body, segments, highlight, optional saddle
 const worm=(d,w,col,dark,light,opt={})=>{
  const seg=opt.seg||5;
  return `<path d="${d}" stroke="${dark}" stroke-width="${w+3}" fill="none" stroke-linecap="round"/>
  <path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>
  ${opt.bands?`<path d="${d}" stroke="${opt.bands}" stroke-width="${w*.92}" fill="none" stroke-dasharray="${seg*1.2} ${seg*1.6}" opacity=".55"/>`:""}
  <path d="${d}" stroke="${dark}" stroke-width="${w*.96}" fill="none" stroke-dasharray="1.1 ${seg}" opacity=".45"/>
  ${opt.saddle?`<path d="${d}" pathLength="100" stroke="${opt.saddle}" stroke-width="${w+1.5}" fill="none" stroke-dasharray="0 ${opt.sat||26} 9 100"/>`:""}
  <path d="${d}" stroke="${light}" stroke-width="${Math.max(1.5,w*.22)}" fill="none" stroke-linecap="round" opacity=".55" transform="translate(0 ${-w*.22})"/>`};
 // a segmented larva: overlapping ellipses along a gentle arc
 const larva=(cx,cy,len,h,rot,col,dark,light,head,n=11)=>{
  let s="";for(let i=0;i<n;i++){const t=i/(n-1),x=-len/2+len*t,k=Math.sin(Math.PI*(.12+.76*t)),r=h*(.55+.45*k);s+=`<ellipse cx="${x.toFixed(1)}" cy="${(-Math.sin(Math.PI*t)*h*.35).toFixed(1)}" rx="${(len/n*.75).toFixed(1)}" ry="${r.toFixed(1)}" fill="${col}" stroke="${dark}" stroke-width="1.4"/>`}
  const hx=-len/2-len/n*.35,hy=0;
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})">${s}<path d="M${-len/2} ${-h*.55}Q0 ${-h*1.25} ${len/2} ${-h*.55}" stroke="${light}" stroke-width="${h*.28}" fill="none" stroke-linecap="round" opacity=".5"/>${head?`<ellipse cx="${hx}" cy="${hy}" rx="${h*.42}" ry="${h*.5}" fill="${head}"/>`:""}</g>`};
 switch(key){
  case"tauwurm":return wrap(worm("M30 92C60 40 110 40 140 80S220 128 262 60",15,"#c9707a","#6e2c34","#f2c2c6",{saddle:"#e0948a",seg:5.5,sat:30}));
  case"dendrobena":return wrap(worm("M34 96C70 52 110 56 150 84S226 112 262 58",11,"#a8384a","#4e1420","#e58a98",{bands:"#e8b04a",seg:5,saddle:"#d06a6a",sat:28}));
  case"mistwurm":return wrap(worm("M40 98C76 58 116 64 150 88S222 104 256 64",8,"#b8343c","#521418","#ec8a8a",{bands:"#f0c050",seg:4.2}));
  case"made":return wrap(larva(110,70,90,15,-8,"#f4ecd8","#b8a888","#fff","#5a4a3a")+larva(196,96,84,14,12,"#f0e6cc","#b0a080","#fff","#5a4a3a")+larva(150,112,70,12,-24,"#e86a5a","#8a2a20","#f8b0a0","#4a2a20"));
  case"bienenmade":return wrap(larva(120,72,120,24,-6,"#f6eedc","#c4b494","#fff","#7a4a22",10)+larva(206,104,92,20,14,"#f2e8d0","#bcac8c","#fff","#7a4a22",9));
  case"mehlwurm":return wrap(larva(150,78,190,13,-10,"#d4a04a","#7a5420","#f4d48a","#6a3a14",16)+`<path d="M58 92l-12 6M58 98l-10 10" stroke="#6a3a14" stroke-width="2.5" stroke-linecap="round"/>`);
  case"zuckmueckenlarve":return wrap(worm("M40 70C80 50 120 90 160 70S230 60 262 84",5,"#c4202a","#5a0a10","#f07070",{seg:3})+worm("M50 112C90 96 130 122 170 104S236 98 258 118",5,"#c4202a","#5a0a10","#f07070",{seg:3}));
  case"caster":{let s="";[[100,70,-20,"#8a4a1e"],[168,64,10,"#b06a2a"],[132,104,-4,"#6a3a16"],[204,100,24,"#c4843a"]].forEach(([x,y,r,c],i)=>{s+=`<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="30" ry="13" fill="url(#${id}c${i})" stroke="#3a1e08" stroke-width="1.5"/><path d="M-18 -4v8M-8 -6v12M2 -6v12M12 -5v10" stroke="#3a1e08" stroke-width="1.2" opacity=".4"/><ellipse cx="-6" cy="-6" rx="14" ry="3" fill="#fff" opacity=".35"/></g>`});
   return wrap(s,[0,1,2,3].map(i=>`<linearGradient id="${id}c${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${["#b8743a","#d89a4e","#8a5226","#e4ac5e"][i]}"/><stop offset="1" stop-color="${["#6a3412","#8a4a1e","#4a2408","#9a5a22"][i]}"/></linearGradient>`).join(""))}
  case"mais":{let s="";[[96,66,-14],[150,82,8],[206,64,22],[124,108,-30],[184,112,16]].forEach(([x,y,r])=>{s+=`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-17 -14Q0 -22 17 -14L13 16Q0 22 -13 16Z" fill="url(#${id}m)" stroke="#b07a08" stroke-width="1.6"/><path d="M-9 -12Q0 -16 9 -12L7 -2Q0 1 -7 -2Z" fill="#fff6b0" opacity=".7"/><path d="M-6 14Q0 17 6 14" stroke="#d49a10" stroke-width="2" fill="none"/></g>`});
   return wrap(s,`<linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#f0a818"/></linearGradient>`)}
  case"brot":return wrap(`<path d="M70 60C90 30 150 28 190 40C230 34 252 62 238 90C232 118 196 126 160 118C120 128 74 122 64 98C54 84 60 70 70 60Z" fill="#c8924a"/><path d="M78 64C96 40 150 38 186 48C222 44 238 66 228 90C222 110 194 116 160 110C124 118 84 112 76 96C68 84 70 72 78 64Z" fill="url(#${id}b)"/>${[[110,70],[150,62],[190,72],[130,94],[176,96],[96,84],[210,88],[158,82]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="${3+i%3}" ry="${2+i%2}" fill="#d8c8a0" opacity=".8"/>`).join("")}`,
   `<radialGradient id="${id}b" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#efe2c6"/></radialGradient>`);
  case"teig":return wrap(`<circle cx="118" cy="80" r="40" fill="url(#${id}t)"/><circle cx="196" cy="92" r="30" fill="url(#${id}t)"/><ellipse cx="104" cy="64" rx="12" ry="7" fill="#fff" opacity=".45"/><ellipse cx="186" cy="80" rx="9" ry="5" fill="#fff" opacity=".45"/>${[[126,96],[140,72],[100,90],[206,104],[188,100]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="#a0703a" opacity=".5"/>`).join("")}`,
   `<radialGradient id="${id}t" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#f6e2c0"/><stop offset=".7" stop-color="#e2b884"/><stop offset="1" stop-color="#b88a54"/></radialGradient>`);
  case"heuschrecke":return wrap(`<path d="M150 70L206 32L214 38L162 78Z" fill="#5a8a2a"/><path d="M196 66L232 112" stroke="#4a7a22" stroke-width="5" stroke-linecap="round"/><path d="M100 82L84 116M118 86L112 118" stroke="#4a7a22" stroke-width="4" stroke-linecap="round"/>
   <path d="M60 76C70 56 120 52 180 58C220 62 240 72 236 82C230 94 190 96 130 96C88 96 54 94 60 76Z" fill="url(#${id}h)" stroke="#2e5414" stroke-width="2"/><path d="M84 66C110 54 170 52 226 66C190 66 130 64 84 72Z" fill="#9cc84a" opacity=".7"/>
   <path d="M160 64C176 40 214 30 236 48C228 70 210 80 186 92C182 80 174 70 160 64Z" fill="#6a9a32" stroke="#2e5414" stroke-width="2"/><path d="M178 66L230 46M184 76L226 56" stroke="#2e5414" stroke-width="1.5" opacity=".5"/>
   <ellipse cx="66" cy="78" rx="16" ry="14" fill="#6a9a32" stroke="#2e5414" stroke-width="2"/><circle cx="60" cy="74" r="5" fill="#2a2a1a"/><circle cx="58.5" cy="72.5" r="1.5" fill="#fff"/><path d="M56 66C40 40 30 30 14 24M60 66C52 40 48 30 40 18" stroke="#2e5414" stroke-width="2" fill="none"/>`,
   `<linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a8a22"/><stop offset="1" stop-color="#a8d050"/></linearGradient>`);
 }
 return "";
}
