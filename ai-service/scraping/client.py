"""Client HTTP poli : robots.txt respecté, requêtes espacées, arrêt au premier refus.

Les réglages par défaut sont ceux de Tayara ; les autres sites passent les leurs.
"""

import gzip
import http.client
import random
import re
import time
import urllib.error
import urllib.request
from urllib.parse import urljoin, urlsplit
from urllib.robotparser import RobotFileParser

# Honnête et sans contact personnel
USER_AGENT = "SmartRentBot/1.0 (projet academique; collecte limitee)"
HOSTS = {"www.tayara.tn", "tayara.tn"}
ROBOTS_URL = "https://www.tayara.tn/robots.txt"
MIN_DELAY = 4.0
RETRY_WAITS = (30, 90)
TIMEOUT = 30

# Autant d'annonces qui bouclent à la suite ne sont plus un cas isolé : arrêt
MAX_LOOPS_IN_A_ROW = 3

NEXT_DATA = re.compile(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', re.DOTALL)
CHALLENGE = re.compile(r"g-recaptcha|recaptcha/api|h-captcha|hcaptcha|cf-challenge|challenge-platform|just a moment\.\.\.", re.IGNORECASE)


class Stop(Exception):
    """La collecte doit s'arrêter."""


class Blocked(Stop):
    """Refus du site : il ne faut pas insister."""


class Unavailable(Stop):
    """Site ou réseau indisponible malgré les nouveaux essais."""


class RedirectLoop(Blocked):
    """Une adresse renvoie vers une adresse déjà visitée."""


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    # Les redirections sont suivies à la main, après contrôle et avec le délai habituel
    def redirect_request(self, *args, **kwargs):
        return None


def _default_open(request):
    return urllib.request.build_opener(_NoRedirect).open(request, timeout=TIMEOUT)


class PoliteClient:
    def __init__(self, open_url=_default_open, sleep=time.sleep, clock=time.monotonic, log=print,
                 hosts=HOSTS, robots_url=ROBOTS_URL, marker=NEXT_DATA, ignore=NEXT_DATA,
                 allow_missing_robots=False):
        """`marker` : données attendues dans une page ; `ignore` : contenu des annonces,
        écarté avant de chercher un contrôle anti-robot ; `allow_missing_robots` : pour un
        site sans robots.txt (code 404), qui n'interdit donc rien."""
        self._allow_missing_robots = allow_missing_robots
        self._hosts = hosts
        self._robots_url = robots_url
        self._marker = marker
        self._ignore = ignore
        self._open = open_url
        self._sleep = sleep
        self._clock = clock
        self._log = log
        self._last = None
        self._robots = None
        self._loops = 0

    def load_robots(self):
        status, text, _ = self._follow(self._robots_url, check_robots=False)
        if status == 404 and self._allow_missing_robots:
            text = ""
        elif status != 200:
            raise Blocked(f"robots.txt illisible (code {status}) : aucune page n'est demandée.")
        parser = RobotFileParser()
        parser.parse(text.splitlines())
        self._robots = parser

    def get_page(self, url, marker=None, redirect_is_gone=False):
        """Page contenant les données attendues, ou None si elle n'existe plus.

        `redirect_is_gone` : une annonce renvoyée vers une autre page du site, sans ses données,
        ou qui boucle sur elle-même, est considérée comme retirée.
        """
        if self._robots is None:
            self.load_robots()
        try:
            status, text, final_url = self._follow(url, check_robots=True)
        except RedirectLoop:
            self._loops += 1
            if not redirect_is_gone or self._loops >= MAX_LOOPS_IN_A_ROW:
                raise
            self._log("  Annonce qui redirige en boucle : considérée comme retirée.")
            return None
        self._loops = 0
        if status in (404, 410):
            return None
        if status != 200:
            raise Blocked(f"Réponse inattendue (code {status}) pour {final_url}")
        # Le contenu des annonces est écarté avant de chercher un contrôle anti-robot
        if CHALLENGE.search(self._ignore.sub("", text)):
            raise Blocked("CAPTCHA ou contrôle anti-robot détecté.")
        if not (marker or self._marker).search(text):
            if redirect_is_gone and final_url != url:
                return None
            raise Blocked("Page sans les données attendues (blocage possible, ou site modifié).")
        return text

    def _follow(self, url, check_robots):
        visited = set()
        for _ in range(4):
            self._check(url, check_robots)
            visited.add(url)
            status, body, location = self._request(url)
            if status in (301, 302, 303, 307, 308) and location:
                url = urljoin(url, location)
                if url in visited:
                    raise RedirectLoop("Redirection en boucle.")
                continue
            return status, body, url
        raise Blocked("Trop de redirections.")

    def _check(self, url, check_robots):
        parts = urlsplit(url)
        if parts.scheme != "https" or parts.hostname not in self._hosts:
            raise Blocked(f"Adresse hors du site refusée : {parts.hostname}")
        if check_robots and not self._robots.can_fetch(USER_AGENT, url):
            raise Blocked(f"robots.txt interdit cette adresse : {parts.path}")

    def _wait(self):
        if self._last is not None:
            # Un léger supplément aléatoire, jamais moins que le minimum
            remaining = MIN_DELAY + random.uniform(0, 1) - (self._clock() - self._last)
            if remaining > 0:
                self._sleep(remaining)

    def _request(self, url):
        """(code, texte, adresse de redirection). Refus : arrêt immédiat, sans nouvel essai."""
        request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept-Language": "fr"})
        for attempt in range(len(RETRY_WAITS) + 1):
            self._wait()
            try:
                with self._open(request) as response:
                    body = response.read()
                    # Certains plans de site sont fournis compressés
                    if body[:2] == b"\x1f\x8b":
                        body = gzip.decompress(body)
                    return response.status, body.decode("utf-8", errors="replace"), None
            except urllib.error.HTTPError as error:
                if error.code in (401, 403, 429, 451):
                    raise Blocked(f"Le site refuse la requête (code {error.code}).") from None
                if error.code < 500:
                    return error.code, "", error.headers.get("Location") if error.headers else None
                problem = f"erreur {error.code}"
            except (urllib.error.URLError, http.client.HTTPException, TimeoutError, ConnectionError) as error:
                problem = f"réseau : {type(error).__name__}"
            finally:
                self._last = self._clock()
            if attempt < len(RETRY_WAITS):
                self._log(f"  Problème ({problem}), nouvel essai dans {RETRY_WAITS[attempt]} s.")
                self._sleep(RETRY_WAITS[attempt])
        raise Unavailable(f"Site injoignable après plusieurs essais ({problem}).")
