from django.urls import path

from .views import (
    ChangePasswordView,
    DeactivateAccountView,
    DeleteAccountView,
    ForgotPasswordView,
    LoginView,
    LogoutView,
    MeProfileView,
    RegisterView,
    ResetPasswordConfirmView,
    SilentRefreshView,
    VerifyEmailView,
    ResendVerificationEmailView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", LoginView.as_view(), name="auth-login"),
    path("refresh/", SilentRefreshView.as_view(), name="auth-refresh"),
    path("logout/", LogoutView.as_view(), name="auth-logout"),
    path("me/", MeProfileView.as_view(), name="auth-me"),
    path("change-password/", ChangePasswordView.as_view(), name="auth-change-password"),

    path("verify-email/", VerifyEmailView.as_view(), name="auth-verify-email"),
    path("resend-verification/", ResendVerificationEmailView.as_view(), name="auth-resend-verification"),

    path("deactivate/", DeactivateAccountView.as_view(), name="auth-deactivate"),
    path("delete-account/", DeleteAccountView.as_view(), name="auth-delete-account"),
    path("forgot-password/", ForgotPasswordView.as_view(), name="auth-forgot-password"),
    path("reset-password/confirm/", ResetPasswordConfirmView.as_view(), name="auth-reset-password-confirm"),
]