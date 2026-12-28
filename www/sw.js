// Service worker: l'app funziona anche senza internet.
// Pagine: dalla cache e aggiornate in sottofondo. Terreno e mappa: dalla cache appena scaricati.
const V='ia517-app-1.0.0';
const CORE=['./','index.html','app.html','version.js','regole.js','carburante.js','prestazioni.js','licenza.js','guida.js','squadriglia.js','frequenze.js','radio.js','stimati.js','funzioni.js','diario.js','aggiunte.js', 'dito.js','strumenti.js','calcoli.js','impostazioni.js','emergenza.js','prati-dati.js','atterraggi.js','anticipo.js','livelli.js','note.js','schermo.js','tailorfly.js','carta.js','carta-web.js','sqlite3.js','sqlite3.wasm','vento.js','schede.js','voce.js','orologio.js','ogn.js','riservato.js','spazi3d.js','three.min.js','LICENZE.txt','manifest.webmanifest','icon-192.png','icon-512.png'];
// nell'app installata (APK) le pagine sono già sul telefono: si mettono in cache solo terreno, mappe e meteo
const NATIVE=self.location.hostname==='localhost' && self.location.port==='';
self.addEventListener('install',e=>{ e.waitUntil((NATIVE?Promise.resolve():caches.open(V).then(c=>c.addAll(CORE))).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ia517-app-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
async function trim(name,max){ const c=await caches.open(name), ks=await c.keys(); for(let i=0;i<ks.length-max;i++) await c.delete(ks[i]); }
async function cacheFirst(req,name,max){
  const c=await caches.open(name), hit=await c.match(req); if(hit) return hit;
  const r=await fetch(req); if(r.ok||r.type==='opaque'){ c.put(req,r.clone()); if(max) trim(name,max); } return r;
}
// tessere della mappa: chieste con CORS, così la risposta non è «opaca» (una risposta opaca conta circa 7 MB nello spazio del
// browser, anche se la tessera pesa 20 KB: con migliaia di tessere lo spazio risultava finito). Se il server non lo permette
// si fa come prima.
async function tileFirst(req,name,max){
  const c=await caches.open(name), hit=await c.match(req.url); if(hit) return hit;
  try{ const r=await fetch(req.url,{mode:'cors',credentials:'omit'}); if(r.ok){ c.put(req.url,r.clone()); if(max) trim(name,max); } return r; }
  catch(e){ return cacheFirst(req,name,max); }
}
async function networkFirst(req,name){
  const c=await caches.open(name);
  try{ const r=await fetch(req); if(r.ok) c.put(req,r.clone()); return r; }
  catch(e){ const hit=await c.match(req); if(hit) return hit; throw e; }
}
async function staleWhileRevalidate(req){
  const c=await caches.open(V), hit=await c.match(req,{ignoreSearch:true});
  // «no-cache»: si chiede sempre al sito se il file è cambiato (risposta breve se è uguale). Senza, il browser ridava la sua
  // copia per 10 minuti e la versione nuova non arrivava mai al primo colpo.
  const net=fetch(req,{cache:'no-cache'}).then(r=>{ if(r.ok) c.put(req,r.clone()); return r; }).catch(()=>null);
  return hit||(await net)||new Response('offline',{status:503});
}
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const u=new URL(req.url);
  if(u.searchParams.has('chk')) return;                     // controllo della versione: sempre dalla rete
  if(u.hostname==='s3.amazonaws.com' && u.pathname.includes('/elevation-tiles-prod/')) e.respondWith(cacheFirst(req,'ia517-dem',4000));
  else if(/tile\.opentopomap\.org$|tile\.openstreetmap\.org$/.test(u.hostname)) e.respondWith(tileFirst(req,'ia517-map',3000));
  else if(u.hostname==='api.open-meteo.com') e.respondWith(networkFirst(req,'ia517-wx'));
  else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(cacheFirst(req,'ia517-fonts',40));
  else if(u.origin===location.origin && !NATIVE) e.respondWith(staleWhileRevalidate(req));
});
