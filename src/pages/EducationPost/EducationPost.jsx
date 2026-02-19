import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import "./EducationPost.css";

import { EDUCATION_POSTS } from "../../data/educationPosts";

export default function EducationPost() {
  const { slug } = useParams();

  const post = useMemo(
    () => EDUCATION_POSTS.find((p) => p.slug === slug),
    [slug]
  );

  if (!post) {
    return (
      <div className="tvDash">
        <main className="tvMain tvMain--eduPost">
          <div className="tvPanel eduPostPanel">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Lesson not found</h3>
              <span className="tvHint">404</span>
            </div>
            <p className="eduPostText">That lesson doesn’t exist (yet).</p>
            <Link className="eduBack" to="/education">Back to Education</Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="tvDash">
      <main className="tvMain tvMain--eduPost">
        <section className="tvPanel eduPostPanel">
          <div className="tvPanelTop">
            <h3 className="tvPanelTitle">{post.title}</h3>
            <span className="tvHint">{post.category}</span>
          </div>

          <div className="eduMeta">
            <span className="eduPill">{post.category}</span>
            <span className="eduPill eduPill--lvl">{post.level}</span>
            <span className="eduDot">•</span>
            <span className="eduMetaText">{post.duration}</span>
            <span className="eduDot">•</span>
            <span className="eduMetaText">{fmtDate(post.date)}</span>
          </div>

          <div className={`eduHero eduHero--${post.coverStyle}`}>
            <div className="eduHeroOverlay" />
            <div className="eduHeroLabel">Lesson</div>
          </div>

          <p className="eduExcerpt">{post.excerpt}</p>

          <div className="eduTags">
            {(post.tags || []).map((t) => (
              <span key={t} className="eduTag">{t}</span>
            ))}
          </div>

          <div className="eduDivider" />

          <div className="eduBody">
            {post.sections.map((s, i) => (
              <div key={i} className="eduSection">
                <h4 className="eduHeading">{s.heading}</h4>
                {s.body.map((p, idx) => (
                  <p key={idx} className="eduPostText">{p}</p>
                ))}
              </div>
            ))}
          </div>

          <div className="eduActions">
            <Link className="eduBack" to="/education">← Back to Education</Link>
            <button
              className="eduGhost"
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