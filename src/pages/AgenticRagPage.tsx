import { AgentPipeline } from "../components/AgentPipeline";
import { Contact } from "../components";
import styles from "./AgenticRagPage.module.css";

const TECH = [
  { group: "Orchestration",  items: ["LangGraph", "CrewAI"] },
  { group: "LLM",            items: ["Claude 3.5 Sonnet", "GPT-4o"] },
  { group: "Retrieval",      items: ["Qdrant", "text-embedding-3", "BM25"] },
  { group: "Guardrails",     items: ["Guardrails AI", "RAGAS", "TruLens"] },
  { group: "Backend",        items: ["FastAPI", "Python 3.12", "Docker"] },
  { group: "Frontend",       items: ["React", "TypeScript", "Vite"] },
];

const ARCH = [
  {
    step: "01",
    title: "Query Rewriting",
    body: "The Retriever agent rewrites the user query into multiple sub-queries to maximise recall, then runs hybrid BM25 + vector search across the indexed corpus.",
  },
  {
    step: "02",
    title: "Multi-hop Reasoning",
    body: "The Reasoner agent performs chain-of-thought reasoning across retrieved chunks, building a structured answer with explicit citation pointers [1][2][3].",
  },
  {
    step: "03",
    title: "Verification Loop",
    body: "The Verifier checks: (a) grounding — is every claim traceable to a retrieved doc? (b) consistency — does the answer contradict itself? (c) safety — does it violate domain guardrails? If any check fails, the answer is sent back to the Reasoner.",
  },
];

export function AgenticRagPage() {
  return (
    <>
      <div className={styles.page}>
        {/* ── Hero ── */}
        <header className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.breadcrumb}>
              <a href="/">Home</a>
              <span>/</span>
              <a href="/projects">Projects</a>
              <span>/</span>
              <span style={{ color: "rgba(255,255,255,0.55)" }}>Agentic RAG</span>
            </div>
            <div className={styles.heroMeta}>
              <span className={styles.tag}>AI / ML Systems</span>
              <span className={styles.tag}>2025</span>
              <span className={styles.tagWip}>In Progress</span>
            </div>
            <h1 className={styles.title}>Autonomous Agentic<br />RAG with Guardrails</h1>
            <p className={styles.subtitle}>
              A multi-agent retrieval system that reasons across a corpus, verifies
              its own outputs for hallucinations, and loops back when checks fail —
              before surfacing a cited, grounded answer.
            </p>
            <div className={styles.heroCtas}>
              <a
                href="https://github.com/chintamani/agentic-rag"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.ctaOutline}
              >
                GitHub →
              </a>
            </div>
          </div>
        </header>

        {/* ── Live demo ── */}
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Live Pipeline Demo</h2>
            <p className={styles.sectionSub}>
              Click <strong>Run Pipeline</strong> to watch the three agents work in sequence.
            </p>
          </div>
          <AgentPipeline />
        </section>

        {/* ── Architecture ── */}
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

        {/* ── Tech stack ── */}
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
