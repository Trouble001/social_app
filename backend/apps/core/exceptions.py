from django.core.exceptions import PermissionDenied, ValidationError as DjangoValidationError
from django.http import Http404
from rest_framework import status
from rest_framework.exceptions import APIException, AuthenticationFailed, NotAuthenticated
from rest_framework.views import exception_handler

from .responses import error_response


def _extract_message(exc: Exception, default: str) -> str:
    if isinstance(exc, APIException):
        detail = exc.detail
        if isinstance(detail, dict):
            return str(detail.get("detail", default))
        if isinstance(detail, list) and detail:
            return str(detail[0])
        if detail:
            return str(detail)
    return str(exc) if str(exc) else default


def custom_exception_handler(exc, context):
    """Global DRF exception handler returning a uniform error envelope."""
    if isinstance(exc, DjangoValidationError):
        message = "Validation failed."
        errors = exc.message_dict if hasattr(exc, "message_dict") else exc.messages
        return error_response(
            message=message,
            errors=errors,
            status_code=status.HTTP_400_BAD_REQUEST,
        )

    if isinstance(exc, Http404):
        return error_response(
            message="Resource not found.",
            errors=None,
            status_code=status.HTTP_404_NOT_FOUND,
        )

    if isinstance(exc, PermissionDenied):
        return error_response(
            message="You do not have permission to perform this action.",
            errors=None,
            status_code=status.HTTP_403_FORBIDDEN,
        )

    response = exception_handler(exc, context)

    if response is None:
        # Unhandled server error (500)
        return error_response(
            message="An unexpected internal server error occurred.",
            errors=None,
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    status_code = response.status_code
    default_message = "Request failed."

    if isinstance(exc, (NotAuthenticated, AuthenticationFailed)):
        default_message = "Authentication failed."
    elif status_code == status.HTTP_404_NOT_FOUND:
        default_message = "Resource not found."
    elif status_code == status.HTTP_429_TOO_MANY_REQUESTS:
        default_message = "Too many requests. Please try again later."

    message = _extract_message(exc, default_message)
    errors = response.data if isinstance(response.data, (dict, list)) else {"detail": response.data}

    return error_response(
        message=message,
        errors=errors,
        status_code=status_code,
    )