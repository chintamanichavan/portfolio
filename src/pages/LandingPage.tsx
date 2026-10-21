import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Contact } from "../components";
import { SignalSearch } from "../components/SignalSearch";
import { ENGINEERING_PROJECTS, SITE_CONFIG } from "../data/content";
import { ArbitrationFigure, OrderBookFigure } from "./LandingFigures";
import styles from "./LandingPage.module.css";

/** Which figure illustrates which project, in display order. */
const PLATES: { id: string; figure: ReactNode }[] = [
  { id: "order-matching-engine",    figure: <OrderBookFigure /> },
  { id: "market-data-feed-handler", figure: <ArbitrationFigure /> },
];

export function LandingPage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div>
          <h1 className={styles.title}>
            Predict, <em>then measure<b>.</b></em>
          </h1>
          <p className={styles.byline}>
            {SITE_CONFIG.name} <span>·</span> {SITE_CONFIG.title}
          </p>
        </div>
        <figure className={styles.lead}>
          <SignalSearch />
          <figcaption>
            <b>Fig. 1</b> Looking for a trading signal. Your browser is testing 400 candidate
            signals on ten years of simulated market data; one of them is real. The dashed curve
            is what luck alone would give. Clearing t = 2 is common luck. Only a signal past the
            limit set for 400 tries counts as found.
          </figcaption>
        </figure>
      </section>

      <section className={styles.section}>
        <h2 className={styles.heading}>Projects</h2>
        <div className={styles.plates}>
          {PLATES.map(({ id, figure }, i) => {
            const p = ENGINEERING_PROJECTS.find((e) => e.id === id);
            if (!p) return null;
            return (
              <Link key={id} to={p.liveUrl ?? "/projects"} className={styles.plateCard}>
                {figure}
                <p className={styles.plateLabel}><b>Fig. {i + 2}</b> {p.subtitle}</p>
                <h3>{p.title}</h3>
                <ul>
                  {p.highlights?.map((h) => <li key={h}>{h}</li>)}
                </ul>
                <span className={styles.more}>Read the write-up →</span>
              </Link>
            );
          })}
        </div>
      </section>

      <Contact />
    </main>
  );
}
