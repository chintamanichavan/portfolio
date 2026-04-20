import { useState, useEffect, useRef } from "react";
import styles from "./AgentPipeline.module.css";

type Stage = "idle" | "retrieving" | "reasoning" | "verifying" | "done";

const SAMPLE_QUERY = "How does quantum error correction impact near-term ML inference on NISQ devices?";

const RETRIEVED_DOCS = [
  { id: 1, title: "Surface Code Error Mitigation", snippet: "Surface code implementations reduce logical error rates by ~10× vs. physical qubits, enabling reliable quantum memory for variational algorithms..." },
  { id: 2, title: "NISQ Noise & Gradient Estimation", snippet: "Depolarising noise in NISQ devices introduces systematic bias in gradient estimation, degrading convergence of quantum-classical hybrid models..." },
  { id: 3, title: "QEC Overhead in Fault-Tolerant ML", snippet: "Fault-tolerant QEC requires T-gate distillation, adding ~1000× qubit overhead — impractical for current NISQ hardware but critical beyond 2030..." },
];

const REASONING_STEPS = [
  "Analysing relationship between QEC fidelity and gradient noise...",
  "Identifying threshold where QEC overhead becomes worthwhile for ML workloads...",
  "Cross-referencing surface code latency with ML inference time budgets...",
  "Synthesising findings from 3 retrieved sources...",
];

const CHECKS = [
  { label: "Answer grounded in retrieved context", pass: true },
  { label: "No factual contradictions detected", pass: true },
  { label: "Claims supported by citations [1][2][3]", pass: true },
];

const FINAL_ANSWER =
  "Near-term QEC provides limited benefit for ML inference on NISQ devices. While surface codes reduce logical error rates ~10× [1], the required qubit overhead (~1000×) [3] makes fault-tolerant inference infeasible until post-2030 hardware. For current NISQ systems, error mitigation techniques (ZNE, PEC) offer a practical alternative, though systematic gradient bias [2] remains a key bottleneck for hybrid quantum-classical ML training.";

function useTypewriter(text: string, active: boolean, speed = 18) {
  const [displayed, setDisplayed] = useState("");
  const idx = useRef(0);

  useEffect(() => {
    if (!active) { setDisplayed(""); idx.current = 0; return; }
    idx.current = 0;
    setDisplayed("");
    const tick = () => {
      idx.current += 1;
      setDisplayed(text.slice(0, idx.current));
      if (idx.current < text.length) setTimeout(tick, speed);
    };
    const t = setTimeout(tick, 80);
    return () => clearTimeout(t);
  }, [active, text, speed]);

  return displayed;
}

export function AgentPipeline() {
  const [stage, setStage]           = useState<Stage>("idle");
  const [docCount, setDocCount]     = useState(0);
  const [stepIdx, setStepIdx]       = useState(0);
  const [checkIdx, setCheckIdx]     = useState(0);
  const [showOutput, setShowOutput] = useState(false);

  const answer = useTypewriter(FINAL_ANSWER, showOutput, 14);

  const reset = () => {
    setStage("idle");
    setDocCount(0);
    setStepIdx(0);
    setCheckIdx(0);
    setShowOutput(false);
  };

  const run = () => {
    if (stage !== "idle") { reset(); return; }

    setStage("retrieving");
    let d = 0;
    const revealDoc = () => {
      d += 1;
      setDocCount(d);
      if (d < RETRIEVED_DOCS.length) setTimeout(revealDoc, 700);
      else {
        setTimeout(() => {
          setStage("reasoning");
          let s = 0;
          const nextStep = () => {
            setStepIdx(s);
            s += 1;
            if (s < REASONING_STEPS.length) setTimeout(nextStep, 900);
            else {
              setTimeout(() => {
                setStage("verifying");
                let c = 0;
                const nextCheck = () => {
                  setCheckIdx(c + 1);
                  c += 1;
                  if (c < CHECKS.length) setTimeout(nextCheck, 700);
                  else setTimeout(() => { setStage("done"); setShowOutput(true); }, 600);
                };
                nextCheck();
              }, 400);
            }
          };
          nextStep();
        }, 500);
      }
    };
    setTimeout(revealDoc, 400);
  };

  const statusOf = (s: Stage): "idle" | "active" | "done" => {
    const order: Stage[] = ["idle", "retrieving", "reasoning", "verifying", "done"];
    const cur = order.indexOf(stage);
    const tgt = order.indexOf(s);
    if (cur === tgt) return "active";
    if (cur > tgt)   return "done";
    return "idle";
  };

  return (
    <div className={styles.root}>
      {/* Query bar */}
      <div className={styles.queryBar}>
        <span className={styles.queryLabel}>QUERY</span>
        <p className={styles.queryText}>{SAMPLE_QUERY}</p>
        <button
          className={`${styles.runBtn} ${stage !== "idle" ? styles.runBtnReset : ""}`}
          onClick={run}
        >
          {stage === "idle" ? "▶  Run Pipeline" : stage === "done" ? "↺  Reset" : "Running…"}
        </button>
      </div>

      {/* Pipeline */}
      <div className={styles.pipeline}>

        {/* Retriever */}
        <div className={styles.row}>
          <AgentNode
            label="Retriever"
            icon="⬡"
            description="Hybrid search · BM25 + vector · re-ranking"
            status={stage === "retrieving" ? "active" : stage === "idle" ? "idle" : "done"}
          />
          <div className={`${styles.outputPanel} ${docCount > 0 ? styles.outputVisible : ""}`}>
            {RETRIEVED_DOCS.slice(0, docCount).map((doc) => (
              <div key={doc.id} className={styles.docChunk}>
                <span className={styles.docId}>[{doc.id}]</span>
                <strong>{doc.title}</strong>
                <p>{doc.snippet}</p>
              </div>
            ))}
          </div>
        </div>

        <Connector active={stage !== "idle" && stage !== "retrieving"} />

        {/* Reasoner */}
        <div className={styles.row}>
          <AgentNode
            label="Reasoner"
            icon="◈"
            description="Multi-hop chain-of-thought · Claude 3.5"
            status={statusOf("reasoning")}
          />
          <div className={`${styles.outputPanel} ${stage === "reasoning" || stage === "verifying" || stage === "done" ? styles.outputVisible : ""}`}>
            {REASONING_STEPS.slice(0, stepIdx + 1).map((s, i) => (
              <div key={i} className={styles.reasonStep}>
                <span className={styles.stepArrow}>→</span> {s}
              </div>
            ))}
          </div>
        </div>

        <Connector active={stage === "verifying" || stage === "done"} />

        {/* Verifier */}
        <div className={styles.row}>
          <AgentNode
            label="Verifier"
            icon="◉"
            description="Grounding check · contradiction detection · safety"
            status={statusOf("verifying")}
          />
          <div className={`${styles.outputPanel} ${stage === "verifying" || stage === "done" ? styles.outputVisible : ""}`}>
            {CHECKS.slice(0, checkIdx).map((c, i) => (
              <div key={i} className={`${styles.check} ${c.pass ? styles.checkPass : styles.checkFail}`}>
                {c.pass ? "✓" : "✗"} {c.label}
              </div>
            ))}
          </div>
        </div>

        {/* Output */}
        {stage === "done" && (
          <div className={styles.outputBlock}>
            <span className={styles.outputLabel}>OUTPUT</span>
            <p className={styles.outputAnswer}>
              {answer}
              {answer.length < FINAL_ANSWER.length && <span className={styles.cursor}>▌</span>}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function AgentNode({ label, icon, description, status }: {
  label: string;
  icon: string;
  description: string;
  status: "idle" | "active" | "done";
}) {
  return (
    <div className={`${styles.node} ${styles[`node_${status}`]}`}>
      <div className={styles.nodeIcon}>{icon}</div>
      <div>
        <div className={styles.nodeLabel}>{label}</div>
        <div className={styles.nodeDesc}>{description}</div>
      </div>
      {status === "active" && <span className={styles.spinner} />}
      {status === "done"   && <span className={styles.nodeDone}>✓</span>}
    </div>
  );
}

function Connector({ active }: { active: boolean }) {
  return (
    <div className={styles.connector}>
      <div className={`${styles.connectorLine} ${active ? styles.connectorActive : ""}`} />
      <div className={`${styles.connectorDot}  ${active ? styles.connectorDotActive : ""}`} />
    </div>
  );
}
