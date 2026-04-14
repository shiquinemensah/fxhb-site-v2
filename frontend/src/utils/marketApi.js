const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

async function apiFetch(path) {
  const response = await fetch(`${API_BASE_URL}${path}`);
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || "Could not fetch market data.");
  }

  return data;
}

export async function fetchBtcActivity() {
  return apiFetch("/api/market/btc/activity");
}
