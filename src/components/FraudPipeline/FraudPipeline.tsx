import { useState, useEffect, useRef } from "react";
import styles from "./FraudPipeline.module.css";

type Stage = "idle" | "ingesting" | "features" | "scoring" | "decision" | "audit" | "done";
type Decision = "APPROVED" | "FLAGGED" | "REJECTED";

interface Transaction {
  id: string;
  amount: string;
  merchant: string;
  location: string;
  time: string;
  card: string;
  riskScore: number;
  decision: Decision;
  features: { label: string; value: string; anomaly?: boolean }[];
  auditId: string;
  explanation: string;
}

const TRANSACTIONS: Transaction[] = [
  {
    id: "TXN-00291A",
    amount: "$42.50",
    merchant: "Whole Foods Market",
    location: "San Francisco, CA",
    time: "09:14:22 UTC",
    card: "**** 4821",
    riskScore: 0.04,
    decision: "APPROVED",
    features: [
      { label: "Velocity (1h)",        value: "2 txns — normal" },
      { label: "Geo match",            value: "Home region ✓" },
      { label: "Merchant category",    value: "Grocery — low risk" },
      { label: "Behavioural pattern",  value: "Consistent with history" },
    ],
    auditId: "AUD-8F3C2A",
    explanation: "All signals within normal baseline. Velocity, location, and merchant category consistent with cardholder profile.",
  },
  {
    id: "TXN-00291B",
    amount: "$3,799.00",
    merchant: "ElectroHub Online",
    location: "Lagos, NG",
    time: "03:47:11 UTC",
    card: "**** 4821",
    riskScore: 0.81,
    decision: "FLAGGED",
    features: [
      { label: "Velocity (1h)",        value: "7 txns — high", anomaly: true },
      { label: "Geo match",            value: "5,400 mi from home", anomaly: true },
      { label: "Merchant category",    value: "Electronics — elevated" },
      { label: "Behavioural pattern",  value: "Outlier vs. 90-day history", anomaly: true },
    ],
    auditId: "AUD-9D1F4B",
    explanation: "Multiple concurrent anomalies: cross-continental transaction at 3 AM with elevated velocity. Routed to manual review queue.",
  },
  {
    id: "TXN-00291C",
    amount: "$12,000.00",
    merchant: "Crypto Exchange XYZ",
    location: "Unknown proxy",
    time: "14:22:05 UTC",
    card: "**** 4821",
    riskScore: 0.97,
    decision: "REJECTED",
    features: [
      { label: "Velocity (1h)",        value: "19 txns — critical", anomaly: true },
      { label: "Geo match",            value: "Anonymised proxy IP", anomaly: true },
      { label: "Merchant category",    value: "Crypto — very high risk", anomaly: true },
      { label: "Behavioural pattern",  value: "No prior crypto activity", anomaly: true },
    ],
    auditId: "AUD-2E7A9C",
    explanation: "Maximum risk threshold exceeded. All four feature signals flagged as anomalous. Transaction blocked and card temporarily frozen pending cardholder verification.",
  },
];

function RiskBar({ score, active }: { score: number; active: boolean }) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    if (!active) { setDisplayed(0); return; }
    let frame: number;
    const start = performance.now();
    const duration = 900;
    const animate = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      setDisplayed(t * score);
      if (t < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [active, score]);

  const pct = Math.round(displayed * 100);
  const colour = score < 0.3 ? "#4ade80" : score < 0.7 ? "#fbbf24" : "#f87171";

  return (
    <div className={styles.riskBarWrap}>
      <div className={styles.riskBarTrack}>
        <div
          className={styles.riskBarFill}
          style={{ width: `${pct}%`, background: colour }}
        />
      </div>
      <span className={styles.riskScore} style={{ color: colour }}>
        {displayed.toFixed(2)}
      </span>
    </div>
  );
}

export function FraudPipeline() {
  const [txIdx, setTxIdx] = useState(0);
  const [stage, setStage] = useState<Stage>("idle");
  const [featCount, setFeatCount] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const tx = TRANSACTIONS[txIdx]!;

  const clear = () => timers.current.forEach(clearTimeout);

  const reset = () => {
    clear();
    setStage("idle");
    setFeatCount(0);
  };

  const run = () => {
    if (stage !== "idle") { reset(); return; }

    const schedule = (fn: () => void, ms: number) => {
      const t = setTimeout(fn, ms);
      timers.current.push(t);
    };

    setStage("ingesting");
    schedule(() => setStage("features"),  900);

    // reveal features one by one
    tx.features.forEach((_, i) => {
      schedule(() => setFeatCount(i + 1), 900 + (i + 1) * 500);
    });

    const afterFeats = 900 + tx.features.length * 500 + 200;
    schedule(() => setStage("scoring"),  afterFeats);
    schedule(() => setStage("decision"), afterFeats + 1100);
    schedule(() => setStage("audit"),    afterFeats + 1900);
    schedule(() => setStage("done"),     afterFeats + 2600);
  };

  const switchTx = (i: number) => {
    reset();
    setTxIdx(i);
  };

  const decisionClass = {
    APPROVED: styles.decisionApproved,
    FLAGGED:  styles.decisionFlagged,
    REJECTED: styles.decisionRejected,
  }[tx.decision];

  const nodeStatus = (s: Stage): "idle" | "active" | "done" => {
    const order: Stage[] = ["idle", "ingesting", "features", "scoring", "decision", "audit", "done"];
    const cur = order.indexOf(stage);
    const tgt = order.indexOf(s);
    if (cur === tgt)   return "active";
    if (cur > tgt)     return "done";
    return "idle";
  };

  return (
    <div className={styles.root}>
      {/* Transaction selector */}
      <div className={styles.topBar}>
        <span className={styles.topLabel}>SELECT TRANSACTION</span>
        <div className={styles.txTabs}>
          {TRANSACTIONS.map((t, i) => (
            <button
              key={t.id}
              className={`${styles.txTab} ${txIdx === i ? styles.txTabActive : ""}`}
              onClick={() => switchTx(i)}
            >
              {t.id}
              <span className={`${styles.txTabBadge} ${styles[`badge_${t.decision}`]}`}>
                {t.decision}
              </span>
            </button>
          ))}
        </div>
        <button
          className={`${styles.runBtn} ${stage !== "idle" ? styles.runBtnReset : ""}`}
          onClick={run}
        >
          {stage === "idle" ? "▶  Run Pipeline" : stage === "done" ? "↺  Reset" : "Running…"}
        </button>
      </div>

      {/* Transaction card */}
      <div className={styles.txCard}>
        <div className={styles.txField}><span>ID</span><strong>{tx.id}</strong></div>
        <div className={styles.txField}><span>Amount</span><strong>{tx.amount}</strong></div>
        <div className={styles.txField}><span>Merchant</span><strong>{tx.merchant}</strong></div>
        <div className={styles.txField}><span>Location</span><strong>{tx.location}</strong></div>
        <div className={styles.txField}><span>Time</span><strong>{tx.time}</strong></div>
        <div className={styles.txField}><span>Card</span><strong>{tx.card}</strong></div>
      </div>

      {/* Pipeline */}
      <div className={styles.pipeline}>

        {/* Stage 1: Ingestion */}
        <PipeNode
          label="Ingestion"
          icon="⬡"
          desc="Schema validation · deduplication · Kafka stream"
          status={nodeStatus("ingesting")}
        />

        <PipeArrow active={nodeStatus("features") !== "idle"} />

        {/* Stage 2: Feature Engineering */}
        <div className={styles.stageRow}>
          <PipeNode
            label="Feature Engineering"
            icon="◈"
            desc="Velocity · geo-delta · behavioural baseline · merchant risk"
            status={nodeStatus("features")}
          />
          <div className={`${styles.panel} ${stage !== "idle" && stage !== "ingesting" ? styles.panelVisible : ""}`}>
            {tx.features.slice(0, featCount).map((f) => (
              <div key={f.label} className={`${styles.featRow} ${f.anomaly ? styles.featAnomaly : ""}`}>
                <span className={styles.featLabel}>{f.label}</span>
                <span className={styles.featValue}>{f.value}</span>
              </div>
            ))}
          </div>
        </div>

        <PipeArrow active={nodeStatus("scoring") !== "idle"} />

        {/* Stage 3: Risk Scoring */}
        <div className={styles.stageRow}>
          <PipeNode
            label="Risk Scoring"
            icon="◉"
            desc="Gradient-boosted ensemble · SHAP explanations"
            status={nodeStatus("scoring")}
          />
          <div className={`${styles.panel} ${nodeStatus("scoring") !== "idle" ? styles.panelVisible : ""}`}>
            <span className={styles.panelLabel}>RISK SCORE</span>
            <RiskBar score={tx.riskScore} active={stage === "scoring" || stage === "decision" || stage === "audit" || stage === "done"} />
          </div>
        </div>

        <PipeArrow active={nodeStatus("decision") !== "idle"} />

        {/* Stage 4: Decision */}
        <div className={styles.stageRow}>
          <PipeNode
            label="Decision Engine"
            icon="▣"
            desc="Threshold rules · override policies · rate limiting"
            status={nodeStatus("decision")}
          />
          <div className={`${styles.panel} ${nodeStatus("decision") !== "idle" ? styles.panelVisible : ""}`}>
            <span className={`${styles.decisionBadge} ${decisionClass}`}>{tx.decision}</span>
          </div>
        </div>

        <PipeArrow active={nodeStatus("audit") !== "idle"} />

        {/* Stage 5: Audit Trail */}
        <div className={styles.stageRow}>
          <PipeNode
            label="Audit Trail"
            icon="☰"
            desc="Immutable log · SHAP values · compliance export"
            status={nodeStatus("audit")}
          />
          <div className={`${styles.panel} ${nodeStatus("audit") !== "idle" ? styles.panelVisible : ""}`}>
            <div className={styles.auditEntry}>
              <span className={styles.auditId}>{tx.auditId}</span>
              <p className={styles.auditText}>{tx.explanation}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PipeNode({ label, icon, desc, status }: {
  label: string; icon: string; desc: string;
  status: "idle" | "active" | "done";
}) {
  return (
    <div className={`${styles.node} ${styles[`node_${status}`]}`}>
      <span className={styles.nodeIcon}>{icon}</span>
      <div>
        <div className={styles.nodeLabel}>{label}</div>
        <div className={styles.nodeDesc}>{desc}</div>
      </div>
      {status === "active" && <span className={styles.spinner} />}
      {status === "done"   && <span className={styles.nodeDone}>✓</span>}
    </div>
  );
}

function PipeArrow({ active }: { active: boolean }) {
  return (
    <div className={styles.arrow}>
      <div className={`${styles.arrowLine} ${active ? styles.arrowActive : ""}`} />
      <div className={`${styles.arrowHead} ${active ? styles.arrowActive : ""}`}>▾</div>
    </div>
  );
}
