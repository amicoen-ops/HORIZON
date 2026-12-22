// HORIZON © Enrico D'Amico — prova della salita anticipata e della strada davanti (segnalazione dell'autore, 22/12/2026, volo verso Aosta).
// Prende le funzioni vere da www/index.html. Esce con 1 se qualcosa non va.
'use strict';
const fs=require('fs'), path=require('path'), html=fs.readFileSync(path.join(__dirname,'..','www','index.html'),'utf8');
const pezzo=(a,b)=>{ const i=html.indexOf(a), j=html.indexOf(b,i); if(i<0||j<0){ console.error('non trovo '+a); process.exit(1); } return html.slice(i,j); };
const D2R=Math.PI/180, R2D=180/Math.PI, O={lat:45.3,lon:7.8}, S={}, NAV={}, PH={};
const enu=(lat,lon,ref)=>{ ref=ref||O; return {E:(lon-ref.lon)*111320*Math.cos(ref.lat*D2R),N:(lat-ref.lat)*110540}; }, wrap360=x=>((x%360)+360)%360, angDiff=(a,b)=>((a-b+540)%360)-180;
const distBrg=(a,b)=>{ const p=enu(b.lat,b.lon,a); return {d:Math.hypot(p.E,p.N),brg:wrap360(Math.atan2(p.E,p.N)*R2D)}; };
new Function('PH','S','NAV','enu','distBrg','angDiff','D2R',pezzo('PH.viaDavanti=function','// ---- la quota si prende per tempo'))(PH,S,NAV,enu,distBrg,angDiff,D2R);
new Function('PH',pezzo('PH.salitaCalc=function','PH.salitaPresto=function'))(PH);
let errori=0; const ok=(v,m)=>{ console.log((v?'OK   ':'ERRORE ')+m); if(!v) errori++; };
// valle a gomito: 5 km a nord, poi 10 km a ovest
const q=(n,E,N)=>({id:n,lat:O.lat+N/110540,lon:O.lon+E/(111320*Math.cos(O.lat*D2R))});
const A=q('A',0,0), B=q('B',0,5000), C=q('C',-10000,5000); Object.assign(S,{lat:A.lat,lon:A.lon,trk:0,hdg:0}); Object.assign(NAV,{dest:B,from:A,app:null,route:{idx:1,r:{wps:[A,B,C]}}});
let v=PH.viaDavanti(10000), p=PH.viaPunto(v,8000);
ok(v&&Math.abs(p.E+3000)<60&&Math.abs(p.N-5000)<60,'a 8 km si guarda dopo la curva, lungo la rotta');
p=PH.viaPunto(v,16000); ok(Math.abs(p.N-5000)<60&&p.E<-10900,'oltre l\'ultimo punto si prosegue dritto');
S.trk=90; ok(PH.viaDavanti(10000)===null,'prua 90° fuori rotta: si guarda dritto come prima'); S.trk=0;
S.lon=q('x',2000,0).lon; ok(PH.viaDavanti(10000)===null,'2 km a lato della rotta: si guarda dritto come prima'); S.lon=A.lon;
NAV.app={}; ok(PH.viaDavanti(10000)===null,'nel circuito: non si usa'); NAV.app=null; PH.MAN={}; ok(PH.viaDavanti(10000)===null,'durante una manovra: non si usa'); PH.MAN={type:'su'}; S.trk=180; ok(PH.viaDavanti(10000,true)!==null,'in spirale di salita, prua a sud: il terreno resta quello della rotta'); PH.MAN=null; S.trk=0;
// salita graduale 0,1 ft al metro (100 ft ogni km)
let r=PH.salitaCalc([{d:20000,req:5000}],3000,2500,0.1); ok(r&&r.need===5000,'cresta a 20 km che chiede 5000 ft, aereo a 3000: si comincia adesso');
r=PH.salitaCalc([{d:30000,req:5000}],3000,2500,0.1); ok(!r||r.need==null,'la stessa cresta a 30 km: c\'è tempo, non si dice niente');
r=PH.salitaCalc([{d:20000,req:2400}],2500,2500,0.1); ok(!r||r.need==null,'terreno sotto la quota della tratta: niente');
r=PH.salitaCalc([{d:10000,req:4000},{d:15000,req:4600}],2900,2500,0.1); ok(r&&r.need===4600,'due creste vicine: si sale una volta sola, alla più alta');
console.log(errori?`\n${errori} ERRORI`:'\nTutto a posto'); process.exit(errori?1:0);
