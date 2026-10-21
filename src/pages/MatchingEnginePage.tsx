import { OrderBook } from "../components/OrderBook";
import { Contact } from "../components";
import styles from "./ProjectPage.module.css";

const ANGLES = [
  {
    tag: "Matching",
    step: "01",
    title: "The order book",
    body: "A limit order book in C++23: a map of price levels, each a first-in, first-out queue, gives price-time priority, and an order index lets cancel and modify go straight to an order. It is single-threaded on purpose. On a stream of two million orders it takes 90 ns per call at the median and about 310 ns at p99.9, with no heap allocation; the latency study shows how it got there.",
  },
  {
    tag: "Risk",
    step: "02",
    title: "Circuit breaker and checks",
    body: "A circuit breaker modelled on NYSE Rule 80B halts matching when the last trade moves too far from the reference price, and an auction reopens the book. Fat-finger and position limits are checked before an order is accepted, and every state change is written to an append-only audit log.",
  },
  {
    tag: "Simulation",
    step: "03",
    title: "A market to test against",
    body: "A simulator drives the engine with four kinds of participant (market maker, aggressor, informed trader, noise) around a mean-reverting price. The demo on this page is that simulator and the C++ engine, compiled to WebAssembly.",
  },
];

const TECH_BUILT = [
  { group: "Engine",         items: ["C++23", "std::pmr pools", "Fixed-ring logs", "Integer-tick prices", "RAII / strong types"] },
  { group: "Order types",    items: ["Limit", "Market", "IOC", "FOK", "PostOnly"] },
  { group: "Lifecycle",      items: ["Cancel", "Modify (FIX-44)", "Audit log", "Deterministic replay"] },
  { group: "Risk",           items: ["NYSE Rule 80B circuit breaker", "Fat-finger checks", "Position limits", "Self-match prevention"] },
  { group: "Auctions",       items: ["Uncrossing algorithm", "Open / close / halt-recovery"] },
  { group: "Market data",    items: ["L3 ITCH-style feed", "AddOrder / Execute / Delete"] },
  { group: "Simulation",     items: ["OU mean-reverting price", "4 participant archetypes", "3 scenarios"] },
  { group: "Test + bench",   items: ["GoogleTest (80 cases)", "AddressSanitizer / UBSan", "Per-call latency harness", "Google Benchmark", "-Werror -Wpedantic clean"] },
  { group: "WASM",           items: ["Emscripten", "embind", "Compiled engine in browser"] },
];

const TECH_PLANNED = [
  { group: "Lock-free MT",    items: ["crossbeam-equivalent C++ atomics", "wait-free reader"] },
  { group: "Persistence",     items: ["WAL with fsync", "Snapshot+replay"] },
  { group: "Connectivity",    items: ["FIX 4.4 / SBE session", "Cancel-on-disconnect"] },
  { group: "Research",        items: ["Monte Carlo flash-crash", "White paper"] },
  { group: "Observability",   items: ["HdrHistogram_c", "Prometheus exporter", "Grafana board"] },
];

export function MatchingEnginePage() {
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
              <span aria-current="page">Order Matching Engine</span>
            </nav>
            <div className={styles.heroMeta}>
              <span className={styles.tag}>Systems</span>
              <span className={styles.tag}>FinTech</span>
              <span className={styles.tag}>Research</span>
              <span className={styles.tag}>WASM</span>
              <span className={styles.tagWip}>In progress</span>
            </div>
            <h1 className={styles.title}>Order Matching<br />Engine</h1>
            <p className={styles.subtitle}>
              A real C++23 matching engine — price-time priority LOB, all standard
              order types (Limit / Market / IOC / FOK / PostOnly), modify with
              FIX-44 priority semantics, audit log, circuit breaker, auctions,
              pre-trade risk, self-match prevention, market data feed.
              Compiled to WebAssembly and running in your browser tab below.
            </p>
            <div className={styles.heroCtas}>
              <a
                href="/projects/order-matching-engine/latency"
                className={styles.ctaOutline}
              >
                Read the latency study →
              </a>
              <a
                href="/projects/order-matching-engine/design"
                className={styles.ctaOutline}
              >
                Read the design doc →
              </a>
              <a
                href="https://github.com/chintamanichavan/order-matching-engine"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.ctaOutline}
              >
                Source on GitHub →
              </a>
            </div>
          </div>
        </header>

        {/* Live demo */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Live Order Book — C++ Engine in WASM</h2>
            <p className={styles.sectionSub}>
              The matching engine below <em>is</em> the C++23 codebase, compiled to WebAssembly
              via Emscripten — not a JS reimplementation. Pick a scenario, click
              <strong> Start Engine</strong>, and watch four simulated participants (market maker,
              aggressor, informed trader, noise) drive Limit / Market / IOC / FOK / PostOnly
              orders through the same code that runs in the bench harness. Latencies are real
              measurements around <code>engine.sim_step()</code>.
              Circuit breaker trips on a {">"} 0.6% reference-price move from session open.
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
                <div className={styles.archHead}>
                  <span className={styles.archStep}>{a.step}</span>
                  <span className={styles.archStep}>{a.tag}</span>
                </div>
                <h3 className={styles.archTitle}>{a.title}</h3>
                <p className={styles.archBody}>{a.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Stack: built */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Built</h2>
            <p className={styles.sectionSub}>What's actually in the repo today.</p>
          </div>
          <div className={styles.stackGrid}>
            {TECH_BUILT.map((g) => (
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

        {/* Stack: planned */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Planned</h2>
            <p className={styles.sectionSub}>What I haven't written yet. Listed separately so the line is honest.</p>
          </div>
          <div className={styles.stackGrid}>
            {TECH_PLANNED.map((g) => (
              <div key={g.group} className={styles.stackGroup}>
                <span className={styles.stackGroupLabel}>{g.group}</span>
                <div className={styles.stackItems}>
                  {g.items.map(item => (
                    <span key={item} className={`${styles.stackPill} ${styles.planned}`}>{item}</span>
                  ))}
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
