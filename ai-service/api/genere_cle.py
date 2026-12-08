"""Génère la clé partagée dans ai-service/.env. « python -m api.genere_cle [--remplacer] [--afficher] »."""

import argparse
import secrets
import sys

from . import config


def run(env_file, replace=False, show=False):
    lines = env_file.read_text(encoding="utf-8").splitlines() if env_file.exists() else []
    present = any(line.startswith(config.KEY_NAME + "=") and line.split("=", 1)[1].strip() for line in lines)
    if present and not replace:
        return None, "Une clé existe déjà : --remplacer pour la changer (Express devra recevoir la nouvelle)."
    key = secrets.token_urlsafe(32)
    lines = [line for line in lines if not line.startswith(config.KEY_NAME + "=")]
    lines.append(f"{config.KEY_NAME}={key}")
    env_file.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return (key if show else ""), f"Clé écrite dans {env_file}."


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--remplacer", action="store_true")
    parser.add_argument("--afficher", action="store_true", help="affiche la clé (pour la copier dans backend/.env en 5D)")
    args = parser.parse_args()
    key, message = run(config.ENV_FILE, args.remplacer, args.afficher)
    print(message)
    if key:
        print(key)
    sys.exit(0 if key is not None else 1)


if __name__ == "__main__":
    main()
