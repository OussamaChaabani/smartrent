"""Reprise, suppression des données et ligne de commande communes à tous les sites."""

import argparse
import csv
import json
import os
import sys
from collections import Counter
from pathlib import Path

from .client import Stop

DATA_DIR = Path(__file__).resolve().parents[1] / "data" / "raw"


class Store:
    """CSV écrit ligne par ligne et état de reprise."""

    def __init__(self, directory, csv_name, state_name, columns, ad_id):
        self.csv_path = Path(directory) / csv_name
        self.state_path = Path(directory) / state_name
        self.columns = columns
        self.state = json.loads(self.state_path.read_text(encoding="utf-8")) if self.state_path.exists() else {}
        self.seen = set(self.state.get("vues", []))
        self.total = 0
        self.by_governorate = Counter()
        # Le CSV fait foi : il compte même si l'arrêt a précédé l'enregistrement de l'état
        if self.csv_path.exists():
            with self.csv_path.open(encoding="utf-8-sig", newline="") as file:
                reader = csv.DictReader(file)
                if reader.fieldnames and list(reader.fieldnames) != columns:
                    raise SystemExit(f"Colonnes inattendues dans {self.csv_path} : renommez ou purgez ce fichier.")
                for row in reader:
                    self.seen.add(ad_id(row["Lien de l'annonce"]))
                    self.total += 1
                    self.by_governorate[row["Gouvernorat"]] += 1

    def add(self, row):
        self.csv_path.parent.mkdir(parents=True, exist_ok=True)
        new = not self.csv_path.exists()
        # « utf-8-sig » : accents lisibles dans Excel et Google Sheets
        with self.csv_path.open("a", encoding="utf-8-sig" if new else "utf-8", newline="") as file:
            writer = csv.DictWriter(file, fieldnames=self.columns)
            if new:
                writer.writeheader()
            writer.writerow(row)
        self.total += 1
        self.by_governorate[row["Gouvernorat"]] += 1

    def extra_state(self):
        """Informations de reprise propres à un site."""
        return {}

    def save(self):
        self.state_path.parent.mkdir(parents=True, exist_ok=True)
        state = {"vues": sorted(self.seen), **self.extra_state()}
        temporary = self.state_path.with_suffix(".tmp")
        temporary.write_text(json.dumps(state), encoding="utf-8")
        os.replace(temporary, self.state_path)


def purge(directory, names, confirmed, ask=input, log=print):
    existing = [path for path in (Path(directory) / name for name in names) if path.exists()]
    if not existing:
        log("Aucune donnée collectée à supprimer.")
        return
    log("Fichiers à supprimer :\n" + "\n".join(f"  {path}" for path in existing))
    if not confirmed and ask("Tapez « oui » pour supprimer : ").strip().lower() != "oui":
        log("Rien n'a été supprimé.")
        return
    for path in existing:
        path.unlink()
    log("Données supprimées. Pensez aussi aux copies faites ailleurs (Google Sheet, exports, fichier fusionné).")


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


def parser(description):
    result = argparse.ArgumentParser(description=description)
    mode = result.add_mutually_exclusive_group()
    mode.add_argument("--test", action="store_true", help="lit 5 annonces et affiche le résultat, sans rien écrire")
    mode.add_argument("--purge", action="store_true", help="supprime les données collectées de ce site")
    result.add_argument("--oui", action="store_true", help="avec --purge : supprime sans demander")
    return result


def run(args, *, directory, names, test, open_store, collect):
    """Déroulement commun. `test()`, `open_store()` et `collect(store)` sont propres au site."""
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    if args.purge:
        purge(directory, names, args.oui)
        return 0

    store = None if args.test else open_store()
    # Rempli au fil de la collecte, pour rester affiché après une interruption
    rejected = Counter()
    code = 0
    try:
        if args.test:
            test()
        else:
            print(f"Reprise : {store.total} annonce(s) déjà dans {store.csv_path}")
            collect(store, rejected)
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


def show(row, log=print):
    for column, value in row.items():
        log(f"  {column:<24} {value}")
