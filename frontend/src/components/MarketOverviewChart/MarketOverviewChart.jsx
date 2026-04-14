import { useMemo, useState } from "react";
import "./MarketOverviewChart.css";

const TF = [
  { key: "1D", label: "1D", points: 48 },
  { key: "1W", label: "1W", points: 80 },
  { key: "1M", label: "1M", points: 120 },
  { key: "3M", label: "3M", points: 160 },
];

function mulberry32(seed) {
  // deterministic tiny RNG so UI is stable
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
    // gentle trend + noise
    const drift = (rand() - 0.45) * 0.9;
    const shock = (rand() - 0.5) * 2.2;
    v = Math.max(60, v + drift + shock * 0.35);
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
  const first = pts[0];
  return { d, pts, last, first, min, max };
}

export default function MarketOverviewChart({
  symbol = "BTC/USD",
  subtitle = "Composite • Demo feed",
  seed = 1337,
}) {
  const [tf, setTf] = useState("1W");

  const n = TF.find((t) => t.key === tf)?.points ?? 80;

  const values = useMemo(() => genSeries(n, seed + n), [n, seed]);

  const lastValue = values[values.length - 1];
  const prevValue = values[values.length - 2] ?? lastValue;
  const change = lastValue - prevValue;
  const changePct = prevValue ? (change / prevValue) * 100 : 0;

  const up = change >= 0;

  const W = 980;
  const H = 320;
  const PAD = 22;

  const { d, last, min, max } = useMemo(() => toPath(values, W, H, PAD), [values]);

  // Area fill path
  const areaD = useMemo(() => {
    const baseY = H - PAD;
    return `${d} L ${last[0].toFixed(2)} ${baseY.toFixed(2)} L ${PAD.toFixed(2)} ${baseY.toFixed(2)} Z`;
  }, [d, last]);

  // Nice formatted price (demo)
  const priceLabel = useMemo(() => {
    // make it look like a real quote
    const scaled = 47850 + (lastValue - 100) * 120;
    return scaled.toLocaleString(undefined, { maximumFractionDigits: 2 });
  }, [lastValue]);

  return (
    <div className="moCard" aria-label="Market overview chart">
      <div className="moTop">
        <div className="moLeft">
          <div className="moTitleRow">
            <h4 className="moTitle">{symbol}</h4>
            <span className={`moChip ${up ? "up" : "down"}`}>
              {up ? "▲" : "▼"} {changePct.toFixed(2)}%
            </span>
          </div>
          <div className="moSub">{subtitle}</div>
        </div>

        <div className="moRight">
          <div className="moPrice">
            <div className="moPriceLabel">Last</div>
            <div className="moPriceValue">{priceLabel}</div>
          </div>

          <div className="moTF" role="tablist" aria-label="Timeframe">
            {TF.map((t) => (
              <button
                key={t.key}
                type="button"
                className={`moTFBtn ${tf === t.key ? "active" : ""}`}
                onClick={() => setTf(t.key)}
                role="tab"
                aria-selected={tf === t.key ? "true" : "false"}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="moChartWrap">
        <svg
          className="moSvg"
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={`${symbol} price chart`}
        >
          <defs>
            <linearGradient id="moArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(120,90,255,.40)" />
              <stop offset="100%" stopColor="rgba(120,90,255,0)" />
            </linearGradient>

            <filter id="moGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <pattern id="moGrid" width="70" height="50" patternUnits="userSpaceOnUse">
              <path
                d="M 70 0 L 0 0 0 50"
                fill="none"
                stroke="rgba(255,255,255,.08)"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          {/* grid */}
          <rect x="0" y="0" width={W} height={H} fill="url(#moGrid)" />

          {/* min/max (subtle labels) */}
          <text x={PAD} y={PAD + 10} className="moAxisText">
            {max.toFixed(2)}
          </text>
          <text x={PAD} y={H - PAD + 4} className="moAxisText">
            {min.toFixed(2)}
          </text>

          {/* area + line */}
          <path d={areaD} fill="url(#moArea)" opacity="0.9" />
          <path
            d={d}
            fill="none"
            stroke="rgba(170,150,255,.95)"
            strokeWidth="2.6"
            filter="url(#moGlow)"
          />

          {/* last marker */}
          <circle cx={last[0]} cy={last[1]} r="5.2" fill="rgba(160,255,210,.95)" />
          <circle cx={last[0]} cy={last[1]} r="11" fill="rgba(160,255,210,.16)" />

          {/* last price line */}
          <path
            d={`M ${PAD} ${last[1].toFixed(2)} L ${(W - PAD).toFixed(2)} ${last[1].toFixed(2)}`}
            stroke="rgba(255,255,255,.12)"
            strokeDasharray="6 8"
          />

          {/* price bubble */}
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
            <text x="12" y="5" className="moBubble">
              {priceLabel}
            </text>
          </g>
        </svg>
      </div>

      <div className="moLegend">
        <div className="moLegendItem">
          <span className="moDot" /> Price
        </div>
        <div className="moLegendItem">
          <span className="moDot moDot2" /> Volume (next)
        </div>
      </div>
    </div>
  );
}