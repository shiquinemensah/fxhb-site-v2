import { useMemo } from "react";
import "./PortfolioEarningsChart.css";
import { fmtMoney } from "../../utils/portfolioStore";

function toPath(values, w, h, pad) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1e-6, max - min);

  const innerW = w - pad * 2;
  const innerH = h - pad * 2;

  const pts = values.map((v, i) => {
    const x = pad + (i / Math.max(1, values.length - 1)) * innerW;
    const y = pad + (1 - (v - min) / span) * innerH;
    return [x, y];
  });

  const d = pts
    .map(([x, y], i) => (i === 0 ? `M ${x.toFixed(2)} ${y.toFixed(2)}` : `L ${x.toFixed(2)} ${y.toFixed(2)}`))
    .join(" ");

  const last = pts[pts.length - 1] ?? [pad, h - pad];
  return { d, pts, last, min, max };
}

export default function PortfolioEarningsChart({ history, height = 360 }) {
  const W = 980;
  const H = height;
  const PAD = 22;

  const values = useMemo(() => history.map((p) => p.v), [history]);
  const { d, last, min, max } = useMemo(() => toPath(values, W, H, PAD), [values, H]);

  const areaD = useMemo(() => {
    const baseY = H - PAD;
    return `${d} L ${last[0].toFixed(2)} ${baseY.toFixed(2)} L ${PAD.toFixed(2)} ${baseY.toFixed(2)} Z`;
  }, [d, last, H]);

  const lastValue = values[values.length - 1] ?? 0;

  return (
    <div className="pfChartWrap">
      <svg className="pfSvg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="pfArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(120,90,255,.40)" />
            <stop offset="100%" stopColor="rgba(120,90,255,0)" />
          </linearGradient>

          <filter id="pfGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <pattern id="pfGrid" width="70" height="50" patternUnits="userSpaceOnUse">
            <path d="M 70 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="1" />
          </pattern>
        </defs>

        <rect x="0" y="0" width={W} height={H} fill="url(#pfGrid)" />

        <text x={PAD} y={PAD + 10} className="pfAxisText">{fmtMoney(max)}</text>
        <text x={PAD} y={H - PAD + 4} className="pfAxisText">{fmtMoney(min)}</text>

        <path d={areaD} fill="url(#pfArea)" opacity="0.9" />
        <path d={d} fill="none" stroke="rgba(170,150,255,.95)" strokeWidth="2.6" filter="url(#pfGlow)" />

        <circle cx={last[0]} cy={last[1]} r="5.2" fill="rgba(160,255,210,.95)" />
        <circle cx={last[0]} cy={last[1]} r="11" fill="rgba(160,255,210,.16)" />

        <path
          d={`M ${PAD} ${last[1].toFixed(2)} L ${(W - PAD).toFixed(2)} ${last[1].toFixed(2)}`}
          stroke="rgba(255,255,255,.12)"
          strokeDasharray="6 8"
        />

        <g transform={`translate(${Math.min(W - 160, last[0] + 14)}, ${Math.max(18, last[1] - 18)})`}>
          <rect
            x="0"
            y="-16"
            rx="12"
            ry="12"
            width="146"
            height="32"
            fill="rgba(0,0,0,.35)"
            stroke="rgba(255,255,255,.14)"
          />
          <text x="12" y="5" className="pfBubble">
            {fmtMoney(lastValue)}
          </text>
        </g>
      </svg>
    </div>
  );
}