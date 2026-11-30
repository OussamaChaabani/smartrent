"""Réunit les annonces des sites et retire les doublons. Aucun accès au réseau.

Usage, depuis ai-service/ :
    .venv\\Scripts\\python -m scraping.dedup

Deux niveaux ; dans les deux cas une seule ligne est gardée, la plus complète :
- « Certain » : même référence d'agence, même gouvernorat, loyers proches à 10 % près ;
- « Probable » : mêmes gouvernorat, type, pièces, loyer et surface, tous renseignés, sans indice
  de différence (quartier, ameublement ou référence).

Les fichiers des sites ne sont pas modifiés. Le formulaire n'est pas lu : il sera fusionné au
nettoyage.
"""

import csv
import os
import re
import sys
from collections import Counter
from pathlib import Path
from urllib.parse import unquote

from . import common, features, immobiliere, tecnocasa

# Valeur de la colonne « Source » écrite par le scraper Tayara
TAYARA = "Tayara"
# Dans l'ordre de préférence quand deux lignes sont aussi complètes l'une que l'autre
SITES = ((tecnocasa.SOURCE, "tecnocasa.csv"), (immobiliere.SOURCE, "immobiliere.csv"), (TAYARA, "tayara.csv"))
RESULT_NAME = "annonces.csv"
REPORT_NAME = "doublons.csv"

CERTAIN, PROBABLE = "Certain", "Probable"
RENT_TOLERANCE = 0.10
MENTION_COLUMN = "Doublon"
RESULT_COLUMNS = [*features.SITE_COLUMNS, MENTION_COLUMN]
REPORT_COLUMNS = [
    "Groupe", "Niveau", "Décision", "Source", "Gouvernorat", "Ville ou quartier",
    "Type de logement", "Nombre de pièces", "Loyer mensuel (DT)", "Surface (m²)", "Meublé",
    "Mois de l'annonce", features.REFERENCE_COLUMN, "Lien de l'annonce",
]
# Colonnes qui décrivent le logement : leur nombre mesure la complétude d'une ligne
DESCRIPTIVE = [
    "Mois de l'annonce", "Gouvernorat", "Ville ou quartier", "Type de logement", "Nombre de pièces",
    "Meublé", "Loyer mensuel (DT)", "Surface (m²)", "Transport < 10 min", *features.EQUIPMENTS, "Étage",
]
# Référence reprise dans l'adresse d'une annonce Tayara : lettres et chiffres collés (« mvl0366 »)
LINK_REFERENCE = re.compile(r"(?<![a-z0-9])([a-z]{2,4})(\d{3,5})(?![a-z0-9])")
# Mots courants de même forme dans une adresse
NOT_LINK_REFERENCES = features.NOT_REFERENCES | {"DE", "RUE", "AIN", "LAC"}


def reference_from_link(link):
    """Référence unique citée dans la partie « titre » d'une adresse Tayara, sinon vide."""
    parts = [part for part in unquote(link).split("/") if part]
    # …/<titre>/<identifiant>/
    if len(parts) < 2:
        return ""
    found = {
        (letters + digits).upper()
        for letters, digits in LINK_REFERENCE.findall(parts[-2].lower())
        if letters.upper() not in NOT_LINK_REFERENCES
    }
    return found.pop() if len(found) == 1 else ""


def _number(value):
    try:
        return float(str(value).replace(",", "."))
    except ValueError:
        return None


def _surface(row):
    """Surface exploitable : « 1 » et les autres valeurs minuscules tiennent lieu de vide."""
    value = _number(row["Surface (m²)"])
    return value if value is not None and value >= features.SURFACE_BOUNDS[0] else None


def completeness(row):
    filled = sum(bool(row[column]) for column in DESCRIPTIVE)
    return filled - (1 if row["Surface (m²)"] and _surface(row) is None else 0)


def read_rows(directory, log=print):
    """Lignes de tous les sites présents, au même format."""
    rows = []
    for source, name in SITES:
        path = Path(directory) / name
        if not path.exists():
            log(f"{name} absent : {source} n'est pas pris en compte.")
            continue
        with path.open(encoding="utf-8-sig", newline="") as file:
            reader = csv.DictReader(file)
            expected = features.COLUMNS if source == TAYARA else features.SITE_COLUMNS
            if list(reader.fieldnames or []) != expected:
                raise SystemExit(f"Colonnes inattendues dans {path}.")
            for row in reader:
                row = {column: row.get(column) or "" for column in features.SITE_COLUMNS}
                row["Source"] = source
                if source == TAYARA:
                    row[features.REFERENCE_COLUMN] = reference_from_link(row["Lien de l'annonce"])
                rows.append(row)
    return rows


def preference(row):
    """Clé de tri : la ligne la plus complète, puis le site préféré, puis la plus récente."""
    month = int(re.sub(r"\D", "", row["Mois de l'annonce"]) or 0)
    order = [source for source, _ in SITES].index(row["Source"])
    return -completeness(row), order, -month, row["Lien de l'annonce"]


def same_reference(a, b):
    reference = a[features.REFERENCE_COLUMN]
    if not reference or reference != b[features.REFERENCE_COLUMN]:
        return False
    if not a["Gouvernorat"] or a["Gouvernorat"] != b["Gouvernorat"]:
        return False
    first, second = _number(a["Loyer mensuel (DT)"]), _number(b["Loyer mensuel (DT)"])
    if first is None or second is None:
        return False
    # Marge infime : 10 % pile reste accepté malgré les arrondis
    return abs(first - second) <= RENT_TOLERANCE * max(first, second) + 1e-9


def likeness(row):
    """Caractéristiques comparées au niveau « Probable », ou None s'il en manque une."""
    key = (
        row["Gouvernorat"], row["Type de logement"], row["Nombre de pièces"],
        _number(row["Loyer mensuel (DT)"]), _surface(row),
    )
    return None if any(value in ("", None) for value in key) else key


def deduplicate(rows):
    """Groupes [(ligne gardée, [(niveau, ligne retirée)])].

    Une ligne rejoint un groupe d'après la ligne gardée : pas de rapprochement en chaîne. Au
    niveau « Probable », elle ne doit en plus différer d'aucune ligne du groupe, pour qu'une
    annonce imprécise ne réunisse pas deux logements distincts.
    """
    groups = []
    for row in sorted(rows, key=preference):
        key = likeness(row)
        for level, matches in (
            (CERTAIN, lambda kept, removed: same_reference(kept, row)),
            (PROBABLE, lambda kept, removed: key is not None and likeness(kept) == key and not any(
                differences(member, row) for member in (kept, *(other for _, other in removed)))),
        ):
            group = next((group for group in groups if matches(*group)), None)
            if group:
                group[1].append((level, row))
                break
        else:
            groups.append((row, []))
    return groups


def mention(removed):
    counts = Counter(level for level, _ in removed)
    return " ; ".join(f"{level} : {counts[level]} retirée(s)" for level in (CERTAIN, PROBABLE) if counts[level])


def differences(kept, row):
    """Indices qu'il s'agit de deux logements différents."""
    notes = []
    first, second, governorate = (
        re.sub(r"[^a-z0-9]", "", features.plain(value))
        for value in (kept["Ville ou quartier"], row["Ville ou quartier"], kept["Gouvernorat"])
    )
    # Un quartier égal au nom du gouvernorat est seulement imprécis
    precise = all(name and name != governorate for name in (first, second))
    if precise and first not in second and second not in first:
        notes.append("quartiers différents")
    if {kept["Meublé"], row["Meublé"]} == {"Oui", "Non"}:
        notes.append("meublé différent")
    references = {kept[features.REFERENCE_COLUMN], row[features.REFERENCE_COLUMN]}
    if len(references) == 2 and "" not in references:
        notes.append("références différentes")
    return " ; ".join(notes)


def report_rows(groups):
    result = []
    duplicated = [group for group in groups if group[1]]
    # Les groupes « probables », à vérifier, d'abord
    duplicated.sort(key=lambda g: (all(level == CERTAIN for level, _ in g[1]), g[0]["Gouvernorat"], preference(g[0])))
    for number, (kept, removed) in enumerate(duplicated, 1):
        for level, row, decision in [("", kept, "Gardée"), *((level, row, "Retirée") for level, row in removed)]:
            values = {column: row.get(column, "") for column in REPORT_COLUMNS}
            values.update({"Groupe": number, "Niveau": level, "Décision": decision})
            result.append(values)
    return result


def write_csv(path, columns, rows):
    temporary = path.with_suffix(".tmp")
    # « utf-8-sig » : accents lisibles dans Excel et Google Sheets
    with temporary.open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=columns)
        writer.writeheader()
        writer.writerows(rows)
    os.replace(temporary, path)


def summary(rows, groups, log=print):
    removed = [(level, kept, row) for kept, others in groups for level, row in others]
    log(f"\nAnnonces lues : {len(rows)}")
    for level in (CERTAIN, PROBABLE):
        pairs = [(kept, row) for found, kept, row in removed if found == level]
        across = sum(kept["Source"] != row["Source"] for kept, row in pairs)
        log(f"  Doublons « {level.lower()} » retirés : {len(pairs)} "
            f"(entre deux sites : {across}, sur le même site : {len(pairs) - across})")
    log(f"Annonces uniques : {len(groups)}")

    before = Counter(row["Source"] for row in rows)
    after = Counter(kept["Source"] for kept, _ in groups)
    log("\nPar source (lues -> gardées)")
    for source, _ in SITES:
        log(f"  {source:<22} {before[source]:>5} -> {after[source]:>5}")
    log("\nPar gouvernorat (annonces uniques)")
    for governorate, count in Counter(kept["Gouvernorat"] for kept, _ in groups).most_common():
        log(f"  {governorate or '(gouvernorat inconnu)':<22} {count:>5}")


def run(directory, log=print):
    directory = Path(directory)
    rows = read_rows(directory, log)
    if not rows:
        log("Aucune annonce à réunir.")
        return []
    groups = deduplicate(rows)
    write_csv(directory / RESULT_NAME, RESULT_COLUMNS,
              [{**kept, MENTION_COLUMN: mention(removed)} for kept, removed in groups])
    write_csv(directory / REPORT_NAME, REPORT_COLUMNS, report_rows(groups))
    summary(rows, groups, log)
    log(f"\nRésultat : {directory / RESULT_NAME}\nDoublons à vérifier : {directory / REPORT_NAME}")
    return groups


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    run(common.DATA_DIR)
    return 0


if __name__ == "__main__":
    sys.exit(main())
