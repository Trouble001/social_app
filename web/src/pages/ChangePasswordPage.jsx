import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { AuthFormShell } from "../features/auth/components/AuthFormShell";
import { useAuth } from "../features/auth/hooks/useAuth";

export function ChangePasswordPage() {
  const { changePassword } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeatNewPassword, setRepeatNewPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);


  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setSubmitting(true);

    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        repeat_new_password: repeatNewPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setRepeatNewPassword("");
      setSuccessMessage("Password updated.");
    } catch (err) {
      setErrorMessage(err?.message || "Could not update password.");
    } finally {
      setSubmitting(false);
    }
  }

  function onClose(e) {
    e.preventDefault();
    setCurrentPassword("");
    setNewPassword("");
    setRepeatNewPassword("");
    setErrorMessage("");
    setSuccessMessage("");
    navigate("/");
  }

  
  return (
    <div className="mx-auto max-w-xl space-y-6 px-3 py-6 sm:px-4">
      <AuthFormShell
        title="Change password"
        subtitle="Update your password without signing out of this session."
        errorMessage={errorMessage}
        successMessage={successMessage}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="current_password"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Current Password
            </label>
            <Input
              id="current_password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </div>

          <div>
            <label
              htmlFor="new_password"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              New Password
            </label>
            <Input
              id="new_password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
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
              onChange={(e) => setRepeatNewPassword(e.target.value)}
              required
            />
          </div>

          <Button type="submit" disabled={submitting}>
            {submitting ? "Updating..." : "Update password"}
          </Button>
          <Button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-full border border-rose-200 bg-inherit text-rose-600 hover:bg-rose-50"
          >
            Cancel
          </Button>
        </form>
      </AuthFormShell>
    </div>
  );
}