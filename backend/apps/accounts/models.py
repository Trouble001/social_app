import uuid
import hashlib
import secrets
from datetime import timedelta
from django.conf import settings
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.core.validators import RegexValidator
from django.db import models
from django.utils import timezone

from apps.core.models import TimeStampedModel
from .managers import UserManager

username_validator = RegexValidator(
    regex=r"^[a-zA-Z0-9._]{3,30}$",
    message="Username must be 3-30 characters and contain only letters, numbers, dots, or underscores.",
)


def user_avatar_upload_path(instance, filename: str) -> str:
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else "jpg"
    return f"avatars/{instance.user.id}/{uuid.uuid4().hex}.{ext}"


class User(AbstractBaseUser, PermissionsMixin, TimeStampedModel):
    """Custom authentication user model."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    username = models.CharField(
        max_length=30,
        unique=True,
        db_index=True,
        validators=[username_validator],
    )
    full_name = models.CharField(max_length=150)

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_email_verified = models.BooleanField(default=False)
    email_verified_at = models.DateTimeField(null=True, blank=True)

    # Account lifecycle timestamps
    deactivated_at = models.DateTimeField(null=True, blank=True)
    deleted_at = models.DateTimeField(null=True, blank=True, db_index=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username", "full_name"]

    class Meta:
        ordering = ["-created_at"]

    def save(self, *args, **kwargs):
        if self.email:
            self.email = self.email.lower().strip()
        if self.username:
            self.username = self.username.lower().strip()
        if self.full_name:
            self.full_name = self.full_name.strip()
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"@{self.username} ({self.email})"


class Profile(TimeStampedModel):
    """Extended user profile for bio and avatar media."""

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="profile",
    )
    bio = models.TextField(max_length=300, blank=True, default="")
    avatar = models.ImageField(upload_to=user_avatar_upload_path, blank=True, null=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Profile({self.user.username})"


class AccountAuditLog(models.Model):
    """Append-only accountability log that survives user anonymization/deletion."""

    class Action(models.TextChoices):
        DEACTIVATED = "deactivated", "Deactivated"
        REACTIVATED = "reactivated", "Reactivated"
        DELETED_ANONYMIZED = "deleted_anonymized", "Deleted (Anonymized)"
        ADMIN_UPDATED = "admin_updated", "Admin Updated"
        ADMIN_DELETED_ANONYMIZED = "admin_deleted_anonymized", "Admin Deleted (Anonymized)"

    class ActorType(models.TextChoices):
        USER = "user", "User"
        ADMIN = "admin", "Admin"
        SYSTEM = "system", "System"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    target_user_id = models.UUIDField(db_index=True)
    target_username_snapshot = models.CharField(max_length=64, blank=True)
    actor_type = models.CharField(max_length=16, choices=ActorType.choices)
    actor_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="account_audit_actions",
    )
    action = models.CharField(max_length=32, choices=Action.choices, db_index=True)
    reason = models.CharField(max_length=255, blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(default=timezone.now, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["target_user_id", "-created_at"]),
        ]

    def __str__(self) -> str:
        return f"{self.action} target={self.target_user_id}"


# Email verification and token
class EmailVerificationToken(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="email_verification_tokens",
    )
    email = models.EmailField(
        help_text="Snapshot of the email address this token is allowed to verify."
    )
    token_hash = models.CharField(max_length=64, unique=True, db_index=True)
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)
        indexes = [
            models.Index(fields=["user", "used_at", "expires_at"]),
        ]

    def __str__(self) -> str:
        return f"VerificationToken({self.email}, used={bool(self.used_at)})"

    @staticmethod
    def hash_token(raw_token: str) -> str:
        return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()

    @classmethod
    def create_for_user(cls, user, ttl_hours: int = 24):
        """Invalidate older unused tokens and return (instance, raw_token)."""
        now = timezone.now()
        cls.objects.filter(user=user, used_at__isnull=True).update(used_at=now)

        raw_token = secrets.token_urlsafe(32)
        instance = cls.objects.create(
            user=user,
            email=user.email.lower().strip(),
            token_hash=cls.hash_token(raw_token),
            expires_at=now + timedelta(hours=ttl_hours),
        )
        return instance, raw_token

    @property
    def is_expired(self) -> bool:
        return timezone.now() >= self.expires_at

    @property
    def is_used(self) -> bool:
        return self.used_at is not None