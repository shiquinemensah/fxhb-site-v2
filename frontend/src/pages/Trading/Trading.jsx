import { useMemo, useRef, useState } from "react";
import "./Trading.css";

import DashboardNav from "../../components/DashboardNav/DashboardNav";
import TradingChart from "../../components/TradingChart/TradingChart";
import { useAuth } from "../../auth/AuthProvider";
import { usePremiumMotion } from "../../hooks/usePremiumMotion";

const DEFAULT_WATCHLIST = [
  { symbol: "BTC/USD", type: "Crypto" },
  { symbol: "ETH/USD", type: "Crypto" },
  { symbol: "EUR/USD", type: "Forex" },
  { symbol: "GBP/USD", type: "Forex" },
  { symbol: "XAU/USD", type: "Commodity" },
  { symbol: "NAS100", type: "Index" },
];

export default function Trading() {
  const pageRef = useRef(null);
  const { session } = useAuth();
  const userName = useMemo(
    () => session?.name || session?.email || "User",
    [session]
  );

  // UI state
  const [selected, setSelected] = useState(DEFAULT_WATCHLIST[0].symbol);
  const [timeframe, setTimeframe] = useState("1H");

  // Order ticket state
  const [side, setSide] = useState("BUY"); // BUY | SELL
  const [orderType, setOrderType] = useState("MARKET"); // MARKET | LIMIT
  const [qty, setQty] = useState(0.5);
  const [limitPrice, setLimitPrice] = useState("");
  const [tp, setTp] = useState("");
  const [sl, setSl] = useState("");

  // Positions (demo trading engine)
  const [positions, setPositions] = useState(() => [
    {
      id: cryptoId(),
      symbol: "EUR/USD",
      side: "BUY",
      qty: 1,
      entry: 1.1785,
      mark: 1.1852,
      status: "OPEN",
      createdAt: Date.now() - 1000 * 60 * 12,
      tp: null,
      sl: null,
    },
  ]);

  const [toast, setToast] = useState(null);

  usePremiumMotion(pageRef);

  // Helper: “market” price approximation based on chart seed + symbol
  const marketPrice = useMemo(() => {
    // This matches the chart generator deterministically (same seed rules)
    // It's not real pricing — just stable UI behavior
    const base = baseForSymbol(selected);
    const wobble = (hash(selected + timeframe) % 1000) / 1000;
    return round(base * (0.985 + wobble * 0.03), 5);
  }, [selected, timeframe]);

  function notify(msg, kind = "ok") {
    setToast({ msg, kind });
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(null), 2200);
  }

  function onPickSymbol(sym) {
    setSelected(sym);
    notify(`Loaded ${sym}`, "ok");
  }

  function onSubmitOrder() {
    const q = Number(qty);
    if (!Number.isFinite(q) || q <= 0) return notify("Quantity must be > 0", "bad");

    const tpNum = tp === "" ? null : Number(tp);
    const slNum = sl === "" ? null : Number(sl);

    if (tpNum !== null && !Number.isFinite(tpNum)) return notify("TP must be a number", "bad");
    if (slNum !== null && !Number.isFinite(slNum)) return notify("SL must be a number", "bad");

    if (orderType === "LIMIT") {
      const lp = Number(limitPrice);
      if (!Number.isFinite(lp) || lp <= 0) return notify("Limit price must be > 0", "bad");
      // For demo: we "fill" instantly if limit is better than market
      const wouldFill =
        (side === "BUY" && lp >= marketPrice) ||
        (side === "SELL" && lp <= marketPrice);

      if (!wouldFill) {
        return notify("Limit order placed (pending) — demo fills only if immediately executable", "ok");
      }
    }

    const entry =
      orderType === "LIMIT" && limitPrice !== "" ? Number(limitPrice) : marketPrice;

    const pos = {
      id: cryptoId(),
      symbol: selected,
      side,
      qty: q,
      entry: entry,
      mark: marketPrice,
      status: "OPEN",
      tp: tpNum,
      sl: slNum,
    };

    setPositions((prev) => [pos, ...prev]);
    notify(`${side} ${selected} placed`, "ok");
  }

  function onClosePosition(id) {
    setPositions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: "CLOSED", closedAt: Date.now() } : p))
    );
    notify("Position closed", "ok");
  }

  function onUpdateMarkFromChart(newMark) {
    // Chart calls this with a “last price” so the P/L updates.
    setPositions((prev) =>
      prev.map((p) =>
        p.status !== "OPEN" ? p : p.symbol === selected ? { ...p, mark: newMark } : p
      )
    );
  }

  const openPositions = positions.filter((p) => p.status === "OPEN");
  const closedPositions = positions.filter((p) => p.status !== "OPEN");

  return (
    <div className="tvDash">

      <main className="tvMain tvMain--trading pgShell" ref={pageRef}>


        {/* CENTER: chart + positions */}
        <section className="tvCol tvCol--center" aria-label="Trading workspace">
          <div className="tvPanel tvPanel--chart pgHero" data-premium-hero>
            <div className="tvPanelTop">
              <div className="trHeader">
                <div>
                  <h3 className="tvPanelTitle">{selected}</h3>
                  <div className="trSub">Market overview • simulated feed</div>
                </div>
                <div className="trHeaderRight">
                  <div className="trQuote">
                    <div className="trQuoteLabel">Mark</div>
                    <div className="trQuoteValue">{fmtPrice(marketPrice)}</div>
                  </div>
                  <div className="trTF">
                    {["5M", "15M", "1H", "4H", "1D"].map((t) => (
                      <button
                        key={t}
                        type="button"
                        className={`trTFBtn ${timeframe === t ? "active" : ""}`}
                        onClick={() => setTimeframe(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="tvPanelActions">
                <button className="tvIconBtn" type="button" aria-label="Indicators" title="Indicators">
                  ƒx
                </button>
                <button className="tvIconBtn" type="button" aria-label="Options" title="Options">
                  ⋯
                </button>
              </div>
            </div>

            <TradingChart
              symbol={selected}
              timeframe={timeframe}
              seed={1337}
              onMarkPrice={(p) => onUpdateMarkFromChart(p)}
            />
          </div>

          <div className="tvPanel pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Open Positions</h3>
              <span className="tvHint">{openPositions.length} open</span>
            </div>

            <div className="tvTable trTable" role="table" aria-label="Positions">
              <div className="tvTr tvTh" role="row">
                <div>Asset</div><div>Side</div><div>Qty</div><div>Entry</div><div>Mark</div><div>P/L</div><div></div>
              </div>

              {openPositions.length === 0 ? (
                <div className="trEmpty">No open positions yet — place a trade.</div>
              ) : (
                openPositions.map((p) => {
                  const pl = calcPL(p);
                  return (
                    <div className="tvTr" role="row" key={p.id}>
                      <div className="tvAsset">
                        <span className="tvFlag" aria-hidden="true">◎</span>
                        {p.symbol}
                      </div>
                      <div>
                        <span className={`tvSide ${p.side === "BUY" ? "tvSide--buy" : "tvSide--sell"}`}>
                          {p.side}
                        </span>
                      </div>
                      <div>{p.qty}</div>
                      <div>{fmtPrice(p.entry)}</div>
                      <div>{fmtPrice(p.mark)}</div>
                      <div className={pl >= 0 ? "tvUp" : "tvDown"}>
                        {pl >= 0 ? "+" : ""}
                        {fmtMoney(pl)}
                      </div>
                      <div className="trActionsCell">
                        <button className="trSmallBtn" type="button" onClick={() => onClosePosition(p.id)}>
                          Close
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {closedPositions.length > 0 && (
              <>
                <div className="trDivider" />
              <div className="tvPanelTop">
                <h3 className="tvPanelTitle">Recently Closed</h3>
                  <span className="tvHint">{closedPositions.length}</span>
                </div>

                <div className="tvTable trTable" role="table" aria-label="Closed positions">
                  <div className="tvTr tvTh" role="row">
                    <div>Asset</div><div>Side</div><div>Qty</div><div>Entry</div><div>Exit</div><div>P/L</div><div>Status</div>
                  </div>

                  {closedPositions.slice(0, 4).map((p) => {
                    const pl = calcPL(p);
                    return (
                      <div className="tvTr" role="row" key={p.id}>
                        <div className="tvAsset">
                          <span className="tvFlag" aria-hidden="true">◎</span>
                          {p.symbol}
                        </div>
                        <div>
                          <span className={`tvSide ${p.side === "BUY" ? "tvSide--buy" : "tvSide--sell"}`}>
                            {p.side}
                          </span>
                        </div>
                        <div>{p.qty}</div>
                        <div>{fmtPrice(p.entry)}</div>
                        <div>{fmtPrice(p.mark)}</div>
                        <div className={pl >= 0 ? "tvUp" : "tvDown"}>
                          {pl >= 0 ? "+" : ""}
                          {fmtMoney(pl)}
                        </div>
                        <div><span className="trClosed">CLOSED</span></div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </section>

        {/* RIGHT: order ticket */}
        <aside className="tvCol tvCol--rightRail" aria-label="Order ticket">
          <div className="tvCard trTicket pgCard" data-premium-card>
            <div className="tvCardHead">
              <h3 className="tvCardTitle">Order Ticket</h3>
              <span className="tvHint">{selected}</span>
            </div>

            <div className="trSide">
              <button
                type="button"
                className={`trSideBtn buy ${side === "BUY" ? "active" : ""}`}
                onClick={() => setSide("BUY")}
              >
                Buy
              </button>
              <button
                type="button"
                className={`trSideBtn sell ${side === "SELL" ? "active" : ""}`}
                onClick={() => setSide("SELL")}
              >
                Sell
              </button>
            </div>

            <div className="trField">
              <label className="trLabel">Order type</label>
              <div className="trPills">
                <button
                  type="button"
                  className={`trPill ${orderType === "MARKET" ? "active" : ""}`}
                  onClick={() => setOrderType("MARKET")}
                >
                  Market
                </button>
                <button
                  type="button"
                  className={`trPill ${orderType === "LIMIT" ? "active" : ""}`}
                  onClick={() => setOrderType("LIMIT")}
                >
                  Limit
                </button>
              </div>
            </div>

            <div className="trGrid2">
              <div className="trField">
                <label className="trLabel">Quantity</label>
                <input
                  className="trInput"
                  type="number"
                  step="0.01"
                  min="0"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                />
              </div>

              <div className="trField">
                <label className="trLabel">Mark price</label>
                <input className="trInput" value={fmtPrice(marketPrice)} readOnly />
              </div>
            </div>

            {orderType === "LIMIT" && (
              <div className="trField">
                <label className="trLabel">Limit price</label>
                <input
                  className="trInput"
                  type="number"
                  step="0.01"
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  placeholder="Enter limit price"
                />
                <div className="trHelp">
                  Demo fills instantly only if executable vs mark.
                </div>
              </div>
            )}

            <div className="trGrid2">
              <div className="trField">
                <label className="trLabel">Take profit</label>
                <input
                  className="trInput"
                  type="number"
                  step="0.01"
                  value={tp}
                  onChange={(e) => setTp(e.target.value)}
                  placeholder="Optional"
                />
              </div>

              <div className="trField">
                <label className="trLabel">Stop loss</label>
                <input
                  className="trInput"
                  type="number"
                  step="0.01"
                  value={sl}
                  onChange={(e) => setSl(e.target.value)}
                  placeholder="Optional"
                />
              </div>
            </div>

            <button className={`trPlace ${side === "BUY" ? "buy" : "sell"}`} type="button" onClick={onSubmitOrder}>
              Place {side === "BUY" ? "Buy" : "Sell"}
            </button>

            <div className="trRisk">
              <div className="trRiskRow">
                <span>Est. notional</span>
                <span>{fmtMoney(Number(qty || 0) * marketPrice)}</span>
              </div>
              <div className="trRiskRow">
                <span>Fees</span>
                <span>{fmtMoney(Math.max(0.25, Number(qty || 0) * 0.15))}</span>
              </div>
            </div>
          </div>

          {toast && (
            <div className={`trToast ${toast.kind}`}>
              {toast.msg}
            </div>
          )}
        </aside>

                {/* LEFT: watchlist */}
        <aside className="tvCol tvCol--leftRail" aria-label="Watchlist">
          <div className="tvCard tvCard--tight pgCard" data-premium-card>
            <div className="tvCardHead">
              <h3 className="tvCardTitle">Watchlist</h3>
              <span className="tvHint">Live</span>
            </div>

            <div className="trWatch">
              {DEFAULT_WATCHLIST.map((row) => (
                <button
                  key={row.symbol}
                  type="button"
                  className={`trWatchRow ${selected === row.symbol ? "active" : ""}`}
                  onClick={() => onPickSymbol(row.symbol)}
                >
                  <div className="trWatchLeft">
                    <div className="trSym">{row.symbol}</div>
                    <div className="trType">{row.type}</div>
                  </div>
                  <div className="trWatchRight">
                    <div className="trPx">{fmtPrice(baseForSymbol(row.symbol))}</div>
                    <div className="trChg tvUp">+0.42%</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="tvCard tvCard--tight pgCard" data-premium-card>
            <h3 className="tvCardTitle">Account</h3>
            <div className="trMini">
              <div className="trMiniRow"><span>User</span><span>{userName}</span></div>
              <div className="trMiniRow"><span>Balance</span><span>$58,750.24</span></div>
              <div className="trMiniRow"><span>Equity</span><span>$62,120.45</span></div>
              <div className="trMiniRow"><span>Margin</span><span>$4,250.10</span></div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

/* ---------------- helpers ---------------- */

function cryptoId() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function round(n, d = 2) {
  const p = 10 ** d;
  return Math.round(n * p) / p;
}

function fmtMoney(n) {
  const x = Number(n);
  if (!Number.isFinite(x)) return "0.00";
  return x.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtPrice(n) {
  const x = Number(n);
  if (!Number.isFinite(x)) return "—";
  const dp = x >= 1000 ? 2 : x >= 10 ? 3 : 5;
  return x.toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp });
}

function calcPL(p) {
  // Demo P/L: (mark-entry)*qty, sign depends on side.
  const dir = p.side === "BUY" ? 1 : -1;
  const diff = (Number(p.mark) - Number(p.entry)) * dir;
  return diff * Number(p.qty);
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
