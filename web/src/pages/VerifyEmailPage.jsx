import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AuthFormShell } from "../features/auth/components/AuthFormShell";
import { useAuth } from "../features/auth/hooks/useAuth";
import { Button } from "../components/Button";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = (searchParams.get("token") || "").trim();
  const { isAuthenticated, user, verifyEmail, resendVerificationEmail } = useAuth();

  const attemptedRef = useRef("");
  const [status, setStatus] = useState(token ? "verifying" : "missing"); // idle | verifying | success | error | missing
  const [message, setMessage] = useState(
    token ? "Verifying your email address..." : "No verification token was found in this link."
  );
  const [resending, setResending] = useState(false);

  useEffect(() => {
    if (!token || attemptedRef.current === token) return;
    attemptedRef.current = token;

    let active = true;
    setStatus("verifying");
    setMessage("Verifying your email address...");

    verifyEmail({ token })
      .then(() => {
        if (!active) return;
        setStatus("success");
        setMessage("Your email has been verified. You can now create posts and use all features.");
      })
      .catch((err) => {
        if (!active) return;
        setStatus("error");
        setMessage(err?.message || "This verification link is invalid or has expired.");
      });

    return () => {
      active = false;
    };
  }, [token, verifyEmail]);

  async function handleResend() {
    setResending(true);
    try {
      await resendVerificationEmail();
      setMessage("A fresh verification link has been sent to your email.");
    } catch (err) {
      setMessage(err?.message || "Could not resend verification email.");
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthFormShell
      title="Email verification"
      subtitle="Confirming ownership of your account email."
      errorMessage={status === "error" || status === "missing" ? message : ""}
      successMessage={status === "success" ? message : ""}
    >
      <div className="space-y-4 text-sm text-slate-600">
        {status === "verifying" ? (
          <p className="text-center text-slate-700">Checking your verification token...</p>
        ) : null}

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Link to="/" className="flex-1">
            <Button type="button" className="w-full">
              Go to feed
            </Button>
          </Link>

          {isAuthenticated && !user?.is_email_verified && status !== "success" ? (
            <Button
              type="button"
              disabled={resending}
              onClick={handleResend}
              className="flex-1 border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
            >
              {resending ? "Sending..." : "Resend link"}
            </Button>
          ) : null}
        </div>
      </div>
    </AuthFormShell>
  );
}