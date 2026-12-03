// HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
// Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
// Fotogrammi dei video verticali: l'app vera in volo dimostrativo dentro wrap.html, con orologio finto (24 al secondo).
// Serve www/ su http://localhost:8765 e v/dur.json (durate delle frasi, da Kokoro). Uso: node gira.js [numero del video]
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const S = __dirname, FPS = 24, clips = JSON.parse(fs.readFileSync(S + '/clips.json')), dur = JSON.parse(fs.readFileSync(S + '/v/dur.json'));
const solo = process.argv[2];
const pulisci = `(() => { for (const id of ['phTerms', 'phPre', 'phNag', 'hzRis', 'phAsp']) { const d = document.getElementById(id); if (d) d.style.display = 'none'; }
  document.querySelectorAll('.ph-sheet').forEach(d => { if (!/^(phPiano|phInfo|phImp|phSim|phProf|phFuel|phTrf)$/.test(d.id)) d.remove(); });
  const w = document.getElementById('phWait'); if (w) w.hidden = true; return 'ok'; })()`;
const viste = {
  pfd: `PH.setUi('full'); PH.show('volo'); if (PAGE !== 'pfd') togglePage();`,
  map: `PH.setUi('full'); PH.show('volo'); if (PAGE === 'pfd') togglePage();`,
  semp: `PH.show('volo'); if (PAGE !== 'pfd') togglePage(); PH.setUi('simple');`,
  piano: `PH.setUi('full'); { const b = [...document.querySelectorAll('.ph-nav button')].find(x => x.dataset.v === 'piano'); if (b) b.click(); else PH.show('piano'); }`,
  brief: `{ const b = [...document.querySelectorAll('#phPiano button, #phPiano a, #phPiano [role=tab]')].find(x => /^\\s*Briefing\\s*$/.test(x.textContent)); if (b) b.click(); }`,
};
(async () => {
  const b = await chromium.launch();
  for (const [nome, righe] of Object.entries(clips)) {
    if (solo && !nome.startsWith(solo)) continue;
    const ctx = await b.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2, locale: 'it-IT' });
    const p = await ctx.newPage(); const err = []; p.on('pageerror', e => err.push(String(e.message)));
    await p.route('**/__video.html', r => r.fulfill({ contentType: 'text/html', body: fs.readFileSync(S + '/wrap.html') }));
    await p.route('**/__icona.png', r => r.fulfill({ contentType: 'image/png', body: fs.readFileSync(S + '/icona.png') }));
    await p.clock.install({ time: new Date('2026-06-06T10:30:00') });
    await p.goto('http://localhost:8765/__video.html', { waitUntil: 'load' });
    const f = p.frames().find(x => /index\.html/.test(x.url()));
    await p.clock.runFor(2500);
    await f.evaluate(() => { const c = document.getElementById('phTermsOk'); if (c) { c.checked = true; c.dispatchEvent(new Event('change')); const g = document.getElementById('phTermsGo'); if (g) { g.disabled = false; g.click(); } } });
    await p.clock.runFor(800);
    await f.evaluate(() => { try { window.IA517_RULES.set('vfr'); } catch (e) {} PH.setDemo(true); try { directTo(FIELDS.find(x => x.short === 'LILE') || FIELDS[0]); } catch (e) {} });
    await p.clock.runFor(7000); await f.evaluate(pulisci);
    const dir = path.join(S, 'fr', nome); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    let t = 0.5, n = 0, vista = null; const tempi = [];
    const scatta = async fino => { while (n / FPS < fino) { await p.clock.runFor(1000 / FPS); await p.screenshot({ path: path.join(dir, String(n).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 93 }); n++; } };
    for (const r of righe) {
      if (r.vista === 'fine') { await scatta(t); await p.evaluate(() => { document.getElementById('fine').style.display = 'flex'; }); }
      else {
        if (r.vista !== vista) { await scatta(t - 0.15); if (r.vista === 'brief' && vista !== 'piano') { await f.evaluate(viste.piano); await p.clock.runFor(1500); }
          if (r.vista === 'brief') { const g = p.frames().find(x => /app\.html/.test(x.url())); console.log('brief', g ? await g.evaluate(() => { const b = [...document.querySelectorAll('button, a, [role=tab], nav *')].filter(x => /^\s*Briefing\s*$/.test(x.textContent)).pop(); if (b) { b.click(); return 'ok'; } return 'no'; }) : 'no frame'); }
          else await f.evaluate(viste[r.vista]); await p.clock.runFor(r.vista === 'pfd' || r.vista === 'semp' ? 1500 : 3500); await f.evaluate(pulisci); vista = r.vista; }
        else await scatta(t - 0.15);
        await p.evaluate(x => { document.getElementById('cap').textContent = x; }, r.testo);
      }
      tempi.push({ id: r.id, t }); t += dur[r.id] + (r.vista === 'fine' ? 1.2 : 0.55);
    }
    await scatta(t);
    fs.writeFileSync(path.join(S, 'fr', nome + '.json'), JSON.stringify({ tempi, durata: n / FPS }));
    console.log(nome, n, 'fotogrammi', (n / FPS).toFixed(1), 's', 'errori:', err.slice(0, 2));
    await ctx.close();
  }
  await b.close();
})();
