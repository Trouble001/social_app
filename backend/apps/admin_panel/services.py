from django.db import transaction
from rest_framework.exceptions import PermissionDenied, ValidationError

from apps.accounts.lifecycle_services import (
    anonymize_delete_user_account,
    record_account_audit,
)
from apps.accounts.models import AccountAuditLog, Profile


@transaction.atomic
def update_user_by_admin(*, actor, target_user, validated_data: dict):
    if actor.pk == target_user.pk:
        if validated_data.get("is_active") is False:
            raise ValidationError({"is_active": "You cannot deactivate your own account."})
        if validated_data.get("is_staff") is False and not actor.is_superuser:
            raise PermissionDenied("Only a superuser can remove your own staff access.")

    if target_user.is_superuser and not actor.is_superuser:
        if "is_staff" in validated_data or "is_active" in validated_data:
            raise PermissionDenied("Only a superuser can modify another superuser's privileges.")

    user_fields = ("email", "username", "full_name", "is_active", "is_staff", "is_email_verified")
    changed_fields = []
    for field in user_fields:
        if field in validated_data and getattr(target_user, field) != validated_data[field]:
            setattr(target_user, field, validated_data[field])
            changed_fields.append(field)

    if changed_fields:
        target_user.full_clean()
        target_user.save()

    bio_changed = False
    if "bio" in validated_data:
        profile, _ = Profile.objects.get_or_create(user=target_user)
        new_bio = validated_data["bio"].strip()
        if profile.bio != new_bio:
            profile.bio = new_bio
            profile.save()
            bio_changed = True

    if changed_fields or bio_changed:
        record_account_audit(
            target_user=target_user,
            actor_type=AccountAuditLog.ActorType.ADMIN,
            actor_user=actor,
            action=AccountAuditLog.Action.ADMIN_UPDATED,
            metadata={"changed_fields": changed_fields, "bio_changed": bio_changed},
        )

    target_user.refresh_from_db()
    return target_user


@transaction.atomic
def delete_user_by_admin(*, actor, target_user, reason: str = "") -> None:
    anonymize_delete_user_account(
        target_user=target_user,
        actor_type=AccountAuditLog.ActorType.ADMIN,
        actor_user=actor,
        reason=reason or "Deleted by admin",
        audit_action=AccountAuditLog.Action.ADMIN_DELETED_ANONYMIZED,
    )