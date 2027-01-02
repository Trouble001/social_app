import React, { useState } from "react";
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from "../features/auth/hooks/useAuth";

export function SettingsPage() {
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();
  const { logout } = useAuth();
  
  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  }
  
  return (
    <section className="w-full mx-auto max-w-2xl bg-white rounded-2xl border border-slate-200 p-4 sm:p-6">
      <div className="space-y-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Settings</h1>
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
        <NavLink to="/account-lifecycle"
          className="block w-full max-w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium transition-colors text-slate-700 hover:bg-slate-100 hover:text-slate-900">
          Deactivate or Delete Account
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
      </div>
    </section>
  );
}