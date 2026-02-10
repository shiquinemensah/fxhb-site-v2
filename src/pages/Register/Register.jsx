import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import "./Register.css";
import logo from "../../assets/logo.png"; // adjust path if needed


export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    agree: false,
    marketing: false,
  });

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const el = document.getElementById("name");
    el?.focus();
  }, []);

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
    form.agree;

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;

    // TODO: real signup later
    // For now: pretend signup succeeded
    navigate("/dashboard");
  }

  return (
    <div className="auth auth--tv">
      {/* subtle background */}
      <div className="auth-bg" aria-hidden="true" />
      <div className="auth-noise" aria-hidden="true" />

      <div className="auth-wrap">
        {/* top mini brand */}
        <Link className="auth-brand" to="/" aria-label="Back to home">
          <img
            src={logo}
            alt="FXHB logo"
            className="brand-logo"
            draggable="false"
          />
        </Link>

        <section className="auth-card" aria-label="Register">
          <header className="auth-head">
            <h1 className="auth-title">Create account</h1>
            <p className="auth-sub">Start your trading workspace in minutes.</p>
          </header>

          {/* Social */}
          <div className="auth-social">
            <button className="auth-socialBtn" type="button">
              <span className="auth-socialIcon" aria-hidden="true">
                G
              </span>
              Continue with Google
            </button>

            <button className="auth-socialBtn" type="button">
              <span className="auth-socialIcon" aria-hidden="true">
                
              </span>
              Continue with Apple
            </button>
          </div>

          <div className="auth-divider" role="separator" aria-label="or">
            <span>or</span>
          </div>

          {/* Form */}
          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="auth-field">
              <span className="auth-label">Full name</span>
              <input
                id="name"
                className="auth-input"
                name="name"
                type="text"
                placeholder="John Doe"
                autoComplete="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </label>

            <label className="auth-field">
              <span className="auth-label">Email</span>
              <input
                id="email"
                className="auth-input"
                name="email"
                type="email"
                placeholder="name@domain.com"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </label>

            <label className="auth-field">
              <span className="auth-label">Password</span>

              <div className="auth-row" style={{ gap: 10 }}>
                <input
                  id="password"
                  className="auth-input"
                  name="password"
                  type={showPass ? "text" : "password"}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(passwordError)}
                />

                <button
                  className="auth-linkBtn"
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Hide password" : "Show password"}
                  style={{ whiteSpace: "nowrap" }}
                >
                  {showPass ? "Hide" : "Show"}
                </button>
              </div>

              {passwordError ? (
                <p
                  style={{
                    margin: "6px 0 0",
                    fontSize: 12,
                    color: "rgba(237,235,255,.72)",
                  }}
                >
                  {passwordError}
                </p>
              ) : (
                <p
                  style={{
                    margin: "6px 0 0",
                    fontSize: 12,
                    color: "rgba(237,235,255,.55)",
                  }}
                >
                  Use 8+ characters. Mix letters and numbers for better
                  security.
                </p>
              )}
            </label>

            <label className="auth-field">
              <span className="auth-label">Confirm password</span>

              <div className="auth-row" style={{ gap: 10 }}>
                <input
                  id="confirmPassword"
                  className="auth-input"
                  name="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  aria-invalid={Boolean(confirmError)}
                />

                <button
                  className="auth-linkBtn"
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={
                    showConfirm
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  style={{ whiteSpace: "nowrap" }}
                >
                  {showConfirm ? "Hide" : "Show"}
                </button>
              </div>

              {confirmError ? (
                <p
                  style={{
                    margin: "6px 0 0",
                    fontSize: 12,
                    color: "rgba(255,92,122,.92)",
                  }}
                >
                  {confirmError}
                </p>
              ) : null}
            </label>

            <div
              className="auth-row auth-row--between"
              style={{ marginTop: 2 }}
            >
              <label
                className="auth-check"
                style={{ alignItems: "flex-start" }}
              >
                <input
                  type="checkbox"
                  name="agree"
                  checked={form.agree}
                  onChange={handleChange}
                  required
                />
                <span>
                  I agree to FXHB’s{" "}
                  <a
                    className="auth-link"
                    href="#"
                    onClick={(e) => e.preventDefault()}
                  >
                    Terms
                  </a>{" "}
                  &{" "}
                  <a
                    className="auth-link"
                    href="#"
                    onClick={(e) => e.preventDefault()}
                  >
                    Privacy Policy
                  </a>
                  .
                </span>
              </label>
            </div>

            <label className="auth-check" style={{ marginTop: 2 }}>
              <input
                type="checkbox"
                name="marketing"
                checked={form.marketing}
                onChange={handleChange}
              />
              <span>
                Send me product updates and market insights (optional)
              </span>
            </label>

            <button
              className="auth-submit"
              type="submit"
              disabled={!canSubmit}
              style={{
                opacity: canSubmit ? 1 : 0.55,
                cursor: canSubmit ? "pointer" : "not-allowed",
                transform: "none",
              }}
            >
              Create account
            </button>

            <p className="auth-foot">
              Already have an account?{" "}
              <Link className="auth-link" to="/login">
                Log in
              </Link>
            </p>
          </form>
        </section>

        <p className="auth-legal">
          Creating an account means you accept our{" "}
          <a className="auth-link" href="#" onClick={(e) => e.preventDefault()}>
            Terms
          </a>{" "}
          &{" "}
          <a className="auth-link" href="#" onClick={(e) => e.preventDefault()}>
            Privacy Policy
          </a>
          .
        </p>
      </div>
    </div>
  );
}
