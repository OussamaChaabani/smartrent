"""Nettoyage reproductible. Aucune valeur manquante n'est inventée, aucun loyer recalculé.

Usage, depuis ai-service/ :
    .venv\\Scripts\\python -m preparation.clean

Résultats dans data/clean/ (ignoré par Git) : dataset.csv et ecartees.csv, avec le motif.
"""

import csv
import json
import os
import statistics
import sys
from collections import Counter
from pathlib import Path

from . import districts, load

ROOT = Path(__file__).resolve().parents[1]
RAW_DIR = ROOT / "data" / "raw"
CLEAN_DIR = ROOT / "data" / "clean"
DATASET_NAME, REJECTED_NAME, SUMMARY_NAME = "dataset.csv", "ecartees.csv", "bilan.json"

SURFACE_BOUNDS = (15, 500)
# Loyer au m² accepté. Sous le plancher, la surface d'une maison inclut probablement le terrain :
# elle est vidée au lieu d'écarter la ligne
M2_BOUNDS = (3, 60)
# Part probable : plusieurs occupants et loyer sous cette fraction de la médiane comparable
SHARE_RATIO = 0.5
MIN_COMPARABLES = 5
# En dessous, aucune estimation ne sera proposée pour le gouvernorat (à confirmer en 5B)
MIN_PER_GOVERNORATE = 30

EXCLUDED_TYPES = ("colocation", "foyer")
NO_GOVERNORATE = "gouvernorat inconnu"
SHARED_HOUSING = "colocation ou foyer"
OLD_RENT = "loyer de 2024 ou avant"
NO_RENT = "loyer absent"
M2_REASON = "loyer au m² hors bornes"
SHARE_REASON = "part par personne probable"

SURFACE_CLEARED = "surface hors bornes vidée"
STUDIO_CLEARED = "pièces d'un studio vidées"
LAND_CLEARED = "surface d'une maison sous le plancher au m² vidée"

COLUMNS = [
    "origine", "source", "nature_prix", "gouvernorat", "quartier", "type", "pieces", "surface", "etage",
    "meuble", "parking", "climatisation", "chauffage", "ascenseur", "annee", "mois", "loyer",
]
REJECTED_COLUMNS = ["motif", "detail", *COLUMNS, "occupants"]


def first_rejection(record):
    """Motif d'écart propre à la ligne, sinon None."""
    if not record["gouvernorat"]:
        return NO_GOVERNORATE
    if record["type"] in EXCLUDED_TYPES:
        return SHARED_HOUSING
    if record["ancien"]:
        return OLD_RENT
    if not record["loyer"] or record["loyer"] <= 0:
        return NO_RENT
    return None


def correct(record, corrections):
    """Vide les valeurs impossibles ; la ligne est gardée."""
    surface = record["surface"]
    if surface is not None and not SURFACE_BOUNDS[0] <= surface <= SURFACE_BOUNDS[1]:
        record["surface"] = None
        corrections[SURFACE_CLEARED] += 1
    if record["type"] == "maison" and record["surface"] and record["loyer"] / record["surface"] < M2_BOUNDS[0]:
        record["surface"] = None
        corrections[LAND_CLEARED] += 1
    # Un studio est un S+0 : « S+1 » ou « S+2 » le contredit
    if record["type"] == "studio" and record["pieces"]:
        record["pieces"] = None
        corrections[STUDIO_CLEARED] += 1


def comparable_key(record):
    key = (record["gouvernorat"], record["type"], record["pieces"])
    return None if record["pieces"] is None else key


def shares(records):
    """{origine: détail} des loyers qui ressemblent à une part par personne."""
    rents = {}
    for record in records:
        rents.setdefault(comparable_key(record), []).append((record["origine"], record["loyer"]))
    found = {}
    for record in records:
        key = comparable_key(record)
        if key is None or (record["occupants"] or 0) < 2:
            continue
        others = [rent for origin, rent in rents[key] if origin != record["origine"]]
        if len(others) < MIN_COMPARABLES:
            continue
        median = statistics.median(others)
        if record["loyer"] < SHARE_RATIO * median:
            found[record["origine"]] = (f"{record['occupants']} occupants, médiane comparable "
                                        f"{median:.0f} DT sur {len(others)} lignes")
    return found


def clean(records):
    """(lignes retenues, [(motif, détail, ligne)], corrections). Les données reçues sont copiées."""
    kept, rejected, corrections = [], [], Counter()
    for original in records:
        record = dict(original)
        reason = first_rejection(record)
        if reason:
            rejected.append((reason, "", record))
            continue
        correct(record, corrections)
        if record["surface"]:
            ratio = record["loyer"] / record["surface"]
            if not M2_BOUNDS[0] <= ratio <= M2_BOUNDS[1]:
                rejected.append((M2_REASON, f"{ratio:.1f} DT/m²", record))
                continue
        kept.append(record)

    found = shares(kept)
    rejected += [(SHARE_REASON, found[r["origine"]], r) for r in kept if r["origine"] in found]
    kept = [record for record in kept if record["origine"] not in found]

    district = districts.harmonize(kept)
    for _, _, record in rejected:
        record["quartier"] = district(record)
    return kept, rejected, corrections


def write_csv(path, columns, rows):
    temporary = path.with_suffix(".tmp")
    with temporary.open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=columns, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)
    os.replace(temporary, path)


def run(raw_directory, clean_directory, log=print):
    records = load.read_all(raw_directory, log)
    kept, rejected, corrections = clean(records)

    directory = Path(clean_directory)
    directory.mkdir(parents=True, exist_ok=True)
    write_csv(directory / DATASET_NAME, COLUMNS, kept)
    write_csv(directory / REJECTED_NAME, REJECTED_COLUMNS,
              [{"motif": reason, "detail": detail, **record} for reason, detail, record in rejected])
    reasons = Counter(reason for reason, _, _ in rejected)
    summary = {
        "lues": dict(Counter(r["source"] for r in records)),
        "retenues": len(kept),
        "ecartees": dict(reasons.most_common()),
        "corrections": dict(corrections),
    }
    (directory / SUMMARY_NAME).write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")

    log(f"Lignes lues : {len(records)}")
    log(f"Écartées : {len(rejected)}")
    for reason, count in reasons.most_common():
        log(f"  {reason:<32} {count:>4}")
    for correction, count in corrections.items():
        log(f"Corrigé : {correction} : {count}")
    log(f"Lignes retenues : {len(kept)}")
    governorates = Counter(r["gouvernorat"] for r in kept)
    covered = {g: n for g, n in governorates.items() if n >= MIN_PER_GOVERNORATE}
    log(f"Gouvernorats avec {MIN_PER_GOVERNORATE} lignes au moins : {len(covered)} "
        f"({sum(covered.values())} lignes)")
    log(f"Résultats : {directory}")
    return kept, rejected, corrections


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    run(RAW_DIR, CLEAN_DIR)
    return 0


if __name__ == "__main__":
    sys.exit(main())
