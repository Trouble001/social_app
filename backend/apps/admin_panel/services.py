from django.db import transaction
from rest_framework.exceptions import PermissionDenied, ValidationError

from apps.accounts.models import Profile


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
    user_changed = False
    for field in user_fields:
        if field in validated_data:
            setattr(target_user, field, validated_data[field])
            user_changed = True

    if user_changed:
        target_user.full_clean()
        target_user.save()

    if "bio" in validated_data:
        profile, _ = Profile.objects.get_or_create(user=target_user)
        profile.bio = validated_data["bio"].strip()
        profile.save()

    target_user.refresh_from_db()
    return target_user


@transaction.atomic
def delete_user_by_admin(*, actor, target_user) -> None:
    if actor.pk == target_user.pk:
        raise ValidationError({"detail": "You cannot delete your own account."})
    if target_user.is_superuser and not actor.is_superuser:
        raise PermissionDenied("Only a superuser can delete a superuser.")
    target_user.delete()