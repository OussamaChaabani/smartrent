"""Rend les diagrammes PlantUML (diagrammes/*.puml) en PNG nets dans images/diagrammes/.

Usage : python rapport/rapport_smartrent/diagrammes.py   (PLANTUML_JAR = chemin de plantuml.jar)
"""
import os
import subprocess
from pathlib import Path

ICI = Path(__file__).parent
JAR = os.environ.get('PLANTUML_JAR', str(Path.home() / 'tp05tools' / 'plantuml.jar'))
SORTIE = ICI / 'images' / 'diagrammes'

SORTIE.mkdir(parents=True, exist_ok=True)
sources = sorted(p for p in (ICI / 'diagrammes').glob('*.puml') if not p.name.startswith('_'))
subprocess.run(['java', '-DPLANTUML_LIMIT_SIZE=16384', '-jar', JAR, '-charset', 'UTF-8', '-tpng', '-o', str(SORTIE),
                *map(str, sources)], check=True)
print(len(sources), 'diagrammes rendus dans', SORTIE)
