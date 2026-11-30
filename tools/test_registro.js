// HORIZON · prova del registro a schermo spento (PH.bgStep di www/index.html, il codice vero).
// Rigioca voli finti come li scrive RegistroVoloService (un punto ogni 2 s) e controlla decollo, atterraggio e buchi.
// Uso: node tools/test_registro.js   (esce con 0 se tutto va)
'use strict';
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '..', 'www', 'index.html'), 'utf8');
const pezzo = (inizio, fine) => { const a = html.indexOf(inizio); if (a < 0) throw new Error('non trovato: ' + inizio); const b = html.indexOf(fine, a); return html.slice(a, b); };
// distanza semplice (la vera usa enu con origine fissa: qui basta una formula piana)
const distBrg = (a, b) => { const k = 111320, dx = (b.lon - a.lon) * k * Math.cos(a.lat * Math.PI / 180), dy = (b.lat - a.lat) * 110540; return { d: Math.hypot(dx, dy) }; };
const PH = {};
new Function('PH', 'distBrg', pezzo('PH.bgStep=function', 'PH.bgMerge=') )(PH, distBrg);

let errori = 0;
const ok = (c, msg) => { console.log((c ? 'ok   ' : 'NO   ') + msg); if (!c) errori++; };
const near = () => 'LILC';
// costruisce i punti: tratti [secondi, km/h]; precisione 5 m; si sposta verso est alla velocità data
function volo(tratti, t0 = 1_700_000_000_000, prec = 5) {
  const pts = []; let t = t0, lon = 7.9, lat = 45.3;
  for (const [sec, kmh] of tratti) for (let s = 0; s < sec; s += 2) {
    lon += (kmh / 3.6 * 2) / (111320 * Math.cos(lat * Math.PI / 180));
    pts.push([t, lat, lon, 250, kmh / 3.6, prec]); t += 2000;
  }
  return pts;
}
function gioca(pts, st = { flight: null, fs: 0, sl: 0 }) {
  const ev = [], voli = [];
  for (const p of pts) {
    const e = PH.bgStep(st, p, 820, near);
    for (const x of e) ev.push(x);
    if (e.includes('buco')) { voli.push({ ...st.flight, parziale: true }); st.flight = null; st.sl = 0; PH.bgStep(st, p, 820, near); }
    if (e.includes('atterrato')) { voli.push(st.flight); st.flight = null; }
  }
  return { ev, voli, st };
}

// 1. schermo spento prima del decollo: rullaggio, decollo, 20 minuti di volo, atterraggio e sosta
{ const r = gioca(volo([[120, 10], [20, 70], [1200, 110], [30, 40], [90, 5]]));
  ok(r.ev.filter(x => x === 'decollo').length === 1, 'un solo decollo');
  ok(r.ev.filter(x => x === 'atterrato').length === 1, 'un solo atterraggio');
  ok(r.voli.length === 1 && r.voli[0].pts.length > 600, 'volo intero nel diario (' + (r.voli[0] && r.voli[0].pts.length) + ' punti)');
  ok(r.voli[0] && r.voli[0].from === 'LILC' && !r.voli[0].parziale, 'campo di partenza e volo completo');
  ok(r.voli[0] && r.voli[0].dist > 30000 && r.voli[0].dist < 45000, 'distanza plausibile (' + Math.round((r.voli[0] || {}).dist / 1000) + ' km)');
  ok(!r.st.flight, 'dopo l\'atterraggio nessun volo aperto');
}
// 2. volo già in corso nell'app (iniziato a schermo acceso) e continuato a schermo spento
{ const t0 = 1_700_000_000_000, st = { flight: { start: t0 - 60000, from: 'LILC', pts: [[45.3, 7.9, 820, t0 - 2000, 110]], maxFt: 820, dist: 0 }, fs: 0, sl: 0 };
  const r = gioca(volo([[600, 110], [60, 5]], t0), st);
  ok(r.ev.indexOf('decollo') < 0, 'nessun decollo nuovo: il volo continua');
  ok(r.voli.length === 1 && r.voli[0].start === t0 - 60000 && r.voli[0].pts.length > 300, 'stesso volo allungato fino all\'atterraggio');
}
// 3. buco: GPS perso per 10 minuti in volo, poi a terra fermi → volo «interrotto»
{ const a = volo([[20, 70], [300, 110]]), b = volo([[60, 3]], a[a.length - 1][0] + 600000);
  const r = gioca(a.concat(b));
  ok(r.ev.includes('buco') && r.voli[0] && r.voli[0].parziale, 'buco lungo da fermo → volo interrotto');
}
// 4. a terra (giro in macchina sotto i 55 km/h, sosta): nessun volo
{ const r = gioca(volo([[600, 45], [300, 0]]));
  ok(r.ev.length === 0 && !r.st.flight, 'a terra sotto 55 km/h: niente volo');
}
// 5. punti imprecisi (precisione 200 m): si saltano
{ const r = gioca(volo([[20, 70], [300, 110]], 1_700_000_000_000, 200));
  ok(!r.st.flight && r.ev.length === 0, 'punti imprecisi ignorati');
}
// 6. controprova: 4 s veloci non bastano per il decollo (servono 5 s)
{ const r = gioca(volo([[4, 80], [60, 10]]));
  ok(r.ev.length === 0, 'meno di 5 s sopra 55 km/h: niente decollo');
}
console.log(errori ? `\n${errori} prove fallite` : '\ntutte le prove passate');
process.exit(errori ? 1 : 0);
