import { useEffect, useMemo, useState } from "react";

function rand(a, b) {
  return a + Math.random() * (b - a);
}
function bumpPrice(p, pctRange = 0.8) {
  const pct = rand(-pctRange, pctRange);
  const next = p * (1 + pct / 100);
  return { next, pct };
}

export function useLeadersMock() {
  const baseBiggest = useMemo(
    () => [
      { name: "Microsoft Corporation", symbol: "MSFT", badge: "M", price: 410.34, dp: 2, unit: "USD", marketCap: "3.049T", marketCapUnit: "USD" },
      { name: "Apple Inc.", symbol: "AAPL", badge: "", price: 182.52, dp: 2, unit: "USD", marketCap: "2.818T", marketCapUnit: "USD" },
      { name: "SAUDI ARABIAN OIL CO.", symbol: "2222", badge: "S", price: 32.34, dp: 2, unit: "SAR", marketCap: "3.049T", marketCapUnit: "USD" },
      { name: "NVIDIA Corporation", symbol: "NVDA", badge: "N", price: 788.17, dp: 2, unit: "USD", marketCap: "3.049T", marketCapUnit: "USD" },
      { name: "Amazon.com, Inc", symbol: "AMZN", badge: "a", price: 174.99, dp: 2, unit: "USD", marketCap: "3.049T", marketCapUnit: "USD" },
    ],
    []
  );

  const baseEmployers = useMemo(
    () => [
      { name: "Amazon.com, Inc", symbol: "AMZN", badge: "a", price: 174.99, dp: 2, unit: "USD", employees: "1.5M" },
      { name: "HON HAI PRECISION INDUSTRY", symbol: "2317", badge: "H", price: 103.0, dp: 1, unit: "TWD", employees: "767K" },
      { name: "Accenture plc", symbol: "ACN", badge: "A", price: 377.32, dp: 2, unit: "USD", employees: "733K" },
      { name: "VOLKSWAGEN AG ST O.N.", symbol: "VOW", badge: "V", price: 141.35, dp: 2, unit: "EUR", employees: "676K" },
      { name: "TATA CONSULTANCY S", symbol: "TCS", badge: "T", price: 4052.1, dp: 2, unit: "INR", employees: "615K" },
    ],
    []
  );

  const [biggest, setBiggest] = useState(() =>
    baseBiggest.map((r) => ({ ...r, changePct: rand(-1.2, 1.2) }))
  );
  const [employers, setEmployers] = useState(() =>
    baseEmployers.map((r) => ({ ...r, changePct: rand(-1.2, 1.2) }))
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;

    const t = setInterval(() => {
      if (!alive) return;
      setLoading(true);

      setBiggest((prev) =>
        prev.map((r) => {
          const { next, pct } = bumpPrice(r.price, 0.55);
          return { ...r, price: next, changePct: pct };
        })
      );

      setEmployers((prev) =>
        prev.map((r) => {
          const { next, pct } = bumpPrice(r.price, 0.55);
          return { ...r, price: next, changePct: pct };
        })
      );

      // simulate a brief loading pulse
      setTimeout(() => alive && setLoading(false), 220);
    }, 4000);

    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  return { biggest, employers, loading };
}
