import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./News.css";

import Nav from "../../components/Nav/Nav";
import { NEWS_POSTS, NEWS_CATEGORIES, NEWS_IMPACT, NEWS_TABS } from "../../data/newsPosts";

export default function News() {
  const navigate = useNavigate();

  const [tab, setTab] = useState("top");
  const [category, setCategory] = useState("All news");
  const [impact, setImpact] = useState("All impact");
  const [q, setQ] = useState("");

  const posts = useMemo(() => {
    const query = q.trim().toLowerCase();

    let list = [...NEWS_POSTS];

    // tab acts like a quick category
    if (tab !== "top") {
      const map = { markets: "Markets", crypto: "Crypto", forex: "Forex" };
      list = list.filter((p) => p.category === map[tab]);
    }

    // dropdown filters
    list = list
      .filter((p) => (category === "All news" ? true : p.category === category))
      .filter((p) => (impact === "All impact" ? true : p.impact === impact))
      .filter((p) => {
        if (!query) return true;
        return (
          p.title.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.source.toLowerCase().includes(query) ||
          (p.tags || []).join(" ").toLowerCase().includes(query)
        );
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    return list;
  }, [tab, category, impact, q]);

  const breaking = useMemo(() => posts.slice(0, 3), [posts]);
  const trendingTags = useMemo(() => {
    const map = new Map();
    NEWS_POSTS.forEach((p) => (p.tags || []).forEach((t) => map.set(t, (map.get(t) || 0) + 1)));
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([t]) => t);
  }, []);

  function openPost(slug) {
    navigate(`/news/${slug}`);
  }

  return (
    <div className="tvDash">
        <Nav/>
      <main className="tvMain tvMain--news">
        {/* Hero */}
        <section className="nwHero">
          <div className="nwHeroInner">
            <h1 className="nwTitle">News</h1>
            <p className="nwSub">
              Macro, markets, crypto, and FX — organized for quick decisions.
            </p>

            <div className="nwTabs" role="tablist" aria-label="News tabs">
              {NEWS_TABS.map((t) => (
                <button
                  key={t.key}
                  className={`nwTab ${tab === t.key ? "active" : ""}`}
                  type="button"
                  onClick={() => setTab(t.key)}
                  role="tab"
                  aria-selected={tab === t.key}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Filters */}
            <div className="nwFilters">
              <div className="nwSearch" role="search">
                <input
                  className="nwSearchInput"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search news (⌘K)"
                  aria-label="Search news"
                />
                <span className="nwSearchIcon" aria-hidden="true">⌕</span>
              </div>

              <select
                className="nwSelect"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Category"
              >
                {NEWS_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select
                className="nwSelect"
                value={impact}
                onChange={(e) => setImpact(e.target.value)}
                aria-label="Impact"
              >
                {NEWS_IMPACT.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Two-column layout like your dashboard right rail */}
        <section className="nwGrid">
          {/* LEFT: cards */}
          <div className="nwLeft tvPanel">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Headlines</h3>
              <span className="tvHint">{posts.length} results</span>
            </div>

            {posts.length === 0 ? (
              <div className="nwEmpty">No news matches your filters.</div>
            ) : (
              <div className="nwCards">
                {posts.map((p) => (
                  <article
                    key={p.id}
                    className={`nwCard nwCard--${p.coverStyle}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => openPost(p.slug)}
                    onKeyDown={(e) => e.key === "Enter" && openPost(p.slug)}
                  >
                    <div className="nwThumb">
                      <div className="nwThumbOverlay" />
                      <span className={`nwImpact nwImpact--${p.impact.toLowerCase()}`}>
                        {p.impact} impact
                      </span>
                    </div>

                    <div className="nwBody">
                      <div className="nwMeta">
                        <span className="nwPill">{p.category}</span>
                        <span className="nwDot">•</span>
                        <span className="nwMetaText">{p.source}</span>
                        <span className="nwDot">•</span>
                        <span className="nwMetaText">{fmtDate(p.date)}</span>
                      </div>

                      <h3 className="nwCardTitle">{p.title}</h3>
                      <p className="nwExcerpt">{p.excerpt}</p>

                      <div className="nwTags">
                        {(p.tags || []).slice(0, 3).map((t) => (
                          <span key={t} className="nwTag">{t}</span>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: breaking + trending */}
          <aside className="nwRight" aria-label="News sidebar">
            <div className="tvCard">
              <h3 className="tvCardTitle">Breaking</h3>
              <div className="nwMiniList">
                {breaking.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    className="nwMiniRow"
                    onClick={() => openPost(b.slug)}
                  >
                    <span className="nwMiniTitle">{b.title}</span>
                    <span className={`nwMiniImpact nwMiniImpact--${b.impact.toLowerCase()}`}>
                      {b.impact}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="tvCard">
              <h3 className="tvCardTitle">Trending topics</h3>
              <div className="nwTrending">
                {trendingTags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className="nwTrend"
                    onClick={() => setQ(t)}
                    aria-label={`Search ${t}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <p className="tvCardSub">Tap a topic to filter headlines.</p>
            </div>

            <div className="tvCard">
              <h3 className="tvCardTitle">Tip</h3>
              <p className="tvCardSub">
                Use the impact filter to avoid noise. High impact usually moves FX and gold first.
              </p>
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}

function fmtDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString([], { weekday: "short", day: "2-digit", month: "short" });
}