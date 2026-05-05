import { useEffect, useMemo, useRef, useState } from "react";
import "./Calendar.css";

import DashboardNav from "../../components/DashboardNav/DashboardNav";
import { usePremiumMotion } from "../../hooks/usePremiumMotion";

const STORE_KEY = "sxhb_calendar_prefs_v1";

const RANGE_OPTIONS = ["Today", "This Week", "Next 7 Days", "This Month"];
const IMPACT_OPTIONS = ["All", "High", "Medium", "Low"];
const TYPE_OPTIONS = ["All", "Economic", "Earnings", "Speeches", "Holiday"];
const CURRENCY_OPTIONS = ["All", "USD", "EUR", "GBP", "JPY", "CAD", "AUD", "CHF"];

export default function Calendar() {
  const pageRef = useRef(null);
  const [prefs, setPrefs] = useState(() => loadPrefs());
  const [selectedDay, setSelectedDay] = useState(() => prefs.selectedDay || dayKey(new Date()));
  const [activeTab] = useState(() => prefs.activeTab || "This Week");
  const [kw, setKw] = useState(() => prefs.kw || "");
  const [nowMs] = useState(() => Date.now());

  usePremiumMotion(pageRef);

  // Persist prefs
  useEffect(() => {
    savePrefs({ ...prefs, selectedDay, activeTab, kw });
  }, [prefs, selectedDay, activeTab, kw]);

  // Demo dataset (replace later with live API)
  const allEvents = useMemo(() => seedEvents(), []);

  // Build the week strip (Mon..Sun) for the currently selected day
  const weekDays = useMemo(() => {
    const d = fromDayKey(selectedDay);
    return buildWeek(d);
  }, [selectedDay]);

  const eventsInRange = useMemo(() => {
    // Determine range window based on activeTab / prefs.range
    const now = new Date();
    let start = startOfDay(now);
    let end = addDays(start, 1);

    const range = prefs.range || "This Week";

    if (range === "Today") {
      start = startOfDay(now);
      end = addDays(start, 1);
    } else if (range === "This Week") {
      const w = buildWeek(now);
      start = startOfDay(w[0].date);
      end = addDays(start, 7);
    } else if (range === "Next 7 Days") {
      start = startOfDay(now);
      end = addDays(start, 7);
    } else if (range === "This Month") {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    }

    return allEvents.filter((e) => {
      const t = new Date(e.timeISO).getTime();
      return t >= start.getTime() && t < end.getTime();
    });
  }, [allEvents, prefs.range]);

  // Filtered for selected day view (center panel list)
  const filteredEvents = useMemo(() => {
    const query = kw.trim().toLowerCase();
    const dayStart = startOfDay(fromDayKey(selectedDay));
    const dayEnd = addDays(dayStart, 1);

    return eventsInRange
      .filter((e) => {
        const t = new Date(e.timeISO);
        // When in week/month range, user still selects a day to focus the main list
        return t >= dayStart && t < dayEnd;
      })
      .filter((e) => (prefs.impact === "All" ? true : e.impact === prefs.impact))
      .filter((e) => (prefs.type === "All" ? true : e.type === prefs.type))
      .filter((e) => (prefs.currency === "All" ? true : e.currency === prefs.currency))
      .filter((e) => (prefs.onlyStarred ? !!prefs.starred?.[e.id] : true))
      .filter((e) => {
        if (!query) return true;
        return (
          e.title.toLowerCase().includes(query) ||
          e.currency.toLowerCase().includes(query) ||
          e.type.toLowerCase().includes(query) ||
          (e.country || "").toLowerCase().includes(query)
        );
      })
      .sort((a, b) => new Date(a.timeISO) - new Date(b.timeISO));
  }, [eventsInRange, selectedDay, prefs, kw]);

  // KPI tiles
  const kpis = useMemo(() => {
    const now = new Date();
    const todayKey = dayKey(now);
    const todayEvents = allEvents.filter((e) => dayKey(new Date(e.timeISO)) === todayKey);

    const inRange = eventsInRange;
    const upcoming = inRange.filter((e) => new Date(e.timeISO) >= now);

    const highImpact = inRange.filter((e) => e.impact === "High").length;
    const todayCount = todayEvents.length;
    const speeches = inRange.filter((e) => e.type === "Speeches").length;

    return {
      upcoming: upcoming.length,
      highImpact,
      todayCount,
      speeches,
    };
  }, [allEvents, eventsInRange]);

  // Side panels
  const alerts = useMemo(() => {
    // High impact within next 48h
    const now = nowMs;
    const soon = now + 1000 * 60 * 60 * 48;

    return allEvents
      .filter((e) => e.impact === "High")
      .filter((e) => {
        const t = new Date(e.timeISO).getTime();
        return t >= now && t <= soon;
      })
      .slice(0, 6);
  }, [allEvents, nowMs]);

  const earnings = useMemo(() => seedEarnings(), []);
  const holidays = useMemo(() => seedHolidays(), []);

  function toggleStar(id) {
    setPrefs((p) => ({
      ...p,
      starred: { ...(p.starred || {}), [id]: !(p.starred?.[id]) },
    }));
  }

  function setRange(r) {
    setPrefs((p) => ({ ...p, range: r }));
  }

  function jumpToToday() {
    const today = dayKey(new Date());
    setSelectedDay(today);
    setRange("Today");
  }

  return (
    <div className="tvDash">

      <main className="tvMain tvMain--cal pgShell" ref={pageRef}>
        {/* =================== FILTER BAR (like the image) =================== */}
        <section className="calBar pgHero" data-premium-hero aria-label="Calendar filters">
          <div className="calBarInner">
            <div className="calFilter">
              <label className="calLabel">Date Range</label>
              <select
                className="calSelect"
                value={prefs.range}
                onChange={(e) => setRange(e.target.value)}
              >
                {RANGE_OPTIONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="calFilter">
              <label className="calLabel">Impact</label>
              <select
                className="calSelect"
                value={prefs.impact}
                onChange={(e) => setPrefs((p) => ({ ...p, impact: e.target.value }))}
              >
                {IMPACT_OPTIONS.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>

            <div className="calFilter">
              <label className="calLabel">Type</label>
              <select
                className="calSelect"
                value={prefs.type}
                onChange={(e) => setPrefs((p) => ({ ...p, type: e.target.value }))}
              >
                {TYPE_OPTIONS.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>

            <div className="calFilter">
              <label className="calLabel">Currency</label>
              <select
                className="calSelect"
                value={prefs.currency}
                onChange={(e) => setPrefs((p) => ({ ...p, currency: e.target.value }))}
              >
                {CURRENCY_OPTIONS.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </div>

            <div className="calSearch" role="search">
              <input
                className="calSearchInput"
                value={kw}
                onChange={(e) => setKw(e.target.value)}
                placeholder="Keyword search"
                aria-label="Keyword search"
              />
              <span className="calSearchIcon" aria-hidden="true">⌕</span>
            </div>

            <div className="calActions">
              <label className="calCheck">
                <input
                  type="checkbox"
                  checked={!!prefs.onlyStarred}
                  onChange={(e) => setPrefs((p) => ({ ...p, onlyStarred: e.target.checked }))}
                />
                Starred only
              </label>

              <button className="calBtn" type="button" onClick={jumpToToday}>
                Today
              </button>
            </div>
          </div>
        </section>

        {/* =================== KPI STRIP =================== */}
        <section className="calKpis" aria-label="Calendar KPIs">
          <div className="calKpi">
            <div className="calKpiLabel">Upcoming Events</div>
            <div className="calKpiValue">{kpis.upcoming}</div>
          </div>
          <div className="calKpi calKpi--hi">
            <div className="calKpiLabel">High Impact</div>
            <div className="calKpiValue">{kpis.highImpact}</div>
          </div>
          <div className="calKpi">
            <div className="calKpiLabel">Today’s Events</div>
            <div className="calKpiValue">{kpis.todayCount}</div>
          </div>
          <div className="calKpi">
            <div className="calKpiLabel">Speeches</div>
            <div className="calKpiValue">{kpis.speeches}</div>
          </div>
        </section>

        {/* =================== MAIN TABLE / WEEK STRIP =================== */}
        <section className="calPanel tvPanel pgCard" data-premium-card>
          <div className="tvPanelTop">
            <h3 className="tvPanelTitle">Economic Calendar</h3>
            <span className="tvHint">{prefs.range}</span>
          </div>

          {/* Week strip like the image */}
          <div className="calWeek">
            {weekDays.map((d) => {
              const key = dayKey(d.date);
              const isActive = key === selectedDay;
              const count = countEventsForDay(allEvents, d.date, prefs);
              return (
                <button
                  key={key}
                  type="button"
                  className={`calDay ${isActive ? "active" : ""}`}
                  onClick={() => setSelectedDay(key)}
                >
                  <div className="calDayTop">
                    <span className="calDayName">{d.label}</span>
                    <span className="calDayNum">{d.num}</span>
                  </div>
                  <div className="calDayMeta">
                    <span className="calDayCount">{count} events</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Events table for selected day */}
          <div className="calTable" role="table" aria-label="Calendar events">
            <div className="calTr calTh" role="row">
              <div role="columnheader">Time</div>
              <div role="columnheader">Currency</div>
              <div role="columnheader">Event</div>
              <div role="columnheader">Impact</div>
              <div role="columnheader">Actual</div>
              <div role="columnheader">Forecast</div>
              <div role="columnheader">Previous</div>
              <div role="columnheader" aria-label="Star"></div>
            </div>

            {filteredEvents.length === 0 ? (
              <div className="calEmpty">
                No events match your filters for this day.
              </div>
            ) : (
              filteredEvents.map((e) => (
                <div className="calTr" role="row" key={e.id}>
                  <div role="cell" className="calTime">
                    {fmtTime(e.timeISO)}
                  </div>
                  <div role="cell" className="calCcy">
                    <span className="calCcyPill">{e.currency}</span>
                  </div>
                  <div role="cell" className="calTitle">
                    <div className="calTitleTop">{e.title}</div>
                    <div className="calTitleSub">
                      {e.country} • {e.type}
                    </div>
                  </div>
                  <div role="cell">
                    <span className={`calImpact calImpact--${e.impact.toLowerCase()}`}>
                      {e.impact}
                    </span>
                  </div>
                  <div role="cell" className={cellTone(e.actual, e.forecast)}>
                    {e.actual ?? "—"}
                  </div>
                  <div role="cell">{e.forecast ?? "—"}</div>
                  <div role="cell">{e.previous ?? "—"}</div>
                  <div role="cell" className="calStarCell">
                    <button
                      type="button"
                      className={`calStar ${prefs.starred?.[e.id] ? "on" : ""}`}
                      onClick={() => toggleStar(e.id)}
                      aria-label="Star event"
                      title="Star event"
                    >
                      ★
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* =================== BOTTOM CARDS (like the image) =================== */}
        <section className="calBottom">
          <div className="tvCard calCard pgCard" data-premium-card>
            <div className="calCardHead">
              <h3 className="tvCardTitle">Market Alerts</h3>
              <span className="tvHint">48h</span>
            </div>
            {alerts.length === 0 ? (
              <p className="tvCardSub">No high-impact alerts soon.</p>
            ) : (
              <div className="calList">
                {alerts.map((a) => (
                  <div className="calListRow" key={a.id}>
                    <span className="calWarn" aria-hidden="true">⚠</span>
                    <div className="calListText">
                      <div className="calListTitle">{a.title}</div>
                      <div className="calListSub">
                        {fmtWhen(a.timeISO)} • {a.currency} • {a.impact}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="tvCard calCard pgCard" data-premium-card>
            <div className="calCardHead">
              <h3 className="tvCardTitle">Upcoming Earnings</h3>
              <span className="tvHint">This week</span>
            </div>

            <div className="calList">
              {earnings.map((x) => (
                <div className="calListRow" key={x.ticker}>
                  <span className="calDot" aria-hidden="true">●</span>
                  <div className="calListText">
                    <div className="calListTitle">
                      {x.company} <span className="calTicker">({x.ticker})</span>
                    </div>
                    <div className="calListSub">{x.date}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="tvCard calCard pgCard" data-premium-card>
            <div className="calCardHead">
              <h3 className="tvCardTitle">Holiday Schedule</h3>
              <span className="tvHint">Markets</span>
            </div>

            <div className="calList">
              {holidays.map((h) => (
                <div className="calListRow" key={h.name}>
                  <span className="calDot" aria-hidden="true">●</span>
                  <div className="calListText">
                    <div className="calListTitle">{h.name}</div>
                    <div className="calListSub">
                      {h.region} • {h.date}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

/* ---------------- prefs ---------------- */

function loadPrefs() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultPrefs();
    const p = JSON.parse(raw);
    return { ...defaultPrefs(), ...p };
  } catch {
    return defaultPrefs();
  }
}

function savePrefs(p) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(p));
  } catch {
    return undefined;
  }
}

function defaultPrefs() {
  return {
    range: "This Week",
    impact: "All",
    type: "All",
    currency: "All",
    kw: "",
    onlyStarred: false,
    starred: {},
    selectedDay: dayKey(new Date()),
    activeTab: "This Week",
  };
}

/* ---------------- data ---------------- */

function seedEvents() {
  // Use local time. Replace with real calendar feed later.
  const now = new Date();
  const base = startOfDay(now);

  // helper
  const mk = (offsetDay, hh, mm, currency, title, impact, type, country, actual, forecast, previous) => {
    const t = new Date(base);
    t.setDate(t.getDate() + offsetDay);
    t.setHours(hh, mm, 0, 0);
    return {
      id: `${currency}-${title}-${t.getTime()}`,
      timeISO: t.toISOString(),
      currency,
      title,
      impact,
      type,
      country,
      actual,
      forecast,
      previous,
    };
  };

  return [
    mk(0, 8, 30, "GBP", "Retail Sales (MoM)", "High", "Economic", "UK", "0.3%", "0.2%", "-0.1%"),
    mk(0, 10, 0, "USD", "Consumer Confidence", "High", "Economic", "US", "104.2", "103.5", "102.8"),
    mk(0, 11, 0, "USD", "Crude Oil Inventories", "Medium", "Economic", "US", "-1.2M", "-0.4M", "2.1M"),
    mk(0, 13, 0, "GBP", "BoE Speech", "Medium", "Speeches", "UK", "—", "—", "—"),
    mk(1, 9, 0, "EUR", "ECB Rate Decision", "High", "Economic", "EU", "4.00%", "4.00%", "4.00%"),
    mk(1, 12, 0, "CAD", "Unemployment Rate", "Medium", "Economic", "Canada", "5.8%", "5.7%", "5.6%"),
    mk(2, 7, 0, "JPY", "BoJ Press Conference", "High", "Speeches", "Japan", "—", "—", "—"),
    mk(2, 15, 0, "USD", "Fed Chair Speech", "High", "Speeches", "US", "—", "—", "—"),
    mk(3, 14, 30, "USD", "Non-Farm Payrolls", "High", "Economic", "US", "210K", "185K", "160K"),
    mk(3, 15, 0, "USD", "Unemployment Rate", "High", "Economic", "US", "3.8%", "3.9%", "3.9%"),
    mk(4, 9, 30, "CHF", "CPI (YoY)", "Medium", "Economic", "Switzerland", "1.2%", "1.1%", "1.0%"),
    mk(5, 0, 0, "USD", "US Market Holiday", "Low", "Holiday", "US", "—", "—", "—"),
  ];
}

function seedEarnings() {
  return [
    { company: "Apple Inc", ticker: "AAPL", date: "Thu" },
    { company: "Tesla Inc", ticker: "TSLA", date: "Fri" },
    { company: "NVIDIA", ticker: "NVDA", date: "Tue" },
  ];
}

function seedHolidays() {
  return [
    { name: "Labor Day", region: "Germany", date: "May 1" },
    { name: "Golden Week", region: "Japan", date: "May 3–5" },
    { name: "Bank Holiday", region: "UK", date: "Mon" },
  ];
}

/* ---------------- helpers ---------------- */

function buildWeek(d) {
  const date = new Date(d);
  const day = date.getDay(); // 0 Sun..6 Sat
  const mondayOffset = (day + 6) % 7; // convert so Mon=0
  const monday = addDays(startOfDay(date), -mondayOffset);

  const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return labels.map((label, i) => {
    const dd = addDays(monday, i);
    return { label, num: dd.getDate(), date: dd };
  });
}

function countEventsForDay(all, date, prefs) {
  const k = dayKey(date);
  return all
    .filter((e) => dayKey(new Date(e.timeISO)) === k)
    .filter((e) => (prefs.impact === "All" ? true : e.impact === prefs.impact))
    .filter((e) => (prefs.type === "All" ? true : e.type === prefs.type))
    .filter((e) => (prefs.currency === "All" ? true : e.currency === prefs.currency))
    .length;
}

function cellTone(actual, forecast) {
  // Simple “beat/miss” styling where numeric exists
  const a = toNumber(actual);
  const f = toNumber(forecast);
  if (!Number.isFinite(a) || !Number.isFinite(f)) return "";
  if (a > f) return "tvUp";
  if (a < f) return "tvDown";
  return "";
}

function toNumber(v) {
  if (v == null) return NaN;
  const s = String(v).replace(/[%KMB,]/g, "");
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

function fmtTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function fmtWhen(iso) {
  const d = new Date(iso);
  return `${d.toLocaleDateString([], { weekday: "short" })} ${fmtTime(iso)}`;
}

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

function dayKey(d) {
  const x = new Date(d);
  const y = x.getFullYear();
  const m = String(x.getMonth() + 1).padStart(2, "0");
  const dd = String(x.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

function fromDayKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}
