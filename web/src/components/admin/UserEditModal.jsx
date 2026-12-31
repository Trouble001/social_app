import { useEffect, useState } from "react";
import { Button } from "../Button";
import { Input } from "../Input";

export function UserEditModal({ user, onClose, onSave, submitting }) {
  const [form, setForm] = useState({
    email: "",
    username: "",
    full_name: "",
    bio: "",
    is_active: true,
    is_staff: false,
    is_email_verified: false,
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!user) return;
    setForm({
      email: user.email || "",
      username: user.username || "",
      full_name: user.full_name || "",
      bio: user.bio || "",
      is_active: Boolean(user.is_active),
      is_staff: Boolean(user.is_staff),
      is_email_verified: Boolean(user.is_email_verified),
    });
    setErrorMessage("");
    setFieldErrors({});
  }, [user]);

  if (!user) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");
    setFieldErrors({});
    try {
      await onSave(user.id, form);
      onClose();
    } catch (err) {
      setErrorMessage(err?.message || "Failed to update user.");
      setFieldErrors(err?.fieldErrors || {});
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Edit User</h2>
          <button type="button" onClick={onClose} className="text-sm text-slate-500 hover:text-slate-800">
            Close
          </button>
        </div>

        {errorMessage ? (
          <div className="mb-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{errorMessage}</div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Username</label>
              <Input
                value={form.username}
                onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                required
              />
              {fieldErrors.username?.[0] ? (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.username[0]}</p>
              ) : null}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                required
              />
              {fieldErrors.email?.[0] ? (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email[0]}</p>
              ) : null}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Full Name</label>
            <Input
              value={form.full_name}
              onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Bio</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-rose-500"
            />
          </div>

          <div className="flex flex-wrap gap-5 pt-1 text-sm text-slate-700">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm((p) => ({ ...p, is_active: e.target.checked }))}
              />
              Active
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_staff}
                onChange={(e) => setForm((p) => ({ ...p, is_staff: e.target.checked }))}
              />
              Staff / Admin
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_email_verified}
                onChange={(e) => setForm((p) => ({ ...p, is_email_verified: e.target.checked }))}
              />
              Email Verified
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}