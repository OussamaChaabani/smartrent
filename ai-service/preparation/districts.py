"""Harmonisation des quartiers.

Une écriture connue est ramenée à un nom unique, repris des lieux de l'application quand il y
existe. Le nom du gouvernorat seul ne désigne aucun quartier. Les quartiers rares sont regroupés
sous « Autre », ce qui évite aussi de conserver des saisies libres.
"""

import re
from collections import Counter

from scraping import features

UNKNOWN, CENTRE, OTHER = "Non précisé", "Centre-ville", "Autre"
RARE = 10

# Nom retenu : écritures reconnues (minuscules, sans accents, espaces ni ponctuation)
ALIASES = {
    "Tunis": {
        "La Marsa": "lamarsa marsa marsalespins",
        "L'Aouina": "aouina aouina2 aouina3 laouina",
        "Ain Zaghouan": "ainzaghouan ainzaghouane ainzaghouen ainzaghouannord ainzaghouansud ainzaghouanesud",
        "Gammarth": "gammarth gammarthvillage",
        "Lac 1": "lac1 lesbergesdulac1",
        "Lac 2": "lac2 lelac2 lesbergesdulac2",
        "Jardins de Carthage": "jardinsdecarthage lesjardinsdecarthage",
        "El Menzah": "elmenzah menzah menzah14 menzah5 menzah6 menzah7 menzah8 menzah9 elmenzah9",
        "El Manar": "elmanar elmanar1 elmanar2 manar1 manar2",
        "Le Bardo": "lebardo bardo",
    },
    "Ariana": {
        "La Soukra": "lasoukra soukra",
        "Ennasr": "ennasr ennasr1 ennasr2 citeennasr citeennasr1 citeennasr2",
        "Cité Ghazela": "citeghazela citeelghazala ghazela ghazella",
        "Jardins d'El Menzah": "jardinsdelmenzah1 jardinsdelmenzah2 lesjardinselmenzah1",
        "El Menzah": "elmenzah5 elmenzah6 elmenzah7 elmenzah8 menzah5 menzah6 menzah7 menzah8",
        "Riadh Andalous": "riadhandalous riadhalandalous riadhlandalous",
    },
    "Ben Arous": {
        "El Mourouj": "elmourouj mourouj elmourouj1 elmourouj5 elmourouj6",
        "Nouvelle Médina": "nouvellemedina medinajedida madinajadida",
        "Radès": "rades radesmeliane",
    },
    "Nabeul": {
        "Hammamet": "hammamet",
        "Hammamet Centre": "hammametcentre hammametcentreville hammametville",
        "Hammamet Nord": "hammametnord",
        "Mrezga": "mrezga hammametmrezga",
        "Nabeul AFH": "nabeulafh",
        "Dar Chaabane": "darchaabane darchaabaneelfehri",
    },
    "Sousse": {
        "Hammam Sousse": "hammamsousse",
        "Sahloul": "sahloul sahloul12 sahloul3 sahloul4",
        "Khezama": "khezama khzema khezemaest khezemaouest",
        "Sousse Jawhara": "soussejawhara soussejaouhara citehachedjawhara",
        "El Kantaoui": "elkantaoui kantaoui",
        "Msaken": "msaken",
    },
    "Monastir": {
        "Stah Jabeur": "stahjabeur stahjaber stahjeber stahjebeur sthjabeur sta7jaber sta7jeber stagejabeur "
                       "citestahjabeur monastirstahjabeur monastirstahjaber monastirstagejabeur "
                       "stahjebermonastir stahjabeurmonastit سطحجابر",
        "El Omrane": "omran omrane alomran al3oumran lomran monastirciteomran monastirelomran monastireloomran "
                     "monastiromran monastiromrane العمران المنستيرالعمران",
        "Skanes": "skanes skanesmonastir skaneslafalaise",
    },
    "Médenine": {
        "Houmt Souk": "houmtsouk djerbahoumtsouk houmetessouk",
        "Midoun": "midoun djerbamidoun",
    },
    "Kairouan": {CENTRE: "kairwancentre"},
}

LOOKUP = {
    region: {slug: name for name, slugs in names.items() for slug in slugs.split()}
    for region, names in ALIASES.items()
}


def slug(text):
    return re.sub(r"[^a-z0-9ء-ي]", "", features.plain(text))


def canonical(governorate, written):
    """Nom harmonisé d'une écriture, avant regroupement des quartiers rares."""
    key, region = slug(written), slug(governorate)
    if key in ("", region, f"la{region}"):
        return UNKNOWN
    if key in LOOKUP.get(governorate, {}):
        return LOOKUP[governorate][key]
    if key in ("centreville", f"{region}ville", f"{region}centre", f"{region}centreville"):
        return CENTRE
    return " ".join(str(written).split())


def harmonize(records, minimum=RARE):
    """Remplit « quartier ». Les effectifs sont comptés sur les enregistrements donnés.

    Renvoie une fonction qui donne le quartier d'un autre enregistrement (une ligne écartée)
    d'après les mêmes effectifs.
    """
    counts, spellings = Counter(), {}
    for record in records:
        name = canonical(record["gouvernorat"], record["quartier_saisi"])
        key = (record["gouvernorat"], slug(name))
        counts[key] += 1
        spellings.setdefault(key, Counter())[name] += 1

    def district(record):
        name = canonical(record["gouvernorat"], record["quartier_saisi"])
        if name == UNKNOWN:
            return name
        key = (record["gouvernorat"], slug(name))
        if counts[key] < minimum:
            return OTHER
        # La graphie la plus fréquente représente les écritures non listées
        return min(spellings[key].items(), key=lambda item: (-item[1], item[0]))[0]

    for record in records:
        record["quartier"] = district(record)
    return district
