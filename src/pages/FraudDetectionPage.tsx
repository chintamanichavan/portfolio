import { FraudPipeline } from "../components/FraudPipeline";
import { Contact } from "../components";
import styles from "./AgenticRagPage.module.css";

const TECH = [
  { group: "Stream Ingestion",  items: ["Apache Kafka", "Faust", "Avro"] },
  { group: "ML / Scoring",      items: ["XGBoost", "LightGBM", "SHAP"] },
  { group: "Feature Store",     items: ["Redis", "Feast", "PostgreSQL"] },
  { group: "Guardrails",        items: ["Great Expectations", "Pydantic"] },
  { group: "Backend",           items: ["FastAPI", "Python 3.12", "Docker"] },
  { group: "Observability",     items: ["Prometheus", "Grafana", "OpenTelemetry"] },
];

const ARCH = [
  {
    step: "01",
    title: "Resilient Ingestion",
    body: "Transactions arrive via Kafka with schema validation (Avro + Great Expectations). Duplicate events are deduplicated using idempotency keys before entering the scoring queue.",
  },
  {
    step: "02",
    title: "Real-Time Feature Engineering",
    body: "A feature server computes velocity windows, geo-delta, merchant risk category, and 90-day behavioural baseline — all in <5 ms using Redis-backed pre-computed aggregates.",
  },
  {
    step: "03",
    title: "Immutable Audit Trail",
    body: "Every transaction — approved or rejected — is written to an append-only audit log with SHAP feature contributions, decision timestamp, model version, and a compliance export hook.",
  },
];

export function FraudDetectionPage() {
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
              <span style={{ color: "rgba(255,255,255,0.55)" }}>Fraud Detection</span>
            </div>
            <div className={styles.heroMeta}>
              <span className={styles.tag}>FinTech</span>
              <span className={styles.tag}>AI / ML</span>
              <span className={styles.tag}>2025</span>
              <span className={styles.tagWip}>In Progress</span>
            </div>
            <h1 className={styles.title}>Trustworthy Fraud<br />Detection Pipeline</h1>
            <p className={styles.subtitle}>
              A resilient transaction pipeline that ingests, engineers features, risk-scores,
              and auto-generates an immutable audit trail — with explainability baked in at
              every stage.
            </p>
            <div className={styles.heroCtas}>
              <a
                href="https://github.com/chintamani/fraud-detection"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.ctaOutline}
              >
                GitHub →
              </a>
            </div>
          </div>
        </header>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Live Pipeline Demo</h2>
            <p className={styles.sectionSub}>
              Select a transaction and click <strong>Run Pipeline</strong> to watch
              ingestion → feature engineering → risk scoring → decision → audit trail.
            </p>
          </div>
          <FraudPipeline />
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>How It Works</h2>
          </div>
          <div className={styles.archGrid}>
            {ARCH.map((a) => (
              <div key={a.step} className={styles.archCard}>
                <span className={styles.archStep}>{a.step}</span>
                <h3 className={styles.archTitle}>{a.title}</h3>
                <p className={styles.archBody}>{a.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Stack</h2>
          </div>
          <div className={styles.stackGrid}>
            {TECH.map((g) => (
              <div key={g.group} className={styles.stackGroup}>
                <span className={styles.stackGroupLabel}>{g.group}</span>
                <div className={styles.stackItems}>
                  {g.items.map((item) => (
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
