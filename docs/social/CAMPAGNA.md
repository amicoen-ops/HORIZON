# HORIZON — campagna social per il lancio su Google Play

HORIZON 1.0.207 è in produzione su Google Play dal 2 dicembre 2026: gratuita, Android 14 o più recente.

- Google Play: https://play.google.com/store/apps/details?id=it.amicoen.horizon
- iPhone, iPad e browser: https://amicoen-ops.github.io/HORIZON/

HORIZON 2 (con l'orologio Garmin) è la versione personale dell'autore: **non fa parte della campagna**.

## Dove pubblicare

1. Gruppi Facebook e forum di volo ultraleggero e VFR. Leggi prima il regolamento del gruppo.
2. WhatsApp: gruppi dei campi di volo e delle scuole.
3. Instagram, TikTok e YouTube Shorts.
4. Tester e amici: una recensione sul Play Store.

## Calendario e grafiche

Ogni post ha una grafica quadrata (1080×1080, Facebook e Instagram) e una verticale (1080×1920, storie e Shorts).

| Giorno | Post | Grafica |
|---|---|---|
| 1 | Annuncio del lancio | `post-1-…` |
| 3 | Terreno in 3D e avviso terreno | `post-2-…` |
| 5 | Rotta a dito e spazi aerei | `post-3-…` |
| 8 | Funziona senza internet | `post-4-…` |
| 10 | Vario dal barometro | `post-5-…` |
| 14 | Recensioni e segnalazioni | `post-6-…` |

## Video verticali

In `docs/social/video/` ci sono 5 video da 15–18 secondi (1080×1920, voce italiana, musica originale, scritte): lancio, terreno, rotta, senza internet, interfaccia semplice. Vanno bene per TikTok, Reels, YouTube Shorts e stato di WhatsApp.

Sono l'app vera in volo dimostrativo, ripresa fotogramma per fotogramma. I sorgenti sono in `docs/social/src/video/`: `clips.json` (frasi e schermate), `gira.js` (fotogrammi), `monta.py` (voce e musica).

## Regole per ogni post

- Dire sempre che è uno strumento sperimentale, non certificato.
- Niente promesse su precisione o sicurezza: l'altimetro, l'anemometro e la vista fuori restano il riferimento.
- Niente marchi di altri (Garmin, Samsung, SkyDemon) nelle grafiche.
- Le schermate sono quelle vere dell'app, in volo dimostrativo.

## Rifare le grafiche

```bash
cd www && python3 -m http.server 8765 & node ../docs/social/src/schermate.js
```

```bash
node docs/social/src/disegna.js
```

I testi delle grafiche sono in `docs/social/src/post.html`.
