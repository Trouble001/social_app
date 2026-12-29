import uuid
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.core.validators import RegexValidator
from django.db import models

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