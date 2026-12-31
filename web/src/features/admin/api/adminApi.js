import { apiClient } from "../../../lib/apiClient";

export async function fetchAdminOverviewRequest() {
  const res = await apiClient.get("/api/v1/admin/overview/");
  return res.data.data;
}

export async function fetchAdminUsersRequest({ search = "", isActive = "", isStaff = "", page = 1, pageSize = 10 } = {}) {
  const params = { page, page_size: pageSize };
  if (search.trim()) params.search = search.trim();
  if (isActive !== "") params.is_active = isActive;
  if (isStaff !== "") params.is_staff = isStaff;

  const res = await apiClient.get("/api/v1/admin/users/", { params });
  return res.data.data;
}

export async function fetchAdminUserDetailRequest(userId) {
  const res = await apiClient.get(`/api/v1/admin/users/${userId}/`);
  return res.data.data;
}

export async function updateAdminUserRequest(userId, payload) {
  const res = await apiClient.patch(`/api/v1/admin/users/${userId}/`, payload);
  return res.data.data;
}

export async function deleteAdminUserRequest(userId) {
  const res = await apiClient.delete(`/api/v1/admin/users/${userId}/`);
  return res.data.data;
}