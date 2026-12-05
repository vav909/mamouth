#!/usr/bin/env python3
"""Synchronise le site avec TeamCal : génère events.js (événements PUBLICS).

Usage :  python sync-calendrier.py
Source du calendrier, par ordre de priorité :
  1. variable d'environnement TEAMCAL_URL   (GitHub Actions / hébergeur)
  2. fichier teamcal-url.txt                (poste local, jamais publié)
  3. fichier mamouth.ics                    (export manuel, secours)

- La date vient du calendrier ; l'heure de début de set, le lieu et le texte public
  viennent de evenements-public.json (rien de privé ne sort : ni téléphones,
  ni compositions, ni consignes de parking).
- Un événement absent du JSON est publié avec une version automatique prudente
  (titre + heure du calendrier, pas de description) et signalé ici pour être complété.
- Les événements dont la description commence par ANNULÉ sont ignorés.
"""
import json, os, re, sys, urllib.request
from pathlib import Path

ici = Path(__file__).parent
def charger_calendrier():
    url = os.environ.get("TEAMCAL_URL", "").strip()
    if not url and (ici / "teamcal-url.txt").exists():
        url = (ici / "teamcal-url.txt").read_text(encoding="utf-8").strip()
    if url:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "site-mamouth-sync"})
            with urllib.request.urlopen(req, timeout=30) as r:
                texte = r.read().decode("utf-8")
            if "BEGIN:VCALENDAR" in texte:
                print("Calendrier lu en direct depuis TeamCal")
                return texte
            print("Réponse TeamCal inattendue, on utilise mamouth.ics")
        except Exception as e:
            print(f"TeamCal injoignable ({e}), on utilise mamouth.ics")
    return (ici / "mamouth.ics").read_text(encoding="utf-8")

ics = charger_calendrier()
over = json.loads((ici / "evenements-public.json").read_text(encoding="utf-8"))

# 1) déplier les lignes (une ligne commençant par un espace continue la précédente)
ics = re.sub(r"\r?\n[ \t]", "", ics)

def unescape(t):
    return t.replace("\\n", "\n").replace("\\,", ",").replace("\\;", ";").replace("\\\\", "\\")

events = []
for bloc in re.findall(r"BEGIN:VEVENT(.*?)END:VEVENT", ics, re.S):
    champs = {}
    for ligne in bloc.strip().splitlines():
        if ":" in ligne:
            k, v = ligne.split(":", 1)
            champs[k.split(";")[0]] = v
    d = champs.get("DTSTART", "")
    m = re.match(r"(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})", d)
    if not m:
        continue
    events.append({
        "uid": champs.get("UID", ""),
        "titre": unescape(champs.get("SUMMARY", "")).strip(),
        "desc": unescape(champs.get("DESCRIPTION", "")).strip(),
        "jour": f"{m[1]}-{m[2]}-{m[3]}",
        "heure_cal": f"{m[4]}:{m[5]}",   # heure du RDV dans le calendrier
    })

sortie, a_completer = [], []
for e in sorted(events, key=lambda x: (x["jour"], x["heure_cal"])):
    if re.match(r"\W*ANNUL", e["desc"], re.I):
        continue
    o = over.get(e["uid"])
    if o and o.get("cache"):
        continue
    if o is None:
        a_completer.append(f'{e["jour"]}  {e["titre"]}  (uid {e["uid"]})')
        o = {}
    titre = o.get("titre") or re.sub(r"[^\w' \-àâçéèêëîïôûùüÿœ]", "", e["titre"]).strip().capitalize()
    heure = o["heure"] if "heure" in o else e["heure_cal"]
    item = {
        "date": f'{e["jour"]}T{heure or "09:00"}',
        "titre": titre,
        "lieu": o.get("lieu", ""),
        "desc": o.get("desc", ""),
    }
    if not heure:
        item["sansHeure"] = True
    if o.get("confirme") is False:
        item["aConfirmer"] = True
    sortie.append(item)

(ici / "events.js").write_text(
    "/* Généré par sync-calendrier.py — ne pas modifier à la main */\n"
    "const EVENEMENTS = " + json.dumps(sortie, ensure_ascii=False, indent=1) + ";\n",
    encoding="utf-8")

print(f"{len(sortie)} événements écrits dans events.js")
if a_completer:
    print("\nÀ compléter dans evenements-public.json (publiés en version automatique) :")
    print("\n".join("  - " + x for x in a_completer))
