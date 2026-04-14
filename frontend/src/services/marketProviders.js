// Real: Crypto via CoinGecko (no key)
export async function fetchCryptoRows() {
  const ids = ["bitcoin", "ethereum", "solana", "cardano", "ripple"];
  const url =
    `https://api.coingecko.com/api/v3/simple/price?ids=${ids.join(",")}` +
    `&vs_currencies=usd&include_24hr_change=true`;

  const res = await fetch(url);
  if (!res.ok) throw new Error("Crypto fetch failed");

  const json = await res.json();

  const map = [
    { id: "bitcoin", symbol: "BTCUSD", flag: "₿", kind: "Crypto" },
    { id: "ethereum", symbol: "ETHUSD", flag: "Ξ", kind: "Crypto" },
    { id: "solana", symbol: "SOLUSD", flag: "S", kind: "Crypto" },
    { id: "cardano", symbol: "ADAUSD", flag: "A", kind: "Crypto" },
    { id: "ripple", symbol: "XRPUSD", flag: "X", kind: "Crypto" },
  ];

  return map.map((m) => {
    const price = json[m.id]?.usd ?? 0;
    const changePct = json[m.id]?.usd_24h_change ?? 0;
    return {
      symbol: m.symbol,
      flag: m.flag,
      kind: m.kind,
      price,
      dp: price < 1 ? 5 : 2,
      unit: "USD",
      changePct,
    };
  });
}

// Real: Forex via exchangerate.host (no key) using USD base
export async function fetchForexRows() {
  const pairs = [
    { symbol: "EURUSD", base: "EUR", quote: "USD", flag: "EU" },
    { symbol: "GBPUSD", base: "GBP", quote: "USD", flag: "GB" },
    { symbol: "USDJPY", base: "USD", quote: "JPY", flag: "US" },
    { symbol: "AUDUSD", base: "AUD", quote: "USD", flag: "AU" },
    { symbol: "USDCAD", base: "USD", quote: "CAD", flag: "US" },
  ];

  // We'll get latest + yesterday to approximate % change
  const latestUrl = `https://api.exchangerate.host/latest?base=USD`;
  const yday = new Date(Date.now() - 86400000);
  const yyyy = yday.getFullYear();
  const mm = String(yday.getMonth() + 1).padStart(2, "0");
  const dd = String(yday.getDate()).padStart(2, "0");
  const ydayUrl = `https://api.exchangerate.host/${yyyy}-${mm}-${dd}?base=USD`;

  const [latestRes, ydayRes] = await Promise.all([fetch(latestUrl), fetch(ydayUrl)]);
  if (!latestRes.ok || !ydayRes.ok) throw new Error("FX fetch failed");

  const latest = await latestRes.json();
  const prev = await ydayRes.json();

  // With base USD, USDXXX = rate; XXXUSD = 1/rate
  function getRate(base, quote, rates) {
    if (base === "USD") return rates[quote];
    if (quote === "USD") return 1 / rates[base];
    // cross via USD
    return (rates[quote] / rates[base]);
  }

  return pairs.map((p) => {
    const rNow = getRate(p.base, p.quote, latest.rates);
    const rPrev = getRate(p.base, p.quote, prev.rates);
    const changePct = rPrev ? ((rNow - rPrev) / rPrev) * 100 : 0;

    return {
      symbol: p.symbol,
      flag: p.flag,
      kind: "Forex",
      price: rNow,
      dp: 5,
      unit: p.quote,
      changePct,
    };
  });
}

// Mock (plug your paid provider later for stocks/indices/etc)
export async function mockRowsForTab(tab) {
  const base = {
    Indices: [
      { symbol: "SPX", flag: "US", kind: "Index", price: 4821.12, dp: 2, unit: "USD" },
      { symbol: "NDX", flag: "US", kind: "Index", price: 17110.45, dp: 2, unit: "USD" },
      { symbol: "FTSE", flag: "UK", kind: "Index", price: 7682.8, dp: 1, unit: "GBP" },
      { symbol: "DAX", flag: "DE", kind: "Index", price: 17092.2, dp: 1, unit: "EUR" },
      { symbol: "NIKKEI", flag: "JP", kind: "Index", price: 36120.3, dp: 1, unit: "JPY" },
    ],
    Stocks: [
      { symbol: "AAPL", flag: "US", kind: "Stock", price: 191.22, dp: 2, unit: "USD" },
      { symbol: "TSLA", flag: "US", kind: "Stock", price: 248.15, dp: 2, unit: "USD" },
      { symbol: "NVDA", flag: "US", kind: "Stock", price: 602.5, dp: 2, unit: "USD" },
      { symbol: "MSFT", flag: "US", kind: "Stock", price: 413.9, dp: 2, unit: "USD" },
      { symbol: "AMZN", flag: "US", kind: "Stock", price: 168.4, dp: 2, unit: "USD" },
    ],
    ETFs: [
      { symbol: "SPY", flag: "US", kind: "ETF", price: 482.1, dp: 2, unit: "USD" },
      { symbol: "QQQ", flag: "US", kind: "ETF", price: 421.9, dp: 2, unit: "USD" },
      { symbol: "IWM", flag: "US", kind: "ETF", price: 201.2, dp: 2, unit: "USD" },
      { symbol: "GLD", flag: "US", kind: "ETF", price: 186.4, dp: 2, unit: "USD" },
      { symbol: "TLT", flag: "US", kind: "ETF", price: 93.6, dp: 2, unit: "USD" },
    ],
    Futures: [
      { symbol: "ES1!", flag: "US", kind: "Futures", price: 4823.25, dp: 2, unit: "USD" },
      { symbol: "NQ1!", flag: "US", kind: "Futures", price: 17122.0, dp: 1, unit: "USD" },
      { symbol: "CL1!", flag: "US", kind: "Futures", price: 74.22, dp: 2, unit: "USD" },
      { symbol: "GC1!", flag: "US", kind: "Futures", price: 2034.1, dp: 1, unit: "USD" },
      { symbol: "YM1!", flag: "US", kind: "Futures", price: 38410, dp: 0, unit: "USD" },
    ],
    Commodities: [
      { symbol: "XAUUSD", flag: "AU", kind: "Commodity", price: 2034.1, dp: 1, unit: "USD" },
      { symbol: "XAGUSD", flag: "US", kind: "Commodity", price: 23.1, dp: 2, unit: "USD" },
      { symbol: "WTI", flag: "US", kind: "Commodity", price: 74.22, dp: 2, unit: "USD" },
      { symbol: "BRENT", flag: "UK", kind: "Commodity", price: 78.8, dp: 2, unit: "USD" },
      { symbol: "NG", flag: "US", kind: "Commodity", price: 2.05, dp: 2, unit: "USD" },
    ],
  }[tab] || [];

  // simulate micro changes
  return base.map((r) => {
    const jitter = (Math.random() - 0.5) * (r.price * 0.002);
    const price = r.price + jitter;
    const changePct = (jitter / r.price) * 100;
    return { ...r, price, changePct };
  });
}

// make a smooth-looking line series around a value
export function buildSeries(anchor) {
  const n = 120;
  const out = [];
  let v = anchor || 1;
  for (let i = 0; i < n; i++) {
    const wave = Math.sin(i / 7) * 0.006;
    const noise = (Math.random() - 0.5) * 0.004;
    v = v * (1 + wave + noise);
    out.push(v);
  }
  return out;
}
