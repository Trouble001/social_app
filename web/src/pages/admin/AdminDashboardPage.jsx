import { useEffect, useState } from "react";
import { useAdmin } from "../../features/admin/hooks/useAdmin";
import { AdminUsersPage } from "./AdminUsersPage";

export function AdminDashboardPage() {
  const { overview, loadingOverview, loadOverview } = useAdmin();
  const [activeTab, setActiveTab] = useState("users");

  useEffect(() => {
    loadOverview().catch(() => {});
  }, [loadOverview]);

  const cards = [
    { label: "Total Users", value: overview?.total_users ?? "—" },
    { label: "Active Users", value: overview?.active_users ?? "—" },
    { label: "Staff Admins", value: overview?.staff_users ?? "—" },
    { label: "Posts (Soon)", value: overview?.total_posts ?? "Phase 2" },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-sm text-slate-600">Manage users, roles, and upcoming post moderation.</p>
        </div>
        <div className="flex gap-2 rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium ${
              activeTab === "users" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            Users
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("posts")}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium ${
              activeTab === "posts" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            Posts (Soon)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{card.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {loadingOverview ? "..." : card.value}
            </p>
          </div>
        ))}
      </div>

      {activeTab === "users" ? (
        <AdminUsersPage />
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          Post moderation module will plug in here under <code className="font-mono">/api/v1/admin/posts/</code>.
        </div>
      )}
    </div>
  );
}