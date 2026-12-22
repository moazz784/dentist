import { S } from "./strings";

// Turns { field: "msg" | ["msg"] } or [{ field, message }] into { field: "msg" }.
function normalizeFieldErrors(raw) {
  if (!raw) return {};
  const out = {};
  if (Array.isArray(raw)) {
    raw.forEach((e) => {
      const key = e?.field ?? e?.param ?? e?.path;
      if (key && !out[key]) out[key] = e.message ?? e.msg ?? S.errors.badRequest;
    });
  } else if (typeof raw === "object") {
    Object.entries(raw).forEach(([key, val]) => {
      const msg = Array.isArray(val) ? val[0] : val;
      if (msg) out[key] = String(msg);
    });
  }
  return out;
}

// Backend "code" values we know how to explain. Ask the backend team to use these.
const CODE_MESSAGES = {
  INVALID_CREDENTIALS: S.errors.invalidCredentials,
  ACCOUNT_PENDING: S.errors.accountPending,
  ACCOUNT_LOCKED: S.errors.accountLocked,
  EMAIL_EXISTS: S.errors.emailExists,
  TOKEN_INVALID: S.errors.tokenInvalid,
  TOKEN_EXPIRED: S.errors.tokenInvalid,
  RATE_LIMITED: S.errors.tooMany,
};

const APP_CODE_MESSAGES = { UNKNOWN_ROLE: S.errors.unknownRole };

/**
 * Converts anything thrown by the API layer into
 * { message: string, fieldErrors: {field: string}, status?: number, code?: string }
 */
export function parseApiError(error) {
  if (error?.appCode) {
    return { message: APP_CODE_MESSAGES[error.appCode] ?? S.errors.generic, fieldErrors: {}, code: error.appCode };
  }
  if (!error?.response) {
    const message = error?.code === "ECONNABORTED" ? S.errors.timeout : S.errors.network;
    return { message, fieldErrors: {} };
  }

  const { status, data } = error.response;
  const code = data?.code;
  const fieldErrors = normalizeFieldErrors(data?.errors);

  let message = CODE_MESSAGES[code];
  if (!message) {
    if (status === 401) message = S.errors.invalidCredentials;
    else if (status === 403) message = S.errors.forbidden;
    else if (status === 409) message = S.errors.emailExists;
    else if (status === 429) message = S.errors.tooMany;
    else if (status === 400 || status === 422) message = S.errors.badRequest;
    else if (status >= 500) message = S.errors.server;
    else message = data?.message || S.errors.generic;
  }
  return { message, fieldErrors, status, code };
}
