"""Toutes les annonces de ces tests sont inventées ; aucun accès au réseau."""

import csv
import json
from datetime import date

import pytest

from scraping import features, immobiliere
from scraping.client import Blocked

from .test_collect import Network, Response, http_error

TODAY = date(2026, 11, 30)
LINK = "https://immobiliere.tn/annonce/appartement-invente-101-a-sousse"
PRIVATE = ("Agence Inventée", "98 123 456", "agence@exemple.test", "Texte libre confidentiel", "photo.jpeg", "ZZ9999")


def card(identifier="101", governorate="Sousse", day="2026-10-08", price="1200 DT / Mois", category="appartement",
         district="Sahloul"):
    return {"link": f"https://immobiliere.tn/annonce/annonce-{identifier}", "category": category,
            "governorate": governorate, "district": district, "date": day, "price": price}


def card_html(identifier="101", place="SOUSSE , SAHLOUL", day="08/10/2026", price="1200 DT / Mois"):
    return f"""<div class="product-item">
      <span class="product-status featured">AP{identifier}</span>
      <a href="https://immobiliere.tn/annonce/annonce-{identifier}"><img src="photo.jpeg" alt="Texte libre"></a>
      <h6 class="product-category-title"><a href="#">Agence Inventée</a></h6>
      <p><img src="https://immobiliere.tn/icon_png/location.png"
          alt="{place}" style="width:55px">{place}</p>
      <div class="product-date">{day}</div>
      <div class="product-price">
          {price}
      </div>
    </div>"""


def list_page(*cards, more=False):
    return "".join(cards) + ('<a href="?page=2" rel="next">suite</a>' if more else "")


def heading(title):
    return f'<h4 style="x">{title}</h4><div></div>'


def ad_page(title="Appartement S+2 à louer", description="Texte libre confidentiel.", price=1200, floor_size=90,
            characteristics=(("Chambres", "2"), ("Superficie Couverte", "85 m²")), equipments=("Chauffage",),
            extra=""):
    offer = {"@type": "Offer", "name": title, "description": "tronquée...", "price": price,
             "itemOffered": {"@type": "Apartment", "image": ["photo.jpeg"],
                             "floorSize": {"value": floor_size} if floor_size is not None else None},
             "seller": {"name": "Agence Inventée"}}
    listing = {"@type": "RealEstateListing", "name": title}
    scripts = "".join(f'<script type="application/ld+json">{json.dumps(block)}</script>' for block in (listing, offer))
    fields = "".join(f"<li><div><span>{name}</span></div><span>{value}</span></li>" for name, value in characteristics)
    icons = "".join(f'<li><img src="i.png" alt="{name}"><span>{name}</span></li>' for name in equipments)
    return (f"{scripts}{heading('Caractéristiques')}<ul>{fields}</ul>{heading('Équipements')}<ul>{icons}</ul>"
            f"{heading('Description')}<div><p>\n{description}\n</p></div>{extra}"
            '<div class="blog-comments-form"><h5>Contact annonceur</h5><p>Agence Inventée ZZ9999 98 123 456 '
            'agence@exemple.test, ascenseur</p><img src="photo.jpeg" alt="Meublé"></div>')


def judge(page_options=None, **card_options):
    return immobiliere.judge(immobiliere.ad_data(ad_page(**(page_options or {}))), card(**card_options), TODAY)


def test_carte_de_liste():
    page = list_page(card_html(), card_html("102", place="LE KEF , KEF OUEST", day="31/02/2026"))
    first, second = immobiliere.list_cards(page, "appartement")
    assert first == card(identifier="101", district="Sahloul")
    assert (second["governorate"], second["district"], second["date"]) == ("Le Kef", "Kef Ouest", "")
    assert "Agence" not in json.dumps([first, second])


def titled(title, identifier="101"):
    return card_html(identifier).replace("<a href=", f'<a title="Voir les détails de {title}" href=', 1)


@pytest.mark.parametrize("title, phone", [
    ("Appartement à louer 98123456", True),
    ("Appartement à louer 98 123 456", True),
    ("Appartement à louer, tél. 55-123-456", True),
    ("Appartement S+2 MAL1979", False),
    ("S+2 de 120 m2 à 1200 DT", False),
])
def test_numero_dans_le_titre(title, phone):
    found = immobiliere.list_cards(titled(title), "appartement")[0]
    assert (immobiliere.card_rejection(found) == immobiliere.PHONE_REASON) is phone


def test_une_adresse_avec_numero_n_est_pas_gardee(tmp_path):
    site = Site()
    numbered = titled("Studio 98123456", "98123456")
    site.lists[("maison", 1)] = list_page(numbered, card_html("m1", place="MAHDIA , MAHDIA"))
    rejected = run(site, tmp_path)
    state = (tmp_path / immobiliere.STATE_NAME).read_text(encoding="utf-8")
    assert rejected[immobiliere.PHONE_REASON] == 1
    assert "98123456" not in state and not any("98123456" in url for url in site.read)


@pytest.mark.parametrize("changes, reason", [
    ({"day": "2025-01-01"}, None),
    ({"day": "2024-12-31"}, "annonce antérieure à 2025"),
    ({"day": ""}, "date inconnue"),
    ({"price": "0 DT / Mois"}, "sans loyer"),
    ({"price": "Prix sur demande"}, "sans loyer"),
    ({"price": "150 DT / Nuit"}, "loyer non mensuel"),
    ({"price": "1 DT / Mois"}, "prix hors des loyers acceptés"),
    ({"price": "350 000 DT / Mois"}, "prix hors des loyers acceptés"),
    ({"price": "1 200 DT / Mois"}, None),
])
def test_ecartees_des_la_liste(changes, reason):
    assert immobiliere.card_rejection(card(**changes)) == reason


def test_ligne_conforme():
    row, reason = judge({"description": "Au 2ème étage, réf. MVL0366."})
    assert reason is None
    assert list(row) == features.SITE_COLUMNS
    assert row == {
        "Date de collecte": "30/11/2026", "Collecteur (initiales)": "SCRAPER", "Source": "immobiliere.tn",
        "Lien de l'annonce": card()["link"], "Mois de l'annonce": "2026-10", "Gouvernorat": "Sousse",
        "Ville ou quartier": "Sahloul", "Type de logement": "Appartement", "Nombre de pièces": "S+2",
        "Meublé": "", "Loyer mensuel (DT)": 1200, "Surface (m²)": "85", "Transport < 10 min": "",
        "Climatisation": "", "Chauffage": "VRAI", "Parking": "", "Ascenseur": "", "Remarque": "",
        "Étage": "2", "Référence agence": "MVL0366",
    }


def test_rien_n_est_lu_dans_le_bloc_de_contact():
    row, _ = judge()
    written = json.dumps(row, ensure_ascii=False)
    for secret in PRIVATE:
        assert secret not in written
    assert (row["Ascenseur"], row["Meublé"], row["Référence agence"]) == ("", "", "")


def test_la_description_complete_vient_de_la_page():
    data = immobiliere.ad_data(ad_page(description="Ligne 1<br>avec ascenseur"))
    assert data["description"] == "Ligne 1\navec ascenseur"


def test_equipements_coches_et_texte():
    row, _ = judge({"equipments": ("Garage", "Climatisation", "Meublé", "Balcon"),
                    "description": "Sans ascenseur."})
    assert (row["Parking"], row["Climatisation"], row["Meublé"], row["Ascenseur"], row["Chauffage"]) == (
        "VRAI", "VRAI", "Oui", "FAUX", "")


def test_pieces_d_apres_le_champ_chambres():
    row, _ = judge({"title": "Appartement à louer"})
    assert (row["Nombre de pièces"], row["Remarque"]) == ("S+2", "Pièces d'après le champ Chambres")


@pytest.mark.parametrize("options, category, expected, remark", [
    ({}, "appartement", "85", ""),
    ({"characteristics": ()}, "appartement", "90", ""),
    ({"characteristics": ()}, "maison", "90", "Surface totale, terrain possible"),
    ({"characteristics": (), "floor_size": 1, "description": "Surface de 70 m²"}, "appartement", "70",
     "Surface d'après le texte"),
    ({"characteristics": (("Superficie Totale", "0 m²"),), "floor_size": 0}, "appartement", "", ""),
    ({"characteristics": (("Superficie Totale", "120 m²"),), "floor_size": None}, "appartement", "120", ""),
])
def test_surface(options, category, expected, remark):
    row, _ = judge(options, category=category)
    assert row["Surface (m²)"] == expected
    assert (remark in row["Remarque"]) if remark else ("urface" not in row["Remarque"])


@pytest.mark.parametrize("options, reason", [
    ({"price": None}, "sans loyer"),
    ({"price": 90}, "prix hors des loyers acceptés"),
    ({"description": "Location à la nuitée"}, "courte durée"),
])
def test_ecartees_sur_la_fiche(options, reason):
    assert judge(options) == (None, reason)


def test_chambre_en_colocation_a_petit_loyer():
    row, _ = judge({"title": "Chambre à louer", "price": 250})
    assert (row["Type de logement"], row["Nombre de pièces"]) == ("Chambre en colocation", "Une chambre")


def test_fiche_sans_donnees():
    assert immobiliere.ad_data('<script type="application/ld+json">{pas du json</script>') is None
    assert immobiliere.judge(None, card(), TODAY) == (None, "annonce retirée")


# --- Déroulement --------------------------------------------------------------

class Site:
    """Deux pages d'appartements, une page de maisons."""

    def __init__(self, stop_after=None, missing=()):
        self.read, self.stop_after, self.missing = [], stop_after, missing
        sousse = [card_html(f"s{n}", day=f"0{n}/10/2026") for n in range(1, 5)]
        self.lists = {
            ("appartement", 1): list_page(*sousse, card_html("vieux", day="08/10/2024"), more=True),
            ("appartement", 2): list_page(card_html("b1", place="BIZERTE , BIZERTE", day="01/03/2025")),
            ("maison", 1): list_page(card_html("m1", place="MAHDIA , MAHDIA"), card_html("s1")),
        }

    def get_page(self, url, **_):
        if self.stop_after is not None and len(self.read) >= self.stop_after:
            raise Blocked("refus simulé")
        self.read.append(url)
        if "/location/" in url:
            category, number = url.rsplit("/", 1)[1].split("?page=")
            return self.lists[(category, int(number))]
        return None if immobiliere.ad_id(url) in {f"annonce-{i}" for i in self.missing} else ad_page()

    def ads(self):
        return [immobiliere.ad_id(url).removeprefix("annonce-") for url in self.read if "/annonce/" in url]


def rows(directory):
    with (directory / immobiliere.CSV_NAME).open(encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def run(site, directory, maximum=100, per_governorate=100):
    store = immobiliere.Store(directory)
    return immobiliere.collect(site, store, maximum, per_governorate, TODAY, log=lambda *_: None)


def test_collecte_toutes_les_listes_puis_les_fiches(tmp_path):
    site = Site(missing={"b1"})
    rejected = run(site, tmp_path)
    assert len(rows(tmp_path)) == 5
    assert rejected["annonce antérieure à 2025"] == 1 and rejected["annonce retirée"] == 1
    assert "vieux" not in site.ads() and len(site.ads()) == len(set(site.ads())) == 6


def test_gouvernorats_les_moins_representes_d_abord(tmp_path):
    site = Site()
    run(site, tmp_path, maximum=4)
    # Un par gouvernorat, puis la plus récente de Sousse
    assert site.ads() == ["b1", "m1", "s4", "s3"]


def test_quota_par_gouvernorat(tmp_path):
    run(Site(), tmp_path, per_governorate=2)
    assert sorted(row["Gouvernorat"] for row in rows(tmp_path)) == ["Bizerte", "Mahdia", "Sousse", "Sousse"]


def test_sans_quota(tmp_path):
    run(Site(), tmp_path, per_governorate=0)
    assert len(rows(tmp_path)) == 6


@pytest.mark.parametrize("stop_after", [1, 5])
def test_reprend_apres_un_arret_sans_doublon_ni_relecture(tmp_path, stop_after):
    first = Site(stop_after=stop_after)
    with pytest.raises(Blocked):
        run(first, tmp_path)
    second = Site()
    run(second, tmp_path)
    links = [row["Lien de l'annonce"] for row in rows(tmp_path)]
    assert len(links) == len(set(links)) == 6
    assert not set(first.read) & set(second.read)


def test_etat_sans_nom_d_agence(tmp_path):
    run(Site(), tmp_path, maximum=1)
    state = (tmp_path / immobiliere.STATE_NAME).read_text(encoding="utf-8")
    assert "Agence" not in state and "photo" not in state


def test_mode_test_n_ecrit_rien(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    site = Site()
    immobiliere.run_test(site, TODAY, log=lambda *_: None)
    assert len(site.read) == 7 and list(tmp_path.iterdir()) == []


def test_purge_ne_touche_pas_les_autres_sites(tmp_path, monkeypatch):
    run(Site(), tmp_path)
    (tmp_path / "tayara.csv").write_text("x", encoding="utf-8")
    monkeypatch.setattr(immobiliere, "DATA_DIR", tmp_path)
    assert immobiliere.main(["--purge", "--oui"]) == 0
    assert [path.name for path in tmp_path.iterdir()] == ["tayara.csv"]


# --- Client réglé pour immobiliere.tn ------------------------------------------

def client(network):
    return immobiliere.make_client(open_url=network.open, sleep=network.sleep, clock=lambda: network.now,
                                   log=lambda *_: None)


def site_network(*responses, robots=None):
    """Faux réseau dont le robots.txt répond 404, sauf réponse précisée."""
    network = Network(*responses)
    network.responses[0] = robots or http_error(404)
    return network


def test_robots_absent_autorise():
    network = site_network(Response(ad_page()))
    assert client(network).get_page(LINK)
    assert network.requests[0].full_url == immobiliere.ROBOTS_URL


@pytest.mark.parametrize("code", [403, 429, 410])
def test_autre_echec_sur_robots_arrete(code):
    network = site_network(Response(ad_page()), robots=http_error(code))
    with pytest.raises(Blocked):
        client(network).get_page(LINK)
    assert len(network.requests) == 1


def test_un_robots_publie_plus_tard_est_respecte():
    with pytest.raises(Blocked):
        client(site_network(robots=Response("User-agent: *\nDisallow: /annonce/"))).get_page(LINK)


def test_arret_sur_recaptcha():
    page = ad_page(extra='<div class="g-recaptcha"></div>')
    with pytest.raises(Blocked, match="CAPTCHA"):
        client(site_network(Response(page))).get_page(LINK)


def test_le_texte_de_l_annonce_ne_declenche_pas_l_arret():
    assert client(site_network(Response(ad_page(description="pas de g-recaptcha")))).get_page(LINK)


def moved(target):
    return http_error(301, {"Location": target})


def test_annonce_qui_boucle_consideree_retiree():
    # Adresse renvoyée vers une seconde, qui renvoie vers elle-même
    network = site_network(moved(LINK + "-b"), moved(LINK + "-b"), Response(ad_page()))
    polite = client(network)
    assert polite.get_page(LINK, redirect_is_gone=True) is None
    assert len(network.requests) == 3
    assert polite.get_page(LINK, redirect_is_gone=True)


def test_boucles_repetees_arretent():
    polite = client(site_network(moved(LINK), moved(LINK), moved(LINK)))
    for _ in range(2):
        assert polite.get_page(LINK, redirect_is_gone=True) is None
    with pytest.raises(Blocked, match="boucle"):
        polite.get_page(LINK, redirect_is_gone=True)


def test_une_page_lue_remet_le_compte_a_zero():
    loop = [moved(LINK), moved(LINK)]
    polite = client(site_network(*loop, Response(ad_page()), *loop))
    results = [polite.get_page(LINK, redirect_is_gone=True) for _ in range(5)]
    assert [bool(result) for result in results] == [False, False, True, False, False]


def test_une_liste_qui_boucle_arrete():
    with pytest.raises(Blocked, match="boucle"):
        client(site_network(moved(LINK))).get_page(LINK)


def test_autre_site_refuse():
    with pytest.raises(Blocked):
        client(site_network()).get_page("https://www.tayara.tn/")
