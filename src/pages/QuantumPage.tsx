import { Contact } from "../components";
import styles from "./QuantumPage.module.css";

const AREAS = [
  {
    icon: "◈",
    title: "Variational Algorithms",
    body: "Designing and benchmarking VQE and QAOA circuits for combinatorial optimisation and quantum chemistry — with a focus on noise-aware ansatz selection for near-term hardware.",
  },
  {
    icon: "◉",
    title: "Error Mitigation",
    body: "Applying Zero-Noise Extrapolation (ZNE) and Probabilistic Error Cancellation (PEC) to suppress gate noise on NISQ devices without the overhead of full fault-tolerant QEC.",
  },
  {
    icon: "⬡",
    title: "Quantum ML",
    body: "Investigating quantum-classical hybrid models — where quantum feature maps and parameterised circuits can offer a practical advantage over classical ML on structured data.",
  },
];

const STACK = [
  { group: "Frameworks",    items: ["Qiskit", "Cirq", "PennyLane"] },
  { group: "Simulation",    items: ["Qiskit Aer", "QuTiP", "Numpy"] },
  { group: "ML Bridge",     items: ["PyTorch", "JAX", "TensorFlow Quantum"] },
  { group: "Languages",     items: ["Python", "Julia"] },
];

export function QuantumPage() {
  return (
    <>
      <div className={styles.page}>
        {/* Hero */}
        <header className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.breadcrumb}>
              <a href="/">Home</a>
              <span>/</span>
              <span style={{ color: "rgba(255,255,255,0.55)" }}>Quantum Computing</span>
            </div>
            <div className={styles.heroMeta}>
              <span className={styles.tag}>PhD Research</span>
              <span className={styles.tag}>NISQ · Beyond</span>
              <span className={styles.tagStatus}>Active</span>
            </div>
            <h1 className={styles.title}>Quantum<br />Computing</h1>
            <p className={styles.subtitle}>
              Researching near-term quantum algorithms, error mitigation strategies,
              and the intersection of quantum computation with machine learning —
              building toward practical quantum advantage.
            </p>
          </div>
          <div className={styles.circuitBg} aria-hidden="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={styles.circuitLine} style={{ animationDelay: `${i * 0.4}s` }} />
            ))}
          </div>
        </header>

        {/* Research areas */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Research Areas</h2>
          <div className={styles.areaGrid}>
            {AREAS.map((a) => (
              <div key={a.title} className={styles.areaCard}>
                <span className={styles.areaIcon}>{a.icon}</span>
                <h3 className={styles.areaTitle}>{a.title}</h3>
                <p className={styles.areaBody}>{a.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Stack */}
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Tools & Stack</h2>
          <div className={styles.stackGrid}>
            {STACK.map((g) => (
              <div key={g.group} className={styles.stackGroup}>
                <span className={styles.stackLabel}>{g.group}</span>
                <div className={styles.stackPills}>
                  {g.items.map((item) => (
                    <span key={item} className={styles.pill}>{item}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Publications link */}
        <section className={styles.section}>
          <div className={styles.pubBanner}>
            <div>
              <h3 className={styles.pubTitle}>Publications & Preprints</h3>
              <p className={styles.pubSub}>Peer-reviewed work and arXiv preprints from ongoing PhD research.</p>
            </div>
            <a href="/research" className={styles.pubCta}>View Research →</a>
          </div>
        </section>
      </div>
      <Contact />
    </>
  );
}
