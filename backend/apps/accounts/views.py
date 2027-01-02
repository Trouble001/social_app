from django.conf import settings
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView

from apps.core.responses import success_response

from .cookies import build_auth_cookies, clear_auth_cookies, is_mobile_client
from .lifecycle_services import anonymize_delete_user_account, deactivate_own_account
from .models import AccountAuditLog
from .email_verification_services import send_verification_email, verify_email_with_token

from .serializers import (
    ChangePasswordSerializer,
    DeactivateAccountSerializer,
    DeleteAccountSerializer,
    ForgotPasswordSerializer,
    LoginSerializer,
    LogoutSerializer,
    ProfileUpdateSerializer,
    RefreshTokenSerializer,
    RegisterSerializer,
    ResetPasswordConfirmSerializer,
    UserSummarySerializer,
    VerifyEmailSerializer
)
from .services import (
    blacklist_refresh_token,
    change_user_password,
    confirm_password_reset,
    issue_token_pair,
    register_user,
    rotate_refresh_token,
    send_password_reset_email,
    update_user_profile,
)


def _auth_success_response(user, tokens: dict[str, str], request, message: str, status_code: int):
    mobile = is_mobile_client(request)
    payload = {
        "user": UserSummarySerializer(user, context={"request": request}).data,
        "tokens": tokens if mobile else None,
    }
    cookies = None if mobile else build_auth_cookies(tokens["access"], tokens["refresh"])
    return success_response(data=payload, message=message, status_code=status_code, cookies=cookies)


class RegisterView(APIView):
    permission_classes = [AllowAny]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user, tokens = register_user(serializer.validated_data)
        return _auth_success_response(
            user=user,
            tokens=tokens,
            request=request,
            message="Registration successful.",
            status_code=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        tokens = issue_token_pair(user)
        return _auth_success_response(
            user=user,
            tokens=tokens,
            request=request,
            message="Login successful.",
            status_code=status.HTTP_200_OK,
        )


class SilentRefreshView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RefreshTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        mobile = is_mobile_client(request)
        raw_refresh = (
            serializer.validated_data.get("refresh_token")
            if mobile
            else request.COOKIES.get(settings.AUTH_COOKIE_REFRESH)
        )
        tokens = rotate_refresh_token(raw_refresh)

        data = {"tokens": tokens} if mobile else {"refreshed": True}
        cookies = None if mobile else build_auth_cookies(tokens["access"], tokens["refresh"])
        return success_response(
            data=data,
            message="Token refreshed silently.",
            status_code=status.HTTP_200_OK,
            cookies=cookies,
        )


class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LogoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        raw_refresh = serializer.validated_data.get("refresh_token") or request.COOKIES.get(
            settings.AUTH_COOKIE_REFRESH
        )
        blacklist_refresh_token(raw_refresh)

        response = success_response(
            data=None,
            message="Logged out successfully.",
            status_code=status.HTTP_200_OK,
        )
        clear_auth_cookies(response)
        return response


class MeProfileView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        data = UserSummarySerializer(request.user, context={"request": request}).data
        return success_response(data=data, message="Profile fetched.")

    def patch(self, request):
        serializer = ProfileUpdateSerializer(
            data=request.data,
            context={"user": request.user},
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        user = update_user_profile(request.user, serializer.validated_data)
        data = UserSummarySerializer(user, context={"request": request}).data
        return success_response(data=data, message="Profile updated successfully.")


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={"user": request.user})
        serializer.is_valid(raise_exception=True)
        change_user_password(request.user, serializer.validated_data["new_password"])
        return success_response(data=None, message="Password changed successfully.")


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        send_password_reset_email(serializer.validated_data["email"])
        return success_response(
            data=None,
            message="If an account with that email exists, a reset link has been sent.",
        )


class ResetPasswordConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResetPasswordConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        confirm_password_reset(
            user=serializer.validated_data["user"],
            new_password=serializer.validated_data["new_password"],
        )
        return success_response(data=None, message="Password reset successful.")


# Email verification views
class VerifyEmailView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VerifyEmailSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = verify_email_with_token(serializer.validated_data["token"])
        data = UserSummarySerializer(user, context={"request": request}).data
        return success_response(
            data=data,
            message="Email verified successfully.",
            status_code=status.HTTP_200_OK,
        )


class ResendVerificationEmailView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.is_email_verified:
            return success_response(
                data=None,
                message="Your email is already verified.",
                status_code=status.HTTP_200_OK,
            )

        send_verification_email(request.user)
        return success_response(
            data=None,
            message="A new verification link has been sent to your email.",
            status_code=status.HTTP_200_OK,
        )


class DeactivateAccountView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = DeactivateAccountSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        raw_refresh = request.COOKIES.get(settings.AUTH_COOKIE_REFRESH)
        blacklist_refresh_token(raw_refresh)

        deactivate_own_account(user=request.user, reason=serializer.validated_data["reason"])

        response = success_response(
            data=None,
            message="Account deactivated. Log back in anytime to reactivate.",
            status_code=status.HTTP_200_OK,
        )
        clear_auth_cookies(response)
        return response


class DeleteAccountView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.is_staff or request.user.is_superuser:
            raise PermissionDenied(
                "Staff and superuser accounts cannot be deleted via self-service. "
                "Demote or transfer admin rights first."
            )

        serializer = DeleteAccountSerializer(data=request.data, context={"user": request.user})
        serializer.is_valid(raise_exception=True)

        raw_refresh = request.COOKIES.get(settings.AUTH_COOKIE_REFRESH)
        blacklist_refresh_token(raw_refresh)

        anonymize_delete_user_account(
            target_user=request.user,
            actor_type=AccountAuditLog.ActorType.USER,
            actor_user=request.user,
            reason=serializer.validated_data["reason"],
            audit_action=AccountAuditLog.Action.DELETED_ANONYMIZED,
        )

        response = success_response(
            data=None,
            message="Account permanently deleted.",
            status_code=status.HTTP_200_OK,
        )
        clear_auth_cookies(response)
        return response