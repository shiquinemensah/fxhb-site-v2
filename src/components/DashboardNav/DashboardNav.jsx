import { Link, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import logo from "../../assets/logo.png";
import "./DashboardNav.css";

import { useAuth } from "../../auth/AuthProvider";

export default function DashboardNav() {
  const navigate = useNavigate();
  const { session, logout } = useAuth();

  const userName = useMemo(
    () => session?.name || session?.email || "User",
    [session]
  );

  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [acct, setAcct] = useState("MT4 | FXCM | Binance");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    if (drawerOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  function onLogout() {
    logout();
    setDrawerOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    navigate("/login", { replace: true });
  }

  return (
    <>
      <header className={`dashNav ${scrolled ? "scrolled" : ""}`}>
        <div className="dashNav-inner">
          {/* LEFT */}
          <div className="dashNav-left">
            <button
              className="dashBurger"
              type="button"
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              aria-controls="dashDrawer"
              onClick={() => setDrawerOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>

            <Link className="dashBrand" to="/dashboard" aria-label="Dashboard">
              <img
                src={logo}
                alt="FXHB"
                className="dashBrand-logo"
                draggable="false"
              />
              <span className="dashBrand-text">FXHB</span>
            </Link>
          </div>

          {/* CENTER */}
          <div className="dashNav-center">
            <div className="dashSearch" role="search">
              <svg className="dashIcon" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M10.5 18a7.5 7.5 0 1 1 5.3-12.8A7.5 7.5 0 0 1 10.5 18Zm9.3 2.0-4.1-4.1"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
              <input
                className="dashSearchInput"
                placeholder="Search markets, tickers, news (⌘K)"
                aria-label="Search"
              />
              <span className="dashKbd" aria-hidden="true">
                ⌘K
              </span>
            </div>
          </div>

          {/* RIGHT */}
          <div className="dashNav-right">
            <div className="dashSelectWrap">
              <span className="dashSelectLabel">Connected</span>
              <select
                className="dashSelect"
                value={acct}
                onChange={(e) => setAcct(e.target.value)}
                aria-label="Connected accounts"
              >
                <option>MT4 | FXCM | Binance</option>
                <option>MT5 | IC Markets</option>
                <option>Binance Spot</option>
                <option>Coinbase</option>
              </select>
            </div>

            <button className="dashIconBtn" type="button" aria-label="Alerts">
              <span className="dashBell" aria-hidden="true">
                🔔
              </span>
              <span className="dashDot" aria-hidden="true" />
            </button>

            <div className="dashUserChip" title={userName}>
              <span className="dashAvatar" aria-hidden="true">
                {String(userName).trim().slice(0, 1).toUpperCase()}
              </span>
              <span className="dashUserText">Hi, {userName}</span>
            </div>

            <button className="dashBtn" type="button" onClick={onLogout}>
              Log out
            </button>
          </div>
        </div>
      </header>

      {/* OVERLAY */}
      <button
        type="button"
        className={`dashDrawerOverlay ${drawerOpen ? "open" : ""}`}
        aria-label="Close menu"
        aria-hidden={!drawerOpen}
        onClick={() => setDrawerOpen(false)}
      />

      {/* DRAWER */}
      <aside
        className={`dashDrawer ${drawerOpen ? "open" : ""}`}
        id="dashDrawer"
        aria-hidden={!drawerOpen}
      >
        <div className="dashDrawerTop">
          <div className="dashDrawerTitle">Workspace</div>
          <button
            className="dashIconBtn"
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
          >
            ✕
          </button>
        </div>

        <nav className="dashDrawerLinks" aria-label="Dashboard navigation">
          <NavLink onClick={() => setDrawerOpen(false)} to="/dashboard">
            Overview
          </NavLink>
          <NavLink onClick={() => setDrawerOpen(false)} to="/trading">
            Trading
          </NavLink>
          <NavLink onClick={() => setDrawerOpen(false)} to="/portfolio">
            Portfolio
          </NavLink>
          <NavLink onClick={() => setDrawerOpen(false)} to="/signals">
            Signals
          </NavLink>
          <NavLink onClick={() => setDrawerOpen(false)} to="/calendar">
            Calendar
          </NavLink>
          <NavLink onClick={() => setDrawerOpen(false)} to="/settings">
            Settings
          </NavLink>
        </nav>

        <div className="dashDrawerFooter">
          <div className="dashDrawerUser">
            <span className="dashAvatar" aria-hidden="true">
              {String(userName).trim().slice(0, 1).toUpperCase()}
            </span>
            <div>
              <div className="dashDrawerName">{userName}</div>
              <div className="dashDrawerMeta">Signed in</div>
            </div>
          </div>

          <button
            className="dashBtn dashBtn--full"
            type="button"
            onClick={onLogout}
          >
            Log out
          </button>
        </div>
      </aside>
    </>
  );
}