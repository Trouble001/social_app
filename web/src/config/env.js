export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "") || "";

export const API_AUTH_PREFIX = "/api/v1/auth";