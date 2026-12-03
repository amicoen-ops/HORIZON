// HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
// Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
// Disegna le grafiche dei post: docs/social/post-N-quadrato.png (1080×1080) e post-N-verticale.png (1080×1920).
const { chromium } = require('playwright'); const path = require('path');
(async () => { const b = await chromium.launch();
  for (const [f, h, nome] of [['q', 1080, 'quadrato'], ['v', 1920, 'verticale']]) {
    const p = await b.newPage({ viewport: { width: 1080, height: h }, deviceScaleFactor: 1 });
    for (let n = 1; n <= 6; n++) { await p.goto('file://' + path.join(__dirname, 'post.html') + `?n=${n}&f=${f}`); await p.waitForTimeout(250);
      await p.screenshot({ path: path.join(__dirname, '..', `post-${n}-${nome}.png`) }); }
    await p.close(); }
  await b.close(); console.log('fatto'); })();
