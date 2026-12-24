// HORIZON © Enrico D'Amico — prova di: tocco sull'avviso di terreno, manovre che si annullano, posizione GPS imprecisa (1.0.226).
// Prende le funzioni vere da www/index.html. Esce con 1 se qualcosa non va.
'use strict';
const fs=require('fs'), path=require('path'), html=fs.readFileSync(process.env.PAGINA||path.join(__dirname,'..','www','index.html'),'utf8');
const pezzo=(a,b)=>{ const i=html.indexOf(a), j=html.indexOf(b,i); if(i<0||j<0){ console.error('non trovo '+a); process.exit(1); } return html.slice(i,j); };
let errori=0; const ok=(v,m)=>{ console.log((v?'OK   ':'ERRORE ')+m); if(!v) errori++; };
let ora=1e12; const Data={now:()=>ora};
// ---- A: tocco sull'avviso
{ const d={hidden:true,dataset:{},append(){},onclick:null}, PH={alerts:{},avv:{},buzz(){},alertFlag:(k,l)=>false}; let voci=0; PH.say=()=>voci++;
  new Function('PH','Date','el','document','setTimeout','clearTimeout','setInterval','S','LIVE',
    pezzo('PH.alertMute={};','\n')+'\n'+(html.includes('PH.ALERT_URG=')?pezzo('PH.ALERT_URG=','\n'):'')+'\n'+pezzo('PH.alert=function(key','// lo spazio aereo torna ad avvisare'))
    (PH,Data,()=>d,{createTextNode:t=>t,createElement:()=>({})},()=>0,()=>{},()=>0,{},{});
  const taws=()=>PH.alert('taws','W','TERRENO! CABRA',5000), tocca=()=>d.onclick({stopPropagation(){}});
  taws(); ora+=300; tocca(); ok(!d.hidden&&!PH.alertMute.taws,'tocco a 0,3 s dalla comparsa: non voluto, l\'avviso resta');
  ora+=900; tocca(); ok(d.hidden,'tocco voluto: l\'avviso si toglie'); voci=0; let torna=0;
  for(let i=1;i<=15&&!torna;i++){ ora+=1000; taws(); if(!d.hidden) torna=i; }
  ok(torna>=9&&torna<=11&&voci>0,`pericolo ancora presente: torna dopo ${torna} s, con la voce`);
  ora+=1000; tocca(); ora+=3500; taws(); ok(!d.hidden,'pericolo finito e ricominciato: avvisa subito');
  d.hidden=true; PH.alert('tawsc','C','ATTENZIONE TERRENO',30000); tocca(); ora+=1000; ok(PH.alertMute.tawsc>ora+50000,'avviso giallo: resta zitto 60 s come prima');
  taws(); ok(!d.hidden,'da giallo tolto a rosso: il rosso esce subito'); }
// ---- B: manovre
{ const D2R=Math.PI/180, S={lat:45,lon:7,alt:3000,gs:90,ias:90,trk:0,hdg:0,pitch:0}, NAV={}, PH={flight:{},rocNow:()=>800,act(){},say(){}}; let gps=false, t=0, detto=[];
  const enu=(la,lo,r)=>({E:(lo-r.lon)*111320*Math.cos(r.lat*D2R),N:(la-r.lat)*110540}), distBrg=(a,b)=>{ const p=enu(b.lat,b.lon,a); return {d:Math.hypot(p.E,p.N),brg:(Math.atan2(p.E,p.N)/D2R+360)%360}; };
  new Function('PH','S','NAV','distBrg','angDiff','D2R','lost','performance','simClock','clamp','toast',pezzo('PH.manNow=','// la manovra entra nella guida'))
    (PH,S,NAV,distBrg,(a,b)=>((a-b+540)%360)-180,D2R,()=>gps,{now:()=>t},0,(x,a,b)=>Math.max(a,Math.min(b,x)),m=>detto.push(m));
  const A={id:'A',lat:45.2,lon:7}, B={id:'B',lat:45.4,lon:7}, R={wps:[A,B]};
  const via=()=>{ gps=false; detto=[]; S.alt=3000; S.trk=0; S.lat=45; PH.emerg=null; PH.TU={turnT0:5}; NAV.route={r:R,idx:0}; NAV.dest=A; PH.MAN={type:'su',dir:1,c:{lat:45,lon:7.0051},R:400,bank:10,need:4000,turns:2,acc:0,lastTrk:0}; PH.manArm(); };
  via(); ok(!!PH.manStep(),'manovra in corso: guida');
  NAV.route.idx=1; NAV.dest=B; PH.MAN.idx=1; ok(!!PH.manStep(),'punto sorvolato (avanzamento automatico): la manovra resta');
  via(); NAV.route=null; NAV.dest=B; ok(!PH.manStep()&&!PH.MAN,'DIRECT TO a un altro campo: si annulla'); ok(PH.TU.turnT0===0&&!PH.TU.noMan,'e il conto dei 10 s riparte da capo');
  via(); NAV.route.idx=1; NAV.dest=B; ok(!PH.manStep()&&!PH.MAN,'punto saltato dal pilota: si annulla');
  via(); PH.manDis=true; NAV.route=null; ok(!PH.manCambio(),'rotta nascosta mentre si disegna: non è un cambio'); PH.manDis=false;
  via(); PH.emerg={}; ok(!PH.manStep()&&!PH.MAN,'emergenza: la spirale in salita si annulla');
  via(); t=PH.MAN.tEnd+1; ok(!PH.manStep()&&PH.TU.noMan===1&&/TEMPO/.test(detto[0]),'tempo scaduto: si annulla e non riparte da sola');
  via(); S.lat=45+1050/110540; S.lon=7.0051; ok(!PH.manStep()&&/CERCHIO/.test(detto[0]),'fuori dal cerchio (2R+250 m): si annulla'); S.lon=7;
  via(); S.lat=45+950/110540; S.lon=7.0051; ok(!!PH.manStep(),'a 2R+150 m: la manovra resta'); S.lon=7;
  via(); gps=true; t=100000; PH.MAN.tEnd=1e9; ok(!PH.manStep()&&!!PH.MAN,'GPS perso: niente barre, manovra in attesa'); t+=16000; PH.manStep(); ok(!PH.MAN&&/GPS/.test(detto[0]),'GPS perso da 16 s: si annulla');
  via(); t=0; PH.MAN.tEnd=1e9; NAV.dest=Object.assign({},A,{lat:45,lon:7.0051}); let g=0; S.alt=4000;   // punto al centro del cerchio
  for(;g<2000&&PH.MAN;g+=5){ const a=(270+g)*D2R; S.lat=45+400*Math.cos(a)/110540; S.lon=7.0051+400*Math.sin(a)/(111320*Math.cos(45*D2R)); S.trk=g%360; PH.manStep(); }
  ok(!PH.MAN&&g<=400,`punto al centro del cerchio, quota raggiunta: esce dopo ${g}°`); }
// ---- C: posizione imprecisa
{ const S={gpsReal:false}, LIVE={any:true}, PH={act(){},srcPref:'auto'}; let detto=0; ora=2e12;
  const corpo=pezzo('PH.fixes={}; PH.srcCur=null;','PH.srcFresh=')+'\n'+pezzo('PH.srcPick=function','PH.fixIn=');
  const filtro=pezzo('if(fx.acc>(PH.accBad','  const prev=PH.prevFix');
  new Function('PH','Date','S','LIVE','STALE','toast',corpo+'\nPH.passa=function(fx){ '+filtro+' S.gpsReal=true; S.lat=fx.lat; return true; };')(PH,Data,S,LIVE,{gps:3500},()=>detto++);
  PH.srcFresh=f=>!!f; const fx=(acc,lat)=>!!PH.passa({acc,lat:lat||1,lon:1,src:'tel'});
  let p=0; for(let i=0;i<6;i++){ ora+=1000; if(fx(1500,40+i)) p++; } ok(!p&&!S.gpsReal&&S.lat===45,'al chiuso, ±1500 m: resta in attesa del GPS, si centra solo la mappa');
  ora+=1000; ok(fx(10,50)&&S.gpsReal,'arriva il GPS vero: accettato');
  ora+=1000; ok(!fx(1800,60)&&S.lat===50,'in volo, un punto a ±1800 m: scartato, posizione invariata'); ora+=1000; ok(fx(90,51)&&!detto,'subito dopo uno a ±90 m: accettato, nessun messaggio');
  detto=0; for(let i=0;i<20;i++){ ora+=1000; fx(1800,60); } ok(S.lat===51&&detto===1,'20 s di posizione di rete: un solo messaggio'); ok(!fx(90)&&fx(60),'dopo la perdita: 90 m no, 60 m sì');
  ok([undefined,null,0,NaN,100].every(a=>fx(a)),'precisione mancante, zero o 100 m giusti: accettata');
  PH.fixes={tel:{src:'tel',acc:1500},fenix:{src:'fenix',acc:25}}; PH.srcCur='tel'; PH.fenix=true; ok(PH.srcPick()==='fenix','telefono a 1500 m e orologio a 25 m: si passa subito all\'orologio'); }
console.log(errori?`\n${errori} ERRORI`:'\nTutto a posto'); process.exit(errori?1:0);
