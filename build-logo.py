#!/usr/bin/env python3
"""Extrait de LOGO_MAMOUTH.ai les musiciens, les lettres et l'éléphant -> logo.js

Usage :  pip install pymupdf   (une seule fois)
         python build-logo.py

Le .ai doit avoir été enregistré avec « Créer un fichier compatible PDF ».
  Page 1 : la galerie des musiciens (de gauche à droite)
  Page 2 : le logo (éléphant, lettres MAMOUTH, baseline)
Les noms ci-dessous (IDS) servent aux fichiers de sons : sons/<nom>.mp3
"""
import json
from pathlib import Path
import pymupdf

# Noms des musiciens, de gauche à droite dans la galerie — à ajuster si besoin.
IDS = ["tuba", "trompette-1", "flute-1", "batterie", "trompette-2", "flute-2",
       "saxo-bari", "clairon", "saxhorn", "saxo-alto", "trompette-3"]

# Composition d'origine (visuel du site actuel) : centre de chaque musicien relevé
# sur background.png affiché en 800 px de large -> (x, y, profondeur 0 = fond .. 1 = devant)
SHOT = {
    "saxo-alto": (200, 90, .20), "flute-2": (290, 100, .30), "trompette-1": (225, 165, .60),
    "saxhorn": (380, 60, .10), "batterie": (415, 170, .50), "saxo-bari": (320, 180, .70),
    "tuba": (485, 65, .10), "trompette-3": (585, 65, .15), "clairon": (505, 190, .75),
    "trompette-2": (680, 110, .35), "flute-1": (615, 200, .85),
}
STAGE_S = 1.5      # échelle des musiciens sur la scène (1000 unités de large)
STAGE_WY = 426     # position verticale du mot MAMOUTH sur la scène
def to_stage(x, y):   # même repère que le mot MAMOUTH (790 unités de large)
    return 105 + (x - 140) * 1.505, 20 + y * 1.505

ici = Path(__file__).parent
doc = pymupdf.open(ici / "LOGO_MAMOUTH.ai")

def hexa(c):
    return None if c is None else "#%02x%02x%02x" % tuple(round(v * 255) for v in c[:3])

def fmt(v):
    return ("%.2f" % v).rstrip("0").rstrip(".")

def d_of(dr, ox=0.0, oy=0.0):
    out, cur = [], None
    def pt(p): return f"{fmt(p.x - ox)} {fmt(p.y - oy)}"
    def move(p):
        nonlocal cur
        if cur is None or abs(cur.x - p.x) > .01 or abs(cur.y - p.y) > .01:
            out.append(("Z " if cur is not None else "") + "M" + pt(p))
    for it in dr["items"]:
        k = it[0]
        if k == "l":
            move(it[1]); out.append("L" + pt(it[2])); cur = it[2]
        elif k == "c":
            move(it[1]); out.append("C" + pt(it[2]) + " " + pt(it[3]) + " " + pt(it[4])); cur = it[4]
        elif k == "re":
            r = it[1]
            out.append(f"M{fmt(r.x0-ox)} {fmt(r.y0-oy)}H{fmt(r.x1-ox)}V{fmt(r.y1-oy)}H{fmt(r.x0-ox)}Z"); cur = None
        elif k == "qu":
            q = it[1]
            out.append("M" + pt(q.ul) + "L" + pt(q.ur) + "L" + pt(q.lr) + "L" + pt(q.ll) + "Z"); cur = None
    out.append("Z")
    return "".join(out)

def shape(dr, ox=0.0, oy=0.0):
    s = {"d": d_of(dr, ox, oy), "fill": hexa(dr.get("fill"))}
    if dr.get("even_odd"): s["eo"] = 1
    if dr.get("color") is not None and dr.get("width"):
        s["stroke"] = hexa(dr["color"]); s["sw"] = round(dr["width"], 2)
    return s

# ---------- Page 1 : musiciens ----------
dr = doc[0].get_drawings()
boxes = [pymupdf.Rect(x["rect"]) for x in dr]
par = list(range(len(dr)))
def find(a):
    while par[a] != a:
        par[a] = par[par[a]]; a = par[a]
    return a
for i in range(len(dr)):
    for j in range(i + 1, len(dr)):
        if boxes[i].intersects(boxes[j]):
            par[find(i)] = find(j)
groups = {}
for i in range(len(dr)):
    groups.setdefault(find(i), []).append(i)
clusters = []
for ids in groups.values():
    r = pymupdf.Rect()
    for i in ids: r |= boxes[i]
    if r.width * r.height > 30:          # ignore les points parasites
        clusters.append((r, ids))
clusters.sort(key=lambda c: c[0].x0)

persos = []
for n, (r, ids) in enumerate(clusters):
    pid = IDS[n] if n < len(IDS) else f"perso-{n+1}"
    sx, sy, z = SHOT.get(pid, (400, 150, .5))
    X, Y = to_stage(sx, sy)
    persos.append({"id": pid, "w": round(r.width, 1), "h": round(r.height, 1),
                   "cx": round(X, 1), "cy": round(Y, 1), "z": z,
                   "shapes": [shape(dr[i], r.x0, r.y0) for i in sorted(ids)]})

# ---------- Page 2 : logo ----------
dr2 = doc[1].get_drawings()
letters, tagline, eleph = [], [], []
for x in dr2:
    r = x["rect"]
    if 118 <= r.y0 <= 123 and r.height > 10 and r.width < 25: letters.append(x)
    elif 135 <= r.y0 <= 139 and r.height < 8: tagline.append(x)
    else: eleph.append(x)
letters.sort(key=lambda x: x["rect"].x0)
tagline.sort(key=lambda x: x["rect"].x0)
def box(lst):
    r = pymupdf.Rect()
    for x in lst: r |= pymupdf.Rect(x["rect"])
    return r
bw = box(letters)
logo = {
  "word": {"x": round(bw.x0, 2), "y": round(bw.y0, 2), "w": round(bw.width, 2), "h": round(bw.height, 2),
           "letters": [shape(x) for x in letters]},
  "tag": {"shapes": [shape(x) for x in tagline], "y": round(box(tagline).y0, 2), "h": round(box(tagline).height, 2)},
  "elephant": {"x": round(box(eleph).x0, 2), "y": round(box(eleph).y0, 2),
               "w": round(box(eleph).width, 2), "h": round(box(eleph).height, 2),
               "shapes": [shape(x) for x in eleph]},
}

(ici / "logo.js").write_text(
    "/* Généré par build-logo.py depuis LOGO_MAMOUTH.ai — ne pas modifier à la main */\n"
    "const LOGO = " + json.dumps({"stage": {"S": STAGE_S, "wy": STAGE_WY}, "persos": persos, **logo}, ensure_ascii=False, separators=(",", ":")) + ";\n",
    encoding="utf-8")
print(f"{len(persos)} musiciens, {len(logo['word']['letters'])} lettres, {len(logo['tag']['shapes'])} signes de baseline -> logo.js")
print("Musiciens :", ", ".join(p["id"] for p in persos))
