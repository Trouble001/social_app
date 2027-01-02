import React, { useEffect, useState } from "react";
import { useAdmin } from "../../features/admin/hooks/useAdmin";

const ACTION_LABELS = {
  deactivated: "Deactivated",
  reactivated: "Reactivated",
  deleted_anonymized: "Deleted (Anonymized)",
  admin_updated: "Admin Updated",
  admin_deleted_anonymized: "Admin Deleted (Anonymized)",
};

export function AdminAuditLogsTab() {
  const { auditLogs, auditPagination, loadingAuditLogs, error, loadAuditLogs } = useAdmin();

  const [action, setAction] = useState("");
  const [targetUserId, setTargetUserId] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadAuditLogs({ action, targetUserId, page, pageSize: 10 }).catch(() => {});
  }, [loadAuditLogs, action, targetUserId, page]);

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      {/* Filter Bar */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={targetUserId}
          onChange={(e) => {
            setPage(1);
            setTargetUserId(e.target.value);
          }}
          placeholder="Filter by target user UUID..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-rose-500 sm:max-w-sm"
        />
        <select
          value={action}
          onChange={(e) => {
            setPage(1);
            setAction(e.target.value);
          }}
          className="w-full rounded-xl border border-slate-300 cursor-pointer bg-white px-3 py-2 text-sm outline-none focus:border-rose-500 sm:w-56"
        >
          <option value="">All actions</option>
          <option value="deactivated">Deactivated</option>
          <option value="reactivated">Reactivated</option>
          <option value="deleted_anonymized">Deleted (Anonymized)</option>
          <option value="admin_updated">Admin Updated</option>
          <option value="admin_deleted_anonymized">Admin Deleted (Anonymized)</option>
        </select>
      </div>

      {error?.message ? (
        <div className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
          {error.message}
        </div>
      ) : null}

      {/* Mobile Card List (< md) */}
      <div className="space-y-3 md:hidden">
        {loadingAuditLogs ? (
          <div className="rounded-xl border border-slate-100 py-8 text-center text-sm text-slate-500">
            Loading audit logs...
          </div>
        ) : auditLogs.length === 0 ? (
          <div className="rounded-xl border border-slate-100 py-8 text-center text-sm text-slate-500">
            No audit logs found.
          </div>
        ) : (
          auditLogs.map((log) => (
            <div key={log.id} className="space-y-2 rounded-xl border border-slate-200 p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-800">
                  {ACTION_LABELS[log.action] || log.action}
                </span>
                <span className="uppercase text-slate-500">{log.actor_type}</span>
              </div>
              <div className="text-slate-700">
                Target:{" "}
                <span className="font-medium">
                  {log.target_username_snapshot ? `@${log.target_username_snapshot}` : "—"}
                </span>
              </div>
              <div className="break-all font-mono text-[11px] text-slate-400">
                {log.target_user_id}
              </div>
              {log.actor_username ? (
                <div className="text-slate-600">Actor: @{log.actor_username}</div>
              ) : null}
              {log.reason ? <div className="text-slate-700">Reason: {log.reason}</div> : null}
              <div className="text-slate-400">{new Date(log.created_at).toLocaleString()}</div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table (>= md) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 pr-4">Action</th>
              <th className="py-3 pr-4">Target</th>
              <th className="py-3 pr-4">Actor</th>
              <th className="py-3 pr-4">Reason</th>
              <th className="py-3 text-right">When</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loadingAuditLogs ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-500">
                  Loading audit logs...
                </td>
              </tr>
            ) : auditLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-500">
                  No audit logs found.
                </td>
              </tr>
            ) : (
              auditLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-3 pr-4">
                    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                      {ACTION_LABELS[log.action] || log.action}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-700">
                    <div className="font-medium text-slate-900">
                      {log.target_username_snapshot ? `@${log.target_username_snapshot}` : "—"}
                    </div>
                    <div className="font-mono text-[11px] text-slate-400">{log.target_user_id}</div>
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-700">
                    <span className="uppercase text-slate-500">{log.actor_type}</span>
                    {log.actor_username ? ` · @${log.actor_username}` : ""}
                  </td>
                  <td className="py-3 pr-4 text-xs text-slate-600">{log.reason || "—"}</td>
                  <td className="py-3 text-right text-xs text-slate-500">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <span>Total logs: {auditPagination.count}</span>
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <button
            type="button"
            disabled={page <= 1 || loadingAuditLogs}
            onClick={() => setPage((p) => p - 1)}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-50 sm:flex-initial sm:py-1"
          >
            Previous
          </button>
          <span className="whitespace-nowrap px-2 py-1">
            Page {auditPagination.page} of {auditPagination.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= auditPagination.totalPages || loadingAuditLogs}
            onClick={() => setPage((p) => p + 1)}
            className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-50 sm:flex-initial sm:py-1"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}