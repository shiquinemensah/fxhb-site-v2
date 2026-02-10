import { useEffect, useMemo, useRef, useState } from "react";

const PRESETS = {
  Stocks: [
    { symbol: "NVDA", name: "NVIDIA Corporation", unit: "USD", dp: 2, badge: "N" },
    { symbol: "AAPL", name: "Apple Inc.", unit: "USD", dp: 2, badge: "A" },
    { symbol: "TSLA", name: "Tesla, Inc.", unit: "USD", dp: 2, badge: "T" },
    { symbol: "MSFT", name: "Microsoft", unit: "USD", dp: 2, badge: "M" },
    { symbol: "AMZN", name: "Amazon.com", unit: "USD", dp: 2, badge: "A" },
    { symbol: "META", name: "Meta Platforms", unit: "USD", dp: 2, badge: "M" },
  ],
  Crypto: [
    { symbol: "BTC/USD", name: "Bitcoin", unit: "USD", dp: 2, badge: "B" },
    { symbol: "ETH/USD", name: "Ethereum", unit: "USD", dp: 2, badge: "E" },
    { symbol: "SOL/USD", name: "Solana", unit: "USD", dp: 2, badge: "S" },
    { symbol: "XRP/USD", name: "XRP", unit: "USD", dp: 4, badge: "X" },
    { symbol: "ADA/USD", name: "Cardano", unit: "USD", dp: 4, badge: "A" },
    { symbol: "BNB/USD", name: "BNB", unit: "USD", dp: 2, badge: "B" },
  ],
  Forex: [
    { symbol: "EUR/USD", name: "Euro / US Dollar", unit: "", dp: 5, badge: "EU" },
    { symbol: "GBP/USD", name: "British Pound / US Dollar", unit: "", dp: 5, badge: "GB" },
    { symbol: "USD/JPY", name: "US Dollar / Japanese Yen", unit: "", dp: 3, badge: "US" },
    { symbol: "AUD/USD", name: "Australian Dollar / US Dollar", unit: "", dp: 5, badge: "AU" },
    { symbol: "USD/CAD", name: "US Dollar / Canadian Dollar", unit: "", dp: 5, badge: "US" },
    { symbol: "USD/CHF", name: "US Dollar / Swiss Franc", unit: "", dp: 5, badge: "US" },
  ],
  ETFs: [
    { symbol: "SPY", name: "SPDR S&P 500 ETF", unit: "USD", dp: 2, badge: "S" },
    { symbol: "QQQ", name: "Invesco QQQ Trust", unit: "USD", dp: 2, badge: "Q" },
    { symbol: "IWM", name: "iShares Russell 2000", unit: "USD", dp: 2, badge: "I" },
    { symbol: "DIA", name: "SPDR Dow Jones", unit: "USD", dp: 2, badge: "D" },
    { symbol: "VTI", name: "Vanguard Total Stock", unit: "USD", dp: 2, badge: "V" },
  ],
  Indices: [
    { symbol: "SPX", name: "S&P 500", unit: "", dp: 2, badge: "S" },
    { symbol: "NDX", name: "Nasdaq 100", unit: "", dp: 2, badge: "N" },
    { symbol: "DJI", name: "Dow Jones", unit: "", dp: 2, badge: "D" },
  ],
  Futures: [
    { symbol: "CL", name: "Crude Oil", unit: "USD", dp: 2, badge: "C" },
    { symbol: "GC", name: "Gold", unit: "USD", dp: 2, badge: "G" },
    { symbol: "NG", name: "Natural Gas", unit: "USD", dp: 3, badge: "N" },
  ],
  Commodities: [
    { symbol: "XAU/USD", name: "Gold Spot", unit: "USD", dp: 2, badge: "G" },
    { symbol: "XAG/USD", name: "Silver Spot", unit: "USD", dp: 3, badge: "S" },
    { symbol: "BRENT", name: "Brent Oil", unit: "USD", dp: 2, badge: "B" },
  ],
};

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}
function rand(a, b) {
  return a + Math.random() * (b - a);
}
function nowTime() {
  return new Date().toLocaleTimeString();
}

// realistic-ish “random walk with trend”
function stepPrice(p, vol, drift) {
  const shock = (Math.random() - 0.5) * vol;
  const trend = drift * (Math.random() < 0.55 ? 1 : -1);
  return Math.max(0.00001, p + shock + trend);
}

function baseSeedPrice(symbol) {
  // stable-ish seed per symbol
  let hash = 0;
  for (let i = 0; i < symbol.length; i++) hash = (hash * 31 + symbol.charCodeAt(i)) >>> 0;
  const r = (hash % 10_000) / 10_000;

  // different ranges per type
  if (symbol.includes("BTC")) return 42000 + r * 7000;
  if (symbol.includes("ETH")) return 2200 + r * 600;
  if (symbol.includes("SOL")) return 80 + r * 60;
  if (symbol.includes("/")) return 0.8 + r * 0.9; // forex-ish
  if (symbol === "SPX") return 4800 + r * 200;
  if (symbol === "NDX") return 17000 + r * 600;
  if (symbol === "DJI") return 38000 + r * 900;
  return 80 + r * 720; // equities/others
}

export function usePerformanceMock(tab) {
  const presets = useMemo(() => PRESETS[tab] || PRESETS.Stocks, [tab]);
  const [liveTime, setLiveTime] = useState(nowTime());
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);

  // keep mutable market state out of React state for performance
  const marketRef = useRef(new Map());

  useEffect(() => {
    setLoading(true);

    // init / reset for tab
    const m = new Map();
    presets.forEach((p) => {
      const price0 = baseSeedPrice(p.symbol);
      const prev0 = price0 * (1 + rand(-0.01, 0.01));
      const volume0 = Math.floor(rand(2e6, 2e8));

      m.set(p.symbol, {
        ...p,
        price: price0,
        prev: prev0,
        volume: volume0,
        // per-symbol dynamics
        vol: p.symbol.includes("/") ? rand(0.001, 0.008) : rand(0.5, 6.0),
        drift: rand(0.01, 0.12),
      });
    });

    marketRef.current = m;

    // push initial rows
    const init = Array.from(m.values()).map((x) => ({
      ...x,
      changePct: x.prev ? ((x.price - x.prev) / x.prev) * 100 : 0,
    }));

    setRows(init.sort((a, b) => b.volume - a.volume));
    setLiveTime(nowTime());
    setLoading(false);
  }, [presets, tab]);

  useEffect(() => {
    let alive = true;

    // update “live”
    const id = setInterval(() => {
      if (!alive) return;

      const m = marketRef.current;
      const next = [];

      m.forEach((x, key) => {
        // price move
        const nextPrice = stepPrice(x.price, x.vol, x.drift);

        // volume: baseline + spikes
        const spike = Math.random() < 0.08 ? rand(1.4, 3.5) : 1;
        const nextVol = Math.floor(clamp(x.volume * rand(0.98, 1.03) * spike, 50_000, 9e9));

        // occasionally rebase prev (like “session” drift)
        const prev = Math.random() < 0.03 ? nextPrice * (1 + rand(-0.01, 0.01)) : x.prev;

        const updated = {
          ...x,
          price: nextPrice,
          prev,
          volume: nextVol,
          changePct: prev ? ((nextPrice - prev) / prev) * 100 : 0,
        };

        m.set(key, updated);
        next.push(updated);
      });

      // rank by volume
      next.sort((a, b) => b.volume - a.volume);

      setRows(next);
      setLiveTime(nowTime());
    }, 1200); // fast enough to feel live without being annoying

    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [tab]);

  return { rows, liveTime, loading };
}
