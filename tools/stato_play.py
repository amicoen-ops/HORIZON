# HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
# Legge da Google Play (solo lettura) quali canali hanno una versione: test interni, test chiuso, produzione.
# Apre una modifica (edit), legge i canali e la butta via senza salvare niente.
import json, os, sys
from google.oauth2 import service_account
from googleapiclient.discovery import build

PKG = "it.amicoen.horizon"
info = json.loads(os.environ["PLAY_SERVICE_ACCOUNT_JSON"])
cred = service_account.Credentials.from_service_account_info(info, scopes=["https://www.googleapis.com/auth/androidpublisher"])
ap = build("androidpublisher", "v3", credentials=cred, cache_discovery=False)
righe = []
edit = ap.edits().insert(packageName=PKG, body={}).execute()
try:
    tracks = ap.edits().tracks().list(packageName=PKG, editId=edit["id"]).execute().get("tracks", [])
    nomi = {"internal": "Test interni", "alpha": "Test chiuso (Alpha)", "beta": "Test aperto", "production": "Produzione"}
    for t in tracks:
        rel = t.get("releases", [])
        righe.append(f"### {nomi.get(t['track'], 'Canale ' + t['track'])}")
        if not rel:
            righe.append("- nessuna versione")
        for r in rel:
            righe.append(f"- {r.get('name','?')} · codici {','.join(r.get('versionCodes', []))} · stato **{r.get('status','?')}**"
                         + (f" · {r['userFraction']*100:.0f}% degli utenti" if r.get('userFraction') else ""))
    for tr in ("alpha",):
        try:
            te = ap.edits().testers().get(packageName=PKG, editId=edit["id"], track=tr).execute()
            righe.append(f"Tester del canale {tr}: gruppi Google {len(te.get('googleGroups', []))} (gli elenchi di email non si leggono dall'API)")
        except Exception as e:
            righe.append(f"Tester del canale {tr}: non leggibili ({str(e)[:120]})")
finally:
    ap.edits().delete(packageName=PKG, editId=edit["id"]).execute()
testo = "\n".join(righe)
print(testo)
with open(os.environ.get("GITHUB_STEP_SUMMARY", "/dev/null"), "a") as f:
    f.write("## Stato su Google Play\n\n" + testo + "\n")
