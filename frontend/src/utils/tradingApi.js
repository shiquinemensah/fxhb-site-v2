const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const SESSION_KEY = "fxhb_session_v1";

function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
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

function requireUserId(session) {
  if (!session?.userId) {
    throw new Error("You need to log in again before using trading tools.");
  }
  return session.userId;
}

export async function fetchBinancePrice(symbol) {
  return apiFetch(`/api/integrations/binance/price?symbol=${encodeURIComponent(symbol)}`);
}

export async function submitBinanceTrade(session, payload) {
  const userId = requireUserId(session);
  return apiFetch(`/api/integrations/binance/${userId}/orders`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchFxhbWallet(session) {
  const userId = requireUserId(session);
  return apiFetch(`/api/wallets/fxhb/${userId}`);
}

export async function depositFxhbWallet(session, payload) {
  const userId = requireUserId(session);
  return apiFetch(`/api/wallets/fxhb/${userId}/deposit`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function exchangeFxhbWallet(session, payload) {
  const userId = requireUserId(session);
  return apiFetch(`/api/wallets/fxhb/${userId}/exchange`, {
    method: "POST",
    body: JSON.stringify({
      partnerProvider: "fxhb_partner_binance",
      ...payload,
    }),
  });
}
