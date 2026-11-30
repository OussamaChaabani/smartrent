"""Client et déroulement de la collecte, sans aucun accès au réseau."""

import csv
import io
import json
import urllib.error
from datetime import date

import pytest

from scraping import client as client_module
from scraping import tayara
from scraping.client import Blocked, PoliteClient, Unavailable

TODAY = date(2026, 11, 30)
ROBOTS = "User-agent: *\nAllow: /\n"
PAGE = '<script id="__NEXT_DATA__" type="application/json">{}</script>'
URL = "https://www.tayara.tn/listing/c/immobilier/colocations/?page=1"


class Response:
    def __init__(self, body, status=200):
        self.status = status
        self._body = io.BytesIO(body.encode("utf-8"))

    def read(self):
        return self._body.read()

    def __enter__(self):
        return self

    def __exit__(self, *_):
        return False


def http_error(code, headers=None):
    return urllib.error.HTTPError("https://www.tayara.tn/", code, "", headers or {}, None)


class Network:
    """Réponses prévues, dans l'ordre ; garde la trace des requêtes et des attentes."""

    def __init__(self, *responses, robots=ROBOTS):
        self.responses = [Response(robots), *responses]
        self.requests = []
        self.waits = []
        self.now = 0.0

    def open(self, request):
        self.requests.append(request)
        result = self.responses.pop(0)
        if isinstance(result, Exception):
            raise result
        return result

    def sleep(self, seconds):
        self.waits.append(seconds)
        self.now += seconds

    def client(self):
        return PoliteClient(open_url=self.open, sleep=self.sleep, clock=lambda: self.now, log=lambda *_: None)


def test_attend_au_moins_quatre_secondes_et_s_identifie():
    network = Network(Response(PAGE), Response(PAGE))
    client = network.client()
    client.get_page(URL)
    client.get_page(URL)
    assert [r.full_url for r in network.requests][0].endswith("/robots.txt")
    assert len(network.waits) == 2 and all(w >= client_module.MIN_DELAY for w in network.waits)
    agent = network.requests[1].get_header("User-agent")
    assert "academique" in agent and "@" not in agent


@pytest.mark.parametrize("code", [403, 429])
def test_arret_immediat_sur_refus(code):
    network = Network(http_error(code))
    with pytest.raises(Blocked):
        network.client().get_page(URL)
    assert len(network.requests) == 2


@pytest.mark.parametrize("body", [
    '<div class="g-recaptcha"></div>',
    "<title>Just a moment...</title>",
    PAGE + '<div class="h-captcha"></div>',
    "<html>page vide</html>",
])
def test_arret_sur_captcha_ou_page_inattendue(body):
    with pytest.raises(Blocked):
        Network(Response(body)).client().get_page(URL)


def test_le_texte_d_une_annonce_ne_declenche_pas_l_arret():
    body = PAGE.format('{"description": "porte avec captcha hcaptcha"}')
    assert Network(Response(body)).client().get_page(URL)


def test_robots_txt_respecte():
    network = Network(robots="User-agent: *\nDisallow: /listing/\n")
    with pytest.raises(Blocked):
        network.client().get_page(URL)
    assert len(network.requests) == 1


def test_robots_txt_illisible():
    network = Network()
    network.responses = [http_error(404)]
    with pytest.raises(Blocked):
        network.client().get_page(URL)


def test_redirection_suivie_sur_le_site_seulement():
    inside = Network(http_error(308, {"Location": "/item/x/"}), Response(PAGE))
    assert inside.client().get_page(URL)
    outside = Network(http_error(302, {"Location": "https://ailleurs.example/"}))
    with pytest.raises(Blocked):
        outside.client().get_page(URL)
    assert len(outside.requests) == 2


def test_annonce_disparue():
    assert Network(http_error(404)).client().get_page(URL) is None


def test_nouveaux_essais_puis_arret():
    recovered = Network(http_error(500), Response(PAGE))
    assert recovered.client().get_page(URL)
    down = Network(*[urllib.error.URLError("coupé")] * 3)
    with pytest.raises(Unavailable):
        down.client().get_page(URL)
    assert len(down.requests) == 4


# --- Déroulement --------------------------------------------------------------

def uid(number):
    return f"{number:024x}"


def listing(ids, governorate="Sousse"):
    hits = [{"id": uid(i), "title": "S+1 à louer", "price": 500, "location": {"governorate": governorate}} for i in ids]
    data = {"props": {"pageProps": {"searchedListingsAction": {"newHits": hits}}}}
    links = "".join(f'<a href="/item/x/y/z/titre/{uid(i)}/">a</a>' for i in ids)
    return f'{links}<script id="__NEXT_DATA__">{json.dumps(data)}</script>'


def detail(governorate="Sousse"):
    ad = {
        "title": "S+1 à louer", "description": "", "price": 500, "publishedOn": "2026-11-28T00:00:00Z",
        "location": {"governorate": governorate},
        "adParams": [{"label": "Type de transaction", "value": "À Louer"}],
    }
    return f'<script id="__NEXT_DATA__">{json.dumps({"props": {"pageProps": {"adDetails": ad}}})}</script>'


class Site:
    """Chaque catégorie a des pages d'annonces, puis plus rien."""

    def __init__(self, pages, stop_after=None, governorate="Sousse"):
        self.pages = pages
        self.read = []
        self.stop_after = stop_after
        self.governorate = governorate

    def get_page(self, url):
        if self.stop_after is not None and len(self.read) >= self.stop_after:
            raise Blocked("refus simulé")
        self.read.append(url)
        if "/listing/" in url:
            category, page = url.split("/immobilier/")[1].split("/?page=")
            ids = self.pages.get(category, [])
            return listing(ids[int(page) - 1] if int(page) <= len(ids) else [], self.governorate)
        return detail(self.governorate)

    @property
    def details(self):
        return [url for url in self.read if "/item/" in url]


def rows(directory):
    with (directory / tayara.CSV_NAME).open(encoding="utf-8-sig", newline="") as file:
        return list(csv.DictReader(file))


def run(site, directory, maximum=100, per_governorate=0):
    store = tayara.Store(directory)
    rejected = tayara.collect(site, store, maximum, per_governorate, TODAY, log=lambda *_: None)
    return store, rejected


PAGES = {"appartements": [[1, 2], [3]], "maisons-et-villas": [[4]], "colocations": []}


def test_parcourt_toutes_les_categories(tmp_path):
    store, _ = run(Site(PAGES), tmp_path)
    assert store.total == 4 and len(rows(tmp_path)) == 4
    assert store.finished == set(PAGES)


def test_respecte_le_maximum_total(tmp_path):
    site = Site(PAGES)
    run(site, tmp_path, maximum=2)
    assert len(rows(tmp_path)) == 2 and len(site.details) == 2
    run(Site(PAGES), tmp_path, maximum=2)
    assert len(rows(tmp_path)) == 2


def test_reprend_apres_un_arret_sans_doublon(tmp_path):
    first = Site(PAGES, stop_after=3)
    store = tayara.Store(tmp_path)
    with pytest.raises(Blocked):
        tayara.collect(first, store, 100, 0, TODAY, log=lambda *_: None)
    assert len(rows(tmp_path)) == 2
    second = Site(PAGES)
    run(second, tmp_path)
    links = [row["Lien de l'annonce"] for row in rows(tmp_path)]
    assert len(links) == len(set(links)) == 4
    assert not set(first.details) & set(second.details)


def test_le_csv_suffit_si_l_etat_manque(tmp_path):
    run(Site(PAGES), tmp_path)
    (tmp_path / tayara.STATE_NAME).unlink()
    site = Site(PAGES)
    run(site, tmp_path)
    assert len(rows(tmp_path)) == 4 and site.details == []


def test_quota_par_gouvernorat(tmp_path):
    site = Site(PAGES)
    _, rejected = run(site, tmp_path, per_governorate=1)
    assert len(rows(tmp_path)) == 1 and len(site.details) == 1
    assert rejected["quota du gouvernorat atteint"] == 3


def test_abandonne_une_categorie_sans_resultat(tmp_path):
    endless = {"appartements": [[i] for i in range(1, 200)]}
    site = Site(endless)
    run(site, tmp_path, per_governorate=1)
    listings = [url for url in site.read if "appartements/?page=" in url]
    assert len(listings) == tayara.MAX_EMPTY_PAGES + 1


def test_mode_test_lit_cinq_annonces_sans_rien_ecrire(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(tayara, "DATA_DIR", tmp_path / "raw")
    site = Site({category: [[10 * n + i for i in range(1, 5)]] for n, category in enumerate(PAGES)})
    shown = []
    tayara.run_test(site, TODAY, log=shown.append)
    assert len(site.details) == 5
    assert not (tmp_path / "raw").exists() and list(tmp_path.iterdir()) == []


def test_purge_demande_confirmation(tmp_path):
    run(Site(PAGES), tmp_path)
    tayara.purge(tmp_path, False, ask=lambda _: "non", log=lambda *_: None)
    assert (tmp_path / tayara.CSV_NAME).exists()
    tayara.purge(tmp_path, False, ask=lambda _: "oui", log=lambda *_: None)
    assert list(tmp_path.iterdir()) == []
