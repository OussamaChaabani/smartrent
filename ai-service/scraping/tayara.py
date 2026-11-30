"""Collecte des annonces de location longue durée de Tayara.

Usage, depuis ai-service/ :
    .venv\\Scripts\\python -m scraping.tayara --test
    .venv\\Scripts\\python -m scraping.tayara --max 500 --max-par-gouvernorat 60
    .venv\\Scripts\\python -m scraping.tayara --purge
"""

import argparse
import csv
import json
import os
import sys
from collections import Counter
from datetime import date
from pathlib import Path

from . import extract
from .client import PoliteClient, Stop

DATA_DIR = Path(__file__).resolve().parents[1] / "data" / "raw"
CSV_NAME = "tayara.csv"
STATE_NAME = "tayara_etat.json"
LIST_URL = "https://www.tayara.tn/listing/c/immobilier/{category}/?page={page}"
# Une catégorie est abandonnée après autant de pages sans aucune annonce retenue
MAX_EMPTY_PAGES = 15
# Annonces lues par « --test », réparties entre les catégories
TEST_SAMPLE = {"appartements": 2, "maisons-et-villas": 2, "colocations": 1}


def ad_id(link):
    return link.rstrip("/").rsplit("/", 1)[-1]


class Store:
    """CSV écrit ligne par ligne et état de reprise."""

    def __init__(self, directory):
        self.csv_path = Path(directory) / CSV_NAME
        self.state_path = Path(directory) / STATE_NAME
        state = json.loads(self.state_path.read_text(encoding="utf-8")) if self.state_path.exists() else {}
        self.seen = set(state.get("vues", []))
        self.pages = {category: state.get("pages", {}).get(category, 1) for category in extract.CATEGORIES}
        self.finished = set(state.get("terminees", []))
        self.total = 0
        self.by_governorate = Counter()
        # Le CSV fait foi : il compte même si l'arrêt a précédé l'enregistrement de l'état
        if self.csv_path.exists():
            with self.csv_path.open(encoding="utf-8-sig", newline="") as file:
                for row in csv.DictReader(file):
                    self.seen.add(ad_id(row["Lien de l'annonce"]))
                    self.total += 1
                    self.by_governorate[row["Gouvernorat"]] += 1

    def add(self, row):
        self.csv_path.parent.mkdir(parents=True, exist_ok=True)
        new = not self.csv_path.exists()
        # « utf-8-sig » : accents lisibles dans Excel et Google Sheets
        with self.csv_path.open("a", encoding="utf-8-sig" if new else "utf-8", newline="") as file:
            writer = csv.DictWriter(file, fieldnames=extract.COLUMNS)
            if new:
                writer.writeheader()
            writer.writerow(row)
        self.total += 1
        self.by_governorate[row["Gouvernorat"]] += 1

    def save(self):
        self.state_path.parent.mkdir(parents=True, exist_ok=True)
        state = {"vues": sorted(self.seen), "pages": self.pages, "terminees": sorted(self.finished)}
        temporary = self.state_path.with_suffix(".tmp")
        temporary.write_text(json.dumps(state), encoding="utf-8")
        os.replace(temporary, self.state_path)


def collect(client, store, maximum, per_governorate, today, log=print):
    """Parcourt les catégories à tour de rôle jusqu'au maximum. Renvoie le bilan des abandons."""
    rejected = Counter()
    empty_pages = Counter()
    full = lambda governorate: per_governorate and governorate and store.by_governorate[governorate] >= per_governorate

    while store.total < maximum:
        active = [c for c in extract.CATEGORIES if c not in store.finished and empty_pages[c] < MAX_EMPTY_PAGES]
        if not active:
            break
        for category in active:
            if store.total >= maximum:
                break
            page = store.pages[category]
            log(f"{category}, page {page} ({store.total}/{maximum} annonces retenues)")
            html = client.get_page(LIST_URL.format(category=category, page=page))
            hits, new_count = extract.listing_hits(html) if html else ([], 0)
            if not new_count:
                store.finished.add(category)
                store.save()
                continue

            kept = 0
            for hit in hits:
                if store.total >= maximum:
                    break
                if hit["id"] in store.seen:
                    continue
                reason = extract.list_rejection(hit)
                if reason:
                    rejected[reason] += 1
                    store.seen.add(hit["id"])
                    continue
                if full(extract.governorate_name((hit.get("location") or {}).get("governorate"))):
                    # Non marquée comme vue : un quota plus large pourra la reprendre
                    rejected["quota du gouvernorat atteint"] += 1
                    continue
                detail = client.get_page(hit["link"])
                ad = extract.ad_details(detail) if detail else None
                row, reason = extract.judge(ad, category, hit["link"], today)
                if row and full(row["Gouvernorat"]):
                    rejected["quota du gouvernorat atteint"] += 1
                    continue
                if row:
                    store.add(row)
                    kept += 1
                else:
                    rejected[reason] += 1
                store.seen.add(hit["id"])
                store.save()

            empty_pages[category] = 0 if kept else empty_pages[category] + 1
            # La page n'est dépassée que si elle a été parcourue en entier
            if store.total < maximum:
                store.pages[category] = page + 1
            store.save()
    return rejected


def run_test(client, today, log=print):
    """Lit 5 annonces et affiche le résultat, sans rien écrire."""
    for category, count in TEST_SAMPLE.items():
        html = client.get_page(LIST_URL.format(category=category, page=1))
        hits, _ = extract.listing_hits(html) if html else ([], 0)
        candidates = [hit for hit in hits if not extract.list_rejection(hit)][:count]
        log(f"\n=== {category} : {len(hits)} annonces sur la page, {len(candidates)} lue(s) ===")
        for hit in candidates:
            detail = client.get_page(hit["link"])
            row, reason = extract.judge(extract.ad_details(detail) if detail else None, category, hit["link"], today)
            log("")
            if row:
                for column, value in row.items():
                    log(f"  {column:<24} {value}")
            else:
                log(f"  Écartée ({reason}) : {hit['link']}")


def purge(directory, confirmed, ask=input, log=print):
    paths = [Path(directory) / name for name in (CSV_NAME, STATE_NAME)]
    existing = [path for path in paths if path.exists()]
    if not existing:
        log("Aucune donnée collectée à supprimer.")
        return
    log("Fichiers à supprimer :\n" + "\n".join(f"  {path}" for path in existing))
    if not confirmed and ask("Tapez « oui » pour supprimer : ").strip().lower() != "oui":
        log("Rien n'a été supprimé.")
        return
    for path in existing:
        path.unlink()
    log("Données supprimées. Pensez aussi aux copies faites ailleurs (Google Sheet, exports).")


def positive(value):
    number = int(value)
    if number < 1:
        raise argparse.ArgumentTypeError("doit être au moins 1")
    return number


def natural(value):
    number = int(value)
    if number < 0:
        raise argparse.ArgumentTypeError("ne peut pas être négatif")
    return number


def parse_arguments(argv):
    parser = argparse.ArgumentParser(description="Collecte d'annonces de location Tayara (usage académique).")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--test", action="store_true", help="lit 5 annonces et affiche le résultat, sans rien écrire")
    mode.add_argument("--purge", action="store_true", help="supprime les données collectées")
    parser.add_argument("--max", type=positive, default=500, help="nombre total d'annonces dans le CSV (défaut : 500)")
    parser.add_argument("--max-par-gouvernorat", type=natural, default=60, help="0 : sans limite (défaut : 60)")
    parser.add_argument("--oui", action="store_true", help="avec --purge : supprime sans demander")
    return parser.parse_args(argv)


def main(argv=None):
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    args = parse_arguments(argv)
    if args.purge:
        purge(DATA_DIR, args.oui)
        return 0

    client = PoliteClient()
    store = None if args.test else Store(DATA_DIR)
    rejected = Counter()
    code = 0
    try:
        if args.test:
            run_test(client, date.today())
        else:
            print(f"Reprise : {store.total} annonce(s) déjà dans {store.csv_path}")
            rejected = collect(client, store, args.max, args.max_par_gouvernorat, date.today())
    except Stop as stop:
        print(f"\nARRÊT : {stop}")
        print("Ne relancez pas tout de suite. Si le refus persiste, abandonnez la collecte.")
        code = 2
    except KeyboardInterrupt:
        print("\nInterrompu : la collecte reprendra au même endroit.")
        code = 130
    finally:
        if store:
            store.save()
            print(f"\n{store.total} annonce(s) dans {store.csv_path}")
            for governorate, count in store.by_governorate.most_common():
                print(f"  {governorate or '(gouvernorat inconnu)':<22} {count}")
            if rejected:
                print("Écartées pendant ce lancement : " + ", ".join(f"{k} {v}" for k, v in rejected.most_common()))
    return code


if __name__ == "__main__":
    sys.exit(main())
