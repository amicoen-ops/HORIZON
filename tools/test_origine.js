// HORIZON © Enrico D'Amico — prova di: origine del piano E/N che segue l'aereo, voce e spazi aerei col GPS perso (1.0.227).
// Prende le funzioni vere da www/index.html. Esce con 1 se qualcosa non va.
'use strict';
const fs=require('fs'), path=require('path'), html=fs.readFileSync(process.env.PAGINA||path.join(__dirname,'..','www','index.html'),'utf8');
const pezzo=(a,b)=>{ const i=html.indexOf(a), j=html.indexOf(b,i); if(i<0||j<0){ console.error('non trovo '+a); process.exit(1); } return html.slice(i,j); };
let errori=0; const ok=(v,m)=>{ console.log((v?'OK   ':'ERRORE ')+m); if(!v) errori++; };
const D2R=Math.PI/180, nuova=html.includes('const ORIGIN0=');
const mondo=()=>new Function(`const D2R=Math.PI/180, R2D=180/Math.PI, FT2M=0.3048, wrap360=x=>((x%360)+360)%360, performance={now:()=>0}, FIELD_INFO={}, BASE_FIELDS=[], FIELDS=[], OBST_SYN=[{E:2500,N:3200,h:1}], CABLES=[], ZOOMS=[10], zi=0;
  const S={lat:45.25,lon:7.9,gs:100}, MR={cE:0,cN:0}, TG={}, PH={}; let PH_nearFields=()=>{};
  ${pezzo(nuova?'const ORIGIN0=':'const ORIGIN={','function distBrg')} function distBrg(a,b){ const p=enu(b.lat,b.lon,a); return {d:Math.hypot(p.E,p.N),brg:wrap360(Math.atan2(p.E,p.N)*R2D)}; }
  ${pezzo('function runwayEnds(f){','const WIND=')} const NAV={roll:null,dest:null,app:null,side:'AUTO',hcFt:800}; ${pezzo('const PAT=','function headComp')}
  ${pezzo('function add(a,b,s)','function profileH')} ${nuova?pezzo('const ORI_GRADI=','PH_nearFields=function'):'const ORI_CB=[]; const origineSegue=()=>false;'}
  const ll=q=>({lat:ORIGIN.lat+q.N/110540,lon:ORIGIN.lon+q.E/(111320*Math.cos(ORIGIN.lat*D2R))});
  const campo=(id,lat,lon,h)=>{ const f={id,lat,lon,elev:0,rw:[{le:'A',he:'B',hdg:h,L:1000}]}; Object.assign(f,enu(lat,lon)); f.ends=runwayEnds(f); FIELDS.push(f); BASE_FIELDS.push(f); return f; };
  return {S,NAV,PH,FIELDS,ORIGIN,enu,distBrg,origineSegue,ll,campo,buildApproachBase,legGeom,ORI_CB,MR};`)();
// ---- A: asse e distanze sul posto
const CAMPI=[['Aosta',45.7385,7.3687,86],['Bolzano',46.4602,11.3264,10],['Roma Urbe',41.9519,12.4989,158],['Lecce',40.2392,18.1333,128],['Cagliari',39.2515,9.0543,138],['Comiso',36.9946,14.6072,45]];
for(const [n,la,lo,h] of CAMPI){ const M=mondo(), f=M.campo('X',la,lo,h); M.S.lat=la-0.03; M.S.lon=lo+0.05; M.origineSegue();   // l'aereo è a qualche km dal campo
  const A=M.buildApproachBase(f,{end:f.ends[0]},M.enu(M.S.lat,M.S.lon)), s=M.ll(A.legs[4].b), fi=M.ll(A.legs[4].a), v=M.distBrg(fi,s), dir=Math.abs(((v.brg-h+540)%360)-180), lat=1500*Math.sin(dir*D2R);
  const ac=M.enu(M.S.lat,M.S.lon), d=Math.hypot(f.E-ac.E,f.N-ac.N), vera=M.distBrg(M.S,f).d;
  ok(dir<0.15&&lat<4&&Math.abs(d/vera-1)<0.005,`${n}: asse storto di ${dir.toFixed(2)}° (${lat.toFixed(1)} m a 1500 m), distanza ${((d/vera-1)*100).toFixed(2)}%`); }
if(nuova){
// ---- B: vicino a Carolina non cambia niente
{ const M=mondo(); let mosso=false; for(const [la,lo] of [[45.25315,7.89898],[45.44,7.92],[45.06,7.7],[45.3,12.5]]){ M.S.lat=la; M.S.lon=lo; if(M.origineSegue()) mosso=true; const q=M.enu(la,lo); if(Math.abs(q.E-(lo-7.89898)*111320*Math.cos(45.25315*D2R))>1e-6||Math.abs(q.N-(la-45.25315)*110540)>1e-6) mosso=true; }
  ok(!mosso&&M.ORIGIN.v===0,'entro 0,2° di latitudine da Carolina: origine ferma, numeri identici a prima'); }
// ---- C: cambio in volo con il circuito aperto
{ const M=mondo(), f=M.campo('X',45.50,7.95,137), e=f.ends[1]; M.S.lat=45.46; M.S.lon=7.99; M.ORIGIN.v=0;
  const A=M.NAV.app=M.buildApproachBase(f,{end:e},M.enu(M.S.lat,M.S.lon)); M.NAV.dest={kind:'wp',lat:45.6,lon:8,...M.enu(45.6,8)}; A.idx=1;
  const punti=()=>A.legs.flatMap(l=>[l.a,l.b]).concat(A.T,A.ABT).map(M.ll), p0=punti(), g0=M.legGeom(A.legs[1],M.enu(M.S.lat,M.S.lon)), dk=A.legs.map(l=>l.dtk); let cb=0; M.ORI_CB.push(()=>cb++);
  A.idx=4; ok(!M.origineSegue(),'in finale: l\'origine aspetta'); A.idx=1; ok(M.origineSegue()&&cb===1,'fuori dalla finale: si sposta, e avvisa i moduli');
  const p1=punti(), g1=M.legGeom(A.legs[1],M.enu(M.S.lat,M.S.lon)); ok(M.NAV.app===A&&A.idx===1&&Math.max(...p0.map((q,i)=>M.distBrg(q,p1[i]).d))<0.01,'il circuito resta dov\'era sul terreno (meno di 1 cm)');
  ok(Math.abs(g1.xte-g0.xte)<5&&Math.abs(g1.rem/g0.rem-1)<0.004&&A.legs.every((l,i)=>Math.abs(l.dtk-dk[i])<0.15),`la guida non salta: fuori rotta ${(g1.xte-g0.xte).toFixed(1)} m, distanza ${((g1.rem/g0.rem-1)*100).toFixed(2)}% (l'errore vecchio che si toglie)`);
  ok(f.ends[1]===e&&Math.hypot(e.C.E-f.E,e.C.N-f.N)<1e-6&&Math.hypot(M.NAV.dest.E-M.enu(45.6,8).E,M.NAV.dest.N-M.enu(45.6,8).N)<1e-6,'pista in uso e punto di rotta: stessi oggetti, posizione nuova');
  M.NAV.roll={f,e}; M.S.lat=45.75; ok(!M.origineSegue(),'corsa a terra: l\'origine aspetta'); M.NAV.roll=null; ok(M.origineSegue(),'corsa finita: si sposta'); }
// ---- D: salto lontano (fine del volo dimostrativo) e ritorno
{ const M=mondo(), f=M.campo('X',45.25,7.9,3), e0={E:f.E,N:f.N}; M.NAV.app=M.buildApproachBase(f,{end:f.ends[0]},M.enu(45.2,7.9)); M.S.lat=37; M.S.lon=14.6; M.origineSegue(); ok(!M.NAV.app,'salto di 900 km: il circuito vecchio si toglie');
  M.S.lat=45.25315; M.S.lon=7.89898; M.origineSegue(); ok(Math.hypot(f.E-e0.E,f.N-e0.N)<1e-6,'andata e ritorno: gli stessi numeri');
  M.S.lat=NaN; ok(!M.origineSegue(),'posizione non valida: origine ferma'); M.S.lat=89; ok(!M.origineSegue(),'posizione impossibile: origine ferma'); }
}
// ---- E: GPS perso
{ let ora=1e12, perso=false, volo=true; const voci=[], S={lat:45,lon:7,gs:120,vs:0,alt:3000,trk:0,hdg:0,gpsReal:true}, PH={act(){},say:t=>voci.push(t),alert:(k,l,t)=>voci.push(k+' '+t),inVolo:()=>volo,aspGruppo:()=>'vietati',aspCfg:{ant:60,buf:100,off:[]}};
  const zona={cls:'P',name:'PROVA',bb:[44,46,6,8],pts:[{lat:44,lon:6},{lat:46,lon:6},{lat:46,lon:8},{lat:44,lon:8}],lo:{ref:'AMSL',ft:0,txt:''},hi:{ref:'AMSL',ft:9000,txt:''}}; PH.aspList=()=>[zona];
  const IR={alerting:()=>true,verdict:()=>({status:'ok'}),PROFILES:{},get:()=>0};
  new Function('PH','S','lost','Date','D2R','FT2M','window','IA517_RULES','terrain','xy','enu','toastShow',(nuova?pezzo('PH.GPS_VOCE=','PH.aspList=function'):'PH.checkGps=()=>{};')+pezzo('PH.pip=function','// DIRECT TO «intelligente»')+pezzo('PH.checkAirspace=function','// spazio aereo dove sei adesso'))
    (PH,S,()=>perso,{now:()=>ora},D2R,0.3048,{IA517_RULES:IR},IR,()=>0,q=>[0,0],()=>({}),()=>{});
  const giri=n=>{ for(let i=0;i<n;i++){ ora+=1000; PH.checkGps(); PH.checkAirspace(); } }, asp=()=>voci.filter(v=>/^asp/.test(v)).length, gps=()=>voci.filter(v=>/GPS/.test(v));
  giri(3); ok(asp()===3&&!gps().length,'GPS buono: gli spazi aerei avvisano'); voci.length=0;
  perso=true; giri(2); ok(!gps().length,'singhiozzo di 2 s: nessuna voce'); ok(!asp(),'GPS perso: nessuno spazio aereo dall\'ultima posizione');
  perso=false; giri(1); perso=true; giri(60); ok(gps().length===1&&/GPS PERSO/.test(gps()[0]),'perso per 60 s in volo: la voce lo dice, una volta sola');
  perso=false; giri(5); ok(gps().length===2&&/valido/.test(gps()[1])&&asp()>0,'torna: la voce lo dice e gli spazi aerei riprendono');
  voci.length=0; perso=true; PH.accBad=1; giri(10); ok(gps().length===1&&/IMPRECISO/.test(gps()[0]),'posizione imprecisa: lo dice la voce'); PH.accBad=0; perso=false; giri(5);
  voci.length=0; S.gs=5; volo=false; giri(3); perso=true; giri(20); ok(!gps().length,'a terra: nessuna voce'); }
console.log(errori?`\n${errori} ERRORI`:'\nTutto a posto'); process.exit(errori?1:0);
