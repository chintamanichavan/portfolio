import { Contact } from "../components";
import styles from "./ProjectPage.module.css";

const SECTIONS = [
  {
    id: "problem",
    title: "1 · Problem statement",
    body: [
      "A matching engine is the small, hot, correctness-critical core of an exchange. It accepts a stream of orders, applies a deterministic priority rule, and produces a stream of trades and a residual order book. The hard parts are not the data structures — they are: (1) latency at the tail, not the mean; (2) determinism under load; (3) safe halt conditions when the market misbehaves.",
      "This engine is my attempt to write that core honestly in C++23 — single-threaded first, lock-free multi-threaded second, and benchmarked with a methodology a reviewer can verify before they trust the numbers.",
    ],
  },
  {
    id: "scope",
    title: "2 · Scope (and what's deliberately out of scope)",
    body: [
      "In scope: a single-instrument, price-time priority Limit Order Book; circuit breaker spec; deterministic replay from a seed + input stream; Google Benchmark + HdrHistogram-based bench harness; an in-browser visual demo for non-engineers via Emscripten/WASM.",
      "Out of scope for v1: multi-instrument, cross-asset matching, market-maker incentive logic, fees, settlement, FIX/ITCH connectivity, persistence, recovery from snapshot, network layer. These are real production concerns — they will distract from the question I want to answer first: what's the achievable single-thread P99 on a modern CPU for a clean LOB implementation?",
    ],
  },
  {
    id: "lob",
    title: "3 · LOB data structure",
    body: [
      "Price-time priority means: at each price level, the oldest resting order matches first. So the natural shape is a sorted map keyed by price, with a FIFO queue at each level.",
      "Choice: std::map<Price, std::deque<Order>> for the resting side, with bids comparing via std::greater so the highest-price level sits at begin(). std::map is a red-black tree (ordered iteration, O(log n) lookup); std::deque gives O(1) push_back / pop_front, which is what FIFO needs. The alternatives — boost::container::flat_map or absl::btree_map — promise better cache locality but pay O(n) on middle insert. For an LOB where price levels appear and disappear constantly, std::map is the honest v1 default. A flat structure is a v2 optimization gated on a measured bottleneck, not a v1 assumption. Update, after measuring: the bottleneck turned out to be a cancel searching its level's deque from the front. Each level is now a std::pmr::list and the order index keeps each order's place in it, so cancel goes straight to the order (see the latency study).",
      "Price is a strongly-typed int64 tick count, not a float. struct Price { int64_t ticks; } with explicit conversion to displayed dollars at the UI boundary. Floats in price math is the single most common defect in retail trading software; the type system should prevent it.",
    ],
  },
  {
    id: "circuit",
    title: "4 · Circuit-breaker spec",
    body: [
      "Modeled on NYSE Rule 80B (market-wide circuit breakers): a > 7% intraday drop in the S&P pauses trading for 15 minutes (Level 1), > 13% pauses again (Level 2), > 20% halts for the day (Level 3). I'm using the same shape on a single instrument: WARNING at > 0.3% move within a sliding 20-tick window, TRIGGERED at > 0.6%. Numbers are tunable per-instrument; the spec is the same.",
      "The breaker is enforced at the matching boundary, not the API boundary. Orders can still arrive while triggered; they enter a paused queue and are released on resume. State transitions are logged to an append-only event log, which is the same log used for deterministic replay.",
    ],
  },
  {
    id: "bench",
    title: "5 · Benchmark methodology (planned)",
    body: [
      "Google Benchmark for the harness; HdrHistogram (C++ port) for latency capture. Single-thread bench first. Warm-up: 100k orders before measurement to amortize allocator and branch-predictor effects. Measurement window: 1M orders. Reported figures: P50, P95, P99, P99.9, max, all in nanoseconds, with N and methodology disclosed alongside.",
      "Inputs: synthetic order stream from a seeded generator (so the bench replays bit-for-bit). One generator hits the spread, one stays passive, one alternates aggressively — three scenarios, three sets of numbers. No marketing single-number P99.",
      "Hardware: stated in the README. The numbers are meaningless without the silicon they ran on.",
    ],
  },
  {
    id: "deferred",
    title: "6 · What I'm deferring, and why",
    body: [
      "Lock-free multi-threading: deferred until the single-thread baseline is honest. Lock-free is famously easy to get wrong — wait-free queues and SeqLock readers have textbook subtle bugs. I'd rather ship a clean single-thread engine than a broken MT one.",
      "FIX/ITCH connectivity: not novel; not the part of the problem I want to learn from.",
      "Persistence and snapshot recovery: real production concern, but a v2 problem once the matching core is right.",
      "Market microstructure simulation (informed traders, market makers, Monte Carlo flash-crash analysis): a separate research project that uses the engine as a substrate. Listed as planned because it's the natural follow-on, not because it's adjacent v1 work.",
    ],
  },
  {
    id: "browser",
    title: "7 · About the in-browser demo",
    body: [
      "The demo on the project page IS this C++23 engine, compiled to WebAssembly via Emscripten with embind. The same lob.cpp / simulator.cpp that the bench harness builds runs in your browser tab. Open the project page, hit Start Engine, and the JsEvent stream the React UI consumes is generated by the C++ engine — not a JS reimplementation.",
      "Latencies displayed in the demo are real performance.now() measurements around each engine.sim_step() call (one OU-driven reference update + several order submissions by participant archetypes). Those numbers are wall-clock dt inside WebAssembly in the browser — slower than the native bench, but they are the actual C++ engine's work, not synthetic.",
      "Native benchmark snapshot (Google Benchmark on the dev machine): fresh limit submit ~70 ns, simulator run of 1000 steps in ~1.25 ms. WASM overhead is real but small compared to LOB algorithm cost. Full methodology and the bench harness source live in the project repo.",
    ],
  },
];

export function MatchingEngineDesignDoc() {
  return (
    <>
      <main className={styles.page}>
        <header className={styles.hero}>
          <div className={styles.heroInner}>
            <nav className={styles.breadcrumb} aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span>/</span>
              <a href="/projects">Projects</a>
              <span>/</span>
              <a href="/projects/order-matching-engine">Order Matching Engine</a>
              <span>/</span>
              <span>Design Doc</span>
            </nav>
            <div className={styles.heroMeta}>
              <span className={styles.tag}>Design</span>
              <span className={styles.tag}>Systems</span>
              <span className={styles.tagWip}>Living document</span>
            </div>
            <h1 className={styles.title}>Order Matching Engine<br />Design Doc</h1>
            <p className={styles.subtitle}>
              Why the engine is shaped the way it's shaped — what v1 ships with
              today and what's deliberately deferred to v2. The C++23 code is
              real; the demo on the project page is that code, compiled to WASM,
              running in your browser.
            </p>
          </div>
        </header>

        {SECTIONS.map((s) => (
          <section key={s.id} id={s.id} className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>{s.title}</h2>
            </div>
            <div className={styles.prose}>
              {s.body.map((p, i) => (
                <p key={i}>
                  {p}
                </p>
              ))}
            </div>
          </section>
        ))}

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>References</h2>
          </div>
          <ul className={styles.refs}>
            {[
              { label: "NYSE Rule 80B — Market-Wide Circuit Breakers", href: "https://www.nyse.com/markets/nyse/trading-info" },
              { label: "Google Benchmark — microbenchmarking library for C++", href: "https://github.com/google/benchmark" },
              { label: "HdrHistogram_c — high-dynamic-range latency capture (C/C++)", href: "https://github.com/HdrHistogram/HdrHistogram_c" },
              { label: "Emscripten — C/C++ → WebAssembly toolchain", href: "https://emscripten.org/" },
              { label: "Aldridge, High-Frequency Trading (textbook, microstructure)", href: "https://www.wiley.com/en-us/High+Frequency+Trading%3A+A+Practical+Guide+to+Algorithmic+Strategies+and+Trading+Systems%2C+2nd+Edition-p-9781118343500" },
            ].map((r) => (
              <li key={r.href}>
                <a href={r.href} target="_blank" rel="noopener noreferrer">
                  {r.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Contact />
    </>
  );
}
