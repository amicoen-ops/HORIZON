// HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
// Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
//
// Schermate vere dell'app per le grafiche dei social (docs/social/src/sch-*.png). Serve www/ su http://localhost:8765:
//   cd www && python3 -m http.server 8765 &  node ../docs/social/src/schermate.js
// Volo dimostrativo (PH.setDemo), tipo di volo VFR per non avere l'avviso del limite VDS nella schermata.
const { chromium } = require('playwright');
const path = require('path');
const OUT = __dirname;
const pulisci = `(() => {
  for (const id of ['phTerms', 'phPre', 'phNag', 'hzRis', 'hzFil']) { const d = document.getElementById(id); if (d) d.remove(); }
  document.querySelectorAll('.ph-sheet').forEach(d => { if (!/^(phPiano|phInfo|phImp|phSim|phProf|phFuel|phTrf)$/.test(d.id)) d.remove(); });
  const w = document.getElementById('phWait'); if (w) w.hidden = true; return 'ok'; })()`;
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 412, height: 900 }, deviceScaleFactor: 3, locale: 'it-IT' });
  const page = await ctx.newPage();
  const errori = []; page.on('pageerror', e => errori.push(String(e.message || e)));
  await page.goto('http://localhost:8765/index.html', { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { const c = document.getElementById('phTermsOk'); if (c) { c.checked = true; c.dispatchEvent(new Event('change')); const g = document.getElementById('phTermsGo'); if (g) { g.disabled = false; g.click(); } } });
  await page.waitForTimeout(800); await page.evaluate(pulisci);
  await page.evaluate(() => { try { window.IA517_RULES.set('vfr'); } catch (e) {} });
  await page.evaluate(() => { PH.setDemo(true); try { directTo(FIELDS.find(f => f.short === 'LILE') || FIELDS[0]); } catch (e) {} });
  await page.waitForTimeout(7000);
  const scatta = async (nome, attesa) => { await page.waitForTimeout(attesa || 1200); await page.evaluate(pulisci); await page.screenshot({ path: path.join(OUT, nome + '.png') }); console.log('schermata', nome); };
  await page.evaluate(() => { PH.show('volo'); if (PAGE !== 'pfd') togglePage(); });
  await scatta('sch-pfd', 1500);
  await page.evaluate(() => { const b = [...document.querySelectorAll('.ph-nav button')].find(x => x.dataset.v === 'piano'); if (b) b.click(); else PH.show('piano'); });
  await scatta('sch-piano', 3500);
  await page.evaluate(() => { PH.show('volo'); PH.setUi('simple'); });
  await scatta('sch-semplice', 1500);
  await page.evaluate(() => { PH.setUi('full'); });
  console.log('errori:', errori.length ? errori.slice(0, 3).join(' | ') : 'nessuno');
  await browser.close();
})();
