// HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
// Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
//
// Guida in linea, tour guidato e catalogo dei velivoli.
// Si apre da ALTRO › INFO › «Guida e tour»; il catalogo anche da Impostazioni › Velivoli › «Dal catalogo».
(function(){
'use strict';
const esc=x=>String(x??'').replace(/[<&>"]/g,c=>({'<':'&lt;','&':'&amp;','>':'&gt;','"':'&quot;'}[c]));

// ---------------- catalogo dei velivoli ----------------
// Dati INDICATIVI raccolti da schede pubbliche (costruttori, Wikipedia/Jane's, riviste, annunci): cambiano con la versione,
// il motore e il peso massimo. Toccando un modello si apre la scheda già compilata: va controllata col manuale di volo (POH)
// del proprio velivolo, poi si scrivono le marche e si salva. Velocità in km/h, pesi in kg, carburante in litri.
// Campi: m modello, mot motore, cat tipo di volo, vs0 vs1 vfe vno vne vc (crociera), roc (ft/min), gl (efficienza),
// fuel (L), burn (L/h), empty, mtow, seats, fonte.
const C=[
  {m:'Avid Flyer Mk IV',mot:'Rotax 582',cat:'vds_basico',vs0:55,vs1:63,vfe:105,vno:160,vne:193,vc:145,roc:800,gl:8,fuel:68,burn:16,empty:232,mtow:450,
    fonte:'Wikipedia (Simpson 2001), Aeropedia Mk IV, scheda SE-YVG: stallo pulito 39 mph, VNE 120 mph, crociera 90-95 mph, 68 L. MTOW di progetto 522 kg: in Italia 450 kg VDS.'},
  {m:'BRM Land Africa',mot:'Rotax 912 UL · 80 hp',cat:'vds_basico',vs0:50,vs1:58,vfe:100,vno:140,vne:170,vc:140,roc:900,gl:7,fuel:80,burn:15,empty:290,mtow:450,
    fonte:'Derivato STOL dello Zenith CH 701 (BRM, Portogallo). Crociera circa 80 kt (annunci); stallo e VNE stimati dalla famiglia CH 701: controllare il manuale BRM.'},
  {m:'Fly Synthesis Storch CL',mot:'Rotax 582',cat:'vds_basico',vs0:64,vs1:70,vfe:110,vno:180,vne:215,vc:145,roc:800,gl:9,fuel:60,burn:16,empty:250,mtow:450,
    fonte:'Wikipedia (Bayerl, Fly Synthesis): Storch CL 450 kg, HS 472,5 kg, S 500 kg. Aeropedia (Storch 80 CV): vuoto 248 kg, 60 L, crociera 159 km/h al 75%, stallo 65 km/h. Manuale HS J: VNE 215, VS 70, VS0 64. Col 582 (64 CV) crociera stimata 145 km/h.'},
  {m:'Rans S-12 Airaile',mot:'Rotax 582',cat:'vds_basico',vs0:55,vs1:63,vfe:100,vno:130,vne:160,vc:115,roc:900,gl:7,fuel:68,burn:18,empty:230,mtow:450,
    fonte:'Wikipedia, lightsportaircraft.ca, Dan Johnson: salita 900 ft/min col 582, 5,75 gal/h all\'85%, 9-18 gal secondo la versione, vuoto 215-295 kg, lordo di progetto 522 kg. Stallo e VNE stimati: controllare il manuale Rans.'},
  {m:'Pipistrel Virus 912',mot:'Rotax 912 UL · 80 hp',cat:'vds_basico',vs0:65,vs1:75,vfe:130,vno:200,vne:250,vc:200,roc:1000,gl:17,fuel:100,burn:14,empty:284,mtow:472,
    fonte:'pilotmix Virus 912 (stallo 35 kt, VNE 135 kt, efficienza fino a 24, vuoto 284 kg, MTOW 472,5 kg), Pipistrel: 2 × 50 L, efficienza 1:17 per le versioni da 472,5 kg. Il Virus non monta il 582.'},
  {m:'Jodel D18',mot:'Jabiru 2200',cat:'vds_basico',vs0:60,vs1:68,vfe:200,vno:200,vne:248,vc:175,roc:700,gl:12,fuel:65,burn:14,empty:230,mtow:450,
    fonte:'Wikipedia (versione Jabiru 2200 da 85 CV): vuoto 230 kg, 450 kg, 65 L, stallo 60 km/h. pilotmix D18 UL: VNE 134 kt, crociera 94 kt, salita 3,5 m/s. Senza flap: VFE uguale a VNO.'},
  {m:'Fisher Super Koala',mot:'Rotax 582',cat:'vds_basico',vs0:45,vs1:52,vfe:90,vno:130,vne:153,vc:120,roc:1000,gl:6,fuel:30,burn:15,empty:180,mtow:376,
    fonte:'pilotfriend, Wikipedia, lightsportaircraft.ca: col 582 lordo 376 kg, vuoto 170-180 kg, 8 gal (30 L), VNE 95 mph, crociera 70-80 mph, stallo con flap 28 mph, salita circa 1000 ft/min.'},
  {m:'Tecnam P92 Echo MkII',mot:'Rotax 912 ULS · 100 hp',cat:'vds_basico',vs0:65,vs1:75,vfe:130,vno:220,vne:250,vc:195,roc:950,gl:9,fuel:90,burn:17,empty:330,mtow:600,
    fonte:'Wikipedia e schede rivenditori: VS0 35 kt, VNE 135 kt, salita 4,9 m/s, 2 × 45 L, 17 L/h, MTOW 600 kg.'},
  {m:'Kitfox Series 7 Super Sport',mot:'Rotax 912 ULS · 100 hp',cat:'vds_basico',vs0:68,vs1:78,vfe:130,vno:180,vne:207,vc:180,roc:1000,gl:8,fuel:100,burn:18,empty:340,mtow:600,
    fonte:'kitfoxaircraft.com e Plane & Pilot: stallo 37-42 kt, VNE 112 kt, salita 1000-1150 ft/min, 100-105 L, vuoto 340-350 kg.'},
  {m:'Groppo Trail',mot:'Rotax 912 ULS · 100 hp',cat:'vds_basico',vs0:55,vs1:63,vfe:110,vno:180,vne:210,vc:170,roc:1000,gl:9,fuel:100,burn:16,empty:310,mtow:600,
    fonte:'Wikipedia (Jane\'s 2011/12): stallo 55 km/h, crociera 170 km/h, VNE 210 km/h, salita fino a 6 m/s. Trail MK1/MK2: 100 L, MTOW fino a 600 kg.'},
  {m:'Ikarus C42',mot:'Rotax 912 UL · 80 hp',cat:'vds_basico',vs0:63,vs1:72,vfe:110,vno:160,vne:185,vc:160,roc:900,gl:10,fuel:65,burn:14,empty:285,mtow:472,
    fonte:'Schede Comco Ikarus (C42 B): valori tipici, MTOW 472,5 kg con paracadute.'},
  {m:'ICP Savannah S',mot:'Rotax 912 UL · 80 hp',cat:'vds_basico',vs0:45,vs1:55,vfe:100,vno:150,vne:175,vc:145,roc:1000,gl:7,fuel:78,burn:15,empty:300,mtow:600,
    fonte:'Schede ICP (Savannah S): STOL, valori tipici. Il peso massimo dipende dall\'omologazione (450-600 kg).'},
  {m:'Zenith CH 701',mot:'Rotax 912 UL · 80 hp',cat:'vds_basico',vs0:45,vs1:52,vfe:100,vno:130,vne:160,vc:135,roc:1000,gl:6,fuel:72,burn:14,empty:265,mtow:450,
    fonte:'Schede Zenith Aircraft (STOL CH 701): valori tipici.'},
  {m:'Aeroprakt A22 Foxbat',mot:'Rotax 912 UL · 80 hp',cat:'vds_basico',vs0:56,vs1:64,vfe:110,vno:150,vne:175,vc:150,roc:1000,gl:10,fuel:90,burn:15,empty:285,mtow:472,
    fonte:'Schede Aeroprakt (A22L): valori tipici.'},
  {m:'Evektor EV-97 Eurostar',mot:'Rotax 912 UL · 80 hp',cat:'vds_basico',vs0:63,vs1:73,vfe:120,vno:200,vne:250,vc:180,roc:900,gl:10,fuel:65,burn:15,empty:290,mtow:600,
    fonte:'Schede Evektor (Eurostar SL): valori tipici.'},
  {m:'Tecnam P2002 Sierra',mot:'Rotax 912 ULS · 100 hp',cat:'vds_basico',vs0:70,vs1:80,vfe:120,vno:220,vne:250,vc:210,roc:1100,gl:10,fuel:100,burn:18,empty:330,mtow:600,
    fonte:'Schede Tecnam: valori tipici della versione ULM.'},
  {m:'Alpi Pioneer 300',mot:'Rotax 912 ULS · 100 hp',cat:'vds_basico',vs0:65,vs1:75,vfe:130,vno:250,vne:300,vc:250,roc:1300,gl:14,fuel:80,burn:18,empty:290,mtow:600,
    fonte:'Schede Alpi Aviation: valori tipici, carrello retrattile.'},
  {m:'Flight Design CT',mot:'Rotax 912 ULS · 100 hp',cat:'vds_basico',vs0:63,vs1:75,vfe:150,vno:220,vne:300,vc:220,roc:1100,gl:12,fuel:130,burn:17,empty:300,mtow:600,
    fonte:'Schede Flight Design (CTSW/CTLS): valori tipici.'},
];
// dal formato compatto al profilo completo dell'app (stessi campi di Impostazioni › Velivoli)
function profilo(c){ const r5=x=>Math.round(x/5)*5;
  return {model:c.m+' · '+c.mot,cat:c.cat,notes:'Dal catalogo HORIZON (dati indicativi, controlla il manuale di volo). Fonte: '+c.fonte,
    vs0:c.vs0,vs1:c.vs1,vfe:c.vfe,va:r5(Math.min(c.vno,c.vs1*2)),vno:c.vno,vne:c.vne,vx:r5(c.vs1*1.25),vy:r5(c.vs1*1.4),vglide:r5(c.vs1*1.35),
    vapp:r5(Math.max(c.vs0*1.3,c.vs1*1.2)),vcirc:r5(Math.max(c.vs0*1.3,c.vs1*1.2)+15),vcruise:c.vc,
    roc:c.roc,rod:700,glide:c.gl,todist:c.vs1<60?150:250,ldist:c.vs1<60?150:250,xwind:c.vs1<60?15:20,hcFt:c.vs1<60?700:1000,ceil:c.mtow>500?12000:10000,
    fuelType:'mogas',fuelCap:c.fuel,fuelUnus:2,burn:c.burn,res:30,taxi:1.5,
    empty:c.empty,emptyArm:'',mtow:c.mtow,seats:'2',pilotArm:'',paxArm:'',fuelArm:'',bagMax:15,bagArm:'',cgFwd:'',cgAft:'',
    xpdr:'no',radio:'1',elt:'0',chute:'0',chk:PH.CHK_DEF}; }
PH.AC_CATALOGO=C;
PH.acDaCatalogo=function(i){ const c=C[i]; if(!c) return;
  const a=Object.assign({},PH.AC_NEW,profilo(c),{id:'ac-'+Date.now().toString(36),reg:''});
  PH.acEdit(a,true);
  setTimeout(()=>{ const w=document.getElementById('phAcWarn'); if(w) w.innerHTML='<b>Dati indicativi: '+esc(c.m)+'.</b> Controllali col manuale del tuo velivolo, scrivi le marche e salva.<br>'+w.innerHTML; },50); };
function catalogoHtml(){
  return `<p class="ph-sub">Tocca un modello: si apre la scheda già compilata con velocità, salita, planata, carburante e pesi. Sono <b>dati indicativi</b> presi da schede pubbliche e cambiano con versione, motore e peso massimo: controllali con il manuale di volo del tuo velivolo, scrivi le marche e salva. Il velivolo entra nella lista e diventa quello attivo.</p>
  <div class="hz-cat">${C.map((c,i)=>`<button type="button" class="hz-catb" data-cat="${i}"><b>${esc(c.m)}</b><small>${esc(c.mot)} · ${({vds_basico:'VDS basico',vds_avanzato:'VDS avanzato',vfr:'VFR'})[c.cat]} · VNE ${c.vne} · crociera ${c.vc} km/h · ${c.burn} L/h · MTOW ${c.mtow} kg</small></button>`).join('')}</div>
  <p class="ph-sub">Il tuo velivolo non c'è? Impostazioni › Velivoli › «Nuovo velivolo», oppure scegli il più simile e correggi i valori. Segnalacelo da Info: lo aggiungiamo.</p>`; }
function catalogoWire(box){ box.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>PH.acDaCatalogo(+b.dataset.cat)); }
PH.catalogoHtml=catalogoHtml; PH.catalogoWire=catalogoWire;

// ---------------- guida: una sezione per funzione ----------------
// disegno del fenix 7 con i tasti e cosa fanno in HORIZON (HORIZON 2 con l'app HORIZON Link sull'orologio)
PH.guidaTasti=function(){
  const tasto=(x,y,lato,nome,fa,col,fa2)=>{ const tx=lato<0?x-14:x+14, an=lato<0?'end':'start';
    return `<rect x="${lato<0?x-6:x}" y="${y-13}" width="6" height="26" rx="2" fill="${col}"/>
      <text x="${tx}" y="${y-3}" text-anchor="${an}" fill="#e8eef3" font-size="13" font-weight="800" font-family="system-ui">${nome}</text>
      <text x="${tx}" y="${y+13}" text-anchor="${an}" fill="${col}" font-size="12" font-weight="700" font-family="system-ui">${fa}</text>${fa2?`
      <text x="${tx}" y="${y+28}" text-anchor="${an}" fill="${col}" font-size="12" font-weight="700" font-family="system-ui">${fa2}</text>`:''}`; };
  return `<svg viewBox="0 0 360 230" width="100%" style="max-width:420px;display:block;margin:6px auto" role="img" aria-label="Tasti del fenix 7 in HORIZON">
    <circle cx="180" cy="115" r="84" fill="#1b2530" stroke="#56636e" stroke-width="6"/>
    <circle cx="180" cy="115" r="70" fill="#0b1720"/>
    <polygon points="175,45 185,45 180,53" fill="#fff"/><circle cx="222" cy="62" r="5" fill="#ff5cf0"/>
    <polygon points="118,84 110,74 121,72" fill="#ff4d4d"/>
    <text x="180" y="78" text-anchor="middle" fill="#fff" font-size="10" font-weight="700" font-family="system-ui">TRK 245°</text>
    <text x="150" y="124" text-anchor="middle" fill="#fff" font-size="20" font-weight="800" font-family="system-ui">132</text>
    <text x="210" y="124" text-anchor="middle" fill="#fff" font-size="20" font-weight="800" font-family="system-ui">2450</text>
    <text x="180" y="142" text-anchor="middle" fill="#3ddc84" font-size="11" font-family="system-ui">VARIO +1.2</text>
    <text x="180" y="157" text-anchor="middle" fill="#ff5cf0" font-size="9" font-family="system-ui">LIDG 12.3 km 8'</text>
    <circle cx="174" cy="176" r="2.5" fill="#56636e"/><circle cx="180" cy="176" r="3" fill="#fff"/><circle cx="186" cy="176" r="2.5" fill="#56636e"/>
    ${tasto(96,62,-1,'LIGHT','luce','#9aa4b0')}
    ${tasto(90,112,-1,'SU','◀ manopola','#33e1ff','tieni: PAGINA')}
    ${tasto(96,176,-1,'GIÙ','▶ manopola','#33e1ff')}
    ${tasto(264,62,1,'START','OK (premi)','#3ddc84')}
    ${tasto(264,170,1,'BACK','esci dall\'app','#ffc531','con GIÙ: PAGINA')}
  </svg>`; };
const G=[
  {id:'inizio',t:'Primi passi',h:`
    <ol><li>Accetta le avvertenze e concedi la <b>posizione</b> (e il Bluetooth se usi un GPS esterno).</li>
    <li>Scegli o crea il <b>velivolo</b>: Impostazioni › Velivoli, oppure dal <a href="#" data-g="catalogo">catalogo</a>. Da lui dipendono scala di velocità, circuito, simulazione, piano di volo, carburante e tipo di volo.</li>
    <li>Monta il telefono e, ad aereo fermo, premi <b>LIVELLA</b> (bordo giallo e nero, accanto a GPS · ASSETTO · TERRENO · NET).</li>
    <li>Prima di partire apri <b>PIANO</b>: rotta, meteo, NOTAM e spazi aerei; con internet scarica anche terreno e mappe della zona.</li>
    <li>Prova tutto a terra con ALTRO › <b>SIMULA</b>.</li></ol>
    <p>HORIZON è un aiuto alla consapevolezza: non sostituisce gli strumenti di bordo, le carte ufficiali e il giudizio del pilota.</p>`},
  {id:'prima',t:'Prima del volo',h:`
    <p>A ogni avvio, a terra, l'app mostra «Prima del volo»: per ogni punto un segno verde (a posto), giallo (in corso) o rosso (da fare).</p>
    <ul><li>Apri l'app a terra qualche minuto prima del decollo, con la rete: scarica terreno e spazi aerei e i sensori si assestano.</li>
    <li>Spazi aerei caricati (PIANO › Briefing), GPS col fix, il tuo velivolo, LIVELLA col telefono montato e l'aereo fermo.</li>
    <li><b>Check list del velivolo</b>, a fasi: all'avvio spunti quelle a terra fino a «Prima del decollo»; tutte si richiamano da <b>ALTRO › CHECK LIST</b>, anche in volo (prima dell'atterraggio, dopo l'atterraggio). Le spunte valgono per il giorno. <b>🔊 LEGGI</b> accanto al titolo di ogni fase: l'app dice a voce la prima voce non spuntata, FATTO la spunta e passa alla successiva, RIPETI la ridice (mani libere durante i controlli). Si scrivono nella scheda del velivolo (Impostazioni › Velivoli › Modifica › Check list), una voce per riga, e una riga che inizia con # è il titolo di una fase; ci sono un esempio generico e uno per il P92 (Rotax 912) da adattare al proprio manuale.</li>
    <li>Se l'orizzonte si ferma o fa cose strane: guarda fuori e gli strumenti di bordo; a terra segnala da Info con i dati tecnici.</li></ul>
    <p>Non compare mai in volo. Si può togliere dall'avvio e riaprire da Info › Guida e tour › «Prima del volo».</p>`},
  {id:'barra',t:'Barra in basso e menu ALTRO',h:`
    <p><b>VOLO</b>: lo strumento. <b>PIANO</b>: rotte, campi, meteo, NOTAM, spazi aerei. <b>✈ TRAFFICO</b>: aerei intorno. <b>☰ ALTRO</b>: Impostazioni, Simula, Profilo (verticale: terreno e quota lungo la rotta), Carburante, Info.</p>
    <p>I tasti ◀ OK ▶ fanno da <b>manopola</b>: OK apre il menu (DIRECT TO, rotte salvate, QNH…), ◀ ▶ scorrono, OK tenuto premuto o PAGINA cambia pagina (orizzonte, mappa).</p>`},
  {id:'strumento',t:'Lo strumento: orizzonte e dati',h:`
    <p>Orizzonte artificiale dai sensori del telefono (giroscopio e accelerometro, con la velocità del GPS in virata). Ai lati velocità e quota, sotto prua e traccia; nelle caselle GS, quota, vario, traccia, vento, destinazione, tempo di volo e tramonto.</p>
    <p><b>Caselle a scelta</b> (Impostazioni › Interfaccia): scegli quali caselle vedere e in che ordine, fino a 8, separatamente per l'interfaccia completa e per quella semplice. Oltre alle solite ci sono altezza sul terreno, vento di prua (contrario o in coda sulla traccia), autonomia, ora di arrivo in Z, QNH e ora UTC. Toccare VENTO apre il vento sulla pista, DESTINAZIONE e ARRIVO gli stimati, AUTONOMIA il carburante, QNH le note dell'ente.</p>
    <p><b>Interfaccia semplice</b> (sempre disponibile, anche da «In volo»): l'orizzonte grande e poche caselle grandi (di partenza velocità, quota, vario e prua), senza mappa, rotte, banner radio e simulazione. Gli avvisi di terreno, spazi aerei e traffico restano attivi, e il tasto SOS c'è sempre.</p>
    <p><b>Bandierine rosse</b>: un dato vecchio non resta mai congelato. Assetto oltre 0,7 s, velocità e quota oltre 2,5 s, GPS oltre 3,5 s → bandierina rossa al posto del valore.</p>
    <p>La riga <b>GPS · ASSETTO · TERRENO · NET</b> dice cosa funziona: verde bene, giallo parziale, rosso assente.</p>
    <p><b>GPS</b> con il numero dei satelliti usati (dal GLO 2, o dal telefono con l'app installata): verde con 7 o più satelliti e posizione entro 15 m; giallo con pochi satelliti, HDOP oltre 2,5 o posizione imprecisa (fidati meno di traccia e quota); rosso senza posizione.</p>
    <p><b>Il tondo verde con le alette</b> al centro è il <b>vettore di traiettoria</b>: dove sta andando davvero l'aereo, non dove punta il muso (il simbolo giallo e nero). In verticale viene da vario e velocità al suolo del GPS: sull'orizzonte = quota costante, sopra = salita, sotto = discesa. In orizzontale si sposta della deriva del vento (traccia GPS rispetto alla prua).</p>
    <ul><li><b>In avvicinamento</b> tieni il tondo sulla soglia: è dove arrivi se non cambi niente.</li>
    <li><b>Davanti a una cresta</b>: se il tondo è sotto la cresta, così non la passi.</li>
    <li>Senza GPS aggiornato o senza assetto il tondo sparisce, non resta mai su dati vecchi.</li></ul>`},
  {id:'montaggio',t:'Montaggio e LIVELLA',h:`
    <p>Il telefono può stare in verticale o in orizzontale, schermo verso il pilota. LIVELLA misura come è montato:</p>
    <ul><li><b>a terra</b>: aereo fermo, con l'assetto a terra del tuo velivolo (Impostazioni › Montaggio del telefono: 0° per un triciclo, che sta in piano, di solito 10-12° per un biciclo; il valore resta nella scheda del velivolo e il tasto LIVELLA lo usa. Senza un valore, LIVELLA a terra livella e centra a 0°);</li>
    <li><b>in volo</b>: ali livellate, volo rettilineo e costante.</li></ul>
    <p>Gli assi del giroscopio si riconoscono da soli (alcuni Android li danno in un altro ordine): girando il telefono nei primi secondi lo Stato passa da «in verifica» a «riconosciuti». Se l'orizzonte fa cose strane: Impostazioni › Registrazione dei sensori › «Registra 20 s e invia».</p>`},
  {id:'mappa',t:'Mappa, terreno e planata',h:`
    <p>PAGINA passa alla mappa. Zoom con due dita o con + e −; trascinando la mappa smette di seguire l'aereo, il tasto ⌖ la riporta sull'aereo.</p>
    <p>Il tasto <b>TRK↑ / N↑</b> sceglie l'orientamento: con <b>TRK↑</b> la rotta è in alto, l'aereo resta fermo e la mappa gira sotto; con <b>N↑</b> il nord è in alto, la mappa resta ferma e gira l'aereo. La scelta resta memorizzata.</p>
    <p><b>Avvicinamento a un campo</b>: tocca un campo sulla mappa, scegli la pista e il lato del circuito (o lascia Auto) e tocca «Avvicinamento»: parte il diretto e il circuito è già quello scelto, anche se il campo non è la destinazione del piano. Prima di entrare verifica sempre pista e circuito in uso.</p>
    <p><b>Funzioni a scelta</b> (Impostazioni): ogni pilota si costruisce la sua versione. Le funzioni facoltative sono spente di serie e si accendono una per una: <b>Cronometri</b> (due, sopra lo strumento: un tocco avvia e ferma, tenuto premuto azzera) e <b>Traccia magnetica</b> nella casella TRK. <b>Diario completo</b> aggiunge al diario gli atterraggi di ogni volo (di partenza 1, si correggono a mano), il riepilogo per velivolo di un periodo a scelta e l'esportazione in PDF. In <b>Dati sul telefono</b> vedi carta VFR e spazi aerei con la data: gialli se più vecchi di 40 giorni. <b>Profilo sotto la mappa</b>: una striscia in basso con il terreno davanti a te e la tua quota tratteggiata, rossa dove il margine scende sotto 500 ft; un tocco apre il profilo verticale intero. <b>Immagine del volo</b>: nel diario il tasto «Immagine» prepara un'immagine con traccia e dati da condividere. <b>Rotta col dito</b>: sulla mappa tieni premuto un punto e scegli «Diretto qui», «Passa di qui» (il punto entra nel tratto di rotta più vicino, prima della destinazione) o «Aggiungi in fondo»; tenendo premuto su un punto di rotta lo togli o lo sposti. Con questa funzione accesa il «tieni premuto» sulla mappa non cambia pagina: usa «Orizzonte» nella scheda. <b>Documenti del campo</b>: nella scheda del campo toccato sulla mappa, «Note e documenti» tiene i tuoi appunti e le tue immagini (foto, carta fotografata), solo sul telefono; sono appunti tuoi, da verificare sempre sulle fonti ufficiali. <b>Strumenti classici</b>: sulla mappa il tasto rotondo in alto a sinistra apre gli strumenti a lancetta (velocità al suolo, orizzonte, altimetro, variometro, bussola, virata e sbandamento); con «Scegli» decidi quali mostrare, e meno ne scegli più mappa resta libera. Ripetono i dati dello strumento principale. Con il GPS perso compare la croce rossa: quel dato non è aggiornato. Il tasto c'è anche nel solo orizzonte, sotto SOS e LIVELLA.</p>
    <p><b>Finale lunga</b> (a scelta, dal tasto livelli o dalla scheda del campo): disegna l'asse della pista di destinazione prolungato dalla soglia, con tacche a 1, 2 e 3 km e la quota di riferimento a ogni tacca. È un riferimento, non una guida: nessun avviso, e la quota viene dal GPS.</p>
    <p>Terreno in <b>rosso</b> se è a meno di 60 m sotto di te (o sopra), <b>giallo</b> sotto 180 m. La zona verde tratteggiata è la <b>planata</b>: fin dove arrivi a motore spento, con efficienza del velivolo × 0,75, vento e terreno veri (vedi «Emergenza»).</p>
    <p>Mappe di base: OpenStreetMap, OpenTopoMap, satellite, IGM e ortofoto (Impostazioni › Mappa di base).</p>`},
  {id:'dct',t:'DIRECT TO',h:`
    <p>OK › DIRECT TO: i 250 campi più vicini; scrivendo si cerca per nome o sigla in tutti i 1950 campi (Italia, Francia, Alpi).</p>
    <p>La guida parte subito sulla diritta; intanto il Piano calcola la rotta migliore come «Calcola rotta»: intorno a CTR e zone vietate per il tuo tipo di volo, dalle valli, evitando il mare, con la quota di ogni tratta. Se serve una deviazione diventa una rotta (→ CAMPO) e te lo dice a voce.</p>`},
  {id:'piano',t:'Piano di volo e Calcola rotta',h:`
    <p>In PIANO scegli partenza, arrivo e punti intermedi, oppure disegna la rotta sulla mappa. <b>Calcola rotta</b> cerca la più breve in tempo con il vento previsto:</p>
    <ul><li>gira intorno alle zone vietate per il tuo tipo di volo (VDS basico, avanzato, VFR) e ai punti «da non sorvolare» (tieni premuto sulla mappa);</li>
    <li>passa dalle valli dove il terreno lo chiede, sale gradualmente, non supera la tangenza;</li>
    <li>evita il mare: lo attraversa solo se non c'è altra strada (isole), nel punto più corto, e te lo dice;</li>
    <li>preferisce pianure e fondovalle larghi e porta i punti sopra i campi vicini, per avere sempre dove atterrare;</li>
    <li>in VDS basico resta a 5 km dagli aeroporti e sotto il limite di quota (si spezza la tratta solo se lo supereresti di oltre 500 ft).</li></ul>
    <p>Sotto la mappa: distanza, tempo, carburante, quota di ogni tratta e gli avvisi (rosso da cambiare, arancione da sapere).</p>`},
  {id:'rotte',t:'Rotte salvate e invio allo strumento',h:`
    <p>In PIANO › Rotte salvate: <b>Apri</b> per modificarla, <b>Vola</b> per mandarla allo strumento (a terra parte subito, in volo chiede conferma). Sullo strumento: OK › ROTTE SALVATE. Fino a 100 punti per rotta.</p>
    <p><b>Quote armonizzate</b>: il piano non fa un gradino a ogni tratta. Tiene la stessa quota finché tutte le tratte la permettono (sopra il terreno con il margine, sotto le basi delle zone da evitare e il limite VDS) e nessuna resta più di 700 ft sopra quello che le servirebbe; si cambia quota solo quando serve davvero.</p>
    <p><b>Zone R e pericolose non sempre attive</b>: in Briefing, sotto la zona, «Non attiva oggi» dopo aver controllato AIP, AUP e NOTAM. Per quel giorno rotta, calcolo e avvisi la ignorano; domani torna attiva da sola.</p>
    <p><b>Nomi dei punti</b>: un punto libero prende da solo il nome di quello che si vede dall'alto e che l'ente capisce (da OpenStreetMap, scaricato a terra mentre disegni): «Lago di Candia», «Candia Canavese», «inbound Lago di Candia» (lago davanti entro 3 km), «traverso Caluso» (paese di lato), «2 km N di Caluso». Sullo strumento la sigla è corta (INB L. CANDIA). Per cambiarlo: tocca il punto, poi toccalo ancora e scrivi il nome. Dove ci sono, usa i punti di riporto VFR ufficiali.</p>`},
  {id:'vista3d',t:'Vista 3D degli spazi aerei',h:`
    <p>Piano › Briefing › <b>Vista 3D degli spazi aerei</b>: terreno vero attorno alla rotta, ogni spazio aereo come un solido tra base e tetto (CTR appoggiati al suolo, CTA e TMA sospesi), la rotta in magenta alla quota del piano e, in arancio, il velo del limite VDS basico del giorno.</p>
    <p><b>ORBITA</b>: un dito gira la vista, due dita zoomano e spostano. <b>VOLA</b>: con i tasti avanzi, indietreggi, viri, sali e scendi; in alto vedi quota, altezza sul terreno e in quali spazi sei. <b>▶ ROTTA</b> percorre la rotta da solo. Tocca uno spazio per nome, classe, limiti e giudizio VDS, e «Nascondi» per toglierlo. <b>☰ FILTRI</b>: solo gli spazi attraversati dalla rotta, oppure accendi e spegni le categorie (vietati, controllati, E/RMZ/TMZ, pericolosi, altri). <b>✈ SEGUI</b>: la vista segue il tuo aereo (giallo, con la scia e la linea al suolo) mentre voli in simulazione o nel volo dimostrativo; in alto vedi quota, altezza sul terreno e in quali spazi sei dentro.</p>
    <p>La scena è tagliata a 10.000 ft (tasto per 6.000 o 15.000): gli spazi fino a FL195 finiscono lì con il bordo tratteggiato. Quote esagerate ×2 di partenza (×1, ×3) per vedere meglio gli strati. Solo a terra o in simulazione.</p>
    <p><b>Rotta lunga</b> (oltre circa 100 km): la scena mostra un tratto alla volta, così terreno e spazi restano leggibili. <b>◀ TRATTO ▶</b> passa al tratto prima o dopo; con ▶ ROTTA, ✈ SEGUI o un volo rivisto si passa da sola al tratto in cui si trova l'aereo.</p>
    <p><b>Rivedi un volo</b>: in Impostazioni › Diario di volo il tasto <b>3D</b> accanto a un volo apre questa vista con la traccia registrata in arancio e l'aereo che la ripercorre: ▶/⏸ VOLO, velocità ×10, ×30, ×60, ×120 e ⏮ da capo. In alto ora, minuti, velocità e se eri dentro uno spazio aereo.</p>`},
  {id:'emergenza',t:'Emergenza e planata',h:`
    <p><b>SOS</b> (accanto a LIVELLA) o ALTRO › EMERGENZA: si <b>tiene premuto</b> per quasi un secondo, così in turbolenza un tocco per sbaglio non la attiva. L'app sceglie il campo migliore raggiungibile in planata, fa partire il DIRECT TO e lo dice a voce. Sopra la barra in basso resta una barra rossa con il campo, la prua, i km e quanto arrivi alto (gialla se sei al limite): toccandola si riapre la pagina, con gli altri campi, il MAYDAY già scritto da leggere, 121.500, 7700 e la check list di emergenza.</p>
    <p><b>Zona di planata</b> sulla mappa: non più un cerchio ma la forma vera. In ogni direzione l'aereo scende con l'efficienza del velivolo (Impostazioni › Velivoli), più lontano col vento in coda e meno col vento contro, finché non arriva a 200 ft dal terreno; 25% di margine. Un campo è raggiungibile se il terreno lungo la strada lo permette e ci arrivi con almeno 500 ft per il circuito. È una stima: vale sempre il tuo giudizio. In EMERGENZA c'è anche il vento sulla pista del campo scelto.</p>
    <p><b>Prati</b> (livello ◧ PRATI, acceso di serie): dentro la zona di planata la mappa mette in chiaro i prati e i coltivi più adatti a un atterraggio fuori campo, con la striscia più lunga e una freccia per il verso (controvento se il vento è noto) e i metri; paesi e capannoni hanno un tratteggio arancio leggero. Nella pagina EMERGENZA, sotto i campi, «Prati raggiungibili» con prua, distanza, striscia e margine di quota; un campo vero raggiungibile viene sempre prima, e la barra rossa nomina un prato solo se non c'è un campo. Si scartano le aree con meno di 250 m di striscia larga 30 m, con più di 4° di pendenza, dentro un paese, un bosco o l'acqua, o con una linea elettrica sulla striscia o sul finale.</p>
    <p><b>Segna un prato</b> (ALTRO › SEGNA PRATO QUI): hai visto in ricognizione un prato buono che sulle mappe non c'è? Passaci sopra nella direzione in cui atterreresti e tocca il tasto: un tocco solo, nessuna domanda. L'app segna la posizione GPS e la direzione di volo come asse del prato; per qualche secondo puoi toccare ANNULLA. Resta solo sul tuo telefono, con la data (elenco in Impostazioni › Volare senza internet, dove lo puoi cancellare). In planata: se il punto è dentro un prato della mappa, quel prato viene preferito e porta la scritta «SEGNATO DA TE»; se lì la mappa non ha niente di adatto, l'app prova una striscia di circa 300 m larga 30 m lungo la direzione segnata. <b>Tutti gli altri controlli restano</b>: pendenza, paesi, boschi, acqua, linee elettriche e quota per arrivarci, e servono i dati dei prati di quella zona. Il prato può essere cambiato da quando l'hai visto (coltura, balle, recinti): è sempre da verificare a vista. Non si segna nel volo simulato; segnato da fermo resta senza direzione.</p>
    <p><b>Limiti dei prati</b>: vengono dalle mappe di OpenStreetMap (© contributori OpenStreetMap), <b>non sono piste</b> e nessuno le ha controllate: coltura alta, fossi, recinti, irrigatori, fili non segnati e terreno molle si vedono solo dall'alto, e dove la mappa è povera non compare niente. Sono <b>da verificare a vista</b>. I dati si scaricano da soli a terra con la rete, a riquadri (parte solo la zona arrotondata, mai la posizione esatta), attorno a dove sei e lungo la rotta attiva: per il Nord-Ovest sono già pronti nel nostro archivio e arrivano subito, altrove (o se l'archivio non risponde) si chiedono al servizio pubblico di OpenStreetMap, più lento; restano sul telefono circa un mese (Impostazioni › Volare senza internet › «Scarica i prati della zona»). Senza dati non compare niente.</p>`},
  {id:'livelli',t:'Livelli della mappa',h:`
    <p>Tasto <b>◧</b> sopra lo zoom: tasti grandi per accendere e spegnere spazi aerei, traffico, scia del traffico, campi, punti VFR di riporto e zona di planata, e per cambiare la mappa di base. Spegnere un livello toglie solo il disegno: gli avvisi restano sempre.</p>
    <p><b>Scia del traffico</b>: dietro ogni traffico una linea tratteggiata con le sue posizioni degli ultimi 2 minuti, per capire da dove arriva e dove va (livello «Scia traffico»).</p>
    <p><b>Avvisi degli spazi aerei</b> (Impostazioni › Avvisi): anticipo 1, 2 o 3 minuti, margine di quota ±100, ±300 o ±500 ft, e quali categorie avvisare. Nel VDS avanzato, con l'autorizzazione dell'ente, puoi spegnere gli avvisi dei controllati. Vietati, regolamentati e parchi avvisano sempre.</p>
    <p><b>Carta VFR open flightmaps</b> (app Android e versione web con Chrome o Safari aggiornati; su iPhone/iPad aggiungi prima HORIZON alla schermata Home): in Impostazioni › Volare senza internet «Scarica la carta VFR» (Italia, circa 105 MB, meglio col Wi-Fi). Resta sul telefono, funziona senza internet, e si sceglie da ◧ LIVELLI › MAPPA. A ogni nuovo ciclo AIRAC (28 giorni) l'app dice di aggiornarla. Licenza OFMA: open flightmaps association.</p>
    <p><b>Spazi aerei sulla mappa</b>: contorni colorati per classe (rosso vietati e regolamentati, blu controllati, viola E/RMZ/TMZ, giallo pericolosi), con nome e limiti quando lo zoom è stretto. Con <b>Solo vicini</b> sono in pieno solo quelli che toccano la tua quota (±1000 ft), gli altri appena accennati; tratteggiati quelli segnati «non attivi oggi».</p>
    <p><b>NOTAM sulla mappa</b> (livello «NOTAM»): i NOTAM incollati nel Briefing che hanno posizione e raggio (riga Q) diventano cerchi arancio tratteggiati con oggetto e quote; pieni se sono attivi adesso e vicini alla tua quota, appena accennati se partono più tardi o sono molto più in alto.</p>
    <p><b>Meteo dei campi</b> (livello «Meteo campi»): attorno agli aeroporti con METAR un anello colorato con la categoria: verde VFR, blu VFR marginale, rosso IFR, viola IFR basso; con lo zoom stretto anche il vento.</p>`},
  {id:'note',t:'Punti VFR e note dell\'ente',h:`
    <p><b>Punti di riporto VFR</b> sulla mappa (livello «Punti VFR»): triangolo pieno se obbligatorio, vuoto se a richiesta, con la sigla. Negli stimati, entro 3 km da un punto VFR il riporto di posizione usa quello («sopra MASW (Rivoli)»).</p>
    <p><b>Note dell'ente</b> (ALTRO › NOTE ENTE, o dagli stimati): QNH, squawk, quota autorizzata (non sopra / a quota), punto di ingresso o uscita e frequenza si scrivono con tasti grandi, senza tastiera; lo squawk accetta solo 0–7. Sotto c'è la frase da rileggere all'ente. «Manda QNH allo strumento» lo imposta con un tocco. Le note valgono per il giorno e si vedono anche negli stimati.</p>`},
  {id:'stimati',t:'Stimati e riporto di posizione',h:`
    <p>Tocca la casella <b>DESTINAZIONE</b> (o ALTRO › STIMATI). In alto il <b>riporto di posizione</b> già pronto da leggere all'ente: marche, posizione rispetto al campo più vicino, ora in Z, quota, prossimo punto con lo stimato e il punto dopo.</p>
    <p>Sotto: stimato al prossimo punto e all'arrivo (ore Z, distanza, tempo), i punti della rotta con quota, km, ETA e l'ora vera di passaggio (ATA), e l'<b>autonomia</b> dal carburante. Gli stimati usano la GS vera sulla tratta in corso e, per le altre, la velocità del velivolo corretta col vento (stimato dalle virate o previsto).</p>`},
  {id:'meteo',t:'Meteo, NOTAM e spazi aerei',h:`
    <p>Meteo della rotta alle quote (vento e temperatura da 1000 a 700 hPa all'ora in cui passi), METAR e TAF, avvisi per nubi basse, visibilità, pioggia, temporali, ghiaccio, raffiche e vento al traverso all'arrivo.</p>
    <p><b>Colori VFR</b> su METAR e TAF: verde VFR (visibilità oltre 8 km e base delle nubi oltre 3000 ft), blu VFR marginale (5–8 km o 1000–3000 ft), rosso IFR (1,5–5 km o 500–1000 ft), viola IFR basso. Sotto ogni METAR la striscia delle prossime 12 ore dal TAF, un quadretto per ora (a righe se a tratti peggiora: TEMPO o PROB). <b>Lungo la rotta</b>: per ogni punto, all'ora in cui ci passi, la categoria del TAF più vicino entro 40 km. Nella destinazione, la categoria all'arrivo. Per il VDS servono almeno 5 km di visibilità, fuori dalle nubi e in vista del suolo.</p>
    <p><b>🔊</b> accanto a ogni METAR lo legge a voce in italiano (vento, visibilità, nubi, temperatura, QNH, categoria).</p>
    <p>Spazi aerei da openAIP (Briefing › Scarica gli spazi aerei) <b>uniti a open flightmaps</b>: dove lo stesso spazio c'è in tutte e due le fonti vale il limite più restrittivo, e gli spazi di una sola fonte si aggiungono. Se openAIP non risponde si usa solo open flightmaps. Oppure un file OpenAir tuo. Fa sempre fede l'AIP. In volo l'app avvisa se sei dentro una zona adesso, tra 30 secondi o tra un minuto, giudicandola secondo il tuo tipo di volo.</p>`},
  {id:'taws',t:'Avvisi di terreno (TAWS)',h:`
    <p>Ogni secondo l'app prevede dove sarai nei prossimi 60 s con il vario attuale. <b>«TERRENO! CABRA»</b> se entro 30 s saresti a meno di 100 ft dal terreno; <b>«ATTENZIONE TERRENO»</b> sotto 300 ft. Tace sulla pista e sulla piana di qualunque campo (entro 3 km e non più di 150 ft sopra il campo), così scendendo per atterrare non grida, anche senza destinazione; colline e montagne vicine, più alte, avvisano sempre. Tace anche vicino alla destinazione in circuito e senza GPS. Serve il terreno scaricato (si scarica da solo con internet).</p>
    <p><b>Terreno davanti</b>: con una destinazione impostata, se un rilievo sulla rotta chiede di salire compare al centro «TERRENO A … KM · SALI A … FT», sempre aggiornato. <b>A voce</b> lo dice al primo avviso, quando passi le soglie scelte e se la quota da raggiungere sale di almeno 300 ft: di serie <b>5 e 1 km</b>. Si cambia in Impostazioni › Avvisi («5 e 1 km», «5, 3 e 1 km», «3 e 1 km» oppure «Ogni 8 s (come prima)») e in volo dal tasto <b>TERRENO A VOCE</b> di Impostazioni › In volo. «TERRENO! CABRA», «ATTENZIONE TERRENO» e «SALENDO DIRITTO PASSI A MENO DI 150 M» parlano sempre come prima. Andando verso l'ultimo punto della rotta guarda solo fino a 1 km oltre il punto: le montagne dietro il campo dove atterri non contano.</p>
    <p><b>Salire per tempo</b>: se segui una rotta, il terreno davanti si guarda lungo la rotta, anche dopo le curve. Quando, salendo piano, serve cominciare per essere in quota al punto dopo o prima di una cresta, compare «SALI ORA A … FT · SERVONO TRA … KM». Questa salita non supera il limite VDS e non entra nelle zone vietate al tuo tipo di volo: per quelle serve l'autorizzazione, oppure devi aver controllato che non siano attive. Se cambi la quota a mano, vale la tua fino al punto dopo. Se non basta, l'app propone una <b>spirale in salita</b> (la più larga che ci sta, fino a 30° d'inclinazione); l'inversione solo se non c'è spazio per girare. Il calcolo usa rateo e Vy del tuo velivolo: tienili giusti in Impostazioni › Velivoli.</p>
    <p><b>Quando una manovra si annulla</b>: se scegli un'altra destinazione, un'altra rotta o un altro punto, se premi EMERGENZA, se ti allontani dal cerchio, se il GPS manca da 15 secondi o se dura più del doppio del previsto. Se non la segui, per quell'ostacolo non riparte da sola: resta l'avviso rosso con «VIRA VIA».</p>
    <p><b>Un tocco su «TERRENO! CABRA»</b> lo fa tacere 10 secondi: se il pericolo c'è ancora, torna. Gli avvisi gialli tacciono 60 secondi.</p>
    <p><b>GPS impreciso</b>: una posizione oltre 100 m di errore (presa dalla rete, non dai satelliti) non si usa in volo. Compare «GPS IMPRECISO» e, se continua, le croci rosse: per terreno e spazi aerei guarda fuori e la carta. <b>GPS perso o impreciso in volo</b>: dopo qualche secondo lo dice anche la voce, una volta sola, e avvisa quando torna valido. Finché manca non ci sono avvisi di terreno né di spazi aerei. A terra, al chiuso, lo strumento resta «in attesa del GPS».</p>`},
  {id:'traffico',t:'Traffico',h:`
    <p><b>Senza internet</b>: ricevitori GDL90 sulla stessa rete Wi-Fi o sullo stesso telefono (SafeSky, SkyEcho, PilotAware; porta UDP 4000).</p>
    <p><b>Con internet</b>: OGN (FLARM e tracker) e adsb.lol ogni 6 s; all'esterno va solo la zona arrotondata a 0,1° (circa 10 km), mai la posizione esatta.</p>
    <p>Sullo strumento compare un triangolo di pericolo per un aereo entro 1000 ft di lato e di quota, adesso o entro 60 s. La pagina TRAFFICO mostra radar ed elenco; toccando un aereo se ne vede la scheda.</p>`},
  {id:'squadriglia',t:'Squadriglia',h:`
    <p>ALTRO › <b>SQUADRIGLIA</b>: gli aerei che volano con te. Per ognuno marche, nome del pilota, nominativo radio (se lo lasci vuoto lo scrive l'app dalle marche, con l'alfabeto ICAO: I-A517 → «India Alfa Cinque Uno Sette», abbreviato «India Uno Sette»), velivolo e, se lo conosci, il codice FLARM/OGN o ICAO.</p>
    <p>In volo, se l'aereo trasmette (SafeSky, FLARM/OGN, ADS-B), sulla mappa e nel radar compare col <b>nome del pilota in verde</b>; toccandolo vedi marche e nominativo radio. Il pericolo di collisione resta giallo e rosso come per tutti. Quando uno della squadriglia compare la prima volta, un avviso a schermo dice chi è e dove.</p>
    <p>Esporta la lista e mandala agli altri: la importano e vedete tutti gli stessi nomi.</p>`},
  {id:'vento',t:'Vento sulla pista',h:`
    <p>Tocca la casella <b>VENTO</b>: il disegno del campo con le piste e la freccia del vento, e per ogni testata il vento <b>contrario</b> (o IN CODA) e quello al <b>traverso</b>, da destra o da sinistra. Verde la pista migliore, giallo se il traverso supera i tre quarti del massimo del velivolo, rosso se lo supera o se il vento in coda è oltre 10 km/h. Con le raffiche il traverso si calcola sulla raffica.</p>
    <p>Il vento è quello del METAR del campo (se c'è un aeroporto entro 8 km), oppure quello stimato in volo dalle virate, oppure quello previsto sul campo. In volo, se c'è il vento stimato, vale quello. Il traverso massimo si imposta in Impostazioni › Velivoli (senza, l'app usa 20 km/h).</p>
    <p><b>Nel circuito</b> sulla mappa compare un riquadro piccolo a sinistra con la pista in uso, il vento contrario e quello al traverso: toccalo per la pagina intera. Lo stesso disegno è nella destinazione del Piano e in EMERGENZA. Con il METAR c'è anche «🔊 Leggi il METAR». La manica a vento ha sempre l'ultima parola.</p>`},
  {id:'circuito',t:'Circuito, atterraggio e piste rilevate',h:`
    <p>A 7 km dal campo lo strumento sceglie la pista con il vento più contrario e disegna il circuito alla quota del velivolo (Impostazioni › Velivoli). Controlla sempre manica a vento e radio.</p>
    <p>Se decolli o atterri su una pista che non conosce, l'app la propone: dopo averla salvata, a terra, chiede se <b>condividerla</b> in forma anonima con gli altri piloti. Una pista vista uguale da 3 telefoni entra nelle mappe di tutti; la riga «Campi volo» nello Stato dice quante e quando.</p>`},
  {id:'carburante',t:'Carburante e alternati',h:`
    <p>ALTRO › CARBURANTE: carburante a bordo, consumo, riserva e autonomia; gli alternati raggiungibili lungo la rotta in tre fasce (verde, giallo, rosso). Il consumo e la capacità vengono dal velivolo attivo.</p>`},
  {id:'velivoli',t:'Velivoli, carico e centraggio',h:`
    <p>Impostazioni › Velivoli: più velivoli, uno attivo. Ogni scheda ha velocità (VS0, VS1, VFE, VA, VNO, VNE, Vx, Vy, planata, avvicinamento, circuito, crociera), salita, efficienza, distanze, vento al traverso massimo, carburante, pesi e bracci per il centraggio, equipaggiamento (transponder, radio, ELT, paracadute).</p>
    <p>Puoi esportare e importare i velivoli in un file, oppure partire dal <a href="#" data-g="catalogo">catalogo</a>.</p>`},
  {id:'calcoli',t:'Calcolatori (funzione a scelta)',h:`
    <p>Si accendono in Impostazioni › <b>Funzioni a scelta</b> › Calcolatori; poi li trovi in <b>ALTRO › CALCOLATORI</b>. Scrivi i valori o usa − e +. <b>Dal volo</b> copia quelli dello strumento (vento, traccia, velocità al suolo, quota, distanza lungo la rotta, carburante) solo se sono freschi, e accanto dice da dove vengono. Il tasto in alto a destra passa da km/h e km a nodi e NM.</p>
    <ul><li><b>Pista</b>: vento contrario e al traverso, e quanto pesa sul limite del tuo velivolo (giallo oltre il 75%, rosso oltre il 100%).</li>
    <li><b>Deriva</b>: la prua da tenere per seguire una rotta con quel vento, e la velocità al suolo. <b>Vento</b>: il contrario, trova il vento da prua, velocità vera, traccia e velocità al suolo.</li>
    <li><b>Densità</b>: quota di pressione e di densità, e la salita prevista dal profilo del velivolo. <b>Vel. vera</b>: dalla velocità indicata del tuo anemometro.</li>
    <li><b>Viaggio</b>: tempo, consumo e carburante all'arrivo, con gli stessi colori della pagina Carburante. <b>Discesa</b>: a quanti km dall'arrivo cominciare. <b>Unità</b>: conversioni.</li></ul>
    <p>La temperatura la scrivi tu: il telefono non misura quella dell'aria. I valori non si salvano quando chiudi l'app. Se chiudi e riapri la pagina ritrovi i valori. Valgono sempre il manuale di volo e gli strumenti di bordo.</p>`},
  {id:'simula',t:'Simulazione e volo dimostrativo',h:`
    <p>ALTRO › SIMULA (oppure Impostazioni › Simulazione, che c'è anche nell'interfaccia semplice): un volo finto con avvisi veri, utile per provare rotte, circuito, TAWS e spazi aerei a terra. «Direct to un campo» › «Avvia la simulazione». Durante la simulazione LIVELLA è disattivato.</p>`},
  {id:'gps',t:'GPS esterno, quota e senza internet',h:`
    <p><b>Garmin GLO 2</b> via Bluetooth: Impostazioni › Posizione. Più preciso e più veloce del GPS del telefono.</p>
    <p><b>Quota e vario</b>: dal GPS, tarati da soli su un campo noto (Impostazioni › Quota). Se il telefono ha il <b>barometro</b> (molti Android di fascia media e alta) l'app lo usa insieme al GPS: vario pronto e pulito, quota vera sempre dal GPS, senza bisogno del QNH. In Stato la riga «Barometro» dice se c'è e se è in uso. QNH dal METAR o dal menu.</p>
    <p><b>Senza internet</b>: campi, rotte, velivoli e diario sono sul telefono; terreno, mappe e spazi aerei funzionano se li hai scaricati prima (Impostazioni › Volare senza internet). <b>Ogni scarico ha una barretta di avanzamento e i MB</b>: «12 di 60 MB» quando il peso totale si sa prima (carta VFR, aggiornamento dell'app), «12 MB · 34 di 120 riquadri» quando si sanno solo i pezzi (terreno, mappa, prati, spazi aerei); «circa» vuol dire che i MB sono stimati. Finito lo scarico resta scritto «fatto» con i MB; se la rete cade la barretta si ferma, diventa gialla e dice il motivo.</p>
    <p><b>Scarico automatico</b> (Impostazioni › Scarico automatico): a terra l'app prepara da sola, senza chiedere niente, quello che serve per volare senza rete. Quando <b>salvi una rotta</b> o fai un <b>DIRECT TO</b> scarica terreno, mappa di base (OpenTopoMap o OpenStreetMap) e prati lungo la rotta, 10 km per lato, e attorno a partenza e arrivo; <b>all'avvio</b> la zona attorno a dove sei e, se è uscito un ciclo AIRAC nuovo o la carta non c'è, la <b>carta VFR</b> (circa 105 MB). Due scelte, ognuna «Sempre», «Solo Wi-Fi» o «Mai»: rotta e zona (di serie Sempre: pochi MB, al massimo 60 per volta) e carta VFR intera (di serie Solo Wi-Fi). Se il telefono non sa dire che rete c'è, vale come rete mobile. Una riga breve con la barretta in Impostazioni e l'etichetta ⬇ nella riga di stato, con una barretta sottile, dicono cosa scarica e quanti MB (in volo nessuna barretta). <b>Mai in volo</b>: se decolli lo scarico di rotta e zona si ferma subito e riprende quando sei di nuovo a terra. Alla rete vanno solo i riquadri della mappa, mai la tua posizione esatta.</p>
    <p><b>In volo l'app guarda avanti</b>: da traccia, velocità, virata in corso e rotta attiva stima dove sarai tra 20–60 secondi e prepara prima terreno e mappa di quella zona, nei tempi morti tra un fotogramma e l'altro. In memoria tiene ciò che hai sotto e davanti e butta per primo ciò che hai alle spalle. Se viri all'improvviso funziona come prima: i dati arrivano un attimo dopo.</p>`},
  {id:'ogn',t:'Trasmetti la posizione (OGN)',h:`
    <p>Solo nell'app Android. Chi vola senza FLARM né trasponder può far vedere la propria posizione sulla <b>Open Glider Network</b>: la vedono gli altri piloti HORIZON nella pagina Traffico e chiunque guardi OGN (live.glidernet.org, altre app). È <b>spenta di serie</b>: si accende a terra da Impostazioni › «Trasmetti la posizione (OGN)», dopo la conferma.</p>
    <p><b>Cosa esce dal telefono</b>: posizione, quota, velocità, traccia e rateo, ogni 5 secondi (3 in manovra), <b>solo in volo</b> e con il GPS valido; mai in simulazione. Ti identifica una sigla di 6 cifre che non dice chi sei («Anonimo»); con «Con le marche» partono anche le marche del velivolo attivo. I dati su OGN sono pubblici e restano visibili anche dopo il volo.</p>
    <p><b>Come sai se ti vedono</b>: in volo la riga di stato mostra <b>OGN ↑</b> verde; <b>NO OGN</b> rosso vuol dire acceso ma non visibile (senza rete, non collegato da più di 15 secondi, GPS perso). La pagina Traffico lo scrive per esteso con il motivo. Sullo stesso collegamento arrivano gli aeromobili OGN entro 25 km.</p>
    <p><b>Non è un anticollisione</b>: ti vede solo chi guarda OGN, con qualche secondo di ritardo, e serve la rete del telefono. Guarda sempre fuori. Consuma un po' di batteria e pochi dati.</p>`},
  {id:'orologio',t:'Orologio Garmin (HORIZON 2)',h:`
    <p>Solo in <b>HORIZON 2 (prova)</b>, l'app che si installa accanto a HORIZON. Sull'orologio (fenix 7 e simili) gira l'app <b>HORIZON Link</b>: si collega al telefono tramite Garmin Connect, che deve essere installata e con l'orologio associato.</p>
    <p><b>Installare HORIZON Link sull'orologio</b>: dall'app <b>Connect IQ</b> del telefono (app beta dello sviluppatore, si aggiorna da lì), oppure col cavo: file <i>HORIZON-Link-fenix7.prg</i> della Release «HORIZON 2» di GitHub, copiato nella cartella GARMIN/APPS dell'orologio (dal computer, o dal telefono con un file manager che apre l'orologio in modalità MTP).</p>
    ${PH.guidaTasti()}
    <ul><li><b>START</b> = OK della manopola (premi): menu, conferme, DIRECT TO.</li>
    <li><b>SU</b> e <b>GIÙ</b> = ruota la manopola a sinistra e a destra: zoom della mappa, scelta nei menu, bug di prua.</li>
    <li><b>SU tenuto</b> (menu dell'orologio), oppure <b>GIÙ + BACK insieme</b> (i due tasti in basso) = cambia pagina dello strumento, orizzonte o mappa.</li>
    <li><b>BACK</b> da solo = esci dall'app sull'orologio (dopo un attimo, per distinguerlo dalla combinazione). <b>LIGHT</b> = luce, come sempre.</li>
    <li><b>Schermo dell'orologio</b> (un tocco, oppure scorri): mostra un'altra pagina dell'orologio per 20 secondi, poi torna quella del momento. I tre punti in basso dicono quale (giallo = scelta a mano).</li></ul>
    <p><b>Le tre pagine dell'orologio</b>. Non c'è niente da premere: l'orologio mostra da solo la pagina che serve. <b>A terra</b> PILOTA; <b>in rotta</b> VOLO; <b>negli ultimi 10 minuti e all'ingresso in circuito</b> ARRIVO (pista, frequenza, vento); <b>in base e in finale</b> di nuovo VOLO, con velocità, quota e deviazione dall'asse. Gli avvisi passano sopra a tutto.</p>
    <ul><li><b>VOLO</b>: sul bordo la rosa della bussola che gira con la traccia (in alto c'è dove stai andando: il <b>triangolo rosso</b> è il nord) e un <b>pallino magenta</b> verso la destinazione: quando è in alto ci stai andando dritto. Al centro velocità al suolo e quota, vario, destinazione con chilometri e minuti, la <b>barra di deviazione dalla rotta</b> (l'ago magenta sta dalla parte dove devi andare, come sul CDI dello strumento), battito e SpO₂.</li>
    <li><b>ARRIVO</b>: destinazione, chilometri e minuti, rilevamento, ora di arrivo in UTC, <b>pista del circuito e frequenza del campo</b>, vento, minuti al tramonto (gialli sotto 45).</li>
    <li><b>PILOTA</b>: ora UTC, battito e SpO₂ grandi (grigia se la misura ha più di 10 minuti, con i minuti scritti), tempo di volo, autonomia (gialla sotto 45 minuti), QNH, altezza sul terreno, batteria dell'orologio.</li></ul>
    <p>Se lo strumento perde il GPS, l'orologio passa da solo a velocità, quota e traccia dei <b>suoi</b> sensori (in alto compare «GPS orol.»): non resta mai scritto un numero fermo. Un avviso dello strumento riempie lo schermo per 8 secondi, su più righe, e l'orologio vibra. Si toglie prima con un tocco sullo schermo.</p>
    <p>I comandi dello strumento sono tutti sui tasti fisici: in turbolenza si premono a colpo sicuro. Lo schermo dell'orologio cambia solo la sua pagina, così un tocco per sbaglio non muove la manopola dello strumento. Gli avvisi sono rossi se urgenti, gialli se informativi.</p>
    <p>Dall'orologio allo strumento: <b>GPS</b> (fonte di posizione in più: Impostazioni › Posizione, la più precisa oppure solo orologio), <b>barometro</b> (quota con il QNH, come l'altimetro di bordo), <b>bussola</b> (solo con l'orologio fermo sul cruscotto: al polso si muove con il braccio), battito, saturazione SpO₂ e batteria. In HORIZON 2 le caselle BATTITO e SpO₂ sono tra quelle di partenza (anche PRESSIONE si può aggiungere, Impostazioni › Interfaccia); la SpO₂ è gialla sotto il 92% e rossa sotto l'88%. Per la SpO₂ sull'orologio va acceso il Pulse Ox (Impostazioni › Salute e benessere › Pulse Ox › Tutto il giorno): consuma batteria. Se non misura in diretta, si vede l'ultima misura con la sua età. Tutto in Impostazioni › Orologio Garmin.</p>`},
  {id:'impostazioni',t:'Impostazioni utili',h:`
    <p>In cima <b>Prima di partire</b>: velivolo, LIVELLA, posizione e GLO 2, bussola, quota GPS, tipo di volo, spazi aerei, terreno senza internet, radio e check list, ognuno con lo stato (✓ a posto, ! da fare) e un tasto grande che porta all'azione. In volo (e in simulazione) in cima c'è <b>In volo</b>: voce, interfaccia, orizzonte e bussola più pronti o più morbidi, frequenze, con tasti molto grandi per la turbolenza; in volo tutti i tasti delle pagine diventano più grandi. Le altre sezioni si aprono e si chiudono toccando il titolo.</p>
    <ul><li><b>Interfaccia</b>: Completa o Semplice (orizzonte grande e poche caselle, avvisi sempre attivi). <b>Importa GPX</b> (Impostazioni › Diario di volo): una traccia registrata da un'altra app, per esempio SkyDemon, entra nel diario come volo; decollo e atterraggio si riconoscono come dal vivo (oltre 55 km/h per 5 s, sotto 20 km/h per 30 s) e un volo già presente in quell'orario non si aggiunge due volte. <b>Schermo spento</b> (ALTRO › SCHERMO SPENTO): lo schermo diventa nero ma l'app resta accesa, quindi GPS, diario di volo e avvisi a voce continuano; si riaccende tenendo premuto un secondo, e da solo con un avviso rosso. Spegnere lo schermo con il tasto del telefono invece ferma l'app e gli avvisi a voce; il volo però continua a registrarsi grazie alla notifica «HORIZON registra il volo» (app Android, Impostazioni › Diario di volo) e va intero nel diario quando riapri l'app. <b>TailorFly</b> (Impostazioni › TailorFly): prova di 20 secondi a terra, telefono fermo sul supporto. Misura sensori di movimento, deriva del giroscopio, bussola, barometro, GPS e velocità del disegno, dà un giudizio riga per riga e propone le regolazioni adatte al dispositivo (terreno 3D, barometro, bussola): le applichi con un tocco e puoi tornare a com'era. Non in volo, non in demo. I filtri dell'orizzonte non cambiano. <b>Solo orizzonte</b> (ALTRO › SOLO ORIZZONTE, oppure il tasto ⛶ accanto a SOS nell'interfaccia semplice, o «Apri solo orizzonte» qui sotto): lo strumento da solo, senza caselle, tasti e menu, in due forme a scelta. <b>Schermo pieno</b>: l'orizzonte su tutto lo schermo, velocità e quota ai bordi, vario e prua in fondo, cifre più grandi. <b>Tondo</b>: lo strumento classico grande quanto il lato corto dello schermo, con le caselle dei dati in cifre grandi nello spazio che resta. Segue il telefono in verticale e in orizzontale. I tocchi non arrivano allo strumento: un tocco fa comparire per 6 secondi i tasti EXIT, LIVELLA, tondo o schermo pieno, pieno sole. Il tasto EXIT è sempre in un angolo, SOS (da tenere premuto) nell'altro. Avvisi e domande restano. L'app si ricorda la scelta al prossimo avvio, e le caselle dei dati da mostrare, in ordine. <b>Tema pieno sole</b>: testi bianchi e più spessi e più contrasto, per leggere col sole sullo schermo (anche da «In volo»). Su <b>tablet</b> (in orizzontale e in verticale) a sinistra l'orizzonte con sotto dati e tasti, a destra la mappa a tutta altezza (o gli stimati); con la mappa alta l'aereo sta in basso e si vede più strada davanti. <b>Un tocco sulla finestra grande</b> scambia mappa e orizzonte (quello grande diventa piccolo a sinistra). <b>La riga centrale</b> tra le due finestre si trascina col dito per allargare o stringere le finestre; un doppio tocco sulla riga torna alla larghezza automatica. Se la colonna è più larga dell'altezza disponibile, la finestra piccola diventa un rettangolo largo quanto la colonna.</li>
    <li><b>Tipo di volo</b>: VDS basico, VDS avanzato o VFR: decide zone vietate, limiti di quota e avvisi.</li>
    <li><b>Avvisi rossi</b>: si vedono anche con una pagina aperta, in alto sopra la pagina. Tocca il testo per zittirli come sullo strumento, <b>Strumento</b> per tornarci subito. La pagina non si chiude da sola.</li>
    <li><b>Avvisi</b>: voce (pista, circuito, terreno, spazi aerei, tramonto), vibrazione, schermo sempre acceso. <b>Avvisi gialli</b> (spazi aerei, tramonto, limite VDS, terreno non disponibile): <b>Si aprono</b> dal bordo per 3 secondi, <b>Solo linguetta</b> (il messaggio si legge toccandola) o <b>Nascosti</b>; una <b>pausa</b> minima tra due avvisi gialli (30 s, 1, 2 o 5 minuti); a voce sì o no; di serie <b>niente avvisi gialli in base e in finale</b> e <b>vicino a qualunque campo</b> (entro 4 km, sotto i 1000 ft sul campo: decollo, circuito e atterraggio anche senza destinazione), né sullo schermo né a voce. In volo si cambiano dal tasto AVVISI GIALLI di Impostazioni › In volo. Gli avvisi rossi e quelli di terreno al centro non cambiano mai.</li>
    <li><b>Diario di volo</b>: i voli si registrano da soli dal decollo all'atterraggio, sull'app Android anche a schermo spento (notifica «HORIZON registra il volo»: si ferma da sola 20 minuti dopo l'atterraggio, o dal tasto «Ferma»); esporti in GPX e KML; un volo partito per sbaglio (per esempio in macchina) lo spunti e lo togli con «Cancella»; tasto 3D per rivederli. In cima le <b>scadenze</b> (certificato medico, attestato, assicurazione, revisione del velivolo, una a scelta) con i giorni che mancano e i voli degli ultimi 90 giorni: a terra, all'avvio, l'app avvisa se una scade entro 30 giorni.</li>
    <li><b>Condivisione anonima</b>: piste rilevate e conteggio dei campi usati, sempre col tuo consenso.</li>
    <li><b>Stato</b>: cosa funziona e cosa no, con i numeri (frequenza dei sensori, assi del giroscopio, campi e piste).</li></ul>
    <p><b>Bussola a terra</b> (Impostazioni › Bussola): con il motore acceso le vibrazioni fanno saltare la bussola del telefono. «Bussola più morbida» la rende più ferma (di partenza 1 s). Se a terra la prua non coincide con la bussola di bordo (tubi, motore, supporti magnetici), premi «Allinea alla bussola di bordo» e scrivi quanto segna: l'app corregge la differenza. Va rifatto se sposti telefono o supporto. In più, a ogni corsa di decollo (20–55 km/h, dritta sull'asse) l'app confronta la traccia GPS con la bussola del telefono e si corregge da sola, col motore a piena potenza; si spegne in Impostazioni › Bussola. In volo, sopra 25 km/h, la prua viene dalla traccia GPS.</p>`},
  {id:'radio',t:'Promemoria radio',h:`
    <p><b>Marche</b>: alfabeto ICAO, cifre una per una. Per esteso al primo contatto e prima di impegnare la pista; abbreviate (prima lettera e ultime due) solo dopo che le ha usate l'ente. Con un ente di controllo dopo le marche si dice «ultralight». La Squadriglia scrive il nominativo da sola.</p>
    <p><b>Messaggio</b>: chi chiamo, chi sono, dove sono (posizione e quota QNH), cosa intendo fare. Readback di autorizzazioni, istruzioni per la pista, QNH e squawk, chiudendo con le marche.</p>
    <p><b>Chiamata nel circuito</b>: con Impostazioni › Radio accesa, nel circuito del campo d'arrivo un banner sopra la barra in basso fa scorrere la frase da leggere tenendo premuto il PTT: prima del sottovento («Carolina Radio, India Alfa Cinque Uno Sette, proveniente da Il Falco, primo ingresso sottovento sinistro pista 36»), in virata base («…, India Cinque Uno Sette, base sinistra 36») e in virata finale («…, finale 36»). Nei campi senza ente, dopo la prima chiamata, le marche si accorciano (prima lettera e ultime tre). Prima di chiamare ascolta la frequenza e verifica la pista in uso (manica a vento, altri traffici): la pista del banner è quella scelta dallo strumento. Toccando il banner il testo si ferma. Nei campi con torre il banner dice solo di chiamare la torre. Non compare se nel velivolo la radio è «No».</p>
    <p><b>Frequenze</b>: ALTRO › FREQUENZE (o Impostazioni › Radio) mostra quelle utili adesso: campo d'arrivo, informazioni di volo (FIS) del settore, campi vicini, emergenza 121.500, e la frequenza della squadriglia per parlare tra voi in volo (131.100 di partenza, si cambia lì). Le altre vengono da OurAirports e dalle note dei campi nel Piano (la frequenza scritta lì vale prima delle altre): verificale sempre su AIP e carta prima del volo.</p>
    <p><b>Emergenza</b>: «MAYDAY» tre volte (pericolo) o «PAN PAN» tre volte (urgenza), poi ente, marche, natura del problema, intenzioni, posizione, quota e prua. Frequenza di emergenza 121.500. Squawk 7700 emergenza, 7600 avaria radio, 7500 interferenza illecita.</p>
    <p><b>Spazi</b>: in Italia FIR di classe G fino a FL195; ATZ C o D dentro un CTR, G se non controllata; CTR C o D (Malpensa A); TMA A. Fa sempre fede l'AIP.</p>
    <p class="ph-sub">Dal materiale del corso di fonia aeronautica: è un promemoria, non sostituisce il corso né le pubblicazioni ufficiali.</p>`},
  {id:'aiuto',t:'Segnalazioni, aggiornamenti e licenza',h:`
    <p>Info › Segnala un problema: arriva per posta all'autore, con i dati tecnici se lasci la spunta (mai la posizione); senza rete resta in coda.</p>
    <p>Aggiornamenti: dal Play Store, oppure da Info nella versione scaricata da GitHub. Su iPhone e iPad: Safari › Condividi › Aggiungi alla schermata Home.</p>
    <p>HORIZON è gratuita e senza pubblicità. Se ti è utile puoi offrire un caffè dalla pagina Info: è solo un grazie e non cambia niente nell'app.</p>`},
];

// ---------------- tour guidato ----------------
// ogni passo: elemento da evidenziare (il primo visibile tra i selettori), titolo e testo
const T=[
  {s:['#pfd'],t:'Lo strumento',x:'Orizzonte, velocità, quota e prua. Un dato vecchio diventa una bandierina rossa, mai un valore congelato.'},
  {s:['#pfd'],t:'Il tondo verde',x:'Il vettore di traiettoria: dove va davvero l\'aereo. Sull\'orizzonte quota costante, sopra sali, sotto scendi; di lato la deriva del vento. In avvicinamento tienilo sulla soglia.'},
  {s:['#phStat'],t:'Cosa funziona',x:'GPS · ASSETTO · TERRENO · NET: verde bene, giallo parziale, rosso assente. Accanto a GPS il numero dei satelliti: giallo se sono pochi.'},
  {s:['#phLvl'],t:'LIVELLA',x:'Dopo aver montato il telefono, ad aereo fermo o in volo livellato. Chiede conferma.'},
  {s:['.ph-ctl'],t:'La manopola',x:'OK apre il menu: DIRECT TO, rotte salvate, QNH. ◀ ▶ scorrono. PAGINA passa dall\'orizzonte alla mappa.'},
  {s:['.ph-cards'],t:'I dati di volo',x:'Velocità al suolo, quota, vario, traccia, vento, destinazione, tempo di volo e tramonto.'},
  {s:['.ph-nav [data-v="piano"]'],t:'PIANO',x:'Rotte, campi, meteo, NOTAM e spazi aerei. «Calcola rotta» gira intorno alle zone, passa dalle valli, evita il mare e sorvola i campi.'},
  {s:['.ph-nav [data-v="trf"]'],t:'TRAFFICO',x:'Aerei intorno da SafeSky/SkyEcho o da internet (OGN, ADS-B). Sullo strumento un triangolo avvisa del pericolo.'},
  {s:['#phNavMore'],t:'ALTRO',x:'Impostazioni (velivoli, montaggio, interfaccia), Simula, Profilo verticale, Carburante, Squadriglia (i nomi e i nominativi radio degli aerei che volano con te) e Info, dove trovi questa guida.'},
];
let tour=null;
function tourEl(st){ for(const q of st.s){ const e=document.querySelector(q); if(e){ const r=e.getBoundingClientRect(); if(r.width>4&&r.height>4&&!e.closest('[hidden]')) return e; } } return null; }
PH.tourStart=function(){
  try{ PH.show('volo'); }catch(e){}
  if(PH.moreOpen) PH.moreOpen(false);
  tour={i:0}; const o=document.createElement('div'); o.id='hzTour'; o.innerHTML='<div class="hz-spot"></div><div class="hz-bub" role="dialog" aria-live="polite"><b></b><p></p><div class="hz-tb"><button type="button" data-t="x">Esci</button><span></span><button type="button" data-t="p">◀</button><button type="button" data-t="n" class="pri">Avanti ▶</button></div></div>';
  document.body.appendChild(o); tour.o=o;
  o.querySelector('[data-t=x]').onclick=PH.tourEnd; o.querySelector('[data-t=p]').onclick=()=>tourGo(tour.i-1,-1); o.querySelector('[data-t=n]').onclick=()=>tourGo(tour.i+1,1);
  addEventListener('resize',tourPlace); tourGo(0,1); };
PH.tourEnd=function(){ if(!tour) return; tour.o.remove(); removeEventListener('resize',tourPlace); tour=null; try{ localStorage.setItem('ia517p_tour','1'); }catch(e){} };
function tourGo(i,dir){ while(i>=0&&i<T.length&&!tourEl(T[i])) i+=dir||1;            // salta gli elementi nascosti (es. interfaccia semplice)
  if(i<0) i=0; if(i>=T.length){ PH.tourEnd(); toast&&toast('TOUR FINITO · LA GUIDA È IN ALTRO › INFO'); return; }
  tour.i=i; const st=T[i], o=tour.o; o.querySelector('b').textContent=st.t; o.querySelector('p').textContent=st.x;
  o.querySelector('.hz-tb span').textContent=(i+1)+' / '+T.length; o.querySelector('[data-t=n]').textContent=i===T.length-1?'Fine ✓':'Avanti ▶'; tourPlace(); }
function tourPlace(){ if(!tour) return; const e=tourEl(T[tour.i]), sp=tour.o.querySelector('.hz-spot'), bb=tour.o.querySelector('.hz-bub');
  if(!e){ sp.style.display='none'; return; } const r=e.getBoundingClientRect(), pad=6; sp.style.display='block';
  Object.assign(sp.style,{left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+2*pad)+'px',height:(r.height+2*pad)+'px'});
  const below=r.top+r.height/2<innerHeight/2, w=Math.min(340,innerWidth-24);
  bb.style.width=w+'px'; bb.style.left=Math.max(12,Math.min(innerWidth-w-12,r.left+r.width/2-w/2))+'px';
  if(below){ bb.style.top=Math.min(innerHeight-170,r.bottom+pad+10)+'px'; bb.style.bottom='auto'; } else { bb.style.bottom=Math.min(innerHeight-170,innerHeight-r.top+pad+10)+'px'; bb.style.top='auto'; } }

// ---------------- pagina della guida ----------------
PH.guidaOpen=function(sez){
  let d=document.getElementById('hzGuida'); if(d) d.remove();
  d=document.createElement('div'); d.className='ph-sheet'; d.id='hzGuida';
  d.innerHTML=`<div class="ph-sheet-h"><button type="button" id="hzGBack">◀ Indietro</button><b>Guida di HORIZON</b></div>
  <div class="ph-imp">
    <section><h3>Tour guidato</h3><p class="ph-sub">Un giro di un minuto sui comandi dello strumento, passo per passo.</p>
      <div class="ph-btns"><button class="ph-btn pri" type="button" id="hzGTour">▶ Inizia il tour</button></div></section>
    <section><h3>Cerca nella guida</h3><input id="hzGQ" type="search" placeholder="es. livella, traffico, rotta, planata" style="width:100%"></section>
    <section><h3>Argomenti</h3><div class="hz-idx">${G.filter(g=>g.id!=="orologio"||PH.fenix).map(g=>`<a href="#" data-g="${g.id}">${esc(g.t)}</a>`).join('')}<a href="#" data-g="catalogo">Catalogo dei velivoli</a></div></section>
    ${G.filter(g=>g.id!=="orologio"||PH.fenix).map(g=>`<section class="hz-g" id="hzG-${g.id}"><details><summary><h3 style="display:inline">${esc(g.t)}</h3></summary><div class="hz-gt">${g.h}</div></details></section>`).join('')}
    <section class="hz-g" id="hzG-catalogo"><details><summary><h3 style="display:inline">Catalogo dei velivoli</h3></summary><div class="hz-gt">${catalogoHtml()}</div></details></section>
  </div>`;
  document.body.appendChild(d);
  const apri=id=>{ const s=document.getElementById('hzG-'+id); if(!s) return; const dt=s.querySelector('details'); dt.open=true; s.scrollIntoView({behavior:'smooth',block:'start'}); };
  d.querySelectorAll('[data-g]').forEach(a=>a.onclick=ev=>{ ev.preventDefault(); apri(a.dataset.g); });
  document.getElementById('hzGBack').onclick=()=>d.remove();
  document.getElementById('hzGTour').onclick=()=>{ d.remove(); PH.tourStart(); };
  catalogoWire(d);
  document.getElementById('hzGQ').oninput=ev=>{ const q=ev.target.value.trim().toLowerCase();
    d.querySelectorAll('.hz-g').forEach(s=>{ const hit=!q||s.textContent.toLowerCase().includes(q); s.hidden=!hit; const dt=s.querySelector('details'); if(q&&hit) dt.open=true; }); };
  if(sez) setTimeout(()=>apri(sez),50);
  PH.act&&PH.act('guida'+(sez?' '+sez:''));
};

// ---------------- PRIMA DEL VOLO: all'avvio, solo a terra ----------------
// Le istruzioni che contano prima di ogni volo, con lo stato vero di ogni punto (aggiornato ogni secondo).
// Mai sopra lo strumento in volo: non compare se l'aereo si muove, e se parte si chiude da sola.
PH.preflightOff=()=>lsGet('ia517p_pre_off',false)===true;
function preRows(){
  const ok='<i class="hz-ok">✓</i>', wt='<i class="hz-wt">…</i>', no='<i class="hz-no">!</i>';
  let asp=null; try{ asp=document.getElementById('phAppFrame').contentWindow.eval('typeof ASP_SRC!=="undefined"?ASP_SRC:null'); }catch(e){}
  const fx=PH.lastFix, age=fx?(Date.now()-fx.t)/1000:1e9, gps=!PH.demo&&S.gpsReal&&age<5;
  const dem=PH.dem?PH.dem.size:0, net=navigator.onLine, reg=PH.ac&&PH.ac.reg||'', gen=!reg||/XXXX/i.test(reg);
  return [
    [ok,'Apri l\'app a terra, qualche minuto prima del decollo','così scarica quello che serve e i sensori si assestano.'],
    [net?ok:no,'Internet',net?'collegato: terreno, spazi aerei, meteo e traffico si aggiornano.':'senza rete si usano i dati già scaricati. Il traffico da internet non arriva.'],
    [dem>20?ok:(net?wt:no),'Terreno',dem>20?`${dem} riquadri in memoria (TAWS e colori del terreno).`:(net?'si sta scaricando: aspetta qualche secondo.':'non scaricato: TAWS senza terreno.')],
    [asp&&asp.real?ok:no,'Spazi aerei',asp&&asp.real?`${asp.name||'caricati'}${asp.count?' · '+asp.count+' spazi':''}.`:'non caricati: PIANO › Briefing › «Scarica gli spazi aerei». Senza, nessun avviso di zona.'],
    [gps?ok:wt,'GPS',gps?`fix · ±${Math.round(fx.acc||0)} m.`:'all\'aperto il primo fix arriva in pochi secondi.'],
    [gen?no:ok,'Velivolo',gen?'profilo generico: Impostazioni › Velivoli (o dal catalogo), con le tue marche.':`${reg}${PH.ac.model?' · '+PH.ac.model:''}.`],
    [PH.mountCal?ok:no,'LIVELLA',PH.mountCal?'montaggio misurato.':'telefono montato e aereo fermo: premi LIVELLA (accanto a GPS · ASSETTO · TERRENO · NET).'],
    [ok,'Se l\'orizzonte si ferma o fa cose strane','guarda fuori e gli strumenti di bordo; a terra: Info › Segnala con i dati tecnici, ci dice quanto è durato.'],
  ]; }
PH.preRows=preRows;
PH.preflight=function(manual){
  if(document.getElementById('phPre')) return;
  if(!manual && (PH.preflightOff() || document.getElementById('phTerms'))){ PH.donateNag&&PH.donateNag(); return; }
  if(!manual && (PH.flight || PH.sim || (S.gpsReal && S.gs>25))) return;     // riaperta in volo: niente
  const d=document.createElement('div'); d.className='ph-sheet ph-terms'; d.id='phPre';
  d.innerHTML=`<div class="ph-imp"><section><h3>Prima del volo</h3><div id="hzPreL"></div>
    <h3 style="margin-top:14px">Check list · ${esc((PH.ac&&PH.ac.reg)||'velivolo')}</h3><div id="hzPreC">${chkHtml(PH.chkPre())}</div>
    <p class="ph-sub">Le altre fasi (dopo il decollo, atterraggio) si richiamano da ALTRO › CHECK LIST. La lista si cambia in Impostazioni › Velivoli › Modifica.</p>
    <div class="ph-btns"><button class="ph-btn pri" type="button" id="hzPreOk">Pronto</button>${PH.mountCal?'':'<button class="ph-btn" type="button" id="hzPreLv">Livella ora</button>'}<button class="ph-btn" type="button" id="hzPreAsp">Spazi aerei</button></div>
    <label class="ph-chk"><input type="checkbox" id="hzPreOff" ${PH.preflightOff()?'checked':''}> Non mostrare all'avvio (resta in Info › Guida e tour)</label></section></div>`;
  document.body.appendChild(d);
  const draw=()=>{ const L=document.getElementById('hzPreL'); if(!L) return; L.innerHTML=preRows().map(([i,t,x])=>`<div class="hz-pre">${i}<span><b>${esc(t)}</b><small>${esc(x)}</small></span></div>`).join(''); };
  draw(); const tm=setInterval(()=>{ if(!document.getElementById('phPre')){ clearInterval(tm); return; }
    if(!manual && (PH.flight || (S.gpsReal && S.gs>25))){ close(); return; } draw(); },1000);
  const close=()=>{ clearInterval(tm); d.remove(); if(!manual) setTimeout(()=>PH.donateNag&&PH.donateNag(),800); };
  chkWire(document.getElementById('hzPreC'));
  document.getElementById('hzPreOk').onclick=()=>{ const c=[...d.querySelectorAll('[data-ck]')], n=c.filter(x=>x.checked).length; PH.act&&PH.act(`check list ${n}/${c.length}`); close(); };
  const lv=document.getElementById('hzPreLv'); if(lv) lv.onclick=()=>{ close(); const b=document.getElementById('phLvl'); if(b) b.click(); };
  document.getElementById('hzPreAsp').onclick=()=>{ close(); PH.show('piano'); };
  document.getElementById('hzPreOff').onchange=e=>{ lsSet('ia517p_pre_off',e.target.checked); };
  PH.act&&PH.act('prima del volo'+(manual?' (da Info)':''));
};

// ---------------- CHECK LIST del velivolo: a fasi, richiamabile da ALTRO › CHECK LIST ----------------
// Le spunte valgono per il giorno e per il velivolo: si ritrovano riaprendo la pagina (anche in volo) e dopo un riavvio.
PH.CHK_P92=['# Controlli esterni','Documenti, peso e centraggio','Carburante: quantità a vista, spurgo serbatoi e filtro, tappi chiusi',
  'Olio Rotax 912 (asta, dopo aver girato l\'elica), liquido di raffreddamento','Elica, ogiva, cofano, scarico','Ala e montanti, flap, alettoni: cerniere e cavi',
  'Impennaggi, stabilatore e trim tab','Carrello: pneumatici, freni, ruotino e ammortizzatore','Pitot e prese statiche liberi, tubo pitot senza copertura',
  '# Prima dell\'avviamento','Cinture e portiere chiuse','Freno di parcheggio inserito','Rubinetto carburante aperto','Interruttori generali e strumenti',
  '# Avviamento','Starter (choke) se freddo, manetta al minimo','Zona elica libera, magneti ON, avviamento','Pressione olio entro 10 s, giri 2000–2500 per scaldare',
  'Radio, transponder, QNH','# Prima del decollo','Temperatura olio sopra 50 °C','Prova magneti a 4000 giri (caduta max e differenza da manuale)',
  'Minimo regolare, carburatore','Flap a decollo, trim neutro','Comandi liberi, cinture, portiere','Paracadute: sicura tolta','Vento, pista libera, luci e transponder',
  '# Dopo il decollo','Flap su a velocità sicura, temperature e pressioni','# Prima dell\'atterraggio','Carburante e rubinetto','Flap e velocità di avvicinamento',
  'Cinture strette, freni liberi','# Dopo l\'atterraggio','Flap su, transponder in attesa, pista liberata',
  'Spegnimento: minimo 1 min, magneti OFF, interruttori OFF','Paracadute: sicura inserita, freno di parcheggio'].join('\n');
const oggi=()=>new Date().toISOString().slice(0,10);
const chkKey=()=>(PH.ac&&PH.ac.id||'ac')+'|'+oggi();
const chkGet=()=>{ const st=lsGet('ia517p_chk_state',null); return new Set(st&&st.k===chkKey()?st.done:[]); };
const chkSet=d=>lsSet('ia517p_chk_state',{k:chkKey(),done:[...d]});
// html di una o più fasi, con le spunte del giorno
function chkHtml(fasi){ const done=chkGet();
  return fasi.map(f=>{ const n=f.items.filter(x=>done.has(f.t+'|'+x)).length;
    return `<section class="hz-fase"><h3>${esc(f.t)} <small>${n}/${f.items.length}${n===f.items.length?' ✓':''}</small></h3>${f.items.map(x=>`<label class="ph-chk hz-chk"><input type="checkbox" data-ck="${esc(f.t+'|'+x)}" ${done.has(f.t+'|'+x)?'checked':''}> ${esc(x)}</label>`).join('')}</section>`; }).join(''); }
function chkWire(box,onChange){ box.querySelectorAll('[data-ck]').forEach(c=>c.onchange=()=>{ const d=chkGet(); if(c.checked) d.add(c.dataset.ck); else d.delete(c.dataset.ck); chkSet(d);
  const sec=c.closest('.hz-fase'), all=sec.querySelectorAll('[data-ck]'), n=[...all].filter(x=>x.checked).length; sec.querySelector('h3 small').textContent=`${n}/${all.length}${n===all.length?' ✓':''}`; onChange&&onChange(); }); }
PH.chkPre=()=>{ const f=PH.acChkPh(PH.ac), i=f.findIndex(x=>/decollo/i.test(x.t)&&!/dopo/i.test(x.t)); return i>=0?f.slice(0,i+1):f; };   // a terra: fino a «prima del decollo»
PH.chkOpen=function(fase){
  let d=document.getElementById('hzChk'); if(d) d.remove();
  const fasi=PH.acChkPh(PH.ac);
  d=document.createElement('div'); d.className='ph-sheet'; d.id='hzChk';
  d.innerHTML=`<div class="ph-sheet-h"><button type="button" id="hzChkB">◀ Strumento</button><b>✔ Check list · ${esc((PH.ac&&PH.ac.reg)||'')}</b></div>
  <div class="ph-imp"><section><div class="hz-idx">${fasi.map((f,i)=>`<a href="#" data-f="${i}">${esc(f.t)}</a>`).join('')}</div></section>
  <div id="hzChkL">${chkHtml(fasi)}</div>
  <section><div class="ph-btns"><button class="ph-btn" type="button" id="hzChkZ">Azzera le spunte</button><button class="ph-btn" type="button" id="hzChkE">Modifica la check list</button></div>
  <p class="ph-sub">Le spunte valgono per oggi e per questo velivolo. È un promemoria: vale sempre il manuale di volo del tuo aereo.</p></section></div>`;
  document.body.appendChild(d);
  const L=document.getElementById('hzChkL'); chkWire(L);
  d.querySelectorAll('[data-f]').forEach(a=>a.onclick=ev=>{ ev.preventDefault(); const s=L.querySelectorAll('.hz-fase')[+a.dataset.f]; s&&s.scrollIntoView({behavior:'smooth',block:'start'}); });
  document.getElementById('hzChkB').onclick=()=>d.remove();
  document.getElementById('hzChkZ').onclick=()=>{ chkSet(new Set()); PH.chkOpen(); };
  document.getElementById('hzChkE').onclick=()=>{ d.remove(); PH.acEdit(PH.ac); };
  if(fase!=null) setTimeout(()=>{ const s=L.querySelectorAll('.hz-fase')[fase]; s&&s.scrollIntoView({block:'start'}); },50);
  PH.act&&PH.act('check list');
};
// scheda del velivolo: esempi da cui partire
PH.acEditHook=function(d){ const ta=d.querySelector('[data-k=chk]'); if(!ta) return;
  const w=document.createElement('div'); w.className='ph-btns';
  w.innerHTML='<button class="ph-btn" type="button" data-ex="g">Esempio generico</button><button class="ph-btn" type="button" data-ex="p">Esempio P92 (Rotax 912)</button>';
  ta.closest('label').after(w);
  w.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{ if(ta.value.trim()&&!confirm('Sostituire la check list con l\'esempio?')) return; ta.value=b.dataset.ex==='p'?PH.CHK_P92:PH.CHK_DEF; ta.dispatchEvent(new Event('input')); }); };
// tasto di richiamo nel menu ALTRO
{ const g=document.querySelector('#phMore .ph-more-g'), x=g&&g.querySelector('[data-x]');
  if(g){ const b=document.createElement('button'); b.type='button'; b.id='hzChkBtn'; b.innerHTML='<i>✔</i>CHECK LIST';
    b.onclick=ev=>{ ev.stopPropagation(); PH.moreOpen(false); PH.chkOpen(); }; g.insertBefore(b,x||null); } }
// sezione da mettere in testa a Info
PH.guidaInfoHtml=function(){ return `<section><h3>Guida e tour</h3><p class="ph-sub">Come funziona ogni pagina e ogni impostazione, un tour guidato dei comandi e il catalogo dei velivoli da configurare con un tocco.</p>
  <div class="ph-btns"><button class="ph-btn pri" type="button" id="hzInfoG">Apri la guida</button><button class="ph-btn" type="button" id="hzInfoT">▶ Tour guidato</button><button class="ph-btn" type="button" id="hzInfoC">Catalogo velivoli</button><button class="ph-btn" type="button" id="hzInfoP">Prima del volo</button></div></section>`; };
PH.guidaInfoWire=function(){ const g=document.getElementById('hzInfoG'); if(!g) return;
  g.onclick=()=>PH.guidaOpen(); document.getElementById('hzInfoT').onclick=()=>PH.tourStart(); document.getElementById('hzInfoC').onclick=()=>PH.guidaOpen('catalogo'); document.getElementById('hzInfoP').onclick=()=>PH.preflight(true); };

// stile
const css=document.createElement('style'); css.textContent=`
#hzTour{position:fixed;inset:0;z-index:90}
#hzTour .hz-spot{position:fixed;border-radius:12px;border:2px solid var(--cyan,#33d6ff);box-shadow:0 0 0 9999px rgba(0,0,0,.66);transition:all .25s;pointer-events:none}
#hzTour .hz-bub{position:fixed;background:#121a22;border:2px solid var(--cyan,#33d6ff);border-radius:14px;padding:12px 14px;color:#eef3f8;box-shadow:0 8px 30px rgba(0,0,0,.6)}
#hzTour .hz-bub b{font:800 18px "Oxanium",system-ui,sans-serif;letter-spacing:.03em}
#hzTour .hz-bub p{margin:6px 0 10px;font-size:15px;line-height:1.4}
#hzTour .hz-tb{display:flex;gap:8px;align-items:center}
#hzTour .hz-tb span{flex:1;text-align:center;opacity:.7;font-size:13px}
#hzTour .hz-tb button{min-height:44px;min-width:44px;padding:0 12px;border-radius:10px;border:2px solid #3a4a5a;background:#1b2530;color:#eef3f8;font:700 15px system-ui,sans-serif}
#hzTour .hz-tb button.pri{border-color:var(--cyan,#33d6ff);background:#0e3a48}
.hz-idx{display:flex;flex-wrap:wrap;gap:8px}
.hz-idx a{padding:8px 12px;border:1px solid #3a4a5a;border-radius:999px;color:#cfe9ff;text-decoration:none;font-size:14px}
.hz-g summary{cursor:pointer;list-style:none;padding:4px 0} .hz-g summary::-webkit-details-marker{display:none}
.hz-g summary::before{content:'▸ ';color:var(--cyan,#33d6ff)} .hz-g details[open] summary::before{content:'▾ '}
.hz-gt{font-size:15px;line-height:1.45} .hz-gt li{margin:4px 0} .hz-gt a{color:#7fdcff}
.hz-cat{display:grid;gap:8px}
.hz-catb{text-align:left;padding:10px 12px;border-radius:12px;border:2px solid #3a4a5a;background:#1b2530;color:#eef3f8;display:flex;flex-direction:column;gap:2px;min-height:56px}
.hz-pre{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-bottom:1px solid #243140}
.hz-pre i{font-style:normal;font:800 16px system-ui;min-width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center}
.hz-pre .hz-ok{background:#1f5a32;color:#8dffb0} .hz-pre .hz-wt{background:#4a4220;color:#ffe08a} .hz-pre .hz-no{background:#5a1f25;color:#ffb3b8}
.hz-pre span{display:flex;flex-direction:column;gap:2px} .hz-pre small{opacity:.8;font-size:13.5px;line-height:1.35}
.hz-chk{padding:6px 0;line-height:1.35} .hz-fase h3 small{opacity:.7;font-weight:600} #phMore .ph-more-g button.x{grid-column:1/-1} .hz-catb b{font-size:16px} .hz-catb small{opacity:.75;font-size:12.5px} .hz-catb:active{background:#2a3846}`;
document.head.appendChild(css);
})();
