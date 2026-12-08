"""Rapport des modèles : chiffres agrégés et graphiques."""

from pathlib import Path

import matplotlib.pyplot as plt
import pandas as pd

from preparation import stats
from preparation.stats import GRID, TEAL, MUTED, number, table

from . import evaluation, regles

REPORT_NAME = "modeles.md"
# Dossier distinct : preparation.stats vide « figures »
FIGURES = "figures_modeles"
FLAG_LABELS = {"ok": "Prix cohérent", "good": "Bonne affaire", "high": "Au-dessus de l'estimation",
               "low": "En dessous de l'estimation"}


def percent(value):
    return "—" if pd.isna(value) else f"{100 * value:.0f} %"


def row(measures):
    return [number(measures["mae"]), number(measures["rmse"]),
            "—" if pd.isna(measures["r2"]) else f"{measures['r2']:.2f}", percent(measures["mdape"])]


def justification(study):
    """Paragraphe ajouté quand le modèle retenu n'est pas celui qui a la plus faible erreur."""
    chosen, best = study["choisi"], study["meilleur"]
    if chosen == best:
        return []
    results, tests = study["validation"], study["mesures_test"]
    text = (f"**{best} est légèrement meilleur** : {results[best]['mae'].mean():.0f} contre "
            f"{results[chosen]['mae'].mean():.0f} DT en validation, {tests[best]['mae']:.0f} contre "
            f"{tests[chosen]['mae']:.0f} DT sur le test. {chosen} est retenu par la règle de parcimonie : "
            "l'écart en validation reste dans la marge")
    if best == "XGBoost":
        text += (". Son déploiement est aussi plus simple : scikit-learn suffit au service, sans la dépendance "
                 "supplémentaire à xgboost")
    return [text + ".", ""]


def write(study, directory):
    directory = Path(directory)
    figures = directory / FIGURES
    figures.mkdir(parents=True, exist_ok=True)
    for old in figures.glob("*.png"):
        old.unlink()

    def image(link):
        return link.replace(f"({stats.FIGURES}/", f"({FIGURES}/")

    chosen, validation = study["choisi"], study["validation"]
    header = ["MAE (DT)", "RMSE (DT)", "R²", "Erreur médiane"]
    out = ["# SmartRent — modèles d'estimation du loyer", "",
           "Généré par `python -m modele.train`.", "",
           f"{study['lignes']} lignes : {study['entrainement']} pour l'entraînement et la validation croisée "
           f"(5 plis × {study['repetitions']}), {study['test']} pour le test, mis de côté jusqu'à la fin. "
           "Les lignes de même profil restent du même côté.", "",
           "## Comparaison", "", "### Validation croisée (moyenne des plis)", "",
           table(["Modèle", *header, "Variation de la MAE", "Réglages retenus"], [
               [f"**{name}**" if name == chosen else name, *row(scores.mean()),
                f"± {scores['mae'].std():.0f}",
                ", ".join(f"{k}={v}" for k, v in study["reglages"][name].items()) or "—"]
               for name, scores in validation.items()]), ""]
    means = pd.Series({name: scores["mae"].mean() for name, scores in validation.items()}).sort_values(
        ascending=False)
    out += [image(stats.bars(figures, "comparaison_mae.png", means,
                             "Erreur absolue moyenne en validation", "DT (plus bas : meilleur)")), "",
            f"**Choix : {chosen}.** La plus faible MAE est celle de {study['meilleur']} "
            f"({validation[study['meilleur']]['mae'].mean():.0f} DT). Un modèle plus simple est préféré s'il reste "
            f"à moins d'une erreur type de ce résultat ({study['marge']:.0f} DT).", "",
            *justification(study),
            "### Test mis de côté", "",
            table(["Modèle", *header], [[f"**{name}**" if name == chosen else name, *row(scores)]
                                        for name, scores in study["mesures_test"].items()]), "",
            "Le choix repose sur la validation croisée, pas sur ce tableau.", "",
            "### Variantes du modèle choisi (validation croisée)", "",
            table(["Variante", *header], [[name, *row(scores.mean())]
                                          for name, scores in study["variantes"].items()]), ""]

    out += ["## Erreur par gouvernorat", "",
            f"Estimation proposée avec au moins {evaluation.MIN_ROWS} lignes **et** une erreur médiane d'au plus "
            f"{percent(evaluation.MAX_MEDIAN_ERROR)} en validation croisée.", "",
            table(["Gouvernorat", "Lignes", "Erreur médiane", "Sur les prix demandés", "MAE (DT)",
                   "Test : erreur (lignes)", "Estimation"], [
                [g["gouvernorat"], g["lignes"], percent(g["mdape"]), percent(g["mdape_demande"]), number(g["mae"]),
                 "—" if g["gouvernorat"] not in study["test_gouvernorats"]
                 or study["test_gouvernorats"][g["gouvernorat"]]["lignes"] < 5 else
                 f"{percent(study['test_gouvernorats'][g['gouvernorat']]['mdape'])} "
                 f"({study['test_gouvernorats'][g['gouvernorat']]['lignes']})",
                 "oui" if g["couvert"] else "non disponible"]
                for g in study["gouvernorats"]]), ""]
    errors = pd.Series({g["gouvernorat"]: 100 * g["mdape"] for g in study["gouvernorats"]
                        if g["lignes"] >= evaluation.MIN_ROWS})
    if len(errors):
        out += [image(stats.bars(figures, "erreur_gouvernorats.png", errors.sort_values(ascending=False),
                                 "Erreur médiane par gouvernorat (%)", "% du loyer",
                                 threshold=round(100 * evaluation.MAX_MEDIAN_ERROR))), ""]

    low, high = study["facteurs"]
    out += ["## Fourchette conseillée", "",
            f"De **{100 * (low - 1):+.0f} %** à **{100 * (high - 1):+.0f} %** autour de l'estimation, d'après les "
            "erreurs hors pli sur les prix demandés. Objectif : contenir environ "
            f"{percent(evaluation.RANGE_COVERAGE)} des loyers.", "",
            table(["Groupe (test)", "Lignes", "Dans la fourchette", *header], [
                [d["groupe"], d["lignes"], percent(d["couverture"]), *row(d)] for d in study["details"]]), ""]

    out += ["## Variables les plus influentes", "",
            image(stats.bars(figures, "influence.png", pd.Series(study["influence"]),
                             "Hausse de l'erreur quand la variable est mélangée", "DT de MAE en plus (test)")), "",
            table(["Variables", "Hausse de la MAE (DT)"],
                  [[name, f"{value:.0f}"] for name, value in study["influence"].items()]), "",
            "Une influence mesurée n'est pas une cause. Des variables liées se partagent l'influence.", ""]

    figure, axes = plt.subplots(figsize=(6, 5.4))
    actual, predicted = study["points"]["loyer"], study["points"]["estimation"]
    axes.scatter(actual, predicted, s=14, color=TEAL, alpha=0.5, linewidths=0)
    ends = [min(min(actual), min(predicted)), max(max(actual), max(predicted))]
    axes.plot(ends, ends, color=MUTED, linewidth=1, linestyle="--")
    axes.set_xscale("log")
    axes.set_yscale("log")
    axes.set_title("Test : loyer estimé et loyer réel")
    axes.set_xlabel("loyer réel (DT, échelle logarithmique)")
    axes.set_ylabel("estimation (DT)")
    axes.grid(True, color=GRID)
    axes.set_axisbelow(True)
    out += [image(stats.save(figure, figures, "test_estimations.png")), ""]

    isolation = study["isolation"]
    out += ["## Prix atypiques", "",
            "Un écart avec l'estimation est une aide à la décision, jamais une accusation.", "",
            table(["Drapeau (prix demandés, hors pli)", "Part des annonces"],
                  [[FLAG_LABELS[name], percent(study["drapeaux"].get(name, 0))] for name in FLAG_LABELS]), "",
            f"Un loyer est signalé à plus de {percent(regles.ATYPICAL_HIGH)} au-dessus de l'estimation ou à plus "
            f"de {percent(regles.ATYPICAL_LOW)} en dessous : les loyers s'écartent davantage vers le haut.", "",
            f"Comparaison avec Isolation Forest sur {isolation['total']} lignes : ces seuils "
            f"en signalent {isolation['seuil']}, Isolation Forest réglé sur la même "
            f"proportion {isolation['isolation']}, dont {isolation['communes']} en commun. Isolation Forest repère "
            "des profils rares, pas des écarts au prix attendu : il n'est pas utilisé dans l'application.", "",
            "## Limites", "",
            "- Les annonces donnent des prix demandés ; les loyers payés viennent surtout de Monastir.",
            "- Surface, meublé et équipements sont souvent absents ; l'état et le standing ne sont pas connus.",
            "- Une case non cochée compte comme « pas indiqué ». Les équipements déclarés signalent aussi le "
            "standing : une annonce qui en déclare peu reçoit une estimation nettement plus basse. "
            "L'application invitera l'annonceur à cocher ses équipements.",
            "- Les agences, plutôt haut de gamme, pèsent dans certains gouvernorats.",
            "- Les quartiers rares sont regroupés ; leur liste est calculée sur le jeu entier, sans les loyers.",
            "- Le quartier pèse beaucoup. Un quartier absent du modèle (« Autre », par exemple Le Bardo) ou non précisé "
            "n'est pas estimé comme la moyenne de son gouvernorat : pour un appartement de 80 m², 3 pièces, meublé avec "
            "parking, à Tunis, l'estimation est de 1339 DT sans quartier, 1603 DT pour « Autre », 1489 DT à El Menzah, "
            "1861 DT à La Marsa et 2128 DT au Lac 1. L'application invite l'annonceur à préciser son quartier.",
            "- Le réglage et le choix utilisent la même validation croisée : seul le test est indépendant.",
            "- Les données datent de 2025 et 2026 : le modèle devra être réentraîné.", ""]
    path = directory / REPORT_NAME
    path.write_text("\n".join(out), encoding="utf-8")
    return path
