const SESSION_KEY = "fxhb_session_v1";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const DEMO_ENABLED = import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO === "true";

function nowMs() {
  return Date.now();
}

function writeSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function resolveAvatarUrl(...values) {
  for (const value of values) {
    if (typeof value === "string") return value;
  }
  return "";
}

async function apiFetch(path, options = {}) {
  const session = getSession();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  if (response.status === 204) return null;

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || "Request failed.");
  }

  return data;
}

function toSession(data, remember = false) {
  const ttlMs = remember ? 1000 * 60 * 60 * 24 * 30 : 1000 * 60 * 60 * 8;
  const session = {
    token: data.token || `fxhb-${data.id}-${nowMs()}`,
    userId: data.id,
    email: data.email,
    name: data.name,
    avatarUrl: data.avatarUrl || "",
    subscriptionTier: data.subscriptionTier || "basic",
    premiumVerified: Boolean(data.premiumVerified),
    kycStatus: data.kycStatus || "unverified",
    kycLevel: data.kycLevel || "standard",
    twoFactorEnabled: Boolean(data.twoFactorEnabled),
    highAuthEnabled: Boolean(data.highAuthEnabled),
    role: data.role || "customer",
    createdAt: nowMs(),
    expiresAt: nowMs() + ttlMs,
  };
  writeSession(session);
  return session;
}

export async function registerUser({ email, password, name, subscriptionTier = "basic", role = "customer" }) {
  return apiFetch("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: String(name || "").trim(),
      email: normalizeEmail(email),
      password,
      subscriptionTier,
      role,
    }),
  });
}

export async function loginUser({ email, password, remember = false }) {
  const data = await apiFetch("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: normalizeEmail(email),
      password,
    }),
  });
  return toSession(data, remember);
}

export async function loginDemoUser(accountType, remember = true) {
  if (!DEMO_ENABLED) {
    throw new Error("Demo login is disabled in this environment.");
  }
  const data = await apiFetch(`/api/auth/demo/${encodeURIComponent(accountType)}`, {
    method: "POST",
  });
  return toSession(data, remember);
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}

export async function updateCurrentUserProfile(patch) {
  const session = getSession();
  if (!session?.userId) throw new Error("No active session.");

  const data = await apiFetch(`/api/users/${session.userId}`, {
    method: "PATCH",
    body: JSON.stringify({
      name: patch.name,
      avatarUrl: patch.avatarUrl,
    }),
  });

  const nextSession = {
    ...session,
    name: data?.name || patch.name || session.name,
    avatarUrl: resolveAvatarUrl(data?.avatarUrl, patch.avatarUrl, session.avatarUrl),
    subscriptionTier: data.subscriptionTier || session.subscriptionTier,
    premiumVerified: Boolean(data.premiumVerified),
    kycStatus: data.kycStatus || session.kycStatus || "unverified",
    kycLevel: data.kycLevel || session.kycLevel || "standard",
    twoFactorEnabled: Boolean(data.twoFactorEnabled ?? session.twoFactorEnabled),
    highAuthEnabled: Boolean(data.highAuthEnabled ?? session.highAuthEnabled),
    role: data.role || session.role,
  };
  writeSession(nextSession);
  return nextSession;
}

export async function updateCurrentUserPassword(nextPassword) {
  const session = getSession();
  if (!session?.userId) throw new Error("No active session.");

  await apiFetch(`/api/users/${session.userId}/password`, {
    method: "PATCH",
    body: JSON.stringify({
      password: nextPassword,
    }),
  });
}

export async function submitCurrentUserKyc(payload) {
  const session = getSession();
  if (!session?.userId) throw new Error("No active session.");

  const data = await apiFetch(`/api/users/${session.userId}/kyc`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });

  const nextSession = {
    ...session,
    kycStatus: data.kycStatus || session.kycStatus,
    kycLevel: data.kycLevel || session.kycLevel,
    highAuthEnabled: Boolean(data.highAuthEnabled),
  };
  writeSession(nextSession);
  return nextSession;
}

export async function updateCurrentUserSecurity(patch) {
  const session = getSession();
  if (!session?.userId) throw new Error("No active session.");

  const data = await apiFetch(`/api/users/${session.userId}/security`, {
    method: "PATCH",
    body: JSON.stringify({
      twoFactorEnabled: Boolean(patch.twoFactorEnabled),
      highAuthEnabled: Boolean(patch.highAuthEnabled),
    }),
  });

  const nextSession = {
    ...session,
    twoFactorEnabled: Boolean(data.twoFactorEnabled),
    highAuthEnabled: Boolean(data.highAuthEnabled),
    kycStatus: data.kycStatus || session.kycStatus,
    kycLevel: data.kycLevel || session.kycLevel,
  };
  writeSession(nextSession);
  return nextSession;
}

export async function upgradeCurrentUserPlan(subscriptionTier = "premium") {
  const session = getSession();
  if (!session?.userId) throw new Error("No active session.");

  const data = await apiFetch(`/api/users/${session.userId}/subscription`, {
    method: "PATCH",
    body: JSON.stringify({
      subscriptionTier,
    }),
  });

  const nextSession = {
    ...session,
    subscriptionTier: data.subscriptionTier || subscriptionTier,
    premiumVerified: Boolean(data.premiumVerified),
  };
  writeSession(nextSession);
  return nextSession;
}

export async function refreshCurrentUserSession() {
  const session = getSession();
  if (!session?.userId) throw new Error("No active session.");

  const data = await apiFetch(`/api/users/${session.userId}`);
  const nextSession = {
    ...session,
    name: data.name,
    avatarUrl: resolveAvatarUrl(data?.avatarUrl, session.avatarUrl),
    subscriptionTier: data.subscriptionTier || session.subscriptionTier,
    premiumVerified: Boolean(data.premiumVerified),
    kycStatus: data.kycStatus || session.kycStatus || "unverified",
    kycLevel: data.kycLevel || session.kycLevel || "standard",
    twoFactorEnabled: Boolean(data.twoFactorEnabled ?? session.twoFactorEnabled),
    highAuthEnabled: Boolean(data.highAuthEnabled ?? session.highAuthEnabled),
    role: data.role || session.role,
  };
  writeSession(nextSession);
  return nextSession;
}

export async function deleteCurrentUserAccount() {
  const session = getSession();
  if (!session?.userId) throw new Error("No active session.");

  await apiFetch(`/api/users/${session.userId}`, {
    method: "DELETE",
  });
  logoutUser();
}

export function signOutAllUserSessions() {
  logoutUser();
}

export function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;

    const session = JSON.parse(raw);
    if (!session?.expiresAt || nowMs() > session.expiresAt) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function isAuthed() {
  return Boolean(getSession());
}
