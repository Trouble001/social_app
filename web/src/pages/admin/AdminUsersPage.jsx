import { useEffect, useState } from "react";
import { useAdmin } from "../../features/admin/hooks/useAdmin";
import { UserEditModal } from "../../components/admin/UserEditModal";

export function AdminUsersPage() {
  const { users, pagination, loadingUsers, mutating, error, loadUsers, editUser, removeUser } = useAdmin();

  const [search, setSearch] = useState("");
  const [isActive, setIsActive] = useState("");
  const [page, setPage] = useState(1);
  const [editingUser, setEditingUser] = useState(null);

  useEffect(() => {
    loadUsers({ search, isActive, page, pageSize: 10 }).catch(() => {});
  }, [loadUsers, search, isActive, page]);

  async function handleDelete(user) {
    if (!window.confirm(`Delete @${user.username}? This cannot be undone.`)) return;
    try {
      await removeUser(user.id);
    } catch (err) {
      alert(err?.message || "Failed to delete user.");
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
          placeholder="Search by email, username, or name..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-rose-500 sm:max-w-sm"
        />
        <select
          value={isActive}
          onChange={(e) => {
            setPage(1);
            setIsActive(e.target.value);
          }}
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-rose-500"
        >
          <option value="">All statuses</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>

      {error?.message ? (
        <div className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error.message}</div>
      ) : null}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="py-3 pr-4">User</th>
              <th className="py-3 pr-4">Email</th>
              <th className="py-3 pr-4">Role</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loadingUsers ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-500">
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-slate-500">
                  No users found.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4">
                    <div className="font-medium text-slate-900">{u.full_name}</div>
                    <div className="text-xs text-slate-500">@{u.username}</div>
                  </td>
                  <td className="py-3 pr-4 text-slate-700">{u.email}</td>
                  <td className="py-3 pr-4">
                    {u.is_superuser ? "Superuser" : u.is_staff ? "Staff" : "User"}
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        u.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {u.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingUser(u)}
                        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={mutating}
                        onClick={() => handleDelete(u)}
                        className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
        <span>Total users: {pagination.count}</span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1 || loadingUsers}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50"
          >
            Previous
          </button>
          <span className="px-2 py-1">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={page >= pagination.totalPages || loadingUsers}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-slate-300 px-3 py-1 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      <UserEditModal
        user={editingUser}
        submitting={mutating}
        onClose={() => setEditingUser(null)}
        onSave={editUser}
      />
    </div>
  );
}