"""Development settings for ConnectX."""
import os
from .base import *  # noqa: F401, F403

DEBUG = True

# Allow SQLite fallback only when USE_SQLITE=True for quick local dev without Postgres
if os.getenv("USE_SQLITE", "False").lower() in ("true", "1", "yes"):
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",  # noqa: F405
        }
    }
