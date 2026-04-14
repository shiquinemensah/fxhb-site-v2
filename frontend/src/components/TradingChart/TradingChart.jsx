import { useEffect, useMemo, useState } from "react";
import "./TradingChart.css";

function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function genSeries(n, seed = 42) {
  const rand = mulberry32(seed);
  let v = 100 + rand() * 10;
  const out = [];
  for (let i = 0; i < n; i++) {
    const drift = (rand() - 0.45) * 0.9;
    const shock = (rand() - 0.5) * 2.2;
    v = Math.max(0.0001, v + drift + shock * 0.35);
    out.push(v);
  }
  return out;
}

function toPath(values, w, h, pad) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1e-6, max - min);

  const innerW = w - pad * 2;
  const innerH = h - pad * 2;

  const pts = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * innerW;
    const y = pad + (1 - (v - min) / span) * innerH;
    return [x, y];
  });

  const d = pts
    .map(([x, y], i) => (i === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : `L ${x.toFixed(2)} ${y.toFixed(2)}`))
    .join(" ");

  const last = pts[pts.length - 1];
  return { d, pts, last, min, max };
}

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function baseForSymbol(symbol) {
  if (symbol === "BTC/USD") return 47850;
  if (symbol === "ETH/USD") return 2580;
  if (symbol === "EUR/USD") return 1.185;
  if (symbol === "GBP/USD") return 1.372;
  if (symbol === "XAU/USD") return 1792;
  if (symbol === "NAS100") return 18750;
  return 100;
}

function fmtPrice(n) {
  const x = Number(n);
  if (!Number.isFinite(x)) return "—";
  const dp = x >= 1000 ? 2 : x >= 10 ? 3 : 5;
  return x.toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp });
}

export default function TradingChart({ symbol, timeframe, seed = 1337, onMarkPrice }) {
  const W = 980;
  const H = 360;
  const PAD = 22;

  const points = useMemo(() => {
    if (timeframe === "5M") return 70;
    if (timeframe === "15M") return 90;
    if (timeframe === "1H") return 120;
    if (timeframe === "4H") return 160;
    return 220; // 1D
  }, [timeframe]);

  const [tick, setTick] = useState(0);

  // “live” tick
  useEffect(() => {
    const id = setInterval(() => setTick((t) => (t + 1) % 999999), 1400);
    return () => clearInterval(id);
  }, []);

  const series = useMemo(() => {
    const s = seed + hash(symbol + timeframe) + tick;
    return genSeries(points, s);
  }, [points, seed, symbol, timeframe, tick]);

  const base = useMemo(() => baseForSymbol(symbol), [symbol]);

  // scale fake series into realistic price range around base
  const scaled = useMemo(() => {
    const min = Math.min(...series);
    const max = Math.max(...series);
    const span = Math.max(1e-6, max - min);
    return series.map((v) => {
      const n = (v - min) / span; // 0..1
      const wiggle = 0.985 + n * 0.03; // +- ~1.5%
      return base * wiggle;
    });
  }, [series, base]);

  const { d, last, min, max } = useMemo(() => toPath(scaled, W, H, PAD), [scaled]);

  const lastPrice = useMemo(() => scaled[scaled.length - 1], [scaled]);

  useEffect(() => {
    if (typeof onMarkPrice === "function") onMarkPrice(lastPrice);
  }, [lastPrice, onMarkPrice]);

  const areaD = useMemo(() => {
    const baseY = H - PAD;
    return `${d} L ${last[0].toFixed(2)} ${baseY.toFixed(2)} L ${PAD.toFixed(2)} ${baseY.toFixed(2)} Z`;
  }, [d, last]);

  return (
    <div className="trChart">
      <svg className="trSvg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="trArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(120,90,255,.42)" />
            <stop offset="100%" stopColor="rgba(120,90,255,0)" />
          </linearGradient>

          <filter id="trGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <pattern id="trGrid" width="70" height="50" patternUnits="userSpaceOnUse">
            <path d="M 70 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="1" />
          </pattern>
        </defs>

        <rect x="0" y="0" width={W} height={H} fill="url(#trGrid)" />

        <text x={PAD} y={PAD + 10} className="trAxisText">{fmtPrice(max)}</text>
        <text x={PAD} y={H - PAD + 4} className="trAxisText">{fmtPrice(min)}</text>

        <path d={areaD} fill="url(#trArea)" opacity="0.92" />
        <path d={d} fill="none" stroke="rgba(170,150,255,.95)" strokeWidth="2.6" filter="url(#trGlow)" />

        <circle cx={last[0]} cy={last[1]} r="5.2" fill="rgba(160,255,210,.95)" />
        <circle cx={last[0]} cy={last[1]} r="11" fill="rgba(160,255,210,.16)" />

        <path
          d={`M ${PAD} ${last[1].toFixed(2)} L ${(W - PAD).toFixed(2)} ${last[1].toFixed(2)}`}
          stroke="rgba(255,255,255,.12)"
          strokeDasharray="6 8"
        />

        <g transform={`translate(${Math.min(W - 150, last[0] + 14)}, ${Math.max(18, last[1] - 18)})`}>
          <rect
            x="0"
            y="-16"
            rx="12"
            ry="12"
            width="132"
            height="32"
            fill="rgba(0,0,0,.35)"
            stroke="rgba(255,255,255,.14)"
          />
          <text x="12" y="5" className="trBubble">
            {fmtPrice(lastPrice)}
          </text>
        </g>
      </svg>
    </div>
  );
}