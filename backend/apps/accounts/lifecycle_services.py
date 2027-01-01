from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from .models import AccountAuditLog, Profile, User


def record_account_audit(
    *,
    target_user,
    actor_type: str,
    action: str,
    actor_user=None,
    reason: str = "",
    metadata: dict | None = None,
) -> AccountAuditLog:
    return AccountAuditLog.objects.create(
        target_user_id=target_user.id,
        target_username_snapshot=target_user.username or "",
        actor_type=actor_type,
        actor_user=actor_user,
        action=action,
        reason=(reason or "").strip()[:255],
        metadata=metadata or {},
    )


@transaction.atomic
def deactivate_own_account(*, user: User, reason: str = "") -> None:
    if user.deleted_at is not None:
        raise ValidationError({"detail": "This account has already been permanently deleted."})
    if user.is_superuser:
        raise PermissionDenied("Superuser accounts cannot self-deactivate.")

    now = timezone.now()
    user.is_active = False
    user.deactivated_at = now
    user.save(update_fields=["is_active", "deactivated_at", "updated_at"])

    record_account_audit(
        target_user=user,
        actor_type=AccountAuditLog.ActorType.USER,
        actor_user=user,
        action=AccountAuditLog.Action.DEACTIVATED,
        reason=reason,
        metadata={"deactivated_at": now.isoformat()},
    )


@transaction.atomic
def reactivate_user_on_login(*, user: User) -> User:
    if user.deleted_at is not None:
        raise ValidationError({"detail": "This account has been permanently deleted."})

    now = timezone.now()
    previous_deactivated_at = user.deactivated_at
    user.is_active = True
    user.deactivated_at = None
    user.save(update_fields=["is_active", "deactivated_at", "updated_at"])

    record_account_audit(
        target_user=user,
        actor_type=AccountAuditLog.ActorType.USER,
        actor_user=user,
        action=AccountAuditLog.Action.REACTIVATED,
        reason="Automatic reactivation on login",
        metadata={
            "previous_deactivated_at": (
                previous_deactivated_at.isoformat() if previous_deactivated_at else None
            ),
            "reactivated_at": now.isoformat(),
        },
    )
    user.refresh_from_db()
    return user


@transaction.atomic
def anonymize_delete_user_account(
    *,
    target_user: User,
    actor_type: str,
    actor_user=None,
    reason: str = "",
    audit_action: str = AccountAuditLog.Action.DELETED_ANONYMIZED,
) -> None:
    if actor_type == AccountAuditLog.ActorType.ADMIN and actor_user is not None:
        if actor_user.pk == target_user.pk:
            raise ValidationError({"detail": "You cannot delete your own account."})
        if target_user.is_superuser and not actor_user.is_superuser:
            raise PermissionDenied("Only a superuser can delete a superuser.")

    if target_user.deleted_at is not None:
        raise ValidationError({"detail": "This account is already deleted."})

    now = timezone.now()
    metadata = {
        "mode": "anonymize",
        "had_staff": target_user.is_staff,
        "had_superuser": target_user.is_superuser,
        "was_email_verified": target_user.is_email_verified,
        "deleted_at": now.isoformat(),
    }

    record_account_audit(
        target_user=target_user,
        actor_type=actor_type,
        actor_user=actor_user,
        action=audit_action,
        reason=reason,
        metadata=metadata,
    )

    short_id = target_user.id.hex[:12]
    target_user.email = f"deleted_{target_user.id}@invalid.local"
    target_user.username = f"del_{short_id}"
    target_user.full_name = "Deleted User"
    target_user.is_active = False
    target_user.is_staff = False
    target_user.is_superuser = False
    target_user.is_email_verified = False
    target_user.deleted_at = now
    target_user.deactivated_at = None
    target_user.set_unusable_password()
    target_user.save(
        update_fields=[
            "email",
            "username",
            "full_name",
            "is_active",
            "is_staff",
            "is_superuser",
            "is_email_verified",
            "deleted_at",
            "deactivated_at",
            "password",
            "updated_at",
        ]
    )

    profile = Profile.objects.filter(user=target_user).first()
    if profile:
        if profile.avatar:
            profile.avatar.delete(save=False)
        profile.bio = ""
        profile.save(update_fields=["bio", "avatar", "updated_at"])