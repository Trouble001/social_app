import { useEffect, useState } from "react";
import { AuthFormShell } from "../features/auth/components/AuthFormShell";
import { useAuth } from "../features/auth/hooks/useAuth";
import { NavLink, useNavigate } from "react-router-dom";

export function ProfilePage() {
  const { user, updateProfile, logout } = useAuth();

  const [username, setUsername] = useState(user?.username || "");
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [avatar, setAvatar] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
      setFullName(user.full_name || "");
      setBio(user.bio || "");
    }
  }, [user]);

  useEffect(() => {
    if (!avatar) {
      setPreviewUrl("");
      return;
    }
    const objectUrl = URL.createObjectURL(avatar);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [avatar]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setSubmitting(true);

    const formData = new FormData();
    formData.append("username", username.trim());
    formData.append("full_name", fullName.trim());
    formData.append("bio", bio.trim());
    if (avatar) {
      formData.append("avatar", avatar);
    }

    try {
      await updateProfile(formData);
      setAvatar(null);
      setSuccessMessage("Profile updated.");
    } catch (err) {
      setErrorMessage(err?.message || "Failed to update profile.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  }

  const displayedAvatar = previewUrl || user?.avatar || "";

  return (
    <AuthFormShell
      title="Your Profile"
      subtitle={user?.email}
      errorMessage={errorMessage}
      successMessage={successMessage}
      maxWidthClass="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
          {displayedAvatar ? (
            <img
              src={displayedAvatar}
              alt={user?.username || "Profile avatar"}
              className="h-20 w-20 rounded-full object-cover ring-2 ring-white"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-rose-100 text-xl font-bold text-rose-700">
              {(user?.username?.[0] || "U").toUpperCase()}
            </div>
          )}
          <div className="flex-1">
            <label htmlFor="profile_avatar" className="block text-sm font-medium text-slate-700">
              Change Profile Photo
            </label>
            <input
              id="profile_avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setAvatar(e.target.files?.[0] || null)}
              className="mt-1.5 block w-full text-xs text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-1.5 file:font-medium file:text-slate-800 file:ring-1 file:ring-slate-300"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile_username" className="mb-1.5 block text-sm font-medium text-slate-700">
              Username
            </label>
            <input
              id="profile_username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>

          <div>
            <label htmlFor="profile_fullname" className="mb-1.5 block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              id="profile_fullname"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile_bio" className="mb-1.5 block text-sm font-medium text-slate-700">
            Bio
          </label>
          <textarea
            id="profile_bio"
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full cursor-pointer rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:opacity-60 sm:w-auto sm:px-6"
        >
          {submitting ? "Saving..." : "Save changes"}
        </button>
      </form>
      <nav className="gap-2 flex flex-col mt-4 w-full rounded-xl h-auto">
        <NavLink to="/change-password"
          className="block w-full max-w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium transition-colors text-slate-700 hover:bg-slate-100 hover:text-slate-900">
          Change Password
        </NavLink>
        <NavLink to="/privacy-policy"
          className="block w-full max-w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium transition-colors text-slate-700 hover:bg-slate-100 hover:text-slate-900">
          Privacy Policy
        </NavLink>
        <NavLink to="/"
          className="block w-full max-w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium transition-colors text-slate-700 hover:bg-slate-100 hover:text-slate-900">
          Terms of Service
        </NavLink>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full cursor-pointer rounded-xl  px-3 py-2 text-sm font-medium border border-slate-200 text-slate-800 hover:bg-slate-100 disabled:opacity-60"
        >
          {loggingOut ? "Signing out..." : "Logout"}
        </button>
      </nav>
    </AuthFormShell>
  );
}