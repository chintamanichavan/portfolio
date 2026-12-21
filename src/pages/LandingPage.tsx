import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Contact } from "../components";
import { SignalSearch } from "../components/SignalSearch";
import { ENGINEERING_PROJECTS, EXPERIENCE, SITE_CONFIG } from "../data/content";
import { ArbitrationFigure, KeptReturnFigure, OrderBookFigure } from "./LandingFigures";
import styles from "./LandingPage.module.css";

/** Which figure illustrates which project, in display order. */
const PLATES: { id: string; figure: ReactNode }[] = [
  { id: "order-matching-engine",    figure: <OrderBookFigure /> },
  { id: "market-data-feed-handler", figure: <ArbitrationFigure /> },
  { id: "trading-signal-replication", figure: <KeptReturnFigure /> },
];

export function LandingPage() {
  const { hash } = useLocation();

  // Arriving from another page at /#experience: the browser looked for the
  // section before it was on the page, so go to it now.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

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
          <p className={styles.pitch}>{SITE_CONFIG.tagline}</p>
        </div>
        <figure className={styles.lead}>
          <SignalSearch />
          <figcaption>
            <b>Fig. 1</b> Your browser is testing 400 trading signals on simulated market data.
            One is real. The dashed curve is what luck alone would give; only a signal past the
            solid line counts as found.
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

      <section className={styles.section} id="experience">
        <h2 className={styles.heading}>Experience</h2>
        <ol className={styles.jobs}>
          {EXPERIENCE.map((job) => (
            <li key={job.dates} className={styles.job}>
              <p className={styles.dates}>{job.dates}</p>
              <div>
                <h3>{job.role}</h3>
                <p className={styles.company}>{job.company}, {job.place}</p>
                <ul>
                  {job.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <Contact />
    </main>
  );
}
