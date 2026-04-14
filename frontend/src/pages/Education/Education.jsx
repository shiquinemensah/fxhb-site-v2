import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Education.css";
import { EDUCATION_POSTS, EDUCATION_CATEGORIES, EDUCATION_LEVELS } from "../../data/educationPosts";
import Nav from "../../components/Nav/Nav";
export default function Education() {
  const navigate = useNavigate();

  const [tab, setTab] = useState("popular"); // popular | latest
  const [category, setCategory] = useState("All topics");
  const [level, setLevel] = useState("All levels");
  const [q, setQ] = useState("");

  const posts = useMemo(() => {
    const query = q.trim().toLowerCase();

    let list = [...EDUCATION_POSTS]
      .filter((p) => (category === "All topics" ? true : p.category === category))
      .filter((p) => (level === "All levels" ? true : p.level === level))
      .filter((p) => {
        if (!query) return true;
        return (
          p.title.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          p.level.toLowerCase().includes(query) ||
          (p.tags || []).join(" ").toLowerCase().includes(query)
        );
      });

    if (tab === "latest") {
      list.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else {
      // "popular" demo ranking: beginners + core topics first
      const score = (p) => {
        let s = 0;
        if (p.level === "Beginner") s += 3;
        if (p.category === "Risk") s += 2;
        if (p.category === "Technical Analysis") s += 1;
        return -s;
      };
      list.sort((a, b) => score(a) - score(b));
    }

    return list;
  }, [tab, category, level, q]);

  function openPost(slug) {
    navigate(`/education/${slug}`);
  }

  return (
    <div className="tvDash">
          <Nav />

      <main className="tvMain tvMain--edu">
        {/* Hero */}
        <section className="edHero">
          <div className="edHeroInner">
            <h1 className="edTitle">Education</h1>
            <p className="edSub">
              Learn the fundamentals: risk, technicals, strategy, and psychology — built for real trading.
            </p>

            <div className="edTabs" role="tablist" aria-label="Education tabs">
              <button
                className={`edTab ${tab === "popular" ? "active" : ""}`}
                type="button"
                onClick={() => setTab("popular")}
                role="tab"
                aria-selected={tab === "popular"}
              >
                Popular
              </button>
              <button
                className={`edTab ${tab === "latest" ? "active" : ""}`}
                type="button"
                onClick={() => setTab("latest")}
                role="tab"
                aria-selected={tab === "latest"}
              >
                Latest
              </button>
            </div>

            {/* Filters */}
            <div className="edFilters">
              <div className="edSearch" role="search">
                <input
                  className="edSearchInput"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search lessons (⌘K)"
                  aria-label="Search education"
                />
                <span className="edSearchIcon" aria-hidden="true">⌕</span>
              </div>

              <select
                className="edSelect"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Topic"
              >
                {EDUCATION_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select
                className="edSelect"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                aria-label="Level"
              >
                {EDUCATION_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Grid panel */}
        <section className="edGridWrap tvPanel">
          <div className="tvPanelTop">
            <h3 className="tvPanelTitle">Lessons</h3>
            <span className="tvHint">{posts.length} results</span>
          </div>

          {posts.length === 0 ? (
            <div className="edEmpty">No lessons match your filters.</div>
          ) : (
            <div className="edGrid">
              {posts.map((p) => (
                <article
                  key={p.id}
                  className={`edCard edCard--${p.coverStyle}`}
                  role="button"
                  tabIndex={0}
                  onClick={() => openPost(p.slug)}
                  onKeyDown={(e) => e.key === "Enter" && openPost(p.slug)}
                >
                  <div className="edThumb">
                    <div className="edThumbOverlay" />
                  </div>

                  <div className="edBody">
                    <div className="edMeta">
                      <span className="edPill">{p.category}</span>
                      <span className="edPill edPill--lvl">{p.level}</span>
                      <span className="edDot">•</span>
                      <span className="edMetaText">{p.duration}</span>
                      <span className="edDot">•</span>
                      <span className="edMetaText">{fmtDate(p.date)}</span>
                    </div>

                    <h3 className="edCardTitle">{p.title}</h3>
                    <p className="edExcerpt">{p.excerpt}</p>

                    <div className="edTags">
                      {(p.tags || []).slice(0, 3).map((t) => (
                        <span key={t} className="edTag">{t}</span>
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