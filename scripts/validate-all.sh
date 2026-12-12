#!/usr/bin/env bash
# End-to-end validation script for ConnectX (run in WSL Ubuntu)
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "=== [1/5] Backend Django check, migrations check & pytest ==="
cd "$ROOT_DIR/connectx-app/backend"
python3 -m venv .venv_val || true
source .venv_val/bin/activate
pip install -q -r requirements-dev.txt
python manage.py check --settings=config.settings.test
python manage.py makemigrations --check --dry-run --settings=config.settings.test
pytest
flake8 .
deactivate

echo "=== [2/5] Frontend install, lint, test & production build ==="
cd "$ROOT_DIR/connectx-app/frontend"
if [ -f package-lock.json ]; then npm ci; else npm install --no-audit --no-fund; fi
npm run lint
npm test
npm run build

echo "=== [3/5] Docker Compose config validation ==="
cd "$ROOT_DIR/connectx-app"
cp -n .env.example .env || true
docker compose config >/dev/null
echo "[OK] docker-compose.yml is valid"

echo "=== [4/5] Kustomize build validation (base, dev, prod) ==="
cd "$ROOT_DIR/connectx-gitops"
kubectl kustomize base/ >/dev/null
kubectl kustomize overlays/development/ >/dev/null
kubectl kustomize overlays/production/ >/dev/null
echo "[OK] All Kustomize overlays render cleanly"

echo "=== [5/5] Summary ==="
echo "All automated local validations passed!"
