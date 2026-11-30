"""Toutes les annonces de ces tests sont inventées."""

import json
from datetime import date

import pytest

from scraping import extract

TODAY = date(2026, 11, 30)
LINK = "https://www.tayara.tn/item/appartements/sousse/sahloul/s2-a-louer/0123456789abcdef01234567/"
PRIVATE = ("Prénom Inventé", "98 123 456", "98123456", "contact@exemple.test", "Texte libre confidentiel")


def ad(**changes):
    base = {
        "title": "S+2 meublé à louer",
        "description": "Texte libre confidentiel. Appelez Prénom Inventé au 98 123 456 (contact@exemple.test). "
        "Au 2ème étage, climatisation, chauffage central, parking, sans ascenseur, proche du métro.",
        "price": 750,
        "phone": "98123456",
        "images": ["photo.jpg"],
        "location": {"governorate": "Sousse", "delegation": "Sahloul", "coordinates": {"latitude": 1, "longitude": 2}},
        "publishedOn": "2026-11-28T08:37:19.000Z",
        "adParams": [
            {"label": "Type de transaction", "value": "À Louer"},
            {"label": "Superficie", "value": "90"},
            {"label": "Chambres", "value": "2"},
        ],
    }
    return {**base, **changes}


def judge(category="appartements", **changes):
    return extract.judge(ad(**changes), category, LINK, TODAY)


def test_ligne_conforme_au_google_sheet():
    row, reason = judge()
    assert reason is None
    assert list(row) == extract.COLUMNS
    assert row == {
        "Date de collecte": "30/11/2026", "Collecteur (initiales)": "SCRAPER", "Source": "Tayara",
        "Lien de l'annonce": LINK, "Mois de l'annonce": "2026-11", "Gouvernorat": "Sousse",
        "Ville ou quartier": "Sahloul", "Type de logement": "Appartement", "Nombre de pièces": "S+2",
        "Meublé": "Oui", "Loyer mensuel (DT)": 750, "Surface (m²)": "90", "Transport < 10 min": "Oui",
        "Climatisation": "VRAI", "Chauffage": "VRAI", "Parking": "VRAI", "Ascenseur": "FAUX",
        "Remarque": "Meublé d'après le texte", "Étage": "2",
    }


def test_aucune_donnee_personnelle_ni_texte_libre():
    row, _ = judge()
    written = json.dumps(row, ensure_ascii=False)
    for secret in PRIVATE + ("photo.jpg", "latitude"):
        assert secret not in written


def test_information_absente_laissee_vide():
    row, _ = judge(title="Appartement à louer", description="", location={}, adParams=[{"label": "Type de transaction", "value": "À Louer"}])
    for column in ("Gouvernorat", "Ville ou quartier", "Nombre de pièces", "Meublé", "Surface (m²)",
                   "Transport < 10 min", "Climatisation", "Chauffage", "Parking", "Ascenseur", "Étage"):
        assert row[column] == "", column


@pytest.mark.parametrize("changes, reason", [
    ({"price": 0}, "sans loyer"),
    ({"price": None}, "sans loyer"),
    ({"price": 250000}, "prix hors des loyers acceptés"),
    ({"price": 90}, "prix hors des loyers acceptés"),
    ({"adParams": [{"label": "Type de transaction", "value": "À Vendre"}]}, "vente"),
    ({"adParams": []}, "type de transaction absent"),
    ({"description": "200 dt par nuit"}, "courte durée"),
    ({"description": "250 DT/jour"}, "courte durée"),
    ({"title": "Studio pour vos vacances"}, "courte durée"),
    ({"description": "Location à la semaine"}, "courte durée"),
    ({"title": "Je cherche un appartement à louer"}, "demande de logement"),
    ({"deleted": True}, "annonce retirée"),
])
def test_annonces_ecartees(changes, reason):
    assert judge(**changes) == (None, reason)


def test_colocation():
    row, _ = judge("colocations", title="Cherche une colocataire", price=100, adParams=[])
    assert (row["Type de logement"], row["Nombre de pièces"]) == ("Chambre en colocation", "Une chambre")
    assert judge("colocations", price=2000, adParams=[]) == (None, "prix hors des loyers acceptés")


@pytest.mark.parametrize("category, title, kind", [
    ("appartements", "Studio meublé à louer", "Studio"),
    ("appartements", "Chambre à louer pour étudiante", "Chambre en colocation"),
    ("appartements", "Appartement 3 chambres à louer", "Appartement"),
    ("maisons-et-villas", "Villa à louer", "Maison"),
    ("colocations", "Foyer pour étudiantes", "Foyer privé"),
])
def test_type_de_logement(category, title, kind):
    assert extract.housing_type(category, extract.plain(title)) == kind


@pytest.mark.parametrize("title, description, bedrooms, expected", [
    ("s2 à louer", "", "3", ("S+2", "")),
    ("appartement", "un bel s + 1", None, ("S+1", "")),
    ("villa s5", "", None, ("S+4 ou plus", "")),
    ("appartements s+1 et s+2", "", None, ("", "Plusieurs types de pièces cités")),
    ("appartement", "", "3", ("S+3", "Pièces d'après le champ Chambres")),
    ("appartement", "", None, ("", "")),
])
def test_nombre_de_pieces(title, description, bedrooms, expected):
    assert extract.rooms("Appartement", extract.plain(title), extract.plain(description), bedrooms) == expected


@pytest.mark.parametrize("text, expected", [
    ("appartement meublé", "Oui"),
    ("richement meublée", "Oui"),
    ("appartement non meublé", "Non"),
    ("loué sans meubles", "Non"),
    ("appartement vide", "Non"),
    ("avec cuisine équipée et meublée", ""),
    ("semi-meublé", ""),
    ("meublé ou non meublé", ""),
    ("meublé ou non", ""),
    ("vide ou meublé", ""),
    ("possibilité de le louer meublé", ""),
    ("meublé sur demande", ""),
    ("appartement à meubler", ""),
    ("bel appartement", ""),
])
def test_meuble(text, expected):
    assert extract.furnished(extract.plain(text), "") == expected


@pytest.mark.parametrize("text, expected", [
    ("avec ascenseur", "VRAI"),
    ("sans ascenseur", "FAUX"),
    ("pas d’ascenseur", "FAUX"),
    ("calme", ""),
])
def test_equipement(text, expected):
    assert extract.equipment(extract.plain(text), "Ascenseur") == expected


def test_chauffe_eau_n_est_pas_un_chauffage():
    assert extract.equipment("chauffe eau a gaz", "Chauffage") == ""


@pytest.mark.parametrize("text, expected", [
    ("au 3ème étage", "3"),
    ("1er étage", "1"),
    ("au deuxième étage", "2"),
    ("rez-de-chaussée", "0"),
    ("un étage de villa", ""),
    ("villa à 2 étages", ""),
    ("1er étage et rdc", ""),
])
def test_etage(text, expected):
    assert extract.floor(extract.plain(text)) == expected


@pytest.mark.parametrize("value, expected", [
    ("Ben Arous", "Ben Arous"), ("Mannouba", "Manouba"), ("Kef", "Le Kef"), ("Beja", "Béja"),
    ("Médenine", "Médenine"), ("Inconnu", ""), (None, ""),
])
def test_gouvernorat(value, expected):
    assert extract.governorate_name(value) == expected


def test_lien_sans_numero_de_telephone():
    path = "/item/appartements/tunis/tunis/a-louer-98-123-456/0123456789abcdef01234567/"
    link = extract.clean_link(path)
    assert "123" not in link.split("/")[-3]
    assert link.endswith("/annonce/0123456789abcdef01234567/")
    assert extract.clean_link("/item/a/b/c/s2-a-louer/0123456789abcdef01234567/").endswith("/s2-a-louer/0123456789abcdef01234567/")


@pytest.mark.parametrize("text, expected", [
    ("appartement de 90 m²", "90"),
    ("surface 90m2", "90"),
    ("90 m 2 habitables", "90"),
    ("d'une superficie de 90 mètres", "90"),
    ("90 mètres carrés", "90"),
    ("120,5 m²", "120"),
    ("90 m² au total, soit 90m2", "90"),
    ("à 200 mètres de la plage", ""),
    ("à 50 mètres", ""),
    ("200 mètres du métro", ""),
    ("à 90 m de la mer", ""),
    ("12 m²", ""),
    ("600 m²", ""),
    ("1 200 m²", ""),
    ("terrasse de 40 m²", ""),
    ("avec 100 m² de jardin", ""),
    ("salon de 30 m²", ""),
    ("appartement 90 m², terrasse de 20 m²", "90"),
    ("80 m² ou 110 m²", ""),
    ("code 2026 m2025", ""),
])
def test_surface_du_texte(text, expected):
    assert extract.surface_from_text(extract.plain(text)) == expected


def test_surface_d_une_chambre_en_colocation():
    assert extract.surface_from_text("chambre de 20 m2", shared=True) == "20"
    assert extract.surface_from_text("chambre de 20 m2") == ""


NO_SURFACE = [{"label": "Type de transaction", "value": "À Louer"}]


def test_surface_deduite_et_signalee():
    row, _ = judge(description="Bel appartement de 95 m²", adParams=NO_SURFACE)
    assert row["Surface (m²)"] == "95"
    assert row["Remarque"] == "Surface d'après le texte ; Meublé d'après le texte"


def test_le_champ_superficie_est_prioritaire():
    row, _ = judge(description="Bel appartement de 95 m²")
    assert row["Surface (m²)"] == "90" and "Surface" not in row["Remarque"]


def test_surface_absente_n_ecarte_pas_l_annonce():
    row, reason = judge(title="S+1 à louer", description="", adParams=NO_SURFACE)
    assert reason is None and row["Surface (m²)"] == "" and row["Remarque"] == ""


def page(hits, new=None, premium=()):
    data = {"props": {"pageProps": {"searchedListingsAction": {"newHits": hits, "premiumHits": list(premium)}}}}
    links = "".join(f'<a href="/item/x/y/z/titre/{hit["id"]}/">a</a>' for hit in [*hits, *premium])
    return f'{links}<script id="__NEXT_DATA__" type="application/json">{json.dumps(data)}</script>'


def test_page_de_resultats():
    first = {"id": "a" * 24, "title": "S+1 à louer", "price": 500}
    hits, new_count = extract.listing_hits(page([first], premium=[{"id": "b" * 24, "title": "x", "price": 1}]))
    assert new_count == 1
    assert [hit["id"] for hit in hits] == ["a" * 24, "b" * 24]
    assert hits[0]["link"] == f"https://www.tayara.tn/item/x/y/z/titre/{'a' * 24}/"


@pytest.mark.parametrize("hit, reason", [
    ({"title": "S+1 à louer", "price": 500}, None),
    ({"title": "S+1", "price": 0}, "sans loyer"),
    ({"title": "S+1", "price": 300000}, "prix hors des loyers acceptés"),
    ({"title": "Appartement à vendre", "price": 5000}, "vente"),
    ({"title": "S+1", "price": 500, "description": "100 dt par jour"}, "courte durée"),
])
def test_filtre_des_resultats(hit, reason):
    assert extract.list_rejection(hit) == reason
