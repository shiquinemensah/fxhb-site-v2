const CONNECTIONS_KEY = "fxhb_connections_v1";
const CONNECTIONS_EVENT = "fxhb_connections_changed";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const BINANCE_PROVIDER = "Binance Spot";
const METAMASK_PROVIDER = "MetaMask";
const TRUST_WALLET_PROVIDER = "Trust Wallet";
const COINBASE_PROVIDER = "Coinbase";
const SESSION_KEY = "fxhb_session_v1";

const defaultConnections = {
  selected: BINANCE_PROVIDER,
  providers: {
    [BINANCE_PROVIDER]: { connected: false, wallet: "Binance", status: "Not connected", kind: "exchange" },
    [METAMASK_PROVIDER]: { connected: false, wallet: "MetaMask", status: "Not connected", kind: "wallet", balance: null, nativeAsset: "ETH" },
    [TRUST_WALLET_PROVIDER]: { connected: false, wallet: "Trust Wallet", status: "Not connected", kind: "wallet", balance: null, nativeAsset: "ETH" },
    [COINBASE_PROVIDER]: { connected: false, wallet: "Coinbase Wallet", status: "Not connected", kind: "wallet", balance: null, nativeAsset: "ETH" },
  },
};

function readConnections() {
  try {
    return JSON.parse(localStorage.getItem(CONNECTIONS_KEY)) ?? defaultConnections;
  } catch {
    return defaultConnections;
  }
}

function writeConnections(data) {
  localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent(CONNECTIONS_EVENT));
}

function mergeConnections(next) {
  const current = readConnections();
  const merged = {
    ...current,
    ...next,
    providers: {
      ...current.providers,
      ...(next.providers || {}),
    },
  };
  writeConnections(merged);
  return merged;
}

async function apiFetch(path, options = {}) {
  const session = readSession();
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

function readSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function requireUserId(session) {
  if (!session?.userId) {
    throw new Error("You need to log in again before connecting Binance.");
  }
  return session.userId;
}

function updateProviderState(name, patch) {
  const current = readConnections();
  return mergeConnections({
    selected: name,
    providers: {
      [name]: {
        ...(current.providers[name] || {}),
        ...patch,
      },
    },
  });
}

export function getConnections() {
  return readConnections();
}

export function resetConnections() {
  writeConnections(defaultConnections);
  return defaultConnections;
}

export function listSupportedProviders() {
  return [BINANCE_PROVIDER, METAMASK_PROVIDER, TRUST_WALLET_PROVIDER, COINBASE_PROVIDER];
}

export function setSelectedConnection(selected) {
  return mergeConnections({ selected });
}

export function connectProvider(name) {
  return updateProviderState(name, {
    connected: true,
    wallet: name,
    status: name === BINANCE_PROVIDER ? "Use Binance API credentials to connect" : "Connected",
  });
}

export function disconnectProvider(name) {
  return updateProviderState(name, {
    connected: false,
    status: "Disconnected",
    address: null,
    walletType: null,
  });
}

function normalizeProviderSlug(name) {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace("wallet", "wallet")
    .replace("spot", "");
}

async function requestInjectedEvmAccount() {
  if (typeof window === "undefined" || !window.ethereum?.request) {
    throw new Error("No browser wallet was detected. Install the wallet extension or app first.");
  }

  const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
  const address = Array.isArray(accounts) ? accounts[0] : null;
  if (!address) {
    throw new Error("No wallet address was returned.");
  }
  return address;
}

function weiHexToEth(value) {
  try {
    const wei = BigInt(value);
    const base = 10n ** 18n;
    const whole = wei / base;
    const fraction = wei % base;
    const fractionText = fraction.toString().padStart(18, "0").slice(0, 4).replace(/0+$/, "");
    return fractionText ? `${whole}.${fractionText}` : `${whole}`;
  } catch {
    return "0";
  }
}

async function requestInjectedEvmBalance(address) {
  if (typeof window === "undefined" || !window.ethereum?.request || !address) {
    return null;
  }

  const balanceHex = await window.ethereum.request({
    method: "eth_getBalance",
    params: [address, "latest"],
  });

  return weiHexToEth(balanceHex);
}

export async function testWalletProviderConnection(name, address) {
  const provider = normalizeProviderSlug(name);
  return apiFetch(`/api/integrations/providers/${provider}/test`, {
    method: "POST",
    body: JSON.stringify({ address }),
  });
}

export async function connectWalletProvider(name, payload = {}) {
  let nextAddress = String(payload.address || "").trim();

  if (!nextAddress && (name === METAMASK_PROVIDER || name === TRUST_WALLET_PROVIDER)) {
    nextAddress = await requestInjectedEvmAccount();
  }

  const tested = await testWalletProviderConnection(name, nextAddress);
  const liveBalance =
    name === METAMASK_PROVIDER || name === TRUST_WALLET_PROVIDER || name === COINBASE_PROVIDER
      ? await requestInjectedEvmBalance(tested.normalizedAddress)
      : null;
  return updateProviderState(name, {
    connected: true,
    wallet: name,
    address: tested.normalizedAddress,
    walletType: "self_custody",
    balance: liveBalance,
    nativeAsset: "ETH",
    status: tested.status,
  });
}

export async function syncWalletProviderBalance(name) {
  const current = readConnections();
  const provider = current.providers?.[name];

  if (!provider?.connected || !provider?.address) {
    return provider || null;
  }

  if (name !== METAMASK_PROVIDER && name !== TRUST_WALLET_PROVIDER) {
    return provider;
  }

  const balance = await requestInjectedEvmBalance(provider.address);
  return updateProviderState(name, {
    balance,
    nativeAsset: provider.nativeAsset || "ETH",
    status: balance !== null ? "Connected" : provider.status,
  }).providers[name];
}

export async function syncBinanceConnection(session) {
  const userId = requireUserId(session);
  const data = await apiFetch(`/api/integrations/binance/${userId}`);

  return updateProviderState(BINANCE_PROVIDER, {
    connected: Boolean(data?.connected),
    wallet: data?.label || "Binance",
    status: data?.status || "Not connected",
    accountType: data?.accountType || null,
    lastSyncedAt: data?.lastSyncedAt || null,
    permissions: {
      canTrade: Boolean(data?.canTrade),
      canWithdraw: Boolean(data?.canWithdraw),
      canDeposit: Boolean(data?.canDeposit),
    },
  });
}

export async function connectBinance(session, payload) {
  const userId = requireUserId(session);
  const data = await apiFetch(`/api/integrations/binance/${userId}/connect`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

  updateProviderState(BINANCE_PROVIDER, {
    connected: true,
    wallet: data?.label || "Binance Spot",
    status: data?.status || "Connected",
    accountType: data?.accountType || "SPOT",
    lastSyncedAt: data?.lastSyncedAt || null,
    permissions: {
      canTrade: Boolean(data?.canTrade),
      canWithdraw: Boolean(data?.canWithdraw),
      canDeposit: Boolean(data?.canDeposit),
    },
  });

  return data;
}

export async function disconnectBinance(session) {
  const userId = requireUserId(session);
  await apiFetch(`/api/integrations/binance/${userId}`, {
    method: "DELETE",
  });

  return updateProviderState(BINANCE_PROVIDER, {
    connected: false,
    wallet: "Binance",
    status: "Disconnected",
    accountType: null,
    lastSyncedAt: null,
    permissions: {
      canTrade: false,
      canWithdraw: false,
      canDeposit: false,
    },
  });
}

export async function getBinanceWallet(session) {
  const userId = requireUserId(session);
  const data = await apiFetch(`/api/integrations/binance/${userId}/wallet`);

  updateProviderState(BINANCE_PROVIDER, {
    connected: Boolean(data?.connected),
    wallet: data?.accountType ? `Binance ${data.accountType}` : "Binance",
    status: data?.connected ? `Synced ${data.assetCount || 0} assets` : "Not connected",
    accountType: data?.accountType || null,
    lastSyncedAt: data?.lastSyncedAt || null,
  });

  return data;
}

export function subscribeConnections(callback) {
  const onStorage = (event) => {
    if (!event.key || event.key === CONNECTIONS_KEY) callback();
  };
  const onCustom = () => callback();
  window.addEventListener("storage", onStorage);
  window.addEventListener(CONNECTIONS_EVENT, onCustom);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CONNECTIONS_EVENT, onCustom);
  };
}
