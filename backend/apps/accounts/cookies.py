from django.conf import settings


def is_mobile_client(request) -> bool:
    client_type = request.headers.get("X-Client-Type", "").strip().lower()
    return client_type in {"mobile", "react-native", "ios", "android"}


def build_auth_cookies(access_token: str, refresh_token: str) -> dict:
    access_max_age = int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds())
    refresh_max_age = int(settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds())

    common = {
        "httponly": True,
        "secure": settings.AUTH_COOKIE_SECURE,
        "samesite": settings.AUTH_COOKIE_SAMESITE,
        "path": "/",
    }

    return {
        settings.AUTH_COOKIE_ACCESS: {
            "value": access_token,
            "max_age": access_max_age,
            **common,
        },
        settings.AUTH_COOKIE_REFRESH: {
            "value": refresh_token,
            "max_age": refresh_max_age,
            **common,
        },
    }


def clear_auth_cookies(response) -> None:
    response.delete_cookie(settings.AUTH_COOKIE_ACCESS, path="/", samesite=settings.AUTH_COOKIE_SAMESITE)
    response.delete_cookie(settings.AUTH_COOKIE_REFRESH, path="/", samesite=settings.AUTH_COOKIE_SAMESITE)