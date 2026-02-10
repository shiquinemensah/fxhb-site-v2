import { useEffect, useMemo, useRef, useState } from "react";

function rand(a, b) {
  return a + Math.random() * (b - a);
}
function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}
function nowTime() {
  return new Date().toLocaleTimeString();
}

/**
 * Seed sets (keep these small; you can expand later)
 * price = starting point
 * base  = "anchor" used for mean reversion
 */
const SEED = {
  Forex: [
    { symbol: "AUDUSD", name: "AUD to U…", badge: "AU", price: 1.1605, dp: 4, unit: "USD" },
    { symbol: "NZDUSD", name: "NZD to U…", badge: "NZ", price: 1.20154, dp: 5, unit: "USD" },
    { symbol: "GBPUSD", name: "GBP to U…", badge: "GB", price: 1.12505, dp: 5, unit: "USD" },
    { symbol: "USDJPY", name: "USD to J…", badge: "US", price: 157.09, dp: 2, unit: "JPY" }, // more realistic for USDJPY
    { symbol: "EURUSD", name: "EUR to U…", badge: "EU", price: 1.08045, dp: 5, unit: "USD" },
    { symbol: "USDCAD", name: "USD to C…", badge: "US", price: 1.3481, dp: 4, unit: "CAD" },
  ],
  Stocks: [
    { symbol: "NVDA", name: "NVIDIA", badge: "N", price: 739.12, dp: 2, unit: "USD" },
    { symbol: "AAPL", name: "Apple", badge: "A", price: 182.52, dp: 2, unit: "USD" },
    { symbol: "TSLA", name: "Tesla", badge: "T", price: 248.31, dp: 2, unit: "USD" },
    { symbol: "MSFT", name: "Microsoft", badge: "M", price: 410.34, dp: 2, unit: "USD" },
    { symbol: "AMZN", name: "Amazon", badge: "A", price: 174.99, dp: 2, unit: "USD" },
  ],
  Crypto: [
    { symbol: "BTC", name: "Bitcoin", badge: "B", price: 43820, dp: 0, unit: "USD" },
    { symbol: "ETH", name: "Ethereum", badge: "E", price: 2280, dp: 0, unit: "USD" },
    { symbol: "SOL", name: "Solana", badge: "S", price: 104.2, dp: 2, unit: "USD" },
    { symbol: "ADA", name: "Cardano", badge: "A", price: 0.62, dp: 3, unit: "USD" },
  ],
  ETFs: [
    { symbol: "SPY", name: "SPY", badge: "S", price: 492.12, dp: 2, unit: "USD" },
    { symbol: "QQQ", name: "QQQ", badge: "Q", price: 421.55, dp: 2, unit: "USD" },
    { symbol: "IWM", name: "IWM", badge: "I", price: 197.48, dp: 2, unit: "USD" },
    { symbol: "VTI", name: "VTI", badge: "V", price: 245.09, dp: 2, unit: "USD" },
  ],
  Indices: [
    { symbol: "SPX", name: "S&P 500", badge: "S", price: 4821.4, dp: 1, unit: "" },
    { symbol: "NDX", name: "Nasdaq 100", badge: "N", price: 17021.6, dp: 1, unit: "" },
    { symbol: "DJI", name: "Dow", badge: "D", price: 38122.2, dp: 1, unit: "" },
    { symbol: "FTSE", name: "FTSE", badge: "F", price: 7622.1, dp: 1, unit: "" },
  ],
  Futures: [
    { symbol: "GC", name: "Gold", badge: "G", price: 2034.1, dp: 1, unit: "" },
    { symbol: "CL", name: "Crude", badge: "C", price: 76.22, dp: 2, unit: "" },
    { symbol: "ES", name: "E-mini", badge: "E", price: 4821.5, dp: 1, unit: "" },
    { symbol: "NG", name: "Nat Gas", badge: "N", price: 2.31, dp: 2, unit: "" },
  ],
  Commodities: [
    { symbol: "XAUUSD", name: "Gold", badge: "X", price: 2034.1, dp: 1, unit: "USD" },
    { symbol: "XAGUSD", name: "Silver", badge: "X", price: 24.12, dp: 2, unit: "USD" },
    { symbol: "OIL", name: "Oil", badge: "O", price: 76.22, dp: 2, unit: "USD" },
    { symbol: "CORN", name: "Corn", badge: "C", price: 4.82, dp: 2, unit: "USD" },
  ],
};

function paramsForTab(tab) {
  // controls “feel” per asset class
  if (tab === "Forex") return { vol: 0.00055, meanRevert: 0.12, min: 0.00001, max: 1e9 };
  if (tab === "Crypto") return { vol: 0.0045, meanRevert: 0.06, min: 0.00001, max: 1e12 };
  if (tab === "Stocks") return { vol: 0.0022, meanRevert: 0.08, min: 0.00001, max: 1e9 };
  if (tab === "Indices") return { vol: 0.0012, meanRevert: 0.06, min: 0.00001, max: 1e12 };
  return { vol: 0.0018, meanRevert: 0.07, min: 0.00001, max: 1e12 };
}

/**
 * Hook: useCommunityPicksMock(tab)
 * returns { picks, liveTime, loading }
 */
export function useCommunityPicksMock(tab) {
  const seed = useMemo(() => SEED[tab] || SEED.Forex, [tab]);

  // keep a stable “session” state per tab/symbol to avoid reset jumps
  const storeRef = useRef(new Map()); // key: `${tab}:${symbol}` -> row state

  const [picks, setPicks] = useState(() => initRows(seed, tab, storeRef));
  const [loading, setLoading] = useState(true);
  const [liveTime, setLiveTime] = useState("--:--:--");

  // re-init when tab changes (but preserved in storeRef)
  useEffect(() => {
    setPicks(initRows(seed, tab, storeRef));
    setLiveTime(nowTime());
    setLoading(false);
  }, [seed, tab]);

  useEffect(() => {
    let alive = true;

    const tick = () => {
      if (!alive) return;

      setLoading(true);
      setLiveTime(nowTime());

      setPicks((prev) => {
        const { vol, meanRevert, min, max } = paramsForTab(tab);

        const next = prev.map((r) => {
          // mean reversion pulls price back toward base a bit
          const revert = (r.base - r.price) * meanRevert;

          // random walk noise (scaled by price)
          const noise = r.price * rand(-vol, vol);

          const newPrice = clamp(r.price + revert + noise, min, max);

          // changePct vs last price (tick-to-tick)
          const changePct = r.price ? ((newPrice - r.price) / r.price) * 100 : 0;

          // optional “volume” drift
          const volNoise = Math.round(rand(-0.09, 0.11) * (r.volume || 500000));
          const newVol = clamp((r.volume || 500000) + volNoise, 0, 9e12);

          const updated = {
            ...r,
            prev: r.price,
            price: newPrice,
            changePct,
            volume: newVol,
          };

          // persist back into the store so tab switching stays consistent
          storeRef.current.set(`${tab}:${r.symbol}`, updated);
          return updated;
        });

        // sort slightly by magnitude so it looks curated “picks for the week”
        next.sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct));
        return next;
      });

      // short loading pulse so your LIVE dot animates
      setTimeout(() => alive && setLoading(false), 160);
    };

    tick();
    const id = setInterval(tick, 3200);

    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [tab]);

  return { picks, liveTime, loading };
}

function initRows(seed, tab, storeRef) {
  return seed.map((s) => {
    const key = `${tab}:${s.symbol}`;
    const cached = storeRef.current.get(key);

    if (cached) return cached;

    // create a stable base + initial conditions
    const base = s.price;

    // slight initial offset so not all are flat
    const start = base * (1 + rand(-0.002, 0.002));

    const row = {
      ...s,
      base,
      price: start,
      prev: start,
      changePct: rand(0.03, 0.18) * (Math.random() < 0.5 ? -1 : 1),
      volume: Math.round(rand(120000, 3800000)),
    };

    storeRef.current.set(key, row);
    return row;
  });
}
