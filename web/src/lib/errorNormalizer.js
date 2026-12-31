const GENERIC_MESSAGES = new Set(["request failed.", "request failed"]);

function toStringArray(value) {
  if (Array.isArray(value)) {
    return value.map((item) =>
      typeof item === "object" && item !== null ? JSON.stringify(item) : String(item)
    );
  }
  if (typeof value === "object" && value !== null) {
    return [JSON.stringify(value)];
  }
  return [String(value)];
}

function extractFirstError(fieldErrors) {
  const priorityKeys = ["non_field_errors", "detail", "token", "uid"];
  for (const key of priorityKeys) {
    const first = fieldErrors[key]?.[0];
    if (first) return first;
  }

  for (const messages of Object.values(fieldErrors)) {
    if (Array.isArray(messages) && messages[0]) {
      return messages[0];
    }
  }
  return "";
}

export function normalizeApiError(error) {
  const responseData = error?.response?.data;
  const status = error?.response?.status ?? 0;

  if (responseData && typeof responseData === "object") {
    const rawErrors = responseData.errors;
    const fieldErrors = {};

    if (rawErrors && typeof rawErrors === "object" && !Array.isArray(rawErrors)) {
      for (const [key, value] of Object.entries(rawErrors)) {
        fieldErrors[key] = toStringArray(value);
      }
    } else if (Array.isArray(rawErrors) && rawErrors.length > 0) {
      fieldErrors.non_field_errors = toStringArray(rawErrors);
    } else if (typeof rawErrors === "string" && rawErrors.trim()) {
      fieldErrors.non_field_errors = [rawErrors.trim()];
    }

    const rawMessage =
      typeof responseData.message === "string" ? responseData.message.trim() : "";
    const detailMessage =
      typeof responseData.detail === "string" ? responseData.detail.trim() : "";
    const firstFieldError = extractFirstError(fieldErrors);

    let message = rawMessage || detailMessage;
    if (!message || GENERIC_MESSAGES.has(message.toLowerCase())) {
      message =
        firstFieldError ||
        message ||
        (status === 0 ? "Network error. Check your connection." : "Request failed.");
    }

    return {
      status,
      message,
      fieldErrors,
    };
  }

  return {
    status,
    message: error?.message || "Unexpected error occurred.",
    fieldErrors: {},
  };
}