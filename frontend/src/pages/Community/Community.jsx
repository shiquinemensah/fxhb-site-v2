import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Community.css";

import Nav from "../../components/Nav/Nav";
import { COMMUNITY_POSTS, COMMUNITY_CATEGORIES } from "../../data/communityPosts";

export default function Community() {
  const navigate = useNavigate();

  const [tab, setTab] = useState("popular"); // popular | editors
  const [category, setCategory] = useState("All ideas");
  const [videosOnly, setVideosOnly] = useState(false);
  const [q, setQ] = useState("");

  const posts = useMemo(() => {
    const query = q.trim().toLowerCase();

    return COMMUNITY_POSTS
      .filter((p) => p.pick === tab)
      .filter((p) => (category === "All ideas" ? true : p.category === category))
      .filter((p) => (videosOnly ? p.isVideo : true))
      .filter((p) => {
        if (!query) return true;
        return (
          p.title.toLowerCase().includes(query) ||
          p.author.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          (p.tags || []).join(" ").toLowerCase().includes(query)
        );
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [tab, category, videosOnly, q]);

  function openPost(slug) {
    navigate(`/community/${slug}`);
  }

  return (
    <div className="tvDash">
      <Nav />

      <main className="tvMain tvMain--community">
        {/* Header like TradingView */}
        <section className="cmHero">
          <div className="cmHeroInner">
            <h1 className="cmTitle">Community ideas</h1>

            <div className="cmTabs" role="tablist" aria-label="Community tabs">
              <button
                className={`cmTab ${tab === "popular" ? "active" : ""}`}
                type="button"
                onClick={() => setTab("popular")}
                role="tab"
                aria-selected={tab === "popular"}
              >
                Popular
              </button>
              <button
                className={`cmTab ${tab === "editors" ? "active" : ""}`}
                type="button"
                onClick={() => setTab("editors")}
                role="tab"
                aria-selected={tab === "editors"}
              >
                Editors&apos; picks
              </button>
            </div>

            {/* Filters row */}
            <div className="cmFilters">
              <div className="cmSearch" role="search">
                <input
                  className="cmSearchInput"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search (⌘K)"
                  aria-label="Search ideas"
                />
                <span className="cmSearchIcon" aria-hidden="true">⌕</span>
              </div>

              <select
                className="cmSelect"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Category"
              >
                {COMMUNITY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <label className="cmToggle">
                <input
                  type="checkbox"
                  checked={videosOnly}
                  onChange={(e) => setVideosOnly(e.target.checked)}
                />
                Videos only
              </label>
            </div>
          </div>
        </section>

        {/* Grid */}
        <section className="cmGridWrap tvPanel">
          <div className="tvPanelTop">
            <h3 className="tvPanelTitle">Ideas</h3>
            <span className="tvHint">{posts.length} results</span>
          </div>

          {posts.length === 0 ? (
            <div className="cmEmpty">No ideas match your filters.</div>
          ) : (
            <div className="cmGrid">
              {posts.map((p) => (
                <article
                  key={p.id}
                  className={`cmCard cmCard--${p.coverStyle}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => openPost(p.slug)}
                  onKeyDown={(e) => e.key === "Enter" && openPost(p.slug)}
                >
                  <div className="cmThumb">
                    <div className="cmThumbOverlay" />
                    {p.isVideo && <span className="cmVideoBadge">▶</span>}
                  </div>

                  <div className="cmCardBody">
                    <div className="cmMeta">
                      <span className="cmCat">{p.category}</span>
                      <span className="cmDot">•</span>
                      <span className="cmAuthor">{p.author}</span>
                      <span className="cmDot">•</span>
                      <span className="cmDate">{fmtDate(p.date)}</span>
                    </div>

                    <h3 className="cmCardTitle">{p.title}</h3>
                    <p className="cmExcerpt">{p.excerpt}</p>

                    <div className="cmTags">
                      {(p.tags || []).slice(0, 3).map((t) => (
                        <span key={t} className="cmTag">{t}</span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function fmtDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString([], { day: "2-digit", month: "2-digit", year: "numeric" });
}