// Conti dei calcolatori (www/calcoli.js) contro valori noti: componenti del vento, triangolo del vento, atmosfera standard ICAO.
const fs=require('fs'), path=require('path'), vm=require('vm');
const W={}; vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','www','calcoli.js'),'utf8'),{window:W,Math}); const C=W.IA517_CALC;
let bad=0; const v=(n,a,b,t)=>{ const ok=typeof a==='number'&&Math.abs(a-b)<=t; if(!ok) bad++; console.log((ok?'ok   ':'NO   ')+n+': '+(+a).toFixed(2)+' (atteso '+b+' ± '+t+')'); };
const s=(n,ok)=>{ if(!ok) bad++; console.log((ok?'ok   ':'NO   ')+n); };
let r=C.pista(360,30,20,30); v('contrario 30°',r.head,17.32,.01); v('traverso da destra',r.cross,10,.01); v('traverso con raffica',r.crossG,15,.01);
r=C.pista(180,360,10); v('in coda',r.head,-10,.01); v('pista 36 vento 270: da sinistra',C.pista(360,270,10).cross,-10,.01);
// triangolo 3-4-5: vento a 90° di 60, velocità vera 100 → al suolo 80, correzione 36,87°
r=C.deriva(0,100,90,60); v('velocità al suolo',r.gs,80,.01); v('prua a destra',r.hdg,36.87,.01); v('vento da sinistra',C.deriva(90,100,360,60).hdg,53.13,.01);
s('vento più forte dell\'aereo',C.deriva(0,50,90,60).no===1); s('contro vento non avanza',C.deriva(0,50,0,55).no===1); v('vento in fronte',C.deriva(0,100,0,30).gs,70,.01);
// andata e ritorno: il vento trovato è quello usato
let max=0; for(let t=0;t<360;t+=17) for(let d=0;d<360;d+=23){ const q=C.deriva(t,110,d,35), w=C.trova(q.hdg,110,t,q.gs); max=Math.max(max,Math.abs(w.kmh-35),Math.abs((w.dir-d+540)%360-180)); } v('andata e ritorno, errore massimo',max,0,1e-6);
s('senza vento nessuna direzione',C.trova(90,100,90,100).dir===null);
// atmosfera ICAO: 0 ft 15 °C → 0; 10000 ft densità 0,7385; 5000 ft a 30 °C → circa 7800 ft (tabelle)
r=C.aria(0,1013.25,15); v('standard al mare',r.da,0,5); v('densità relativa',r.sig,1,.001); r=C.aria(10000,1013.25,-4.81); v('densità a 10000 ft',r.sig,0.7385,.001); v('quota di densità standard a 10000 ft',r.da,10000,15);
v('5000 ft a 30 °C',C.aria(5000,1013.25,30).da,7800,120); v('QNH 1003,25: quota di pressione',C.aria(1000,1003.25,15).pa,1274,8); v('freddo, 1000 ft a −10 °C: δ 0,96439 / θ 0,91324 = σ 1,0560',C.aria(1000,1013.25,-10).da,-1874,5);
v('velocità vera a 10000 ft',C.tas(100,10000,1013.25,-4.81),116.4,.2); s('senza temperatura niente densità',C.aria(1000,1013).da===undefined&&C.tas(100,1000,1013)===null);
r=C.viaggio(110,110,14,20,30); v('un\'ora',r.min,60,.01); v('consumo',r.L,14,.01); v('resto in minuti',r.restoMin,25.71,.01); s('intacca la riserva',r.st==='att'); s('non basta',C.viaggio(200,100,14,20,30).st==='no'); s('comodo',C.viaggio(55,110,14,30,30).st==='ok');
r=C.discesa(4000,1000,120,500); v('discesa minuti',r.min,6,.01); v('discesa km',r.km,12,.01); v('pendenza',r.deg,4.36,.02); s('già in basso',C.discesa(1000,1000,100,500).no===1);
s('campi vuoti: nessun risultato',C.pista(undefined,1,1)===null&&C.deriva(1,undefined,1,1)===null&&C.viaggio(1,0)===null&&C.discesa(1,1,1,0)===null);
console.log(bad?bad+' errori':'tutto a posto'); process.exit(bad?1:0);
