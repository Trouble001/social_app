import { API_AUTH_PREFIX } from "../../../config/env";
import { apiClient } from "../../../lib/apiClient";

export async function registerRequest(payload) {
  const isFormData = payload instanceof FormData;
  const { data } = await apiClient.post(`${API_AUTH_PREFIX}/register/`, payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
  return data.data;
}

export async function loginRequest(payload) {
  const { data } = await apiClient.post(`${API_AUTH_PREFIX}/login/`, payload);
  return data.data;
}

export async function logoutRequest() {
  await apiClient.post(`${API_AUTH_PREFIX}/logout/`);
}

export async function fetchMeRequest() {
  const { data } = await apiClient.get(`${API_AUTH_PREFIX}/me/`);
  return data.data;
}

export async function updateProfileRequest(payload) {
  const isFormData = payload instanceof FormData;
  const { data } = await apiClient.patch(`${API_AUTH_PREFIX}/me/`, payload, {
    headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
  });
  return data.data;
}

export async function changePasswordRequest(payload) {
  await apiClient.post(`${API_AUTH_PREFIX}/change-password/`, payload);
}

export async function verifyEmailRequest(payload) {
  const { data } = await apiClient.post(`${API_AUTH_PREFIX}/verify-email/`, payload);
  return data.data;
}

export async function resendVerificationEmailRequest() {
  const { data } = await apiClient.post(`${API_AUTH_PREFIX}/resend-verification/`);
  return data.data;
}

export async function deactivateAccountRequest(payload = {}) {
  const { data } = await apiClient.post(`${API_AUTH_PREFIX}/deactivate/`, payload);
  return data.data;
}

export async function deleteAccountRequest(payload) {
  const { data } = await apiClient.post(`${API_AUTH_PREFIX}/delete-account/`, payload);
  return data.data;
}

export async function forgotPasswordRequest(payload) {
  await apiClient.post(`${API_AUTH_PREFIX}/forgot-password/`, payload);
}

export async function resetPasswordConfirmRequest(payload) {
  await apiClient.post(`${API_AUTH_PREFIX}/reset-password/confirm/`, payload);
}