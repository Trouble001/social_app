from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.utils.encoding import force_str
from django.utils.http import urlsafe_base64_decode
from rest_framework import serializers
from .lifecycle_services import reactivate_user_on_login

User = get_user_model()
token_generator = PasswordResetTokenGenerator()

MAX_AVATAR_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_AVATAR_TYPES = {"image/jpeg", "image/png", "image/webp"}


class UserSummarySerializer(serializers.ModelSerializer):
    bio = serializers.CharField(source="profile.bio", read_only=True)
    avatar = serializers.ImageField(source="profile.avatar", read_only=True)

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "username",
            "full_name",
            "is_email_verified",
            "is_staff",
            "is_superuser",
            "bio",
            "avatar",
            "created_at",
        )
        read_only_fields = fields


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=30)
    email = serializers.EmailField()
    full_name = serializers.CharField(max_length=150)
    bio = serializers.CharField(max_length=300, required=False, allow_blank=True, default="")
    avatar = serializers.ImageField(required=False, allow_null=True)
    password = serializers.CharField(write_only=True, min_length=8)
    repeat_password = serializers.CharField(write_only=True, min_length=8)

    def validate_email(self, value: str) -> str:
        normalized = value.lower().strip()
        if User.objects.filter(email=normalized).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return normalized

    def validate_username(self, value: str) -> str:
        normalized = value.lower().strip()
        if User.objects.filter(username=normalized).exists():
            raise serializers.ValidationError("This username is already taken.")
        return normalized

    def validate_avatar(self, image):
        if image is None:
            return image
        if image.size > MAX_AVATAR_BYTES:
            raise serializers.ValidationError("Profile photo must be 5 MB or smaller.")
        content_type = getattr(image, "content_type", "")
        if content_type and content_type not in ALLOWED_AVATAR_TYPES:
            raise serializers.ValidationError("Only JPEG, PNG, and WebP images are allowed.")
        return image

    def validate(self, attrs):
        if attrs["password"] != attrs["repeat_password"]:
            raise serializers.ValidationError({"repeat_password": "Passwords do not match."})
        validate_password(attrs["password"])
        return attrs


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField()  # email or username
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        identifier = attrs["identifier"].strip().lower()
        password = attrs["password"]

        if "@" in identifier:
            user_obj = User.objects.filter(email=identifier).first()
        else:
            user_obj = User.objects.filter(username=identifier).first()

        if user_obj and user_obj.deleted_at is not None:
            raise serializers.ValidationError("This account has been permanently deleted.")

        # Case A: Temporarily deactivated account logging back in
        if (
            user_obj
            and not user_obj.is_active
            and user_obj.deactivated_at is not None
            and user_obj.check_password(password)
        ):
            user = reactivate_user_on_login(user=user_obj)
            attrs["user"] = user
            return attrs

        email_for_auth = user_obj.email if user_obj else identifier
        user = authenticate(
            request=self.context.get("request"),
            email=email_for_auth,
            password=password,
        )

        if not user:
            raise serializers.ValidationError("Invalid credentials.")
        if not user.is_active:
            raise serializers.ValidationError("This account is inactive.")

        attrs["user"] = user
        return attrs


class RefreshTokenSerializer(serializers.Serializer):
    refresh_token = serializers.CharField(required=False, allow_blank=False)


class LogoutSerializer(serializers.Serializer):
    refresh_token = serializers.CharField(required=False, allow_blank=False)


class ProfileUpdateSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=30, required=False)
    full_name = serializers.CharField(max_length=150, required=False)
    bio = serializers.CharField(max_length=300, required=False, allow_blank=True)
    avatar = serializers.ImageField(required=False, allow_null=True)

    def validate_username(self, value: str) -> str:
        normalized = value.lower().strip()
        user = self.context["user"]
        if User.objects.filter(username=normalized).exclude(pk=user.pk).exists():
            raise serializers.ValidationError("This username is already taken.")
        return normalized

    def validate_avatar(self, image):
        if image is None:
            return image
        if image.size > MAX_AVATAR_BYTES:
            raise serializers.ValidationError("Profile photo must be 5 MB or smaller.")
        content_type = getattr(image, "content_type", "")
        if content_type and content_type not in ALLOWED_AVATAR_TYPES:
            raise serializers.ValidationError("Only JPEG, PNG, and WebP images are allowed.")
        return image


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)
    repeat_new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_current_password(self, value: str) -> str:
        user = self.context["user"]
        if not user.check_password(value):
            raise serializers.ValidationError("Current password is incorrect.")
        return value

    def validate(self, attrs):
        if attrs["new_password"] != attrs["repeat_new_password"]:
            raise serializers.ValidationError({"repeat_new_password": "Passwords do not match."})
        validate_password(attrs["new_password"], user=self.context["user"])
        return attrs


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()


class ResetPasswordConfirmSerializer(serializers.Serializer):
    uid = serializers.CharField()
    token = serializers.CharField()
    new_password = serializers.CharField(write_only=True, min_length=8)
    repeat_new_password = serializers.CharField(write_only=True, min_length=8)

    def validate(self, attrs):
        if attrs["new_password"] != attrs["repeat_new_password"]:
            raise serializers.ValidationError({"repeat_new_password": "Passwords do not match."})

        try:
            uid = force_str(urlsafe_base64_decode(attrs["uid"]))
            user = User.objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            raise serializers.ValidationError({"uid": "Invalid password reset link."})

        if not token_generator.check_token(user, attrs["token"]):
            raise serializers.ValidationError({"token": "Reset token is invalid or expired."})

        validate_password(attrs["new_password"], user=user)
        attrs["user"] = user
        return attrs


class DeactivateAccountSerializer(serializers.Serializer):
    reason = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")


class DeleteAccountSerializer(serializers.Serializer):
    password = serializers.CharField(write_only=True)
    reason = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")

    def validate_password(self, value: str) -> str:
        user = self.context["user"]
        if not user.check_password(value):
            raise serializers.ValidationError("Password is incorrect.")
        return value


class VerifyEmailSerializer(serializers.Serializer):
    token = serializers.CharField(required=True, allow_blank=False, trim_whitespace=True)