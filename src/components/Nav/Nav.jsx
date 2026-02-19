import { Link, NavLink } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import logo from "../../assets/logo.png";
import "./Nav.css";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const burgerRef = useRef(null);
  const drawerRef = useRef(null);

  // shrink navbar/logo on scroll (premium feel)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // close on ESC, lock body scroll when open
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };

    if (drawerOpen) {
      document.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
      // focus first actionable in drawer
      setTimeout(() => {
        const first = drawerRef.current?.querySelector("a,button,[tabindex='0']");
        first?.focus?.();
      }, 0);
    } else {
      document.body.style.overflow = "";
      // return focus to burger
      setTimeout(() => burgerRef.current?.focus?.(), 0);
    }

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  function openDrawer() {
    setDrawerOpen(true);
  }

  function closeDrawer() {
    setDrawerOpen(false);
  }

  function toggleDrawer() {
    setDrawerOpen((v) => !v);
  }

  return (
    <header className={`nav ${scrolled ? "scrolled" : ""}`}>
      <div className="nav-inner">
        {/* ================= LEFT ================= */}
        <div className="nav-left">
          <button
            ref={burgerRef}
            className="burger"
            id="burger"
            type="button"
            aria-label={drawerOpen ? "Close menu" : "Open menu"}
            aria-expanded={drawerOpen}
            aria-controls="drawer"
            onClick={toggleDrawer}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {/* ✅ LOGO */}
          <Link className="brand" to="/" aria-label="Home">
            <img
              src={logo}
              alt="FXHB logo"
              className="brand-logo"
              draggable="false"
            />
          </Link>
        </div>

        {/* ================= TICKER ================= */}
        <div className="ticker-wrap">
          <div className="ticker" id="tickerTrack"></div>
        </div>

        {/* ================= RIGHT ================= */}
        <div className="nav-right">
          <div className="search">
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M10.5 18a7.5 7.5 0 1 1 5.3-12.8A7.5 7.5 0 0 1 10.5 18Zm9.3 2.0-4.1-4.1"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <input type="text" placeholder="Search (⌘K)" id="searchInput" />
          </div>

          <div className="nav-actions">
            <button className="pill ghost" type="button">
              EN
            </button>

            <Link className="pill ghost" to="/login" aria-label="Account">
              <i className="fa-solid fa-user"></i>
            </Link>

            <Link className="cta" to="/register">
              Get started
            </Link>
          </div>
        </div>
      </div>

      {/* ================= DRAWER ================= */}
      <button
        className={`drawer-overlay ${drawerOpen ? "open" : ""}`}
        type="button"
        aria-hidden={!drawerOpen}
        onClick={closeDrawer}
        tabIndex={drawerOpen ? 0 : -1}
      />

      <aside
        ref={drawerRef}
        className={`drawer ${drawerOpen ? "open" : ""}`}
        id="drawer"
        aria-hidden={!drawerOpen}
      >
        <div className="drawer-top">
          <div className="drawer-title">Menu</div>

          {/* ✅ X close button */}
          <button
            className="drawer-close"
            type="button"
            onClick={closeDrawer}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        <nav className="drawer-links" aria-label="Primary" onClick={closeDrawer}>
          <NavLink to="/education">Education</NavLink>
          <NavLink to="/community">Community</NavLink>
          <NavLink to="/news">News</NavLink>
          <a href="/markets">Markets</a>
          <a href="/brokers">Brokers</a>
          <a href="/more">More</a>
        </nav>

        <div className="drawer-foot">
          <Link className="drawer-cta" to="/login" onClick={closeDrawer}>
            Sign in
          </Link>
          <Link className="drawer-cta solid" to="/register" onClick={closeDrawer}>
            Create account
          </Link>
        </div>
      </aside>
    </header>
  );
}