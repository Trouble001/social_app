import { useState } from "react";
import { Link } from "react-router-dom";
import { AuthFormShell } from "../features/auth/components/AuthFormShell";
import { useAuth } from "../features/auth/hooks/useAuth";
import { Button } from "../components/Button";
import { Input } from "../components/Input";

export function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setSubmitting(true);

    try {
      await forgotPassword({ email: email.trim() });
      setSuccessMessage("If an account with that email exists, a reset link has been sent.");
    } catch (err) {
      setErrorMessage(err?.message || "Could not send reset email.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthFormShell
      title="Forgot password"
      subtitle="Enter your email address and we will send a reset link."
      errorMessage={errorMessage}
      successMessage={successMessage}
      footer={
        <Link to="/login" className="font-medium text-rose-600 hover:text-rose-500">
          Back to login
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
            Email
          </label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <Button
          type="submit"
          disabled={submitting}
        >
          {submitting ? "Sending..." : "Send reset link"}
        </Button>
      </form>
    </AuthFormShell>
  );
}