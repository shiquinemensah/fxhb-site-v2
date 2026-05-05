import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./DashboardNews.css";

import PageBackButton from "../../components/PageBackButton/PageBackButton";
import { useAuth } from "../../auth/AuthProvider";
import { NEWS_POSTS } from "../../data/newsPosts";
import { usePremiumMotion } from "../../hooks/usePremiumMotion";
import { isPremiumSession } from "../../utils/access";
import { fetchBtcActivity } from "../../utils/marketApi";
import { getOwnerContent, subscribeOwnerContent } from "../../utils/contentStore";

function normalizeGenericNews(post) {
  return {
    id: post.id,
    title: post.title,
    summary: post.excerpt,
    body: post.content?.join(" ") || "",
    category: post.category,
    access: "free",
    recommended: false,
    published: true,
    imageUrl: "",
    videoUrl: "",
    fileUrl: "",
    createdAt: post.date,
    source: post.source,
    impact: post.impact,
    kind: "market",
  };
}

function formatPrice(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "0.00";
  return number.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatShortQty(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "0";
  return number.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 5,
  });
}

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "--:--";
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function DashboardNews() {
  const { session } = useAuth();
  const pageRef = useRef(null);
  const [content, setContent] = useState(() => getOwnerContent());
  const [activeItem, setActiveItem] = useState(null);
  const [btcActivity, setBtcActivity] = useState(null);
  const [marketError, setMarketError] = useState("");
  const premium = useMemo(() => isPremiumSession(session), [session]);

  usePremiumMotion(pageRef);

  useEffect(
    () => subscribeOwnerContent(() => setContent(getOwnerContent())),
    [],
  );

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await fetchBtcActivity();
        if (!active) return;
        setBtcActivity(data);
        setMarketError("");
      } catch (error) {
        if (!active) return;
        setMarketError(error?.message || "Live BTC activity is unavailable right now.");
      }
    }

    load();
    const timer = window.setInterval(load, 15000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const genericNews = useMemo(() => NEWS_POSTS.map(normalizeGenericNews), []);
  const ownerNews = useMemo(
    () => (content.news || []).filter((item) => item.published),
    [content.news],
  );
  const ownerVideos = useMemo(
    () => (content.videos || []).filter((item) => item.published),
    [content.videos],
  );
  const ownerBlogs = useMemo(
    () => (content.blogs || []).filter((item) => item.published),
    [content.blogs],
  );
  const ownerCourses = useMemo(
    () => (content.courses || []).filter((item) => item.published),
    [content.courses],
  );

  const recommendedNews = useMemo(
    () => ownerNews.filter((item) => item.recommended),
    [ownerNews],
  );

  const kpis = useMemo(
    () => ({
      ownerPosts: ownerNews.length,
      marketFeed: genericNews.length,
      videos: ownerVideos.length,
      membership: premium ? "Premium" : "Basic",
    }),
    [genericNews.length, ownerNews.length, ownerVideos.length, premium],
  );

  return (
    <div className="tvDash">
      <main className="tvMain tvMain--dashboardNews pgShell" ref={pageRef}>
        <PageBackButton fallback="/dashboard" label="Back to dashboard" />

        <section className="dnHero tvPanel pgHero" data-premium-hero>
          <div>
            <div className="dnEyebrow">News Desk</div>
            <h1 className="dnTitle">FXHB intelligence and live BTC activity</h1>
            <p className="dnSub">
              market desk and live BTC activity. Premium members also unlock
              FXHB news, recommendations, videos, and FXHB education.
            </p>
          </div>
          <div className="dnHeroActions">
            <span className={`dnBadge ${premium ? "premium" : "basic"}`}>
              {kpis.membership}
            </span>
            <Link className="dnUpgradeBtn" to={premium ? "/dashboard/education" : "/upgrade"}>
              {premium ? "Open education" : "Upgrade to Premium"}
            </Link>
          </div>
        </section>

        <section className="dnKpis">
          <article className="dnKpi tvCard pgCard" data-premium-card>
            <span>FXHB posts</span>
            <strong>{kpis.ownerPosts}</strong>
          </article>
          <article className="dnKpi tvCard pgCard" data-premium-card>
            <span>Market feed</span>
            <strong>{kpis.marketFeed}</strong>
          </article>
          <article className="dnKpi tvCard pgCard" data-premium-card>
            <span>Premium videos</span>
            <strong>{kpis.videos}</strong>
          </article>
          <article className="dnKpi tvCard pgCard" data-premium-card>
            <span>Access level</span>
            <strong>{kpis.membership}</strong>
          </article>
        </section>

        <section className="dnGrid">
          <article className="tvPanel dnPanel dnPanel--btc pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Live BTC Activity</h3>
              <span className="tvHint">Binance market feed</span>
            </div>

            {btcActivity ? (
              <>
                <div className="dnTickerStats">
                  <div className="dnTickerPrice">
                    <span>BTC/USDT</span>
                    <strong>${formatPrice(btcActivity.lastPrice)}</strong>
                  </div>
                  <div className={`dnTickerChange ${Number(btcActivity.priceChangePercent) >= 0 ? "up" : "down"}`}>
                    {Number(btcActivity.priceChangePercent) >= 0 ? "+" : ""}
                    {Number(btcActivity.priceChangePercent || 0).toFixed(2)}%
                  </div>
                </div>

                <div className="dnTickerMeta">
                  <div>
                    <span>24h high</span>
                    <b>${formatPrice(btcActivity.highPrice)}</b>
                  </div>
                  <div>
                    <span>24h low</span>
                    <b>${formatPrice(btcActivity.lowPrice)}</b>
                  </div>
                  <div>
                    <span>Trades</span>
                    <b>{Number(btcActivity.tradeCount || 0).toLocaleString()}</b>
                  </div>
                  <div>
                    <span>Last update</span>
                    <b>{formatTime(btcActivity.closeTime)}</b>
                  </div>
                </div>

                <div className="dnTrades">
                  {btcActivity.recentTrades?.map((trade) => (
                    <div className="dnTradeRow" key={trade.id}>
                      <div>
                        <strong>${formatPrice(trade.price)}</strong>
                        <span>{formatTime(trade.time)}</span>
                      </div>
                      <div className="dnTradeMeta">
                        <span>{formatShortQty(trade.quantity)} BTC</span>
                        <span className={trade.buyerMaker ? "down" : "up"}>
                          {trade.buyerMaker ? "Sell pressure" : "Buy pressure"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="dnEmpty">
                <strong>Loading BTC activity</strong>
                <span>{marketError || "Fetching the latest market activity now."}</span>
              </div>
            )}
          </article>

          <article className="tvPanel dnPanel dnPanel--owner pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">FXHB News</h3>
              <span className="tvHint">{premium ? "Premium desk" : "Preview locked"}</span>
            </div>

            <div className="dnCardList">
              {ownerNews.length ? (
                ownerNews.map((item) => {
                  const locked = !premium;

                  return (
                    <div
                      className={`dnContentCard pgCard ${locked ? "dnContentCard--locked" : ""}`}
                      key={item.id}
                    >
                      <div className="dnCardTop">
                        <span className={`dnPill ${item.access}`}>{item.access}</span>
                        {item.recommended && (
                          <span className="dnPill dnPill--recommended">Recommended</span>
                        )}
                      </div>
                      <strong>{item.title}</strong>
                      <p>{item.summary || item.body}</p>
                      <div className="dnMeta">{item.category || "Markets"}</div>

                      {locked ? (
                        <div className="dnLockOverlay">
                          <div>
                            <strong>Upgrade to unlock</strong>
                            <span>Preview the FXHB desk, then upgrade to open the full note.</span>
                          </div>
                          <Link className="dnUpgradeBtn" to="/upgrade">
                            Upgrade
                          </Link>
                        </div>
                      ) : (
                        <button
                          className="dnInlineBtn"
                          type="button"
                          onClick={() => setActiveItem({ ...item, kind: "owner-news" })}
                        >
                          Read post
                        </button>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="dnEmpty">
                  <strong>No FXHB news published yet</strong>
                  <span>The FXHB desk will appear here after content is published.</span>
                </div>
              )}
            </div>
          </article>

          <article className="tvPanel dnPanel dnPanel--recommended pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">FXHB Recommendations</h3>
              <span className="tvHint">{premium ? "Unlocked" : "Locked preview"}</span>
            </div>

            <div className="dnCardList">
              {recommendedNews.length ? (
                recommendedNews.map((item) => {
                  const locked = !premium;

                  return (
                    <div
                      className={`dnContentCard dnContentCard--recommended pgCard ${locked ? "dnContentCard--locked" : ""}`}
                      key={item.id}
                    >
                      <strong>{item.title}</strong>
                      <p>{item.summary || item.body}</p>
                      <div className="dnMeta">{item.category}</div>
                      {locked ? (
                        <div className="dnLockOverlay">
                          <div>
                            <strong>Recommended for Premium</strong>
                            <span>Hover previews the owner suggestion. Upgrade to open it fully.</span>
                          </div>
                          <Link className="dnUpgradeBtn" to="/upgrade">
                            Upgrade
                          </Link>
                        </div>
                      ) : (
                        <button
                          className="dnInlineBtn"
                          type="button"
                          onClick={() => setActiveItem({ ...item, kind: "owner-recommended" })}
                        >
                          Open
                        </button>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="dnEmpty">
                  <strong>No recommendations yet</strong>
                  <span>Mark FXHB content as recommended to feature it here.</span>
                </div>
              )}
            </div>
          </article>

          <article className="tvPanel dnPanel dnPanel--market pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Market Feed</h3>
              <span className="tvHint">Crypto, forex, and stocks</span>
            </div>

            <div className="dnMarketFeed">
              {genericNews.map((item) => (
                <button
                  className="dnMarketRow pgCard"
                  key={item.id}
                  type="button"
                  onClick={() => setActiveItem(item)}
                >
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.summary}</p>
                  </div>
                  <div className="dnMarketMeta">
                    <span>{item.category}</span>
                    <span>{item.impact} impact</span>
                  </div>
                </button>
              ))}
            </div>
          </article>

          <article className="tvPanel dnPanel pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Owner Videos</h3>
              <span className="tvHint">{premium ? "Available" : "Preview locked"}</span>
            </div>

            <div className="dnCardList">
              {ownerVideos.length ? (
                ownerVideos.map((item) => {
                  const locked = !premium;

                  return (
                    <div
                      className={`dnContentCard pgCard ${locked ? "dnContentCard--locked" : ""}`}
                      key={item.id}
                    >
                      <div className="dnCardTop">
                        <span className={`dnPill ${item.access}`}>{item.access}</span>
                        <span className="dnPill dnPill--video">Video</span>
                      </div>
                      <strong>{item.title}</strong>
                      <p>{item.summary || item.body}</p>
                      <div className="dnMeta">{item.category}</div>
                      {locked ? (
                        <div className="dnLockOverlay">
                          <div>
                            <strong>Premium video room</strong>
                            <span>Upgrade to watch FXHB video briefings and recordings.</span>
                          </div>
                          <Link className="dnUpgradeBtn" to="/upgrade">
                            Upgrade
                          </Link>
                        </div>
                      ) : (
                        <button
                          className="dnInlineBtn"
                          type="button"
                          onClick={() => setActiveItem({ ...item, kind: "video" })}
                        >
                          Watch details
                        </button>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="dnEmpty">
                  <strong>No FXHB videos published yet</strong>
                  <span>Published videos from the FXHB dashboard will appear here.</span>
                </div>
              )}
            </div>
          </article>

          <article className="tvPanel dnPanel pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Education</h3>
              <span className="tvHint">{premium ? "FXHB resources" : "Preview locked"}</span>
            </div>

            <div className="dnResourceList">
              {[...ownerCourses, ...ownerBlogs].length ? (
                [...ownerCourses, ...ownerBlogs].map((item) => {
                  const locked = !premium;

                  return (
                    <div
                      className={`dnResourceRow pgCard ${locked ? "dnResourceRow--locked" : ""}`}
                      key={item.id}
                    >
                      <div>
                        <strong>{item.title}</strong>
                        <p>{item.summary || item.body}</p>
                      </div>
                      {locked ? (
                        <div className="dnResourceUpgrade">Upgrade to unlock</div>
                      ) : item.fileUrl ? (
                        <a
                          className="dnInlineBtn"
                          href={item.fileUrl}
                          download
                          target="_blank"
                          rel="noreferrer"
                        >
                          Download
                        </a>
                      ) : (
                        <Link className="dnInlineBtn" to="/dashboard/education">
                          Open education
                        </Link>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="dnEmpty">
                  <strong>No premium resources published yet</strong>
                  <span>Publish blogs or courses from the FXHB dashboard to fill this section.</span>
                </div>
              )}
            </div>
          </article>
        </section>

        {activeItem && (
          <div className="dnModalOverlay" role="dialog" aria-modal="true" aria-label="News details">
            <div className="dnModal tvPanel">
              <div className="tvPanelTop">
                <h3 className="tvPanelTitle">{activeItem.title}</h3>
                <button className="dnCloseBtn" type="button" onClick={() => setActiveItem(null)}>
                  Close
                </button>
              </div>

              <div className="dnModalMeta">
                <span>{activeItem.category || "Markets"}</span>
                {activeItem.source && <span>{activeItem.source}</span>}
                {activeItem.impact && <span>{activeItem.impact} impact</span>}
                {activeItem.access && <span>{activeItem.access}</span>}
              </div>

              {activeItem.summary && <p className="dnModalSummary">{activeItem.summary}</p>}
              <div className="dnModalBody">{activeItem.body || "No further details added yet."}</div>

              {(activeItem.imageUrl || activeItem.videoUrl || activeItem.fileUrl) && (
                <div className="dnAssetList">
                  {activeItem.imageUrl && (
                    <a href={activeItem.imageUrl} target="_blank" rel="noreferrer">
                      Open image
                    </a>
                  )}
                  {activeItem.videoUrl && (
                    <a href={activeItem.videoUrl} target="_blank" rel="noreferrer">
                      Open video
                    </a>
                  )}
                  {activeItem.fileUrl && (
                    <a href={activeItem.fileUrl} target="_blank" rel="noreferrer" download>
                      Download file
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
