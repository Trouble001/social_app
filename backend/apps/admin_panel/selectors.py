from django.contrib.auth import get_user_model
from django.db.models import Q

User = get_user_model()


def list_admin_users(*, search: str = "", is_active: str | None = None, is_staff: str | None = None):
    qs = User.objects.select_related("profile").order_by("-created_at")

    if search and search.strip():
        term = search.strip()
        qs = qs.filter(
            Q(email__icontains=term)
            | Q(username__icontains=term)
            | Q(full_name__icontains=term)
        )

    if is_active in ("true", "false"):
        qs = qs.filter(is_active=(is_active == "true"))

    if is_staff in ("true", "false"):
        qs = qs.filter(is_staff=(is_staff == "true"))

    return qs


def get_admin_user_by_id(user_id):
    return User.objects.select_related("profile").filter(pk=user_id).first()


def get_admin_overview_stats() -> dict:
    total_users = User.objects.count()
    active_users = User.objects.filter(is_active=True).count()
    staff_users = User.objects.filter(is_staff=True).count()
    verified_users = User.objects.filter(is_email_verified=True).count()

    return {
        "total_users": total_users,
        "active_users": active_users,
        "inactive_users": total_users - active_users,
        "staff_users": staff_users,
        "verified_users": verified_users,
        # Extension point for future posts app:
        "total_posts": None,
    }