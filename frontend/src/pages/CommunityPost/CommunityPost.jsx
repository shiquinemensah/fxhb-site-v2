import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import "./CommunityPost.css";

import DashboardNav from "../../components/DashboardNav/DashboardNav";
import { COMMUNITY_POSTS } from "../../data/communityPosts";

export default function CommunityPost() {
  const { slug } = useParams();

  const post = useMemo(
    () => COMMUNITY_POSTS.find((p) => p.slug === slug),
    [slug]
  );

  if (!post) {
    return (
      <div className="tvDash">
        <DashboardNav />
        <main className="tvMain tvMain--post">
          <div className="tvPanel postPanel">
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">Post not found</h3>
              <span className="tvHint">404</span>
            </div>
            <p className="postText">That idea doesn’t exist (yet).</p>
            <Link className="postBack" to="/community">Back to Community</Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="tvDash">
      <DashboardNav />

      <main className="tvMain tvMain--post">
        <section className="tvPanel postPanel">
          <div className="tvPanelTop">
            <h3 className="tvPanelTitle">{post.title}</h3>
            <span className="tvHint">{post.category}</span>
          </div>

          <div className="postMeta">
            <span className="postPill">{post.category}</span>
            <span className="postMetaDot">•</span>
            <span className="postMetaText">{post.author}</span>
            <span className="postMetaDot">•</span>
            <span className="postMetaText">{fmtDate(post.date)}</span>
            {post.isVideo && (
              <>
                <span className="postMetaDot">•</span>
                <span className="postPill postPill--video">Video</span>
              </>
            )}
          </div>

          <div className={`postHero postHero--${post.coverStyle}`}>
            <div className="postHeroOverlay" />
            <div className="postHeroLabel">
              {post.isVideo ? "Video idea (demo)" : "Idea snapshot"}
            </div>
          </div>

          <p className="postExcerpt">{post.excerpt}</p>

          <div className="postTags">
            {(post.tags || []).map((t) => (
              <span key={t} className="postTag">{t}</span>
            ))}
          </div>

          <div className="postDivider" />

          <div className="postBody">
            {post.content.map((para, i) => (
              <p key={i} className="postText">{para}</p>
            ))}
          </div>

          <div className="postActions">
            <Link className="postBack" to="/community">← Back to Community</Link>
            <button className="postGhost" type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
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