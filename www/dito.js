// HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
// Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
//
// DUE FUNZIONI A SCELTA (spente di serie, Impostazioni › Funzioni a scelta).
// · Rotta col dito («dito»): sulla mappa, tenendo premuto un punto si apre una scheda: diretto a quel punto, passaci
//   prima della destinazione (il punto entra nel tratto di rotta più vicino), aggiungilo in fondo; su un punto di rotta
//   già messo: toglilo o spostalo. Con la funzione accesa il «tieni premuto» sulla mappa non cambia più pagina: per
//   tornare all'orizzonte c'è il tasto nella scheda (e restano manopola e OK tenuti premuti).
// · Documenti del campo («campodoc»): nella scheda del campo toccato sulla mappa, «Note e documenti»: appunti e
//   immagini (foto del campo, carta di avvicinamento fotografata dal pilota). Restano solo sul telefono.
(function(){
'use strict';
if(typeof PH==='undefined'||!PH) return;
const esc=x=>String(x??'').replace(/[<&>"]/g,c=>({'<':'&lt;','&':'&amp;','>':'&gt;','"':'&quot;'}[c]));
if(PH.fnLista){ PH.fnLista.push(['dito','Rotta col dito','Sulla mappa tieni premuto un punto: diretto, passa di qui prima della destinazione, aggiungi in fondo; su un punto di rotta: togli o sposta. Per tornare all\'orizzonte usa il tasto nella scheda.']);
  PH.fnLista.push(['campodoc','Documenti del campo','Nella scheda del campo sulla mappa: i tuoi appunti e le tue immagini (foto, carta di avvicinamento). Restano solo su questo telefono.']); }
{ const s=document.createElement('style'); s.textContent=`
  .hz-doc{position:fixed;inset:0;z-index:60;background:#0a0e14;color:#e8edf2;overflow:auto;padding:14px 14px 40px;font:400 15px system-ui,sans-serif}
  .hz-doc h3{margin:0 0 4px;font:700 19px system-ui,sans-serif} .hz-doc textarea{width:100%;min-height:120px;box-sizing:border-box;background:#111922;color:#e8edf2;border:1px solid #3a4250;border-radius:10px;padding:10px;font:400 16px system-ui,sans-serif}
  .hz-doc-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin:10px 0}
  .hz-doc-g figure{margin:0;border:1px solid #3a4250;border-radius:10px;overflow:hidden;background:#111922}
  .hz-doc-g img{display:block;width:100%;height:110px;object-fit:cover} .hz-doc-g figcaption{display:flex;justify-content:space-between;align-items:center;padding:4px 6px;font-size:12px;color:#9aa4b2}
  .hz-doc-r{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
  .hz-doc-v{position:fixed;inset:0;z-index:61;background:#000;overflow:auto;touch-action:pan-x pan-y pinch-zoom}
  .hz-doc-v img{display:block;width:100%} .hz-doc-v.big img{width:250%}
  .hz-doc-v .ph-btn{position:fixed;top:10px;right:10px} .hz-doc-v .ph-btn+.ph-btn{right:auto;left:10px}`; document.head.appendChild(s); }

// ================= rotta col dito =================
const el=id=>document.getElementById(id);
const chiudi=()=>{ const c=el('hzDito'); if(c) c.remove(); };
function alPunto(x,y){ const T=PH.mapT; if(!T) return null; const dx=(x-T.ax)/T.sc, dy=-(y-T.ay)/T.sc, E=T.E+dx*T.ct+dy*T.stt, N=T.N-dx*T.stt+dy*T.ct;
  return {lat:ORIGIN.lat+N/110540, lon:ORIGIN.lon+E/(111320*Math.cos(ORIGIN.lat*Math.PI/180))}; }
function suSchermo(p){ const T=PH.mapT, q=enu(p.lat,p.lon), dE=q.E-T.E, dN=q.N-T.N; return {x:T.ax+(dE*T.ct-dN*T.stt)*T.sc, y:T.ay-(dE*T.stt+dN*T.ct)*T.sc}; }
function dSeg(p,a,b){ const vx=b.x-a.x, vy=b.y-a.y, L=vx*vx+vy*vy||1, t=Math.max(0,Math.min(1,((p.x-a.x)*vx+(p.y-a.y)*vy)/L)); return Math.hypot(p.x-a.x-t*vx,p.y-a.y-t*vy); }
const wpDi=f=>f.kind==='wp'?{id:f.id,name:f.name,lat:f.lat,lon:f.lon}:{id:f.id,name:f.name||f.short,lat:f.lat,lon:f.lon,field:true};
// un DIRECT TO ancora in calcolo non deve sostituire la rotta che il pilota ha appena cambiato col dito
const fermaCalcolo=()=>{ PH.dctN=(PH.dctN||0)+1; };
function nuovaRotta(wps,idx){ fermaCalcolo(); const old=NAV.route&&NAV.route.r; const r=Object.assign({},old||{},{id:(old&&String(old.id).startsWith('DITO-'))?old.id:'DITO-'+Date.now(),name:(old&&old.name)||'Rotta sul dito',dct:undefined,wps});
  if(!wps.length){ NAV.route=null; NAV.dest=null; NAV.app=null; saveNav(); toast('ROTTA ANNULLATA'); return; }
  NAV.route={r,idx:Math.max(0,Math.min(idx,wps.length-1))}; }
let nPunto=0;
function nomePunto(){ const w=(NAV.route&&NAV.route.r.wps)||[]; let n=1; while(w.some(p=>p.id==='P'+n) || (NAV.dest&&NAV.dest.id==='P'+n)) n++; nPunto=n; return 'P'+n; }

PH.ditoLong=function(cv,g){
  if(!(PH.fnOn&&PH.fnOn('dito')) || PH.ui==='simple' || PAGE!=='map' || !PH.mapT) return false;
  const r=cv.getBoundingClientRect(), k2=cv.width/(r.width||1), x=(g.x-r.left)*k2, y=(g.y-r.top)*k2, P={x,y};
  if(PH.fldClose) PH.fldClose(); chiudi();
  // campo vicino al dito: si usa il campo; punto di rotta vicino: si lavora su quello
  let campo=null, bd=26*k2; for(const h of (PH.fldHits||[])){ const d=Math.hypot(h.x-x,h.y-y); if(d<bd){ bd=d; campo=h.f; } }
  const R_=NAV.route, W_=R_?R_.r.wps:null; let sel=-1;
  if(W_){ let b2=30*k2; W_.forEach((p,i)=>{ if(i<R_.idx) return; const s=suSchermo(p), d=Math.hypot(s.x-x,s.y-y); if(d<b2){ b2=d; sel=i; } }); }
  const ll=campo?{lat:campo.lat,lon:campo.lon}:alPunto(x,y); if(!ll) return false;
  // il punto da spostare si ricorda per sé, non per numero: se intanto la rotta cambia o lo si passa, non se ne sposta un altro
  const iM=PH.ditoMove&&W_?W_.indexOf(PH.ditoMove):-1;
  if(iM>=0 && iM>=R_.idx){ const i=iM; PH.ditoMove=null; const w=W_.slice(), v=w[i];
    w[i]=campo?wpDi(campo):Object.assign({},v,v.field?{id:nomePunto(),name:'Punto '+nPunto}:null,{lat:ll.lat,lon:ll.lon,field:false}); nuovaRotta(w,R_.idx); if(i===R_.idx) routeGo(i,true); else saveNav(); toast('PUNTO SPOSTATO'); return true; }
  PH.ditoMove=null;
  const d=distBrg({lat:S.lat,lon:S.lon},ll), dove=`${(d.d/1000).toFixed(d.d<20000?1:0)} km · ${String(Math.round(wrap360(d.brg))).padStart(3,'0')}°`;
  const c=document.createElement('div'); c.id='hzDito'; c.className='ph-fcard'; c.setAttribute('role','dialog');
  const B=(id,l,pri)=>`<button type="button" class="ph-btn${pri?' pri':''}" data-a="${id}">${l}</button>`;
  if(sel>=0){ const p=W_[sel];
    c.innerHTML=`<h4>Punto di rotta ${sel+1}/${W_.length}</h4><p class="ph-sub">${esc(p.name||p.id)} · ${dove}</p><div class="ph-fr">${B('via','Togli dalla rotta',1)}${B('sposta','Sposta')}${B('x','Chiudi')}</div>`;
  } else {
    c.innerHTML=`<h4>${campo?esc(campo.name||campo.short):'Punto sulla mappa'}</h4><p class="ph-sub">${dove}</p><div class="ph-fr">${B('dct','Diretto qui',1)}${NAV.dest?B('passa','Passa di qui')+B('fondo','Aggiungi in fondo'):''}</div>
      <div class="ph-fr">${B('pfd','Orizzonte')}${B('x','Chiudi')}</div>`+(NAV.dest?'<p class="ph-sub" style="margin:6px 0 0">Passa di qui: il punto entra nel tratto di rotta più vicino, prima della destinazione.</p>':'');
  }
  const wNuovo=()=>campo?wpDi(campo):{id:nomePunto(),name:'Punto '+nPunto,lat:ll.lat,lon:ll.lon};
  c.onclick=e=>{ e.stopPropagation(); const b=e.target.closest('[data-a]'); if(!b) return; const a=b.dataset.a; chiudi();
    if(a==='pfd'){ togglePage(); toast('ORIZZONTE'); }
    else if(a==='dct'){ if(campo&&PH.dctSmart){ NAV.route=null; PH.dctSmart(campo); } else directTo(wpField(wNuovo())); }
    else if(a==='passa'){ const w=wNuovo();
      if(!R_){ fermaCalcolo(); NAV.route={r:{id:'DITO-'+Date.now(),name:'Rotta sul dito',wps:[w,wpDi(NAV.dest)]},idx:0}; routeGo(0,true); }
      else { let pos=R_.idx, best=dSeg(P,suSchermo(S),suSchermo(W_[R_.idx]));
        for(let i=R_.idx;i<W_.length-1;i++){ const dd=dSeg(P,suSchermo(W_[i]),suSchermo(W_[i+1])); if(dd<best){ best=dd; pos=i+1; } }
        const ws=W_.slice(); ws.splice(pos,0,w); nuovaRotta(ws,R_.idx); if(pos===R_.idx) routeGo(pos,true); else saveNav(); }
      toast('ROTTA: PASSA DA '+String(w.name||w.id).toUpperCase()); }
    else if(a==='fondo'){ const w=wNuovo();
      if(!R_){ fermaCalcolo(); NAV.route={r:{id:'DITO-'+Date.now(),name:'Rotta sul dito',wps:[wpDi(NAV.dest),w]},idx:0}; saveNav(); }
      else { nuovaRotta(W_.concat([w]),R_.idx); saveNav(); }
      toast('ROTTA: IN FONDO '+String(w.name||w.id).toUpperCase()); }
    else if(a==='via'){ const ws=W_.slice(); ws.splice(sel,1); const era=sel===R_.idx; if(ws.length<=R_.idx) ws.length=0;   // era l'ultimo punto davanti: non si torna a uno già passato
      nuovaRotta(ws,R_.idx); if(ws.length){ if(era||NAV.route.idx!==R_.idx) routeGo(NAV.route.idx,true); else saveNav(); toast('PUNTO TOLTO DALLA ROTTA'); } }
    else if(a==='sposta'){ PH.ditoMove=W_[sel]; toastShow('TIENI PREMUTO SUL NUOVO POSTO'); }
  };
  ['pointerdown','pointerup'].forEach(n=>c.addEventListener(n,e=>e.stopPropagation()));
  el('unit').appendChild(c); return true;
};
{ const ft=PH.fldTap; if(ft) PH.fldTap=function(cv,ev){ if(el('hzDito')){ chiudi(); return true; } return ft.apply(this,arguments); }; }

// ================= documenti del campo =================
const NK='ia517p_campo_note';
let dbP=null;
function db(){ if(dbP) return dbP; dbP=new Promise(res=>{ try{ const r=indexedDB.open('horizon-campodoc',1); r.onupgradeneeded=()=>r.result.createObjectStore('img'); r.onsuccess=()=>res(r.result); r.onerror=()=>res(null); }catch(e){ res(null); } }); return dbP; }
async function imgGet(id){ const d=await db(); if(!d) return []; return new Promise(res=>{ try{ const q=d.transaction('img').objectStore('img').get(id); q.onsuccess=()=>res(q.result||[]); q.onerror=()=>res([]); }catch(e){ res([]); } }); }
async function imgPut(id,l){ const d=await db(); if(!d) return false; return new Promise(res=>{ try{ const t=d.transaction('img','readwrite'); if(l.length) t.objectStore('img').put(l,id); else t.objectStore('img').delete(id); t.oncomplete=()=>res(true); t.onerror=()=>res(false); t.onabort=()=>res(false); }catch(e){ res(false); } }); }
function riduci(file){ return new Promise(res=>{ const u=URL.createObjectURL(file), im=new Image(); im.onload=()=>{ const M=1800, f=Math.min(1,M/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.round(im.width*f); c.height=Math.round(im.height*f);
    c.getContext('2d').drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg',0.82)); }; im.onerror=()=>{ URL.revokeObjectURL(u); res(null); }; im.src=u; }); }
PH.campoDoc=async function(f){
  const old=el('hzDoc'); if(old) old.remove();
  const note=lsGet(NK,{}), v=document.createElement('div'); v.id='hzDoc'; v.className='hz-doc'; v.setAttribute('role','dialog');
  v.innerHTML=`<h3>${esc(f.name||f.short)}</h3><p class="ph-sub">I tuoi appunti e le tue immagini per questo campo. Restano solo su questo telefono. Sono appunti tuoi: frequenze, piste e procedure vanno sempre verificate sulle fonti ufficiali.</p>
    <textarea id="hzDocT" placeholder="Appunti: frequenza, contatti, ostacoli, dove parcheggiare…" aria-label="Appunti del campo"></textarea>
    <div class="hz-doc-g" id="hzDocG"></div>
    <div class="hz-doc-r"><label class="ph-btn pri" style="display:inline-flex;align-items:center">Aggiungi immagine<input type="file" accept="image/*" multiple id="hzDocF" style="display:none"></label><button type="button" class="ph-btn" id="hzDocX">Chiudi</button></div><p class="ph-sub" id="hzDocM"></p>`;
  ['pointerdown','pointerup','click'].forEach(n=>v.addEventListener(n,e=>e.stopPropagation()));
  document.body.appendChild(v);
  const ta=v.querySelector('#hzDocT'); ta.value=note[f.id]||''; ta.oninput=()=>{ const n=lsGet(NK,{}); if(ta.value.trim()) n[f.id]=ta.value; else delete n[f.id]; lsSet(NK,n); };
  let lista=await imgGet(f.id); const msg=t=>{ v.querySelector('#hzDocM').textContent=t||''; };
  const disegna=()=>{ const g=v.querySelector('#hzDocG'); g.innerHTML=lista.map((m,i)=>`<figure><img src="${m.d}" alt="Immagine ${i+1}" data-i="${i}"><figcaption><span>${new Date(m.t).toLocaleDateString('it-IT')}</span><button type="button" class="ph-btn" data-del="${i}" style="min-width:0;min-height:32px;padding:4px 8px;font-size:13px">Elimina</button></figcaption></figure>`).join(''); };
  disegna(); let arm=-1, armT=0;
  v.querySelector('#hzDocG').onclick=async e=>{ const d=e.target.closest('[data-del]');
    if(d){ const i=+d.dataset.del; if(arm===i && Date.now()-armT<6000){ lista.splice(i,1); await imgPut(f.id,lista); arm=-1; disegna(); msg('Immagine eliminata.'); } else { arm=i; armT=Date.now(); d.textContent='Tocca ancora'; } return; }
    const im=e.target.closest('img'); if(!im) return; const w=document.createElement('div'); w.className='hz-doc-v';
    w.innerHTML=`<img src="${lista[+im.dataset.i].d}" alt=""><button type="button" class="ph-btn" data-a="x">Chiudi</button><button type="button" class="ph-btn" data-a="z">Ingrandisci</button>`;
    w.onclick=ev=>{ ev.stopPropagation(); const b=ev.target.closest('[data-a]'); if(!b) return; if(b.dataset.a==='x') w.remove(); else { w.classList.toggle('big'); b.textContent=w.classList.contains('big')?'Riduci':'Ingrandisci'; } };
    ['pointerdown','pointerup'].forEach(n=>w.addEventListener(n,ev=>ev.stopPropagation())); document.body.appendChild(w); };
  v.querySelector('#hzDocF').onchange=async e=>{ const fs=[...e.target.files]; e.target.value=''; let ok=0;
    for(const x of fs){ if(lista.length>=12){ msg('Al massimo 12 immagini per campo.'); break; } const d=await riduci(x); if(d){ lista.push({d,t:Date.now()}); ok++; } }
    if(ok){ if(await imgPut(f.id,lista)) msg(ok===1?'Immagine aggiunta.':ok+' immagini aggiunte.'); else { lista=await imgGet(f.id); msg('Non sono riuscito a salvare: spazio sul telefono esaurito?'); } disegna(); }
    else if(fs.length && lista.length<12) msg('Non riesco a leggere questo file: serve un\'immagine (per una carta in PDF, fanne una foto o una schermata).'); };
  v.querySelector('#hzDocX').onclick=()=>v.remove();
};
PH.campoDocHa=async function(f){ return !!(lsGet(NK,{})[f.id]) || (await imgGet(f.id)).length>0; };
{ const fc=PH.fldCard; if(fc) PH.fldCard=function(f){ const r=fc.apply(this,arguments);
    try{ const c=el('phFld'); if(c && PH.fnOn&&PH.fnOn('campodoc') && PH.ui!=='simple'){ const d=document.createElement('div'); d.className='ph-fr';
      d.innerHTML='<button type="button" class="ph-btn" id="hzDocB">Note e documenti</button>'; c.appendChild(d);
      d.firstChild.onclick=e=>{ e.stopPropagation(); PH.fldClose(); PH.campoDoc(f); };
      PH.campoDocHa(f).then(h=>{ if(h&&d.firstChild) d.firstChild.textContent='Note e documenti ●'; }); } }catch(e){}
    return r; }; }
})();
