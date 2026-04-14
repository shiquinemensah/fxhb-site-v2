import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "./Login.css";
import logo from "../../assets/logo.png";

import { useAuth } from "../../auth/AuthProvider";
import { getDefaultLandingPath } from "../../utils/access";

const DEMO_ENABLED = import.meta.env.DEV || import.meta.env.VITE_ENABLE_DEMO === "true";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginDemo } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);

  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const el = document.getElementById("email");
    el?.focus();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    setBusy(true);

    try {
      const nextSession = await login({ email, password, remember });

      // ✅ redirect back if user was sent to login from a protected page
      const to = location.state?.from ?? getDefaultLandingPath(nextSession);

      // go top on navigation
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });

      navigate(to, { replace: true });
    } catch (e2) {
      setErr(e2?.message ?? "Login failed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDemoLogin(accountType) {
    setErr("");
    setBusy(true);

    try {
      const nextSession = await loginDemo(accountType);
      const to = location.state?.from ?? getDefaultLandingPath(nextSession);
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      navigate(to, { replace: true });
    } catch (error) {
      setErr(error?.message || "Demo login failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth auth--tv">
      <div className="auth-bg" aria-hidden="true" />
      <div className="auth-noise" aria-hidden="true" />

      <div className="auth-wrap">
        <Link className="auth-brand" to="/" aria-label="Back to home">
          <img src={logo} alt="FXHB logo" className="brand-logo" draggable="false" />
        </Link>

        <section className="auth-card" aria-label="Login">
          <header className="auth-head">
            <h1 className="auth-title">Log in</h1>
            <p className="auth-sub">Welcome back. Continue to your workspace.</p>
          </header>

          <div className="auth-social">
            <button className="auth-socialBtn" type="button" disabled>
              <span className="auth-socialIcon" aria-hidden="true">G</span>
              Continue with Google
            </button>

            <button className="auth-socialBtn" type="button" disabled>
              <span className="auth-socialIcon" aria-hidden="true"></span>
              Continue with Apple
            </button>
          </div>

          <div className="auth-divider" role="separator" aria-label="or">
            <span>or</span>
          </div>

          {err ? <div className="auth-error" role="alert">{err}</div> : null}

          {DEMO_ENABLED ? (
            <div className="auth-demo">
              <div className="auth-demoTitle">Test Accounts</div>
              <div className="auth-demoGrid">
                <button className="auth-demoBtn" type="button" disabled={busy} onClick={() => handleDemoLogin("basic")}>
                  Open Basic Demo
                </button>
                <button className="auth-demoBtn auth-demoBtn--premium" type="button" disabled={busy} onClick={() => handleDemoLogin("premium")}>
                  Open Premium Demo
                </button>
                <button className="auth-demoBtn auth-demoBtn--admin" type="button" disabled={busy} onClick={() => handleDemoLogin("admin")}>
                  Open Admin Demo
                </button>
              </div>
              <div className="auth-demoSub">
                These create or reuse local test accounts so you can check Basic, verified Premium, and FXHB ADMIN dashboard flows.
              </div>
            </div>
          ) : null}

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="auth-field">
              <span className="auth-label">Email</span>
              <input
                id="email"
                className="auth-input"
                type="email"
                placeholder="name@domain.com"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={busy}
              />
            </label>

            <label className="auth-field">
              <span className="auth-label">Password</span>
              <div className="auth-passRow">
                <input
                  id="password"
                  className="auth-input"
                  type="password"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={busy}
                />
              </div>

              <div className="auth-row auth-row--between">
                <label className="auth-check">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    disabled={busy}
                  />
                  <span>Keep me signed in (30 days)</span>
                </label>

                <button className="auth-linkBtn" type="button" disabled={busy}>
                  Forgot password?
                </button>
              </div>
            </label>

            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? "Logging in…" : "Log in"}
            </button>

            <p className="auth-foot">
              Don’t have an account?{" "}
              <Link className="auth-link" to="/register">
                Create one
              </Link>
            </p>
          </form>
        </section>

        <p className="auth-legal">
          By continuing you agree to FXHB’s{" "}
          <a className="auth-link" href="#" onClick={(e) => e.preventDefault()}>Terms</a>{" "}
          &{" "}
          <a className="auth-link" href="#" onClick={(e) => e.preventDefault()}>Privacy Policy</a>.
        </p>
      </div>
    </div>
  );
}
