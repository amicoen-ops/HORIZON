// HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
// Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
//
// CALCOLATORI (funzione a scelta «calc», spenta di serie). Pagina da ALTRO › CALCOLATORI: vento sulla pista, correzione di
// deriva, trova il vento, quota di densità, velocità vera, tempo e carburante, inizio discesa, unità.
// · I conti sono in window.IA517_CALC: funzioni pure, senza schermo, provate da tools/test_calcoli.js.
// · Dentro: velocità in km/h, distanze in km, quote in ft, angoli in gradi. Le unità scelte (km/h e km, oppure nodi e NM)
//   cambiano solo quello che si vede e si scrive.
// · «Dal volo» copia i valori dello strumento solo se sono freschi, e dice da dove vengono. I valori scritti non si salvano:
//   un vento di ieri non deve ricomparire domani.
// · Non tocca avvisi, rotta né profilo del velivolo: legge e basta.
(function(){
'use strict';
const D=Math.PI/180, KT=1.852, w360=x=>((x%360)+360)%360;
const ok=(...v)=>v.every(x=>typeof x==='number'&&isFinite(x));
const C={
  // head > 0 contrario, cross > 0 da destra
  pista(hdg,dir,kmh,gust){ if(!ok(hdg,dir,kmh)) return null; const a=(dir-hdg)*D, g=Math.max(kmh,gust||0);
    return {head:kmh*Math.cos(a),cross:kmh*Math.sin(a),crossG:g*Math.sin(a)}; },
  // prua da tenere e velocità al suolo per seguire la rotta trk con velocità vera tas
  deriva(trk,tas,dir,kmh){ if(!ok(trk,tas,dir,kmh)||tas<=0) return null; const a=(dir-trk)*D, s=kmh*Math.sin(a)/tas;
    if(Math.abs(s)>=1) return {no:1}; const c=Math.asin(s), gs=tas*Math.cos(c)-kmh*Math.cos(a); if(gs<=0) return {no:1};
    return {corr:c/D,hdg:w360(trk+c/D),gs}; },
  // vento da prua e velocità vera contro traccia e velocità al suolo
  trova(hdg,tas,trk,gs){ if(!ok(hdg,tas,trk,gs)) return null;
    const E=gs*Math.sin(trk*D)-tas*Math.sin(hdg*D), N=gs*Math.cos(trk*D)-tas*Math.cos(hdg*D), kmh=Math.hypot(E,N);
    return {kmh,dir:kmh<0.5?null:w360(Math.atan2(-E,-N)/D)}; },
  // atmosfera standard ICAO (aria secca): quota di pressione, temperatura standard, quota di densità
  aria(alt,qnh,t){ if(!ok(alt,qnh)) return null; const pa=alt+145366.45*(1-Math.pow(qnh/1013.25,0.190284)), isa=15-0.0019812*pa;
    const o={pa,isa}; if(!ok(t)) return o;
    const del=Math.pow(1-6.8756e-6*pa,5.25588), sig=del/((t+273.15)/288.15);
    o.dev=t-isa; o.sig=sig; o.da=145442.16*(1-Math.pow(sig,0.234969)); return o; },
  tas(ias,alt,qnh,t){ const a=C.aria(alt,qnh,t); return a&&a.sig&&ok(ias)?ias/Math.sqrt(a.sig):null; },
  viaggio(km,gs,burn,L,res){ if(!ok(km,gs)||gs<=0) return null; const min=km/gs*60, o={min};
    if(ok(burn)&&burn>0){ o.L=burn*min/60; if(ok(L)){ o.resto=L-o.L; o.restoMin=o.resto/burn*60; o.st=o.restoMin>=(ok(res)?res:30)?'ok':(o.restoMin>=10?'att':'no'); } } return o; },
  discesa(h0,h1,gs,rod){ if(!ok(h0,h1,gs,rod)||gs<=0||rod<=0) return null; if(h1>=h0) return {no:1};
    const min=(h0-h1)/rod, km=gs*min/60; return {min,km,deg:Math.atan2((h0-h1)*0.3048,km*1000)/D}; }
};
window.IA517_CALC=C;
if(typeof PH==='undefined'||!PH) return;

const esc=x=>String(x??'').replace(/[<&>"]/g,c=>({'<':'&lt;','&':'&amp;','>':'&gt;','"':'&quot;'}[c]));
if(PH.fnLista) PH.fnLista.push(['calc','Calcolatori','In ALTRO compare CALCOLATORI: vento sulla pista, deriva, trova il vento, quota di densità, velocità vera, tempo e carburante, inizio discesa, unità. Con «Dal volo» i valori arrivano dallo strumento.']);
if(PH.icone) PH.icone.hzCalcBtn='<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h1M12 12h1M16 12h.5M8 16h1M12 16h1M16 16h.5"/>';

const UK='ia517p_calc'; let st=Object.assign({kt:false,c:'pista'},lsGet(UK,{}));
const V={}, da={};                       // valori della sessione e da dove arrivano
const num=(k,d)=>{ const v=PH.ac&&PH.ac[k]; return v===''||v==null||isNaN(+v)?d:+v; };
const it=(v,d)=>v.toLocaleString('it-IT',{minimumFractionDigits:d||0,maximumFractionDigits:d||0,useGrouping:false});
const g3=v=>String(Math.round(w360(v))%360||360).padStart(3,'0')+'°';
const hm=m=>{ m=Math.round(m); return m<60?m+' min':Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')+' min'; };
const vel=v=>Math.round(st.kt?v/KT:v)+(st.kt?' kt':' km/h'), dist=v=>it(st.kt?v/KT:v,1)+(st.kt?' NM':' km');
const quota=v=>Math.round(v/10)*10+' ft';
// campo: nome, tipo (v velocità, d distanza, a angolo, n numero), passo, minimo, massimo, valore da cui partono + e −, unità
const F={
  rwy:['Pista (numero 01–36)','n',1,1,36,18,''], wd:['Vento da','a',10,0,360,360,'°'], wv:['Vento','v',2,0,200,10], wg:['Raffiche (se ci sono)','v',2,0,200,20],
  trk:['Rotta da seguire (vera)','a',5,0,360,360,'°'], tas:['Velocità vera','v',5,20,500,110], hdg:['Prua (vera)','a',5,0,360,360,'°'], gs:['Velocità al suolo','v',5,10,500,110],
  alt:['Quota','n',100,-1000,20000,1000,'ft'], qnh:['QNH','n',1,940,1060,1013,'hPa'], t:['Temperatura','n',1,-50,55,15,'°C'], ias:['Velocità indicata','v',5,20,500,110],
  km:['Distanza','d',5,0,3000,50], burn:['Consumo','n',0.5,0.5,300,14,'L/h'], L:['Carburante utilizzabile','n',1,0,1000,30,'L'], res:['Riserva','n',5,0,180,30,'min'],
  h1:['Quota di arrivo','n',100,-1000,20000,1000,'ft'], rod:['Discesa','n',50,50,3000,300,'ft/min']
};
const isV=k=>F[k][1]==='v', isD=k=>F[k][1]==='d', uni=k=>isV(k)?(st.kt?'kt':'km/h'):(isD(k)?(st.kt?'NM':'km'):F[k][6]);
const fuori=k=>V[k]!=null&&(V[k]<F[k][3]-1e-6||V[k]>F[k][4]+1e-6);
const x=k=>V[k]==null||fuori(k)?undefined:V[k];
const riga=(n,v,c)=>`<div class="hz-cr ${c||''}"><span>${n}</span><b>${v}</b></div>`, nota=t=>`<p class="ph-sub">${t}</p>`;
const manca=t=>nota('Scrivi '+t+'.');

// ---- valori dallo strumento, solo se freschi ----
const vivo=k=>typeof lost==='function'&&!lost(k), volo=()=>S.gpsReal&&vivo('gps')&&S.gs>40;
const metti=(k,v,d)=>{ if(v==null||!isFinite(v)) return 0; V[k]=v; da[k]=d; return 1; };
function campo(){ if(NAV.dest&&NAV.dest.ends&&NAV.dest.ends.length) return NAV.dest;
  return S.gpsReal&&vivo('gps')?FIELDS.filter(f=>f.ends&&f.ends.length).map(f=>({f,d:distBrg(S,f).d})).sort((a,b)=>a.d-b.d).map(o=>o.f)[0]:null; }
const FONTE={stim:'stimato in volo',prev:'previsto',model:'previsto'};
function vento(f){ const w=PH.ventoAl&&PH.ventoAl(f); if(!w||!(w.kmh>=0)) return 0; const d=w.src==='metar'?'METAR '+(w.id||''):(FONTE[w.src]||'dallo strumento');
  metti('wd',Math.round(w360(w.dir))||360,d); metti('wv',w.kmh,d); V.wg=null; da.wg=''; if(w.gust>w.kmh+5) metti('wg',w.gust,d); return 1; }
const quotaViva=()=>vivo('baro')||vivo('gps')?metti('alt',Math.round(S.alt/10)*10,'dallo strumento'):0;
const suolo=()=>volo()?metti('gs',S.gs,'GPS'):0;
// distanza lungo la rotta: fino al punto attivo, poi le tratte che restano
function resta(){ const R_=NAV.route; if(!S.gpsReal||!vivo('gps')) return null;
  if(R_&&R_.r&&R_.r.wps&&R_.r.wps[R_.idx]){ const w=R_.r.wps; let m=distBrg(S,w[R_.idx]).d; for(let i=R_.idx+1;i<w.length;i++) m+=distBrg(w[i-1],w[i]).d; return {km:m/1000,d:'lungo la rotta'}; }
  return NAV.dest?{km:distBrg(S,NAV.dest).d/1000,d:'diretto a '+(NAV.dest.short||NAV.dest.name)}:null; }
let CAMPO=null;                          // pista vera del campo scelto da «Dal volo»: vale finché non si cambia il numero

const CALC={
  pista:{n:'Pista',tt:'Vento sulla pista',f:['rwy','wd','wv','wg'],
    live(){ let n=0; const f=campo(), w=f&&PH.ventoAl&&PH.ventoAl(f), b=f&&((w&&PH.ventoBest(f,w))||f.ends[0]), h=b&&parseInt(b.id,10);
      if(b&&h>=1&&h<=36){ CAMPO={id:b.id,hdg:b.hdg}; n+=metti('rwy',h,(f.short||f.name)+' '+b.id); } return n+vento(f); },
    out(){ const r=x('rwy'), dir=x('wd'), k=x('wv'), g=x('wg'); if(r==null||dir==null||k==null) return manca('pista, direzione e forza del vento');
      const n=Math.round(r), hdg=CAMPO?CAMPO.hdg:n*10, id=CAMPO?CAMPO.id:String(n).padStart(2,'0'), op=String((n+17)%36+1).padStart(2,'0');
      const c=C.pista(hdg,dir,k,g), lim=num('xwind',0)||20, xs=Math.abs(c.crossG), pc=Math.round(xs/lim*100);
      const f={ends:[{id,hdg}],rw:[{hdg,le:id,he:op}]}, t=PH.ventoTestate(f,{dir,kmh:k,gust:g})[0];
      return `<div class="hz-cp">${PH.ventoSvg(f,{dir,kmh:k,gust:g},Math.min(170,innerWidth*0.4))}<div>`+
        riga(c.head>=0?'Contrario':'IN CODA',vel(Math.abs(c.head)),c.head<-10?'no':(c.head<-3?'att':'ok'))+
        riga('Traverso'+(xs>=1?(c.cross>0?' da dx':' da sx'):''),vel(xs),pc>100?'no':(pc>75?'att':'ok'))+
        riga('Sul tuo limite',pc+' %',t&&pc>100?'no':(pc>75?'att':'ok'))+'</div></div>'+
        nota(`Limite al traverso ${vel(lim)}${num('xwind',0)>0?' dal profilo del velivolo':' (non impostato nel profilo)'}${g>k?'; traverso calcolato sulle raffiche':''}. Conta la manica a vento.`); }},
  deriva:{n:'Deriva',tt:'Correzione di deriva',f:['trk','tas','wd','wv'],
    live(){ let n=vento(NAV.dest); if(volo()&&S.trk!=null) n+=metti('trk',Math.round(S.trk)||360,'traccia GPS'); if(PH.tas>8&&WIND.valid&&WIND.src==='stim') n+=metti('tas',PH.tas*3.6,'stimata in volo'); return n; },
    out(){ const r=C.deriva(x('trk'),x('tas'),x('wd'),x('wv')); if(!r) return manca('rotta, velocità vera e vento'); if(r.no) return riga('Il vento è troppo forte per tenere questa rotta','—','no');
      const c=Math.round(Math.abs(r.corr)), m=+PH.decl||0;
      return riga('Prua da tenere',g3(r.hdg)+' vera')+(m?riga('Prua magnetica',g3(r.hdg-m)+'M'):'')+riga('Correzione',c?c+'° a '+(r.corr>0?'destra':'sinistra'):'nessuna')+riga('Velocità al suolo',vel(r.gs)); }},
  trova:{n:'Vento',tt:'Trova il vento',f:['hdg','tas','trk','gs'],
    live(){ let n=suolo(); if(volo()&&S.trk!=null) n+=metti('trk',Math.round(S.trk)||360,'traccia GPS'); return n; },
    out(){ const r=C.trova(x('hdg'),x('tas'),x('trk'),x('gs')); if(!r) return manca('prua, velocità vera, traccia e velocità al suolo');
      return riga('Vento',r.kmh<3?'calma':'da '+g3(r.dir)+' · '+vel(r.kmh))+nota('La prua si legge sulla bussola di bordo e si corregge con la declinazione. Pochi gradi di errore cambiano molto il risultato.'); }},
  densita:{n:'Densità',tt:'Quota di densità',f:['alt','qnh','t'],
    live(){ return quotaViva()+metti('qnh',QNH,'impostato'); }, std:1,
    out(){ const r=C.aria(x('alt'),x('qnh'),x('t')); if(!r) return manca('quota, QNH e temperatura'); let h=riga('Quota di pressione',quota(r.pa))+riga('Temperatura standard',it(r.isa,0)+' °C'); if(r.da==null) return h+manca('la temperatura');
      const d=r.da-x('alt'), P=window.IA517_PERF; h=riga('Quota di densità',quota(r.da),d>2000?'no':(d>1000?'att':'ok'))+h+riga('Scarto dalla standard',(r.dev>0?'+':'')+it(r.dev,0)+' °C');
      if(P&&PH.ac) h+=riga('Salita prevista a peso massimo',Math.round(P.roc(PH.ac,r.pa,{isa:r.dev})/10)*10+' ft/min');
      return h+nota(d>1000?'L\'aereo si comporta come se fosse '+quota(d)+' più in alto: decollo più lungo e salita più debole. Aggiungi margine alle distanze del manuale.':'Umidità non considerata. La salita viene dai dati del profilo del velivolo.'); }},
  tas:{n:'Vel. vera',tt:'Velocità vera',f:['ias','alt','qnh','t'],std:1,
    live(){ return quotaViva()+metti('qnh',QNH,'impostato'); },
    out(){ const v=C.tas(x('ias'),x('alt'),x('qnh'),x('t')); if(v==null) return manca('velocità indicata, quota, QNH e temperatura'); return riga('Velocità vera',vel(v))+riga('In più dell\'indicata',vel(v-x('ias')))+nota('La velocità indicata si legge sull\'anemometro di bordo: HORIZON mostra quella al suolo.'); }},
  viaggio:{n:'Viaggio',tt:'Tempo e carburante',f:['km','gs','burn','L','res'],
    live(){ let n=suolo(); const r=resta(); if(r) n+=metti('km',r.km,r.d); try{ const f=PH.fuelNow(); if(f&&f.L>0){ n+=metti('L',Math.round(f.L),'stima di bordo'); metti('burn',f.burn,'piano'); } }catch(e){} return n; },
    out(){ const r=C.viaggio(x('km'),x('gs'),x('burn'),x('L'),x('res')); if(!r) return manca('distanza e velocità al suolo'); let h=riga('Tempo',hm(r.min));
      if(volo()) h+=riga('Arrivo',new Date(Date.now()+r.min*60000).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}));
      if(r.L!=null) h+=riga('Consumo',it(r.L,1)+' L'); if(r.resto!=null) h+=r.resto<0?riga('NON BASTA: mancano',it(-r.resto,1)+' L','no'):riga('Resta all\'arrivo',it(r.resto,1)+' L · '+hm(r.restoMin),r.st);
      return h+nota('Rullaggio e salita non sono compresi. Verde: arrivi con la riserva; giallo: la intacchi; rosso: meno di 10 minuti.'); }},
  discesa:{n:'Discesa',tt:'Inizio discesa',f:['alt','h1','gs','rod'],
    live(){ let n=quotaViva()+suolo(); if(NAV.dest&&NAV.dest.elev!=null) n+=metti('h1',Math.round((NAV.dest.elev/0.3048+num('hcFt',800))/50)*50,'circuito di '+(NAV.dest.short||NAV.dest.name)); return n; },
    out(){ const r=C.discesa(x('alt'),x('h1'),x('gs'),x('rod')); if(!r) return manca('quote, velocità al suolo e discesa'); if(r.no) return nota('Sei già alla quota di arrivo o più in basso.');
      return riga('Inizia a',dist(r.km)+' dall\'arrivo')+riga('Tempo',hm(r.min))+riga('Pendenza',it(r.deg,1)+'°')+(x('rod')>num('rod',700)?riga('Oltre la discesa massima del profilo',num('rod',700)+' ft/min','no'):'')+nota('Non tiene conto del terreno e degli spazi aerei lungo la discesa.'); }},
  unita:{n:'Unità',tt:'Unità di misura'}
};
const UNI=[['km/h','kt',v=>v/KT,v=>v*KT,1],['km','NM',v=>v/KT,v=>v*KT,1],['ft','m',v=>v*0.3048,v=>v/0.3048,0],['ft/min','m/s',v=>v*0.00508,v=>v/0.00508,1],['L','US gal',v=>v/3.785412,v=>v*3.785412,1],['kg','lb',v=>v/0.45359237,v=>v*0.45359237,1],['°C','°F',v=>v*1.8+32,v=>(v-32)/1.8,0],['hPa','inHg',v=>v/33.86389,v=>v*33.86389,2]];

const leggi=s=>{ s=String(s).trim().replace(',','.').replace('−','-'); return s===''||isNaN(+s)?null:+s; };
const vedi=k=>{ const v=V[k]; if(v==null) return ''; const u=isV(k)||isD(k)?(st.kt?v/KT:v):v; return isV(k)||F[k][1]==='a'?String(Math.round(u)):String(Math.round(u*10)/10).replace('.',','); };
let d=null;
function esito(){ const o=d.querySelector('.hz-co'); if(!o) return; const f=CALC[st.c].f, bad=f.filter(fuori);
  o.innerHTML=(bad.length?bad.map(k=>{ const l=v=>isV(k)||isD(k)?(st.kt?Math.round(v/KT):v):v; return `<p class="hz-cx">${F[k][0]}: da ${l(F[k][3])} a ${l(F[k][4])} ${uni(k)}</p>`; }).join(''):CALC[st.c].out());
  f.forEach(k=>{ const e=d.querySelector(`[data-da="${k}"]`); if(e) e.textContent=da[k]?' · '+da[k]:''; }); }
function scrivi(k,v,tocca){ if(k==='rwy') CAMPO=null; V[k]=v; da[k]=''; if(tocca){ const i=d.querySelector(`[data-k="${k}"]`); if(i) i.value=vedi(k); } esito(); }
function passo(k,s){ const f=F[k], conv=isV(k)||isD(k)?(st.kt?KT:1):1; let v=V[k]==null?f[5]:0;
  if(V[k]!=null){ const u=V[k]/conv, p=f[2]; v=(s>0?Math.floor(u/p+1e-6)+1:Math.ceil(u/p-1e-6)-1)*p*conv; }
  if(f[1]==='a') v=w360(v)||360; else if(k==='rwy') v=(Math.round(v)+35)%36+1; else v=Math.max(f[3],Math.min(f[4],v));
  scrivi(k,v,true); }
function disegna(){ const K=CALC[st.c]; let h=`<div class="ph-sheet-h"><button type="button" data-chiudi>◀ Strumento</button><b>Calcolatori</b><button type="button" class="hz-cu" data-u>${st.kt?'Passa a km/h':'Passa a nodi'}</button></div>
  <div class="ph-imp hz-calc"><div class="hz-cc" role="group" aria-label="Scegli il calcolatore">${Object.entries(CALC).map(([k,c])=>`<button type="button" data-c="${k}" aria-pressed="${k===st.c}">${c.n}</button>`).join('')}</div><section><h3>${K.tt}</h3>`;
  if(st.c==='unita') h+=UNI.map((u,i)=>`<div class="hz-cun"><label><input data-un="${i}0" type="text" inputmode="decimal" autocomplete="off" aria-label="${u[0]}"><span>${u[0]}</span></label><i>=</i><label><input data-un="${i}1" type="text" inputmode="decimal" autocomplete="off" aria-label="${u[1]}"><span>${u[1]}</span></label></div>`).join('');
  else h+=`<div class="ph-btns"><button type="button" class="ph-btn pri" data-live>Dal volo</button>${K.std?'<button type="button" class="ph-btn" data-std>Temp. standard</button>':''}<button type="button" class="ph-btn" data-via>Svuota</button></div>`+
    '<div class="hz-c2"><div>'+K.f.map(k=>`<div class="hz-cf"><label for="hzC_${k}">${F[k][0]}${uni(k)?' ('+uni(k)+')':''}<small data-da="${k}"></small></label><button type="button" data-p="${k}" data-s="-1" aria-label="${F[k][0]}: meno">−</button><input id="hzC_${k}" data-k="${k}" type="text" inputmode="decimal" autocomplete="off" value="${esc(vedi(k))}"><button type="button" data-p="${k}" data-s="1" aria-label="${F[k][0]}: più">+</button></div>`).join('')+
    '</div><div class="hz-co" aria-live="polite"></div></div>';
  d.innerHTML=h+`</section>${nota('Aiuto al calcolo: valgono sempre il manuale di volo e gli strumenti di bordo.')}</div>`;
  const q=s=>d.querySelector(s), qa=(s,f)=>d.querySelectorAll(s).forEach(f), salva=()=>lsSet(UK,{kt:st.kt,c:st.c});
  q('[data-chiudi]').onclick=()=>{ d.remove(); d=null; };
  q('[data-u]').onclick=()=>{ st.kt=!st.kt; salva(); disegna(); };
  qa('[data-c]',b=>b.onclick=()=>{ st.c=b.dataset.c; salva(); disegna(); });
  qa('[data-k]',i=>{ i.oninput=()=>{ const k=i.dataset.k, v=leggi(i.value); scrivi(k,v==null?null:v*((isV(k)||isD(k))&&st.kt?KT:1)); }; i.onfocus=()=>i.select(); });
  qa('[data-p]',b=>b.onclick=()=>passo(b.dataset.p,+b.dataset.s));
  qa('[data-un]',i=>i.oninput=()=>{ const n=+i.dataset.un[0], s=+i.dataset.un[1], u=UNI[n], v=leggi(i.value), o=q(`[data-un="${n}${1-s}"]`); o.value=v==null?'':it(s?u[3](v):u[2](v),s?1:(u[4]||1)); });
  if(st.c==='unita') return;
  q('[data-live]').onclick=()=>{ let n=0; try{ n=K.live(); }catch(e){} disegna(); if(!n) toastShow('NESSUN DATO FRESCO DALLO STRUMENTO'); };
  q('[data-via]').onclick=()=>{ K.f.forEach(k=>{ V[k]=null; da[k]=''; }); CAMPO=null; base(); disegna(); };
  if(K.std) q('[data-std]').onclick=()=>{ const a=C.aria(x('alt'),x('qnh')); if(a) { V.t=Math.round(a.isa); da.t='standard'; disegna(); } };
  esito(); }
// si parte dai dati del velivolo e dal QNH in uso; vento, distanza e temperatura restano vuoti finché non li dà qualcuno
function base(){ const p=(k,v,s)=>{ if(V[k]==null){ V[k]=v; da[k]=s; } }; p('tas',num('vcruise',110),'crociera del profilo'); p('burn',num('burn',14),'profilo'); p('res',num('res',30),'profilo'); p('qnh',QNH,'impostato'); p('rod',Math.min(500,num('rod',700)),''); }
PH.calcOpen=function(){ base();
  if(d) d.remove(); d=document.createElement('div'); d.className='ph-sheet'; d.id='hzCalc'; if(!CALC[st.c]) st.c='pista'; document.body.appendChild(d); disegna(); PH.act&&PH.act('calcolatori'); };

// un avviso rosso sta sullo strumento, sotto questa pagina: la pagina si chiude da sola (i valori restano per quando si riapre).
// Se il pilota ha già tolto quell'avviso toccandolo, la pagina resta aperta.
{ const al=PH.alert; PH.alert=function(key,level){ const r=al.apply(this,arguments);
    try{ if(d&&level==='W'){ const a=document.getElementById('phAlert'); if(a&&!a.hidden&&a.dataset.key===key){ d.remove(); d=null; } } }catch(e){} return r; }; }

// ---- tasto in ALTRO: solo se la funzione è accesa e l'interfaccia è quella completa ----
function tasto(){ const g=document.querySelector('#phMore .ph-more-g'), on=PH.fnOn('calc')&&PH.ui!=='simple'; if(!g) return; let b=document.getElementById('hzCalcBtn');
  if(!on){ if(b) b.remove(); return; } if(b) return;
  b=document.createElement('button'); b.type='button'; b.id='hzCalcBtn'; b.innerHTML='<i></i>CALCOLATORI'; b.onclick=ev=>{ ev.stopPropagation(); PH.moreOpen(false); PH.calcOpen(); }; g.insertBefore(b,g.querySelector('[data-x]')); }
{ const mo=PH.moreOpen; PH.moreOpen=function(on){ if(on) try{ tasto(); }catch(e){} return mo.apply(this,arguments); }; }

{ const s=document.createElement('style'); s.textContent=`
  #hzCalc .hz-cu{margin-left:auto;border-color:#3a4a5a;color:#eef3f8}
  .hz-cc{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin-bottom:10px} body.ph-land .hz-cc{grid-template-columns:repeat(8,minmax(0,1fr))}
  body.ph-land .hz-c2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}
  .hz-cc button{min-height:46px;border-radius:10px;border:1px solid #3a4250;background:#1c242c;color:#e8edf2;font:700 14px system-ui,sans-serif;padding:0 2px} .hz-cc button[aria-pressed=true]{background:var(--cyan);border-color:var(--cyan);color:#00222c}
  .hz-cf{display:grid;grid-template-columns:minmax(0,1fr) 48px 84px 48px;gap:6px;align-items:center;padding:4px 0} .hz-cf label{font:600 14px/1.25 system-ui,sans-serif;color:#e8edf2} .hz-cf small{color:#9aa4b0;font-weight:500}
  .hz-cf button{min-height:48px;border-radius:10px;border:1px solid #3a4a5a;background:#1b2530;color:#eef3f8;font:700 24px/1 system-ui,sans-serif;touch-action:manipulation}
  .hz-cf input,.hz-cun input{box-sizing:border-box;width:100%;min-width:0;min-height:48px;border-radius:10px;border:1px solid #3a4250;background:#0f151b;color:#fff;font:700 18px "Oxanium",system-ui,sans-serif;text-align:center;padding:0 4px}
  .hz-co{margin-top:8px;display:flex;flex-direction:column;gap:6px} .hz-cr{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;background:#0f1d28;border:1px solid #24394a;font:600 14px system-ui,sans-serif;color:#cfd8e0}
  .hz-cr b{font:800 19px "Oxanium",system-ui,sans-serif;color:#fff;text-align:right} .hz-cr.ok b{color:#3ddc84} .hz-cr.att b{color:#ffc531} .hz-cr.no b,.hz-cx{color:#ff7a7a}
  .hz-cp{display:flex;gap:10px;align-items:center} .hz-cp svg{flex:none} .hz-cp>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px} .hz-cp .hz-cr{padding:6px 8px;gap:6px;font-size:13px} .hz-cp .hz-cr b{font-size:17px;white-space:nowrap}
  .hz-cun{display:grid;grid-template-columns:1fr 16px 1fr;gap:6px;align-items:center;padding:4px 0} .hz-cun label{display:grid;grid-template-columns:minmax(0,1fr) 48px;gap:6px;align-items:center;color:#cfd8e0;font:600 14px system-ui,sans-serif} .hz-cun i{font-style:normal;color:#9aa4b0;text-align:center}`; document.head.appendChild(s); }
})();
