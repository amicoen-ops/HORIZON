// HORIZON © Enrico D'Amico — prova di PH.terrVoceParla (terreno davanti a voce solo alle soglie scelte).
// Prende la funzione vera da www/index.html e la prova su avvicinamenti finti. Esce con 1 se qualcosa non va.
'use strict';
const fs=require('fs'), path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','www','index.html'),'utf8');
const m=html.match(/PH\.terrVoceParla=function\(T,d,alt,soglie\)\{[\s\S]*?\n\};/);
if(!m){ console.error('PH.terrVoceParla non trovata'); process.exit(1); }
const PH={}; new Function('PH',m[0])(PH);
const opz=html.match(/PH\.TV_OPZ=(\[[^\n]*\]);/); const TV=eval(opz[1]);
let errori=0; const ok=(c,msg)=>{ console.log((c?'OK   ':'ERRORE ')+msg); if(!c) errori++; };

// avvicinamento da 6,2 km a 0,3 km, un controllo ogni 0,5 s a 100 km/h (≈14 m): conta quando parla
function corsa(soglie,alt=()=>3000,da=6200,a=300){ const T={vF:null,vAlt:null}, dette=[];
  for(let d=da; d>=a; d-=14){ if(PH.terrVoceParla(T,d,alt(d),soglie)) dette.push(Math.round(d)); } return dette; }

const s51=TV.find(o=>o[0]==='5-1')[2];
let r=corsa(s51); ok(r.length===3,`5 e 1 km: parla 3 volte (primo avviso, 5 km, 1 km) → ${r.join(', ')}`);
ok(r[0]>5000 && r[1]<=5000 && r[1]>4980 && r[2]<=1000 && r[2]>980,'5 e 1 km: alle distanze giuste');
r=corsa(s51,()=>3000,4200); ok(r.length===2,`primo avviso già sotto i 5 km: parla subito e poi a 1 km → ${r.join(', ')}`);
r=corsa(TV.find(o=>o[0]==='5-3-1')[2]); ok(r.length===4,`5, 3 e 1 km: 4 volte → ${r.join(', ')}`);
r=corsa(s51,d=>d<2500?3400:3000); ok(r.length===4,`la quota da raggiungere sale di 400 ft: parla anche lì → ${r.join(', ')}`);
r=corsa(s51,d=>d<2500?3200:3000); ok(r.length===3,`la quota sale di soli 200 ft: niente voce in più → ${r.join(', ')}`);
// cresta che si allontana (nuovo rilievo più lontano): la soglia dei 5 km si può ridire
{ const T={vF:null,vAlt:null}; const p=[6000,4900,4800,5600,4950].map(d=>PH.terrVoceParla(T,d,3000,s51));
  ok(JSON.stringify(p)==='[true,true,false,false,true]',`cresta che si allontana e torna: ${JSON.stringify(p)}`); }
r=corsa(null); ok(r.length>400,`«ogni 8 s (come prima)»: la regola lascia sempre parlare (${r.length} volte; la pausa di 8 s la fa PH.alert)`);
console.log(errori?`\n${errori} ERRORI`:'\nTutto a posto'); process.exit(errori?1:0);
