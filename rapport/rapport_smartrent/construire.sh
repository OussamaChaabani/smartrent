#!/bin/sh
# Génère le Word puis le PDF (depuis la racine du dépôt).
set -e
python rapport/rapport_smartrent/generer.py
powershell -ExecutionPolicy Bypass -File rapport/rapport_smartrent/exporter.ps1
