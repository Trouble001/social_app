import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";

export function EmailVerificationBanner() {
  const { user, isAuthenticated, resendVerificationEmail } = useAuth();
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  if (!isAuthenticated || !user || user.is_email_verified) {
    return null;
  }

  async function handleResend() {
    setSending(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      await resendVerificationEmail();
      setStatusMessage(`Verification link sent to ${user.email}.`);
      setCooldown(60);
    } catch (err) {
      setErrorMessage(err?.message || "Could not resend verification email.");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-3 py-2.5 text-amber-950 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs sm:text-sm">
          <span className="font-semibold">Verify your email:</span>{" "}
          <span>
            You can browse posts, but creating content is locked until{" "}
            <span className="font-medium">{user.email}</span> is verified.
          </span>
          {statusMessage ? (
            <span className="ml-2 font-medium text-emerald-700">{statusMessage}</span>
          ) : null}
          {errorMessage ? (
            <span className="ml-2 font-medium text-rose-700">{errorMessage}</span>
          ) : null}
        </div>

        <button
          type="button"
          disabled={sending || cooldown > 0}
          onClick={handleResend}
          className="shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-950 hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {sending
            ? "Sending..."
            : cooldown > 0
              ? `Resend in ${cooldown}s`
              : "Resend verification link"}
        </button>
      </div>
    </div>
  );
}