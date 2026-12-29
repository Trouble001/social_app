from .base import *  # noqa: F401,F403

DEBUG = False

# Explicit production origins (override base.py defaults)
CORS_ALLOWED_ORIGINS = config('CORS_ALLOWED_ORIGINS', cast=Csv())
CSRF_TRUSTED_ORIGINS = config('CSRF_TRUSTED_ORIGINS', cast=Csv())

# Cookies & HTTPS enforcement
AUTH_COOKIE_SECURE = True
AUTH_COOKIE_SAMESITE = config('COOKIE_SAMESITE', default='Lax')

SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True

# Browser hardening headers
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = 'same-origin'
X_FRAME_OPTIONS = 'DENY'
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True

MAILERS = {
    'default': {
        'BACKEND': 'django.core.mail.backends.smtp.EmailBackend',
        'OPTIONS': {
            'host': config('EMAIL_HOST'),
            'port': config('EMAIL_PORT', default=587, cast=int),
            'use_tls': config('EMAIL_USE_TLS', default=True, cast=bool),
            'username': config('EMAIL_HOST_USER'),
            'password': config('EMAIL_HOST_PASSWORD'),
        },
    }
}