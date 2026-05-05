import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./DashboardEducation.css";

import PageBackButton from "../../components/PageBackButton/PageBackButton";
import { useAuth } from "../../auth/AuthProvider";
import { usePremiumMotion } from "../../hooks/usePremiumMotion";
import { isPremiumSession } from "../../utils/access";
import {
  getOwnerContent,
  subscribeOwnerContent,
} from "../../utils/contentStore";

function getActionLabel(item) {
  if (item.fileUrl) return "Download";
  if (item.videoUrl) return "Open";
  return "View";
}

export default function DashboardEducation() {
  const { session } = useAuth();
  const pageRef = useRef(null);
  const [content, setContent] = useState(() => getOwnerContent());
  const [activeItem, setActiveItem] = useState(null);
  const premium = useMemo(() => isPremiumSession(session), [session]);

  usePremiumMotion(pageRef);

  useEffect(
    () => subscribeOwnerContent(() => setContent(getOwnerContent())),
    [],
  );

  const courses = useMemo(
    () =>
      (content.courses || [])
        .filter((item) => item.published)
        .sort(
          (a, b) =>
            Number(Boolean(b.recommended)) - Number(Boolean(a.recommended)),
        ),
    [content.courses],
  );

  const blogs = useMemo(
    () => (content.blogs || []).filter((item) => item.published),
    [content.blogs],
  );

  return (
    <div className="tvDash">
      <main className="tvMain tvMain--dashboardEducation pgShell" ref={pageRef}>
        <PageBackButton fallback="/dashboard/news" label="Back to news" />

        <section className="deHero tvPanel pgHero" data-premium-hero>
          <div>
            <div className="deEyebrow">Education Desk</div>
            <h1 className="deTitle">FXHB Learning HUB</h1>
            <p className="deSub">
              Premium members can access selected FXHB learning resources and download course files. 
              <br></br>Basic members can preview the catalogue and upgrade anytime.
            </p>
          </div>
          <div className="deHeroActions">
            <span className={`deBadge ${premium ? "premium" : "basic"}`}>
              {premium ? "Premium access" : "Basic preview"}
            </span>
            {!premium && (
              <Link className="deUpgradeBtn" to="/upgrade">
                Upgrade for courses
              </Link>
            )}
          </div>
        </section>

        <section className="deGrid">
          <article className="tvPanel dePanel pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">FXHB Courses</h3>
              <span className="tvHint">
                {premium ? "Unlocked" : "Preview only"}
              </span>
            </div>

            <div className="deCourseGrid">
              {courses.map((item) => {
                const locked = !premium;

                return (
                  <div
                    className={`deCourseCard pgCard ${locked ? "deCourseCard--locked" : ""}`}
                    key={item.id}
                  >
                    <div className="deCardTop">
                      <span className={`dePill ${item.access}`}>
                        {item.access}
                      </span>
                      {item.recommended && (
                        <span className="dePill dePill--recommended">
                          Recommended
                        </span>
                      )}
                    </div>
                    <strong>{item.title}</strong>
                    <p>{item.summary || item.body}</p>
                    <div className="deMeta">{item.category}</div>

                    {locked ? (
                      <div className="deLockOverlay">
                        <div>
                          <strong>Upgrade to open this course</strong>
                          <span>
                            Premium unlocks FXHB files, downloads, and
                            recommended learning tracks.
                          </span>
                        </div>
                        <Link className="deUpgradeBtn" to="/upgrade">
                          Upgrade
                        </Link>
                      </div>
                    ) : (
                      <div className="deActions">
                        {item.fileUrl ? (
                          <a
                            className="deOpenBtn"
                            href={item.fileUrl}
                            download
                            target="_blank"
                            rel="noreferrer"
                          >
                            Download file
                          </a>
                        ) : null}
                        <button
                          className="deOpenBtn"
                          type="button"
                          onClick={() => setActiveItem(item)}
                        >
                          {getActionLabel(item)}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </article>

          <article className="tvPanel dePanel pgCard" data-premium-card>
            <div className="tvPanelTop">
              <h3 className="tvPanelTitle">FXHB Learning Notes</h3>
              <span className="tvHint">
                {premium ? "Study material" : "Premium only"}
              </span>
            </div>

            <div className="deNotesList">
              {blogs.map((item) => {
                const locked = !premium;

                return (
                  <div
                    className={`deNoteRow pgCard ${locked ? "deNoteRow--locked" : ""}`}
                    key={item.id}
                  >
                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.summary || item.body}</p>
                    </div>
                    {locked ? (
                      <div className="deNoteUpgrade">Upgrade to read</div>
                    ) : (
                      <button
                        className="deOpenBtn"
                        type="button"
                        onClick={() => setActiveItem(item)}
                      >
                        View
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </article>
        </section>

        {activeItem && (
          <div
            className="deModalOverlay"
            role="dialog"
            aria-modal="true"
            aria-label="Education details"
          >
            <div className="deModal tvPanel">
              <div className="tvPanelTop">
                <h3 className="tvPanelTitle">{activeItem.title}</h3>
                <button
                  className="deOpenBtn"
                  type="button"
                  onClick={() => setActiveItem(null)}
                >
                  Close
                </button>
              </div>
              <div className="deMetaRow">
                <span>{activeItem.category}</span>
                <span>{activeItem.access}</span>
                {activeItem.recommended && <span>Recommended</span>}
              </div>
              <p className="deModalSummary">{activeItem.summary}</p>
              <div className="deModalBody">
                {activeItem.body || "No extra course notes added yet."}
              </div>
              <div className="deActions">
                {activeItem.fileUrl ? (
                  <a
                    className="deOpenBtn"
                    href={activeItem.fileUrl}
                    download
                    target="_blank"
                    rel="noreferrer"
                  >
                    Download file
                  </a>
                ) : null}
                {activeItem.videoUrl ? (
                  <a
                    className="deOpenBtn"
                    href={activeItem.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open video
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
