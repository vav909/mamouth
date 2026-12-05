#!/usr/bin/env python3
"""Génère maquette-site.svg : la page entière en un seul SVG (1440 px de large),
à importer dans Figma (glisser-déposer). Chaque section est un groupe nommé.

Usage :  python export-maquette.py
"""
import json, re
from datetime import datetime
from html import escape
from pathlib import Path

ici = Path(__file__).parent
LOGO = json.loads(re.search(r"const LOGO = (.*);\s*$", (ici / "logo.js").read_text(encoding="utf-8"), re.S).group(1))
EVTS = json.loads(re.search(r"const EVENEMENTS = (.*);\s*$", (ici / "events.js").read_text(encoding="utf-8"), re.S).group(1))

W = 1440
NAVY, BLUE, YEL, WHITE, SAND, INK = "#000e94", "#0028f8", "#fff038", "#ffffff", "#e9edff", "#081058"
MONT, ROBO = "Montserrat, sans-serif", "Roboto, sans-serif"
out = []
def add(s): out.append(s)

def text(x, y, s, size=18, weight=400, fill=INK, fam=ROBO, anchor="start", ls=0, op=None):
    o = f' opacity="{op}"' if op else ""
    l = f' letter-spacing="{ls}"' if ls else ""
    add(f'<text x="{x}" y="{y}" font-family="{fam}" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}"{l}{o}>{escape(s)}</text>')

def para(x, y, s, size=20, width=60, lh=1.55, fill=INK, weight=400):
    words, line, lines = s.split(), "", []
    for w in words:
        if len(line) + len(w) + 1 > width: lines.append(line); line = w
        else: line = (line + " " + w).strip()
    lines.append(line)
    for i, l in enumerate(lines): text(x, y + i * size * lh, l, size, weight, fill)
    return y + len(lines) * size * lh

def rect(x, y, w, h, fill, r=0, extra=""):
    add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" {extra}/>')

def btn(x, y, w, h, label, fill=YEL, color=NAVY, outline=False):
    if outline: add(f'<rect x="{x+1}" y="{y+1}" width="{w-2}" height="{h-2}" rx="{h/2}" fill="none" stroke="{WHITE}" stroke-width="2"/>')
    else:
        rect(x, y + 5, w, h, "#c9b800", h / 2); rect(x, y, w, h, fill, h / 2)
    text(x + w / 2, y + h / 2 + 7, label, 20, 800, color, ROBO, "middle")

def title(x, y, s, fill=NAVY, accent=None):
    text(x, y, s.upper(), 56, 800, fill, MONT)

def group(name): add(f'<g id="{name}">')
def end(): add("</g>")

def shapes(sh, fill=None):
    for s in sh:
        f = fill or s.get("fill") or "#000"
        eo = ' fill-rule="evenodd"' if s.get("eo") else ""
        add(f'<path d="{s["d"]}" fill="{f}"{eo}/>')

def musicians(ox, oy, sc, tight=True):
    order = sorted(range(len(LOGO["persos"])), key=lambda i: (i % 2, i))
    for i in order:
        P = LOGO["persos"][i]; cx = 70 + i * 86; base = 262 if i % 2 else 178
        x = ox + (cx - P["w"] * .8 / 2) * sc; y = oy + (base - P["h"] * .8) * sc
        group("musicien-" + P["id"])
        add(f'<g transform="translate({x:.1f} {y:.1f}) scale({.8*sc:.3f})">'); shapes(P["shapes"]); add("</g>"); end()

def wordmark(ox, oy, k):
    Wd, T = LOGO["word"], LOGO["tag"]
    group("logo-MAMOUTH")
    add(f'<g transform="translate({ox} {oy}) scale({k}) translate({-Wd["x"]} {-Wd["y"]})">'); shapes(Wd["letters"], WHITE); add("</g>"); end()
    group("logo-baseline")
    add(f'<g transform="translate({ox} {oy + Wd["h"]*k + 26}) scale({k}) translate({-Wd["x"]} {-T["y"]})">'); shapes(T["shapes"], WHITE); add("</g>"); end()

def elephant(x, y, h, fill=WHITE):
    E = LOGO["elephant"]; k = h / E["h"]
    group("logo-elephant")
    add(f'<g transform="translate({x} {y}) scale({k:.3f}) translate({-E["x"]} {-E["y"]})">'); shapes(E["shapes"], fill); add("</g>"); end()

y = 0
# ================= HERO =================
group("01-accueil")
rect(0, 0, W, 940, NAVY)
group("navigation")
elephant(36, 22, 38); text(86, 50, "MAMOUTH", 24, 800, WHITE, MONT)
add(f'<circle cx="1380" cy="40" r="23" fill="{YEL}"/>')
for dy in (-7, 0, 7): rect(1368, 40 + dy - 1.5, 24, 3, NAVY, 1.5)
end()
sc = 1.14
musicians(150, 150, sc)
ox = 150 + (1000 - LOGO["word"]["w"] * 7.6) / 2 * sc
wordmark(round(ox, 1), 150 + 310 * sc, round(7.6 * sc, 3))
group("boutons")
btn(488, 760, 270, 62, "🎺  Fais du bruit !"); btn(786, 760, 200, 62, "Voir les dates", outline=True, color=WHITE)
end()
text(W / 2, 880, "Psst… chatouillez le mammouth, il cache des surprises sous ses défenses 🦣", 17, 400, WHITE, ROBO, "middle", 0, .7)
end()

# ================= BANDEAU =================
group("02-bandeau")
add(f'<g transform="rotate(-1 720 970)">'); rect(-20, 940, W + 40, 56, YEL)
text(W / 2, 978, "🎺 CUIVRES   🥁 PERCUS   🎷 BONNE HUMEUR   🦣 MAMMOUTH   🍻 APÉRO   🎶 BAL", 22, 800, NAVY, MONT, "middle"); add("</g>"); end()

# ================= LA FANFARE =================
group("03-la-fanfare")
rect(0, 1000, W, 640, WHITE)
title(170, 1085, "Une fanfare")
title(170, 1145, "préhistoriquement joyeuse")
para(170, 1210, "Mamouth, c'est une bande de musiciens qui jouent fort, juste (ou presque) et surtout ensemble. Née au cœur des bois, la fanfare fait vibrer les places, les fêtes de village, les mariages et les apéros qui s'éternisent.", 22, 70)
rect(170, 1352, 1100, 44, "#fffbd0", 8); rect(170, 1352, 5, 44, YEL); text(190, 1380, "✏️ À remplacer par votre vraie histoire : année de création, nombre de musiciens, répertoire…", 16, 400, INK)
for i, (n, l) in enumerate([("15", "musiciens"), ("40", "concerts par an"), ("2021", "année de naissance"), ("999", "verres levés")]):
    x = 170 + i * 280
    rect(x, 1440, 255, 150, NAVY, 20); text(x + 127, 1518, n, 52, 800, YEL, MONT, "middle"); text(x + 127, 1558, l, 17, 400, WHITE, ROBO, "middle")
end()

# ================= ÉVÉNEMENTS =================
group("04-evenements")
rect(0, 1640, W, 820, SAND)
title(170, 1750, "Où nous trouver")
now = datetime.now()
fut = [e for e in EVTS if datetime.fromisoformat(e["date"]) >= now][:3]
if fut:
    n = fut[0]; d = datetime.fromisoformat(n["date"]) - now
    rect(170, 1790, 1100, 190, BLUE, 24)
    text(210, 1838, "Prochain concert", 17, 400, WHITE, ROBO, "start", 0, .85)
    text(210, 1880, f'{n["titre"]} — {n["lieu"]}', 30, 800, WHITE, MONT)
    for i, (v, l) in enumerate([(d.days, "JOURS"), (d.seconds // 3600, "HEURES"), (d.seconds % 3600 // 60, "MIN"), (d.seconds % 60, "SEC")]):
        x = 210 + i * 100
        rect(x, 1904, 86, 56, "#0a1fc0", 12); text(x + 43, 1938, str(v), 26, 800, WHITE, MONT, "middle"); text(x + 43, 1954, l, 10, 400, WHITE, ROBO, "middle", 1)
rect(170, 2010, 100, 40, NAVY, 20); text(220, 2036, "À venir", 16, 800, WHITE, ROBO, "middle")
add(f'<rect x="282" y="2011" width="98" height="38" rx="19" fill="none" stroke="{NAVY}" stroke-width="2"/>'); text(331, 2036, "Passés", 16, 800, NAVY, ROBO, "middle")
mois = ["JAN", "FÉV", "MAR", "AVR", "MAI", "JUN", "JUL", "AOÛ", "SEP", "OCT", "NOV", "DÉC"]
for i, e in enumerate(fut):
    dt = datetime.fromisoformat(e["date"]); y0 = 2080 + i * 112
    rect(170, y0, 1100, 98, WHITE, 20); rect(186, y0 + 14, 74, 70, NAVY, 14)
    text(223, y0 + 52, str(dt.day), 30, 800, YEL, MONT, "middle"); text(223, y0 + 72, f"{mois[dt.month-1]} {dt.year}", 11, 800, WHITE, ROBO, "middle")
    hh = "" if e.get("sansHeure") else f' · {dt.hour:02d}h{dt.minute:02d}'
    text(284, y0 + 38, e["titre"].upper(), 20, 800, NAVY, MONT)
    text(284, y0 + 62, "📍 " + (e["lieu"] or "") + hh, 16, 800, BLUE)
    text(284, y0 + 84, e.get("desc", "")[:110], 15, 400, INK)
end()

# ================= PHOTOS =================
group("05-photos")
rect(0, 2460, W, 760, WHITE)
title(170, 2570, "Instants volés")
for i, l in enumerate(["tout", "concert", "défilé", "coulisses"]):
    x = 170 + i * 120
    if i == 0: rect(x, 2600, 100, 40, NAVY, 20); text(x + 50, 2626, l, 16, 800, WHITE, ROBO, "middle")
    else: add(f'<rect x="{x+1}" y="2601" width="98" height="38" rx="19" fill="none" stroke="{NAVY}" stroke-width="2"/>'); text(x + 50, 2626, l, 16, 800, NAVY, ROBO, "middle")
shades = ["#0028f8", "#0a1fc0", "#2f4bff", "#000e94", "#1a35e0", "#0020c8"]
hs = [210, 270, 240, 210, 270, 210, 240, 270]
cols = [0, 0, 0, 0]
xs = [170 + c * 280 for c in range(4)]; ys = [2670] * 4
for i, h in enumerate(hs):
    c = i % 4
    rect(xs[c], ys[c], 260, h, shades[i % 6], 20); text(xs[c] + 130, ys[c] + h / 2, "📷", 40, 400, WHITE, ROBO, "middle")
    text(xs[c] + 130, ys[c] + h / 2 + 32, f"photo {i+1}", 15, 800, WHITE, ROBO, "middle"); ys[c] += h + 14
end()

# ================= VIDÉOS =================
group("06-videos")
rect(0, 3220, W, 520, SAND)
title(170, 3330, "En live")
for i, t in enumerate(["Concert d'été — extrait", "Défilé du carnaval", "Répétition (version bordélique)"]):
    x = 170 + i * 372
    rect(x, 3370, 350, 300, NAVY, 20); rect(x, 3370, 350, 197, "#0a1fc0", 20); rect(x, 3500, 350, 67, "#0a1fc0")
    add(f'<circle cx="{x+175}" cy="3468" r="35" fill="{YEL}"/><path d="M{x+165} {3450} L{x+194} {3468} L{x+165} {3486} Z" fill="{NAVY}"/>')
    text(x + 20, 3618, t, 18, 800, WHITE)
end()

# ================= AMIS =================
group("07-amis")
rect(0, 3740, W, 520, WHITE)
title(170, 3850, "Nos amis")
for i, (e, n, d) in enumerate([("🎺", "La Fanfare des Copains", "Nos voisins qui sonnent trop fort."), ("🎷", "Brass Band du Coin", "Du cuivre, du groove, du pastis."), ("🍻", "Le Bar de la Gare", "Notre QG d'après-répète."), ("🥁", "Association Tape-Tambour", "Percussions et folie douce.")]):
    x = 170 + i * 280
    rect(x, 3900, 260, 250, NAVY, 20); text(x + 28, 3980, e, 52, 400, WHITE); text(x + 28, 4040, n.upper(), 16, 800, YEL, MONT); text(x + 28, 4072, d, 16, 400, WHITE)
end()

# ================= À VOUS DE JOUER =================
group("08-a-vous-de-jouer")
rect(0, 4260, W, 560, SAND)
title(170, 4370, "À vous de jouer !")
text(170, 4414, "Cliquez sur les pistons ou utilisez votre clavier : Q S D F G H J K", 18, 400, INK)
notes = ["Sol", "La", "Do", "Ré", "Mi", "Sol", "La", "Do"]; keys = "QSDFGHJK"
for i in range(8):
    x = 170 + (i % 4) * 170; y0 = 4450 + (i // 4) * 170; yel = i % 2 == 0
    rect(x, y0 + 8, 150, 150, "#00000033", 28); rect(x, y0, 150, 150, YEL if yel else BLUE, 28)
    text(x + 75, y0 + 82, notes[i], 30, 800, NAVY if yel else WHITE, MONT, "middle"); text(x + 75, y0 + 108, keys[i], 14, 800, NAVY if yel else WHITE, ROBO, "middle")
end()

# ================= CONTACT =================
group("09-contact")
rect(0, 4820, W, 560, WHITE)
title(170, 4930, "On joue chez vous ?")
text(170, 4978, "Mariage, anniversaire, inauguration, fête de quartier… Écrivez-nous !", 20, 400, INK)
for i, (ph, h) in enumerate([("Votre nom", 56), ("Type d'événement et date", 56), ("Votre message", 130)]):
    y0 = 5010 + [0, 72, 144][i]
    add(f'<rect x="170" y="{y0}" width="560" height="{h}" rx="14" fill="{WHITE}" stroke="{NAVY}" stroke-width="2"/>'); text(190, y0 + 35, ph, 18, 400, "#8890b8")
btn(170, 5300, 200, 58, "Envoyer ✉️")
for i, (t, w) in enumerate([("Facebook", 150), ("Instagram", 150), ("contact@fanfaremamouth.fr", 320)]):
    x = 800 + [0, 170, 340][i] - (0 if i < 2 else 0)
for i, (t, w, x, y0) in enumerate([("Facebook", 150, 800, 5030), ("Instagram", 150, 970, 5030), ("contact@fanfaremamouth.fr", 320, 800, 5090)]):
    rect(x, y0, w, 46, NAVY, 23); text(x + w / 2, y0 + 29, t, 16, 800, WHITE, ROBO, "middle")
end()

# ================= PIED DE PAGE =================
group("10-pied-de-page")
rect(0, 5380, W, 100, NAVY)
text(W / 2, 5436, "🦣 Fanfare Mamouth © 2026 — Faits avec du cuivre et de l'amour.", 16, 400, WHITE, ROBO, "middle")
end()

H = 5480
svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">\n'
       f'<title>Mamouth — maquette de la page</title>\n' + "\n".join(out) + "\n</svg>\n")
(ici / "maquette-site.svg").write_text(svg, encoding="utf-8")
print(f"maquette-site.svg : {W}x{H}, {len(svg)//1024} Ko")
