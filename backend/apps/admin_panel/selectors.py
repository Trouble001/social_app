from django.contrib.auth import get_user_model
from django.db.models import Q

from apps.accounts.models import AccountAuditLog

User = get_user_model()


def list_admin_users(
    *,
    search: str = "",
    is_active: str | None = None,
    is_staff: str | None = None,
    include_deleted: bool = False,
):
    qs = User.objects.select_related("profile").order_by("-created_at")

    if not include_deleted:
        qs = qs.filter(deleted_at__isnull=True)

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
    live_users = User.objects.filter(deleted_at__isnull=True)
    total_users = live_users.count()
    active_users = live_users.filter(is_active=True).count()
    deactivated_users = live_users.filter(
        is_active=False,
        deactivated_at__isnull=False,
    ).count()
    staff_users = live_users.filter(is_staff=True).count()
    verified_users = live_users.filter(is_email_verified=True).count()
    deleted_users = User.objects.filter(deleted_at__isnull=False).count()
    audit_log_count = AccountAuditLog.objects.count()

    return {
        "total_users": total_users,
        "active_users": active_users,
        "inactive_users": total_users - active_users,
        "deactivated_users": deactivated_users,
        "deleted_users": deleted_users,
        "staff_users": staff_users,
        "verified_users": verified_users,
        "audit_log_count": audit_log_count,
        # Extension point for future posts app:
        "total_posts": None,
    }