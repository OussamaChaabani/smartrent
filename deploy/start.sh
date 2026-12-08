#!/bin/bash
# Démarrage du conteneur : service IA en arrière-plan (relancé s'il s'arrête), puis API Express au premier plan.
# Si Express s'arrête, le conteneur s'arrête et l'hébergeur le relance.
set -u

(
  cd /app/ai-service
  while true; do
    python -m api
    echo "Service IA arrêté (code $?), nouvel essai dans 5 s." >&2
    sleep 5
  done
) &

cd /app/backend
export PORT="${PORT:-10000}"
exec node src/server.js
