import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import "./Register.css";
import logo from "../../assets/logo.png";

import { useAuth } from "../../auth/AuthProvider"; // ✅ NEW

export default function Register() {
  const navigate = useNavigate();
  const { register, login } = useAuth(); // ✅ NEW

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    subscriptionTier: "basic",
    role: "customer",
    agree: false,
    marketing: false,
  });

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // ✅ NEW
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const el = document.getElementById("name");
    el?.focus();
  }, []);

  /* =========================
     VALIDATION (unchanged)
  ========================= */

  const passwordError = useMemo(() => {
    if (!form.password) return "";
    if (form.password.length < 8)
      return "Password must be at least 8 characters.";
    return "";
  }, [form.password]);

  const confirmError = useMemo(() => {
    if (!form.confirmPassword) return "";
    if (form.confirmPassword !== form.password)
      return "Passwords do not match.";
    return "";
  }, [form.confirmPassword, form.password]);

  const canSubmit =
    form.name.trim() &&
    form.email.trim() &&
    form.password &&
    form.confirmPassword &&
    !passwordError &&
    !confirmError &&
    form.agree &&
    !busy;

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  }

  /* =========================
     ✅ REAL REGISTER FLOW
  ========================= */

  async function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;

    setError("");
    setBusy(true);

    try {
      // create account
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        subscriptionTier: form.subscriptionTier,
        role: form.role,
      });

      // auto-login
      await login({
        email: form.email,
        password: form.password,
        remember: true,
      });

      window.scrollTo({ top: 0, behavior: "instant" });

      navigate(form.role === "owner" ? "/owner/dashboard" : "/dashboard", { replace: true });
    } catch (err) {
      setError(err?.message || "Unable to create account.");
    } finally {
      setBusy(false);
    }
  }

  /* =========================
     UI
  ========================= */

  return (
    <div className="auth auth--tv">
      <div className="auth-bg" aria-hidden="true" />
      <div className="auth-noise" aria-hidden="true" />

      <div className="auth-wrap">
        <Link className="auth-brand" to="/" aria-label="Back to home">
          <img src={logo} alt="FXHB logo" className="brand-logo" draggable="false" />
        </Link>

        <section className="auth-card" aria-label="Register">
          <header className="auth-head">
            <h1 className="auth-title">Create account</h1>
            <p className="auth-sub">Start your trading workspace in minutes.</p>
          </header>

          {/* Social (future) */}
          <div className="auth-social">
            <button className="auth-socialBtn" type="button" disabled>
              <span className="auth-socialIcon">G</span>
              Continue with Google
            </button>

            <button className="auth-socialBtn" type="button" disabled>
              <span className="auth-socialIcon"></span>
              Continue with Apple
            </button>
          </div>

          <div className="auth-divider" role="separator">
            <span>or</span>
          </div>

          {/* ✅ ERROR MESSAGE */}
          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            {/* Name */}
            <label className="auth-field">
              <span className="auth-label">Full name</span>
              <input
                id="name"
                className="auth-input"
                name="name"
                type="text"
                placeholder="John Doe"
                value={form.name}
                onChange={handleChange}
                disabled={busy}
                required
              />
            </label>

            {/* Email */}
            <label className="auth-field">
              <span className="auth-label">Email</span>
              <input
                className="auth-input"
                name="email"
                type="email"
                placeholder="name@domain.com"
                value={form.email}
                onChange={handleChange}
                disabled={busy}
                required
              />
            </label>

            <div className="auth-row" style={{ gap: 10 }}>
              <label className="auth-field" style={{ flex: 1 }}>
                <span className="auth-label">Account type</span>
                <select
                  className="auth-input"
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  disabled={busy}
                >
                  <option value="customer">Customer</option>
                  <option value="owner">Owner / Admin</option>
                </select>
              </label>

              <label className="auth-field" style={{ flex: 1 }}>
                <span className="auth-label">Subscription</span>
                <select
                  className="auth-input"
                  name="subscriptionTier"
                  value={form.subscriptionTier}
                  onChange={handleChange}
                  disabled={busy || form.role === "owner"}
                >
                  <option value="basic">Basic</option>
                  <option value="premium">Premium</option>
                </select>
              </label>
            </div>

            {/* Password */}
            <label className="auth-field">
              <span className="auth-label">Password</span>

              <div className="auth-row" style={{ gap: 10 }}>
                <input
                  className="auth-input"
                  name="password"
                  type={showPass ? "text" : "password"}
                  placeholder="Create a password"
                  value={form.password}
                  onChange={handleChange}
                  disabled={busy}
                  required
                />

                <button
                  className="auth-linkBtn"
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                >
                  {showPass ? "Hide" : "Show"}
                </button>
              </div>

              {passwordError && (
                <p style={{ fontSize: 12, color: "#ff5c7a" }}>{passwordError}</p>
              )}
            </label>

            {/* Confirm */}
            <label className="auth-field">
              <span className="auth-label">Confirm password</span>

              <div className="auth-row" style={{ gap: 10 }}>
                <input
                  className="auth-input"
                  name="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Repeat your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  disabled={busy}
                  required
                />

                <button
                  className="auth-linkBtn"
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                >
                  {showConfirm ? "Hide" : "Show"}
                </button>
              </div>

              {confirmError && (
                <p style={{ fontSize: 12, color: "#ff5c7a" }}>{confirmError}</p>
              )}
            </label>

            {/* Terms */}
            <label className="auth-check">
              <input
                type="checkbox"
                name="agree"
                checked={form.agree}
                onChange={handleChange}
                disabled={busy}
                required
              />
              <span>I agree to the Terms & Privacy Policy.</span>
            </label>

            {/* Submit */}
            <button
              className="auth-submit"
              type="submit"
              disabled={!canSubmit}
              style={{
                opacity: canSubmit ? 1 : 0.5,
                cursor: canSubmit ? "pointer" : "not-allowed",
              }}
            >
              {busy ? "Creating…" : "Create account"}
            </button>

            <p className="auth-foot">
              Already have an account?{" "}
              <Link className="auth-link" to="/login">
                Log in
              </Link>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}
