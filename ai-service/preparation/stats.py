"""Statistiques et graphiques du jeu nettoyé, pour le rapport.

Usage, depuis ai-service/ (après preparation.clean) :
    .venv\\Scripts\\python -m preparation.stats

Résultats versionnables dans rapport/ : seuls des chiffres agrégés y figurent, et aucune médiane
n'est donnée pour moins de 5 lignes.
"""

import json
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt  # noqa: E402
import pandas as pd  # noqa: E402

from . import clean, districts, load  # noqa: E402

REPORT_DIR = clean.ROOT / "rapport"
REPORT_NAME = "statistiques.md"
FIGURES = "figures"

# Palette validée (lisible avec une vision des couleurs altérée) : les couleurs suivent la source
TEAL, ORANGE, VIOLET = "#008c7a", "#eb6834", "#4a3aa7"
SOURCE_COLORS = {"Tecnocasa": TEAL, "immobiliere.tn": ORANGE, "Tayara": VIOLET}
INK, MUTED, GRID = "#191919", "#666666", "#e6e6e6"
MINIMUM = 5
YES_NO = ["meuble", "parking", "climatisation", "chauffage", "ascenseur"]

plt.rcParams.update({
    "font.size": 10, "text.color": INK, "axes.labelcolor": MUTED, "xtick.color": MUTED,
    "ytick.color": MUTED, "axes.edgecolor": GRID, "axes.spines.top": False, "axes.spines.right": False,
    "axes.titlesize": 12, "axes.titleweight": "bold", "axes.titlelocation": "left",
    "savefig.dpi": 150, "savefig.bbox": "tight", "figure.facecolor": "white",
})


def number(value):
    """« 1 250 » ; vide si absent."""
    return "—" if pd.isna(value) else f"{value:,.0f}".replace(",", " ")


def table(header, rows):
    lines = ["| " + " | ".join(header) + " |", "|" + "---|" * len(header)]
    lines += ["| " + " | ".join(str(cell) for cell in row) + " |" for row in rows]
    return "\n".join(lines)


def save(figure, directory, name):
    figure.savefig(directory / name)
    plt.close(figure)
    return f"![]({FIGURES}/{name})"


def bars(directory, name, series, title, axis, threshold=None):
    """Barres horizontales d'une seule série, la plus grande en haut, valeur au bout."""
    figure, axes = plt.subplots(figsize=(8, 0.34 * len(series) + 1.2))
    positions = range(len(series))[::-1]
    axes.barh(list(positions), series.values, height=0.66, color=TEAL)
    axes.set_yticks(list(positions), [str(label) for label in series.index])
    for position, value in zip(positions, series.values):
        axes.annotate(number(value), (value, position), xytext=(4, 0), textcoords="offset points",
                      va="center", fontsize=9, color=INK)
    if threshold:
        axes.axvline(threshold, color=MUTED, linewidth=1, linestyle="--")
        axes.annotate(f"seuil : {threshold}", (threshold, -0.7), xytext=(4, 0), textcoords="offset points",
                      fontsize=8, color=MUTED)
    axes.set_title(title)
    axes.set_xlabel(axis)
    axes.xaxis.grid(True, color=GRID)
    axes.set_axisbelow(True)
    return save(figure, directory, name)


def grouped(directory, name, frame, colors, title, axis):
    """Barres horizontales groupées : une couleur par série, valeur au bout, légende."""
    figure, axes = plt.subplots(figsize=(8, 0.24 * len(frame) * len(frame.columns) + 1.6))
    height = 0.8 / len(frame.columns)
    for i, column in enumerate(frame.columns):
        positions = [p - 0.4 + height * (i + 0.5) for p in range(len(frame))]
        drawn = axes.barh(positions, frame[column].fillna(0), height=height * 0.9, color=colors[column], label=column)
        axes.bar_label(drawn, labels=[number(v) if pd.notna(v) else "" for v in frame[column]],
                       fontsize=8, padding=3)
    axes.set_yticks(range(len(frame)), [str(label) for label in frame.index])
    axes.invert_yaxis()
    axes.set_title(title, pad=28)
    axes.set_xlabel(axis)
    axes.legend(frameon=False, ncols=len(frame.columns), loc="lower left", bbox_to_anchor=(0, 1))
    axes.xaxis.grid(True, color=GRID)
    axes.set_axisbelow(True)
    return save(figure, directory, name)


def medians(data, by, minimum=MINIMUM):
    """Effectif et médiane du loyer par groupe d'au moins `minimum` lignes."""
    result = data.groupby(by)["loyer"].agg(["size", "median"])
    return result[result["size"] >= minimum]


def room_label(value):
    return "studio" if value == 0 else ("S+4 ou plus" if value == 4 else f"S+{value:.0f}")


def build(data, summary, figures):
    """Texte du rapport ; enregistre les graphiques dans `figures`."""
    out = ["# SmartRent — statistiques des loyers collectés", "",
           "Généré par `python -m preparation.stats` à partir du jeu nettoyé. Loyers mensuels en dinars.", ""]
    read = summary["lues"]
    asked = int((data["nature_prix"] == load.ASKED).sum())

    out += ["## Bilan du nettoyage", "",
            table(["Étape", "Lignes"], [
                *((f"Lues : {source}", number(count)) for source, count in read.items()),
                *((f"Écartées : {reason}", number(count)) for reason, count in summary["ecartees"].items()),
                ("**Retenues**", f"**{number(len(data))}**"),
                ("dont prix demandés (annonces)", number(asked)),
                ("dont loyers payés (formulaire)", number(len(data) - asked)),
            ]), ""]
    if summary["corrections"]:
        out += ["Valeurs vidées sans écarter la ligne : "
                + ", ".join(f"{name} ({count})" for name, count in summary["corrections"].items()) + ".", ""]

    counts = pd.crosstab(data["gouvernorat"], data["source"])
    counts = counts.loc[counts.sum(axis=1).sort_values(ascending=False).index]
    covered = counts.sum(axis=1)[lambda total: total >= clean.MIN_PER_GOVERNORATE].index.tolist()
    out += ["## Effectifs", "",
            bars(figures, "effectifs_gouvernorats.png", counts.sum(axis=1),
                 "Annonces et loyers par gouvernorat", "lignes", threshold=clean.MIN_PER_GOVERNORATE), "",
            table(["Gouvernorat", *counts.columns, "Total"],
                  [[name, *row, number(row.sum())] for name, row in zip(counts.index, counts.values)]), "",
            f"**{len(covered)} gouvernorats atteignent {clean.MIN_PER_GOVERNORATE} lignes** "
            f"({number(data['gouvernorat'].isin(covered).sum())} lignes) : {', '.join(covered)}. "
            "Les autres afficheraient « Estimation non disponible » (seuil à confirmer avec le modèle).", ""]
    kinds = pd.crosstab(data["type"], data["source"])
    out += [table(["Type", *kinds.columns, "Total"],
                  [[name, *row, number(row.sum())] for name, row in zip(kinds.index, kinds.values)]), ""]

    filled = ["quartier", "pieces", "surface", "etage", *YES_NO]
    rows = []
    for column in filled:
        row = [column]
        for _, group in data.groupby("source"):
            present = group[column].notna()
            if column == "quartier":
                present = group[column] != districts.UNKNOWN
            row.append(f"{100 * present.mean():.0f} %")
        rows.append(row)
    out += ["## Taux de remplissage", "",
            table(["Colonne", *sorted(data["source"].unique())], rows), "",
            "Un champ vide ne veut pas dire « non ». « quartier » : part des lignes avec un quartier précisé "
            "(« Autre » compris).", ""]

    figure, axes = plt.subplots(figsize=(8, 3.6))
    shown = data.loc[data["loyer"] <= 6000, "loyer"]
    axes.hist(shown, bins=range(0, 6250, 250), color=TEAL, edgecolor="white", linewidth=1.5)
    axes.axvline(data["loyer"].median(), color=INK, linewidth=1)
    axes.annotate(f"médiane : {number(data['loyer'].median())} DT", (data["loyer"].median(), axes.get_ylim()[1]),
                  xytext=(6, -10), textcoords="offset points", fontsize=9)
    axes.set_title("Distribution des loyers")
    axes.set_xlabel("loyer mensuel (DT)")
    axes.set_ylabel("lignes")
    axes.yaxis.grid(True, color=GRID)
    axes.set_axisbelow(True)
    quantiles = data["loyer"].quantile([0, 0.1, 0.25, 0.5, 0.75, 0.9, 1])
    out += ["## Loyers", "", save(figure, figures, "distribution_loyers.png"), "",
            f"{number((data['loyer'] > 6000).sum())} loyers au-dessus de 6 000 DT ne sont pas représentés.", "",
            table(["Minimum", "10 %", "25 %", "Médiane", "75 %", "90 %", "Maximum"],
                  [[number(v) for v in quantiles]]), ""]

    by_governorate = medians(data[data["gouvernorat"].isin(covered)], "gouvernorat", clean.MIN_PER_GOVERNORATE)
    if len(by_governorate):
        out += [bars(figures, "loyer_gouvernorats.png", by_governorate["median"].sort_values(ascending=False),
                     "Loyer médian par gouvernorat", "DT par mois"), ""]

    precise = data[~data["quartier"].isin([districts.UNKNOWN, districts.OTHER, districts.CENTRE])]
    by_district = medians(precise, ["gouvernorat", "quartier"], districts.RARE).sort_values(
        "median", ascending=False)
    if len(by_district):
        labels = [f"{district} ({region})" for region, district in by_district.index]
        out += ["## Quartiers", "",
                bars(figures, "loyer_quartiers.png", pd.Series(by_district["median"].values, index=labels),
                     "Loyer médian par quartier", "DT par mois"), "",
                table(["Gouvernorat", "Quartier", "Lignes", "Loyer médian"],
                      [[g, q, number(n), number(m)] for (g, q), (n, m) in zip(by_district.index, by_district.values)]),
                ""]

    flats = data[(data["type"] == "appartement") & data["pieces"].notna()]
    by_rooms = medians(flats, "pieces")
    if len(by_rooms):
        labels = [room_label(v) for v in by_rooms.index]
        out += ["## Pièces et surface", "",
                bars(figures, "loyer_pieces.png", pd.Series(by_rooms["median"].values, index=labels),
                     "Loyer médian d'un appartement selon les pièces", "DT par mois"), ""]
    surfaces = data.dropna(subset=["surface"])
    if len(surfaces):
        figure, axes = plt.subplots(figsize=(8, 4.2))
        axes.scatter(surfaces["surface"], surfaces["loyer"], s=14, color=TEAL, alpha=0.4, linewidths=0)
        axes.set_title("Loyer selon la surface")
        axes.set_xlabel("surface (m²)")
        axes.set_ylabel("loyer mensuel (DT)")
        axes.grid(True, color=GRID)
        axes.set_axisbelow(True)
        ratio = surfaces["loyer"] / surfaces["surface"]
        out += [save(figure, figures, "loyer_surface.png"), "",
                f"{number(len(surfaces))} lignes avec surface. Loyer médian au m² : {ratio.median():.1f} DT. "
                f"Corrélation entre surface et loyer : {surfaces['surface'].corr(surfaces['loyer']):.2f}.", ""]

    standard = data[(data["type"] == "appartement") & (data["pieces"] == 2)]
    furnished = standard.assign(meuble=standard["meuble"].fillna("non précisé"))
    pivot = medians(furnished, ["gouvernorat", "meuble"])
    rows = []
    for region in covered:
        row = [region]
        for answer in ("oui", "non", "non précisé"):
            found = pivot.loc[(region, answer)] if (region, answer) in pivot.index else None
            row.append("—" if found is None else f"{number(found['median'])} ({found['size']:.0f})")
        if any(cell != "—" for cell in row[1:]):
            rows.append(row)
    if rows:
        out += ["## Effet du meublé (appartements S+2)", "",
                table(["Gouvernorat", "Meublé", "Non meublé", "Non précisé"], rows), "",
                "Loyer médian en DT (nombre de lignes). Peu d'annonces disent « non meublé ».", ""]

    ads = standard[standard["nature_prix"] == load.ASKED]
    by_source = medians(ads, ["gouvernorat", "source"])
    if len(by_source):
        frame = by_source["median"].unstack()
        frame = frame.loc[[g for g in covered if g in frame.index and frame.loc[g].notna().sum() >= 2],
                          [s for s in SOURCE_COLORS if s in frame.columns]]
        if len(frame):
            out += ["## Écarts entre sources", "",
                    grouped(figures, "sources_s2.png", frame, SOURCE_COLORS,
                            "Loyer médian d'un appartement S+2, par site", "DT par mois"), "",
                    table(["Gouvernorat", *frame.columns],
                          [[g, *(number(v) for v in row)] for g, row in zip(frame.index, frame.values)]), ""]

    monastir = data[(data["gouvernorat"] == "Monastir") & data["pieces"].notna()
                    & data["type"].isin(["appartement", "maison"])]
    compared = medians(monastir, ["type", "pieces", "nature_prix"])
    if len(compared):
        frame = compared["median"].unstack().dropna()
        if len(frame) and frame.shape[1] == 2:
            sizes = compared["size"].unstack().loc[frame.index]
            labels = [f"{kind} {room_label(pieces)}" for kind, pieces in frame.index]
            colors = {load.ASKED: TEAL, load.PAID: ORANGE}
            frame = frame[[load.ASKED, load.PAID]]
            out += ["## Monastir : loyers payés et prix demandés", "",
                    grouped(figures, "monastir_paye_demande.png", frame.set_axis(labels), colors,
                            "Monastir : loyer médian demandé et payé", "DT par mois"), "",
                    table(["Logement", "Demandé (lignes)", "Payé (lignes)"], [
                        [label, *(f"{number(frame.iloc[i][nature])} ({sizes.iloc[i][nature]:.0f})"
                                  for nature in (load.ASKED, load.PAID))]
                        for i, label in enumerate(labels)]), "",
                    "Les deux groupes ne décrivent pas forcément les mêmes logements : l'écart ne mesure pas "
                    "une marge de négociation.", ""]

    local = data[data["gouvernorat"] == "Monastir"]
    paid_share = (local["nature_prix"] == load.PAID).mean() if len(local) else 0
    out += ["## Limites", "",
            "- Les annonces donnent des prix **demandés**, le formulaire des loyers **payés**.",
            f"- À Monastir, {100 * paid_share:.0f} % des lignes viennent du formulaire, presque toutes meublées.",
            "- Les annonces d'agences sont plutôt de standing élevé ; la couverture est concentrée sur le littoral.",
            f"- {24 - data['gouvernorat'].nunique()} gouvernorats sur 24 n'ont aucune ligne.",
            "- Meublé et équipements sont souvent vides ou déduits du texte des annonces.",
            "- Des doublons peuvent subsister ; les colocations et les foyers sont hors du modèle.",
            "- Les surfaces et les types saisis par les annonceurs peuvent être faux.", ""]
    return "\n".join(out)


def run(clean_directory, report_directory, log=print):
    clean_directory, report_directory = Path(clean_directory), Path(report_directory)
    dataset = clean_directory / clean.DATASET_NAME
    if not dataset.exists():
        raise SystemExit(f"{dataset} absent : lancez d'abord « python -m preparation.clean ».")
    # Une colonne entièrement vide serait sinon lue comme des nombres
    data = pd.read_csv(dataset, encoding="utf-8-sig", dtype={column: "str" for column in YES_NO})
    summary = json.loads((clean_directory / clean.SUMMARY_NAME).read_text(encoding="utf-8"))
    figures = report_directory / FIGURES
    figures.mkdir(parents=True, exist_ok=True)
    # Les graphiques d'un lancement précédent ne doivent pas subsister
    for old in figures.glob("*.png"):
        old.unlink()
    path = report_directory / REPORT_NAME
    path.write_text(build(data, summary, figures), encoding="utf-8")
    log(f"Rapport : {path}\nGraphiques : {len(list(figures.glob('*.png')))}")
    return path


def main():
    for stream in (sys.stdout, sys.stderr):
        stream.reconfigure(encoding="utf-8", errors="replace")
    run(clean.CLEAN_DIR, REPORT_DIR)
    return 0


if __name__ == "__main__":
    sys.exit(main())
