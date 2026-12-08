// HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
// Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
//
// DIARIO COMPLETO (funzione a scelta «diario», Impostazioni › Funzioni a scelta). Aggiunge al diario di volo:
// · gli atterraggi di ogni volo (di partenza 1; si correggono a mano, per esempio dopo i touch-and-go: l'app non li conta da sola);
// · il riepilogo per velivolo di un periodo a scelta: voli, ore, chilometri, atterraggi, con il totale;
// · l'esportazione in PDF (A4 orizzontale, con i totali), oltre al CSV che c'è già.
// Spenta, il diario resta quello semplice di sempre. Il PDF è scritto qui, senza librerie: solo testo e righe.
(function(){
'use strict';
const esc=x=>String(x??'').replace(/[<&>"]/g,c=>({'<':'&lt;','&':'&amp;','>':'&gt;','"':'&quot;'}[c]));
if(PH.fnLista) PH.fnLista.push(['diario','Diario completo','Atterraggi per volo, riepilogo per velivolo e periodo (voli, ore, km, atterraggi) ed esportazione in PDF.']);
const KP='ia517p_diario_per';
const PER=[['tutto','Tutto'],['anno','Quest\'anno'],['12m','Ultimi 12 mesi'],['90g','Ultimi 90 giorni']];
const dal=p=>{ const n=new Date(); if(p==='anno') return new Date(n.getFullYear(),0,1).getTime(); if(p==='12m') return n.getTime()-365*86400000; if(p==='90g') return n.getTime()-90*86400000; return 0; };
const ldg=f=>Number.isFinite(+f.ldg)&&f.ldg!==''?Math.max(0,Math.round(+f.ldg)):1;
const hm=min=>Math.floor(min/60)+':'+String(Math.round(min%60)).padStart(2,'0');
PH.diarioRiepilogo=function(book,per){ const t0=dal(per), R=new Map();
  for(const f of book){ if(f.start<t0) continue; const k=f.ac||'(senza marche)'; const r=R.get(k)||{ac:k,voli:0,min:0,km:0,ldg:0}; r.voli++; r.min+=(f.end-f.start)/60000; r.km+=(f.dist||0)/1000; r.ldg+=ldg(f); R.set(k,r); }
  const righe=[...R.values()].sort((a,b)=>b.min-a.min), tot=righe.reduce((s,r)=>({ac:'Totale',voli:s.voli+r.voli,min:s.min+r.min,km:s.km+r.km,ldg:s.ldg+r.ldg}),{ac:'Totale',voli:0,min:0,km:0,ldg:0});
  return {righe,tot}; };

// ---- PDF minimo (solo testo Helvetica e righe), tutto in caratteri ASCII: le accentate vanno in ottale ----
const pdfTxt=s=>String(s??'').replace(/[\u2019\u2018]/g,"'").replace(/[\u00ab\u00bb\u201c\u201d]/g,'"').replace(/\u2192/g,'>').replace(/[\u2013\u2014\u00b7]/g,'-')
  .replace(/[\\()]/g,c=>'\\'+c).replace(/[^\x20-\x7e]/g,c=>{ const n=c.charCodeAt(0); return n<256?'\\'+n.toString(8).padStart(3,'0'):'?'; });
PH.diarioPdf=function(book,titolo){
  const W=842,H=595,M=36, COL=[['Data',62],['Velivolo',70],['Da',118],['A',118],['Decollo',48],['Atterr.',48],['Durata',46],['km',40],['Quota max',58],['Atterraggi',56]];
  const perPag=26, voli=book.slice().sort((a,b)=>a.start-b.start), pagine=[]; let riporto={min:0,km:0,ldg:0};
  const riga=(y,celle,bold)=>{ let x=M, o=''; celle.forEach((c,i)=>{ o+=`BT /${bold?'F2':'F1'} 9 Tf ${x+2} ${y} Td (${pdfTxt(String(c).slice(0,Math.floor(COL[i][1]/4.6)))}) Tj ET\n`; x+=COL[i][1]; }); return o; };
  const larg=COL.reduce((s,c)=>s+c[1],0);
  for(let p=0;p<Math.max(1,Math.ceil(voli.length/perPag));p++){
    const L=voli.slice(p*perPag,(p+1)*perPag); let y=H-M-14, o=`BT /F2 13 Tf ${M} ${H-M} Td (${pdfTxt(titolo)}) Tj ET\nBT /F1 8 Tf ${W-M-150} ${H-M} Td (${pdfTxt('pagina '+(p+1)+' di '+Math.max(1,Math.ceil(voli.length/perPag)))}) Tj ET\n`;
    y-=12; o+=riga(y,COL.map(c=>c[0]),true); o+=`0.5 w ${M} ${y-4} m ${M+larg} ${y-4} l S\n`;
    if(p>0){ y-=15; o+=riga(y,['Riporto','','','','','',hm(riporto.min),riporto.km.toFixed(0),'',riporto.ldg],true); }
    for(const f of L){ const a=new Date(f.start), b=new Date(f.end), min=(f.end-f.start)/60000; y-=15;
      o+=riga(y,[a.toLocaleDateString('it-IT'),f.ac||'',f.from||'?',f.to||'?',a.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}),b.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}),hm(min),((f.dist||0)/1000).toFixed(0),(f.maxFt??'')+' ft',ldg(f)]);
      riporto.min+=min; riporto.km+=(f.dist||0)/1000; riporto.ldg+=ldg(f); }
    y-=6; o+=`0.5 w ${M} ${y} m ${M+larg} ${y} l S\n`; y-=13;
    o+=riga(y,[(p+1)*perPag>=voli.length?'Totale':'Da riportare','','','','','',hm(riporto.min),riporto.km.toFixed(0),'',riporto.ldg],true);
    o+=`BT /F1 7 Tf ${M} ${M-12} Td (${pdfTxt('HORIZON - strumento sperimentale, non certificato. Diario generato dall\'app: non sostituisce il libretto di volo ufficiale.')}) Tj ET\n`;
    pagine.push(o); }
  const obj=[]; const add=s=>{ obj.push(s); return obj.length; };
  add('<< /Type /Catalog /Pages 2 0 R >>'); add('');                                    // 2: pagine, riempito sotto
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const kids=[]; for(const c of pagine){ const cs=add(`<< /Length ${c.length} >>\nstream\n${c}endstream`);
    kids.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${cs} 0 R >>`)); }
  obj[1]=`<< /Type /Pages /Kids [${kids.map(k=>k+' 0 R').join(' ')}] /Count ${kids.length} >>`;
  let out='%PDF-1.4\n'; const off=[]; obj.forEach((s,i)=>{ off.push(out.length); out+=`${i+1} 0 obj\n${s}\nendobj\n`; });
  const xr=out.length; out+=`xref\n0 ${obj.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${obj.length+1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`;
  return out; };

{ const s=document.createElement('style'); s.textContent=`
  .hz-dr{width:100%;border-collapse:collapse;font-size:14px} .hz-dr th,.hz-dr td{padding:6px 4px;border-bottom:1px solid #1f2830;text-align:right}
  .hz-dr th:first-child,.hz-dr td:first-child{text-align:left} .hz-dr th{color:#9aa4b0;font-weight:600;font-size:12px} .hz-dr tr.tot td{font-weight:800;border-bottom:0}
  .hz-ldg{display:inline-flex;align-items:center;gap:4px;font-size:12px;color:#9aa4b0}
  .hz-ldg input{width:3.2em;min-height:38px;border-radius:8px;border:1px solid #3a4250;background:#1c242c;color:#eef3f8;text-align:center;font:600 14px system-ui,sans-serif}`;
  document.head.appendChild(s); }

const orig=PH.renderLog;
PH.renderLog=function(){ orig.apply(this,arguments);
  try{ if(!(PH.fnOn&&PH.fnOn('diario'))) return; const box=document.getElementById('phLog'); if(!box) return; const book=lsGet('ia517p_logbook',[]); if(!book.length) return;
    // atterraggi accanto a ogni volo dell'elenco
    box.querySelectorAll('.ph-trkSel').forEach(c=>{ const i=+c.dataset.i, f=book[i], r=c.closest('.ph-row'); if(!f||!r) return;
      const l=document.createElement('label'); l.className='hz-ldg'; l.innerHTML=`atterr.<input type="number" inputmode="numeric" min="0" max="99" value="${ldg(f)}" aria-label="Atterraggi di questo volo">`;
      l.querySelector('input').onchange=e=>{ const v=Math.max(0,Math.min(99,Math.round(+e.target.value||0))); const b=lsGet('ia517p_logbook',[]); const x=b.find(q=>q.start===f.start); if(x){ x.ldg=v; lsSet('ia517p_logbook',b); } PH.renderLog(); };
      r.insertBefore(l,r.querySelector('button')||null); });
    // riepilogo
    const per=lsGet(KP,'anno'), R=PH.diarioRiepilogo(book,per), d=document.createElement('div');
    const tr=(r,c)=>`<tr class="${c||''}"><td>${esc(r.ac)}</td><td>${r.voli}</td><td>${hm(r.min)}</td><td>${r.km.toFixed(0)}</td><td>${r.ldg}</td></tr>`;
    d.innerHTML=`<h3 style="margin-top:14px">Riepilogo</h3><div class="ph-seg" id="hzDrPer">${PER.map(([k,l])=>`<button type="button" data-p="${k}" aria-pressed="${per===k}">${esc(l)}</button>`).join('')}</div>`+
      (R.righe.length?`<table class="hz-dr"><tr><th>Velivolo</th><th>Voli</th><th>Ore</th><th>km</th><th>Atterraggi</th></tr>${R.righe.map(r=>tr(r)).join('')}${tr(R.tot,'tot')}</table>`:'<p class="ph-sub">Nessun volo in questo periodo.</p>')+
      `<p class="ph-sub">Gli atterraggi partono da 1 per volo: correggili a mano accanto a ogni volo (touch-and-go compresi).</p><div class="ph-btns"><button class="ph-btn" type="button" id="hzDrPdf">Esporta diario (PDF)</button></div>`;
    box.appendChild(d);
    d.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{ lsSet(KP,b.dataset.p); PH.renderLog(); });
    d.querySelector('#hzDrPdf').onclick=()=>{ const t0=dal(per), L=book.filter(f=>f.start>=t0); if(!L.length){ toastShow('NESSUN VOLO NEL PERIODO'); return; }
      PH.download('HORIZON_diario.pdf',PH.diarioPdf(L,'HORIZON - Diario di volo - '+(PER.find(x=>x[0]===per)||['',''])[1]+' - '+new Date().toLocaleDateString('it-IT')),'application/pdf'); PH.act&&PH.act('diario pdf'); };
  }catch(e){ console.error('diario',e); } };
})();
