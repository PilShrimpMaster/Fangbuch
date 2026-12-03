/* Reference data for the Fangbuch. Plain globals, loaded before app.js. */
const METHODS=["Spinnfischen","Posenangeln","Grundangeln","Feeder","Fliegenfischen","Ansitz","Vertikalangeln","Schleppangeln","Brandungsangeln","Dropshot","Pilken","Stippen"];
const WEATHER=["Sonnig","Leicht bewölkt","Bedeckt","Regen","Gewitter","Nebel","Windig","Schnee"];
const WINDDIR=["N","NO","O","SO","S","SW","W","NW"];
const WATERS=["See","Fluss","Kanal","Bach","Teich","Baggersee","Talsperre","Ostsee","Nordsee","Hafen","Forellensee"];
const MON=["Jan","Feb","Mär","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"];
const WD=["Mo","Di","Mi","Do","Fr","Sa","So"];
const SPGROUPS=["Raubfisch","Friedfisch","Salmonide","Meer"];
const groupName=g=>g==="Meer"?"Meeresfische":g==="Salmonide"?"Salmoniden":g+"e";
/* name, latin, group, typical, max, habitat, info, baits, season, shape [h/l ratio, body, belly, pattern] */
const LEX=[
["Hecht","Esox lucius","Raubfisch","50–90 cm","bis ca. 130 cm","Krautreiche Seen, langsame Flüsse, Kanäle","Lauerjäger mit flachem Entenschnabel-Maul. Steht an Schilfkanten, Krautfeldern und Totholz.","Gummifisch, Wobbler, Blinker, Köderfisch","Frühjahr nach der Schonzeit und Herbst",[.2,"#5f7a3a","#e6e2b8","spots"]],
["Zander","Sander lucioperca","Raubfisch","40–70 cm","bis ca. 100 cm","Trübe Seen, Flüsse und Kanäle mit hartem Grund","Dämmerungsjäger mit sehr vorsichtigem Biss. Liebt Steinpackungen, Buhnen und Kanten.","Gummifisch am Jig, Köderfisch, flachlaufende Wobbler","Sommer bis Spätherbst, Dämmerung",[.22,"#7d8a78","#e9ece4","bars"]],
["Barsch","Perca fluviatilis","Raubfisch","15–30 cm","bis ca. 50 cm","Fast alle Gewässer","Jagt im Schwarm, große Exemplare stehen einzeln an Strukturen. Typisch: schwarze Querbinden, rote Flossen.","Spinner, Dropshot, kleine Gummifische, Wurm","Ganzjährig, Herbst besonders gut",[.3,"#6e8a3a","#f0e6c0","bars"]],
["Wels","Silurus glanis","Raubfisch","80–150 cm","über 250 cm","Große Flüsse, warme Seen","Größter Süßwasserfisch Europas, vor allem nachts aktiv. Lange Barteln, riesiges Maul.","Köderfisch, Tauwurmbündel, Klopfen, U-Pose","Warme Sommernächte",[.17,"#4a4a42","#d9d4c4","plain"]],
["Rapfen","Leuciscus aspius","Raubfisch","40–70 cm","bis ca. 100 cm","Strömungsreiche Flüsse, Buhnenfelder","Raubender Karpfenfisch, jagt Kleinfische spritzend an der Oberfläche.","Schnell geführte Blinker, Jerkbaits, Oberflächenköder","Sommer",[.24,"#6f8590","#eef1f2","plain"]],
["Aal","Anguilla anguilla","Raubfisch","40–80 cm","bis ca. 130 cm","Flüsse, Seen, Kanäle","Nachtaktiv und stark gefährdet. Schonend behandeln, Regeln je Gewässer beachten.","Tauwurm, Köderfisch, Fischfetzen","Warme Sommernächte, nach Gewittern",[.08,"#4d4a2e","#d8cf9e","plain"]],
["Quappe","Lota lota","Raubfisch","30–50 cm","bis ca. 80 cm","Kühle, klare Flüsse und Seen","Einziger Dorschartiger im Süßwasser, im Winter am aktivsten, laicht unter dem Eis.","Tauwurm, Fischfetzen, Köderfisch","Winter, nachts",[.16,"#6b5e3a","#d8ccaa","spots"]],
["Döbel","Squalius cephalus","Friedfisch","30–50 cm","bis ca. 70 cm","Fließgewässer, auch Seen","Scheuer Allesfresser mit breitem Kopf. Nimmt Brot und Kirschen ebenso wie kleine Wobbler.","Brot, Kirschen, Spinner, kleine Wobbler","Sommer",[.26,"#5c6b6e","#e8ecea","plain"]],
["Aland","Leuciscus idus","Friedfisch","30–50 cm","bis ca. 80 cm","Größere Flüsse, Altarme, Brackwasser","Kräftiger Weißfisch mit rötlichen Flossen, oft in Schwärmen.","Made, Mais, Wurm, kleine Spinner","Frühjahr und Herbst",[.3,"#6c7a7e","#eceeea","plain"]],
["Karpfen","Cyprinus carpio","Friedfisch","50–80 cm","über 120 cm","Nährstoffreiche Seen, Teiche, Flüsse","Starker Kämpfer, gründelt am Boden. Vier Barteln am Maul.","Boilies, Mais, Frühstücksfleisch, Teig","Mai bis Oktober",[.36,"#8a6d2e","#ead7a0","scales"]],
["Schleie","Tinca tinca","Friedfisch","25–45 cm","bis ca. 65 cm","Verkrautete Teiche und Seen","Grünlich-golden mit roten Augen. Beißt gern früh morgens am Krautrand.","Mais, Made, Wurm","Frühsommer, Morgendämmerung",[.33,"#5b6a2a","#c9c27a","plain"]],
["Brasse","Abramis brama","Friedfisch","30–50 cm","bis ca. 80 cm","Seen, langsame Flüsse","Hochrückig und seitlich abgeflacht, zieht in großen Schwärmen.","Made, Mais, Wurm am Feeder","Sommer, abends",[.42,"#7a7560","#e0dccb","plain"]],
["Rotauge","Rutilus rutilus","Friedfisch","15–25 cm","bis ca. 45 cm","Fast überall","Häufigster Weißfisch Deutschlands, erkennbar am roten Auge.","Made, Caster, Brot","Ganzjährig",[.32,"#5f7480","#eef0f0","plain"]],
["Rotfeder","Scardinius erythrophthalmus","Friedfisch","15–25 cm","bis ca. 45 cm","Pflanzenreiche, stille Gewässer","Leuchtend rote Flossen, steht oberflächennah.","Brot, Made an der Oberfläche","Sommer",[.34,"#7a7a48","#ece6c4","plain"]],
["Karausche","Carassius carassius","Friedfisch","15–25 cm","bis ca. 50 cm","Kleine Teiche, Tümpel","Sehr robust, aber gefährdet. Hochrückig und goldbraun.","Wurm, Made, Teig","Sommer",[.44,"#8a7432","#e6d49a","plain"]],
["Barbe","Barbus barbus","Friedfisch","40–60 cm","bis ca. 90 cm","Strömungsstarke Flüsse mit Kiesgrund","Kampfstarker Grundfisch mit vier Barteln.","Käse, Frühstücksfleisch, Wurm am Feeder","Sommer bis Herbst",[.2,"#7d6f4a","#e6dcc0","plain"]],
["Bachforelle","Salmo trutta fario","Salmonide","25–40 cm","bis ca. 80 cm","Kühle, sauerstoffreiche Bäche und Flüsse","Standorttreu, mit roten und schwarzen Punkten. Steht hinter Steinen und unter Ufern.","Spinner, Nymphe, Trockenfliege, Wurm","Frühjahr und Sommer",[.24,"#7a6a3a","#efe2b4","dots"]],
["Regenbogenforelle","Oncorhynchus mykiss","Salmonide","30–50 cm","bis ca. 90 cm","Forellenseen, Bäche, Talsperren","Aus Nordamerika eingeführt, wird häufig besetzt. Rosa Seitenband.","Forellenteig, Spirolino, Spinner, Bienenmade","Ganzjährig am Forellensee",[.25,"#5f7462","#f2e0e0","dots"]],
["Meerforelle","Salmo trutta trutta","Salmonide","40–70 cm","über 100 cm","Ostseeküste, Flussmündungen","Wanderform der Forelle, silbern im Meer. Das Ziel der Küstenangler.","Küstenblinker, Wobbler, Streamer","Frühjahr und Herbst an der Küste",[.24,"#7a8a96","#f2f4f4","dots"]],
["Äsche","Thymallus thymallus","Salmonide","30–40 cm","bis ca. 60 cm","Klare Flüsse mit Kiesgrund","Große, farbige Rückenflosse, die „Fahne“. Gilt als Zeiger sauberer Flüsse.","Nymphe, Trockenfliege","Herbst",[.22,"#6e7a80","#e6ebec","dots"]],
["Saibling","Salvelinus alpinus / fontinalis","Salmonide","25–40 cm","bis ca. 80 cm","Kalte, tiefe Seen und Bäche","Seesaibling in tiefen Alpenseen, Bachsaibling in kühlen Bächen. Heller Flossensaum.","Hegene, Spinner, Wurm","Frühjahr",[.24,"#4f5e4a","#f0a068","dots"]],
["Huchen","Hucho hucho","Salmonide","70–100 cm","bis ca. 150 cm","Donau und Zuflüsse","Der „Donaulachs“, selten und streng geschützt. Regeln unbedingt prüfen.","Großer Zopf, große Wobbler","Winter",[.17,"#7a6450","#ead8c4","dots"]],
["Lachs","Salmo salar","Salmonide","60–90 cm","über 120 cm","Wiederansiedlung in Rhein, Elbe, Weser","In Deutschland meist ganzjährig geschützt. Gefangene Lachse sofort zurücksetzen.","–","Geschützt",[.24,"#6e8090","#f2f4f4","dots"]],
["Dorsch","Gadus morhua","Meer","40–70 cm","über 100 cm","Ostsee, Nordsee, Norwegen","Klassischer Kutterfisch. Fangbeschränkungen in der Ostsee ändern sich, vor der Tour prüfen.","Pilker, Gummifisch, Wattwurm","Herbst bis Frühjahr",[.24,"#8a7a52","#eee6cc","spots"]],
["Wolfsbarsch","Dicentrarchus labrax","Meer","40–60 cm","bis ca. 100 cm","Nordsee, Atlantik, Ärmelkanal","Kampfstarker Küstenräuber in der Brandung. EU-Mindestmaß und Entnahmeregeln beachten.","Wobbler, Gummifisch, Sandaal","Sommer und Herbst",[.26,"#6d7a86","#f0f2f2","plain"]],
["Makrele","Scomber scombrus","Meer","25–35 cm","bis ca. 50 cm","Nordsee, im Sommer auch Ostsee","Schneller Schwarmfisch mit grün-schwarzen Wellenlinien.","Heringspaternoster, kleine Blinker","Sommer",[.2,"#2f6a6a","#eef2f0","waves"]],
["Hering","Clupea harengus","Meer","20–30 cm","bis ca. 40 cm","Ostsee, Häfen, Bodden","Im Frühjahr ziehen riesige Schwärme in die Häfen.","Heringspaternoster","März bis Mai",[.22,"#4a6a8a","#f2f4f6","plain"]],
["Hornhecht","Belone belone","Meer","50–80 cm","bis ca. 95 cm","Ostseeküste","Schnabel voller Zähne, grüne Gräten, springt im Drill.","Blinker mit Seidenfaden, Fetzen an der Pose","Mai und Juni",[.07,"#3a6a7a","#e8f0f0","plain"]],
["Scholle","Pleuronectes platessa","Meer","25–40 cm","bis ca. 60 cm","Sandgrund an Nord- und Ostsee","Plattfisch mit orangeroten Punkten auf der Oberseite.","Wattwurm, Seeringelwurm, Brandungsmontage","Herbst",[.5,"#7a6a4a","#7a6a4a","dots"]],
["Flunder","Platichthys flesus","Meer","25–35 cm","bis ca. 50 cm","Küste, Flussmündungen","Plattfisch, der auch weit ins Brackwasser zieht.","Wattwurm, Brandungsmontage","Frühjahr und Herbst",[.48,"#6a6a50","#6a6a50","plain"]],
["Seelachs","Pollachius virens","Meer","50–80 cm","über 100 cm","Norwegen, nördliche Nordsee","Auch „Köhler“. Kampfstarker Schwarmräuber an Riffkanten.","Pilker, große Gummifische","Sommer",[.22,"#3e4a52","#dfe4e6","plain"]]
];
const LEXMAP=Object.fromEntries(LEX.map(l=>[l[0].toLowerCase(),l]));
const SPECIES=LEX.map(l=>l[0]);
/* Richtwerte: min cm, closed season MM-DD..MM-DD. Vary by Bundesland and water. */
/* Bayern: AVBayFiG, Anlage zu § 11 (Fassung gültig ab 01.06.2025). Bezirke und Vereine können abweichen. */
const RULES_REGION="Bayern";
const DEFAULT_RULES={
 "Hecht":{min:50,from:"02-15",to:"04-30"},
 "Zander":{min:50,from:"02-15",to:"04-30"},
 "Bachforelle":{min:26,from:"10-01",to:"03-15"},
 "Regenbogenforelle":{min:26,from:"12-15",to:"03-15"},
 "Seeforelle":{min:60,from:"10-01",to:"03-15"},
 "Seesaibling":{min:30,from:"10-01",to:"12-31"},
 "Äsche":{min:35,from:"01-01",to:"04-30"},
 "Huchen":{min:90,from:"02-15",to:"06-30"},
 "Renke":{min:30,from:"10-15",to:"12-31"},
 "Nase":{min:30,from:"03-01",to:"04-30"},
 "Barbe":{min:40,from:"05-01",to:"06-30"},
 "Rapfen":{min:40,from:"03-01",to:"04-30"},
 "Aland":{min:30,from:"03-01",to:"04-30"},
 "Schleie":{min:26,from:"05-01",to:"06-30"},
 "Aal":{min:50,from:"10-01",to:"12-31"},
 "Quappe":{min:40},
 "Karpfen":{min:35},
 "Frauennerfling":{from:"01-01",to:"12-31"},
 "Perlfisch":{from:"01-01",to:"12-31"},
 "Karausche":{from:"01-01",to:"12-31"},
 "Meerforelle":{from:"01-01",to:"12-31"},
 "Lachs":{from:"01-01",to:"12-31"}
};

/* The app's motif: a pike in side view, facing left. viewBox 0 0 600 200. */
function pikeSvg(o={}){
 const id="pk"+Math.random().toString(36).slice(2,7);
 const body="M16 99C30 93 52 86 82 80C112 72 160 66 230 64C300 62 380 64 430 72C462 77 488 86 506 94L506 108C488 116 462 124 430 128C380 136 300 140 230 138C170 136 120 130 88 122C62 116 36 108 16 103Z";
 let spots="",s=11;
 for(let i=0;i<46;i++){s=s*16807%2147483647;const x=135+(s%340);s=s*16807%2147483647;const y=72+(s%36);s=s*16807%2147483647;const r=3+(s%4);
  spots+=`<ellipse cx="${x}" cy="${y}" rx="${r+3}" ry="${r*.55}" transform="rotate(${(s%30)-15} ${x} ${y})"/>`}
 const fin="#9a6b2a",finD="#5e3f16";
 const fins=`<path d="M398 69C410 50 432 34 452 36C470 38 480 56 484 80L470 82Z" fill="${fin}"/><path d="M412 66L420 46M430 64L440 40M448 66L456 42M464 72L468 48" stroke="${finD}" stroke-width="2.4" opacity=".5"/>
 <path d="M402 131C414 150 434 164 454 163C470 162 480 146 484 122L470 120Z" fill="${fin}"/><path d="M416 134L424 154M434 136L442 160M450 134L458 158M466 128L470 150" stroke="${finD}" stroke-width="2.4" opacity=".5"/>
 <path d="M500 92C530 74 560 52 594 34C584 62 572 82 556 101C572 120 584 140 594 168C560 150 530 128 500 110Z" fill="${fin}"/><path d="M512 94L586 42M512 108L586 160M520 101L560 101" stroke="${finD}" stroke-width="2.4" opacity=".45"/>
 <path d="M130 120C150 132 170 148 190 150C194 140 186 128 160 118Z" fill="${fin}" opacity=".95"/>
 <path d="M282 136C296 148 314 160 330 160C334 150 322 140 304 134Z" fill="${fin}" opacity=".95"/>`;
 return `<svg viewBox="0 0 600 200" ${o.cls?`class="${o.cls}"`:""} aria-hidden="true"><defs><clipPath id="${id}"><path d="${body}"/></clipPath><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f4519"/><stop offset=".45" stop-color="#5c7a31"/><stop offset=".62" stop-color="#8fa24c"/><stop offset=".63" stop-color="#ece6bf"/><stop offset="1" stop-color="#f6f1d6"/></linearGradient></defs>
 ${fins}<path d="${body}" fill="url(#${id}g)"/><g clip-path="url(#${id})"><g fill="#e3dc96" opacity=".85">${spots}</g><path d="M120 76C128 92 128 112 118 126" stroke="#2a3a14" stroke-width="3" fill="none" opacity=".55"/><path d="M0 70H600" stroke="#22330f" stroke-width="10" opacity=".25"/></g>
 <path d="M18 101C40 103 62 104 86 102" stroke="#1d2a0c" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="84" cy="88" r="8.5" fill="#f1d36a"/><circle cx="85.5" cy="88" r="4.4" fill="#111"/><circle cx="83" cy="86" r="1.6" fill="#fff"/></svg>`;
}
