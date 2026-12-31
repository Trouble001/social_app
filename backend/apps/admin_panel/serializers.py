from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class AdminUserSerializer(serializers.ModelSerializer):
    bio = serializers.CharField(source="profile.bio", read_only=True, default="")
    avatar = serializers.ImageField(source="profile.avatar", read_only=True)

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "username",
            "full_name",
            "is_active",
            "is_staff",
            "is_superuser",
            "is_email_verified",
            "bio",
            "avatar",
            "last_login",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields


class AdminUserUpdateSerializer(serializers.Serializer):
    email = serializers.EmailField(required=False)
    username = serializers.CharField(max_length=30, required=False)
    full_name = serializers.CharField(max_length=150, required=False)
    bio = serializers.CharField(max_length=300, required=False, allow_blank=True)
    is_active = serializers.BooleanField(required=False)
    is_staff = serializers.BooleanField(required=False)
    is_email_verified = serializers.BooleanField(required=False)

    def validate_email(self, value: str) -> str:
        normalized = value.lower().strip()
        target_user = self.context["target_user"]
        if User.objects.filter(email=normalized).exclude(pk=target_user.pk).exists():
            raise serializers.ValidationError("A user with this email already exists.")
        return normalized

    def validate_username(self, value: str) -> str:
        normalized = value.lower().strip()
        target_user = self.context["target_user"]
        if User.objects.filter(username=normalized).exclude(pk=target_user.pk).exists():
            raise serializers.ValidationError("This username is already taken.")
        return normalized