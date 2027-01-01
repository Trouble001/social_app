from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import AccountAuditLog, Profile, User


class ProfileInline(admin.StackedInline):
    model = Profile
    can_delete = False
    extra = 0
    readonly_fields = ("created_at", "updated_at")


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    inlines = (ProfileInline,)
    list_display = (
        "email",
        "username",
        "full_name",
        "is_email_verified",
        "is_staff",
        "is_active",
        "deleted_at",
    )
    list_filter = (
        "is_staff",
        "is_superuser",
        "is_active",
        "is_email_verified",
        "deleted_at",
    )
    search_fields = ("email", "username", "full_name")
    ordering = ("-created_at",)
    readonly_fields = ("created_at", "updated_at", "deactivated_at", "deleted_at")

    fieldsets = (
        (None, {"fields": ("email", "username", "full_name", "password")}),
        (
            "Permissions",
            {
                "fields": (
                    "is_active",
                    "is_staff",
                    "is_superuser",
                    "is_email_verified",
                    "groups",
                    "user_permissions",
                )
            },
        ),
        (
            "Important dates",
            {
                "fields": (
                    "last_login",
                    "deactivated_at",
                    "deleted_at",
                    "created_at",
                    "updated_at",
                )
            },
        ),
    )
    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": (
                    "email",
                    "username",
                    "full_name",
                    "password1",
                    "password2",
                    "is_staff",
                    "is_active",
                ),
            },
        ),
    )


@admin.register(AccountAuditLog)
class AccountAuditLogAdmin(admin.ModelAdmin):
    list_display = (
        "action",
        "target_username_snapshot",
        "target_user_id",
        "actor_type",
        "actor_user",
        "created_at",
    )
    list_filter = ("action", "actor_type")
    search_fields = ("target_username_snapshot", "target_user_id", "reason")
    ordering = ("-created_at",)
    readonly_fields = (
        "id",
        "target_user_id",
        "target_username_snapshot",
        "actor_type",
        "actor_user",
        "action",
        "reason",
        "metadata",
        "created_at",
    )

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False