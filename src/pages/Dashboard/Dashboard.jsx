import { useMemo } from "react";
import "./Dashboard.css";

import { useAuth } from "../../auth/AuthProvider";
import MarketOverviewChart from "../../components/MarketOverviewChart/MarketOverviewChart";


export default function Dashboard() {
  const { session } = useAuth();

  const userName = useMemo(
    () => session?.name || session?.email || "User",
    [session]
  );

  return (
    <div className="tvDash">

      <main className="tvMain">
        <section className="tvCol tvCol--left">
          <div className="tvKpis">
            <div className="tvKpi">
              <div className="tvKpiLabel">Total Balance</div>
              <div className="tvKpiValue">$58,750.24</div>
              <div className="tvKpiDelta tvKpiDelta--up">▲ +2.1%</div>
            </div>

            <div className="tvKpi">
              <div className="tvKpiLabel">Total Equity</div>
              <div className="tvKpiValue">$62,120.45</div>
              <div className="tvKpiDelta tvKpiDelta--up">▲ +1.4%</div>
            </div>

            <div className="tvKpi tvKpi--profit">
              <div className="tvKpiLabel">Today’s Profit</div>
              <div className="tvKpiValue">+$1,250.76</div>
              <div className="tvKpiDelta tvKpiDelta--up">▲ +0.8%</div>
            </div>

            <div className="tvKpi">
              <div className="tvKpiLabel">Connected Accounts</div>
              <div className="tvPills">
                <span className="tvPill">MT4</span>
                <span className="tvPill">FXCM</span>
                <span className="tvPill">Binance</span>
              </div>
              <button className="tvMiniBtn" type="button">
                Manage
              </button>
            </div>
          </div>

          {/* Main center panel */}
          <div className="tvPanel tvPanel--chart">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Market Overview</h3>
              <div className="tvPanelActions">
                <button className="tvIconBtn" type="button" aria-label="Search">
                  ⌕
                </button>
                <button className="tvIconBtn" type="button" aria-label="Options">
                  ⋯
                </button>
              </div>
            </div>

            {/* ✅ real chart */}
            <MarketOverviewChart symbol="BTC/USD" subtitle="Composite • Demo feed" seed={1337} />
          </div>

          {/* Bottom row */}
          <div className="tvBottomGrid">
            <div className="tvPanel">
              <div className="tvPanelTop">
                <h3 className="tvPanelTitle">Open Positions</h3>
                <span className="tvHint">Live</span>
              </div>

              <div className="tvTable" role="table" aria-label="Open positions">
                <div className="tvTr tvTh" role="row">
                  <div role="columnheader">Asset</div>
                  <div role="columnheader">Side</div>
                  <div role="columnheader">Entry</div>
                  <div role="columnheader">Now</div>
                  <div role="columnheader">P/L</div>
                  <div role="columnheader">Status</div>
                </div>

                <div className="tvTr" role="row">
                  <div className="tvAsset" role="cell">
                    <span className="tvFlag" aria-hidden="true">🇺🇸</span>
                    EUR/USD
                  </div>
                  <div role="cell"><span className="tvSide tvSide--buy">BUY</span></div>
                  <div role="cell">1.1785</div>
                  <div role="cell">1.1852</div>
                  <div className="tvUp" role="cell">+85.20</div>
                  <div role="cell"><span className="tvStatus tvStatus--open">OPEN</span></div>
                </div>

                <div className="tvTr" role="row">
                  <div className="tvAsset" role="cell">
                    <span className="tvFlag" aria-hidden="true">₿</span>
                    BTC/USD
                  </div>
                  <div role="cell"><span className="tvSide tvSide--sell">SELL</span></div>
                  <div role="cell">45,600</div>
                  <div role="cell">47,850</div>
                  <div className="tvDown" role="cell">-1,125.00</div>
                  <div role="cell"><span className="tvStatus tvStatus--open">OPEN</span></div>
                </div>

                <div className="tvTr" role="row">
                  <div className="tvAsset" role="cell">
                    <span className="tvFlag" aria-hidden="true">🪙</span>
                    XAU/USD
                  </div>
                  <div role="cell"><span className="tvSide tvSide--buy">BUY</span></div>
                  <div role="cell">1,780.00</div>
                  <div role="cell">1,792.45</div>
                  <div className="tvUp" role="cell">+24.90</div>
                  <div role="cell"><span className="tvStatus tvStatus--open">OPEN</span></div>
                </div>
              </div>
            </div>

            <div className="tvPanel">
              <div className="tvPanelTop">
                <h3 className="tvPanelTitle">Trade Signals</h3>
                <span className="tvHint">Strategy v1</span>
              </div>

              <div className="tvSignal" aria-label="Signal EUR/USD">
                <div className="tvSignalHead">
                  <div className="tvSignalPair">EUR/USD</div>
                  <span className="tvSide tvSide--buy">BUY</span>
                </div>
                <div className="tvSignalRows">
                  <div>Entry: <b>1.1840</b></div>
                  <div>SL: <b>1.1750</b></div>
                  <div>TP: <b>1.1900</b></div>
                </div>
              </div>

              <div className="tvSignal" aria-label="Signal BTC/USD">
                <div className="tvSignalHead">
                  <div className="tvSignalPair">BTC/USD</div>
                  <span className="tvSide tvSide--sell">SELL</span>
                </div>
                <div className="tvSignalRows">
                  <div>Entry: <b>48,000</b></div>
                  <div>SL: <b>49,500</b></div>
                  <div>TP: <b>45,000</b></div>
                </div>
              </div>

              <div className="tvSignal" aria-label="Signal GBP/USD">
                <div className="tvSignalHead">
                  <div className="tvSignalPair">GBP/USD</div>
                  <span className="tvSide tvSide--buy">BUY</span>
                </div>
                <div className="tvSignalRows">
                  <div>Entry: <b>1.3720</b></div>
                  <div>SL: <b>1.3650</b></div>
                  <div>TP: <b>1.3820</b></div>
                </div>
              </div>

              <div className="tvPanelFoot">
                <div className="tvFootNote">Hello, {userName} — signals update every 5m.</div>
              </div>
            </div>
          </div>
        </section>

        <aside className="tvCol tvCol--right" aria-label="Right rail">
          <div className="tvCard">
            <h3 className="tvCardTitle">Market Overview</h3>
            <div className="tvMiniList">
              <div className="tvMiniRow"><span>EUR/USD</span><span className="tvUp">+0.12%</span></div>
              <div className="tvMiniRow"><span>GBP/USD</span><span className="tvDown">-0.08%</span></div>
              <div className="tvMiniRow"><span>BTC/USD</span><span className="tvUp">+2.34%</span></div>
              <div className="tvMiniRow"><span>XAU/USD</span><span className="tvUp">+0.57%</span></div>
            </div>
          </div>

          <div className="tvCard">
            <h3 className="tvCardTitle">Account Summary</h3>
            <div className="tvMiniList">
              <div className="tvMiniRow"><span>FXCM Balance</span><span>$12,340.18</span></div>
              <div className="tvMiniRow"><span>MT4 Equity</span><span>$25,780.92</span></div>
              <div className="tvMiniRow"><span>Binance</span><span>$24,000.50</span></div>
            </div>
          </div>

          <div className="tvCard">
            <h3 className="tvCardTitle">Watchlist</h3>
            <p className="tvCardSub">Pin your favourites here (we’ll wire it next).</p>
          </div>

          <div className="tvCard">
            <h3 className="tvCardTitle">News</h3>
            <p className="tvCardSub">Top headlines module placeholder.</p>
          </div>

          <div className="tvCard">
            <h3 className="tvCardTitle">Calendar</h3>
            <p className="tvCardSub">Earnings / macro events placeholder.</p>
          </div>
        </aside>
      </main>
    </div>
  );
}