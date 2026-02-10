import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import "./Login.css";
import logo from "../../assets/logo.png"; // adjust path if needed

export default function Login() {
  const navigate = useNavigate();

  useEffect(() => {
    // optional: autofocus email
    const el = document.getElementById("email");
    el?.focus();
  }, []);

  function handleSubmit(e) {
    e.preventDefault();

    // TODO: real auth later
    // For now: pretend login succeeded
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

        <section className="auth-card" aria-label="Login">
          <header className="auth-head">
            <h1 className="auth-title">Log in</h1>
            <p className="auth-sub">
              Welcome back. Continue to your workspace.
            </p>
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
              <span className="auth-label">Email</span>
              <input
                id="email"
                className="auth-input"
                type="email"
                placeholder="name@domain.com"
                autoComplete="email"
                required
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
                />
              </div>

              <div className="auth-row auth-row--between">
                <label className="auth-check">
                  <input type="checkbox" />
                  <span>Keep me signed in (30 days)</span>
                </label>

                <button className="auth-linkBtn" type="button">
                  Forgot password?
                </button>
              </div>
            </label>

            <button className="auth-submit" type="submit">
              Log in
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
