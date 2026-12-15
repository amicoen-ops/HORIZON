// HORIZON © Enrico D'Amico — prova di tawsCampo e PH.terrLookMax (segnalazione di Carlo, 15/12/2026).
// Prende le funzioni vere da www/index.html. Esce con 1 se qualcosa non va.
'use strict';
const fs=require('fs'), path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','www','index.html'),'utf8');
const c=html.match(/const TAWS_CAMPO_R=[^\n]*\nfunction tawsCampo\(E,N,z,campi\)\{[\s\S]*?\n\}/);
const l=html.match(/PH\.terrLookMax=function\(dDest,ultimo\)\{[^\n]*\};/);
if(!c||!l){ console.error('funzioni non trovate in index.html'); process.exit(1); }
const PH={}; const tawsCampo=new Function('PH',c[0]+'\nreturn tawsCampo;')(PH); new Function('PH',l[0])(PH);
let errori=0; const ok=(v,msg)=>{ console.log((v?'OK   ':'ERRORE ')+msg); if(!v) errori++; };
const campi=[{E:0,N:0,elev:250},{E:20000,N:0,elev:null}];
ok(tawsCampo(1500,0,255,campi),'pista e piana a 1,5 km, 5 m sopra il campo: il TAWS tace');
ok(tawsCampo(2900,0,290,campi),'a 2,9 km, 40 m sopra il campo: tace');
ok(!tawsCampo(1500,0,320,campi),'collina a 1,5 km, 70 m sopra il campo: avvisa');
ok(!tawsCampo(3500,0,250,campi),'a 3,5 km dal campo: avvisa come prima');
ok(!tawsCampo(20000,0,100,campi),'campo senza quota: non conta');
ok(PH.terrLookMax(4000,true)===5000,'ultimo punto a 4 km: si guarda fino a 5 km');
ok(PH.terrLookMax(200,true)===1200,'ultimo punto a 200 m: si guarda fino a 1,2 km');
ok(PH.terrLookMax(15000,true)===10000,'ultimo punto a 15 km: al massimo 10 km');
ok(PH.terrLookMax(4000,false)===10000,'punto intermedio: 10 km come prima');
ok(PH.terrLookMax(null,true)===10000,'distanza sconosciuta: 10 km come prima');
console.log(errori?`\n${errori} ERRORI`:'\nTutto a posto'); process.exit(errori?1:0);
