"""Recadre les captures de rapport/captures/ (le haut de page) pour qu'elles restent lisibles dans le rapport."""
from pathlib import Path

from PIL import Image

ICI = Path(__file__).parent
SOURCE = ICI.parent / 'captures'
SORTIE = ICI / 'images' / 'captures'

# nom de la capture -> hauteur gardée en pixels (None : toute la capture)
CAPTURES = {
    '01-connexion-google-fr-bureau': 900, '01-connexion-google-fr-telephone': 800,
    '11-profil-fr-bureau': None,
    '03-recherche-fr-bureau': None, '03-recherche-fr-telephone': 1200,
    '04-carte-fr-bureau': 1330,
    '05-fiche-fr-bureau': 1560, 
    '06-favoris-fr-bureau': 700,
    '07-comparer-fr-bureau': None,
    '08-tableau-de-bord-fr-bureau': None,
    '09-mes-annonces-fr-bureau': 740,
    '10-publication-fr-bureau': 790, '10-publication-fr-telephone': None, '06-favoris-fr-telephone': None,
    '03-recherche-ar-bureau': None, '05-fiche-ar-telephone': 1200,
}

# nom -> (capture, zone (gauche, haut, droite, bas)) pour ne montrer qu'un bloc de la page
BLOCS = {
    'bloc-prix': ('05-fiche-fr-bureau', (60, 880, 800, 1345)),
    'bloc-score': ('05-fiche-fr-bureau', (60, 1352, 800, 1705)),
}

if __name__ == '__main__':
    SORTIE.mkdir(parents=True, exist_ok=True)
    for nom, hauteur in CAPTURES.items():
        image = Image.open(SOURCE / f'{nom}.png').convert('RGB')
        if hauteur:
            image = image.crop((0, 0, image.width, min(hauteur, image.height)))
        image.save(SORTIE / f'{nom}.png', optimize=True)
    for nom, (capture, zone) in BLOCS.items():
        Image.open(SOURCE / f'{capture}.png').convert('RGB').crop(zone).save(SORTIE / f'{nom}.png', optimize=True)
    print(len(CAPTURES) + len(BLOCS), 'captures dans', SORTIE)
