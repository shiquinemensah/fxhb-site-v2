// src/auth/auth.js
// Simple client-side auth (localStorage). Swap to API later.

const USERS_KEY = "fxhb_users_v1";
const SESSION_KEY = "fxhb_session_v1";

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) ?? [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}
the 
function nowMs() {
  return Date.now();
}

function makeToken() {
  // not secure; fine for mock auth
  return `${Math.random().toString(16).slice(2)}.${nowMs().toString(16)}`;
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

/** Register a user */
export function registerUser({ email, password, name }) {
  const users = readUsers();
  const e = normalizeEmail(email);

  if (!e) throw new Error("Email is required.");
  if (!password || password.length < 6) throw new Error("Password must be at least 6 characters.");

  const exists = users.some((u) => u.email === e);
  if (exists) throw new Error("An account with that email already exists.");

  const user = {
    id: crypto?.randomUUID ? crypto.randomUUID() : makeToken(),
    email: e,
    password, // NOTE: plain text for mock. Replace with API + hashing.
    name: name ? String(name).trim() : "",
    createdAt: nowMs(),
  };

  users.push(user);
  writeUsers(users);

  return { id: user.id, email: user.email, name: user.name };
}

/** Login */
export function loginUser({ email, password, remember = false }) {
  const users = readUsers();
  const e = normalizeEmail(email);

  const user = users.find((u) => u.email === e);
  if (!user) throw new Error("No account found for that email.");
  if (user.password !== password) throw new Error("Incorrect password.");

  const token = makeToken();
  const ttlMs = remember ? 1000 * 60 * 60 * 24 * 30 : 1000 * 60 * 60 * 8; // 30 days or 8 hours
  const session = {
    token,
    userId: user.id,
    email: user.email,
    name: user.name,
    createdAt: nowMs(),
    expiresAt: nowMs() + ttlMs,
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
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