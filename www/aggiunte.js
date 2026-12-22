// HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
// Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
//
// DUE FUNZIONI A SCELTA (Impostazioni › Funzioni a scelta), spente di serie.
// · «striscia»: sotto la mappa una striscia con il terreno davanti (lungo la rotta, la destinazione o la traccia: lo stesso
//   percorso e la stessa portata del PROFILO VERTICALE), la quota dell'aereo e quella pianificata. Rosso dove il terreno arriva
//   a meno di 500 ft dalla quota attuale. È solo un disegno: gli avvisi di terreno restano quelli di sempre. Un tocco apre il profilo intero.
// · «condividi»: nel diario, per i voli con la traccia, il tasto «Immagine» crea un'immagine con traccia e dati del volo
//   da mandare con WhatsApp o altro. Porta sempre la scritta che lo strumento è sperimentale e non certificato.
(function(){
'use strict';
if(PH.fnLista){ PH.fnLista.push(['striscia','Profilo sotto la mappa','Una striscia in fondo alla mappa con il terreno davanti e la tua quota; un tocco apre il profilo verticale intero.']);
  PH.fnLista.push(['condividi','Immagine del volo','Nel diario, il tasto «Immagine» crea un\'immagine con la traccia e i dati del volo da condividere.']); }
{ const s=document.createElement('style'); s.textContent=`
  #unit canvas.hz-str{position:absolute;left:0;right:0;top:auto;bottom:0;height:17%;min-height:56px;z-index:5;width:100%;background:rgba(7,10,14,.82);border-top:1px solid rgba(255,255,255,.25);touch-action:manipulation}
  body.hz-str-on .ph-zoom{bottom:calc(17% + 10px)} body.hz-str-on .hz-crono{bottom:calc(17% + 10px)}`; document.head.appendChild(s); }

// ---- striscia del profilo ----
let cv=null, last=0;
function strDraw(){
  if(!cv) return; const dpr=devicePixelRatio||1, W=cv.clientWidth, H=cv.clientHeight; if(W<60||H<30) return;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){ cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); }
  const c=cv.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,W,H);
  if(typeof lost==='function'&&lost('gps')){ c.font='700 14px system-ui,sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='#ff5a50'; c.fillText('GPS PERSO · profilo non aggiornato',W/2,H/2); return; }   // mai un terreno disegnato da una posizione ferma
  const P=PH.profPath(), tot=Math.max(500,P.total), N=Math.min(120,Math.max(40,Math.round(W/4))), Z=[]; let seg=0, zMax=-1e9, zMin=1e9, ok=0;
  for(let i=0;i<=N;i++){ const dd=tot*i/N; while(seg<P.pts.length-2 && P.pts[seg+1].d<dd) seg++;
    const a=P.pts[seg], b=P.pts[Math.min(seg+1,P.pts.length-1)], f=b.d>a.d?(dd-a.d)/(b.d-a.d):0, z=phDemAt(a.lat+(b.lat-a.lat)*f,a.lon+(b.lon-a.lon)*f,11), ft=z===z?z/FT2M:NaN;
    Z.push(ft); if(ft===ft){ ok++; if(ft>zMax) zMax=ft; if(ft<zMin) zMin=ft; } }
  const cruise=(NAV.route&&NAV.route.r&&NAV.route.r.cruiseFt)||null, alt=S.alt;
  const top=Math.max(ok?zMax:0,alt,cruise||0)+600, bot=Math.max(0,(ok?zMin:0)-200), x=i=>i/N*W, y=ft=>H-3-(ft-bot)/(top-bot)*(H-8);
  if(ok){ // terreno, rosso dove arriva a meno di 500 ft dalla quota attuale
    for(const [col,test] of [['#5d7a4a',()=>true],['#d23c3c',ft=>ft>alt-500]]){ c.fillStyle=col; let open=false;
      for(let i=0;i<=N;i++){ const ft=Z[i], on=ft===ft&&test(ft);
        if(on&&!open){ c.beginPath(); c.moveTo(x(i),H); open=true; } if(on) c.lineTo(x(i),y(ft));
        if(open&&(!on||i===N)){ c.lineTo(x(on?i:i-1),H); c.closePath(); c.fill(); open=false; } } } }
  if(cruise){ c.strokeStyle='#ff46e0'; c.lineWidth=1.5; c.beginPath(); c.moveTo(0,y(cruise)); c.lineTo(W,y(cruise)); c.stroke(); }
  c.strokeStyle='rgba(255,255,255,.75)'; c.setLineDash([5,4]); c.lineWidth=1.2; c.beginPath(); c.moveTo(10,y(alt)); c.lineTo(W,y(alt)); c.stroke(); c.setLineDash([]);
  c.fillStyle='#fff'; c.beginPath(); c.moveTo(11,y(alt)); c.lineTo(1,y(alt)-5); c.lineTo(1,y(alt)+5); c.closePath(); c.fill();
  c.font='600 11px system-ui,sans-serif'; c.textBaseline='top'; c.fillStyle='#e8edf2'; c.textAlign='left';
  c.fillText(ok?`terreno max ${Math.round(zMax/50)*50} ft`:'terreno non scaricato',14,3);
  c.textAlign='right'; c.fillText(`${(tot/1000).toFixed(tot<20000?1:0)} km · ${P.what}`,W-6,3);
}
function strStato(){
  const on=!!(PH.fnOn&&PH.fnOn('striscia')) && PH.ui!=='simple' && typeof PAGE!=='undefined' && PAGE==='map';
  document.body.classList.toggle('hz-str-on',on);
  if(!on){ if(cv){ cv.remove(); cv=null; } return; }
  if(!cv){ const u=document.getElementById('unit'); if(!u) return; cv=document.createElement('canvas'); cv.className='hz-str'; cv.id='hzStr'; cv.setAttribute('role','button'); cv.setAttribute('aria-label','Profilo del terreno davanti: tocca per aprire il profilo verticale');
    ['pointerdown','pointerup'].forEach(n=>cv.addEventListener(n,e=>e.stopPropagation())); cv.addEventListener('click',e=>{ e.stopPropagation(); PH.show('prof'); }); u.appendChild(cv); last=0; }
  const now=performance.now(); if(now-last>1900){ last=now; try{ strDraw(); }catch(e){} }
}
setInterval(strStato,500);

// ---- immagine del volo ----
PH.voloImg=async function(f){
  const pts=await PH.trkGet(f.start); if(!pts||pts.length<2) throw new Error('traccia non disponibile');
  const W=1080,H=1350, cvs=document.createElement('canvas'); cvs.width=W; cvs.height=H; const c=cvs.getContext('2d');
  c.fillStyle='#0b1118'; c.fillRect(0,0,W,H);
  // traccia: proiezione piana attorno al centro, dentro un riquadro
  let la0=90,la1=-90,lo0=180,lo1=-180; for(const p of pts){ if(p[0]<la0) la0=p[0]; if(p[0]>la1) la1=p[0]; if(p[1]<lo0) lo0=p[1]; if(p[1]>lo1) lo1=p[1]; }
  const cl=Math.cos((la0+la1)/2*D2R), bx=70, by=170, bw=W-140, bh=760, dx=Math.max(1e-5,(lo1-lo0)*cl), dy=Math.max(1e-5,la1-la0), sc=Math.min(bw/dx,bh/dy)*0.9;
  const X=p=>bx+bw/2+((p[1]-(lo0+lo1)/2)*cl)*sc, Y=p=>by+bh/2-(p[0]-(la0+la1)/2)*sc;
  c.fillStyle='#121c27'; c.strokeStyle='#2a3a4c'; c.lineWidth=2; c.beginPath(); c.roundRect?c.roundRect(bx-30,by-30,bw+60,bh+60,28):c.rect(bx-30,by-30,bw+60,bh+60); c.fill(); c.stroke();
  let aMin=1e9,aMax=-1e9; for(const p of pts){ if(p[2]<aMin) aMin=p[2]; if(p[2]>aMax) aMax=p[2]; }
  c.lineCap='round'; c.lineJoin='round'; c.lineWidth=7;
  for(let i=1;i<pts.length;i++){ const t=aMax>aMin?(pts[i][2]-aMin)/(aMax-aMin):0.5; c.strokeStyle=`hsl(${190-150*t},90%,60%)`; c.beginPath(); c.moveTo(X(pts[i-1]),Y(pts[i-1])); c.lineTo(X(pts[i]),Y(pts[i])); c.stroke(); }   // azzurro basso, arancio alto
  const punto=(p,col,t)=>{ c.fillStyle=col; c.beginPath(); c.arc(X(p),Y(p),13,0,7); c.fill(); c.strokeStyle='#0b1118'; c.lineWidth=4; c.stroke(); c.fillStyle='#e8edf2'; c.font='600 28px system-ui,sans-serif'; c.textAlign=X(p)>W/2?'right':'left'; c.textBaseline='middle'; c.fillText(t,X(p)+(X(p)>W/2?-22:22),Y(p)); };
  punto(pts[0],'#57e389',String(f.from||'decollo')); punto(pts[pts.length-1],'#ff46e0',(f.to&&f.to===f.from)?'':String(f.to||'atterraggio'));
  const d=new Date(f.start), min=Math.round((f.end-f.start)/60000);
  c.textAlign='left'; c.textBaseline='alphabetic'; c.fillStyle='#33e1ff'; c.font='800 54px system-ui,sans-serif'; c.fillText('HORIZON',70,92);
  c.fillStyle='#e8edf2'; c.font='600 34px system-ui,sans-serif'; c.textAlign='right'; c.fillText(d.toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'}),W-70,88);
  const dati=[['DURATA',Math.floor(min/60)+':'+String(min%60).padStart(2,'0')],['DISTANZA',((f.dist||0)/1000).toFixed(0)+' km'],['QUOTA MAX',(f.maxFt??Math.round(aMax))+' ft'],['VELIVOLO',String(f.ac||'—')]];
  dati.forEach((r,i)=>{ const x=70+i*(W-140)/4; c.textAlign='left'; c.fillStyle='#8f9bab'; c.font='600 24px system-ui,sans-serif'; c.fillText(r[0],x,1060); c.fillStyle='#fff'; c.font='800 46px system-ui,sans-serif'; c.fillText(r[1],x,1118); });
  c.fillStyle='#e8edf2'; c.font='600 32px system-ui,sans-serif'; c.fillText(`${f.from||'?'}  →  ${f.to||'?'}`,70,1196);
  c.fillStyle='#8f9bab'; c.font='500 24px system-ui,sans-serif'; c.fillText('Traccia registrata con HORIZON · strumento di volo sperimentale, non certificato',70,1290);
  return cvs; };
PH.voloCondividi=async function(f){
  try{ const cvs=await PH.voloImg(f), nome='HORIZON_volo_'+new Date(f.start).toISOString().slice(0,10)+'.png', url=cvs.toDataURL('image/png');
    if(PH.native&&PH.native.fs){ const r=await PH.native.fs.writeFile({path:nome,data:url.split(',')[1],directory:'CACHE'});
      if(PH.native.share) await PH.native.share.share({title:nome,files:[r.uri],dialogTitle:'Condividi il volo'}); else toastShow('IMMAGINE SALVATA'); return; }
    const blob=await new Promise(r=>cvs.toBlob(r,'image/png')), file=new File([blob],nome,{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){ try{ await navigator.share({files:[file],title:'Il mio volo con HORIZON'}); return; }catch(e){ if(e&&e.name==='AbortError') return; } }
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=nome; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1500);
  }catch(e){ if(!/cancel/i.test(String(e&&e.message))) toastShow('IMMAGINE NON CREATA: '+String(e&&e.message||e).toUpperCase().slice(0,40)); } };
{ const orig=PH.renderLog; PH.renderLog=function(){ orig.apply(this,arguments);
    try{ if(!(PH.fnOn&&PH.fnOn('condividi'))) return; const box=document.getElementById('phLog'); if(!box) return; const book=lsGet('ia517p_logbook',[]);
      box.querySelectorAll('[data-show]').forEach(b=>{ const f=book[+b.dataset.show]; if(!f) return; const n=document.createElement('button'); n.type='button'; n.className='ph-btn'; n.textContent='Immagine';
        n.onclick=()=>{ PH.act&&PH.act('immagine del volo'); PH.voloCondividi(f); }; b.after(n); });
    }catch(e){ console.error('condividi',e); } }; }
})();
