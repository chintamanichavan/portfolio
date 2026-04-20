import { OrderBook } from "../components/OrderBook";
import { Contact } from "../components";
import styles from "./AgenticRagPage.module.css";

const ANGLES = [
  {
    tag: "Systems Engineering",
    step: "01",
    title: "The Matching Engine",
    body: "A lock-free Limit Order Book written in Rust using crossbeam channels and a price-time priority queue. Zero-copy order ingestion over Aeron/ZeroMQ. Benchmarked at P99 < 1ms end-to-end latency under 50k orders/s synthetic load.",
  },
  {
    tag: "FinTech",
    step: "02",
    title: "Circuit Breaker & Risk",
    body: "An automated circuit breaker pauses the engine when price moves > 0.6% in a 10-second window or a participant's net position breaches a pre-set threshold — modelled on NYSE Rule 80B. All state changes are written to an append-only ledger.",
  },
  {
    tag: "Research",
    step: "03",
    title: "Flash Crash Analysis",
    body: "Monte Carlo simulations model the probability distribution of order collision under concurrent matching threads. A white paper documents system degradation curves under flash-crash scenarios and proposes queue-backpressure mitigations.",
  },
];

const TECH = [
  { group: "Engine",        items: ["Rust", "crossbeam", "lock-free queues"] },
  { group: "Messaging",     items: ["Aeron", "ZeroMQ", "Redpanda"] },
  { group: "Storage",       items: ["TimescaleDB", "InfluxDB", "PostgreSQL"] },
  { group: "Observability", items: ["Grafana", "Prometheus", "OpenTelemetry"] },
  { group: "Research",      items: ["Monte Carlo", "SHAP", "Python / NumPy"] },
  { group: "API",           items: ["Axum", "REST", "WebSocket"] },
];

export function ResilientTradePage() {
  return (
    <>
      <div className={styles.page}>
        <header className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.breadcrumb}>
              <a href="/">Home</a>
              <span>/</span>
              <a href="/projects">Projects</a>
              <span>/</span>
              <span style={{ color: "rgba(255,255,255,0.55)" }}>Resilient-Trade</span>
            </div>
            <div className={styles.heroMeta}>
              <span className={styles.tag}>Systems</span>
              <span className={styles.tag}>FinTech</span>
              <span className={styles.tag}>Research</span>
              <span className={styles.tagWip}>In Progress</span>
            </div>
            <h1 className={styles.title}>Resilient-Trade<br />Engine</h1>
            <p className={styles.subtitle}>
              A piece of financial infrastructure — a high-throughput matching engine
              with a Limit Order Book, automated circuit breakers, and a formal
              flash-crash performance analysis. Fast, secure, and scientifically sound.
            </p>
            <div className={styles.heroCtas}>
              <a
                href="https://github.com/chintamani/resilient-trade"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.ctaOutline}
              >
                GitHub →
              </a>
            </div>
          </div>
        </header>

        {/* Live demo */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Live Order Book</h2>
            <p className={styles.sectionSub}>
              Click <strong>Start Engine</strong> to simulate real-time order matching.
              Watch the circuit breaker trigger if volatility spikes.
            </p>
          </div>
          <OrderBook />
        </section>

        {/* Three angles */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Three Angles, One System</h2>
          </div>
          <div className={styles.archGrid}>
            {ANGLES.map((a) => (
              <div key={a.step} className={styles.archCard}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <span className={styles.archStep}>{a.step}</span>
                  <span style={{ fontSize: "0.65rem", fontWeight: 700, letterSpacing: "0.1em", color: "var(--color-orange)", textTransform: "uppercase" }}>{a.tag}</span>
                </div>
                <h3 className={styles.archTitle}>{a.title}</h3>
                <p className={styles.archBody}>{a.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Stack */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Stack</h2>
          </div>
          <div className={styles.stackGrid}>
            {TECH.map((g) => (
              <div key={g.group} className={styles.stackGroup}>
                <span className={styles.stackGroupLabel}>{g.group}</span>
                <div className={styles.stackItems}>
                  {g.items.map(item => (
                    <span key={item} className={styles.stackPill}>{item}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <Contact />
    </>
  );
}
