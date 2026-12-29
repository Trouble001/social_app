from rest_framework import status
from rest_framework.response import Response


def success_response(
    data=None,
    message: str = "Request successful.",
    status_code: int = status.HTTP_200_OK,
    cookies: dict | None = None,
) -> Response:
    payload = {
        "success": True,
        "status_code": status_code,
        "message": message,
        "data": data,
    }
    response = Response(payload, status=status_code)
    if cookies:
        for name, cookie_cfg in cookies.items():
            response.set_cookie(key=name, **cookie_cfg)
    return response


def error_response(
    message: str = "Request failed.",
    errors=None,
    status_code: int = status.HTTP_400_BAD_REQUEST,
) -> Response:
    payload = {
        "success": False,
        "status_code": status_code,
        "message": message,
        "errors": errors,
    }
    return Response(payload, status=status_code)