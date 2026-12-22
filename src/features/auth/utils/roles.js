export const ROLES = { USER: "user", DOCTOR: "doctor", CONSULTANT: "consultant" };

// Where each account type lands after sign-in.
export const ROLE_HOME = {
  [ROLES.USER]: "/account",
  [ROLES.DOCTOR]: "/doctor",
  [ROLES.CONSULTANT]: "/consultant",
};

export const normalizeRole = (role) => String(role ?? "").trim().toLowerCase();
export const isKnownRole = (role) => normalizeRole(role) in ROLE_HOME;
export const getHomeForRole = (role) => ROLE_HOME[normalizeRole(role)] ?? null;
