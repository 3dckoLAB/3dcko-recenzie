#!/usr/bin/env python3
"""Stiahne XML export recenzií obchodu z Heureky a uloží z neho verejný reviews.json.

Kľúč sa berie z premennej prostredia HEUREKA_KEY (na GitHube je to Secret),
nikdy nie je v kóde ani vo výstupe. Do JSON-u ide len to, čo sa smie ukázať
na webe: dátum, hodnotenie a text recenzie. Číslo objednávky ani
ID recenzie sa nezverejňujú.

Použitie:
    HEUREKA_KEY=... python3 scripts/build_reviews.py public/reviews.json
    python3 scripts/build_reviews.py public/reviews.json --xml export.xml   # z lokálneho súboru
"""
import argparse
import json
import os
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET

EXPORT_URL = "https://www.heureka.sk/direct/dotaznik/export-review.php?key={key}"
PROFILE_URL = "https://obchody.heureka.sk/3dcko-sk/recenze/"

# Priemer a % odporúčaní sa počítajú rovnako ako na Heureke: z recenzií za
# posledných STATS_DAYS dní. Počet hodnotení je celkový. Ak by za toto obdobie
# nebola žiadna recenzia, použijú sa všetky.
STATS_DAYS = 90

# Výber recenzií do banneru. Výber neovplyvňuje priemer, počet ani % odporúčaní.

# Koľko recenzií ide do JSON-u (banner ich ukazuje v pomaly sa posúvajúcom páse).
MAX_REVIEWS = 16
# Toľko recenzií musí byť v banneri vždy. Ak ich prísny výber nájde menej,
# doplnia sa z mierneho výberu (nižšie).
MIN_REVIEWS = 10
# Najnižšie hodnotenie recenzie, ktorá sa môže ukázať (5 = len plný počet hviezdičiek).
MIN_RATING = 5
# Ukázať len recenzie, kde zákazník obchod odporúča.
ONLY_RECOMMENDED = True
# Text musí mať aspoň toľko znakov a slov (aby to bola aspoň jedna celá veta,
# nie len „Spokojnosť“ či „Rýchle dodanie“).
MIN_TEXT_CHARS = 50
MIN_TEXT_WORDS = 8
# Mierny výber na doplnenie do MIN_REVIEWS. Negatívne recenzie sa nedoplnia nikdy.
FALLBACK_MIN_RATING = 4.5
FALLBACK_MIN_TEXT_CHARS = 30
FALLBACK_MIN_TEXT_WORDS = 5


def clean(text):
    return " ".join((text or "").split())


def load_xml(args):
    if args.xml:
        with open(args.xml, "rb") as f:
            return f.read()
    key = os.environ.get("HEUREKA_KEY", "").strip()
    if not key:
        sys.exit("Chýba HEUREKA_KEY.")
    req = urllib.request.Request(
        EXPORT_URL.format(key=key),
        headers={"User-Agent": "reviews-export-bot/1.0"},
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


def build(raw):
    root = ET.fromstring(raw)
    items = root.findall("review")
    if not items:
        sys.exit("Export neobsahuje žiadne recenzie, nič neprepisujem.")

    all_stats, best, fallback = [], [], []
    for r in items:
        try:
            rating = float(r.findtext("total_rating")) if r.findtext("total_rating") else None
            date = int(r.findtext("unix_timestamp") or 0)
        except ValueError:
            continue  # poškodený záznam v exporte preskočíme
        recommended = r.findtext("recommends") == "1"
        all_stats.append((date, rating, recommended))

        # Zhrnutie alebo výhody – podľa toho, čo je dlhšie.
        text = max(clean(r.findtext("summary")), clean(r.findtext("pros")), key=len)
        if rating is None or (ONLY_RECOMMENDED and not recommended):
            continue
        item = {"date": date, "rating": rating, "text": text}
        words = len(text.split())
        if rating >= MIN_RATING and len(text) >= MIN_TEXT_CHARS and words >= MIN_TEXT_WORDS:
            best.append(item)
        elif (rating >= FALLBACK_MIN_RATING and len(text) >= FALLBACK_MIN_TEXT_CHARS
                and words >= FALLBACK_MIN_TEXT_WORDS):
            fallback.append(item)

    newest = lambda x: x["date"]
    best.sort(key=newest, reverse=True)
    fallback.sort(key=newest, reverse=True)
    reviews = best[:MAX_REVIEWS]
    if len(reviews) < MIN_REVIEWS:
        reviews += fallback[:MIN_REVIEWS - len(reviews)]
        reviews.sort(key=newest, reverse=True)

    since = time.time() - STATS_DAYS * 86400
    window = [s for s in all_stats if s[0] >= since] or all_stats
    ratings = [s[1] for s in window if s[1] is not None]
    average = sum(ratings) / len(ratings) if ratings else 0
    recommend_pct = 100 * sum(1 for s in window if s[2]) / len(window)

    return {
        "updated": int(time.time()),
        "profileUrl": PROFILE_URL,
        "stats": {
            "count": len(items),
            "average": round(average, 1),
            "recommendPct": round(recommend_pct),
            "statsDays": STATS_DAYS,
        },
        "reviews": reviews[:MAX_REVIEWS],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--xml", help="načítať export z lokálneho súboru namiesto Heureky")
    args = ap.parse_args()

    data = build(load_xml(args))
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    s = data["stats"]
    print(f"OK: {s['count']} recenzií, priemer {s['average']}, odporúča {s['recommendPct']} %, "
          f"do banneru {len(data['reviews'])} vybraných recenzií.")


if __name__ == "__main__":
    main()
