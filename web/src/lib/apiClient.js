import axios from "axios";
import { API_AUTH_PREFIX, API_BASE_URL } from "../config/env";

let onSessionExpired = null;
let refreshPromise = null;

export function registerSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

function isAuthRefreshOrSessionEndpoint(url = "") {
  return (
    url.includes(`${API_AUTH_PREFIX}/refresh/`) ||
    url.includes(`${API_AUTH_PREFIX}/login/`) ||
    url.includes(`${API_AUTH_PREFIX}/register/`) ||
    url.includes(`${API_AUTH_PREFIX}/logout/`)
  );
}

async function runSingleFlightRefresh() {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post(`${API_AUTH_PREFIX}/refresh/`)
      .then(() => true)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;
    const status = error?.response?.status;

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthRefreshOrSessionEndpoint(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    const refreshed = await runSingleFlightRefresh();

    if (!refreshed) {
      onSessionExpired?.();
      return Promise.reject(error);
    }

    return apiClient(originalRequest);
  }
);