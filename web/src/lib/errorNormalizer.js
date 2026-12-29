export function normalizeApiError(error) {
  const responseData = error?.response?.data;
  const status = error?.response?.status ?? 0;

  if (responseData && typeof responseData === "object") {
    const rawErrors = responseData.errors;
    const fieldErrors = {};

    if (rawErrors && typeof rawErrors === "object" && !Array.isArray(rawErrors)) {
      for (const [key, value] of Object.entries(rawErrors)) {
        fieldErrors[key] = Array.isArray(value) ? value.map(String) : [String(value)];
      }
    }

    return {
      status,
      message:
        responseData.message ||
        responseData.detail ||
        (status === 0 ? "Network error. Check your connection." : "Request failed."),
      fieldErrors,
    };
  }

  return {
    status,
    message: error?.message || "Unexpected error occurred.",
    fieldErrors: {},
  };
}