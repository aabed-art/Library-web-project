"""Isolated Django test settings for the Phase 2 checkout."""
from pathlib import Path
from tempfile import gettempdir
from uuid import uuid4

BASE_DIR = Path(__file__).resolve().parent.parent
SECRET_KEY = "only-for-isolated-loan-tests"
ROOT_URLCONF = "loan_tests.urls"
# Concurrent requests need independent connections to the same SQLite file.
DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.sqlite3",
        "NAME": ":memory:",
        "TEST": {"NAME": str(Path(gettempdir()) / f"loan-test-{uuid4()}.sqlite3")},
    }
}
DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
TIME_ZONE = "Africa/Cairo"
USE_TZ = True
AUTH_USER_MODEL = "library.User"
LOGIN_URL = "login"
LOGOUT_REDIRECT_URL = "login"

INSTALLED_APPS = [
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "loan_tests.apps.LoanTestConfig",
]
MIDDLEWARE = [
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
]
TEMPLATES = [{
    "BACKEND": "django.template.backends.django.DjangoTemplates",
    "DIRS": [BASE_DIR / "templates"],
    "APP_DIRS": True,
    "OPTIONS": {
        "context_processors": [
            "django.template.context_processors.request",
            "django.contrib.auth.context_processors.auth",
            "django.contrib.messages.context_processors.messages",
        ]
    },
}]
STATIC_URL = "/static/"
STATICFILES_DIRS = [BASE_DIR / "static"]
