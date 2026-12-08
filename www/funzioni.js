// HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
// Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
//
// FUNZIONI A SCELTA. Ogni pilota si costruisce la versione che gli serve: le funzioni facoltative si accendono e si
// spengono una per una in Impostazioni › «Funzioni a scelta» (o tutte insieme: Essenziale / Tutte). Spente di serie,
// così chi vuole l'app semplice non trova niente di nuovo sullo schermo. Niente di quello che sta qui tocca gli avvisi.
// · PH.fnOn(chiave) dice se una funzione è accesa; chi aggiunge una funzione facoltativa la registra in LISTA.
// · Cronometri: due, sopra lo strumento; un tocco avvia e ferma, tenuto premuto azzera. Continuano a pagina chiusa.
// · Traccia magnetica: la casella TRK mostra la traccia magnetica (vera − declinazione di Impostazioni › Bussola).
// · «Dati sul telefono» (sempre visibile in Impostazioni): versione, carta VFR, spazi aerei, con la data e un segno
//   giallo se sono più vecchi di 40 giorni.
(function(){
'use strict';
const esc=x=>String(x??'').replace(/[<&>"]/g,c=>({'<':'&lt;','&':'&amp;','>':'&gt;','"':'&quot;'}[c]));
const KEY='ia517p_fn';
// chiave, nome, spiegazione
const LISTA=[
  ['crono','Cronometri','Due cronometri sopra lo strumento: un tocco avvia e ferma, tenuto premuto azzera. Utili per serbatoi e tratte.'],
  ['trkmag','Traccia magnetica','La casella TRK mostra la traccia magnetica (M) invece della vera, con la declinazione di Impostazioni › Bussola.'],
];
PH.fn=Object.assign({},lsGet(KEY,{}));
PH.fnOn=k=>PH.fn[k]===true;
PH.fnSet=function(k,on){ PH.fn[k]=!!on; lsSet(KEY,PH.fn); PH.act&&PH.act('funzione '+k+(on?' accesa':' spenta')); try{ applica(); }catch(e){} };
PH.fnLista=LISTA;

{ const s=document.createElement('style'); s.textContent=`
  .hz-crono{position:absolute;left:3%;bottom:3%;z-index:6;display:flex;flex-direction:column;gap:6px}
  .hz-crono button{min-width:92px;min-height:40px;border-radius:10px;border:1px solid rgba(255,255,255,.28);background:rgba(7,8,10,.72);color:#f2f4f7;
    font:700 16px/1 "Oxanium",system-ui,sans-serif;font-variant-numeric:tabular-nums;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none}
  .hz-crono button.on{border-color:#33e1ff;color:#33e1ff}
  .hz-fn-r{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;border-bottom:1px solid #1f2830;padding:8px 0}
  .hz-fn-r:last-of-type{border-bottom:0} .hz-fn-r b{display:block;font-size:15px} .hz-fn-r small{color:#9aa4b0;font-size:13px}
  .hz-fn-r input{width:28px;height:28px}
  .hz-dati{display:grid;grid-template-columns:1fr auto;gap:4px 10px;align-items:center}
  .hz-dati b{font-size:15px} .hz-dati small{grid-column:1/-1;color:#9aa4b0;font-size:13px;border-bottom:1px solid #1f2830;padding-bottom:8px;margin-bottom:4px}
  .hz-dati i{font-style:normal;font:700 12px system-ui,sans-serif;border-radius:8px;padding:3px 8px}
  .hz-dati .ok{background:#1f5a32;color:#8dffb0} .hz-dati .vecchio{background:#4a4220;color:#ffe08a} .hz-dati .no{background:#5a1f25;color:#ffb3b8}`;
  document.head.appendChild(s); }

// ---- cronometri ----
const CK='ia517p_crono';
let CR=lsGet(CK,null); if(!Array.isArray(CR)||CR.length!==2) CR=[{t0:0,acc:0},{t0:0,acc:0}];   // t0: partito a (0 = fermo); acc: millisecondi già contati
const ms=c=>c.acc+(c.t0?Date.now()-c.t0:0);
const fmt=v=>{ const s=Math.floor(v/1000), h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return (h?h+':'+String(m).padStart(2,'0'):String(m).padStart(2,'0'))+':'+String(x).padStart(2,'0'); };
let box=null, tick=0;
function cronoDraw(){ if(!box) return; box.querySelectorAll('button').forEach((b,i)=>{ const t=(i+1)+' · '+fmt(ms(CR[i])); if(b.textContent!==t) b.textContent=t; b.classList.toggle('on',!!CR[i].t0); }); }
function cronoOn(on){
  if(!on){ if(box){ box.remove(); box=null; } clearInterval(tick); return; }
  if(box) return; const u=document.getElementById('unit'); if(!u) return;
  box=document.createElement('div'); box.className='hz-crono'; box.id='hzCrono';
  box.innerHTML='<button type="button" aria-label="Cronometro 1: tocca per avviare o fermare, tieni premuto per azzerare"></button><button type="button" aria-label="Cronometro 2: tocca per avviare o fermare, tieni premuto per azzerare"></button>';
  box.querySelectorAll('button').forEach((b,i)=>{ let lp=0, lungo=false;
    const giu=e=>{ e.stopPropagation(); lungo=false; clearTimeout(lp); lp=setTimeout(()=>{ lungo=true; CR[i]={t0:0,acc:0}; lsSet(CK,CR); cronoDraw(); toastShow('CRONOMETRO '+(i+1)+' AZZERATO'); },800); };
    const su=e=>{ e.stopPropagation(); clearTimeout(lp); if(lungo) return; const c=CR[i]; if(c.t0){ c.acc+=Date.now()-c.t0; c.t0=0; } else c.t0=Date.now(); lsSet(CK,CR); cronoDraw(); };
    b.addEventListener('pointerdown',giu); b.addEventListener('pointerup',su); b.addEventListener('pointercancel',e=>{ e.stopPropagation(); clearTimeout(lp); });
    b.addEventListener('click',e=>e.stopPropagation()); });
  u.appendChild(box); cronoDraw(); clearInterval(tick); tick=setInterval(cronoDraw,500);
}
function applica(){ cronoOn(PH.fnOn('crono')&&PH.ui!=='simple'); }

// ---- casella TRK magnetica ----
{ const prev=PH.info; PH.info=function(g){ const r=prev.apply(this,arguments);
    try{ if(PH.fnOn('trkmag')){ const e=document.getElementById('phTrk'); if(e){ const v=wrap360(((S.trk!=null)?S.trk:S.hdg)-(+PH.decl||0)), b=e.querySelector('b'), sm=e.querySelector('small'), t=String(Math.round(v)%360).padStart(3,'0')+'°M';
        if(b&&b.textContent!==t) b.textContent=t; const st=(S.trk!=null?'traccia':'prua')+' magnetica'; if(sm&&sm.textContent!==st) sm.textContent=st; } }
      // in circuito la distanza della casella DESTINAZIONE è quella lungo il circuito fino alla soglia: lo si dice
      if(NAV.dest&&NAV.app&&NAV.app.end){ const e=document.getElementById('phDest'), sm=e&&e.querySelector('small'); if(sm&&!/soglia/.test(sm.textContent)){ const t=sm.textContent+' · soglia '+NAV.app.end.id; sm.textContent=t; } }
    }catch(e){}
    return r; }; }

// ---- Impostazioni: «Funzioni a scelta» e «Dati sul telefono» ----
function fnHtml(){ return `<p class="ph-sub">Costruisci la tua versione: accendi solo quello che ti serve. Spente, queste funzioni non compaiono sullo schermo. Gli avvisi di sicurezza non dipendono da queste scelte.</p>
  <div class="ph-btns"><button class="ph-btn" type="button" data-fp="0">Essenziale (tutte spente)</button><button class="ph-btn" type="button" data-fp="1">Tutte accese</button></div>`+
  LISTA.map(([k,n,d])=>`<label class="hz-fn-r"><span><b>${esc(n)}</b><small>${esc(d)}</small></span><input type="checkbox" data-fn="${k}" ${PH.fnOn(k)?'checked':''}></label>`).join(''); }
function fnWire(sec){ const ridisegna=()=>{ const c=sec.querySelector('.hz-fnb'); c.innerHTML=fnHtml(); fnWire(sec); };
  sec.querySelectorAll('[data-fn]').forEach(i=>i.onchange=()=>PH.fnSet(i.dataset.fn,i.checked));
  sec.querySelectorAll('[data-fp]').forEach(b=>b.onclick=()=>{ const on=b.dataset.fp==='1'; LISTA.forEach(([k])=>{ PH.fn[k]=on; }); lsSet(KEY,PH.fn); applica(); ridisegna(); toastShow(on?'FUNZIONI: TUTTE ACCESE':'FUNZIONI: ESSENZIALE'); }); }
const GIORNI=40;
PH.datiStato=function(){
  const out=[], eta=t=>Math.floor((Date.now()-t)/86400000), data=t=>new Date(t).toLocaleDateString('it-IT');
  try{ const b=window.IA517_BUILD||{}; out.push(['App HORIZON','ok','installata',`versione ${esc(b.version||'?')}${b.date?' · '+esc(b.date):''}`]); }catch(e){}
  try{ const c=PH.cartaStato?PH.cartaStato():null; if(c) out.push(['Carta VFR',c.ok?'ok':(PH.carta?'vecchio':'no'),c.ok?'aggiornata':(PH.carta?'da aggiornare':'manca'),c.txt]); }catch(e){}
  try{ let r=null; try{ r=JSON.parse(localStorage.getItem('ia517_openair')||'null'); }catch(e){}
    if(!r||!r.text) out.push(['Spazi aerei','no','mancano','Non caricati: PIANO › Briefing › «Scarica gli spazi aerei». Senza, nessun avviso di zona.']);
    else if(!r.t) out.push(['Spazi aerei','vecchio','data non nota',`${esc(r.name||'file caricato a mano')}${r.count?' · '+r.count+' spazi':''}. Controlla tu che sia aggiornato.`]);
    else { const g=eta(r.t); out.push(['Spazi aerei',g>GIORNI?'vecchio':'ok',g>GIORNI?'da aggiornare':'aggiornati',`${esc(r.name||'')}${r.count?' · '+r.count+' spazi':''} · scaricati il ${data(r.t)} (${g} ${g===1?'giorno':'giorni'} fa)${g>GIORNI?'. Più di '+GIORNI+' giorni: riscaricali da PIANO › Briefing.':''}`]); } }catch(e){}
  return out; };
function datiHtml(){ return `<p class="ph-sub">Quello che il telefono ha in memoria per volare, con la data. Giallo: più vecchio di ${GIORNI} giorni o di un ciclo AIRAC.</p><div class="hz-dati">`+
  PH.datiStato().map(r=>`<b>${esc(r[0])}</b><i class="${r[1]}">${esc(r[2])}</i><small>${r[3]}</small>`).join('')+'</div>'; }
{ const orig=PH.renderImp; PH.renderImp=function(){ orig.apply(this,arguments);
    try{ const box=document.getElementById('phImpBody'); if(!box) return;
      const mk=(t,h)=>{ const s=document.createElement('section'); s.innerHTML=`<h3>${t}</h3><div class="${h[0]}">${h[1]}</div>`; box.appendChild(s); return s; };
      fnWire(mk('Funzioni a scelta',['hz-fnb',fnHtml()])); mk('Dati sul telefono',['hz-datib',datiHtml()]);
    }catch(e){ console.error('funzioni',e); } }; }
// l'interfaccia semplice non mostra i cronometri: si ricontrolla quando cambia
setInterval(()=>{ try{ applica(); }catch(e){} },2000);
setTimeout(()=>{ try{ applica(); }catch(e){} },0);
})();
