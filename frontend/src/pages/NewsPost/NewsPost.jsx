import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import "./NewsPost.css";

import { NEWS_POSTS } from "../../data/newsPosts";

export default function NewsPost() {
  const { slug } = useParams();

  const post = useMemo(() => NEWS_POSTS.find((p) => p.slug === slug), [slug]);

  if (!post) {
    return (
      <div className="tvDash">
        <main className="tvMain tvMain--newsPost">
          <div className="tvPanel newsPostPanel">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Article not found</h3>
              <span className="tvHint">404</span>
            </div>
            <p className="newsText">That article doesn’t exist (yet).</p>
            <Link className="newsBack" to="/news">Back to News</Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="tvDash">
      <main className="tvMain tvMain--newsPost">
        <section className="tvPanel newsPostPanel">
          <div className="tvPanelTop">
            <h3 className="tvPanelTitle">{post.title}</h3>
            <span className="tvHint">{post.category}</span>
          </div>

          <div className="newsMeta">
            <span className="newsPill">{post.category}</span>
            <span className={`newsPill newsPill--${post.impact.toLowerCase()}`}>
              {post.impact} impact
            </span>
            <span className="newsDot">•</span>
            <span className="newsMetaText">{post.source}</span>
            <span className="newsDot">•</span>
            <span className="newsMetaText">{fmtDate(post.date)}</span>
          </div>

          <div className={`newsHero newsHero--${post.coverStyle}`}>
            <div className="newsHeroOverlay" />
            <div className="newsHeroLabel">Newswire</div>
          </div>

          <p className="newsExcerpt">{post.excerpt}</p>

          <div className="newsTags">
            {(post.tags || []).map((t) => (
              <span key={t} className="newsTag">{t}</span>
            ))}
          </div>

          <div className="newsDivider" />

          <div className="newsCallouts">
            <h4 className="newsHeading">Key points</h4>
            <ul className="newsList">
              {post.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>

          <div className="newsDivider" />

          <div className="newsBody">
            {post.content.map((p, i) => (
              <p key={i} className="newsText">{p}</p>
            ))}
          </div>

          <div className="newsActions">
            <Link className="newsBack" to="/news">← Back to News</Link>
            <button
              className="newsGhost"
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              Scroll to top
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

function fmtDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString([], { weekday: "short", day: "2-digit", month: "short", year: "numeric" });
}