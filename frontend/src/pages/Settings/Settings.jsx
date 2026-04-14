import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Settings.css";

import { useAuth } from "../../auth/AuthProvider";
import { usePremiumMotion } from "../../hooks/usePremiumMotion";
import { resolveSubscriptionTier } from "../../utils/access";
import {
  connectBinance,
  connectWalletProvider,
  connectProvider,
  disconnectBinance,
  disconnectProvider,
  getConnections,
  listSupportedProviders,
  syncBinanceConnection,
  subscribeConnections,
} from "../../utils/integrationStore";

const STORE_KEY = "sxhb_settings_v1";

export default function Settings() {
  const pageRef = useRef(null);
  const navigate = useNavigate();
  const {
    session,
    logout,
    updateProfile,
    updatePassword,
    submitKyc,
    updateSecurity,
    signOutAllSessions: signOutAllUserSessions,
    deleteAccount: deleteCurrentAccount,
  } = useAuth();

  const displayName = useMemo(() => session?.name || "User", [session]);
  const email = useMemo(() => session?.email || "user@example.com", [session]);
  const avatarUrl = useMemo(() => session?.avatarUrl || "", [session]);
  const plan = useMemo(() => resolveSubscriptionTier(session), [session]);
  const kycStatus = useMemo(() => session?.kycStatus || "unverified", [session]);
  const kycLevel = useMemo(() => session?.kycLevel || "standard", [session]);

  const [s, setS] = useState(() => loadSettings());
  const [connections, setConnections] = useState(() => getConnections());
  const [toast, setToast] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [binanceModalOpen, setBinanceModalOpen] = useState(false);
  const [binanceBusy, setBinanceBusy] = useState(false);
  const [binanceForm, setBinanceForm] = useState({
    apiKey: "",
    apiSecret: "",
    label: "My Binance",
  });
  const [walletProviderAddress, setWalletProviderAddress] = useState("");

  usePremiumMotion(pageRef);

  // account form (demo UI)
  const [name, setName] = useState(s.profile.name || displayName);
  const [profileImage, setProfileImage] = useState(s.profile.avatarUrl || avatarUrl);
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [kycForm, setKycForm] = useState({
    legalName: session?.name || "",
    country: "United Kingdom",
    documentType: "Passport",
    documentNumber: "",
    reference: "",
  });
  const initials = useMemo(() => {
    const source = name || displayName || email || "U";
    return source
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");
  }, [displayName, email, name]);

  useEffect(() => {
    setName(displayName);
  }, [displayName]);

  useEffect(() => {
    setProfileImage(avatarUrl);
  }, [avatarUrl]);

  useEffect(() => {
    setKycForm((prev) => ({
      ...prev,
      legalName: session?.name || prev.legalName,
    }));
  }, [session?.name]);

  useEffect(() => {
    setS((prev) => ({
      ...prev,
      security: {
        ...prev.security,
        twoFA: Boolean(session?.twoFactorEnabled),
        confirmSensitive: Boolean(session?.highAuthEnabled),
      },
    }));
  }, [session?.twoFactorEnabled, session?.highAuthEnabled]);

  useEffect(() => {
    saveSettings(s);
  }, [s]);

  useEffect(() => subscribeConnections(() => setConnections(getConnections())), []);

  useEffect(() => {
    if (!session?.userId) return undefined;
    syncBinanceConnection(session).catch(() => {});
    return undefined;
  }, [session]);

  function notify(msg, kind = "ok") {
    setToast({ msg, kind });
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(null), 2200);
  }

  async function saveProfile() {
    try {
      await updateProfile({ name, avatarUrl: profileImage });
      setS((p) => ({ ...p, profile: { ...p.profile, name, avatarUrl: profileImage } }));
      notify("Profile saved", "ok");
    } catch (error) {
      notify(error?.message || "Could not save profile", "bad");
    }
  }

  function onPickProfileImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Please choose an image file", "bad");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setProfileImage(String(reader.result || ""));
      notify("Profile image ready to save", "ok");
    };
    reader.readAsDataURL(file);
  }

  async function removeProfileImage() {
    try {
      await updateProfile({ name, avatarUrl: "" });
      setProfileImage("");
      setS((p) => ({ ...p, profile: { ...p.profile, name, avatarUrl: "" } }));
      notify("Profile image removed everywhere", "ok");
    } catch (error) {
      notify(error?.message || "Could not remove profile image", "bad");
    }
  }

  async function changePassword() {
    if (!newPass || newPass.length < 8) return notify("Password must be 8+ characters", "bad");
    if (newPass !== confirmPass) return notify("Passwords do not match", "bad");

    try {
      await updatePassword(newPass);
      setNewPass("");
      setConfirmPass("");
      notify("Password updated", "ok");
    } catch (error) {
      notify(error?.message || "Could not update password", "bad");
    }
  }

  async function saveSecurity() {
    try {
      await updateSecurity({
        twoFactorEnabled: s.security.twoFA,
        highAuthEnabled: s.security.confirmSensitive,
      });
      notify("Security settings updated", "ok");
    } catch (error) {
      notify(error?.message || "Could not update security", "bad");
    }
  }

  async function submitIdentityCheck() {
    try {
      await submitKyc(kycForm);
      notify("Identity check submitted for review", "ok");
    } catch (error) {
      notify(error?.message || "Could not submit verification", "bad");
    }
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
    notify("Signed out of all sessions", "ok");
    signOutAllUserSessions();
    navigate("/login", { replace: true });
  }

  async function deleteAccount() {
    try {
      await deleteCurrentAccount();
      notify("Account deleted", "bad");
      navigate("/", { replace: true });
    } catch (error) {
      notify(error?.message || "Could not delete account", "bad");
    }
  }

  async function toggleIntegration(provider) {
    const connected = connections.providers[provider]?.connected;
    if (provider === "Binance Spot") {
      if (connected) {
        try {
          await disconnectBinance(session);
          notify("Binance disconnected", "ok");
        } catch (error) {
          notify(error?.message || "Could not disconnect Binance", "bad");
        }
      } else {
        setBinanceModalOpen(true);
      }
    } else if (provider === "MetaMask" || provider === "Trust Wallet" || provider === "Coinbase") {
      try {
        if (connected) {
          disconnectProvider(provider);
          notify(`${provider} disconnected`, "ok");
        } else {
          if ((provider === "Trust Wallet" || provider === "Coinbase") && !walletProviderAddress.trim()) {
            notify(`Enter your ${provider} wallet address before connecting`, "bad");
            return;
          }
          await connectWalletProvider(provider, {
            address: walletProviderAddress.trim(),
          });
          setWalletProviderAddress("");
          notify(`${provider} connected successfully`, "ok");
        }
      } catch (error) {
        notify(error?.message || `Could not connect ${provider}`, "bad");
      }
    } else if (connected) {
      disconnectProvider(provider);
      notify(`${provider} disconnected`, "ok");
    } else {
      connectProvider(provider);
      notify(`${provider} connected locally`, "ok");
    }
    setConnections(getConnections());
  }

  async function submitBinanceConnection() {
    try {
      setBinanceBusy(true);
      await connectBinance(session, binanceForm);
      setBinanceModalOpen(false);
      notify("Binance connected successfully", "ok");
      setConnections(getConnections());
    } catch (error) {
      notify(error?.message || "Could not connect Binance", "bad");
    } finally {
      setBinanceBusy(false);
    }
  }

  return (
    <div className="tvDash">

      <main className="tvMain tvMain--settings pgShell" ref={pageRef}>
        {/* Header */}
        <section className="stHeader pgHero" data-premium-hero>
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
          <div className="tvCard stNavCard pgCard" data-premium-card>
            <div className="stNavTitle">Sections</div>
            <a className="stNavLink" href="#account">Account</a>
            <a className="stNavLink" href="#security">Security</a>
            <a className="stNavLink" href="#trading">Trading</a>
            <a className="stNavLink" href="#notifications">Notifications</a>
            <a className="stNavLink" href="#appearance">Appearance</a>
            <a className="stNavLink" href="#privacy">Data & Privacy</a>
            <a className="stNavLink" href="#integrations">Integrations</a>
          </div>

          <div className="tvCard stProfileCard pgCard" data-premium-card>
            <div className="stProfileTop">
              <div className="stAvatar" aria-hidden="true">
                {profileImage ? <img src={profileImage} alt="" className="stAvatarImg" /> : initials}
              </div>
              <div className="stProfileMeta">
                <div className="stProfileName">{name || displayName}</div>
                <div className="stProfileEmail">{email}</div>
              </div>
            </div>

            <div className="stProfileBadges">
              <span className="stBadge">Plan: {plan}</span>
              <span className={`stBadge stBadge--${kycStatus}`}>KYC: {readableStatus(kycStatus)}</span>
              <span className="stBadge">Region: UK</span>
              <span className="stBadge">Theme: Dark</span>
            </div>
          </div>
        </aside>

        {/* Right: Settings panels */}
        <section className="stContent" aria-label="Settings content">
          {/* ACCOUNT */}
          <div className="tvPanel stPanel pgCard" data-premium-card id="account">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Account</h3>
              <span className="tvHint">Profile</span>
            </div>

            <div className="stGrid2">
              <div className="stField">
                <label className="stLabel">Profile image URL</label>
                <input
                  className="stInput"
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>

              <div className="stField">
                <label className="stLabel">Upload profile image</label>
                <input
                  className="stInput stInput--file"
                  type="file"
                  accept="image/*"
                  onChange={onPickProfileImage}
                />
              </div>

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

            <div className="stAvatarPreview">
              <div className="stAvatar stAvatar--preview" aria-hidden="true">
                {profileImage ? <img src={profileImage} alt="" className="stAvatarImg" /> : initials}
              </div>
              <div className="stAvatarPreviewMeta">
                <strong>Profile preview</strong>
                <span>Your display picture will appear in the signed-in header and account areas after you save.</span>
              </div>
            </div>

            <div className="stRow">
              <button className="stPrimary" type="button" onClick={saveProfile}>
                Save profile
              </button>
              <button className="stGhostBtn" type="button" onClick={removeProfileImage}>
                Remove image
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
              <span className="stMuted">Passwords now save through the backend account API.</span>
            </div>
          </div>

          {/* SECURITY */}
          <div className="tvPanel stPanel pgCard" data-premium-card id="security">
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
                desc="Enable high-assurance protection for account changes."
                checked={s.security.confirmSensitive}
                onChange={(v) => setS((p) => ({ ...p, security: { ...p.security, confirmSensitive: v } }))}
              />
            </div>

            <div className="stRow">
              <button className="stPrimary" type="button" onClick={saveSecurity}>
                Save security
              </button>
              <span className="stMuted">
                High authentication requires KYC status to be verified before it can stay enabled.
              </span>
            </div>

            <div className="stDivider" />

            <div className="stSectionTitle">Identity verification</div>
            <div className="stKycStatusCard">
              <div>
                <div className="stKycTitle">Current verification</div>
                <div className="stKycMeta">
                  Status: <b>{readableStatus(kycStatus)}</b> · Level: <b>{kycLevel}</b>
                </div>
              </div>
              <span className={`stKycPill stKycPill--${kycStatus}`}>{readableStatus(kycStatus)}</span>
            </div>

            <div className="stGrid2">
              <div className="stField">
                <label className="stLabel">Legal name</label>
                <input
                  className="stInput"
                  value={kycForm.legalName}
                  onChange={(e) => setKycForm((prev) => ({ ...prev, legalName: e.target.value }))}
                  placeholder="Your full legal name"
                />
              </div>
              <div className="stField">
                <label className="stLabel">Country of residence</label>
                <input
                  className="stInput"
                  value={kycForm.country}
                  onChange={(e) => setKycForm((prev) => ({ ...prev, country: e.target.value }))}
                  placeholder="United Kingdom"
                />
              </div>
              <div className="stField">
                <label className="stLabel">Document type</label>
                <select
                  className="stSelect"
                  value={kycForm.documentType}
                  onChange={(e) => setKycForm((prev) => ({ ...prev, documentType: e.target.value }))}
                >
                  <option value="Passport">Passport</option>
                  <option value="Driving Licence">Driving Licence</option>
                  <option value="National ID">National ID</option>
                </select>
              </div>
              <div className="stField">
                <label className="stLabel">Document number</label>
                <input
                  className="stInput"
                  value={kycForm.documentNumber}
                  onChange={(e) => setKycForm((prev) => ({ ...prev, documentNumber: e.target.value }))}
                  placeholder="Enter document number"
                />
              </div>
            </div>

            <div className="stField">
              <label className="stLabel">Reference or proof link</label>
              <input
                className="stInput"
                value={kycForm.reference}
                onChange={(e) => setKycForm((prev) => ({ ...prev, reference: e.target.value }))}
                placeholder="Upload reference, case ID, or proof URL"
              />
            </div>

            <div className="stRow">
              <button className="stPrimary" type="button" onClick={submitIdentityCheck}>
                Submit identity check
              </button>
              <span className="stMuted">
                This creates a reviewable KYC record and unlocks high-auth once verified.
              </span>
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
          <div className="tvPanel stPanel pgCard" data-premium-card id="trading">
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
          <div className="tvPanel stPanel pgCard" data-premium-card id="notifications">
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
          <div className="tvPanel stPanel pgCard" data-premium-card id="appearance">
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
          <div className="tvPanel stPanel pgCard" data-premium-card id="privacy">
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
          <div className="tvPanel stPanel pgCard" data-premium-card id="integrations">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Integrations</h3>
              <span className="tvHint">Brokers</span>
            </div>

            <div className="stGrid3">
              {listSupportedProviders().map((provider) => (
                <IntegrationCard
                  key={provider}
                  name={provider}
                  desc={providerDescription(provider)}
                  connected={connections.providers[provider]?.connected}
                  status={connections.providers[provider]?.status}
                  amount={
                    connections.providers[provider]?.balance
                      ? `${connections.providers[provider]?.balance} ${connections.providers[provider]?.nativeAsset || "ETH"}`
                      : connections.providers[provider]?.accountType
                        ? `${connections.providers[provider]?.accountType} account synced`
                        : null
                  }
                  onToggle={() => toggleIntegration(provider)}
                />
              ))}
            </div>

            <div className="stHelp">
              Binance uses a backend API-key validation flow. MetaMask now opens the browser extension popup for approval, while Trust Wallet and Coinbase use public-address connection testing so FXHB never requests a seed phrase or private key.
            </div>

            <div className="stField">
              <label className="stLabel">Wallet address for self-custody providers</label>
              <input
                className="stInput"
                value={walletProviderAddress}
                onChange={(e) => setWalletProviderAddress(e.target.value)}
                placeholder="Optional: paste Trust Wallet or Coinbase address. MetaMask opens via extension popup."
              />
            </div>
          </div>

          {/* DANGER ZONE */}
          <div className="tvPanel stPanel stPanel--danger pgCard" data-premium-card>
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
                <button className="stPrimary" type="button" onClick={() => navigate("/api-docs")}>
                  Open docs
                </button>
                <button
                  className="stGhostBtn"
                  type="button"
                  onClick={() => window.open("mailto:support@fxhb.local", "_blank", "noopener,noreferrer")}
                >
                  Contact support
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {binanceModalOpen && (
        <div className="stHelpOverlay" role="dialog" aria-modal="true" aria-label="Connect Binance">
          <div className="stHelpDrawer">
            <div className="stHelpTop">
              <div>
                <div className="stHelpTitle">Connect Binance</div>
                <div className="stHelpSub">Link a Binance API key so FXHB can read the wallet balances on your dashboard.</div>
              </div>
              <button className="stIconClose" type="button" onClick={() => setBinanceModalOpen(false)} aria-label="Close">
                ✕
              </button>
            </div>

            <div className="stHelpBody">
              <div className="stField">
                <label className="stLabel">Connection label</label>
                <input
                  className="stInput"
                  value={binanceForm.label}
                  onChange={(e) => setBinanceForm((current) => ({ ...current, label: e.target.value }))}
                  placeholder="My Binance"
                />
              </div>
              <div className="stField">
                <label className="stLabel">Binance API key</label>
                <input
                  className="stInput"
                  value={binanceForm.apiKey}
                  onChange={(e) => setBinanceForm((current) => ({ ...current, apiKey: e.target.value }))}
                  placeholder="Paste your API key"
                />
              </div>
              <div className="stField">
                <label className="stLabel">Binance API secret</label>
                <input
                  className="stInput"
                  type="password"
                  value={binanceForm.apiSecret}
                  onChange={(e) => setBinanceForm((current) => ({ ...current, apiSecret: e.target.value }))}
                  placeholder="Paste your API secret"
                />
              </div>
              <div className="stHelp">
                Create a Binance API key with `USER_DATA` permission. FXHB uses it to read balances and account permissions.
              </div>

              <div className="stHelpBtns">
                <button className="stGhostBtn" type="button" onClick={() => setBinanceModalOpen(false)}>
                  Cancel
                </button>
                <button className="stPrimary" type="button" onClick={submitBinanceConnection} disabled={binanceBusy}>
                  {binanceBusy ? "Connecting..." : "Connect Binance"}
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

function IntegrationCard({ name, desc, connected, status, amount, onToggle }) {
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
      {connected && (
        <div className="stCardDesc" style={{ marginTop: 8 }}>
          {amount ? `Amount: ${amount}` : status || "Connected"}
        </div>
      )}
    </div>
  );
}

function readableStatus(value) {
  const normalized = String(value || "unverified").replace(/_/g, " ");
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function providerDescription(provider) {
  switch (provider) {
    case "Binance Spot":
      return "API key integration for balance visibility and connection tests.";
    case "MetaMask":
      return "Connect an injected wallet or validate an EVM address.";
    case "Trust Wallet":
      return "Validate a self-custody address without exposing private keys.";
    case "Coinbase":
      return "Connect a Coinbase Wallet address for portfolio visibility.";
    default:
      return "Provider connection.";
  }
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
  } catch {
    return null;
  }
}

function defaultSettings() {
  return {
    profile: { name: "", avatarUrl: "" },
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
