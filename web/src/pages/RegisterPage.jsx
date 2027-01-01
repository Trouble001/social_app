import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { AuthFormShell } from "../features/auth/components/AuthFormShell";
import { useAuth } from "../features/auth/hooks/useAuth";
import { hydrateSession } from "../features/auth/store/authSlice";
import { Button } from "../components/Button";
import { Input } from "../components/Input";

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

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
    if (submitting) return;

    setErrorMessage("");
    setFieldErrors({});

    if (password !== repeatPassword) {
      setFieldErrors({ repeat_password: ["Passwords do not match."] });
      return;
    }

    setSubmitting(true);

    const formData = new FormData();
    formData.append("username", username.trim());
    formData.append("email", email.trim());
    formData.append("full_name", fullName.trim());
    formData.append("bio", bio.trim());
    formData.append("password", password);
    formData.append("repeat_password", repeatPassword);
    if (avatar) {
      formData.append("avatar", avatar);
    }

    try {
      await register(formData);
      await dispatch(hydrateSession()).unwrap();
      navigate("/", { replace: true });
    } catch (err) {
      setErrorMessage(err?.message || "Registration failed.");
      setFieldErrors(err?.fieldErrors || {});
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthFormShell
      title="Create your account"
      subtitle="Set up your profile and sign in automatically."
      errorMessage={errorMessage}
      maxWidthClass="max-w-2xl"
      footer={
        <p>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-rose-600 hover:text-rose-500">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-slate-700">
              Username
            </label>
            <Input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            {fieldErrors.username ? (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.username[0]}</p>
            ) : null}
          </div>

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
            {fieldErrors.email ? (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.email[0]}</p>
            ) : null}
          </div>
        </div>

        <div>
          <label htmlFor="full_name" className="mb-1.5 block text-sm font-medium text-slate-700">
            Full Name
          </label>
          <Input
            id="full_name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          {fieldErrors.full_name ? (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.full_name[0]}</p>
          ) : null}
        </div>

        <div>
          <label htmlFor="bio" className="mb-1.5 block text-sm font-medium text-slate-700">
            Bio
          </label>
          <textarea
            id="bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20"
          />
          {fieldErrors.bio ? (
            <p className="mt-1 text-xs text-rose-600">{fieldErrors.bio[0]}</p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-dashed border-slate-300 p-4 sm:flex-row sm:items-center">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Avatar preview"
              className="h-16 w-16 rounded-full object-cover ring-2 ring-rose-100"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-xs font-medium text-slate-500">
              Avatar
            </div>
          )}
          <div className="flex-1">
            <label htmlFor="avatar" className="block text-sm font-medium text-slate-700">
              Profile Photo (optional)
            </label>
            <input
              id="avatar"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setAvatar(e.target.files?.[0] || null)}
              className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-rose-50 file:px-3 file:py-1.5 file:font-medium file:text-rose-700 hover:file:bg-rose-100"
            />
            {fieldErrors.avatar ? (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.avatar[0]}</p>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
              Password
            </label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
            {fieldErrors.password ? (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.password[0]}</p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="repeat_password"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Repeat Password
            </label>
            <Input
              id="repeat_password"
              type="password"
              value={repeatPassword}
              onChange={(e) => setRepeatPassword(e.target.value)}
              required
              autoComplete="new-password"
            />
            {fieldErrors.repeat_password ? (
              <p className="mt-1 text-xs text-rose-600">{fieldErrors.repeat_password[0]}</p>
            ) : null}
          </div>
        </div>

        <Button type="submit" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthFormShell>
  );
}