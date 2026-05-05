import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Upgrade.css";

import { useAuth } from "../../auth/AuthProvider";
import { usePremiumMotion } from "../../hooks/usePremiumMotion";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";
const SESSION_KEY = "fxhb_session_v1";

const paymentMethods = [
  { id: "card", label: "Debit Card" },
  { id: "apple_pay", label: "Apple Pay" },
  { id: "google_pay", label: "Google Pay" },
];

function getSessionToken() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw)?.token : null;
  } catch {
    return null;
  }
}

async function apiFetch(path, options = {}) {
  const token = getSessionToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.message || "Request failed.");
  }

  return data;
}

export default function Upgrade() {
  const pageRef = useRef(null);
  const navigate = useNavigate();
  const { session, refreshSession } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [payment, setPayment] = useState(null);
  const [paymentReference, setPaymentReference] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [visibleMethod, setVisibleMethod] = useState("card");
  const [methodFading, setMethodFading] = useState(false);
  const [billing, setBilling] = useState({
    fullName: "",
    email: "",
    postcode: "",
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvc: "",
  });

  usePremiumMotion(pageRef);

  useEffect(() => {
    setBilling((current) => ({
      ...current,
      fullName: session?.name || "",
      email: session?.email || "",
      cardName: session?.name || "",
    }));
  }, [session]);

  useEffect(() => {
    if (!session?.userId) return undefined;

    apiFetch(`/api/payments/premium/${session.userId}`)
      .then(setPayment)
      .catch(() => {});

    return undefined;
  }, [session]);

  useEffect(() => {
    if (paymentMethod === visibleMethod) return undefined;

    setMethodFading(true);
    const switchTimer = window.setTimeout(() => {
      setVisibleMethod(paymentMethod);
      setMethodFading(false);
    }, 170);

    return () => window.clearTimeout(switchTimer);
  }, [paymentMethod, visibleMethod]);

  function updateBilling(key, value) {
    setBilling((current) => ({ ...current, [key]: value }));
  }

  async function onStartPayment() {
    try {
      setBusy(true);
      setError("");
      const next = await apiFetch(`/api/payments/premium/${session.userId}/checkout`, {
        method: "POST",
      });
      setPayment(next);
      setPaymentReference(next.reference || "");
    } catch (paymentError) {
      setError(paymentError?.message || "Unable to start payment.");
    } finally {
      setBusy(false);
    }
  }

  async function onVerifyPayment() {
    try {
      setBusy(true);
      setError("");
      const next = await apiFetch(`/api/payments/premium/${session.userId}/verify`, {
        method: "POST",
        body: JSON.stringify({
          paymentReference,
        }),
      });
      setPayment(next);
      await refreshSession();
      navigate("/wallet-services", { replace: true });
    } catch (paymentError) {
      setError(paymentError?.message || "Unable to verify payment.");
    } finally {
      setBusy(false);
    }
  }

  const paymentReady = Boolean(payment && payment.status !== "not_started");

  return (
    <div className="tvDash">
      <main className="tvMain tvMain--upgrade pgShell" ref={pageRef}>
        <section className="upHero tvPanel pgHero" data-premium-hero>
          <div>
            <div className="upEyebrow">Premium Payment</div>
            <h1 className="upTitle">Pay for Premium</h1>
            <p className="upSub">
              Enter your payment details below to unlock Premium for £40.
            </p>
          </div>
          <div className="upHeroPrice">£40</div>
        </section>

        <section className="upPaymentBox tvPanel pgCard" data-premium-card>
          <div className="upBoxTop">
            <div>
              <div className="upPlan">FXHB Premium</div>
              <strong className="upAmount">£40.00</strong>
            </div>
            {payment?.status ? <span className="upStatus">{payment.status}</span> : null}
          </div>

          {error ? <div className="upError">{error}</div> : null}

          <div className="upMethodTabs">
            {paymentMethods.map((method) => (
              <button
                key={method.id}
                className={`upMethodTab ${paymentMethod === method.id ? "active" : ""}`}
                type="button"
                onClick={() => setPaymentMethod(method.id)}
              >
                {method.label}
              </button>
            ))}
          </div>

          <div className="upFieldGrid">
            <label className="upField">
              <span>Full name</span>
              <input
                className="upInput"
                value={billing.fullName}
                onChange={(e) => updateBilling("fullName", e.target.value)}
                placeholder="Full name"
              />
            </label>
            <label className="upField">
              <span>Email</span>
              <input
                className="upInput"
                value={billing.email}
                onChange={(e) => updateBilling("email", e.target.value)}
                placeholder="name@example.com"
              />
            </label>
          </div>

          <div className={`upMethodStage ${methodFading ? "is-fading" : "is-visible"}`}>
            {visibleMethod === "card" ? (
              <div className="upCardBox">
                <label className="upField">
                  <span>Name on card</span>
                  <input
                    className="upInput"
                    value={billing.cardName}
                    onChange={(e) => updateBilling("cardName", e.target.value)}
                    placeholder="Name on card"
                  />
                </label>
                <label className="upField">
                  <span>Card number</span>
                  <input
                    className="upInput"
                    value={billing.cardNumber}
                    onChange={(e) => updateBilling("cardNumber", e.target.value)}
                    placeholder="1234 5678 9012 3456"
                  />
                </label>
                <div className="upFieldGrid upFieldGrid--card">
                  <label className="upField">
                    <span>Expiry</span>
                    <input
                      className="upInput"
                      value={billing.expiry}
                      onChange={(e) => updateBilling("expiry", e.target.value)}
                      placeholder="MM / YY"
                    />
                  </label>
                  <label className="upField">
                    <span>CVC</span>
                    <input
                      className="upInput"
                      value={billing.cvc}
                      onChange={(e) => updateBilling("cvc", e.target.value)}
                      placeholder="123"
                    />
                  </label>
                  <label className="upField">
                    <span>Postcode</span>
                    <input
                      className="upInput"
                      value={billing.postcode}
                      onChange={(e) => updateBilling("postcode", e.target.value)}
                      placeholder="SW1A 1AA"
                    />
                  </label>
                </div>
                <div className="upSecureNote">
                  Replace this mock card form with Stripe Payment Element in production so card data is processed securely by Stripe.
                </div>
              </div>
            ) : null}

            {visibleMethod === "apple_pay" ? (
              <div className="upWalletPanel">
                <button className="upWalletBtn" type="button">Pay with Apple Pay</button>
                <div className="upSecureNote">
                  Apple Pay will work once Stripe Elements or Express Checkout is connected and your domain is verified.
                </div>
              </div>
            ) : null}

            {visibleMethod === "google_pay" ? (
              <div className="upWalletPanel">
                <button className="upWalletBtn upWalletBtn--google" type="button">Pay with Google Pay</button>
                <div className="upSecureNote">
                  Google Pay will work once Stripe Elements or Express Checkout is connected on a secure HTTPS domain.
                </div>
              </div>
            ) : null}
          </div>

          {!paymentReady ? (
            <button className="upBtn upBtn--primary" type="button" onClick={onStartPayment} disabled={busy}>
              {busy ? "Preparing payment..." : "Pay £40"}
            </button>
          ) : (
            <div className="upVerification">
              <div className="upReferenceCard">
                <strong>Payment reference</strong>
                <span>{payment.reference || "FXHB-PREM"}</span>
              </div>
              <label className="upField">
                <span>Confirm payment reference</span>
                <input
                  className="upInput"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder={payment.reference || "FXHB-PREM-..."}
                />
              </label>
              <button className="upBtn upBtn--primary" type="button" onClick={onVerifyPayment} disabled={busy}>
                {busy ? "Verifying..." : "Confirm Payment"}
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
