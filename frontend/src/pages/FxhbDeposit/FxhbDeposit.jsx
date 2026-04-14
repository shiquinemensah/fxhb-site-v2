import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./FxhbDeposit.css";

import { useAuth } from "../../auth/AuthProvider";
import { usePremiumMotion } from "../../hooks/usePremiumMotion";
import { depositFxhbWallet, fetchFxhbWallet } from "../../utils/tradingApi";

const PAYMENT_METHODS = [
  {
    id: "bank_transfer",
    title: "Bank transfer: ",
    note: "Best for larger deposits with an FXHB funding reference.",
  },
  {
    id: "bank_card",
    title: "Debit card: ",
    note: "Fast deposit confirmation for smaller top ups.",
  },
];

const CREDIT_ASSETS = ["NGN", "USD", "EUR", "USDT", "BTC", "ETH", "SOL", "BNB"];

const FX_RATES = {
  NGNUSD: 0.00062,
  EURUSD: 1.09,
};

function roundAmount(value, decimals = 6) {
  return Number(value || 0).toFixed(decimals);
}

function convertFiatAmount(amount, fromCurrency, toCurrency) {
  if (fromCurrency === toCurrency) return amount;
  const usdAmount =
    fromCurrency === "USD"
      ? amount
      : fromCurrency === "NGN"
        ? amount * FX_RATES.NGNUSD
        : amount * FX_RATES.EURUSD;

  if (toCurrency === "USD") return usdAmount;
  if (toCurrency === "NGN") return usdAmount / FX_RATES.NGNUSD;
  if (toCurrency === "EUR") return usdAmount / FX_RATES.EURUSD;
  return usdAmount;
}

export default function FxhbDeposit() {
  const pageRef = useRef(null);
  const { session } = useAuth();
  const [wallet, setWallet] = useState({
    provider: "fxhb_wallet",
    assetCount: 0,
    balances: [],
  });
  const [prices] = useState({
    BTC: 69050,
    ETH: 3195,
    SOL: 182,
    BNB: 605,
    USDT: 1,
  });
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [form, setForm] = useState({
    method: "bank_transfer",
    fiatCurrency: "NGN",
    fiatAmount: "5000",
    asset: "USDT",
  });

  usePremiumMotion(pageRef);

  useEffect(() => {
    if (!session?.userId) return undefined;

    fetchFxhbWallet(session)
      .then(setWallet)
      .catch(() => {});

    return undefined;
  }, [session]);

  function notify(message, kind = "ok") {
    setToast({ message, kind });
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(null), 2400);
  }

  const fundingReference = useMemo(() => {
    const shortId = String(session?.userId || "guest")
      .slice(0, 8)
      .toUpperCase();
    return `FXHB-${shortId}-${form.asset}`;
  }, [form.asset, session]);

  const usdAmount = useMemo(() => {
    const amount = Number(form.fiatAmount || 0);
    if (!Number.isFinite(amount) || amount <= 0) return 0;
    if (form.fiatCurrency === "USD") return amount;
    if (form.fiatCurrency === "NGN") return amount * FX_RATES.NGNUSD;
    if (form.fiatCurrency === "EUR") return amount * FX_RATES.EURUSD;
    return amount;
  }, [form.fiatAmount, form.fiatCurrency]);

  const creditedAmount = useMemo(() => {
    const fiatAmount = Number(form.fiatAmount || 0);
    if (!Number.isFinite(fiatAmount) || fiatAmount <= 0) return "0";

    if (["NGN", "USD", "EUR"].includes(form.asset)) {
      return roundAmount(
        convertFiatAmount(fiatAmount, form.fiatCurrency, form.asset),
        2,
      );
    }

    const assetPrice = prices[form.asset] || 1;
    if (!usdAmount || !assetPrice) return "0";
    if (form.asset === "USDT") return roundAmount(usdAmount, 2);
    return roundAmount(usdAmount / assetPrice);
  }, [form.asset, form.fiatAmount, form.fiatCurrency, prices, usdAmount]);

  async function refreshWallet() {
    if (!session?.userId) return;
    const next = await fetchFxhbWallet(session);
    setWallet(next);
  }

  async function submitDeposit() {
    try {
      setBusy(true);
      await depositFxhbWallet(session, {
        asset: form.asset,
        amount: creditedAmount,
      });
      await refreshWallet();

      const nextReceipt = {
        method:
          PAYMENT_METHODS.find((item) => item.id === form.method)?.title ||
          "Deposit",
        fiatAmount: `${form.fiatCurrency} ${form.fiatAmount}`,
        creditedAmount: `${creditedAmount} ${form.asset}`,
        reference: fundingReference,
        createdAt: new Date().toLocaleString(),
      };

      setReceipt(nextReceipt);
      notify("FXHB wallet deposit created successfully.", "ok");
    } catch (error) {
      notify(
        error?.message || "Could not create the FXHB wallet deposit.",
        "bad",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="tvDash">
      <main className="tvMain tvMain--fxhbDeposit pgShell" ref={pageRef}>
        <section className="fdHero tvPanel pgHero" data-premium-hero>
          <div>
            <div className="fdEyebrow">FXHB Wallet</div>
            <h1 className="fdTitle">Top Up Your FXHB Wallet</h1>
            <p className="fdSub">
              Use your FXHB funding details to add funds to your internal
              wallet, generate a funding reference, and credit your balance
              before buying or exchanging assets.
            </p>
          </div>
          <div className="fdHeroActions">
            <Link className="fdBtn fdBtn--ghost" to="/wallet-services">
              Open Wallet Services
            </Link>
          </div>
        </section>

        <section className="fdGrid">
          <article className="tvPanel fdPanel pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Deposit flow</h3>
              <span className="tvHint">Funding</span>
            </div>

            <div className="fdMethodGrid">
              {PAYMENT_METHODS.map((method) => (
                <button
                  key={method.id}
                  type="button"
                  className={`fdMethodCard pgCard ${form.method === method.id ? "active" : ""}`}
                  onClick={() =>
                    setForm((current) => ({ ...current, method: method.id }))
                  }
                >
                  <strong>{method.title}</strong>
                  <span>{method.note}</span>
                </button>
              ))}
            </div>

            <div className="fdForm">
              <label className="fdField">
                <span>Funding currency</span>
                <select
                  className="fdInput"
                  value={form.fiatCurrency}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      fiatCurrency: e.target.value,
                    }))
                  }
                >
                  <option value="NGN">NGN</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </label>

              <label className="fdField">
                <span>Deposit amount</span>
                <input
                  className="fdInput"
                  value={form.fiatAmount}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      fiatAmount: e.target.value,
                    }))
                  }
                  placeholder="5000"
                />
              </label>

              <label className="fdField">
                <span>Credit asset</span>
                <select
                  className="fdInput"
                  value={form.asset}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      asset: e.target.value,
                    }))
                  }
                >
                  {CREDIT_ASSETS.map((asset) => (
                    <option key={asset} value={asset}>
                      {asset}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="fdSummaryCard pgCard">
              <div className="fdSummaryRow">
                <span>Funding reference</span>
                <strong>{fundingReference}</strong>
              </div>
              <div className="fdSummaryRow">
                <span>Estimated credit</span>
                <strong>
                  {creditedAmount} {form.asset}
                </strong>
              </div>
              <div className="fdSummaryRow">
                <span>Deposit route</span>
                <strong>
                  {
                    PAYMENT_METHODS.find((item) => item.id === form.method)
                      ?.title
                  }
                </strong>
              </div>
            </div>

            <div className="fdInlineNote">
              FXHB uses your funding reference to match incoming money to your
              wallet before the selected asset is credited.
            </div>

            <button
              className="fdBtn fdBtn--primary"
              type="button"
              onClick={submitDeposit}
              disabled={busy}
            >
              {busy ? "Processing Payment..." : "Confirm Payment"}
            </button>
          </article>

          <aside className="fdSide">
            <article className="tvPanel fdPanel pgCard" data-premium-card>
              <div className="tvPanelTop">
                <h3 className="tvPanelTitle">Funding details</h3>
                <span className="tvHint">FXHB</span>
              </div>

              <div className="fdDetailsCard pgCard">
                <div className="fdSummaryRow">
                  <span>Beneficiary</span>
                  <strong>FXHB Client Wallets Ltd</strong>
                </div>
                <div className="fdSummaryRow">
                  <span>Bank</span>
                  <strong>FXHB Settlement Bank</strong>
                </div>
                <div className="fdSummaryRow">
                  <span>Bank code</span>
                  <strong>058</strong>
                </div>
                <div className="fdSummaryRow">
                  <span>Account number</span>
                  <strong>0123456789</strong>
                </div>
                <div className="fdSummaryRow">
                  <span>Reference</span>
                  <strong>{fundingReference}</strong>
                </div>
              </div>

              <div className="fdChecklist">
                <div className="fdCheckItem">
                  Use the generated FXHB funding reference exactly as shown.
                </div>
                <div className="fdCheckItem">
                  Choose the asset you want credited before sending funds.
                </div>
                <div className="fdCheckItem">
                  After funding, use Wallet Services to exchange or buy
                  on-platform.
                </div>
              </div>
            </article>

            <article className="tvPanel fdPanel pgCard" data-premium-card>
              <div className="tvPanelTop">
                <h3 className="tvPanelTitle">Current FXHB balances</h3>
                <span className="tvHint">{wallet.assetCount} assets</span>
              </div>

              <div className="fdBalances">
                {wallet.balances.length ? (
                  wallet.balances.map((item) => (
                    <div className="fdBalanceRow pgCard" key={item.asset}>
                      <div>
                        <strong>{item.asset}</strong>
                        <span>Available</span>
                      </div>
                      <strong>{item.balance}</strong>
                    </div>
                  ))
                ) : (
                  <div className="fdEmpty">No FXHB wallet balances yet.</div>
                )}
              </div>
            </article>

            {receipt ? (
              <article
                className="tvPanel fdPanel fdPanel--success pgCard"
                data-premium-card
              >
                <div className="tvPanelTop">
                  <h3 className="tvPanelTitle">Deposit created</h3>
                  <span className="tvHint">Success</span>
                </div>

                <div className="fdReceipt pgCard">
                  <div className="fdSummaryRow">
                    <span>Method</span>
                    <strong>{receipt.method}</strong>
                  </div>
                  <div className="fdSummaryRow">
                    <span>Funding amount</span>
                    <strong>{receipt.fiatAmount}</strong>
                  </div>
                  <div className="fdSummaryRow">
                    <span>Wallet credit</span>
                    <strong>{receipt.creditedAmount}</strong>
                  </div>
                  <div className="fdSummaryRow">
                    <span>Reference</span>
                    <strong>{receipt.reference}</strong>
                  </div>
                  <div className="fdSummaryRow">
                    <span>Created</span>
                    <strong>{receipt.createdAt}</strong>
                  </div>
                </div>
              </article>
            ) : null}
          </aside>
        </section>

        {toast ? (
          <div className={`fdToast ${toast.kind}`}>{toast.message}</div>
        ) : null}
      </main>
    </div>
  );
}
