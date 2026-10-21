import { Contact } from "../components";
import { ArbitrationFigure } from "./LandingFigures";
import styles from "./ProjectPage.module.css";

const REPO = "https://github.com/chintamanichavan/market-data-feed-handler";

const PARTS = [
  {
    step: "01",
    title: "Decode",
    body: "An exchange sends prices as small binary packets over UDP. The handler frames each packet, checks its sequence number, and decodes the messages inside without copying them.",
  },
  {
    step: "02",
    title: "Arbitrate and recover",
    body: "Exchanges send every packet twice, on an A line and a B line, because UDP drops packets. The handler takes whichever copy arrives first. When both copies are lost, it rebuilds from a snapshot or asks for a replay over TCP.",
  },
  {
    step: "03",
    title: "Rebuild the book",
    body: "Decoded updates are applied to a price-level order book. Every update that leaves the handler carries a state (Live, Recovering or Degraded), so a consumer never has to guess whether the book it holds is trustworthy.",
  },
];

const BUILT = [
  { group: "Wire",        items: ["Packet header and framing", "SBE message header", "Zero-copy byte reader"] },
  { group: "Codecs",      items: ["Two synthetic venues", "Encoder for test packets", "Malformed-input tests"] },
  { group: "Transport",   items: ["pcap replay", "UDP multicast", "TCP replay client"] },
  { group: "Reliability", items: ["A/B line arbitration", "Gap detection", "Recovery state machine"] },
  { group: "Book",        items: ["Market-by-price book", "Instrument definitions", "Book state on every update"] },
  { group: "Tests",       items: ["GoogleTest (193 cases)", "AddressSanitizer / UBSan", "Per-datagram latency harness", "Builds from a fresh clone", "-Werror clean"] },
];

const NOT_YET = [
  { group: "Validation",  items: ["A real exchange capture", "Book-vs-snapshot check over a full day"] },
  { group: "Performance", items: ["Latency on a live network", "Batched receive with prefetch", "Allocation-count soak"] },
  { group: "Hardening",   items: ["Fuzzing", "Kernel-bypass transport (AF_XDP)"] },
  { group: "Scope",       items: ["Market-by-order books", "Adapter to the matching engine"] },
];

export function FeedHandlerPage() {
  return (
    <>
      <main className={styles.page}>
        <header className={styles.hero}>
          <div className={styles.heroInner}>
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <a href="/projects">Projects</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Market Data Feed Handler</span>
            </nav>
            <div className={styles.heroMeta}>
              <span className={styles.tag}>Systems</span>
              <span className={styles.tag}>Market data</span>
              <span className={styles.tag}>C++23</span>
              <span className={styles.tagWip}>In progress</span>
            </div>
            <h1 className={styles.title}>Market Data<br />Feed Handler</h1>
            <p className={styles.subtitle}>
              Decodes an exchange's live price feed and rebuilds the order book, recovering
              when packets are lost. It follows the shape of CME's MDP 3.0 protocol: binary
              SBE messages over UDP multicast, sent on redundant A and B lines.
            </p>
            <div className={styles.heroCtas}>
              <a href="/projects/order-matching-engine/latency#feed-handler" className={styles.ctaOutline}>
                Read the latency study →
              </a>
              <a href={REPO} target="_blank" rel="noopener noreferrer" className={styles.ctaOutline}>
                Source on GitHub →
              </a>
            </div>
          </div>
        </header>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>What it does</h2>
          </div>
          <div className={styles.figure}>
            <ArbitrationFigure />
            <p className={styles.figureNote}>
              Each line loses different packets. Taking the first good copy of every sequence number gives one complete stream.
            </p>
          </div>
          <div className={styles.archGrid}>
            {PARTS.map((p) => (
              <div key={p.step} className={styles.archCard}>
                <span className={styles.archStep}>{p.step}</span>
                <h3 className={styles.archTitle}>{p.title}</h3>
                <p className={styles.archBody}>{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Built</h2>
            <p className={styles.sectionSub}>What is in the repo today, with tests.</p>
          </div>
          <div className={styles.stackGrid}>
            {BUILT.map((g) => (
              <div key={g.group} className={styles.stackGroup}>
                <span className={styles.stackGroupLabel}>{g.group}</span>
                <div className={styles.stackItems}>
                  {g.items.map((item) => <span key={item} className={styles.stackPill}>{item}</span>)}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Not yet</h2>
            <p className={styles.sectionSub}>
              It has only run against synthetic venues and generated packets. These are the
              gaps between that and something I would trust with a real feed.
            </p>
          </div>
          <div className={styles.stackGrid}>
            {NOT_YET.map((g) => (
              <div key={g.group} className={styles.stackGroup}>
                <span className={styles.stackGroupLabel}>{g.group}</span>
                <div className={styles.stackItems}>
                  {g.items.map((item) => <span key={item} className={`${styles.stackPill} ${styles.planned}`}>{item}</span>)}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Contact />
    </>
  );
}
