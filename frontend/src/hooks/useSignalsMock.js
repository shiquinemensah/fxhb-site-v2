import { useEffect, useMemo, useState } from "react";

function rand(a, b) { return a + Math.random() * (b - a); }
function pad2(n) { return String(n).padStart(2, "0"); }
function mmdd(d) { return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }

function makeId() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export function useSignalsMock(tab) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liveTime, setLiveTime] = useState("--:--:--");

  const universe = useMemo(() => {
    const forex = ["USDJPY", "EURUSD", "NZDJPY", "GBPUSD", "AUDUSD", "USDCAD"];
    const crypto = ["BTCUSD", "ETHUSD", "SOLUSD", "XRPUSD", "ADAUSD", "BNBUSD"];
    const stocks = ["NVDA", "AAPL", "TSLA", "MSFT", "AMZN", "META"];
    const indices = ["SPX", "NDX", "DJI", "DAX", "FTSE", "N225"];
    const etfs = ["SPY", "QQQ", "IWM", "DIA", "VTI"];
    const futures = ["CL", "GC", "NG", "ES"];
    const commodities = ["XAUUSD", "XAGUSD", "WTI", "BRENT"];

    const map = {
      Forex: forex,
      Crypto: crypto,
      Stocks: stocks,
      Indices: indices,
      ETFs: etfs,
      Futures: futures,
      Commodities: commodities,
    };
    return map[tab] || forex;
  }, [tab]);

  useEffect(() => {
    let alive = true;
    let interval;

    function build() {
      const now = new Date();
      setLiveTime(now.toLocaleTimeString());

      const next = Array.from({ length: 10 }).map(() => {
        const asset = universe[Math.floor(Math.random() * universe.length)];
        const side = Math.random() > 0.52 ? "BUY" : "SELL";
        const dp = tab === "Stocks" ? 2 : 5;
        const base = tab === "Stocks" ? rand(50, 800) : rand(0.6, 1.25);
        const wiggle = (Math.random() - 0.5) * (tab === "Stocks" ? 8 : 0.01);
        const price = base + wiggle;

        const statusPick = Math.random();
        const status = statusPick < 0.70 ? "active" : statusPick < 0.88 ? "closed" : "active";

        // open date: last few days
        const d = new Date(Date.now() - Math.floor(rand(0, 3.2) * 24 * 60 * 60 * 1000));

        return {
          id: makeId(),
          asset,
          side,
          open: mmdd(d),
          price,
          dp,
          status,
          confidence: Math.round(rand(62, 92)),
        };
      });

      // keep it “stable-ish”: same top 8 but with tiny price ticks
      setRows((prev) => {
        if (!prev.length) return next;
        return prev.slice(0, 10).map((r) => ({
          ...r,
          price: r.price + (Math.random() - 0.5) * (tab === "Stocks" ? 1.4 : 0.0018),
          confidence: Math.max(50, Math.min(99, r.confidence + Math.round(rand(-2, 2)))),
        }));
      });

      setLoading(false);
    }

    setLoading(true);
    setRows([]);
    setTimeout(() => alive && build(), 250);

    interval = setInterval(() => {
      setLoading(true);
      setTimeout(() => alive && build(), 120);
    }, 4500);

    return () => {
      alive = false;
      clearInterval(interval);
    };
  }, [tab, universe]);

  return { rows, liveTime, loading };
}
