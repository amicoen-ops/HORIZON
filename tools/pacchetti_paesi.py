#!/usr/bin/env python3
# HORIZON · strumento di volo · © 2026 Enrico D'Amico · Tutti i diritti riservati.
# Copia, modifica e distribuzione solo con permesso scritto dell'autore (vedi il file LICENSE).
"""Pacchetti dei campi per paese, da OurAirports (pubblico dominio): un file per paese, da scaricare solo a scelta.

PREPARAZIONE: l'app non li legge ancora (deciso con l'autore, 8/12/2026: si preparano adesso, si agganciano in seguito,
e sempre e solo per i paesi che il pilota sceglie). Il flusso notturno del sito li pubblica in dati/paesi/.

Uso:  python3 tools/pacchetti_paesi.py cartella_con_i_csv cartella_di_uscita [--data AAAA-MM-GG]
Servono airports.csv, runways.csv e airport-frequencies.csv (raw.githubusercontent.com/davidmegginson/ourairports-data/main/).

Scrive <uscita>/<cc>.json per ogni paese:
  {"paese","nome","fatto","fonte","campi":[... come FIELDS_RAW ...],"freq":{id:[[tipo,nome,MHz],...]}}
e <uscita>/indice.json: l'elenco da mostrare al pilota (nome, quanti campi, peso del file, riquadro geografico,
file degli spazi aerei openAIP dello stesso paese).
Campi: [id, sigla, nome, lat, lon, quota_ft|null, [[le, he, prua_vera, lunghezza_m, asfalto 0/1], ...], tipo]
"""
import csv, json, re, sys
from pathlib import Path
from campi_ourairports import TIPI, PAVED, GLAC, pulito, num

# sigla: (nome, prefissi ICAO, declinazione media in gradi per le piste senza prua vera)
PAESI = {
    "ES": ("Spagna", ("LE", "GC", "GE"), 0),
    "FR": ("Francia", ("LF",), 1),
    "CH": ("Svizzera", ("LS",), 3),
    "AT": ("Austria", ("LO",), 5),
    "SI": ("Slovenia", ("LJ",), 5),
    "HR": ("Croazia", ("LD",), 5),
    "GR": ("Grecia", ("LG",), 5),
}
ORDINE = ["CTAF", "UNIC", "RDO", "RADIO", "AFIS", "INFO", "A/G", "TWR", "APP", "GND", "ATIS", "FIC", "FIS"]
NO = re.compile(r"heli|elisuperficie|eliporto|hospital|ospedale|h[oô]pital|krankenhaus|spital|bolnica|νοσοκομ", re.I)


def campo(a, piste, pref, decl):
    lat, lon = num(a["latitude_deg"]), num(a["longitude_deg"])
    if lat is None or lon is None or NO.search(a["name"]):
        return None
    ident = a["ident"]
    icao = (a["icao_code"] or a["gps_code"] or "").strip()
    rx = re.compile("(?:" + "|".join(pref) + ")[A-Z]{2}")
    aero = bool(rx.fullmatch(ident) or rx.fullmatch(icao)) or a["type"] != "small_airport"
    elev = num(a["elevation_ft"])
    nome = pulito(a["name"])
    kind = "aero" if aero else ("glac" if GLAC.search(a["name"]) else ("alti" if (elev and elev > 4000) or re.search(r"altiport|altisurface", a["name"], re.I) else "ulm"))
    sigla = (icao if aero and rx.fullmatch(icao or "") else (ident if aero and rx.fullmatch(ident) else nome.upper()))[:13]
    rws = []
    for r in piste.get(ident, []):
        if r.get("closed") == "1":
            continue
        le, he = (r["le_ident"] or "").strip(), (r["he_ident"] or "").strip()
        if not le or le.upper().startswith("H"):
            continue
        L = num(r["length_ft"])
        if not L or L < 150:
            continue
        hdg = num(r["le_heading_degT"])
        if hdg is None:
            d = re.match(r"\d+", le)
            if not d:
                continue
            hdg = (int(d.group()) * 10 + decl) % 360
        if not he:
            d = re.match(r"(\d+)([LRC]?)", le)
            if d:
                n = (int(d.group(1)) + 18 - 1) % 36 + 1
                he = f"{n:02d}" + {"L": "R", "R": "L", "C": "C"}.get(d.group(2), "")
        rws.append([le, he, round(hdg, 1), round(L * 0.3048), 1 if PAVED.search(r["surface"] or "") else 0])
    return [ident, sigla, nome, round(lat, 5), round(lon, 5), int(elev) if elev is not None else None, rws, kind]


def main(argv):
    data = None
    if "--data" in argv:
        i = argv.index("--data"); data = argv[i + 1]; del argv[i:i + 2]
    if len(argv) < 2:
        print(__doc__); return 2
    cart, usc = Path(argv[0]), Path(argv[1])
    usc.mkdir(parents=True, exist_ok=True)
    piste = {}
    for r in csv.DictReader(open(cart / "runways.csv", encoding="utf-8")):
        piste.setdefault(r["airport_ident"], []).append(r)
    campi = {cc: [] for cc in PAESI}
    for a in csv.DictReader(open(cart / "airports.csv", encoding="utf-8")):
        cc = a["iso_country"]
        if cc in PAESI and a["type"] in TIPI:
            f = campo(a, piste, PAESI[cc][1], PAESI[cc][2])
            if f:
                campi[cc].append(f)
    di = {f[0]: cc for cc, l in campi.items() for f in l}
    freq = {cc: {} for cc in PAESI}
    fq = cart / "airport-frequencies.csv"
    if fq.exists():
        for r in csv.DictReader(open(fq, encoding="utf-8")):
            cc = di.get(r["airport_ident"])
            if not cc:
                continue
            try:
                mhz = float(r["frequency_mhz"])
            except ValueError:
                continue
            if not 118.0 <= mhz <= 136.975:
                continue
            v = [(r["type"] or "").strip().upper()[:6] or "FREQ", re.sub(r"\s+", " ", (r["description"] or "").strip())[:40], round(mhz, 3)]
            l = freq[cc].setdefault(r["airport_ident"], [])
            if v not in l:
                l.append(v)
    indice = []
    for cc, (nome, _, _) in PAESI.items():
        l = sorted(campi[cc], key=lambda f: f[0])
        if not l:
            print("ATTENZIONE: nessun campo per", cc); continue
        for v in freq[cc].values():
            v.sort(key=lambda x: (ORDINE.index(x[0]) if x[0] in ORDINE else 50, x[2]))
        testo = json.dumps({"paese": cc, "nome": nome, "fatto": data, "fonte": "OurAirports (pubblico dominio). Dati della comunità: da verificare su AIP e carta prima del volo.",
                            "campi": l, "freq": dict(sorted(freq[cc].items()))}, ensure_ascii=False, separators=(",", ":"))
        (usc / f"{cc.lower()}.json").write_text(testo, encoding="utf-8")
        from collections import Counter
        indice.append({"paese": cc, "nome": nome, "file": f"{cc.lower()}.json", "campi": len(l), "con_piste": sum(1 for f in l if f[6]), "con_frequenze": len(freq[cc]),
                       "tipi": dict(Counter(f[7] for f in l)), "byte": len(testo.encode("utf-8")),
                       "riquadro": [min(f[3] for f in l), min(f[4] for f in l), max(f[3] for f in l), max(f[4] for f in l)],
                       "spazi_openaip": f"{cc.lower()}_asp_v2.txt"})
        print(f"{nome:10s} {len(l):5d} campi · {indice[-1]['con_piste']:5d} con piste · {len(freq[cc]):4d} con frequenze · {indice[-1]['byte'] // 1024:4d} kB")
    (usc / "indice.json").write_text(json.dumps({"fatto": data, "paesi": indice}, ensure_ascii=False, indent=1), encoding="utf-8")
    return 0 if indice else 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
