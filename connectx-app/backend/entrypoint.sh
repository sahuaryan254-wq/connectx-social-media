#!/bin/sh
set -e

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
  echo "Waiting for PostgreSQL..."
  python -c "
import os, time, psycopg
host = os.getenv('POSTGRES_HOST', 'postgres')
port = os.getenv('POSTGRES_PORT', '5432')
db = os.getenv('POSTGRES_DB', 'connectx')
user = os.getenv('POSTGRES_USER', 'connectx_user')
pw = os.getenv('POSTGRES_PASSWORD', '')
for _ in range(30):
    try:
        with psycopg.connect(host=host, port=port, dbname=db, user=user, password=pw):
            break
    except Exception:
        time.sleep(2)
else:
    raise RuntimeError('PostgreSQL not reachable')
"
  python manage.py migrate --noinput
  python manage.py collectstatic --noinput
  if [ "${SEED_DEMO_USER:-false}" = "true" ]; then
    python manage.py seed_demo --force
  fi
fi

exec "$@"
