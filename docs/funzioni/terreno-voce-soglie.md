# Terreno davanti a voce solo alle soglie scelte (1.0.211)

Documento del 7/12/2026. Riguarda la segnalazione vocale dell'autore dopo un'ora di volo di confronto con un'altra app di navigazione (7/12/2026, mattina):

> HORIZON promosso: quote, discese, rotta perfetta, GPS a circa 3 ft (un metro) dall'altra app. L'unica cosa che dà fastidio è la distanza del terreno: «5 chilometri, 4, 3, 1 chilometro, 900, 500…». Dopo un po' è troppo ripetitivo, con l'auricolare sotto la cuffia. Si potrebbero definire le soglie: me lo dice a 5 km, me lo dice a 1 km, poi basta.

---

## Il problema

Con una destinazione impostata, `PH.terrUp` (in `www/index.html`) guarda il terreno lungo la traccia fino a 10 km. Se un rilievo chiede di salire sopra la quota obiettivo, mostra al centro l'avviso giallo **«TERRENO A x,x KM · SALI A nnnn FT»** e alza la quota obiettivo.

L'avviso si aggiorna ogni mezzo secondo e la **voce lo ripeteva ogni 8 secondi** con la distanza nuova: 4,9 km, 4 km, 3 km, … 0,9 km, 0,5 km. In un avvicinamento lungo sono decine di frasi uguali tranne il numero, in cuffia insieme alla radio.

## Cosa fa adesso

- **Sullo schermo non cambia niente**: l'avviso resta al centro, aggiornato, finché il rilievo chiede di salire.
- **A voce** l'avviso si dice solo:
  1. **al primo avviso** (quando il rilievo compare, a qualunque distanza);
  2. quando la distanza **scende sotto una delle soglie scelte**;
  3. quando la **quota da raggiungere sale di almeno 300 ft** (cresta più alta trovata più avanti).
- Se la cresta si allontana (nuovo rilievo più lontano), la soglia passata si potrà ridire quando ci si riavvicina.
- Le soglie si scelgono in **Impostazioni › Avvisi › Terreno davanti**:
  - **5 e 1 km** (di serie, richiesta dell'autore);
  - **5, 3 e 1 km**;
  - **3 e 1 km**;
  - **Ogni 8 s (come prima)**: il comportamento delle versioni precedenti.
- In volo: tasto grande **⛰ TERRENO A VOCE** in Impostazioni › In volo, ogni tocco passa all'opzione dopo.

## Cosa NON fa

- **Non tocca gli allarmi di sicurezza**: «TERRENO! CABRA», «ATTENZIONE TERRENO» (TAWS), «TERRENO: SALENDO DIRITTO PASSI A MENO DI 150 M · MANOVRA…» e «TERRENO · SALI ALMENO A …» parlano sempre come prima.
- Non cambia quando compare l'avviso, né la quota proposta, né i colori del terreno: solo **quante volte la voce lo ripete**.
- Non c'è una soglia «silenzio totale»: il primo avviso a voce resta sempre.
- Toccare l'avviso lo toglie per 1 minuto come prima (schermo e voce).

## Come provarla

1. Nel telefono: Impostazioni › Avvisi › **Terreno davanti**, controllare che sia scelto «5 e 1 km».
2. ALTRO › SIMULA › «Direct to un campo» dietro un rilievo (es. dalla Carolina verso un campo oltre le prealpi) con quota bassa › «Avvia la simulazione».
3. Quando compare «TERRENO A … KM · SALI A … FT»: la voce lo dice una volta, poi a 5 km e a 1 km; lo schermo intanto aggiorna la distanza.
4. Cambiare in «Ogni 8 s (come prima)»: la voce torna a ripeterlo ogni 8 s.

## Permessi e privacy

Nessun permesso nuovo, nessun dato nuovo. La scelta resta nel telefono (`localStorage`, chiave `ia517p_terrvoce`). PRIVACY.md e la scheda Play non cambiano.

## Parte tecnica

- `www/index.html`
  - `PH.TV_OPZ`: le opzioni `[valore, etichetta, soglie in km | null]`; `PH.terrVoce` (preferenza `ia517p_terrvoce`, di serie `'5-1'`), `PH.terrVoceSet`, `PH.terrVoceTxt`.
  - `PH.terrVoceParla(T,d,alt,soglie)`: **regola pura**. `T.vF` = quante soglie sono già state dette, `T.vAlt` = quota detta l'ultima volta. Parla se è il primo avviso, se le soglie passate aumentano o se la quota sale di ≥300 ft. Se la distanza cresce, `T.vF` scende (la soglia si potrà ridire). Con `soglie=null` parla sempre (la pausa di 8 s la fa `PH.alert`).
  - `PH.terrUp`: lo stato `PH.TU` porta anche `vF` e `vAlt` (copiati quando la quota obiettivo sale). Chiama `PH.alert('terrup','C',testo, soglie?1:8000, !parla)`.
  - `PH.alert(key,level,text,every,muto)`: quinto parametro nuovo `muto` = aggiorna lo schermo (o la bandierina) ma non parla e non vibra. Tutte le altre chiamate non lo passano e restano uguali.
  - Impostazioni › Avvisi: riga «Terreno davanti» con i quattro tasti `#phTerrVoce`.
  - `PH_CHANGES` 1.0.211.
- `www/impostazioni.js`: tasto `data-iv="tv"` «⛰ TERRENO A VOCE» in «In volo».
- `www/guida.js`: sezione «Avvisi di terreno (TAWS)», paragrafo «Terreno davanti».
- `tools/test_terreno_voce.js`: prende la funzione vera da index.html e prova gli avvicinamenti; gira anche in `build-apk.yml` insieme alle prove dell'assetto e del diario.
- `docs/play/novita/whatsnew-it-IT`, README.

## Prove fatte (7/12/2026)

- `node tools/test_terreno_voce.js`: avvicinamento da 6,2 a 0,3 km a 100 km/h → con «5 e 1 km» la voce parla 3 volte (6,2 km primo avviso, 5,0 km, 1,0 km); primo avviso già a 4,2 km → 2 volte; «5, 3 e 1 km» → 4 volte; quota obiettivo +400 ft a metà → una volta in più; +200 ft → nessuna; cresta che si allontana e torna → la soglia dei 5 km si ridice. **Controprova**: con il codice di prima la prova fallisce (funzione assente).
- Sintassi degli script di index.html e di impostazioni.js compilata in Node.
- `node tools/test_assetto.js`: tutte le prove passano.
- Browser (Chromium, `www/` servita in locale): nessun errore della pagina; `PH.alert(..., muto=true)` mostra l'avviso senza chiamare la voce, senza `muto` parla; i quattro tasti in Impostazioni › Avvisi cambiano e salvano la scelta.
- Non provato qui: il volo vero e la voce sul telefono. La compilazione dell'APK avviene su `main` dopo l'unione.
