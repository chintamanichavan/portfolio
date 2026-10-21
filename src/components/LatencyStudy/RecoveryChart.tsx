import { formatNs, formatRange, spread } from "../../lib/latencyStudy";
import type { FeedKind, FeedStage } from "../../lib/latencyStudy";
import styles from "./LatencyStudy.module.css";

const W = 760, LEFT = 190, RIGHT = 90, ROW = 30, GAP = 22, TOP = 8, AXIS = 34;
const KINDS: { kind: FeedKind; label: string }[] = [
  { kind: "gap_declared", label: "Gap declared" },
  { kind: "cycle_completed", label: "Snapshot cycle completed" },
];

/** The feed handler's two kinds of recovery call, before and after the fix:
 *  the middle of the three runs' medians, with a whisker over all three. */
export function RecoveryChart({ stages }: { stages: FeedStage[] }) {
  const rows = KINDS.flatMap(({ kind, label }) => stages.map((stage, i) => ({
    key: `${kind}-${stage.key}`, label: i === 0 ? label : "", stage: stage.label, after: i > 0,
    value: spread(stage.runs, (r) => r.latency_ns[kind].p50),
  })));
  const top = Math.ceil(Math.max(...rows.map((r) => r.value.high)) / 10_000) * 10_000;
  const H = TOP + rows.length * ROW + (KINDS.length - 1) * GAP + AXIS;
  const x = (ns: number) => LEFT + (ns / top) * (W - LEFT - RIGHT);
  const y = (i: number) => TOP + i * ROW + Math.floor(i / stages.length) * GAP;
  const ticks = Array.from({ length: top / 10_000 + 1 }, (_, i) => i * 10_000);

  return (
    <figure className={styles.chart} style={{ margin: 0 }}>
      <div className={styles.legend}>
        <span className={styles.key}><i className={styles.band} style={{ background: "#7a8cb8" }} />before</span>
        <span className={styles.key}><i className={styles.band} style={{ background: "var(--signal)" }} />after fix 1</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Median time of the feed handler's recovery calls. Declaring a gap fell from about 27 microseconds to about 1; completing a snapshot cycle fell from about 29 to about 21, most of it replaying buffered packets.">
        {ticks.map((ns) => (
          <g key={ns}>
            <line className={styles.grid} x1={x(ns)} x2={x(ns)} y1={TOP} y2={H - AXIS} />
            <text className={styles.tick} x={x(ns)} y={H - AXIS + 16} textAnchor="middle">{ns === 0 ? "0" : formatNs(ns)}</text>
          </g>
        ))}
        {rows.map((row, i) => (
          <g key={row.key}>
            {row.label && <text className={styles.stageName} x={0} y={y(i) + ROW - 4}>{row.label}</text>}
            <rect x={x(0)} y={y(i) + 4} width={x(row.value.mid) - x(0)} height={ROW - 10} fill={row.after ? "var(--signal)" : "#7a8cb8"} />
            <line className={styles.whisker} stroke="var(--ink)" x1={x(row.value.low)} x2={x(row.value.high)} y1={y(i) + ROW / 2 - 1} y2={y(i) + ROW / 2 - 1} />
            <text className={styles.tick} x={x(row.value.high) + 8} y={y(i) + ROW / 2 + 3}>{formatRange(row.value)}</text>
          </g>
        ))}
        <line className={styles.axis} x1={LEFT} x2={W - RIGHT} y1={H - AXIS} y2={H - AXIS} />
      </svg>
    </figure>
  );
}
