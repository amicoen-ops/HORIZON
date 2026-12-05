# HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
# Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
# Porta in Produzione su Google Play una versione già caricata nei Test interni (stesso file, niente ricompilazione).
# Chi ha installato dal Play Store la riceve come aggiornamento automatico, dopo il controllo di Google.
#   VERSIONE=208 PLAY_SERVICE_ACCOUNT_JSON=... python3 tools/promuovi_play.py
import json, os, sys
from google.oauth2 import service_account
from googleapiclient.discovery import build

PKG = "it.amicoen.horizon"
ver = os.environ["VERSIONE"].strip().split(".")[-1]
if not ver.isdigit(): sys.exit("::error::VERSIONE deve essere il numero della build, per esempio 208")
info = json.loads(os.environ["PLAY_SERVICE_ACCOUNT_JSON"])
cred = service_account.Credentials.from_service_account_info(info, scopes=["https://www.googleapis.com/auth/androidpublisher"])
ap = build("androidpublisher", "v3", credentials=cred, cache_discovery=False)
def riepilogo(t):
    print(t)
    with open(os.environ.get("GITHUB_STEP_SUMMARY", "/dev/null"), "a") as f: f.write(t + "\n")

edit = ap.edits().insert(packageName=PKG, body={}).execute(); eid = edit["id"]
try:
    interni = ap.edits().tracks().get(packageName=PKG, editId=eid, track="internal").execute().get("releases", [])
    rel = next((r for r in interni if ver in r.get("versionCodes", [])), None)
    if not rel: sys.exit(f"::error::La versione {ver} non è nei Test interni (ci sono: {[r.get('versionCodes') for r in interni]})")
    prod = ap.edits().tracks().get(packageName=PKG, editId=eid, track="production").execute().get("releases", [])
    attuale = max([int(c) for r in prod for c in r.get("versionCodes", [])] + [0])
    if attuale >= int(ver):
        riepilogo(f"## Produzione già alla {attuale}: niente da fare"); ap.edits().delete(packageName=PKG, editId=eid).execute(); sys.exit(0)
    nuovo = {"name": rel.get("name") or f"1.0.{ver}", "versionCodes": [ver], "status": "completed"}
    if rel.get("releaseNotes"): nuovo["releaseNotes"] = rel["releaseNotes"]
    ap.edits().tracks().update(packageName=PKG, editId=eid, track="production", body={"track": "production", "releases": [nuovo]}).execute()
    ap.edits().commit(packageName=PKG, editId=eid).execute()
    riepilogo(f"## {nuovo['name']} mandata in Produzione\n\nPrima c'era la {attuale}. Google la controlla (di solito da poche ore a un paio di giorni), "
              "poi chi ha installato dal Play Store la riceve come aggiornamento automatico.")
except SystemExit: raise
except Exception as e:
    try: ap.edits().delete(packageName=PKG, editId=eid).execute()
    except Exception: pass
    sys.exit(f"::error::Google Play ha rifiutato: {str(e)[:600]}")
