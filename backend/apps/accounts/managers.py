from django.contrib.auth.base_user import BaseUserManager
from django.core.exceptions import ValidationError


class UserManager(BaseUserManager):
    """Custom manager supporting email-first authentication with unique username."""

    def create_user(self, email: str, username: str, full_name: str, password: str | None = None, **extra_fields):
        if not email:
            raise ValidationError("An email address is required.")
        if not username:
            raise ValidationError("A username is required.")
        if not full_name:
            raise ValidationError("Full name is required.")

        email = self.normalize_email(email).lower().strip()
        username = username.strip().lower()
        full_name = full_name.strip()

        extra_fields.setdefault("is_active", True)
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)

        user = self.model(
            email=email,
            username=username,
            full_name=full_name,
            **extra_fields,
        )
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()

        user.full_clean()
        user.save(using=self._db)
        return user

    def create_superuser(self, email: str, username: str, full_name: str, password: str, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)
        extra_fields.setdefault("is_email_verified", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(
            email=email,
            username=username,
            full_name=full_name,
            password=password,
            **extra_fields,
        )