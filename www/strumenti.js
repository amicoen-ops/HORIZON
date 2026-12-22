// HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
// Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
//
// STRUMENTI CLASSICI, funzione a scelta («strumenti», spenta di serie). Sulla mappa un tasto in alto a sinistra apre un
// pannello di strumenti rotondi: velocità al suolo, orizzonte, altimetro, variometro, bussola, virata e sbandamento.
// Il tasto c'è anche nel solo orizzonte (sotto SOS e LIVELLA), chiesto dall'autore l'8/12/2026.
// Il pilota sceglie quali mostrare («Scegli»): meno strumenti, pannello più piccolo e più mappa libera.
// Il pannello non supera metà mappa: gli avvisi disegnati al centro (traffico, terreno) restano sempre in vista.
// Sono ripetitori: leggono gli stessi dati dello strumento principale (S) e non toccano avvisi né soglie.
(function(){
'use strict';
if(typeof PH==='undefined'||!PH) return;
if(PH.fnLista) PH.fnLista.push(['strumenti','Strumenti classici','Sulla mappa, un tasto in alto a sinistra apre gli strumenti rotondi: velocità, orizzonte, altimetro, variometro, bussola, virata. Scegli tu quali mostrare.']);
const TUTTI=[['gs','Velocità'],['ai','Orizzonte'],['alt','Altimetro'],['vsi','Variometro'],['hsi','Bussola'],['tc','Virata']];
const KEY='ia517p_strum'; let st=Object.assign({sel:['gs','alt','vsi','hsi'],open:false},lsGet(KEY,{}));
st.sel=TUTTI.map(t=>t[0]).filter(k=>st.sel.includes(k));
const salva=()=>lsSet(KEY,st);
{ const s=document.createElement('style'); s.textContent=`
  .hz-ga-b{position:absolute;left:3%;top:3%;z-index:7;width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:rgba(7,8,10,.78);color:#f2f4f7;display:flex;align-items:center;justify-content:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
  .hz-ga-b svg{width:26px;height:26px} .hz-ga-b[aria-pressed=true]{border-color:#33e1ff;color:#33e1ff}
  .hz-ga-p{position:absolute;left:2%;top:2%;z-index:7;background:rgba(3,5,9,.93);border:1px solid #3a4250;border-radius:14px;padding:6px;max-width:96%;box-sizing:border-box}
  body.hz-pieno .hz-ga-b,body.hz-pieno .hz-ga-p{left:calc(8px + env(safe-area-inset-left,0px));top:calc(112px + env(safe-area-inset-top,0px))}
  body.ph-land.hz-pieno:not(.hz-tondo) .hz-ga-b,body.ph-land.hz-pieno:not(.hz-tondo) .hz-ga-p{left:calc(23vh + env(safe-area-inset-left,0px))}
  .hz-ga-h{display:flex;gap:6px;justify-content:space-between;margin-bottom:4px}
  .hz-ga-h button,.hz-ga-s button{min-height:36px;border-radius:9px;border:1px solid #3a4250;background:#18212b;color:#e8edf2;font:700 13px system-ui,sans-serif;padding:0 10px}
  .hz-ga-g{display:grid;gap:4px} #unit .hz-ga-g canvas{position:static;display:block}
  .hz-ga-s{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:4px 0;min-width:230px} .hz-ga-s button[aria-pressed=true]{border-color:#33e1ff;color:#33e1ff}`; document.head.appendChild(s); }
const D=Math.PI/180;
let btn=null, pan=null, tm=null, scegli=false, rot=0, pTrk=null, pT=0, modo='';
const ctxs={};
function faccia(c,r){ c.clearRect(-r,-r,2*r,2*r); c.beginPath(); c.arc(0,0,r*0.97,0,7); c.fillStyle='#07090c'; c.fill(); c.lineWidth=r*0.035; c.strokeStyle='#4a5260'; c.stroke(); }
function tacche(c,r,a0,a1,n,ogni,lung){ c.strokeStyle='#f2f4f7'; for(let i=0;i<=n;i++){ const a=a0+(a1-a0)*i/n, g=i%ogni===0; c.lineWidth=r*(g?0.028:0.014); const r1=r*0.9, r2=r*(0.9-(g?lung:lung*0.55));
    c.beginPath(); c.moveTo(Math.sin(a)*r1,-Math.cos(a)*r1); c.lineTo(Math.sin(a)*r2,-Math.cos(a)*r2); c.stroke(); } }
function testo(c,t,x,y,px,col,peso){ c.font=`${peso||700} ${px}px system-ui,sans-serif`; c.fillStyle=col||'#f2f4f7'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(t,x,y); }
function lancetta(c,r,a,l,w,col){ c.save(); c.rotate(a); c.beginPath(); c.moveTo(-w,r*0.12); c.lineTo(0,-r*l); c.lineTo(w,r*0.12); c.closePath(); c.fillStyle=col||'#f2f4f7'; c.fill(); c.restore(); c.beginPath(); c.arc(0,0,r*0.06,0,7); c.fillStyle='#2a2f38'; c.fill(); }
function croce(c,r){ c.strokeStyle='#ff3b30'; c.lineWidth=r*0.07; c.beginPath(); c.moveTo(-r*0.6,-r*0.6); c.lineTo(r*0.6,r*0.6); c.moveTo(r*0.6,-r*0.6); c.lineTo(-r*0.6,r*0.6); c.stroke(); }
// GPS o quota persi: croce rossa come sull'orizzonte, mai l'ultimo valore rimasto fermo sulla lancetta
const perso=k=>typeof lost==='function'&&lost(k), noQuota=()=>perso('baro')&&perso('gps'), noTraccia=()=>S.trk!=null&&perso('gps');
const DIS={
  gs(c,r){ faccia(c,r); const v=S.gs, max=300, a0=-150*D, a1=150*D; tacche(c,r,a0,a1,30,5,0.16);
    for(let x=0;x<=max;x+=50){ const a=a0+(a1-a0)*x/max; testo(c,String(x),Math.sin(a)*r*0.58,-Math.cos(a)*r*0.58,r*0.15); }
    testo(c,'GS',0,-r*0.3,r*0.13,'#ff9d1c'); testo(c,'km/h',0,r*0.62,r*0.11,'#9aa4b2',500);
    if(v==null||!isFinite(v)||perso('gps')){ croce(c,r); return; } testo(c,String(Math.round(v)),0,r*0.36,r*0.2); lancetta(c,r,a0+(a1-a0)*Math.min(v,max)/max,0.8,r*0.035); },
  alt(c,r){ faccia(c,r); tacche(c,r,0,2*Math.PI,50,5,0.14); for(let i=0;i<10;i++){ const a=i*36*D; testo(c,String(i),Math.sin(a)*r*0.62,-Math.cos(a)*r*0.62,r*0.17); }
    testo(c,'ALT',0,-r*0.3,r*0.13,'#ff9d1c'); testo(c,'ft',0,r*0.62,r*0.11,'#9aa4b2',500);
    const v=S.alt; if(v==null||!isFinite(v)||noQuota()){ croce(c,r); return; }
    c.fillStyle='#000'; c.strokeStyle='#f2f4f7'; c.lineWidth=r*0.012; c.fillRect(-r*0.3,r*0.24,r*0.6,r*0.24); c.strokeRect(-r*0.3,r*0.24,r*0.6,r*0.24); testo(c,String(Math.round(v/10)*10),0,r*0.365,r*0.18);
    lancetta(c,r,(v/10000)*2*Math.PI,0.45,r*0.055,'#c9cfd8'); lancetta(c,r,((v%1000)/1000)*2*Math.PI,0.8,r*0.032); },
  vsi(c,r){ faccia(c,r); const max=2000, sw=165*D; tacche(c,r,-90*D-sw,-90*D+sw,40,5,0.14);
    for(const x of [-20,-15,-10,-5,0,5,10,15,20]){ const a=-90*D+sw*x/20; testo(c,String(Math.abs(x)),Math.sin(a)*r*0.6,-Math.cos(a)*r*0.6,r*0.15); }
    testo(c,'VSI',r*0.3,-r*0.02,r*0.13,'#ff9d1c'); testo(c,'×100 ft/min',r*0.2,r*0.15,r*0.075,'#9aa4b2',500); testo(c,'SU',-r*0.02,-r*0.3,r*0.1,'#9aa4b2',600); testo(c,'GIÙ',-r*0.02,r*0.3,r*0.1,'#9aa4b2',600);
    if(S.vs==null||!isFinite(S.vs)||noQuota()){ croce(c,r); return; } const f=Math.max(-max,Math.min(max,S.vs*196.85)); lancetta(c,r,-90*D+sw*f/max,0.8,r*0.032); },
  hsi(c,r){ faccia(c,r); const h=S.trk!=null?S.trk:S.hdg; if(h==null||!isFinite(h)||noTraccia()){ croce(c,r); return; }
    c.save(); c.rotate(-h*D); tacche(c,r,0,2*Math.PI,72,2,0.1);
    for(let x=0;x<360;x+=30){ c.save(); c.rotate(x*D); const t=x===0?'N':x===90?'E':x===180?'S':x===270?'W':String(x/10); testo(c,t,0,-r*0.66,r*0.17,x%90===0?'#ff9d1c':'#f2f4f7'); c.restore(); }
    try{ if(NAV.dest){ const b=distBrg({lat:S.lat,lon:S.lon},NAV.dest).brg; c.rotate(b*D); c.fillStyle='#ff46e0'; c.beginPath(); c.moveTo(0,-r*0.93); c.lineTo(-r*0.07,-r*0.78); c.lineTo(r*0.07,-r*0.78); c.closePath(); c.fill(); } }catch(e){}
    c.restore();
    c.fillStyle='#ff9d1c'; c.beginPath(); c.moveTo(0,-r*0.8); c.lineTo(-r*0.06,-r*0.95); c.lineTo(r*0.06,-r*0.95); c.closePath(); c.fill();
    c.strokeStyle='#f2f4f7'; c.lineWidth=r*0.04; c.lineCap='round'; c.beginPath(); c.moveTo(0,-r*0.3); c.lineTo(0,r*0.3); c.moveTo(-r*0.28,-r*0.03); c.lineTo(r*0.28,-r*0.03); c.moveTo(-r*0.12,r*0.24); c.lineTo(r*0.12,r*0.24); c.stroke();
    c.fillStyle='rgba(0,0,0,.8)'; c.fillRect(-r*0.22,-r*0.5,r*0.44,r*0.19); testo(c,String(Math.round(h)%360).padStart(3,'0'),0,-r*0.4,r*0.16); testo(c,S.trk!=null?'TRK':'HDG',0,r*0.45,r*0.1,'#9aa4b2',600); },
  ai(c,r){ c.clearRect(-r,-r,2*r,2*r); const ok=S.roll!=null&&isFinite(S.roll)&&isFinite(S.pitch)&&!(typeof lost==='function'&&lost('att'));
    c.save(); c.beginPath(); c.arc(0,0,r*0.95,0,7); c.clip();
    if(ok){ const pp=r/28; c.rotate(-S.roll*D); c.translate(0,S.pitch*pp); c.fillStyle='#2f6fd6'; c.fillRect(-3*r,-4*r,6*r,4*r); c.fillStyle='#7a4a1c'; c.fillRect(-3*r,0,6*r,4*r);
      c.strokeStyle='#fff'; c.lineWidth=r*0.02; c.beginPath(); c.moveTo(-3*r,0); c.lineTo(3*r,0); c.stroke();
      for(const p of [-20,-10,10,20]){ const y=-p*pp, w=r*0.26; c.beginPath(); c.moveTo(-w,y); c.lineTo(w,y); c.stroke(); testo(c,String(Math.abs(p)),w+r*0.12,y,r*0.1); }
      for(const p of [-15,-5,5,15]){ const y=-p*pp, w=r*0.13; c.beginPath(); c.moveTo(-w,y); c.lineTo(w,y); c.stroke(); } }
    else { c.fillStyle='#07090c'; c.fillRect(-r,-r,2*r,2*r); }
    c.restore();
    if(ok){ c.save(); c.rotate(-S.roll*D); c.fillStyle='#ff9d1c'; c.beginPath(); c.moveTo(0,-r*0.93); c.lineTo(-r*0.06,-r*0.8); c.lineTo(r*0.06,-r*0.8); c.closePath(); c.fill(); c.restore();
      c.strokeStyle='#fff'; c.lineWidth=r*0.018; for(const a of [-60,-30,-20,-10,0,10,20,30,60]){ c.save(); c.rotate(a*D); c.beginPath(); c.moveTo(0,-r*0.95); c.lineTo(0,-r*(a%30===0?0.82:0.88)); c.stroke(); c.restore(); } }
    c.strokeStyle='#ff9d1c'; c.lineWidth=r*0.05; c.lineCap='round'; c.beginPath(); c.moveTo(-r*0.5,0); c.lineTo(-r*0.2,0); c.lineTo(-r*0.2,r*0.07); c.moveTo(r*0.5,0); c.lineTo(r*0.2,0); c.lineTo(r*0.2,r*0.07); c.stroke(); c.fillStyle='#ff9d1c'; c.beginPath(); c.arc(0,0,r*0.03,0,7); c.fill();
    c.beginPath(); c.arc(0,0,r*0.97,0,7); c.lineWidth=r*0.035; c.strokeStyle='#4a5260'; c.stroke(); if(!ok){ croce(c,r); testo(c,'ASSETTO',0,r*0.8,r*0.1,'#ff3b30'); } },
  tc(c,r){ faccia(c,r); testo(c,'VIRATA',0,-r*0.62,r*0.12,'#ff9d1c'); testo(c,'2 MIN',0,-r*0.46,r*0.09,'#9aa4b2',600); if(noTraccia()){ croce(c,r); return; }
    c.strokeStyle='#f2f4f7'; c.lineWidth=r*0.035; for(const a of [-20,0,20]) for(const s of [-1,1]){ c.save(); c.rotate(a*D); c.beginPath(); c.moveTo(s*r*0.72,0); c.lineTo(s*r*0.9,0); c.stroke(); c.restore(); if(a===0) break; }
    for(const s of [-1,1]){ c.save(); c.rotate(s*20*D); c.beginPath(); c.moveTo(-s*r*0.72,0); c.lineTo(-s*r*0.9,0); c.stroke(); c.restore(); }
    testo(c,'S',-r*0.6,r*0.3,r*0.13); testo(c,'D',r*0.6,r*0.3,r*0.13);
    c.save(); c.rotate(Math.max(-35,Math.min(35,rot/3*20))*D); c.strokeStyle='#f2f4f7'; c.lineWidth=r*0.05; c.lineCap='round'; c.beginPath(); c.moveTo(-r*0.66,0); c.lineTo(r*0.66,0); c.moveTo(0,0); c.lineTo(0,-r*0.2); c.moveTo(-r*0.16,-r*0.17); c.lineTo(r*0.16,-r*0.17); c.stroke(); c.fillStyle='#f2f4f7'; c.beginPath(); c.arc(0,0,r*0.08,0,7); c.fill(); c.restore();
    const w=r*0.4, y=r*0.58; c.fillStyle='#000'; c.strokeStyle='#f2f4f7'; c.lineWidth=r*0.012; c.beginPath(); c.roundRect?c.roundRect(-w,y-r*0.09,2*w,r*0.18,r*0.09):c.rect(-w,y-r*0.09,2*w,r*0.18); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-r*0.1,y-r*0.09); c.lineTo(-r*0.1,y+r*0.09); c.moveTo(r*0.1,y-r*0.09); c.lineTo(r*0.1,y+r*0.09); c.stroke();
    c.fillStyle='#ff9d1c'; c.beginPath(); c.arc(Math.max(-1,Math.min(1,S.slip||0))*(w-r*0.08),y,r*0.075,0,7); c.fill(); }
};
function disegna(){ const now=performance.now(), h=S.trk!=null?S.trk:S.hdg;
  if(h!=null&&pTrk!=null&&now>pT){ const d=((h-pTrk+540)%360-180)/((now-pT)/1000); if(Math.abs(d)<30) rot+=(d-rot)*0.25; } pTrk=h; pT=now;
  for(const k of st.sel){ const o=ctxs[k]; if(!o) continue; try{ const c=o.c; c.setTransform(o.dpr,0,0,o.dpr,0,0); c.translate(o.px/2,o.px/2); DIS[k](c,o.px/2); }catch(e){} } }
function costruisci(){
  const u=document.getElementById('unit'); if(!u) return; if(pan) pan.remove(); for(const k in ctxs) delete ctxs[k];
  pan=document.createElement('div'); pan.className='hz-ga-p'; pan.id='hzGaP'; pan.setAttribute('role','group'); pan.setAttribute('aria-label','Strumenti classici');
  ['pointerdown','pointerup','click'].forEach(n=>pan.addEventListener(n,e=>e.stopPropagation()));
  // nel solo orizzonte lo strumento è tutto lo schermo: il pannello sta sotto SOS e LIVELLA; col telefono in orizzontale resta a sinistra del centro dell'orizzonte
  const n=st.sel.length, pieno=!!PH.pieno, U0=u.clientWidth, H0=u.clientHeight, largo=pieno&&U0>H0*1.2, U=pieno?Math.min(U0,H0):U0, H=pieno?H0-112:H0;
  const cols=largo?(n>1?2:1):(n<=3?1:2), rows=Math.max(1,Math.ceil(n/cols));
  const px=Math.floor(Math.min(largo?U0*0.3/cols:U*(cols===1?0.40:0.21),(H*0.94-60)/rows));
  pan.innerHTML=`<div class="hz-ga-h"><button type="button" data-a="s" aria-pressed="${scegli}">Scegli</button><button type="button" data-a="x" aria-label="Chiudi gli strumenti">Chiudi</button></div>`+
    (scegli?`<div class="hz-ga-s">${TUTTI.map(t=>`<button type="button" data-k="${t[0]}" aria-pressed="${st.sel.includes(t[0])}">${t[1]}</button>`).join('')}</div>`
      :(n?`<div class="hz-ga-g" style="grid-template-columns:repeat(${cols},${px}px)">${st.sel.map(k=>`<canvas data-k="${k}" style="width:${px}px;height:${px}px" aria-label="${TUTTI.find(t=>t[0]===k)[1]}"></canvas>`).join('')}</div>`:'<p class="ph-sub" style="margin:8px">Nessuno strumento scelto: tocca «Scegli».</p>'));
  pan.onclick=e=>{ e.stopPropagation(); const b=e.target.closest('button'); if(!b) return;
    if(b.dataset.a==='x'){ st.open=false; scegli=false; salva(); stato(); }
    else if(b.dataset.a==='s'){ scegli=!scegli; costruisci(); }
    else if(b.dataset.k){ const k=b.dataset.k; st.sel=st.sel.includes(k)?st.sel.filter(x=>x!==k):TUTTI.map(t=>t[0]).filter(x=>x===k||st.sel.includes(x)); salva(); b.setAttribute('aria-pressed',st.sel.includes(k)); } };
  u.appendChild(pan);
  const dpr=Math.min(3,window.devicePixelRatio||1); pan.querySelectorAll('canvas').forEach(cv=>{ cv.width=Math.round(px*dpr); cv.height=Math.round(px*dpr); ctxs[cv.dataset.k]={c:cv.getContext('2d'),px,dpr}; });
  disegna();
}
function stato(){
  const pieno=!!PH.pieno, on=!!(PH.fnOn&&PH.fnOn('strumenti')) && (pieno || (PH.ui!=='simple' && typeof PAGE!=='undefined' && PAGE==='map'));
  const m=(pieno?'p':'m')+(PH.pienoStile||'')+(document.body.classList.contains('ph-land')?'l':'v'); if(m!==modo){ modo=m; if(pan){ pan.remove(); pan=null; } }
  if(!on){ if(btn){ btn.remove(); btn=null; } if(pan){ pan.remove(); pan=null; } if(tm){ clearInterval(tm); tm=null; } return; }
  if(!btn){ const u=document.getElementById('unit'); if(!u) return; btn=document.createElement('button'); btn.type='button'; btn.className='hz-ga-b'; btn.id='hzGaB'; btn.setAttribute('aria-label','Strumenti classici');
    btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 12l4-5M12 5v1.5M5 12h1.5M17.5 12H19M7 7l1 1"/></svg>';
    ['pointerdown','pointerup'].forEach(n=>btn.addEventListener(n,e=>e.stopPropagation()));
    btn.onclick=e=>{ e.stopPropagation(); st.open=!st.open; scegli=false; salva(); stato(); }; u.appendChild(btn); }
  btn.hidden=st.open; btn.setAttribute('aria-pressed',String(st.open));
  if(st.open){ if(!pan) costruisci(); if(!tm) tm=setInterval(()=>{ if(pan&&!scegli) disegna(); },100); }
  else { if(pan){ pan.remove(); pan=null; } if(tm){ clearInterval(tm); tm=null; } }
}
setInterval(stato,500);
window.addEventListener('resize',()=>{ if(pan) costruisci(); });
PH.strumStato=stato;
})();
