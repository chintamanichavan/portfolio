import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Contact } from "../components";
import { OrderBookFilm } from "../components/OrderBookFilm";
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
  const [sessions, setSessions] = useState(0);  // how many times the film has started over
  const nextSession = useCallback(() => setSessions((n) => n + 1), []);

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
            <span>Fast systems,</span> <em>kept running<b key={sessions} className={sessions ? styles.beat : undefined}>.</b></em>
          </h1>
          <p className={styles.byline}>
            {SITE_CONFIG.name} <span>·</span> {SITE_CONFIG.title}
          </p>
          <p className={styles.pitch}>{SITE_CONFIG.tagline}</p>
        </div>
        <figure className={styles.lead}>
          <OrderBookFilm onSession={nextSession} />
          <figcaption>
            <b>Fig. 1</b> Fast: my order matching engine answers 99.9% of calls within about 310 ns.
            Kept running: as one trading session ends, the next one opens in front. Recorded
            from the engine on simulated orders; buyers are navy, sellers orange.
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
