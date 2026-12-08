# Image unique : API Express (public) + service IA FastAPI (127.0.0.1 seulement, dans le même conteneur).
# Construite par Render depuis la racine du dépôt (voir render.yaml et DEPLOIEMENT.md).

# --- 1. Dépendances Node de l'API (Node 22, comme « engines » du backend) ---
FROM node:22-slim AS api
WORKDIR /app/backend
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev
COPY backend/src ./src
COPY backend/scripts ./scripts

# --- 2. Image finale : Python 3.12 + le binaire Node copié de l'étape 1 ---
FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 NODE_ENV=production
WORKDIR /app

# Même base Debian pour Node et Python ; libstdc++ est requise par Node
RUN apt-get update && apt-get install -y --no-install-recommends libstdc++6 bash \
    && rm -rf /var/lib/apt/lists/*
COPY --from=api /usr/local/bin/node /usr/local/bin/node

# Version de scikit-learn fixée : le service refuse un modèle entraîné avec une autre version
COPY ai-service/requirements-api.txt ai-service/requirements-api.txt
RUN pip install --no-cache-dir -r ai-service/requirements-api.txt

COPY --from=api /app/backend ./backend
COPY ai-service/api ./ai-service/api
COPY ai-service/modele ./ai-service/modele
COPY ai-service/preparation ./ai-service/preparation
COPY ai-service/models ./ai-service/models
COPY ai-service/scraping/__init__.py ai-service/scraping/features.py ./ai-service/scraping/
COPY deploy/start.sh ./start.sh

RUN useradd --system --no-create-home smartrent && chmod +x start.sh
USER smartrent

# Render fournit PORT ; Express écoute dessus. Le service IA reste sur 127.0.0.1:8000.
EXPOSE 10000
CMD ["./start.sh"]
