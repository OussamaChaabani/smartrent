"""Collecte des annonces de location longue durée de Tayara.

Usage, depuis ai-service/ :
    .venv\\Scripts\\python -m scraping.tayara --test
    .venv\\Scripts\\python -m scraping.tayara --max 500 --max-par-gouvernorat 60
    .venv\\Scripts\\python -m scraping.tayara --purge
"""

import sys
from collections import Counter
from datetime import date

from . import common, extract
from .client import PoliteClient

DATA_DIR = common.DATA_DIR
CSV_NAME = "tayara.csv"
STATE_NAME = "tayara_etat.json"
LIST_URL = "https://www.tayara.tn/listing/c/immobilier/{category}/?page={page}"
# Une catégorie est abandonnée après autant de pages sans aucune annonce retenue
MAX_EMPTY_PAGES = 15
# Annonces lues par « --test », réparties entre les catégories
TEST_SAMPLE = {"appartements": 2, "maisons-et-villas": 2, "colocations": 1}


def ad_id(link):
    return link.rstrip("/").rsplit("/", 1)[-1]


class Store(common.Store):
    def __init__(self, directory):
        super().__init__(directory, CSV_NAME, STATE_NAME, extract.COLUMNS, ad_id)
        self.pages = {category: self.state.get("pages", {}).get(category, 1) for category in extract.CATEGORIES}
        self.finished = set(self.state.get("terminees", []))

    def extra_state(self):
        return {"pages": self.pages, "terminees": sorted(self.finished)}


def collect(client, store, maximum, per_governorate, today, log=print, rejected=None):
    """Parcourt les catégories à tour de rôle jusqu'au maximum. Renvoie le bilan des abandons."""
    rejected = Counter() if rejected is None else rejected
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
                common.show(row, log)
            else:
                log(f"  Écartée ({reason}) : {hit['link']}")


def purge(directory, confirmed, ask=input, log=print):
    common.purge(directory, (CSV_NAME, STATE_NAME), confirmed, ask, log)


def parse_arguments(argv):
    parser = common.parser("Collecte d'annonces de location Tayara (usage académique).")
    parser.add_argument("--max", type=common.positive, default=500, help="nombre total d'annonces dans le CSV (défaut : 500)")
    parser.add_argument("--max-par-gouvernorat", type=common.natural, default=60, help="0 : sans limite (défaut : 60)")
    return parser.parse_args(argv)


def main(argv=None):
    args = parse_arguments(argv)
    client = PoliteClient()
    return common.run(
        args,
        directory=DATA_DIR,
        names=(CSV_NAME, STATE_NAME),
        test=lambda: run_test(client, date.today()),
        open_store=lambda: Store(DATA_DIR),
        collect=lambda store, rejected: collect(
            client, store, args.max, args.max_par_gouvernorat, date.today(), rejected=rejected),
    )


if __name__ == "__main__":
    sys.exit(main())
