"""Génère rapport/RAPPORT_SmartRent.docx.

Prérequis : pip install python-docx pillow. Usage, depuis la racine du dépôt :
    python rapport/rapport_smartrent/generer.py
    powershell -ExecutionPolicy Bypass -File rapport/rapport_smartrent/exporter.ps1
"""
import importlib
import sys
from pathlib import Path

ICI = Path(__file__).parent
sys.path.insert(0, str(ICI))
sys.dont_write_bytecode = True

from moteur import Rapport  # noqa: E402
from references import REFERENCES  # noqa: E402

PARTIES = ['ouverture', 'chapitre1', 'chapitre2', 'chapitre3', 'chapitre4', 'fin']

rapport = Rapport(REFERENCES)
for nom in PARTIES:
    if (ICI / 'contenu' / f'{nom}.py').exists():
        importlib.import_module(f'contenu.{nom}').ecrire(rapport)
sortie = ICI.parent / 'RAPPORT_SmartRent.docx'
rapport.construire(sortie)
print('Document créé :', sortie)
