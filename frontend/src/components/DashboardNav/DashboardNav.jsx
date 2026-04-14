import { Link, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import logo from "../../assets/logo.png";
import "./DashboardNav.css";

import { useAuth } from "../../auth/AuthProvider";
import { isPremiumSession, resolveUserRole } from "../../utils/access";
import { fetchBinancePrice } from "../../utils/tradingApi";
import {
  getOwnerContent,
  getOwnerSignals,
  subscribeOwnerContent,
} from "../../utils/contentStore";
import {
  connectBinance,
  connectWalletProvider,
  connectProvider,
  disconnectBinance,
  disconnectProvider,
  getConnections,
  listSupportedProviders,
  setSelectedConnection,
  subscribeConnections,
  syncBinanceConnection,
} from "../../utils/integrationStore";

const SEARCHABLE_SYMBOLS = [
  { symbol: "BTCUSDT", label: "Bitcoin", aliases: ["btc", "bitcoin", "xbt"] },
  { symbol: "ETHUSDT", label: "Ethereum", aliases: ["eth", "ethereum"] },
  { symbol: "SOLUSDT", label: "Solana", aliases: ["sol", "solana"] },
  { symbol: "BNBUSDT", label: "BNB", aliases: ["bnb", "binance coin"] },
  { symbol: "XRPUSDT", label: "XRP", aliases: ["xrp", "ripple"] },
  { symbol: "ADAUSDT", label: "Cardano", aliases: ["ada", "cardano"] },
  { symbol: "DOGEUSDT", label: "Dogecoin", aliases: ["doge", "dogecoin"] },
  { symbol: "LTCUSDT", label: "Litecoin", aliases: ["ltc", "litecoin"] },
];

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function IconBell() {
  return (
    <svg className="dashSvgIcon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 4.75a4.25 4.25 0 0 0-4.25 4.25v1.9c0 .9-.3 1.77-.86 2.48l-1.12 1.43a1.25 1.25 0 0 0 .98 2.02h10.5a1.25 1.25 0 0 0 .98-2.02l-1.12-1.43a3.98 3.98 0 0 1-.86-2.48V9A4.25 4.25 0 0 0 12 4.75Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9.75 18.5a2.25 2.25 0 0 0 4.5 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconClose() {
  return (
    <svg className="dashSvgIcon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M6 6 18 18M18 6 6 18"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function IconChevronDown() {
  return (
    <svg className="dashSelectIcon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="m7 10 5 5 5-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconLogout() {
  return (
    <svg className="dashBtnIcon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M15 17l5-5-5-5M20 12H9M12 20H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconUser() {
  return (
    <svg className="dashSvgIcon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function DashboardNav() {
  const navigate = useNavigate();
  const { session, logout } = useAuth();
  const role = useMemo(() => resolveUserRole(session), [session]);
  const isOwner = role === "owner";
  const isPremium = useMemo(() => isPremiumSession(session), [session]);

  const userName = useMemo(
    () => session?.name || session?.email || "User",
    [session]
  );
  const avatarUrl = useMemo(() => session?.avatarUrl || "", [session]);

  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [connections, setConnections] = useState(() => getConnections());
  const [acct, setAcct] = useState(() => getConnections().selected);
  const [connectPromptOpen, setConnectPromptOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [connectBusy, setConnectBusy] = useState(false);
  const [connectError, setConnectError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchBusy, setSearchBusy] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [ownerSignals, setOwnerSignals] = useState(() => getOwnerSignals());
  const [ownerContent, setOwnerContent] = useState(() => getOwnerContent());
  const [binanceForm, setBinanceForm] = useState({
    apiKey: "",
    apiSecret: "",
    label: "My Binance",
  });
  const [walletAddress, setWalletAddress] = useState("");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setAlertsOpen(false);
      }
    };
    if (drawerOpen || alertsOpen) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [alertsOpen, drawerOpen]);

  useEffect(
    () =>
      subscribeOwnerContent(() => {
        setOwnerSignals(getOwnerSignals());
        setOwnerContent(getOwnerContent());
      }),
    []
  );

  useEffect(() => subscribeConnections(() => {
    const next = getConnections();
    setConnections(next);
    setAcct(next.selected);
  }), []);

  useEffect(() => {
    if (isOwner || !session?.userId) return undefined;

    syncBinanceConnection(session).catch(() => {});
    return undefined;
  }, [isOwner, session]);

  useEffect(() => {
    const query = normalize(searchTerm);

    if (!query) {
      setSearchResults([]);
      setSearchBusy(false);
      return undefined;
    }

    const timer = window.setTimeout(async () => {
      setSearchBusy(true);

      const signals = getOwnerSignals()
        .filter((item) => isOwner || item.published !== false)
        .filter((item) => !(!isOwner && !isPremium && item.access === "premium"))
        .filter((item) =>
          [
            item.symbol,
            item.market,
            item.ownerNote,
            item.reason,
            item.side,
            item.timeframe,
            item.strength,
          ].some((field) => normalize(field).includes(query))
        )
        .slice(0, 4)
        .map((item) => ({
          id: item.id,
          kind: "signal",
          title: `${item.symbol} signal`,
          meta: `${item.market} • ${item.side} • Entry ${item.entry}`,
          route: !isOwner && !isPremium && item.access === "premium" ? "/upgrade" : "/signals",
          locked: !isOwner && !isPremium && item.access === "premium",
        }));

      const content = getOwnerContent();
      const contentSections = [
        { key: "courses", label: "Course", route: "/dashboard/education" },
        { key: "blogs", label: "Blog", route: "/dashboard/news" },
        { key: "videos", label: "Video", route: "/dashboard/news" },
        { key: "news", label: "News", route: "/dashboard/news" },
      ];

      const contentResults = contentSections.flatMap((section) =>
        (content[section.key] || [])
          .filter((item) => isOwner || item.published)
          .filter((item) => !(!isOwner && !isPremium && item.access === "premium"))
          .filter((item) =>
            [item.title, item.summary, item.body, item.category].some((field) =>
              normalize(field).includes(query)
            )
          )
          .slice(0, 3)
          .map((item) => ({
            id: item.id,
            kind: section.label.toLowerCase(),
            title: item.title,
            meta: `${section.label} • ${item.category || "FXHB"}`,
            route: !isOwner && !isPremium && item.access === "premium" ? "/upgrade" : section.route,
            locked: !isOwner && !isPremium && item.access === "premium",
          }))
      );

      const matchingSymbols = SEARCHABLE_SYMBOLS.filter((item) =>
        [item.symbol, item.label, ...(item.aliases || [])].some((field) =>
          normalize(field).includes(query)
        )
      ).slice(0, 4);

      let livePriceResults = [];

      if (matchingSymbols.length) {
        const prices = await Promise.all(
          matchingSymbols.map(async (item) => {
            try {
              const price = await fetchBinancePrice(item.symbol);
              return {
                id: item.symbol,
                kind: "price",
                title: `${item.label} live price`,
                meta: `${price.symbol} • ${price.price}`,
                route: "/trading",
                locked: false,
              };
            } catch {
              return {
                id: item.symbol,
                kind: "price",
                title: `${item.label} live price`,
                meta: `${item.symbol} • unavailable`,
                route: "/trading",
                locked: false,
              };
            }
          })
        );
        livePriceResults = prices;
      }

      setSearchResults([...signals, ...contentResults, ...livePriceResults].slice(0, 10));
      setSearchBusy(false);
      setSearchOpen(true);
    }, 220);

    return () => window.clearTimeout(timer);
  }, [isOwner, isPremium, searchTerm]);

  const alertSignals = useMemo(
    () =>
      ownerSignals
        .filter((item) => isOwner || item.published !== false)
        .filter((item) => !(!isOwner && !isPremium && item.access === "premium"))
        .slice(0, 4)
        .map((item) => ({
          id: item.id,
          type: "signal",
          title: `${item.symbol} ${item.side} setup`,
          meta: `${item.market} • ${item.timeframe} • Entry ${item.entry}`,
          route: "/signals",
          locked: !isOwner && !isPremium && item.access === "premium",
        })),
    [isOwner, isPremium, ownerSignals]
  );

  const alertPriorityContent = useMemo(() => {
    const sections = [
      { key: "news", label: "FXHB news", route: "/dashboard/news" },
      { key: "newsletters", label: "Desk alert", route: "/dashboard/news" },
      { key: "videos", label: "FXHB video", route: "/dashboard/news" },
      { key: "blogs", label: "FXHB blog", route: "/dashboard/news" },
    ];

    return sections
      .flatMap((section) =>
        (ownerContent[section.key] || [])
          .filter((item) => item.published)
          .filter((item) => item.recommended || section.key === "newsletters")
          .map((item) => ({
            id: `${section.key}-${item.id}`,
            type: section.label,
            title: item.title,
            meta: item.summary || item.category || "FXHB owner desk",
            route:
              !isOwner && !isPremium && item.access === "premium"
                ? "/upgrade"
                : section.route,
            locked: !isOwner && !isPremium && item.access === "premium",
          }))
      )
      .slice(0, 6);
  }, [isOwner, isPremium, ownerContent]);

  const alertItems = useMemo(
    () => [...alertSignals, ...alertPriorityContent].slice(0, 8),
    [alertPriorityContent, alertSignals]
  );

  function notify(msg) {
    setToast(msg);
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(null), 2200);
  }

  function onSelectAccount(value) {
    setAcct(value);
    setSelectedConnection(value);
  }

  async function onToggleConnection() {
    const connected = connections.providers[acct]?.connected;
    const popupDrivenWallet = acct === "MetaMask";
    setConnectBusy(true);
    setConnectError("");

    try {
      if (acct === "Binance Spot") {
        if (connected) {
          await disconnectBinance(session);
          notify("Binance disconnected");
        } else {
          await connectBinance(session, binanceForm);
          notify("Binance connected successfully");
        }
      } else if (acct === "MetaMask" || acct === "Trust Wallet" || acct === "Coinbase") {
        if (connected) {
          disconnectProvider(acct);
          notify(`${acct} disconnected`);
        } else {
          if ((acct === "Trust Wallet" || acct === "Coinbase") && !walletAddress.trim()) {
            throw new Error(`Enter your ${acct} wallet address before connecting.`);
          }
          await connectWalletProvider(acct, {
            address: popupDrivenWallet ? "" : walletAddress.trim(),
          });
          notify(`${acct} connected successfully`);
        }
      } else if (connected) {
        disconnectProvider(acct);
        notify(`${acct} disconnected`);
      } else {
        connectProvider(acct);
        notify(`${acct} connected locally`);
      }
      setWalletAddress("");
      setConnectPromptOpen(false);
    } catch (error) {
      setConnectError(error?.message || "Could not update this connection.");
    } finally {
      setConnectBusy(false);
    }
  }

  function onLogout() {
    logout();
    setDrawerOpen(false);
    setAlertsOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    navigate("/login", { replace: true });
  }

  function onSearchSelect(result) {
    if (!result) return;
    setSearchOpen(false);
    setSearchTerm("");
    navigate(result.route);
    notify(result.locked ? "Upgrade to unlock this result" : `Opened ${result.title}`);
  }

  function onAlertSelect(item) {
    setAlertsOpen(false);
    navigate(item.route);
    notify(item.locked ? "Upgrade to unlock this owner alert" : `Opened ${item.title}`);
  }

  function onOpenAccount() {
    navigate(isOwner ? "/owner/dashboard" : "/dashboard");
    notify("Opened account overview");
  }

  function onOpenSettings() {
    navigate("/settings");
  }

  function onOpenHelp() {
    navigate("/settings");
    notify("Open support tools in Settings");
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

            <Link className="dashBrand" to={isOwner ? "/owner/dashboard" : "/dashboard"} aria-label="Dashboard">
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
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setSearchOpen(true);
                }}
                onFocus={() => {
                  if (searchTerm.trim()) setSearchOpen(true);
                }}
                onBlur={() => {
                  window.setTimeout(() => setSearchOpen(false), 140);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchResults[0]) {
                    e.preventDefault();
                    onSearchSelect(searchResults[0]);
                  }
                }}
                placeholder={isOwner ? "Search signals, blogs, courses (⌘K)" : "Search markets, tickers, news (⌘K)"}
                aria-label="Search"
              />
              <span className="dashKbd" aria-hidden="true">
                ⌘K
              </span>

              {searchOpen && (searchTerm.trim() || searchBusy) && (
                <div className="dashSearchResults">
                  {searchBusy ? (
                    <div className="dashSearchEmpty">Searching FXHB content and live prices...</div>
                  ) : searchResults.length ? (
                    searchResults.map((result) => (
                      <button
                        className="dashSearchResult"
                        key={`${result.kind}-${result.id}`}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          onSearchSelect(result);
                        }}
                      >
                        <div>
                          <strong>{result.title}</strong>
                          <span>{result.meta}</span>
                        </div>
                        <div className="dashSearchResultMeta">
                          <span>{result.kind}</span>
                          {result.locked ? <span>Locked</span> : null}
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="dashSearchEmpty">
                      No results yet. Try a signal name, course title, blog title, video name, or a coin like BTC or Ethereum.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT */}
          <div className="dashNav-right">
            {!isOwner && <div className="dashSelectWrap">
              <span className="dashSelectLabel">Connected</span>
              <div className="dashSelectShell">
                <select
                  className="dashSelect"
                  value={acct}
                  onChange={(e) => onSelectAccount(e.target.value)}
                  aria-label="Connected accounts"
                >
                  {listSupportedProviders().map((provider) => (
                    <option key={provider}>{provider}</option>
                  ))}
                </select>
                <IconChevronDown />
              </div>
            </div>}

            {!isOwner && (
              <button
                className="dashBtn"
                type="button"
                onClick={() => setConnectPromptOpen(true)}
              >
                {connections.providers[acct]?.connected ? "Disconnect" : "Connect"}
              </button>
            )}

            <button
              className={`dashIconBtn ${alertsOpen ? "is-active" : ""}`}
              type="button"
              aria-label="Alerts"
              aria-expanded={alertsOpen}
              aria-controls="dashAlertsPanel"
              onClick={() => setAlertsOpen((value) => !value)}
            >
              <IconBell />
              {alertItems.length ? <span className="dashDot" aria-hidden="true" /> : null}
            </button>

            <div className="dashUserMenu">
              <button className="dashUserTrigger" type="button" aria-label="Open account menu">
                <span className="dashAvatar" aria-hidden="true">
                  {avatarUrl ? <img src={avatarUrl} alt="" className="dashAvatarImg" /> : <IconUser />}
                </span>
              </button>

              <div className="dashUserDropdown" role="menu" aria-label="Account menu">
                <div className="dashUserDropdownHead">
                  <strong>{userName}</strong>
                  <span>{isOwner ? "FXHB account" : isPremium ? "Premium member" : "Basic member"}</span>
                </div>

                <button className="dashUserDropdownItem" type="button" onClick={onOpenAccount}>
                  Account
                </button>
                <button className="dashUserDropdownItem" type="button" onClick={onOpenSettings}>
                  Settings
                </button>
                <button className="dashUserDropdownItem" type="button" onClick={onOpenHelp}>
                  Help
                </button>
                <button className="dashUserDropdownItem dashUserDropdownItem--danger" type="button" onClick={onLogout}>
                  <IconLogout />
                  <span>Log out</span>
                </button>
              </div>
            </div>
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

      <button
        type="button"
        className={`dashDrawerOverlay ${alertsOpen ? "open" : ""}`}
        aria-label="Close alerts"
        aria-hidden={!alertsOpen}
        onClick={() => setAlertsOpen(false)}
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
            <IconClose />
          </button>
        </div>

        <nav className="dashDrawerLinks" aria-label="Dashboard navigation">
          <NavLink onClick={() => setDrawerOpen(false)} to={isOwner ? "/owner/dashboard" : "/dashboard"}>
            {isOwner ? "Admin Home" : "Overview"}
          </NavLink>
          {isOwner ? (
            <>
              <NavLink onClick={() => setDrawerOpen(false)} to="/owner/dashboard/signals">
                Signals CMS
              </NavLink>
              <NavLink onClick={() => setDrawerOpen(false)} to="/owner/dashboard/news">
                News & Videos
              </NavLink>
              <NavLink onClick={() => setDrawerOpen(false)} to="/owner/dashboard/content">
                Blogs & Media
              </NavLink>
              <NavLink onClick={() => setDrawerOpen(false)} to="/owner/dashboard/learning">
                Courses & Files
              </NavLink>
            </>
          ) : (
            <>
              <NavLink onClick={() => setDrawerOpen(false)} to="/dashboard/news">
                News
              </NavLink>
              <NavLink onClick={() => setDrawerOpen(false)} to="/dashboard/education">
                Education
              </NavLink>
              <NavLink onClick={() => setDrawerOpen(false)} to="/signals">
                Signals
              </NavLink>
              {isPremium && (
                <NavLink onClick={() => setDrawerOpen(false)} to="/wallet-services">
                  Wallet Services
                </NavLink>
              )}
              <NavLink onClick={() => setDrawerOpen(false)} to="/fxhb-wallet/deposit">
                FXHB Wallet
              </NavLink>
              <NavLink onClick={() => setDrawerOpen(false)} to="/calendar">
                Calendar
              </NavLink>
            </>
          )}
          <NavLink onClick={() => setDrawerOpen(false)} to="/settings">
            Settings
          </NavLink>
        </nav>

        <div className="dashDrawerFooter">
          <div className="dashDrawerUser">
            <span className="dashAvatar" aria-hidden="true">
              {avatarUrl ? <img src={avatarUrl} alt="" className="dashAvatarImg" /> : String(userName).trim().slice(0, 1).toUpperCase()}
            </span>
            <div>
              <div className="dashDrawerName">{userName}</div>
              <div className="dashDrawerMeta">{isOwner ? "Owner account" : isPremium ? "Premium member" : "Basic member"}</div>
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

      <aside
        className={`dashAlerts ${alertsOpen ? "open" : ""}`}
        id="dashAlertsPanel"
        aria-hidden={!alertsOpen}
      >
        <div className="dashDrawerTop">
          <div>
            <div className="dashDrawerTitle">Alerts</div>
            <div className="dashAlertsSub">Upcoming signals and owner-priority updates</div>
          </div>
          <button
            className="dashIconBtn"
            type="button"
            aria-label="Close alerts"
            onClick={() => setAlertsOpen(false)}
          >
            <IconClose />
          </button>
        </div>

        <div className="dashAlertsBody">
          <section className="dashAlertsSection">
            <div className="dashAlertsHeading">Upcoming Signals</div>
            <div className="dashAlertsList">
              {alertSignals.length ? (
                alertSignals.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`dashAlertCard ${item.locked ? "is-locked" : ""}`}
                    onClick={() => onAlertSelect(item)}
                  >
                    <div className="dashAlertCardTop">
                      <strong>{item.title}</strong>
                      <span>{item.type}</span>
                    </div>
                    <p>{item.meta}</p>
                    <small>{item.locked ? "Premium unlock required" : "Open signal desk"}</small>
                  </button>
                ))
              ) : (
                <div className="dashAlertsEmpty">
                  No upcoming signal alerts are live yet.
                </div>
              )}
            </div>
          </section>

          <section className="dashAlertsSection">
            <div className="dashAlertsHeading">Owner Priority News</div>
            <div className="dashAlertsList">
              {alertPriorityContent.length ? (
                alertPriorityContent.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`dashAlertCard ${item.locked ? "is-locked" : ""}`}
                    onClick={() => onAlertSelect(item)}
                  >
                    <div className="dashAlertCardTop">
                      <strong>{item.title}</strong>
                      <span>{item.type}</span>
                    </div>
                    <p>{item.meta}</p>
                    <small>{item.locked ? "Upgrade to view this alert" : "Open FXHB news"}</small>
                  </button>
                ))
              ) : (
                <div className="dashAlertsEmpty">
                  FXHB has not marked any urgent updates yet.
                </div>
              )}
            </div>
          </section>
        </div>
      </aside>

      {connectPromptOpen && !isOwner && (
        <div className="dashModalOverlay" role="dialog" aria-modal="true" aria-label="Connection prompt">
          <div className="dashModal">
            <div className="dashDrawerTop">
              <div className="dashDrawerTitle">{connections.providers[acct]?.connected ? "Disconnect provider" : "Connect provider"}</div>
              <button className="dashIconBtn" type="button" onClick={() => setConnectPromptOpen(false)}>
                <IconClose />
              </button>
            </div>
            <div className="dashModalBody">
              <p>
                {connections.providers[acct]?.connected
                  ? `Disconnect ${acct} from FXHB?`
                  : `Connect ${acct} to FXHB now?`}
              </p>
              {!connections.providers[acct]?.connected && acct === "Binance Spot" ? (
                <div className="dashConnectForm">
                  <label className="dashField">
                    <span>Connection label</span>
                    <input
                      className="dashFieldInput"
                      value={binanceForm.label}
                      onChange={(e) => setBinanceForm((current) => ({ ...current, label: e.target.value }))}
                      placeholder="My Binance"
                    />
                  </label>
                  <label className="dashField">
                    <span>Binance API key</span>
                    <input
                      className="dashFieldInput"
                      value={binanceForm.apiKey}
                      onChange={(e) => setBinanceForm((current) => ({ ...current, apiKey: e.target.value }))}
                      placeholder="Paste your API key"
                    />
                  </label>
                  <label className="dashField">
                    <span>Binance API secret</span>
                    <input
                      className="dashFieldInput"
                      type="password"
                      value={binanceForm.apiSecret}
                      onChange={(e) => setBinanceForm((current) => ({ ...current, apiSecret: e.target.value }))}
                      placeholder="Paste your API secret"
                    />
                  </label>
                  <div className="dashFieldHint">
                    Use a Binance key with `USER_DATA` access so FXHB can read balances.
                  </div>
                </div>
              ) : null}
              {!connections.providers[acct]?.connected && (acct === "MetaMask" || acct === "Trust Wallet" || acct === "Coinbase") ? (
                <div className="dashConnectForm">
                  <label className="dashField">
                    <span>
                      {acct === "MetaMask" ? "MetaMask connection" : `${acct} wallet address`}
                    </span>
                    <input
                      className="dashFieldInput"
                      value={walletAddress}
                      onChange={(e) => setWalletAddress(e.target.value)}
                      placeholder={
                        acct === "MetaMask"
                          ? "Connect with the MetaMask extension or paste a public wallet address"
                          : acct === "Coinbase"
                            ? "Paste your wallet address"
                            : "Optional: paste address or connect with injected wallet"
                      }
                    />
                  </label>
                  <div className="dashFieldHint">
                    {acct === "MetaMask"
                      ? "Confirm connection to trigger the MetaMask extension popup, or paste a public address manually. FXHB only stores the public wallet address and never asks for a seed phrase or private key."
                      : "FXHB only stores the public wallet address for connection checks. Never enter a recovery phrase or private key."}
                  </div>
                </div>
              ) : null}
              {!connections.providers[acct]?.connected && acct !== "Binance Spot" && acct !== "MetaMask" && acct !== "Trust Wallet" && acct !== "Coinbase" ? (
                <div className="dashFieldHint">
                  {acct} is still a local demo connection for now.
                </div>
              ) : null}
              {connectError ? <div className="dashFieldError">{connectError}</div> : null}
              <div className="dashModalActions">
                <button className="dashBtn" type="button" onClick={() => setConnectPromptOpen(false)}>
                  Cancel
                </button>
                <button className="dashBtn dashBtn--full" type="button" onClick={onToggleConnection} disabled={connectBusy}>
                  {connectBusy
                    ? "Working..."
                    : connections.providers[acct]?.connected
                      ? "Disconnect"
                      : "Confirm connection"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="dashToast">{toast}</div>}
    </>
  );
}
