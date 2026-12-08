# HORIZON · strumento di volo: scheda del Play Store e guida alla pubblicazione

## 1. Cosa fare tu, una volta sola

1. **Account sviluppatore Google Play**
   - Vai su https://play.google.com/console e crea un account personale.
   - Paghi una volta 25 dollari, con documento d'identità e verifica del telefono. La verifica può richiedere qualche giorno.
2. **Crea l'app**
   - In Play Console scegli *Crea app*.
   - Nome: «HORIZON · strumento di volo».
   - Lingua predefinita: italiano.
   - ID dell'app (pacchetto): **it.amicoen.horizon** — lo assegna il primo file .aab caricato e non si cambia più.
   - Tipo: app, gratuita (con «Offrimi un caffè» facoltativo, vedi il capitolo 6).
3. **Firma dell'app**
   - Accetta *Firma dell'app di Google Play*, che è la scelta proposta.
   - Il file .aab che compila GitHub è già firmato con la nostra chiave. Per Google quella diventa la *chiave di caricamento*.
4. **Test chiuso (obbligatorio per gli account personali nuovi)**
   - Vai in *Test › Test chiuso* e crea un canale.
   - Aggiungi almeno **12 tester**, con il loro indirizzo Gmail: Fabio, amici del campo…
   - Carica il file `HORIZON-1.0.N-play-store.aab`, che trovi nella release dello stesso numero su GitHub.
   - I tester devono accettare l'invito e restare iscritti **14 giorni di fila**. Solo dopo Google ti lascia chiedere l'accesso alla *Produzione*, cioè la pubblicazione per tutti.
5. **Compila le schede** con i testi qui sotto. Ti servono questi file della cartella `docs/play`:
   - `icona-512.png`;
   - `grafica-in-evidenza-1024x500.png`;
   - le schermate del telefono `schermata-*.png`, almeno 2 (sono 5);
   - la schermata del tablet `tablet-*.png`.
6. **Produzione**
   - Dopo i 14 giorni chiedi l'accesso alla produzione e rispondi alle domande sul test.
   - Poi carica lo stesso .aab in *Produzione*.

Ogni aggiornamento successivo: nella release nuova su GitHub prendi il file .aab e caricalo in Play Console, in *Produzione › Crea nuova release*.

**Attenzione: le due versioni non si aggiornano a vicenda.**
- **APK da GitHub**: firmato con la nostra chiave, con donazione PayPal e aggiornamenti automatici.
- **App del Play Store**: firmata da Google, con «Offrimi un caffè» e aggiornata dal Play Store.

Android non installa l'una sopra l'altra. Per passare da una all'altra:
1. esporta rotte e diario;
2. disinstalla quella che hai;
3. installa l'altra.

## 2. Perché la versione Play Store non ha PayPal

Le regole sui pagamenti di Google Play non permettono di chiedere donazioni dentro l'app, se non per enti non profit riconosciuti. Nel settembre 2026 Google ha bloccato gli aggiornamenti di AnkiDroid per un link di donazione. Proibiscono anche gli aggiornamenti scaricati fuori dal Play Store.

Per questo la versione per il Play Store (`channel: play`):
- non mostra PayPal né l'invito all'avvio;
- non controlla gli aggiornamenti su GitHub: si aggiorna con il sistema di Google (Play In-App Updates, libreria `app-update`), che propone «Aggiorna ora» all'avvio;
- non ha il permesso `REQUEST_INSTALL_PACKAGES` (installare app): lo aggiunge la compilazione solo all'APK di GitHub, e la compilazione del Play Store controlla che non ci sia.

Tutto il resto è identico. PayPal resta nell'APK di GitHub e nella versione web.

Nel Play Store la strada ammessa è il sistema di pagamento di Google: «Offrimi un caffè» è un acquisto dentro l'app, su cui Google trattiene il 15%.

## 3. Scheda dello Store

Requisiti da indicare: **Android 14 o più recente** (il file .aab lo dichiara già: il Play Store non mostra l'app ai telefoni più vecchi). Consigliata l'ultima versione di Android.


**Nome dell'app** (massimo 30 caratteri):
HORIZON · strumento di volo

**Descrizione breve** (massimo 80 caratteri):
Orizzonte, mappa, terreno e piano di volo per ULM e VDS, anche senza internet

**Descrizione completa:**

HORIZON · strumento di volo è un ausilio su telefono e tablet per la consapevolezza della situazione: orizzonte sintetico, mappa mobile con il terreno, guida verso il campo, circuito e avvisi.

Pensato per ULM, VDS e aviazione generale da diporto.

COSA FA
• Orizzonte sintetico dai sensori del telefono, con compensazione di virata dalla velocità GPS, regolabile più o meno morbido. Funziona col telefono in verticale o in orizzontale.
• Terreno vero (DEM) nella vista sintetica e nella mappa, con avviso vocale «TERRENO! CABRA» guardando 30–60 secondi avanti.
• Mappa mobile con zoom da 1 a 700 km: OpenTopoMap, OpenStreetMap, satellite Esri (con chiave gratuita), tavolette IGM 1:25.000 e ortofoto del Geoportale Nazionale.
• Circa 1950 aeroporti, aviosuperfici e campi volo di tutta Italia, tutta la Francia e le Alpi vicine, con piste. Ricerca scrivendo il nome; campi e piste aggiunti da te.
• Direct to e rotte: guida, scelta della pista col vento, circuito con sottovento, base e finale, stima dello spazio di arresto.
• Vento e velocità vera stimati dalle virate, senza Pitot.
• Piano di volo con meteo del modello su ogni campo, METAR e TAF, NOTAM confrontati con la rotta, spazi aerei OpenAir con profilo verticale, aggiornabili a ogni ciclo AIRAC.
• Simula: lo strumento vola da solo una rotta o un direct to, con vento e tempo accelerato, per provare la rotta a terra.
• Diario di volo automatico, con esportazione in GPX, KML e CSV.
• GPS esterno Garmin GLO 2 via Bluetooth, oppure il GPS del telefono, con passaggio automatico.
• Traffico in tempo reale da OGN (FLARM) e adsb.lol (ADS-B), o da SafeSky sullo stesso telefono: radar, scheda di ogni aereo, traffico sulla mappa e triangolo di pericolo sullo strumento.
• Batteria e segnale 4G/5G sempre visibili nella riga di stato.
• Avvisi di spazio aereo e di tramonto, voce e vibrazione.
• Su tablet in orizzontale: orizzonte e mappa insieme.
• Funziona senza internet: terreno e mappe si scaricano prima del volo.

PRIVACY
Nessun account, nessuna pubblicità, nessuno strumento di analisi. Posizione, rotte e diario restano sul telefono. Piste rilevate e conteggio dei campi usati escono solo se scegli di condividerli.

IMPORTANTE
Strumento sperimentale, non certificato e non approvato da EASA o ENAC. Non sostituisce gli strumenti di bordo, le carte, l'AIP, i NOTAM né il meteo ufficiale. Il pilota in comando resta l'unico responsabile del volo.

**Categoria:** Mappe e navigazione
**Tag:** Aviazione, Navigazione, Meteo
**Email di contatto:** horizonlicenses@gmail.com
**Informativa sulla privacy (URL):** https://github.com/amicoen-ops/HORIZON/blob/main/PRIVACY.md

## 4. Contenuti dell'app (risposte per Play Console)

**Accesso all'app:** tutte le funzioni sono disponibili senza credenziali.

**Annunci:** no, l'app non contiene annunci.

**Dettagli di accesso:** nessuna credenziale, tutte le funzioni sono libere.

**Classificazione dei contenuti** (questionario IARC):
- categoria «Utilità, produttività, comunicazione o altro»;
- risposta «no» a violenza, sesso, linguaggio, droghe, gioco d'azzardo, contenuti generati dagli utenti condivisi;
- «sì» ad acquisto di beni digitali («Offrimi un caffè»), «no» a loot box;
- risultato atteso: PEGI 3.

**Pubblico di destinazione:** 18 anni e oltre. Non è rivolta ai bambini.

**App di notizie:** no. **App per la salute:** no. **Servizi finanziari:** no. **App governativa:** no.

**Sicurezza dei dati:**
- *Raccoglie o condivide dati?* Sì: traffico in tempo reale, segnalazioni e archivio delle piste, tutti facoltativi.
- **Posizione approssimativa**: condivisa, solo se il traffico in tempo reale è acceso.
  - Va a Open Glider Network e adsb.lol arrotondata a 0,1° (circa 10 km), per ricevere gli aerei della zona: funzionalità dell'app.
  - Non conservata dall'app, facoltativa (si spegne in Impostazioni › Traffico), trasmessa cifrata.
  - La posizione precisa invece resta sul telefono; le richieste di mappe e terreno contengono solo la zona mostrata.
- **Posizione › Posizione precisa**: condivisa solo se dici di sì a «Pista rilevata»: centro della pista, direzione, lunghezza e quota, mai la traccia di volo.
  - Facoltativa, chiesta ogni volta. Scopo: funzionalità dell'app (piste comuni).
  - Trasmessa cifrata.
- **Attività nelle app › Altre azioni**: decolli e atterraggi per campo, solo se accetti «Condivisione anonima», con un codice casuale. Facoltativi.
- **Informazioni personali › Indirizzo email**: raccolto solo se lo scrivi in una segnalazione.
  - Facoltativo, non condiviso con terzi.
  - Scopo: assistenza.
  - Trasmesso cifrato.
- **Informazioni e prestazioni dell'app › Log degli arresti anomali e Diagnostica**: raccolti solo quando invii una segnalazione con la spunta «dati tecnici».
  - Facoltativi.
  - Scopo: analisi e correzione dei problemi.
  - Trasmessi cifrati.
- **Altri contenuti generati dall'utente** (il testo della segnalazione): stesse condizioni.
- **I dati sono cifrati in transito:** sì (HTTPS).
- **Gli utenti possono chiedere la cancellazione:** sì, scrivendo a horizonlicenses@gmail.com.

**Autorizzazioni:**
- **Posizione precisa**: usata in primo piano. Non serve la dichiarazione per la posizione in background: il servizio che registra il volo a schermo spento parte sempre con l'app aperta.
- **Servizio in primo piano, tipo Posizione** (dalla 1.0.207): da dichiarare in **Contenuti dell'app › Autorizzazioni per i servizi in primo piano**, scegliendo «Posizione». Testo da usare: «Registra la traccia del volo nel diario di volo quando il pilota spegne lo schermo con il tasto del telefono. Il servizio parte con l'app aperta, mostra sempre la notifica "HORIZON registra il volo", si ferma da solo dopo l'atterraggio e si spegne nelle impostazioni». Serve un video corto: app aperta, notifica, schermo spento, volo nel diario. Dettagli in `docs/funzioni/diario-schermo-spento-e-avvisi-gialli.md`.
- **Notifiche**: solo per la notifica del servizio qui sopra.
- **Bluetooth (dispositivi nelle vicinanze)**: serve solo a collegare il GPS esterno scelto dall'utente.

## 5. File in questa cartella

| File | Uso |
|---|---|
| `icona-512.png` | Icona dell'app (512 × 512) |
| `grafica-in-evidenza-1024x500.png` | Grafica in evidenza |
| `schermata-1-orizzonte.png` … `schermata-5-piano.png` | Schermate del telefono (1080 × 1920) |
| `tablet-1-orizzonte-e-mappa.png` | Schermata per tablet da 10 pollici (2560 × 1600) |


## 6. Offrimi un caffè

L'app è gratuita. Nella versione Play Store, in Info › «Ti è utile?», c'è il tasto «Offrimi un caffè»: non sblocca niente e si può ripetere. Se il prodotto non esiste nella Play Console il riquadro non compare.

Passi nella Play Console (una volta sola):
1. **Profilo pagamenti**: Play Console › Impostazioni › Profilo pagamenti › crea o collega il profilo commerciante.
2. Monetizzazione › Prodotti › **Prodotti in-app** › Crea prodotto:
   - ID prodotto: **`caffe`** (esattamente così)
   - Nome: «Offrimi un caffè»
   - Descrizione: «Un grazie allo sviluppatore. Non sblocca nessuna funzione.»
   - Prezzo: a tua scelta → **Attiva**.
3. Impostazioni › **Test delle licenze**: aggiungi la tua Gmail e quelle dei tester, così l'acquisto di prova non costa niente.

Commissione di Google: 15%. Per la dichiarazione dei guadagni senti il tuo commercialista.

## 7. Abbonamento annuale (rinviato)

Per ora non va creato. Il codice resta nell'app, spento da `abbonamento:false` in `www/licenza.js`. Le note qui sotto servono solo se un domani lo riattivi.


Come funziona nell'app (versione Play Store):
- 30 giorni di prova senza carta dal primo avvio; avvisi negli ultimi 7 giorni.
- Poi l'app chiede l'abbonamento: **30 € all'anno**, rinnovo automatico, su tutti i telefoni dello stesso account Google. Si disdice dal Play Store (Abbonamenti) e resta attiva fino alla fine dell'anno pagato.
- L'app ricontrolla l'abbonamento con Google a ogni avvio; senza rete resta valido 7 giorni dall'ultimo controllo.
- **In volo non si blocca mai**: la richiesta compare solo a terra.
- Finché l'abbonamento non esiste nella Play Console, l'app resta completa (nessun blocco).

Passi nella Play Console (una volta sola):
1. **Profilo pagamenti**: Play Console › Impostazioni › Profilo pagamenti › crea o collega il profilo commerciante (dati fiscali e conto per gli incassi). Senza, non si possono creare prodotti a pagamento.
2. **Carica l'AAB** (`HORIZON-1.0.N-play-store.aab`) in Test › Test interni: la Play Console permette di creare abbonamenti solo dopo aver caricato una versione che contiene Google Play Billing.
3. Monetizzazione › Prodotti › **Abbonamenti** › Crea abbonamento:
   - ID prodotto: **`licenza_annuale`** (esattamente così)
   - Nome: «Licenza annuale HORIZON»
4. Nell'abbonamento › **Aggiungi un piano base**:
   - ID piano base: **`annuale`** (esattamente così)
   - Tipo: rinnovo automatico · Periodo di fatturazione: **1 anno**
   - Prezzo: **30,00 EUR** (Google propone i prezzi per gli altri Paesi: puoi accettarli)
   - Periodo di tolleranza e sospensione dell'account: lascia i valori proposti
   - Nessuna offerta di prova gratuita di Google (la prova di 30 giorni è già nell'app) → **Attiva** il piano base.
5. Impostazioni › **Test delle licenze**: aggiungi la tua Gmail (e quelle dei tester). Con quegli account l'acquisto è finto e l'abbonamento annuale si rinnova ogni 30 minuti: serve per provare acquisto, disdetta e scadenza senza pagare.
6. Monetizzazione › Configurazione › **Licenze**: copia la «chiave pubblica con codifica Base64» e mandamela: la metto nell'app per controllare la firma di Google su ogni acquisto.
7. Configurazione › Integrità dell'app › **Firma dell'app**: copia l'impronta **SHA-256 del certificato della chiave di firma dell'app** e mandamela: l'app verifica di essere firmata da Google per te (una copia modificata non si sblocca).

Commissione di Google sugli abbonamenti: 15%. Il prezzo comprende l'IVA, che Google versa per te. Su 30 €: circa 5,41 € di IVA, 3,69 € di commissione, a te circa 20,90 € a cliente all'anno. Per la dichiarazione dei guadagni senti il tuo commercialista.

Attenzione: finché l'APK di GitHub e la versione web restano gratuite, chi le trova può usare l'app senza abbonamento. Quando la versione del Play Store è pubblicata conviene togliere l'APK pubblico, oppure attivare anche lì la licenza (per esempio con Polar.sh).

## 7. Caricamento automatico per i tester (Test interni)

Da quando è attivo, ogni compilazione su `main` carica da sola il file `.aab` nel canale **Test interni** della Play Console: i tester ricevono l'aggiornamento dal Play Store, di solito in pochi minuti. La **Produzione** (tutti gli utenti) si manda dal workflow **«Promuovi in Produzione»** (Actions › Promuovi in Produzione › numero della build già nei Test interni), oppure a mano nella Play Console: dalla release dei test interni, *Promuovi release › Produzione*. Il workflow funziona dal 7/12/2026 (1.0.211), dopo aver dato all'account di servizio anche il permesso di produzione (punto 2).

Dall'8/12/2026 la stessa compilazione manda poi la versione anche in **Produzione** (serve il permesso di produzione del punto 2): dopo la revisione di Google arriva a tutti dal Play Store. Per fermarlo: GitHub › Settings › Secrets and variables › Actions › Variables › `PLAY_PRODUZIONE` = `no`.

Da fare una volta sola:
1. **Google Cloud Console** (console.cloud.google.com), con lo stesso account Google della Play Console:
   - crea un progetto, per esempio «horizon-play», oppure usane uno già esistente;
   - *API e servizi › Libreria*: cerca **Google Play Android Developer API** e attivala;
   - *IAM e amministrazione › Account di servizio › Crea account di servizio*: nome per esempio «github-play»; nessun ruolo da aggiungere qui;
   - apri l'account appena creato › *Chiavi › Aggiungi chiave › Crea nuova chiave › JSON*: si scarica un file `.json`. **È una password**: non mandarlo per mail o in chat e non metterlo nel repository.
2. **Play Console › Utenti e autorizzazioni › Invita nuovi utenti**:
   - email: quella dell'account di servizio (finisce con `iam.gserviceaccount.com`);
   - *Autorizzazioni app*: aggiungi HORIZON e spunta **Rilascio di app per i canali di test** e, per il workflow «Promuovi in Produzione», anche **Rilascio per il canale di produzione, esclusione di dispositivi e uso della funzionalità firma dell'app di Google Play**. Non serve altro (niente Amministrazione, niente «Autorizzazioni account»). Per cambiarle dopo: Utenti e autorizzazioni › freccia sulla riga dell'account di servizio › Autorizzazioni app › freccetta ⌄ › HORIZON › Applica › Salva modifiche;
   - invia l'invito: per un account di servizio è attivo subito, a volte dopo qualche minuto.
3. **GitHub › repository HORIZON › Settings › Secrets and variables › Actions › New repository secret**:
   - nome: `PLAY_SERVICE_ACCOUNT_JSON`;
   - valore: tutto il contenuto del file `.json` (aprilo con un editor di testo e copia tutto).
4. Facoltativo, in *Variables*: `PLAY_STATUS` = `draft` se preferisci che la release arrivi in bozza e la avvii tu dalla Play Console. Senza la variabile parte subito (`completed`).

Note di rilascio: il testo che leggono i tester è nel file `docs/play/novita/whatsnew-it-IT` (al massimo 500 caratteri). Aggiornalo insieme alle modifiche.

Se il caricamento non riesce, la compilazione su GitHub diventa rossa ma APK e AAB restano comunque nella release di GitHub. Errori tipici:
- «The caller does not have permission»: l'invito del punto 2 manca, o non ha il permesso sui canali di test, o non è ancora attivo.
- «The caller does not have permission» solo in **Promuovi in Produzione** (al momento del *commit*): all'account di servizio manca il permesso di produzione del punto 2 (successo il 5 e il 7/12/2026, risolto il 7/12).
- «APK specifies a version code that has already been used»: quella versione era già stata caricata a mano; dalla compilazione successiva si risolve da solo.
- «Only releases with status draft may be created on draft app»: l'app non è mai stata pubblicata in nessun canale. Imposta `PLAY_STATUS` = `draft` (punto 4).
