import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./PremiumServices.css";

import { useAuth } from "../../auth/AuthProvider";
import { usePremiumMotion } from "../../hooks/usePremiumMotion";
import { isPremiumSession } from "../../utils/access";
import { getConnections, subscribeConnections } from "../../utils/integrationStore";
import { fetchFxhbWallet } from "../../utils/tradingApi";

const recentTransfers = [
  { to: "FXHB-USER-2041", network: "ERC-20", amount: "250 USDT", status: "Completed" },
  { to: "FXHB-USER-8830", network: "BTC", amount: "0.015 BTC", status: "Pending review" },
];

const linkedChains = [
  { chain: "Bitcoin", wallet: "bc1q...8f2a", status: "Synced" },
  { chain: "Ethereum", wallet: "0x7FA2...19C8", status: "Connected" },
  { chain: "Solana", wallet: "6xTq...prD1", status: "Ready" },
];

const transferTabs = ["send", "transfer", "receive"];

export default function PremiumServices() {
  const pageRef = useRef(null);
  const { session } = useAuth();
  const premium = isPremiumSession(session);
  const [toast, setToast] = useState(null);
  const [connections, setConnections] = useState(() => getConnections());
  const [wallet, setWallet] = useState({ provider: "fxhb_wallet", assetCount: 0, balances: [] });
  const [activeTab, setActiveTab] = useState("send");
  const [sendForm, setSendForm] = useState({
    fromWallet: "FXHB Wallet",
    toAddress: "",
    asset: "USDT",
    amount: "",
  });
  const [transferForm, setTransferForm] = useState({
    fromExchange: "",
    toWallet: "",
  });
  const [receiveForm, setReceiveForm] = useState({
    wallet: "",
  });

  usePremiumMotion(pageRef);

  const binanceConnected = Boolean(connections.providers["Binance Spot"]?.connected);
  const connectedProviderName = Object.entries(connections.providers || {}).find(([, value]) => value?.connected)?.[0] || null;
  const connectedProviderAddress = connectedProviderName
    ? connections.providers[connectedProviderName]?.address || ""
    : "";
  const availableAssets = useMemo(
    () => (wallet.balances.length ? wallet.balances.map((item) => item.asset) : ["USDT", "BTC", "ETH", "SOL"]),
    [wallet.balances],
  );
  const selectedSendAsset = availableAssets.includes(sendForm.asset)
    ? sendForm.asset
    : availableAssets[0] || "USDT";
  const selectedTransferExchange = transferForm.fromExchange || "Binance Spot";
  const selectedTransferWallet = transferForm.toWallet || connectedProviderAddress || connectedProviderName || "";
  const selectedReceiveWallet = receiveForm.wallet || connectedProviderName || "FXHB Wallet";

  useEffect(() => subscribeConnections(() => setConnections(getConnections())), []);

  useEffect(() => {
    if (!premium || !session?.userId) return undefined;

    fetchFxhbWallet(session)
      .then(setWallet)
      .catch(() => {});

    return undefined;
  }, [premium, session]);

  function notify(message, kind = "ok") {
    setToast({ message, kind });
    window.clearTimeout(notify._t);
    notify._t = window.setTimeout(() => setToast(null), 2600);
  }

  function submitSend() {
    if (!connectedProviderName) {
      notify("Connect a wallet first before sending.", "bad");
      return;
    }
    if (!sendForm.toAddress || !sendForm.amount) {
      notify("Enter a destination address and amount.", "bad");
      return;
    }
    notify(`Send request created for ${sendForm.amount} ${sendForm.asset}`, "ok");
  }

  function submitTransfer() {
    if (!connectedProviderName) {
      notify("Connect a wallet first before transferring.", "bad");
      return;
    }
    notify(`Transfer route prepared from ${transferForm.fromExchange || "exchange"} to ${connectedProviderName}`, "ok");
  }

  function submitReceive() {
    if (!connectedProviderName) {
      notify("Connect a wallet first to receive crypto.", "bad");
      return;
    }
    notify(`Receive route opened for ${receiveForm.wallet || connectedProviderName}`, "ok");
  }

  return (
    <div className="tvDash">
      <main className="tvMain tvMain--premiumServices pgShell" ref={pageRef}>
        <section className="psHeader tvPanel pgHero" data-premium-hero>
          <div>
            <div className="psEyebrow">Premium Services</div>
            <h1 className="psTitle">Premium wallet and connection tools</h1>
            <p className="psSub">
              Premium members can fund the FXHB wallet, review connected account status, manage
              peer transfer requests, and link blockchain wallets. Trading is not available on the site.
            </p>
          </div>
          <div className="psHeaderBadge">{premium ? "Premium access" : "Upgrade required"}</div>
        </section>

        {!premium ? (
          <section className="psUpgrade tvPanel pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Premium only</h3>
              <span className="tvHint">Locked</span>
            </div>
            <p className="psUpgradeText">
              Upgrade the account to Premium to unlock FXHB wallet funding tools, peer transfer
              requests, and blockchain wallet linking.
            </p>
            <Link className="psBtn psBtn--primary psBtn--link" to="/upgrade">
              Upgrade to Premium
            </Link>
          </section>
        ) : (
          <section className="psGrid">
            <article className="tvPanel psPanel pgCard" data-premium-card>
              <div className="tvPanelTop">
                <h3 className="tvPanelTitle">Connected Account Status</h3>
                <span className="tvHint">{binanceConnected ? "Connected" : "Not connected"}</span>
              </div>

              <div className="psActionGrid">
                <div className="psMiniCard pgCard">
                  <span>Connected provider</span>
                  <strong>{connectedProviderName || "No provider linked"}</strong>
                </div>
                <div className="psMiniCard pgCard">
                  <span>Site trading</span>
                  <strong>Disabled</strong>
                </div>
                <div className="psMiniCard pgCard">
                  <span>Wallet actions</span>
                  <strong>Funding and balance visibility only</strong>
                </div>
              </div>

              <div className="psInlineNote">
                {binanceConnected
                  ? "A connected crypto account can sync balances into the dashboard, but users cannot trade through the site."
                  : connectedProviderName
                    ? `${connectedProviderName} is linked for wallet visibility and connection checks.`
                    : "Connect Binance, MetaMask, Trust Wallet, or Coinbase from the header if you want the site to display linked account status."}
              </div>
            </article>

            <section className="psTransferShell" data-premium-card>

              <article className="psTransferStage pgCard">
                <div className="psTransferTop">
                  <h3>Transfer</h3>
                  <div className="psTransferSearch">
                    <input type="text" placeholder="Search for a token..." />
                  </div>
                  
                </div>

                <div className="psTransferCard pgCard">
                  <div className="psTransferTabs">
                    {transferTabs.map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        className={activeTab === tab ? "active" : ""}
                        onClick={() => setActiveTab(tab)}
                      >
                        {tab === "send" ? "Send" : tab === "transfer" ? "Transfer" : "Receive"}
                      </button>
                    ))}
                  </div>

                  {activeTab === "send" ? (
                    <div className="psTransferForm">
                      <label className="psField">
                        <span>Send from</span>
                        <select
                          className="psInput"
                          value={sendForm.fromWallet}
                          onChange={(e) => setSendForm((prev) => ({ ...prev, fromWallet: e.target.value }))}
                        >
                          <option>FXHB Wallet</option>
                          {connectedProviderName ? <option>{connectedProviderName}</option> : null}
                        </select>
                      </label>
                      <label className="psField">
                        <span>Send to</span>
                        <input
                          className="psInput"
                          value={sendForm.toAddress}
                          onChange={(e) => setSendForm((prev) => ({ ...prev, toAddress: e.target.value }))}
                          placeholder="Enter public address (0x) or wallet name"
                        />
                      </label>
                      <label className="psField">
                        <span>Asset</span>
                        <select
                          className="psInput"
                          value={selectedSendAsset}
                          onChange={(e) => setSendForm((prev) => ({ ...prev, asset: e.target.value }))}
                        >
                          {availableAssets.map((asset) => (
                            <option key={asset}>{asset}</option>
                          ))}
                        </select>
                      </label>
                      <label className="psField">
                        <span>Amount</span>
                        <input
                          className="psInput"
                          value={sendForm.amount}
                          onChange={(e) => setSendForm((prev) => ({ ...prev, amount: e.target.value }))}
                          placeholder="0.00"
                        />
                      </label>
                      <button className="psTransferAction" type="button" onClick={submitSend}>
                        {connectedProviderName ? "Send request" : "Connect wallet"}
                      </button>
                    </div>
                  ) : null}

                  {activeTab === "transfer" ? (
                    <div className="psTransferForm">
                      <label className="psField">
                        <span>Transfer from</span>
                        <select
                          className="psInput"
                          value={selectedTransferExchange}
                          onChange={(e) => setTransferForm((prev) => ({ ...prev, fromExchange: e.target.value }))}
                        >
                          <option value="">Select an exchange</option>
                          <option>Binance Spot</option>
                          <option>Coinbase</option>
                          <option>Trust Wallet</option>
                          <option>MetaMask</option>
                        </select>
                      </label>
                      <label className="psField">
                        <span>Transfer to</span>
                        <input
                          className="psInput"
                          value={selectedTransferWallet}
                          onChange={(e) => setTransferForm((prev) => ({ ...prev, toWallet: e.target.value }))}
                          placeholder="Connected wallet destination"
                        />
                      </label>
                      <button className="psTransferAction psTransferAction--muted" type="button" onClick={submitTransfer}>
                        {connectedProviderName ? "Transfer" : "Connect wallet"}
                      </button>
                    </div>
                  ) : null}

                  {activeTab === "receive" ? (
                    <div className="psTransferForm">
                      <label className="psField">
                        <span>Receive to</span>
                        <select
                          className="psInput"
                          value={selectedReceiveWallet}
                          onChange={(e) => setReceiveForm((prev) => ({ ...prev, wallet: e.target.value }))}
                        >
                          <option value="">Select wallet</option>
                          {connectedProviderName ? <option>{connectedProviderName}</option> : null}
                          <option>FXHB Wallet</option>
                        </select>
                      </label>
                      <button className="psTransferAction" type="button" onClick={submitReceive}>
                        {connectedProviderName ? "Open receive route" : "Connect wallet"}
                      </button>
                    </div>
                  ) : null}
                </div>
              </article>

              <aside className="psTransferDock pgCard">
                <div className="psTransferDockTop">
                  <strong>{connectedProviderName || "Wallet"}</strong>
                  <span>{connectedProviderAddress || "No address linked"}</span>
                </div>

                <div className="psTransferFundCard pgCard">
                  <div className="psTransferFundArt" aria-hidden="true" />
                  <strong>Fund your wallet</strong>
                  <span>Get your wallet ready for transfers and deposits from FXHB.</span>
                  <Link className="psBtn psBtn--primary psBtn--link" to="/fxhb-wallet/deposit">
                    Add funds
                  </Link>
                </div>

                <div className="psTransferQuickGrid">
                  <button type="button" className={activeTab === "send" ? "active" : ""} onClick={() => setActiveTab("send")}>Send</button>
                  <button type="button" className={activeTab === "transfer" ? "active" : ""} onClick={() => setActiveTab("transfer")}>Transfer</button>
                  <button type="button" className={activeTab === "receive" ? "active" : ""} onClick={() => setActiveTab("receive")}>Receive</button>
                </div>

                <div className="psList">
                  {wallet.balances.length ? wallet.balances.map((item) => (
                    <div className="psListRow" key={item.asset}>
                      <div>
                        <strong>{item.asset}</strong>
                        <span>Available in FXHB wallet</span>
                      </div>
                      <span className="sg2Badge">{item.balance}</span>
                    </div>
                  )) : (
                    <div className="psEmpty">No FXHB wallet balances yet.</div>
                  )}
                </div>

                <div className="psList">
                  {recentTransfers.map((transfer) => (
                    <div className="psListRow" key={`${transfer.to}-${transfer.amount}`}>
                      <div>
                        <strong>{transfer.to}</strong>
                        <span>{transfer.network} • {transfer.amount}</span>
                      </div>
                      <span className="sg2Badge">{transfer.status}</span>
                    </div>
                  ))}
                </div>

                <div className="psList">
                  {linkedChains.map((item) => (
                    <div className="psListRow" key={item.chain}>
                      <div>
                        <strong>{item.chain}</strong>
                        <span>{item.wallet}</span>
                      </div>
                      <span className="sg2Badge">{item.status}</span>
                    </div>
                  ))}
                </div>
              </aside>
            </section>
          </section>
        )}
        {toast ? <div className={`psToast ${toast.kind}`}>{toast.message}</div> : null}
      </main>
    </div>
  );
}
