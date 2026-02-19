import { useEffect, useMemo, useState } from "react";
import "./Portfolio.css";

import DashboardNav from "../../components/DashboardNav/DashboardNav";
import PortfolioEarningsChart from "../../components/PortfolioEarningsChart/PortfolioEarningsChart";
import { useAuth } from "../../auth/AuthProvider";

import {
  loadPortfolioState,
  savePortfolioState,
  calcTotals,
  fmtMoney,
  fmtPct,
} from "../../utils/portfolioStore";

export default function Portfolio() {
  const { session } = useAuth();
  const userName = useMemo(
    () => session?.name || session?.email || "User",
    [session]
  );

  const [state, setState] = useState(() => loadPortfolioState());
  const totals = useMemo(() => calcTotals(state), [state]);

  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState("deposit"); // deposit | withdraw
  const [toast, setToast] = useState(null);

  useEffect(() => {
    savePortfolioState(state);
  }, [state]);

  function notify(msg, kind = "ok") {
    setToast({ msg, kind });
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(null), 2200);
  }

  function applyCashDelta(delta) {
    setState((prev) => {
      const nextCash = Math.max(0, round2(prev.cash + delta));
      const next = { ...prev, cash: nextCash };
      return tickEquity(next); // simulate market drift and record snapshot
    });
  }

  function onSubmitCash() {
    const n = Number(amount);
    if (!Number.isFinite(n) || n <= 0) return notify("Enter a valid amount", "bad");

    if (mode === "withdraw" && n > state.cash) {
      return notify("Withdraw exceeds available cash", "bad");
    }

    const delta = mode === "deposit" ? n : -n;
    applyCashDelta(delta);

    notify(mode === "deposit" ? "Deposit successful" : "Withdrawal successful", "ok");
    setAmount("");
  }

  function simulateDay() {
    setState((prev) => tickEquity(prev));
    notify("Market updated (simulated)", "ok");
  }

  return (
    <div className="tvDash">

      <main className="tvMain tvMain--portfolio">
        {/* LEFT: summary + actions */}
        <aside className="tvCol tvCol--leftRail" aria-label="Portfolio summary">
          <div className="tvCard tvCard--tight">
            <div className="tvCardHead">
              <h3 className="tvCardTitle">Portfolio</h3>
              <span className="tvHint">{userName}</span>
            </div>

            <div className="pfCards">
              <div className="pfStat">
                <div className="pfLabel">Total Balance</div>
                <div className="pfValue">{fmtMoney(totals.totalValue)}</div>
                <div className={`pfDelta ${totals.totalPL >= 0 ? "up" : "down"}`}>
                  {totals.totalPL >= 0 ? "▲" : "▼"} {fmtMoney(Math.abs(totals.totalPL))}{" "}
                  <span className="pfMuted">({fmtPct(totals.totalPLPct)})</span>
                </div>
              </div>

              <div className="pfStat">
                <div className="pfLabel">Cash</div>
                <div className="pfValue">{fmtMoney(state.cash)}</div>
                <div className="pfMuted">Available to trade</div>
              </div>

              <div className="pfStat pfStat--earned">
                <div className="pfLabel">Total Earned</div>
                <div className="pfValue">{fmtMoney(totals.totalPL)}</div>
                <div className="pfMuted">P/L across assets</div>
              </div>
            </div>

            <div className="pfActions">
              <button className="pfBtn" type="button" onClick={simulateDay}>
                Simulate market move
              </button>
            </div>
          </div>

          <div className="tvCard tvCard--tight">
            <div className="tvCardHead">
              <h3 className="tvCardTitle">Cash Actions</h3>
              <span className="tvHint">Deposit / Withdraw</span>
            </div>

            <div className="pfMode">
              <button
                type="button"
                className={`pfModeBtn ${mode === "deposit" ? "active" : ""}`}
                onClick={() => setMode("deposit")}
              >
                Deposit
              </button>
              <button
                type="button"
                className={`pfModeBtn ${mode === "withdraw" ? "active" : ""}`}
                onClick={() => setMode("withdraw")}
              >
                Withdraw
              </button>
            </div>

            <div className="pfField">
              <label className="pfLabel2">Amount</label>
              <input
                className="pfInput"
                type="number"
                min="0"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 250.00"
              />
            </div>

            <button
              className={`pfPrimary ${mode === "deposit" ? "deposit" : "withdraw"}`}
              type="button"
              onClick={onSubmitCash}
            >
              {mode === "deposit" ? "Add funds" : "Withdraw funds"}
            </button>

            <div className="pfHintText">
              This demo persists in <b>localStorage</b>. Refresh won’t wipe it.
            </div>
          </div>

          {toast && <div className={`pfToast ${toast.kind}`}>{toast.msg}</div>}
        </aside>

        {/* CENTER: chart + assets */}
        <section className="tvCol tvCol--center" aria-label="Portfolio analytics">
          <div className="tvPanel tvPanel--chart">
            <div className="tvPanelTop">
              <div>
                <h3 className="tvPanelTitle">Earnings</h3>
                <div className="pfSub">Portfolio value history (updates on deposit/withdraw/market move)</div>
              </div>
              <div className="tvPanelActions">
                <button className="tvIconBtn" type="button" aria-label="Export" title="Export (demo)">
                  ⤓
                </button>
                <button className="tvIconBtn" type="button" aria-label="Options" title="Options">
                  ⋯
                </button>
              </div>
            </div>

            <PortfolioEarningsChart
              history={state.history}
              height={360}
            />
          </div>

          <div className="tvPanel">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Holdings</h3>
              <span className="tvHint">{state.assets.length} assets</span>
            </div>

            <div className="tvTable pfTable" role="table" aria-label="Holdings">
              <div className="tvTr tvTh" role="row">
                <div>Asset</div>
                <div>Qty</div>
                <div>Avg</div>
                <div>Price</div>
                <div>Value</div>
                <div>Alloc</div>
                <div>P/L</div>
              </div>

              {state.assets.map((a) => {
                const value = a.qty * a.price;
                const pl = (a.price - a.avg) * a.qty;
                const alloc = totals.assetsValue > 0 ? (value / totals.assetsValue) * 100 : 0;

                return (
                  <div className="tvTr" role="row" key={a.symbol}>
                    <div className="tvAsset">
                      <span className="tvFlag" aria-hidden="true">◎</span>
                      {a.symbol}
                    </div>
                    <div>{a.qty}</div>
                    <div>{fmtMoney(a.avg)}</div>
                    <div>{fmtMoney(a.price)}</div>
                    <div>{fmtMoney(value)}</div>
                    <div>{fmtPct(alloc)}</div>
                    <div className={pl >= 0 ? "tvUp" : "tvDown"}>
                      {pl >= 0 ? "+" : ""}
                      {fmtMoney(pl)}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pfFoot">
              <div className="pfFootRow">
                <span>Assets value</span>
                <span>{fmtMoney(totals.assetsValue)}</span>
              </div>
              <div className="pfFootRow">
                <span>Cash</span>
                <span>{fmtMoney(state.cash)}</span>
              </div>
              <div className="pfFootRow strong">
                <span>Total</span>
                <span>{fmtMoney(totals.totalValue)}</span>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT: allocation */}
        <aside className="tvCol tvCol--rightRail" aria-label="Allocation">
          <div className="tvCard tvCard--tight">
            <div className="tvCardHead">
              <h3 className="tvCardTitle">Allocation</h3>
              <span className="tvHint">By value</span>
            </div>

            <div className="pfAlloc">
              {state.assets.map((a) => {
                const value = a.qty * a.price;
                const pct = totals.assetsValue > 0 ? (value / totals.assetsValue) * 100 : 0;
                return (
                  <div className="pfAllocRow" key={a.symbol}>
                    <div className="pfAllocTop">
                      <span className="pfAllocSym">{a.symbol}</span>
                      <span className="pfAllocPct">{fmtPct(pct)}</span>
                    </div>
                    <div className="pfBar">
                      <span className="pfBarFill" style={{ width: `${Math.min(100, Math.max(0, pct))}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="tvCard tvCard--tight">
            <h3 className="tvCardTitle">Notes</h3>
            <p className="tvCardSub">
              Next step: wire this to your backend so deposits/withdrawals and prices come from real data.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}

/* ----- local helpers ----- */
function round2(n) {
  return Math.round(n * 100) / 100;
}

function tickEquity(prev) {
  // Simulate market drift on asset prices + record a new snapshot into history
  const nextAssets = prev.assets.map((a) => {
    const drift = (pseudo(a.symbol + Date.now()) - 0.5) * 0.02; // +-1%
    const nextPrice = Math.max(0.0001, a.price * (1 + drift));
    return { ...a, price: round2(nextPrice) };
  });

  const next = { ...prev, assets: nextAssets };

  const totals = calcTotals(next);
  const stamp = Date.now();

  const nextHistory = [
    ...next.history,
    { t: stamp, v: round2(totals.totalValue) },
  ].slice(-120); // keep last N points

  return { ...next, history: nextHistory };
}

function pseudo(str) {
  // deterministic-ish pseudo random in [0,1)
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 100000) / 100000;
}