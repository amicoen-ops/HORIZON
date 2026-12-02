# Diario a schermo spento e avvisi gialli a scelta (1.0.207)

Documento del 30/11/2026. Riguarda due segnalazioni dell'autore:

1. **Il volo di sabato 28/11 non è finito nel diario.** Con la 1.0.206, e anche con HORIZON 2, lo schermo era stato spento con il tasto del telefono. Nel diario non c'era nemmeno un volo «interrotto».
2. **Gli avvisi gialli sono troppo ravvicinati** e, in finale e in atterraggio, distraggono.

---

## 1. Diario di volo anche a schermo spento

### Il problema

Quando lo schermo si spegne con il tasto del telefono, Android ferma la pagina dell'app (WebView). Il GPS dell'app si ferma, e con lui la registrazione del volo.

- Fino alla **1.0.202**: se l'app veniva riaperta più di 15 minuti dopo, il volo rimasto a metà spariva.
- Dalla **1.0.203**: il volo resta nel diario fino all'ultimo punto visto, segnato «interrotto».
- **Il caso rimasto scoperto:** un volo comincia nel diario solo dopo 5 secondi sopra i 55 km/h. Se lo schermo era già spento prima del decollo, il volo non cominciava proprio e nel diario non restava niente. È quello che è successo sabato.

### Cosa fa adesso (solo app Android)

- Quando l'app si apre e il GPS risponde, parte un **servizio Android in primo piano** con la notifica fissa **«HORIZON registra il volo»**.
- Il servizio tiene acceso il GPS anche a schermo spento e salva **un punto ogni 2 secondi** in un file interno dell'app (`volo_fondo.csv`). Ogni punto contiene ora, latitudine, longitudine, quota, velocità e precisione.
- Quando l'app torna davanti (schermo riacceso o app riaperta), i punti entrano nel diario da soli, con **le stesse regole del volo dal vivo**:
  - **decollo**: oltre 55 km/h per 5 secondi;
  - **atterraggio**: sotto 20 km/h per 30 secondi;
  - **buco**: più di 5 minuti senza punti e poi fermi, il volo va nel diario segnato «interrotto»;
  - i punti con precisione peggiore di 60 m si scartano.
- Il volo è intero dal decollo all'atterraggio, **anche se lo schermo era spento prima di partire**.
- Il file si svuota dei punti già messi nel diario.
- Un messaggio avvisa quando un volo registrato a schermo spento è stato salvato.

### Quando si ferma

- Da solo, **20 minuti dopo l'ultimo movimento sopra i 20 km/h**, ma solo se l'app non è in primo piano. Con l'app aperta non si ferma mai. In volo non si ferma mai.
- Dal tasto **«Ferma»** della notifica.
- Si spegne del tutto in **Impostazioni › Diario di volo**, togliendo la spunta «Registra il volo anche a schermo spento».
- Alla riapertura dell'app riparte da solo, se la spunta è accesa.

### Cosa NON fa

- **Gli avvisi a voce non funzionano a schermo spento con il tasto.** Il servizio registra la posizione ma non esegue il resto dell'app: niente terreno, spazi aerei o traffico. Per avere gli avvisi in volo con lo schermo nero si usa **ALTRO › SCHERMO SPENTO**: oscura lo schermo ma lascia l'app accesa.
- Sul sito web e su iPhone non c'è: lì non si può tenere acceso il GPS a pagina chiusa.

### Permessi

- **Posizione precisa**: è la stessa di prima. Il servizio parte solo con l'app in primo piano, quindi non serve il permesso di posizione «sempre» (background).
- **Notifiche** (Android 13 e oltre): si chiedono una volta sola. Se il pilota dice di no la registrazione funziona lo stesso, ma la notifica non si vede.
- Nel manifest ci sono anche `FOREGROUND_SERVICE` e `FOREGROUND_SERVICE_LOCATION`, che non si chiedono all'utente.

### Privacy

I punti restano nel telefono, in un file interno dell'app: non vengono inviati a nessuno. I punti più vecchi di 48 ore, se l'app non è mai stata riaperta, si cancellano.

### Come provarlo

1. Apri l'app, aspetta che il GPS sia pronto e controlla che compaia la notifica «HORIZON registra il volo».
2. Spegni lo schermo con il tasto del telefono.
3. Fai un giro in macchina o in volo: almeno 10 secondi sopra i 55 km/h, poi fermati per almeno 30 secondi.
4. Riapri l'app: compare «VOLO A SCHERMO SPENTO SALVATO NEL DIARIO» e il volo è in Impostazioni › Diario di volo, con la traccia.

### Google Play: dichiarazione obbligatoria

Prima di mandare in produzione una versione con questo servizio:

- in Play Console › **Contenuti dell'app › Autorizzazioni per i servizi in primo piano** va dichiarato il tipo **Posizione**;
- serve una breve descrizione, per esempio: «Registra la traccia del volo nel diario quando il pilota spegne lo schermo. Il servizio parte con l'app aperta e mostra sempre una notifica»;
- serve un video corto (anche dal telefono) che mostri la notifica e il volo nel diario.

Senza questa dichiarazione Google rifiuta la versione.

### Parte tecnica

| Dove | Cosa |
|---|---|
| `android/.../RegistroVoloService.java` | servizio in primo piano di tipo `location`, `LocationManager` GPS ogni 1 s, scrittura ogni 2 s, si ferma da solo dopo 20 minuti di riposo, tasto «Ferma» nella notifica |
| `android/.../RegistroPlugin.java` | plugin Capacitor `Registro`: `avvia`, `ferma`, `stato`, `leggi({dopo})`, `svuota({fino})`; segue primo piano e secondo piano dell'app |
| `android/.../res/drawable/ic_stat_volo.xml` | icona della notifica |
| `AndroidManifest.xml` | servizio e permessi `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_LOCATION`, `POST_NOTIFICATIONS` |
| `www/index.html` | `PH.bgStep` (regole pure, provate in Node), `PH.bgMerge` (legge, mette nel diario, svuota), `PH.bgAvvia` / `PH.bgFerma`; `PH.closePartial(F, completo)` chiude anche i voli completi |
| `tools/test_registro.js` | 12 controlli su `PH.bgStep`; fa parte della compilazione dell'APK |

Chiavi salvate nel telefono:

- `ia517p_bgrec`: registro acceso o spento (di serie acceso);
- `ia517p_bg_last`: ora dell'ultimo punto già nel diario. Si aggiorna ogni 10 s anche col volo dal vivo, così lo stesso volo non entra due volte.

Ordine all'avvio: prima si recuperano i punti registrati a schermo spento, poi si giudica se il volo è rimasto a metà. Durante il recupero il volo dal vivo (`PH.logFix`) aspetta.

---

## 2. Avvisi gialli a scelta

### Il problema

- Le bandierine gialle si aprivano spesso. Una delle cause: durante il conto alla rovescia di uno spazio aereo («TRA 30 SECONDI», poi «TRA 1 MINUTO») la bandierina si riapriva a ogni cambio di testo.
- In base, in finale e in atterraggio un avviso giallo distrae proprio quando serve guardare fuori.

### Cosa si può scegliere (Impostazioni › Avvisi)

| Scelta | Valori | Di serie |
|---|---|---|
| Come si mostrano | **Si aprono** (escono dal bordo per 3 s), **Solo linguetta** (il messaggio si legge toccandola), **Nascosti** | Si aprono |
| Pausa tra due avvisi gialli | nessuna, 30 s, 1 min, 2 min, 5 min. Vale per le bandierine che si aprono e per la voce | nessuna |
| Avvisi gialli anche a voce | sì / no | sì |
| Niente gialli in base e in finale | sì / no. Vale nel circuito del campo di destinazione, da base in poi | sì |
| Niente gialli vicino a qualunque campo | sì / no. Entro 4 km da un campo e sotto i 1000 ft sopra il campo: decollo, circuito e atterraggio, anche senza destinazione impostata | sì |

**In volo** non serve aprire le impostazioni: in Impostazioni › In volo c'è il tasto grande **AVVISI GIALLI**. A ogni tocco passa da *si aprono* a *solo linguetta* a *nascosti*.

### Cosa NON cambia mai

- Si scelgono solo i **gialli informativi a bandierina**: spazi aerei (in arrivo, e dentro se non è vietato), tramonto entro 30 minuti, sopra il limite di quota VDS, terreno non disponibile, attesa del rilievo nella simulazione.
- Gli **avvisi rossi** (per esempio TERRENO! CABRA, VIRA VIA, dentro uno spazio vietato, tramonto entro 10 minuti) e i **gialli di terreno al centro dello schermo** (ATTENZIONE TERRENO, «TERRENO A … KM · SALI A … FT», «TERRENO · SALI ALMENO A … FT») restano sempre come prima, sullo schermo e a voce.
- **Nessuna soglia è cambiata**: cambia solo come e quando si mostra un avviso giallo.

### Quota sopra il campo

Si usa la quota del campo nell'elenco dei campi. Se manca, si usa il terreno sotto l'aereo. Il calcolo si rifà ogni 2 secondi.

### Come provarlo

- Da ALTRO › SIMULA, un volo verso un campo vicino a uno spazio aereo: in finale non devono comparire bandierine gialle e non devono essere lette ad alta voce.
- Con «Solo linguetta»: compare solo la linguetta, e toccandola si legge il messaggio.

### Parte tecnica

- `www/index.html`:
  - `PH.avv` è salvato in `ia517p_avvgialli`, con i campi `{vis, pausa, voce, finale, campo}`;
  - `PH.avvSet`, `PH.inFinale` (`NAV.app.idx >= 2` in volo), `PH.vicinoCampo` (entro 4 km e sotto i 1000 ft, valori in `PH.CAMPO_KM` e `PH.CAMPO_FT`);
  - in `PH.alert` le scelte valgono solo quando `PH.alertFlag(key, level)` è vero. `PH.flag(key, text, chiusa)` non riapre la bandierina per il conto alla rovescia.
- `www/impostazioni.js`: tasto AVVISI GIALLI in «In volo».
- `www/guida.js`: guida aggiornata.

---

## Prove fatte

- `node tools/test_registro.js`: 12 controlli passati. Casi provati:
  - volo intero con lo schermo spento già prima del decollo;
  - volo iniziato dal vivo e continuato a schermo spento;
  - buco nel GPS che finisce in un volo «interrotto»;
  - giro in macchina sotto i 55 km/h (nessun volo);
  - punti imprecisi;
  - controprova: 4 secondi sopra i 55 km/h non bastano per il decollo.
- `node tools/test_assetto.js`: passato.
- In Chromium, sul codice vero:
  - `PH.bgMerge` con un plugin finto: il volo entra nel diario e il secondo recupero non crea doppioni;
  - avvisi: modo normale, conto alla rovescia, solo linguetta, nascosti senza voce, pausa di 60 s, finale con giallo zitto e rosso e terreno presenti;
  - le impostazioni si salvano;
  - nessun errore nella pagina.
- Compilazione Java: «Compila HORIZON 2» sul ramo è passata.
- **Da provare sul telefono vero:** la notifica, il registro a schermo spento con un giro reale e il silenzio in finale in volo.

---

## Pubblicazione su Google Play (registro)

- **30/11/2026**: il caricamento automatico della 1.0.207 nei Test interni è stato rifiutato da Google con il messaggio «You must let us know whether your app uses any Foreground Service permissions». Google chiede le dichiarazioni anche per i test interni.
- **01/12/2026, 9:09**: inviata la dichiarazione **Autorizzazioni di accesso alla posizione** (ACCESS_FINE_LOCATION), pubblicata alle 9:18 (invio n. 12). Funzionalità indicate: Navigazione e Monitoraggio live; motivo della posizione esatta scritto in inglese.
- **02/12/2026, 15:31**: l'AAB 1.0.207 è stato caricato a mano in Test interni e pubblicato. Solo dopo questo caricamento la pagina dei servizi in primo piano ha mostrato `FOREGROUND_SERVICE_LOCATION`.
- **02/12/2026**: inviata per la revisione la dichiarazione **Servizi in primo piano › Posizione › Navigazione**, con il video https://youtube.com/shorts/_cPImyx9T1s.

**Da ricordare per le prossime volte:** quando una versione aggiunge un permesso che Google vuole dichiarato, il primo caricamento automatico fallisce. Bisogna caricare l'AAB a mano in Test interni, fare la dichiarazione che compare e poi rilanciare il caricamento automatico.
- **01/12/2026, 17:00**: Google ha concesso l'**accesso alla produzione** (mail «Congratulations! Your app has been granted Google Play production access»).
- **02/12/2026**: decisione dell'autore. In produzione va la **1.0.207**, non la 206, ma solo dopo la sua prova sul telefono: un giro con lo schermo spento e un atterraggio senza bandierine gialle. Paesi della produzione: **Italia, Francia, Spagna, Svizzera**, gli stessi del test chiuso. Sono salvati in Play Console e verranno inviati insieme alla release.
- **02/12/2026, ~15:50**: prova sul telefono dell'autore («sembra ok»). La 1.0.207 è stata promossa da Test interni a **Produzione** (implementazione completa, nei 4 paesi) e a **Test chiusi - Alpha**, al posto della 206. Le 3 modifiche sono state inviate insieme per la revisione di Google.
- La mail ai tester («HORIZON è sul Play Store — versione 1.0.207 e come aggiornare») è in bozza in Gmail. Va mandata solo quando la versione risulta pubblicata.
- **02/12/2026, 16:13**: **HORIZON 1.0.207 pubblicata in produzione** su Google Play (Italia, Francia, Spagna, Svizzera) e nel test chiuso. Pagina pubblica: https://play.google.com/store/apps/details?id=it.amicoen.horizon. Alle 16:13 è arrivata anche la mail IARC «Live Rating Notice»: la classificazione dei contenuti è attiva sullo store.
