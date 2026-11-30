"""Toutes les annonces de ces tests sont inventées ; aucun accès au réseau."""

import csv
import gzip
import html
import json
from datetime import date

import pytest

from scraping import features, tecnocasa
from scraping.client import Blocked

from .test_collect import Network, Response, http_error

TODAY = date(2026, 11, 30)
BASE = "https://www.tecnocasa.tn/louer"
LINK = f"{BASE}/appartement/sousse/sahloul/101.html"
PRIVATE = ("Agence Inventée", "98 123 456", "agence@exemple.test", "Rue Précise 12", "Texte libre confidentiel",
           "36.4304", "photo.jpeg")


def ad(**changes):
    base = {
        "title": "S+2 en location",
        "description": "<p>Texte libre confidentiel, réf. MVL0366. Appelez Agence Inventée au 98 123 456.</p>",
        "contract": {"slug": "louer"},
        "type": {"slug": "appartement"},
        "costs": {"price": "1 200 DT / mois"},
        "private_negotiation": 0,
        "numeric_price": 1200,
        "numeric_surface": "90.00",
        "province": {"slug": "sousse"},
        "city": {"slug": "sahloul", "title": "Sahloul"},
        "district": {"slug": "sahloul-4", "title": "Sahloul 4"},
        "last_published_at": "2026-10-08 19:07:09",
        "features": {"floor": "2 (étage moyen)", "heating": "Centrale", "furnitured": "", "elevator": ""},
        "agency": {"name": "Agence Inventée", "phone": "98 123 456", "email": "agence@exemple.test"},
        "address": "Rue Précise 12",
        "latitude": 36.4304,
        "images": [{"url": "photo.jpeg"}],
    }
    return {**base, **changes}


def judge(**changes):
    return tecnocasa.judge(ad(**changes), LINK, TODAY)


def test_ligne_conforme():
    row, reason = judge()
    assert reason is None
    assert list(row) == features.SITE_COLUMNS
    assert row == {
        "Date de collecte": "30/11/2026", "Collecteur (initiales)": "SCRAPER", "Source": "Tecnocasa",
        "Lien de l'annonce": LINK, "Mois de l'annonce": "2026-10", "Gouvernorat": "Sousse",
        "Ville ou quartier": "Sahloul 4", "Type de logement": "Appartement", "Nombre de pièces": "S+2",
        "Meublé": "", "Loyer mensuel (DT)": 1200, "Surface (m²)": "90", "Transport < 10 min": "",
        "Climatisation": "", "Chauffage": "VRAI", "Parking": "", "Ascenseur": "", "Remarque": "",
        "Étage": "2", "Référence agence": "MVL0366",
    }


def test_aucune_donnee_personnelle_ni_texte_libre():
    row, _ = judge()
    written = json.dumps(row, ensure_ascii=False)
    for secret in PRIVATE:
        assert secret not in written


@pytest.mark.parametrize("changes, reason", [
    ({"contract": {"slug": "vendre"}}, "vente"),
    ({"type": {"slug": "bureau"}}, "autre type de bien"),
    ({"private_negotiation": 1}, "loyer non affiché"),
    ({"costs": {"price": '<span class="x">Informations en agence</span>'}}, "loyer non affiché"),
    ({"costs": {"price": "2 500 DT / an"}}, "loyer non mensuel"),
    ({"costs": {"price": "2 500 DT"}}, "loyer non mensuel"),
    ({"numeric_price": None}, "sans loyer"),
    ({"numeric_price": 90000}, "prix hors des loyers acceptés"),
    ({"description": "200 DT par nuit"}, "courte durée"),
])
def test_annonces_ecartees(changes, reason):
    assert judge(**changes) == (None, reason)


def test_annonce_absente():
    assert tecnocasa.judge(None, LINK, TODAY) == (None, "annonce retirée")


def test_le_champ_pieces_est_ignore():
    row, _ = judge(title="Villa jumelée en location", type={"slug": "villa"}, rooms="3 pièces", description="")
    assert (row["Type de logement"], row["Nombre de pièces"]) == ("Maison", "")


def test_les_champs_du_site_priment_sur_le_texte():
    row, _ = judge(
        description="Appartement non meublé sans climatisation, avec ascenseur",
        features={"furnitured": "Oui", "air_conditioning": "Centralisée", "elevator": "Non", "car_places": 1},
    )
    assert (row["Meublé"], row["Climatisation"], row["Ascenseur"], row["Parking"]) == ("Oui", "VRAI", "FAUX", "VRAI")
    assert "Meublé" not in row["Remarque"]


def test_deductions_du_texte_signalees():
    row, _ = judge(description="Appartement meublé de 75 m², parking", numeric_surface="0.00", features={})
    assert (row["Surface (m²)"], row["Meublé"], row["Parking"]) == ("75", "Oui", "VRAI")
    assert row["Remarque"] == "Surface d'après le texte ; Meublé d'après le texte"


def test_climatisation_citee_dans_le_champ_chauffage():
    row, _ = judge(features={"heating": "Centrale (Climatisation Split)"})
    assert (row["Climatisation"], row["Chauffage"]) == ("VRAI", "VRAI")


@pytest.mark.parametrize("value, expected", [(3, "3"), (0, "0"), ("Terre", "0"), ("6 (étage elevé)", "6"), (None, "")])
def test_etage(value, expected):
    row, _ = judge(features={"floor": value}, description="")
    assert row["Étage"] == expected


@pytest.mark.parametrize("province, city, district, expected", [
    ("cap-bon", "hammamet", "hammamet-nord", "Nabeul"),
    ("kairouan", "kairouan", "kairouan", "Kairouan"),
    ("grand-tunis", "la-marsa", "sidi-daoud", "Tunis"),
    ("grand-tunis", "ennasr", "ennasr-2", "Ariana"),
    ("grand-tunis", "rades", "rades", "Ben Arous"),
    ("grand-tunis", "la-manouba", "manouba", "Manouba"),
    ("grand-tunis", "el-menzah", "el-menzah-9", "Tunis"),
    ("grand-tunis", "el-menzah", "el-menzah-6", "Ariana"),
    ("grand-tunis", "ville-inconnue", "x", ""),
])
def test_gouvernorat(province, city, district, expected):
    value = {"province": {"slug": province}, "city": {"slug": city}, "district": {"slug": district}}
    assert tecnocasa.governorate(value) == expected


@pytest.mark.parametrize("texts, expected", [
    (("Appartement MVL0366", ""), "MVL0366"),
    (("S+2 à louer", "Référence : VAL-2420"), "VAL2420"),
    (("Villa MAL1292", "voir aussi ZVL1626"), "MAL1292"),
    (("deux codes MVL0366 et ZVL1626", ""), ""),
    (("loyer TND 1500, cité AFH 1000, RDC 2000", ""), ""),
    (("S+2 de 120 m2 au 98123456", ""), ""),
])
def test_reference_agence(texts, expected):
    assert features.reference_code(*texts) == expected


# --- Plan du site et déroulement ----------------------------------------------

def sitemap(*paths):
    return "<urlset>" + "".join(f"<url><loc>{BASE}/{path}.html</loc></url>" for path in paths) + "</urlset>"


PATHS = ("appartement/grand-tunis/la-marsa/1", "appartement/sousse/sahloul/2", "bureau/sfax/sfax/3",
         "villa/cap-bon/nabeul/4", "appartement/sousse/sahloul/2")


def test_plan_du_site_hors_grand_tunis_d_abord():
    links = tecnocasa.sitemap_ads(sitemap(*PATHS) + "<loc>https://ailleurs.example/louer/appartement/a/b/9.html</loc>")
    assert [tecnocasa.ad_id(link) for link in links] == ["2", "4", "1"]


def page(**changes):
    data = html.escape(json.dumps(ad(**changes)), quote=True)
    return f'<estate-show-v2 :estate="{data}"></estate-show-v2>'


class Site:
    def __init__(self, stop_after=None, missing=()):
        self.read, self.stop_after, self.missing = [], stop_after, missing

    def get_page(self, url, **_):
        if self.stop_after is not None and len(self.read) >= self.stop_after:
            raise Blocked("refus simulé")
        self.read.append(url)
        if url == tecnocasa.SITEMAP_URL:
            return sitemap(*PATHS)
        return None if tecnocasa.ad_id(url) in self.missing else page()


def rows(directory):
    with (directory / tecnocasa.CSV_NAME).open(encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def run(site, directory, maximum=None):
    store = tecnocasa.Store(directory)
    return tecnocasa.collect(site, store, maximum, TODAY, log=lambda *_: None)


def test_collecte_toutes_les_annonces(tmp_path):
    rejected = run(Site(missing={"4"}), tmp_path)
    assert len(rows(tmp_path)) == 2 and rejected["annonce retirée"] == 1


def test_maximum(tmp_path):
    run(Site(), tmp_path, maximum=1)
    assert len(rows(tmp_path)) == 1


def test_reprend_apres_un_arret_sans_doublon(tmp_path):
    with pytest.raises(Blocked):
        run(Site(stop_after=2), tmp_path)
    assert len(rows(tmp_path)) == 1
    site = Site()
    run(site, tmp_path)
    links = [row["Lien de l'annonce"] for row in rows(tmp_path)]
    assert len(links) == len(set(links)) == 3 and len(site.read) == 3


def test_mode_test_n_ecrit_rien(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    site = Site()
    tecnocasa.run_test(site, TODAY, log=lambda *_: None)
    assert len(site.read) == 4 and list(tmp_path.iterdir()) == []


def test_purge_ne_touche_pas_les_autres_sites(tmp_path, monkeypatch):
    run(Site(), tmp_path)
    (tmp_path / "tayara.csv").write_text("x", encoding="utf-8")
    monkeypatch.setattr(tecnocasa, "DATA_DIR", tmp_path)
    assert tecnocasa.main(["--purge", "--oui"]) == 0
    assert [path.name for path in tmp_path.iterdir()] == ["tayara.csv"]


# --- Client réglé pour Tecnocasa ------------------------------------------------

class Compressed(Response):
    def __init__(self, body):
        super().__init__("")
        self._body.write(gzip.compress(body.encode("utf-8")))
        self._body.seek(0)


def client(network):
    return tecnocasa.make_client(open_url=network.open, sleep=network.sleep, clock=lambda: network.now,
                                 log=lambda *_: None)


def test_plan_du_site_compresse():
    network = Network(Compressed(sitemap(*PATHS)))
    assert len(tecnocasa.read_sitemap(client(network))) == 3
    assert network.requests[0].full_url == tecnocasa.ROBOTS_URL


@pytest.mark.parametrize("extra", ['<div class="g-recaptcha"></div>', '<script src="https://www.google.com/recaptcha/api.js">'])
def test_arret_sur_recaptcha(extra):
    with pytest.raises(Blocked):
        client(Network(Response(page() + extra))).get_page(LINK)


def test_le_texte_de_l_annonce_ne_declenche_pas_l_arret():
    assert client(Network(Response(page(description="pas de g-recaptcha")))).get_page(LINK)


def test_annonce_redirigee_vers_une_liste():
    moved = http_error(301, {"Location": f"{BASE}/appartement/sousse.html"})
    assert client(Network(moved, Response("<estates></estates>"))).get_page(LINK, redirect_is_gone=True) is None


def test_page_inattendue_sans_redirection():
    with pytest.raises(Blocked):
        client(Network(Response("<html></html>"))).get_page(LINK, redirect_is_gone=True)


def test_autre_site_refuse():
    with pytest.raises(Blocked):
        client(Network()).get_page("https://www.tayara.tn/")
