import React, { useState} from "react";
import { useAuth } from "../features/auth/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Input } from "../components/Input";

export function AccountLifecyclePage() {
    const { user, deactivateAccount, deleteAccount } = useAuth();
    // Lifecycle modal state: null | "deactivate" | "delete"
    const [lifecycleMode, setLifecycleMode] = useState(null);
    const [lifecyclePassword, setLifecyclePassword] = useState("");
    const [lifecycleReason, setLifecycleReason] = useState("");
    const [lifecycleError, setLifecycleError] = useState("");
    const [lifecycleFieldErrors, setLifecycleFieldErrors] = useState({});
    const [lifecycleSubmitting, setLifecycleSubmitting] = useState(false);
    const isPrivileged = Boolean(user?.is_staff || user?.is_superuser);
    const navigate = useNavigate();

    function openLifecycleModal(mode) {
        if (mode === "delete" && isPrivileged) {
          return;
        }
        setLifecycleMode(mode);
        setLifecyclePassword("");
        setLifecycleReason("");
        setLifecycleError("");
        setLifecycleFieldErrors({});
      }
    
      async function handleLifecycleConfirm(e) {
        e.preventDefault();
        setLifecycleSubmitting(true);
        setLifecycleError("");
        setLifecycleFieldErrors({});
    
        try {
          if (lifecycleMode === "deactivate") {
            await deactivateAccount({ reason: lifecycleReason });
          } else if (lifecycleMode === "delete") {
            await deleteAccount({
              password: lifecyclePassword,
              reason: lifecycleReason,
            });
          }
          setLifecycleMode(null);
          navigate("/login", { replace: true });
        } catch (err) {
          setLifecycleError(err?.message || "Could not complete account action.");
          setLifecycleFieldErrors(err?.fieldErrors || {});
        } finally {
          setLifecycleSubmitting(false);
        }
      }

    return (
        <section>
            <div className="w-full max-w-2xl mx-auto space-y-4 rounded-2xl border border-rose-200 bg-white p-5 shadow-sm">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Account lifecycle</h2>
                    <p className="text-sm text-slate-600 mt-2">
                        Temporarily deactivate until your next login, or permanently delete your account. But make sure deleting your account is irreversible and will remove all your data from our system.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 p-4">
                    <h3 className="text-sm font-semibold text-slate-900">Deactivate</h3>
                    <p className="mt-1 text-xs text-slate-600">
                        Signs you out now. Logging back in automatically reactivates your account.
                    </p>
                    <Button
                        type="button"
                        onClick={() => openLifecycleModal("deactivate")}
                        className="mt-3 w-full border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                    >
                        Deactivate account
                    </Button>
                </div>

                <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4">
                    <h3 className="text-sm font-semibold text-rose-900">Delete permanently</h3>
                        {isPrivileged ? (
                            <>
                                <p className="mt-1 text-xs text-rose-700">
                                Staff and superuser accounts cannot be deleted via self-service. Demote or
                                transfer admin rights first.
                                </p>
                                <Button
                                    type="button"
                                    disabled
                                    className="mt-3 w-full cursor-not-allowed bg-rose-300 text-white"
                                >
                                    Protected admin account
                                </Button>
                            </>
                        ) : (
                            <>
                                <p className="mt-1 text-xs text-rose-700">
                                    Anonymizes your profile and blocks login permanently. Minimal audit logs remain.
                                </p>
                                <Button
                                    type="button"
                                    onClick={() => openLifecycleModal("delete")}
                                    className="mt-3 w-full bg-rose-600 text-white hover:bg-rose-500"
                                >
                                    Delete account
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {lifecycleMode ? (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-2 sm:items-center sm:p-4">
                    <div className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
                        <h3 className="text-lg font-semibold text-slate-900">
                            {lifecycleMode === "deactivate"
                            ? "Deactivate account?"
                            : "Permanently delete account?"}
                        </h3>
                        <p className="mt-1 text-sm text-slate-600">
                            {lifecycleMode === "deactivate"
                            ? "You will be signed out immediately. Log back in anytime to restore access."
                            : "Confirm your password to permanently anonymize and remove account access."}
                        </p>

                        {lifecycleError ? (
                            <div className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                                {lifecycleError}
                            </div>
                        ) : null}

                        <form onSubmit={handleLifecycleConfirm} className="mt-4 space-y-3">
                            {lifecycleMode === "delete" ? (
                                <div>
                                    <label
                                        htmlFor="lifecycle_password"
                                        className="mb-1 block text-sm font-medium text-slate-700"
                                    >
                                        Current Password
                                    </label>
                                    <Input
                                        id="lifecycle_password"
                                        type="password"
                                        value={lifecyclePassword}
                                        onChange={(e) => setLifecyclePassword(e.target.value)}
                                        required
                                    />
                                    {lifecycleFieldErrors.password?.[0] ? (
                                        <p className="mt-1 text-xs text-rose-600">
                                            {lifecycleFieldErrors.password[0]}
                                        </p>
                                    ) : null}
                                </div>
                            ) : null}

                            <div>
                                <label
                                    htmlFor="lifecycle_reason"
                                    className="mb-1 block text-sm font-medium text-slate-700"
                                >
                                    Reason (optional)
                                </label>
                                <Input
                                    id="lifecycle_reason"
                                    value={lifecycleReason}
                                    onChange={(e) => setLifecycleReason(e.target.value)}
                                    placeholder="Optional note..."
                                />
                            </div>

                            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                                <Button
                                    type="button"
                                    onClick={() => setLifecycleMode(null)}
                                    disabled={lifecycleSubmitting}
                                    className="w-full border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 sm:w-auto"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={lifecycleSubmitting}
                                    className={`w-full sm:w-auto ${
                                        lifecycleMode === "delete" ? "bg-rose-600 text-white hover:bg-rose-500" : ""
                                    }`}
                                >
                                    {lifecycleSubmitting
                                        ? "Processing..."
                                        : lifecycleMode === "deactivate"
                                        ? "Confirm deactivate"
                                        : "Confirm delete"}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            ) : null}
        </section>
    );
}