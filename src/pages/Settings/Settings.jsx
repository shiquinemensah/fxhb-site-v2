import { useEffect, useMemo, useState } from "react";
import "./Settings.css";

import DashboardNav from "../../components/DashboardNav/DashboardNav";
import { useAuth } from "../../auth/AuthProvider";

const STORE_KEY = "sxhb_settings_v1";

export default function Settings() {
  const { session, logout } = useAuth();

  const displayName = useMemo(() => session?.name || "User", [session]);
  const email = useMemo(() => session?.email || "user@example.com", [session]);

  const [s, setS] = useState(() => loadSettings());
  const [toast, setToast] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);

  // account form (demo UI)
  const [name, setName] = useState(s.profile.name || displayName);
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  useEffect(() => {
    saveSettings(s);
  }, [s]);

  function notify(msg, kind = "ok") {
    setToast({ msg, kind });
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(null), 2200);
  }

  function saveProfile() {
    setS((p) => ({ ...p, profile: { ...p.profile, name } }));
    notify("Profile saved", "ok");
  }

  function changePassword() {
    if (!newPass || newPass.length < 8) return notify("Password must be 8+ characters", "bad");
    if (newPass !== confirmPass) return notify("Passwords do not match", "bad");

    // UI-only: you will wire this to backend later
    setNewPass("");
    setConfirmPass("");
    notify("Password updated (demo)", "ok");
  }

  function exportData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings: s,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "sxhb-account-export.json";
    a.click();
    URL.revokeObjectURL(url);

    notify("Exported data", "ok");
  }

  function clearLocalCache() {
    try {
      localStorage.removeItem(STORE_KEY);
      notify("Local settings cleared", "ok");
      setS(defaultSettings());
    } catch {
      notify("Could not clear local settings", "bad");
    }
  }

  function signOutAllSessions() {
    // UI-only: wire to backend later
    notify("Signed out of all sessions (demo)", "ok");
  }

  function deleteAccount() {
    // UI-only: wire to backend later
    notify("Account deletion requested (demo)", "bad");
  }

  return (
    <div className="tvDash">

      <main className="tvMain tvMain--settings">
        {/* Header */}
        <section className="stHeader">
          <div className="stTitleWrap">
            <h2 className="stTitle">Settings</h2>
            <p className="stSub">
              Control your account, security, trading preferences, and notifications.
            </p>
          </div>

          <div className="stHeaderActions">
            <button className="stHelpBtn" type="button" onClick={() => setHelpOpen(true)}>
              Help
            </button>
            <button
              className="stGhostBtn"
              type="button"
              onClick={() => {
                logout();
                notify("Logged out", "ok");
              }}
            >
              Log out
            </button>
          </div>
        </section>

        {/* Left: Section nav (TradingView-like) */}
        <aside className="stNav" aria-label="Settings sections">
          <div className="tvCard stNavCard">
            <div className="stNavTitle">Sections</div>
            <a className="stNavLink" href="#account">Account</a>
            <a className="stNavLink" href="#security">Security</a>
            <a className="stNavLink" href="#trading">Trading</a>
            <a className="stNavLink" href="#notifications">Notifications</a>
            <a className="stNavLink" href="#appearance">Appearance</a>
            <a className="stNavLink" href="#privacy">Data & Privacy</a>
            <a className="stNavLink" href="#integrations">Integrations</a>
          </div>

          <div className="tvCard stProfileCard">
            <div className="stProfileTop">
              <div className="stAvatar" aria-hidden="true">◎</div>
              <div className="stProfileMeta">
                <div className="stProfileName">{name || displayName}</div>
                <div className="stProfileEmail">{email}</div>
              </div>
            </div>

            <div className="stProfileBadges">
              <span className="stBadge">Plan: Free</span>
              <span className="stBadge">Region: UK</span>
              <span className="stBadge">Theme: Dark</span>
            </div>
          </div>
        </aside>

        {/* Right: Settings panels */}
        <section className="stContent" aria-label="Settings content">
          {/* ACCOUNT */}
          <div className="tvPanel stPanel" id="account">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Account</h3>
              <span className="tvHint">Profile</span>
            </div>

            <div className="stGrid2">
              <div className="stField">
                <label className="stLabel">Display name</label>
                <input
                  className="stInput"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>

              <div className="stField">
                <label className="stLabel">Email</label>
                <input className="stInput" value={email} disabled />
              </div>
            </div>

            <div className="stRow">
              <button className="stPrimary" type="button" onClick={saveProfile}>
                Save profile
              </button>
              <span className="stMuted">
                Logged in as <b>{displayName}</b>
              </span>
            </div>

            <div className="stDivider" />

            <div className="stSectionTitle">Password</div>
            <div className="stGrid2">
              <div className="stField">
                <label className="stLabel">New password</label>
                <input
                  className="stInput"
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="8+ characters"
                />
              </div>
              <div className="stField">
                <label className="stLabel">Confirm</label>
                <input
                  className="stInput"
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  placeholder="Repeat password"
                />
              </div>
            </div>
            <div className="stRow">
              <button className="stGhostBtn" type="button" onClick={changePassword}>
                Update password
              </button>
              <span className="stMuted">This is UI-only until you wire your backend.</span>
            </div>
          </div>

          {/* SECURITY */}
          <div className="tvPanel stPanel" id="security">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Security</h3>
              <span className="tvHint">Protection</span>
            </div>

            <div className="stGrid3">
              <ToggleCard
                title="Two-factor authentication (2FA)"
                desc="Adds an extra layer of security."
                checked={s.security.twoFA}
                onChange={(v) => setS((p) => ({ ...p, security: { ...p.security, twoFA: v } }))}
              />
              <ToggleCard
                title="Login alerts"
                desc="Notify when a new device signs in."
                checked={s.security.loginAlerts}
                onChange={(v) => setS((p) => ({ ...p, security: { ...p.security, loginAlerts: v } }))}
              />
              <ToggleCard
                title="Confirm sensitive actions"
                desc="Ask before withdrawals / account changes."
                checked={s.security.confirmSensitive}
                onChange={(v) => setS((p) => ({ ...p, security: { ...p.security, confirmSensitive: v } }))}
              />
            </div>

            <div className="stDivider" />

            <div className="stSectionTitle">Active sessions</div>
            <div className="stList">
              <SessionRow device="Chrome on macOS" location="London, UK" status="Current session" />
              <SessionRow device="iPhone App" location="London, UK" status="Active" />
              <SessionRow device="Chrome on Windows" location="Leeds, UK" status="Active" />
            </div>

            <div className="stRow">
              <button className="stGhostBtn" type="button" onClick={signOutAllSessions}>
                Sign out of all sessions
              </button>
              <span className="stMuted">Recommended if you used a shared device.</span>
            </div>
          </div>

          {/* TRADING */}
          <div className="tvPanel stPanel" id="trading">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Trading</h3>
              <span className="tvHint">Defaults</span>
            </div>

            <div className="stGrid3">
              <div className="stField">
                <label className="stLabel">Default order type</label>
                <select
                  className="stSelect"
                  value={s.trading.defaultOrderType}
                  onChange={(e) =>
                    setS((p) => ({ ...p, trading: { ...p.trading, defaultOrderType: e.target.value } }))
                  }
                >
                  <option value="Market">Market</option>
                  <option value="Limit">Limit</option>
                  <option value="Stop">Stop</option>
                </select>
              </div>

              <div className="stField">
                <label className="stLabel">Default risk %</label>
                <input
                  className="stInput"
                  type="number"
                  min="0"
                  step="0.25"
                  value={s.trading.defaultRiskPct}
                  onChange={(e) =>
                    setS((p) => ({ ...p, trading: { ...p.trading, defaultRiskPct: Number(e.target.value) } }))
                  }
                />
              </div>

              <div className="stField">
                <label className="stLabel">Leverage cap</label>
                <select
                  className="stSelect"
                  value={s.trading.leverageCap}
                  onChange={(e) =>
                    setS((p) => ({ ...p, trading: { ...p.trading, leverageCap: e.target.value } }))
                  }
                >
                  <option value="1x">1x</option>
                  <option value="2x">2x</option>
                  <option value="5x">5x</option>
                  <option value="10x">10x</option>
                  <option value="20x">20x</option>
                </select>
              </div>
            </div>

            <div className="stGrid3">
              <ToggleRow
                title="Confirm order placement"
                desc="Show confirmation before placing."
                checked={s.trading.confirmOrders}
                onChange={(v) => setS((p) => ({ ...p, trading: { ...p.trading, confirmOrders: v } }))}
              />
              <ToggleRow
                title="Auto add stop-loss"
                desc="Apply your default SL distance."
                checked={s.trading.autoSL}
                onChange={(v) => setS((p) => ({ ...p, trading: { ...p.trading, autoSL: v } }))}
              />
              <ToggleRow
                title="Auto add take-profit"
                desc="Apply your default TP rules."
                checked={s.trading.autoTP}
                onChange={(v) => setS((p) => ({ ...p, trading: { ...p.trading, autoTP: v } }))}
              />
            </div>

            <div className="stDivider" />

            <div className="stGrid2">
              <div className="stField">
                <label className="stLabel">Default SL (distance)</label>
                <input
                  className="stInput"
                  type="number"
                  min="0"
                  step="0.1"
                  value={s.trading.defaultSL}
                  onChange={(e) =>
                    setS((p) => ({ ...p, trading: { ...p.trading, defaultSL: Number(e.target.value) } }))
                  }
                />
                <div className="stHelp">Interpreted as “price distance” (demo). Wire pip logic later.</div>
              </div>

              <div className="stField">
                <label className="stLabel">Default TP (R multiple)</label>
                <input
                  className="stInput"
                  type="number"
                  min="0"
                  step="0.25"
                  value={s.trading.defaultTPR}
                  onChange={(e) =>
                    setS((p) => ({ ...p, trading: { ...p.trading, defaultTPR: Number(e.target.value) } }))
                  }
                />
                <div className="stHelp">Example: 2.0 means TP at 2R.</div>
              </div>
            </div>
          </div>

          {/* NOTIFICATIONS */}
          <div className="tvPanel stPanel" id="notifications">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Notifications</h3>
              <span className="tvHint">Alerts</span>
            </div>

            <div className="stGrid3">
              <ToggleCard
                title="In-app"
                desc="Popups inside SXHB."
                checked={s.notify.inApp}
                onChange={(v) => setS((p) => ({ ...p, notify: { ...p.notify, inApp: v } }))}
              />
              <ToggleCard
                title="Email"
                desc="Important account updates."
                checked={s.notify.email}
                onChange={(v) => setS((p) => ({ ...p, notify: { ...p.notify, email: v } }))}
              />
              <ToggleCard
                title="Push"
                desc="Mobile push notifications."
                checked={s.notify.push}
                onChange={(v) => setS((p) => ({ ...p, notify: { ...p.notify, push: v } }))}
              />
            </div>

            <div className="stDivider" />

            <div className="stSectionTitle">What to notify</div>
            <div className="stGrid3">
              <ToggleRow
                title="Signals"
                desc="New trade signals."
                checked={s.notifyKinds.signals}
                onChange={(v) => setS((p) => ({ ...p, notifyKinds: { ...p.notifyKinds, signals: v } }))}
              />
              <ToggleRow
                title="Price alerts"
                desc="When a level is hit."
                checked={s.notifyKinds.prices}
                onChange={(v) => setS((p) => ({ ...p, notifyKinds: { ...p.notifyKinds, prices: v } }))}
              />
              <ToggleRow
                title="Economic calendar"
                desc="High impact events."
                checked={s.notifyKinds.calendar}
                onChange={(v) => setS((p) => ({ ...p, notifyKinds: { ...p.notifyKinds, calendar: v } }))}
              />
            </div>
          </div>

          {/* APPEARANCE */}
          <div className="tvPanel stPanel" id="appearance">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Appearance</h3>
              <span className="tvHint">UI</span>
            </div>

            <div className="stGrid3">
              <div className="stField">
                <label className="stLabel">Theme</label>
                <select
                  className="stSelect"
                  value={s.appearance.theme}
                  onChange={(e) =>
                    setS((p) => ({ ...p, appearance: { ...p.appearance, theme: e.target.value } }))
                  }
                >
                  <option value="Dark">Dark</option>
                  <option value="Light" disabled>Light (soon)</option>
                </select>
              </div>

              <ToggleRow
                title="Compact mode"
                desc="Tighter spacing everywhere."
                checked={s.appearance.compact}
                onChange={(v) => setS((p) => ({ ...p, appearance: { ...p.appearance, compact: v } }))}
              />

              <ToggleRow
                title="Reduce motion"
                desc="Less animations."
                checked={s.appearance.reduceMotion}
                onChange={(v) => setS((p) => ({ ...p, appearance: { ...p.appearance, reduceMotion: v } }))}
              />
            </div>

            <div className="stRow">
              <button
                className="stGhostBtn"
                type="button"
                onClick={() => notify("Appearance saved (local)", "ok")}
              >
                Save appearance
              </button>
              <span className="stMuted">You can wire this to actual theme variables later.</span>
            </div>
          </div>

          {/* PRIVACY */}
          <div className="tvPanel stPanel" id="privacy">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Data & Privacy</h3>
              <span className="tvHint">Control</span>
            </div>

            <div className="stGrid3">
              <button className="stGhostBtn" type="button" onClick={exportData}>
                Export my data
              </button>
              <button className="stGhostBtn" type="button" onClick={clearLocalCache}>
                Clear local settings
              </button>
              <button className="stDangerBtn" type="button" onClick={deleteAccount}>
                Delete account
              </button>
            </div>

            <div className="stHelp">
              Export includes your settings (demo). For real export, pull from backend + trades.
            </div>
          </div>

          {/* INTEGRATIONS */}
          <div className="tvPanel stPanel" id="integrations">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Integrations</h3>
              <span className="tvHint">Brokers</span>
            </div>

            <div className="stGrid3">
              <IntegrationCard
                name="MetaTrader"
                desc="Connect MT4/MT5 accounts."
                connected={s.integrations.mt}
                onToggle={(v) => setS((p) => ({ ...p, integrations: { ...p.integrations, mt: v } }))}
              />
              <IntegrationCard
                name="Binance"
                desc="API key integration (spot/futures)."
                connected={s.integrations.binance}
                onToggle={(v) => setS((p) => ({ ...p, integrations: { ...p.integrations, binance: v } }))}
              />
              <IntegrationCard
                name="FXCM"
                desc="Connect your FXCM trading account."
                connected={s.integrations.fxcm}
                onToggle={(v) => setS((p) => ({ ...p, integrations: { ...p.integrations, fxcm: v } }))}
              />
            </div>

            <div className="stHelp">
              These toggles are UI-only. Next step is OAuth/API key flow + server-side token storage.
            </div>
          </div>

          {/* DANGER ZONE */}
          <div className="tvPanel stPanel stPanel--danger">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Danger Zone</h3>
              <span className="tvHint">Careful</span>
            </div>

            <div className="stRow">
              <button className="stDangerBtn" type="button" onClick={signOutAllSessions}>
                Sign out everywhere
              </button>
              <button
                className="stDangerBtn"
                type="button"
                onClick={() => {
                  logout();
                }}
              >
                Log out now
              </button>
            </div>
            <div className="stHelp">
              In production, “sign out everywhere” should revoke tokens server-side.
            </div>
          </div>
        </section>
      </main>

      {/* Help drawer */}
      {helpOpen && (
        <div className="stHelpOverlay" role="dialog" aria-modal="true" aria-label="Help">
          <div className="stHelpDrawer">
            <div className="stHelpTop">
              <div>
                <div className="stHelpTitle">Help</div>
                <div className="stHelpSub">Quick answers + support links</div>
              </div>
              <button className="stIconClose" type="button" onClick={() => setHelpOpen(false)} aria-label="Close">
                ✕
              </button>
            </div>

            <div className="stHelpBody">
              <div className="stFaq">
                <div className="stFaqQ">How do I connect a broker?</div>
                <div className="stFaqA">
                  Go to <b>Settings → Integrations</b> and enable a provider. Next step is to wire API keys / OAuth.
                </div>
              </div>
              <div className="stFaq">
                <div className="stFaqQ">Why are some actions “demo”?</div>
                <div className="stFaqA">
                  This UI is production-ready for front-end. Password, sessions, delete account require backend endpoints.
                </div>
              </div>
              <div className="stFaq">
                <div className="stFaqQ">Where do settings save?</div>
                <div className="stFaqA">
                  Currently localStorage. You can sync to DB per user after login.
                </div>
              </div>

              <div className="stDivider" />

              <div className="stHelpBtns">
                <button className="stPrimary" type="button" onClick={() => notify("Opening docs (wire link)", "ok")}>
                  Open docs
                </button>
                <button className="stGhostBtn" type="button" onClick={() => notify("Contact support (wire link)", "ok")}>
                  Contact support
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`stToast ${toast.kind}`}>{toast.msg}</div>}
    </div>
  );
}

/* ------------------- small components ------------------- */

function ToggleCard({ title, desc, checked, onChange }) {
  return (
    <div className="stCard">
      <div className="stCardTop">
        <div className="stCardTitle">{title}</div>
        <label className="stSwitch">
          <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
          <span className="stSwitchUi" />
        </label>
      </div>
      <div className="stCardDesc">{desc}</div>
    </div>
  );
}

function ToggleRow({ title, desc, checked, onChange }) {
  return (
    <div className="stRowCard">
      <div>
        <div className="stRowTitle">{title}</div>
        <div className="stRowDesc">{desc}</div>
      </div>
      <label className="stSwitch">
        <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="stSwitchUi" />
      </label>
    </div>
  );
}

function SessionRow({ device, location, status }) {
  return (
    <div className="stSession">
      <div className="stSessionMain">
        <div className="stSessionDevice">{device}</div>
        <div className="stSessionMeta">{location}</div>
      </div>
      <span className="stSessionStatus">{status}</span>
    </div>
  );
}

function IntegrationCard({ name, desc, connected, onToggle }) {
  return (
    <div className="stCard">
      <div className="stCardTop">
        <div className="stCardTitle">{name}</div>
        <button
          type="button"
          className={`stConnBtn ${connected ? "on" : ""}`}
          onClick={() => onToggle(!connected)}
        >
          {connected ? "Connected" : "Connect"}
        </button>
      </div>
      <div className="stCardDesc">{desc}</div>
    </div>
  );
}

/* ------------------- storage ------------------- */

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultSettings();
    const parsed = JSON.parse(raw);
    return { ...defaultSettings(), ...parsed };
  } catch {
    return defaultSettings();
  }
}

function saveSettings(s) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {}
}

function defaultSettings() {
  return {
    profile: { name: "" },
    security: {
      twoFA: false,
      loginAlerts: true,
      confirmSensitive: true,
    },
    trading: {
      defaultOrderType: "Market",
      defaultRiskPct: 1,
      leverageCap: "5x",
      confirmOrders: true,
      autoSL: false,
      autoTP: false,
      defaultSL: 0.5,
      defaultTPR: 2.0,
    },
    notify: {
      inApp: true,
      email: true,
      push: false,
    },
    notifyKinds: {
      signals: true,
      prices: true,
      calendar: true,
    },
    appearance: {
      theme: "Dark",
      compact: false,
      reduceMotion: false,
    },
    integrations: {
      mt: false,
      binance: false,
      fxcm: false,
    },
  };
}