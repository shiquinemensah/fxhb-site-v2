import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import logo from "../../assets/logo.png"; // adjust path if needed
import "./Nav.css"

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);

  // Optional: shrink navbar/logo on scroll (premium feel)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`nav ${scrolled ? "scrolled" : ""}`}>
      <div className="nav-inner">
        {/* ================= LEFT ================= */}
        <div className="nav-left">
          <button
            className="burger"
            id="burger"
            type="button"
            aria-label="Open menu"
            aria-expanded="false"
            aria-controls="drawer"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {/* ✅ LOGO REPLACES TEXT */}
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

            <a className="cta" href="#">
              Get started
            </a>
          </div>
        </div>
      </div>

      {/* ================= DRAWER ================= */}
      <div
        className="drawer-overlay"
        id="drawerOverlay"
        aria-hidden="true"
      ></div>

      <aside className="drawer" id="drawer" aria-hidden="true">
        <nav className="drawer-links" aria-label="Primary">
          <a href="#">Products</a>
          <a href="#">Community</a>
          <a href="#">Markets</a>
          <a href="#">Brokers</a>
          <a href="#">More</a>
        </nav>
      </aside>
    </header>
  );
}