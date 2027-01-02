from urllib.parse import urlencode

from django.conf import settings
from django.core.mail import send_mail
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from .models import EmailVerificationToken


def send_verification_email(user) -> None:
    if user.is_email_verified:
        return

    _, raw_token = EmailVerificationToken.create_for_user(user, ttl_hours=24)

    frontend_verify_url = getattr(
        settings,
        "FRONTEND_VERIFY_EMAIL_URL",
        "http://localhost:5173/verify-email",
    ).rstrip("/")
    query = urlencode({"token": raw_token})
    verify_link = f"{frontend_verify_url}?{query}"

    greeting_name = (user.full_name or user.username or "there").strip()

    send_mail(
        subject="Verify your email address",
        message=(
            f"Hi {greeting_name},\n\n"
            "Welcome! Please verify your email address by clicking the link below:\n"
            f"{verify_link}\n\n"
            "This link expires in 24 hours. If you did not create an account, you can ignore this email."
        ),
        from_email=getattr(settings, "DEFAULT_FROM_EMAIL", "noreply@example.com"),
        recipient_list=[user.email],
        fail_silently=False,
    )


@transaction.atomic
def verify_email_with_token(raw_token: str):
    token_hash = EmailVerificationToken.hash_token(raw_token.strip())
    token_obj = (
        EmailVerificationToken.objects.select_for_update()
        .select_related("user")
        .filter(token_hash=token_hash)
        .first()
    )

    if not token_obj:
        raise ValidationError({"token": "Invalid verification link."})
    if token_obj.is_used:
        raise ValidationError({"token": "This verification link has already been used."})
    if token_obj.is_expired:
        raise ValidationError({"token": "This verification link has expired. Please request a new one."})

    user = token_obj.user
    if user.deleted_at is not None:
        raise ValidationError({"token": "This account is no longer active."})

    # Ensure the token matches the user's current email address
    if token_obj.email.lower().strip() != user.email.lower().strip():
        raise ValidationError({"token": "This verification link is no longer valid for your email."})

    now = timezone.now()
    token_obj.used_at = now
    token_obj.save(update_fields=["used_at"])

    if not user.is_email_verified:
        user.is_email_verified = True
        user.save(update_fields=["is_email_verified", "updated_at"])

    return user