import { Outlet } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { EmailVerificationBanner } from "../features/auth/components/EmailVerificationBanner";

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Navbar />
      <EmailVerificationBanner />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}