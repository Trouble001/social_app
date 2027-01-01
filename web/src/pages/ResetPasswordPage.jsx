import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AuthFormShell } from "../features/auth/components/AuthFormShell";
import { useAuth } from "../features/auth/hooks/useAuth";
import { Button } from "../components/Button";
import { Input } from "../components/Input";

export function ResetPasswordPage() {
  const { resetPasswordConfirm } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const uid = searchParams.get("uid") || "";
  const token = searchParams.get("token") || "";

  const [newPassword, setNewPassword] = useState("");
  const [repeatNewPassword, setRepeatNewPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    setErrorMessage("");
    setFieldErrors({});

    if (newPassword !== repeatNewPassword) {
      setFieldErrors({
        repeat_new_password: ["Passwords do not match."],
      });
      return;
    }

    setSubmitting(true);

    try {
      await resetPasswordConfirm({
        uid,
        token,
        new_password: newPassword,
        repeat_new_password: repeatNewPassword,
      });
      navigate("/login", { replace: true, state: { passwordReset: true } });
    } catch (err) {
      setErrorMessage(err?.message || "Password reset failed.");
      setFieldErrors(err?.fieldErrors || {});
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthFormShell
      title="Reset password"
      subtitle={
        uid && token
          ? "Choose a new password for your account (at least 8 characters)."
          : "Missing reset token parameters in URL."
      }
      errorMessage={errorMessage}
      footer={
        <Link to="/login" className="font-medium text-rose-600 hover:text-rose-500">
          Back to login
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="new_password" className="mb-1.5 block text-sm font-medium text-slate-700">
            New Password
          </label>
          <Input
            id="new_password"
            type="password"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              if (fieldErrors.new_password) {
                setFieldErrors((prev) => ({ ...prev, new_password: undefined }));
              }
            }}
            autoComplete="new-password"
            required
          />
          {fieldErrors.new_password?.[0] ? (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.new_password[0]}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="repeat_new_password"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Repeat New Password
          </label>
          <Input
            id="repeat_new_password"
            type="password"
            value={repeatNewPassword}
            onChange={(e) => {
              setRepeatNewPassword(e.target.value);
              if (fieldErrors.repeat_new_password) {
                setFieldErrors((prev) => ({ ...prev, repeat_new_password: undefined }));
              }
            }}
            autoComplete="new-password"
            required
          />
          {fieldErrors.repeat_new_password?.[0] ? (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.repeat_new_password[0]}</p>
          ) : null}
        </div>

        <Button type="submit" disabled={submitting || !uid || !token}>
          {submitting ? "Updating..." : "Reset password"}
        </Button>
      </form>
    </AuthFormShell>
  );
}