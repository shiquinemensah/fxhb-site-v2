const KEY = "sxhb_portfolio_v1";

const DEFAULT_STATE = {
  cash: 1200.0,
  assets: [
    { symbol: "BTC", qty: 0.18, avg: 42000, price: 47850 },
    { symbol: "ETH", qty: 1.25, avg: 2100, price: 2580 },
    { symbol: "SOL", qty: 12, avg: 85, price: 104 },
  ],
  history: [
    // seeded with a few points for immediate chart
    { t: Date.now() - 1000 * 60 * 60 * 24 * 6, v: 8500 },
    { t: Date.now() - 1000 * 60 * 60 * 24 * 5, v: 8800 },
    { t: Date.now() - 1000 * 60 * 60 * 24 * 4, v: 8700 },
    { t: Date.now() - 1000 * 60 * 60 * 24 * 3, v: 9100 },
    { t: Date.now() - 1000 * 60 * 60 * 24 * 2, v: 9400 },
    { t: Date.now() - 1000 * 60 * 60 * 24 * 1, v: 9600 },
    { t: Date.now(), v: 9900 },
  ],
};

export function loadPortfolioState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);

    // basic shape guard
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      typeof parsed.cash !== "number" ||
      !Array.isArray(parsed.assets) ||
      !Array.isArray(parsed.history)
    ) {
      return DEFAULT_STATE;
    }

    return parsed;
  } catch {
    return DEFAULT_STATE;
  }
}

export function savePortfolioState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function calcTotals(state) {
  const assetsValue = state.assets.reduce((sum, a) => sum + Number(a.qty) * Number(a.price), 0);
  const totalValue = assetsValue + Number(state.cash);

  const totalPL = state.assets.reduce((sum, a) => sum + (Number(a.price) - Number(a.avg)) * Number(a.qty), 0);
  const costBasis = state.assets.reduce((sum, a) => sum + Number(a.avg) * Number(a.qty), 0);
  const totalPLPct = costBasis > 0 ? (totalPL / costBasis) * 100 : 0;

  return {
    assetsValue,
    totalValue,
    totalPL,
    totalPLPct,
  };
}

export function fmtMoney(n) {
  const x = Number(n);
  if (!Number.isFinite(x)) return "$0.00";
  return x.toLocaleString(undefined, { style: "currency", currency: "USD" });
}

export function fmtPct(n) {
  const x = Number(n);
  if (!Number.isFinite(x)) return "0.00%";
  const sign = x >= 0 ? "" : "-";
  return `${sign}${Math.abs(x).toFixed(2)}%`;
}