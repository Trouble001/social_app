import React, { useEffect, useState } from "react";
import { useAdmin } from "../../features/admin/hooks/useAdmin";
import { AdminAuditLogsTab } from "./AdminAuditLogsTab";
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
    <div className="mx-auto w-full max-w-6xl space-y-5 px-3 py-5 sm:space-y-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Admin Dashboard
          </h1>
          <p className="text-xs text-slate-600 sm:text-sm">
            Manage users, roles, audit trails, and upcoming post moderation.
          </p>
        </div>

        <div className="flex w-full gap-1.5 overflow-x-auto rounded-xl bg-slate-100 p-1 sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab("users")}
            className={`flex-1 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition sm:flex-initial ${
              activeTab === "users"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Users
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("audit")}
            className={`flex-1 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition sm:flex-initial ${
              activeTab === "audit"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Audit Logs
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("posts")}
            className={`flex-1 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition sm:flex-initial ${
              activeTab === "posts"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Posts (Soon)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
          >
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 sm:text-xs">
              {card.label}
            </p>
            <p className="mt-1.5 text-xl font-bold text-slate-900 sm:mt-2 sm:text-2xl">
              {loadingOverview ? "..." : card.value}
            </p>
          </div>
        ))}
      </div>

      {activeTab === "users" ? (
        <AdminUsersPage />
      ) : activeTab === "audit" ? (
        <AdminAuditLogsTab />
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-600 sm:p-8">
          Post moderation module will plug in here under{" "}
          <code className="font-mono">/api/v1/admin/posts/</code>.
        </div>
      )}
    </div>
  );
}