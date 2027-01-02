from urllib.parse import urlencode

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.core.exceptions import PermissionDenied
from django.core.mail import send_mail
from django.db import transaction
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from rest_framework.exceptions import AuthenticationFailed, ValidationError
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .lifecycle_services import anonymize_delete_user_account
from .models import AccountAuditLog, Profile
from .email_verification_services import send_verification_email

User = get_user_model()
token_generator = PasswordResetTokenGenerator()


def issue_token_pair(user) -> dict[str, str]:
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
    }


@transaction.atomic
def register_user(validated_data: dict) -> tuple[object, dict[str, str]]:
    bio = validated_data.pop("bio", "")
    avatar = validated_data.pop("avatar", None)
    validated_data.pop("repeat_password", None)
    password = validated_data.pop("password")

    user = User.objects.create_user(password=password, **validated_data)
    profile, _ = Profile.objects.get_or_create(user=user)
    profile.bio = bio.strip()
    if avatar is not None:
        profile.avatar = avatar
    profile.save()

    user.refresh_from_db()
    send_verification_email(user)
    tokens = issue_token_pair(user)
    return user, tokens


def rotate_refresh_token(raw_refresh_token: str | None) -> dict[str, str]:
    if not raw_refresh_token:
        raise AuthenticationFailed("Refresh token is missing.")

    try:
        old_token = RefreshToken(raw_refresh_token)
        user_id = old_token.get("user_id")
        user = User.objects.filter(pk=user_id, is_active=True).first()
        if not user:
            raise AuthenticationFailed("User associated with token is inactive or missing.")

        if settings.SIMPLE_JWT.get("BLACKLIST_AFTER_ROTATION", True):
            old_token.blacklist()

        return issue_token_pair(user)
    except TokenError as exc:
        raise AuthenticationFailed("Refresh token is invalid or expired.") from exc


def blacklist_refresh_token(raw_refresh_token: str | None) -> None:
    if not raw_refresh_token:
        return
    try:
        token = RefreshToken(raw_refresh_token)
        token.blacklist()
    except TokenError:
        # Already expired or blacklisted; treat logout as idempotent.
        pass


@transaction.atomic
def update_user_profile(user, validated_data: dict):
    profile, _ = Profile.objects.get_or_create(user=user)

    user_changed = False
    for field in ("username", "full_name"):
        if field in validated_data:
            setattr(user, field, validated_data[field])
            user_changed = True
    if user_changed:
        user.full_clean()
        user.save()

    profile_changed = False
    if "bio" in validated_data:
        profile.bio = validated_data["bio"].strip()
        profile_changed = True
    if "avatar" in validated_data:
        profile.avatar = validated_data["avatar"]
        profile_changed = True
    if profile_changed:
        profile.save()

    user.refresh_from_db()
    return user


def change_user_password(user, new_password: str) -> None:
    user.set_password(new_password)
    user.save(update_fields=["password", "updated_at"])


def send_password_reset_email(email: str) -> None:
    normalized = email.lower().strip()
    user = User.objects.filter(email=normalized, is_active=True).first()
    if not user:
        # Always return generic success to avoid account enumeration.
        return

    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = token_generator.make_token(user)
    frontend_url = getattr(
        settings,
        "FRONTEND_RESET_URL",
        "http://localhost:5173/reset-password",
    ).rstrip("/")
    query = urlencode({"uid": uid, "token": token})
    reset_link = f"{frontend_url}?{query}"

    greeting_name = (user.full_name or user.username or "there").strip()

    send_mail(
        subject="Reset your password",
        message=(
            f"Hi {greeting_name},\n\n"
            f"Use the link below to reset your password:\n{reset_link}\n\n"
            "If you did not request this, you can safely ignore this email."
        ),
        from_email=getattr(settings, "DEFAULT_FROM_EMAIL", "noreply@example.com"),
        recipient_list=[user.email],
        fail_silently=False,
    )


def confirm_password_reset(user, new_password: str) -> None:
    if not new_password:
        raise ValidationError({"new_password": "New password is required."})
    user.set_password(new_password)
    user.save(update_fields=["password", "updated_at"])


def _has_other_active_superuser(target_user) -> bool:
    return (
        User.objects.filter(
            is_superuser=True,
            is_active=True,
            deleted_at__isnull=True,
        )
        .exclude(pk=target_user.pk)
        .exists()
    )


def delete_user_by_admin(*, actor, target_user, reason: str = "") -> None:
    if actor.pk == target_user.pk:
        raise PermissionDenied(
            "You cannot delete your own account from the admin panel. Use account settings instead."
        )

    if (target_user.is_staff or target_user.is_superuser) and not actor.is_superuser:
        raise PermissionDenied("Only a superuser can delete staff or superuser accounts.")

    if target_user.is_superuser and not _has_other_active_superuser(target_user):
        raise ValidationError({"detail": "Cannot delete the last active superuser account."})

    anonymize_delete_user_account(
        target_user=target_user,
        actor_type=AccountAuditLog.ActorType.ADMIN,
        actor_user=actor,
        reason=reason,
        audit_action=AccountAuditLog.Action.ADMIN_DELETED_ANONYMIZED,
    )