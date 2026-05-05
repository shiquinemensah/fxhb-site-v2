import "./Footer.css";
import logo from "../../assets/logo.png"; // 👈 same logo as navbar

const footerLinks = [
  // (unchanged — your links stay exactly the same)
  {
    title: "More than a product",
    links: [
      { label: "Supercharts", href: "#" },
      { label: "Screeners", href: "#" },
      { label: "Heatmaps", href: "#" },
      { label: "Calendars", href: "#" },
      { label: "Pine", href: "#" },
    ],
  },
  {
    title: "Tools & subscriptions",
    links: [
      { label: "Features", href: "#" },
      { label: "Pricing", href: "#" },
      { label: "Market data", href: "#" },
      { label: "Gift plans", href: "#" },
    ],
  },
  {
    title: "Trading",
    links: [
      { label: "Overview", href: "#" },
      { label: "Brokers", href: "#" },
      { label: "Markets", href: "#" },
      { label: "Products", href: "#" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Social network", href: "#" },
      { label: "Refer a friend", href: "#" },
      { label: "House Rules", href: "#" },
      { label: "Moderators", href: "#" },
      { label: "Community", href: "#" },
    ],
  },
  {
    title: "Ideas",
    links: [
      { label: "Trading", href: "#" },
      { label: "Education", href: "#" },
      { label: "Editors' picks", href: "#" },
    ],
  },
  {
    title: "Business solutions",
    links: [
      { label: "Widgets", href: "#" },
      { label: "Charting libraries", href: "#" },
      { label: "Lightweight Charts™", href: "#" },
      { label: "Advanced Charts", href: "#" },
      { label: "Trading Platform", href: "#" },
    ],
  },
  {
    title: "Growth opportunities",
    links: [
      { label: "Advertising", href: "#" },
      { label: "Brokerage integration", href: "#" },
      { label: "Partner program", href: "#" },
      { label: "Education program", href: "#" },
      { label: "More", href: "#" },
    ],
  },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="fxhb-footer">
      <div className="fxhb-footer-inner">
        <div className="fxhb-footer-top">
          {/* ================= BRAND BLOCK ================= */}
          <div className="fxhb-footer-brand">
            {/* ✅ LOGO REPLACES FX TEXT */}
            <div className="fxhb-footer-logoRow">
              <img
                src={logo}
                alt="FXHB logo"
                className="fxhb-footer-logo"
                draggable="false"
              />

              <div className="fxhb-footer-brandText">
                <div className="fxhb-footer-brandTag">
                  Look first / Then leap.
                </div>
              </div>
            </div>

            <p className="fxhb-footer-note">
              Market data, signals, and educational content are for informational
              purposes only and not investment advice.
            </p>
          </div>

          {/* ================= COLUMNS ================= */}
          <div className="fxhb-footer-cols">
            {footerLinks.map((col) => (
              <div className="fxhb-footer-col" key={col.title}>
                <div className="fxhb-footer-colTitle">{col.title}</div>
                <ul className="fxhb-footer-list">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <a className="fxhb-footer-link" href={l.href}>
                        {l.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* ================= BOTTOM ================= */}
        <div className="fxhb-footer-bottom">
          <div className="fxhb-footer-legal">
            <span>© {year} FXHB.</span>
            <span className="fxhb-footer-dot">•</span>
            <a href="#">Terms</a>
            <span className="fxhb-footer-dot">•</span>
            <a href="#">Privacy</a>
            <span className="fxhb-footer-dot">•</span>
            <a href="#">Cookies</a>
          </div>

          <div className="fxhb-footer-credit">
            Site created by <span>SXODSTUDIOS</span>
          </div>
        </div>
      </div>

      <div className="fxhb-footer-glow" />
    </footer>
  );
}