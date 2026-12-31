import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../features/auth/hooks/useAuth";

function navClass({ isActive }) {
  return [
    "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    isActive
      ? "bg-rose-50 text-rose-700"
      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
  ].join(" ");
}

export function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const isAdmin = Boolean(user?.is_staff || user?.is_superuser);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      setMenuOpen(false);
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to={isAuthenticated ? "/" : "/login"}
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-sm font-semibold text-white">
            S
          </span>
          <span>Sticked</span>
        </Link>

        {/* Desktop & Tablet Nav */}
        <nav className="hidden items-center gap-2 md:flex" aria-label="Primary">
          {isAuthenticated ? (
            <>
              <span className="mr-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                @{user?.username}
              </span>
              <NavLink to="/" className={navClass}>
                Home
              </NavLink>
              <NavLink to="/profile" className={navClass}>
                Profile
              </NavLink>
              <NavLink to="/change-password" className={navClass}>
                Security
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={navClass}>
                  Admin
                </NavLink>
              )}
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="ml-1 cursor-pointer rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-60"
              >
                {loggingOut ? "Signing out..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navClass}>
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-rose-500"
              >
                Create Account
              </NavLink>
            </>
          )}
        </nav>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 md:hidden"
        >
          <span className="text-sm font-medium">{menuOpen ? "Close" : "Menu"}</span>
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen ? (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {isAuthenticated ? (
              <>
                <div className="px-3 py-1 text-xs font-medium text-slate-500">
                  Signed in as @{user?.username}
                </div>
                <NavLink to="/" onClick={() => setMenuOpen(false)} className={navClass}>
                  Home
                </NavLink>
                <NavLink to="/profile" onClick={() => setMenuOpen(false)} className={navClass}>
                  Profile
                </NavLink>
                <NavLink
                  to="/change-password"
                  onClick={() => setMenuOpen(false)}
                  className={navClass}
                >
                  Change Password
                </NavLink>
                {isAdmin ? (
                  <NavLink
                    to="/admin"
                    onClick={() => setMenuOpen(false)}
                    className={navClass}
                  >
                    Admin
                  </NavLink>
                ) : null}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="mt-1 w-full cursor-pointer rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {loggingOut ? "Signing out..." : "Logout"}
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={() => setMenuOpen(false)} className={navClass}>
                  Login
                </NavLink>
                <NavLink to="/register" onClick={() => setMenuOpen(false)} className={navClass}>
                  Create Account
                </NavLink>
              </>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}