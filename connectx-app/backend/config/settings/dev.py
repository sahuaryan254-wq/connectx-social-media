"""Development settings for ConnectX."""
import os
from .base import *  # noqa: F401, F403

DEBUG = True

# Use persistent SQLite + in-memory cache/channels automatically when POSTGRES_HOST is unset
# or USE_SQLITE=True; otherwise connect to PostgreSQL + Redis (Docker/local).
_use_sqlite_default = "True" if not os.getenv("POSTGRES_HOST") else "False"
if os.getenv("USE_SQLITE", _use_sqlite_default).lower() in ("true", "1", "yes"):
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",  # noqa: F405
        }
    }
    CACHES = {
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        }
    }
    CHANNEL_LAYERS = {
        "default": {
            "BACKEND": "channels.layers.InMemoryChannelLayer",
        }
    }
