import { useRef } from "react";
import "./ApiDocs.css";

import { usePremiumMotion } from "../../hooks/usePremiumMotion";
import { apiCatalog } from "../../utils/apiCatalog";

export default function ApiDocs() {
  const pageRef = useRef(null);

  usePremiumMotion(pageRef);

  return (
    <div className="tvDash">
      <main className="tvMain tvMain--apiDocs pgShell" ref={pageRef}>
        <section className="adHeader tvPanel pgHero" data-premium-hero>
          <div className="adEyebrow">API Contract</div>
          <h1 className="adTitle">Frontend integration endpoints for Java backend</h1>
          <p className="adSub">
            Use these endpoints to connect authentication, profile settings, premium upgrades,
            signals, content publishing, wallet connections, and peer-to-peer transfers to your
            Java service and database.
          </p>
        </section>

        <section className="adGrid">
          {apiCatalog.map((group) => (
            <article className="tvPanel adPanel pgCard" data-premium-card key={group.group}>
              <div className="tvPanelTop">
                <h3 className="tvPanelTitle">{group.group}</h3>
                <span className="tvHint">Endpoints</span>
              </div>

              <div className="adList">
                {group.endpoints.map((endpoint) => (
                  <div className="adRow" key={endpoint}>
                    <code>{endpoint}</code>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
