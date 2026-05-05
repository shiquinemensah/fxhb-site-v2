import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { gsap } from "gsap";
import "./Dashboard.css";

import { useAuth } from "../../auth/AuthProvider";
import { usePremiumMotion } from "../../hooks/usePremiumMotion";
import { resolveSubscriptionTier } from "../../utils/access";
import { fetchFxhbWallet } from "../../utils/tradingApi";
import {
  getBinanceWallet,
  getConnections,
  subscribeConnections,
  syncBinanceConnection,
  syncWalletProviderBalance,
} from "../../utils/integrationStore";

const premiumSubscriptions = [
  {
    name: "Premium Subscription",
    tier: "Premium",
    status: "Active",
    expiration: "14 Jun 2026",
    description:
      "Priority account support, market analytics, and premium wallet and content tools.",
    theme: "premium",
  },
  {
    name: "Basic Subscription",
    tier: "Basic",
    status: "Standby",
    expiration: "Available on downgrade",
    description:
      "Core dashboard access, wallet visibility, and service monitoring.",
    theme: "basic",
  },
];

const basicSubscriptions = [
  {
    name: "Basic Subscription",
    tier: "Basic",
    status: "Active",
    expiration: "14 Jun 2026",
    description:
      "Core dashboard access, wallet visibility, and service monitoring.",
    theme: "basic",
  },
  {
    name: "Premium Subscription",
    tier: "Premium",
    status: "Upgrade available",
    expiration: "Unlock on upgrade",
    description:
      "Add premium trading routes, paid services, and advanced wallet tools.",
    theme: "premium",
  },
];

const paidServices = [
  {
    name: "Managed Portfolio Signals",
    price: "$249/mo",
    renewal: "Renews 14 Apr 2026",
  },
  {
    name: "Private Market Briefings",
    price: "$599/mo",
    renewal: "Renews 02 Apr 2026",
  },
  {
    name: "Tax Reporting Suite",
    price: "$89/mo",
    renewal: "Renews 19 Apr 2026",
  },
];

const topUpSteps = [
  "Transfer funds by bank transfer to your dedicated funding reference.",
  "See live fiat-to-crypto conversion before confirming your order.",
  "Review available crypto inventory in your wallet before buying.",
];

const basicFeatures = [
  "Account overview and active subscription visibility",
  "Wallet holdings and blockchain ID reference",
  "Bank transfer top-up flow with conversion preview",
];

const premiumLockedFeatures = [
  "Paid services management and renewals",
  "Premium wallet tools and private service access",
  "Advanced account linking and support routes",
];

const premiumHeroMessages = [
  "Manage subscriptions, stay on top of renewals, and review all paid services from a single premium account dashboard designed for clarity and control.",
  "Track FXHB wallet balances, connected crypto accounts, and real-time account status from one convenient place across your workspace.",
  "Unlock premium wallet tools, access member services, and gain deeper visibility into your account activity throughout the FXHB platform.",
];

const basicHeroMessages = [
  "Review your Basic subscription, account status, and current wallet visibility from one clear dashboard.",
  "Follow FXHB wallet balances, bank-transfer top-up access, and your connected account status with ease.",
  "Upgrade when you are ready to unlock premium tools, paid services, and advanced linked-wallet access.",
];

function SubscriptionSection({ subscriptions, isBasic }) {
  return (
    <article className="accountPanel tvPanel pgCard" data-premium-card>
      <div className="accountPanelHead tvPanelTop">
        <div>
          <span className="accountSectionTag">Subscriptions</span>
          <h2>
            {isBasic ? "Your Basic access plan" : "Premium and Basic plans"}
          </h2>
        </div>
        <Link
          className="accountBtn accountBtn--small accountBtn--link"
          to="/upgrade"
        >
          {isBasic ? "Upgrade Plan" : "Upgrade or Renew"}
        </Link>
      </div>

      <div className="subscriptionGrid">
        {subscriptions.map((subscription) => (
          <article
            key={subscription.name}
            className={`subscriptionCard tvCard pgCard subscriptionCard--${subscription.theme}`}
          >
            <div className="subscriptionTop">
              <div>
                <h3>{subscription.name}</h3>
                <p>{subscription.description}</p>
              </div>
              <span
                className={`subscriptionTier ${
                  subscription.tier.toLowerCase() === "premium"
                    ? "subscriptionTier--premium"
                    : "subscriptionTier--basic"
                }`}
              >
                {subscription.tier}
              </span>
            </div>

            <div className="subscriptionMeta">
              <div className="pgCard">
                <span>Status</span>
                <strong>{subscription.status}</strong>
              </div>
              <div className="pgCard">
                <span>Expiration</span>
                <strong>{subscription.expiration}</strong>
              </div>
            </div>
          </article>
        ))}
      </div>
    </article>
  );
}

function WalletSection({ fxhbAssets, connectedAssets, isConnected }) {
  return (
    <article className="accountPanel tvPanel pgCard" data-premium-card>
      <div className="accountPanelHead tvPanelTop">
        <div>
          <span className="accountSectionTag">Wallet Holdings</span>
          <h2>FXHB account and connected wallets</h2>
        </div>
        <div
          className={`accountStatusPill ${isConnected ? "accountStatusPill--live" : ""}`}
        >
          {isConnected ? "Crypto account connected" : "Not connected"}
        </div>
      </div>

      <div className="walletBlock">
        <div className="walletBlockHead">
          <strong>FXHB Account</strong>
          <span>{fxhbAssets.length ? "Live balance" : "0 NGN"}</span>
        </div>
        <div className="assetList">
          {fxhbAssets.map((item) => (
            <div className="assetRow pgCard" key={item.asset}>
              <div>
                <strong>{item.asset}</strong>
                <span>{item.availability}</span>
              </div>
              <div className="assetRowRight">
                <strong>{item.balance}</strong>
                <span>{item.value}</span>
              </div>
            </div>
          ))}
          {!fxhbAssets.length ? (
            <div className="assetEmpty pgCard">
              <strong>FXHB balance: 0 NGN</strong>
              <span>No funds deposited into the FXHB wallet yet.</span>
            </div>
          ) : null}
        </div>
      </div>

      <div className="walletBlock">
        <div className="walletBlockHead">
          <strong>Connected Crypto Account</strong>
          <span>{isConnected ? "Live sync" : "Not connected"}</span>
        </div>
        <div className="assetList">
          {connectedAssets.map((item) => (
            <div className="assetRow pgCard" key={item.asset}>
              <div>
                <strong>{item.asset}</strong>
                <span>{item.availability}</span>
              </div>
              <div className="assetRowRight">
                <strong>{item.balance}</strong>
                <span>{item.value}</span>
              </div>
            </div>
          ))}
          {!connectedAssets.length ? (
            <div className="assetEmpty pgCard">
              <strong>Not connected</strong>
              <span>
                No crypto or trading account is connected to this dashboard.
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function ConnectionStrip({ connections, userName }) {
  const connectionEntries = [
    { label: "MetaMask", key: "MetaMask" },
    { label: "Trust Wallet", key: "Trust Wallet" },
    { label: "Binance", key: "Binance Spot" },
    { label: "Coinbase", key: "Coinbase" },
  ];

  const activeConnection = connectionEntries.find(
    (item) => connections.providers?.[item.key]?.connected,
  );

  return (
    <div className="accountConnectionBlock">
      <div className="accountConnectionStatus">
        <div
          className={`accountConnectionTag ${activeConnection ? "accountConnectionTag--connected" : "accountConnectionTag--disconnected"}`}
        >
          <span className="accountConnectionDot" />
          {activeConnection ? `${activeConnection.label} Connected` : "Not connected"}
        </div>
      </div>

      <div className="accountConnectionLine">{String(userName || "USER").toUpperCase()}</div>
      <div className="accountConnectionMeta">
        {activeConnection
          ? `Currently connected to ${activeConnection.label}`
          : "No wallet or exchange is connected yet"}
      </div>
    </div>
  );
}

function TopUpSection({ fxhbBalanceLabel }) {
  return (
    <article
      className="accountPanel accountPanel--accent tvPanel pgCard"
      data-premium-card
    >
      <div className="accountPanelHead tvPanelTop">
        <div>
          <span className="accountSectionTag">Buying Flow</span>
          <h2>Top up by bank transfer</h2>
        </div>
      </div>

      <div className="topUpCard">
        <div className="topUpSummary">
          <div className="pgCard">
            <span>FXHB Balance</span>
            <strong>{fxhbBalanceLabel}</strong>
          </div>
          <div className="pgCard">
            <span>Estimated BTC</span>
            <strong>0.1448 BTC</strong>
          </div>
        </div>

        <div className="topUpConversion pgCard">
          <span>Conversion Preview</span>
          <strong>
            NGN or USD funding converts into your selected wallet asset
          </strong>
          <p>
            Crypto availability is checked after your FXHB wallet receives the
            deposit.
          </p>
        </div>

        <div className="topUpSteps">
          {topUpSteps.map((step) => (
            <div className="topUpStep pgCard" key={step}>
              {step}
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

function PremiumDashboard({
  fxhbAssets,
  connectedAssets,
  isConnected,
  fxhbBalanceLabel,
}) {
  return (
    <section className="accountGrid">
      <div className="accountMainColumn">
        <SubscriptionSection
          subscriptions={premiumSubscriptions}
          isBasic={false}
        />

        <article className="accountPanel tvPanel pgCard" data-premium-card>
          <div className="accountPanelHead tvPanelTop">
            <div>
              <span className="accountSectionTag">Payments & Services</span>
              <h2>Renewals and customer-paid services</h2>
            </div>
            <Link
              className="accountBtn accountBtn--primary accountBtn--link"
              to="/settings"
            >
              Renew Now
            </Link>
          </div>

          <div className="serviceList">
            {paidServices.map((service) => (
              <div className="serviceRow pgCard" key={service.name}>
                <div>
                  <strong>{service.name}</strong>
                  <span>{service.renewal}</span>
                </div>
                <div className="serviceRowRight">
                  <strong>{service.price}</strong>
                  <Link
                    className="accountBtn accountBtn--small accountBtn--link"
                    to="/settings"
                  >
                    Renewal
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </article>

        <article className="accountPanel tvPanel pgCard" data-premium-card>
          <div className="accountPanelHead tvPanelTop">
            <div>
              <span className="accountSectionTag">Premium Wallet Tools</span>
              <h2>Funding, transfer, and blockchain tools</h2>
            </div>
            <div className="accountHeroActions">
              <Link
                className="accountBtn accountBtn--small accountBtn--link"
                to="/fxhb-wallet/deposit"
              >
                Fund FXHB Wallet
              </Link>
              <Link
                className="accountBtn accountBtn--small accountBtn--link"
                to="/wallet-services"
              >
                Open Wallet Services
              </Link>
            </div>
          </div>

          <div className="accessList">
            <div className="accessRow accessRow--allowed pgCard">
              <strong>Fund the FXHB wallet and review credited balances</strong>
              <span>Enabled</span>
            </div>
            <div className="accessRow accessRow--allowed pgCard">
              <strong>Peer-to-peer transfers between customer accounts</strong>
              <span>Coming Soon</span>
            </div>
            <div className="accessRow accessRow--allowed pgCard">
              <strong>
                Link blockchain wallets and sync balances to the website
              </strong>
              <span>Enabled</span>
            </div>
          </div>
        </article>
      </div>

      <aside className="accountSideColumn">
        <WalletSection
          fxhbAssets={fxhbAssets}
          connectedAssets={connectedAssets}
          isConnected={isConnected}
        />
        <TopUpSection fxhbBalanceLabel={fxhbBalanceLabel} />
      </aside>
    </section>
  );
}

function BasicDashboard({
  fxhbAssets,
  connectedAssets,
  isConnected,
  fxhbBalanceLabel,
}) {
  return (
    <section className="accountGrid">
      <div className="accountMainColumn">
        <SubscriptionSection
          subscriptions={basicSubscriptions}
          isBasic={true}
        />

        <article className="accountPanel tvPanel pgCard" data-premium-card>
          <div className="accountPanelHead tvPanelTop">
            <div>
              <span className="accountSectionTag">Basic Access</span>
              <h2>What is included in Basic</h2>
            </div>
            <div className="accountStatusPill">Basic plan</div>
          </div>

          <div className="accessList">
            {basicFeatures.map((feature) => (
              <div
                className="accessRow accessRow--allowed pgCard"
                key={feature}
              >
                <strong>{feature}</strong>
                <span>Included</span>
              </div>
            ))}
          </div>
        </article>

        <article
          className="accountPanel tvPanel pgCard accountPanel--locked"
          data-premium-card
        >
          <div className="accountPanelHead tvPanelTop">
            <div>
              <span className="accountSectionTag">Premium Only</span>
              <h2>Upgrade to unlock more tools</h2>
            </div>
            <Link
              className="accountBtn accountBtn--ghost accountBtn--link"
              to="/upgrade"
            >
              Upgrade to Premium
            </Link>
          </div>

          <div className="accessList">
            {premiumLockedFeatures.map((feature) => (
              <div className="accessRow accessRow--locked pgCard" key={feature}>
                <strong>{feature}</strong>
                <span>Locked</span>
              </div>
            ))}
            <div className="accessRow accessRow--locked pgCard">
              <strong>
                Premium wallet funding, peer transfer, and blockchain wallet
                linking
              </strong>
              <span>Locked</span>
            </div>
          </div>
        </article>
      </div>

      <aside className="accountSideColumn">
        <WalletSection
          fxhbAssets={fxhbAssets}
          connectedAssets={connectedAssets}
          isConnected={isConnected}
        />
        <TopUpSection fxhbBalanceLabel={fxhbBalanceLabel} />
      </aside>
    </section>
  );
}

export default function Dashboard() {
  const pageRef = useRef(null);
  const heroMessageRef = useRef(null);
  const { session } = useAuth();
  const [connections, setConnections] = useState(() => getConnections());
  const [liveWallet, setLiveWallet] = useState(null);
  const [fxhbWallet, setFxhbWallet] = useState(null);
  const [heroMessageIndex, setHeroMessageIndex] = useState(0);

  usePremiumMotion(pageRef);

  const userName = useMemo(
    () => session?.name || session?.email || "User",
    [session],
  );
  const avatarUrl = useMemo(() => session?.avatarUrl || "", [session]);

  const initials = useMemo(() => {
    const source = session?.name || session?.email || "U";
    return source
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");
  }, [session]);

  const tier = useMemo(() => resolveSubscriptionTier(session), [session]);
  const isBasic = tier === "basic";
  const isBinanceConnected = connections.providers["Binance Spot"]?.connected;
  const isWalletProviderConnected = ["MetaMask", "Trust Wallet", "Coinbase"].some(
    (provider) => connections.providers?.[provider]?.connected,
  );
  const activeProviderKey = useMemo(
    () => Object.entries(connections.providers || {}).find(([, value]) => value?.connected)?.[0] || null,
    [connections]
  );

  useEffect(
    () => subscribeConnections(() => setConnections(getConnections())),
    [],
  );

  useEffect(() => {
    if (!session?.userId) return undefined;
    syncBinanceConnection(session).catch(() => {});
    fetchFxhbWallet(session)
      .then(setFxhbWallet)
      .catch(() =>
        setFxhbWallet({ provider: "fxhb_wallet", assetCount: 0, balances: [] }),
      );
    return undefined;
  }, [session]);

  useEffect(() => {
    if (!activeProviderKey || activeProviderKey === "Binance Spot") return undefined;

    syncWalletProviderBalance(activeProviderKey)
      .then(() => setConnections(getConnections()))
      .catch(() => {});

    return undefined;
  }, [activeProviderKey]);

  useEffect(() => {
    if (!session?.userId || !isBinanceConnected) return undefined;

    let cancelled = false;

    getBinanceWallet(session)
      .then((data) => {
        if (!cancelled) setLiveWallet(data);
      })
      .catch(() => {
        if (!cancelled) setLiveWallet(null);
      });

    return () => {
      cancelled = true;
    };
  }, [isBinanceConnected, session]);

  const connectedAssets = useMemo(() => {
    if (isBinanceConnected && liveWallet?.balances?.length) {
      return liveWallet.balances.slice(0, 6).map((item) => ({
        asset: item.asset,
        balance: `${item.total} ${item.asset}`,
        value: `Free: ${item.free} | Locked: ${item.locked}`,
        availability: "Synced from Binance",
      }));
    }

    if (activeProviderKey && connections.providers?.[activeProviderKey]?.connected) {
      const provider = connections.providers[activeProviderKey];
      if (provider.balance) {
        return [
          {
            asset: provider.nativeAsset || "ETH",
            balance: `${provider.balance} ${provider.nativeAsset || "ETH"}`,
            value: provider.address || "Public wallet linked",
            availability: `Synced from ${activeProviderKey}`,
          },
        ];
      }
    }

    return [];
  }, [activeProviderKey, connections.providers, isBinanceConnected, liveWallet]);

  const fxhbAssets = useMemo(() => {
    if (!fxhbWallet?.balances?.length) return [];
    return fxhbWallet.balances.slice(0, 6).map((item) => ({
      asset: item.asset,
      balance: `${item.balance} ${item.asset}`,
      value:
        item.asset === "NGN"
          ? "Available in FXHB account"
          : "Held in FXHB wallet",
      availability: "FXHB balance",
    }));
  }, [fxhbWallet]);

  const fxhbNgnBalance = useMemo(() => {
    const ngnAsset = fxhbWallet?.balances?.find((item) => item.asset === "NGN");
    return ngnAsset?.balance || "0";
  }, [fxhbWallet]);

  const walletSummaryLabel = useMemo(() => {
    if (!isBinanceConnected && !isWalletProviderConnected) return `FXHB ${fxhbNgnBalance} NGN`;
    return `${connectedAssets.length} connected assets`;
  }, [connectedAssets.length, fxhbNgnBalance, isBinanceConnected, isWalletProviderConnected]);

  const heroMessages = useMemo(
    () => (isBasic ? basicHeroMessages : premiumHeroMessages),
    [isBasic],
  );
  const displayedHeroMessageIndex = heroMessageIndex % heroMessages.length;

  useEffect(() => {
    const node = heroMessageRef.current;
    if (!node) return undefined;

    gsap.fromTo(
      node,
      { opacity: 0 },
      { opacity: 1, duration: 0.55, ease: "power1.inOut" },
    );

    return undefined;
  }, [displayedHeroMessageIndex]);

  useEffect(() => {
    const node = heroMessageRef.current;
    if (!node || heroMessages.length <= 1) return undefined;

    const timer = window.setInterval(() => {
      gsap.to(node, {
        opacity: 0,
        duration: 0.45,
        ease: "power1.inOut",
        onComplete: () => {
          setHeroMessageIndex((current) => (current + 1) % heroMessages.length);
        },
      });
    }, 3000);

    return () => window.clearInterval(timer);
  }, [heroMessages]);

  return (
    <div className="tvDash">
      <main className="tvMain tvMain--dashboard pgShell" ref={pageRef}>
        <section className="accountHero tvPanel pgHero" data-premium-hero>
          <div className="accountHeroCopy">
            <span className="accountEyebrow">
              {isBasic ? "Basic Dashboard" : "Account Dashboard"}
            </span>
            <h1>
              {isBasic
                ? `FXHB Dashbaord : ${userName}`
                : `FXHB Premium Dashboard : ${userName}`}
            </h1>
            <div className="accountHeroSlider" aria-live="polite">
              <p ref={heroMessageRef} className="accountHeroSlide">
                {heroMessages[displayedHeroMessageIndex]}
              </p>
              <div className="accountHeroDots" aria-hidden="true">
                {heroMessages.map((message, index) => (
                  <span
                    key={message}
                    className={`accountHeroDot ${index === displayedHeroMessageIndex ? "is-active" : ""}`}
                  />
                ))}
              </div>
            </div>
            <div className="accountHeroActions">
              {isBasic ? (
                <Link
                  className="accountBtn accountBtn--primary accountBtn--link"
                  to="/upgrade"
                >
                  Upgrade to Premium
                </Link>
              ) : (
                <Link
                  className="accountBtn accountBtn--primary accountBtn--link"
                  to="/settings"
                >
                  Renew Services
                </Link>
              )}
              <Link
                className="accountBtn accountBtn--ghost accountBtn--link"
                to={isBasic ? "/upgrade" : "/fxhb-wallet/deposit"}
              >
                {isBasic ? "View Subscription" : "Fund FXHB Wallet"}
              </Link>
            </div>
          </div>

          <div className="accountIdentity tvCard pgCard" data-premium-card>
            <div className="accountAvatar">
              {avatarUrl ? (
                <img src={avatarUrl} alt="" className="accountAvatarImg" />
              ) : (
                initials || "U"
              )}
            </div>
            <div className="accountIdentityBody">
              <div className="accountIdentityValue">
                {activeProviderKey ? activeProviderKey.toUpperCase() : "Not connected"}
              </div>
              <div className="accountIdentityLabel">Personal Wallet</div>
            </div>
            <ConnectionStrip connections={connections} userName={userName} />
          </div>
        </section>

        <section className="accountStats" aria-label="Dashboard summary">
          <article
            className={`accountStatCard tvCard pgCard ${isBasic ? "accountStatCard--basic" : "accountStatCard--premium"}`}
            data-premium-card
          >
            <span className="accountStatLabel">Current Plan</span>
            <strong>{isBasic ? "Basic" : "Premium"}</strong>
            <small>
              {isBasic
                ? "Essential account and wallet access"
                : "Full trading, wallet, and service access"}
            </small>
          </article>

          <article
            className="accountStatCard tvCard pgCard accountStatCard--expiry"
            data-premium-card
          >
            <span className="accountStatLabel">Subscription Expiration</span>
            <strong>14 Jun 2026</strong>
            <small>Auto-renewal recommended before expiry</small>
          </article>

          <article
            className="accountStatCard tvCard pgCard accountStatCard--services"
            data-premium-card
          >
            <span className="accountStatLabel">Paid Services</span>
            <strong>{isBasic ? "Locked" : "3 Active"}</strong>
            <small>
              {isBasic
                ? "Upgrade required for paid service access"
                : "Visible and manageable from this dashboard"}
            </small>
          </article>

          <article
            className="accountStatCard tvCard pgCard accountStatCard--wallet"
            data-premium-card
          >
            <span className="accountStatLabel">Wallet Balance</span>
            <strong>{walletSummaryLabel}</strong>
            <small>
              {isBinanceConnected && liveWallet
                ? "Connected crypto account balances are reflected here"
                : isWalletProviderConnected && connectedAssets.length
                  ? "Connected wallet balances are reflected here"
                  : (
                    <>
                      No crypto account connected.
                      <br />
                      FXHB balance is {fxhbNgnBalance} NGN
                    </>
                  )}
            </small>
          </article>
        </section>

        {isBasic ? (
          <BasicDashboard
            fxhbAssets={fxhbAssets}
            connectedAssets={connectedAssets}
            isConnected={(isBinanceConnected && Boolean(liveWallet)) || Boolean(connectedAssets.length)}
            fxhbBalanceLabel={`${fxhbNgnBalance} NGN`}
          />
        ) : (
          <PremiumDashboard
            fxhbAssets={fxhbAssets}
            connectedAssets={connectedAssets}
            isConnected={(isBinanceConnected && Boolean(liveWallet)) || Boolean(connectedAssets.length)}
            fxhbBalanceLabel={`${fxhbNgnBalance} NGN`}
          />
        )}
      </main>
    </div>
  );
}
