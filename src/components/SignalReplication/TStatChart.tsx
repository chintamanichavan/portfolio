import { useState } from "react";
import { binT, normalDensity } from "../../lib/signalReplication";
import type { SignalRow } from "../../lib/signalReplication";
import styles from "./SignalReplication.module.css";

const FROM = -2, TO = 12, WIDTH = 0.5;
const W = 760, H = 300, LEFT = 40, RIGHT = 12, TOP = 18, BOTTOM = 40;

/** How strong each of the 212 signals was in its own paper's years: one bar
 *  per half-unit of t, coloured by the bar it cleared, with the t = 2 and
 *  t = 3 lines and what pure noise would give. */
export function TStatChart({ rows }: { rows: SignalRow[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const bins = binT(rows, FROM, TO, WIDTH);
  const tallest = Math.max(...bins.map((b) => b.counts.t3 + b.counts.t2 + b.counts.neither));
  const top = Math.ceil(tallest / 5) * 5;
  const x = (t: number) => LEFT + ((t - FROM) / (TO - FROM)) * (W - LEFT - RIGHT);
  const y = (n: number) => H - BOTTOM - (n / top) * (H - TOP - BOTTOM);
  const barWidth = x(FROM + WIDTH) - x(FROM);

  // If every signal were noise, this many would land in each bin.
  const noise = Array.from({ length: 81 }, (_, i) => {
    const t = FROM + (i / 80) * (TO - FROM);
    return `${i === 0 ? "M" : "L"}${x(t).toFixed(1)},${y(Math.min(top, rows.length * WIDTH * normalDensity(t))).toFixed(1)}`;
  }).join(" ");

  const shown = hovered === null ? null : bins[hovered];
  return (
    <figure className={styles.chart} style={{ margin: 0 }}>
      <div className={styles.legend}>
        <span className={styles.key}><i className={styles.below} style={{ background: "#cbd2e5" }} />below t = 2</span>
        <span className={styles.key}><i style={{ background: "#7a8cb8" }} />past t = 2, short of 3</span>
        <span className={styles.key}><i style={{ background: "var(--ink)" }} />past t = 3</span>
        <span className={styles.key}><i className={styles.keyDash} style={{ borderColor: "var(--soft)" }} />if every signal were noise</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Histogram of the 212 signals' t-statistics in their own sample years. Most sit well above t = 2, far from where noise would put them." onPointerLeave={() => setHovered(null)}>
        {[0, top / 2, top].map((n) => (
          <g key={n}>
            <line className={styles.grid} x1={LEFT} x2={W - RIGHT} y1={y(n)} y2={y(n)} />
            <text className={styles.tick} x={LEFT - 8} y={y(n) + 4} textAnchor="end">{n}</text>
          </g>
        ))}
        {bins.map((bin, i) => {
          let base = 0;
          const parts = (["neither", "t2", "t3"] as const).map((kind) => {
            const n = bin.counts[kind];
            const rect = n > 0 ? <rect key={kind} className={kind === "t3" ? styles.past : kind === "t2" ? styles.between : styles.below} x={x(bin.from) + 1} y={y(base + n)} width={barWidth - 2} height={y(base) - y(base + n)} /> : null;
            base += n;
            return rect;
          });
          return (
            <g key={i} onPointerEnter={() => setHovered(i)}>
              <rect x={x(bin.from)} y={TOP} width={barWidth} height={H - TOP - BOTTOM} fill="transparent" />
              {parts}
            </g>
          );
        })}
        <path className={styles.noise} d={noise} />
        {[{ t: 2, cls: styles.usual, label: "t = 2" }, { t: 3, cls: styles.strict, label: "t = 3" }].map((line) => (
          <g key={line.t}>
            <line className={`${styles.barLine} ${line.cls}`} x1={x(line.t)} x2={x(line.t)} y1={TOP - 6} y2={H - BOTTOM} />
            <text className={styles.lineLabel} x={x(line.t) + 5} y={TOP + 4} fill={line.t === 3 ? "var(--signal)" : "#5b678a"}>{line.label}</text>
          </g>
        ))}
        <line className={styles.axis} x1={LEFT} x2={W - RIGHT} y1={H - BOTTOM} y2={H - BOTTOM} />
        {[-2, 0, 2, 4, 6, 8, 10, 12].map((t) => (
          <text key={t} className={styles.tick} x={x(t)} y={H - BOTTOM + 16} textAnchor="middle">{t}</text>
        ))}
        <text className={styles.axisName} x={(LEFT + W - RIGHT) / 2} y={H - 4} textAnchor="middle">t-statistic in the paper's own years (12 and above in the last bar)</text>
      </svg>
      {shown && (
        <div className={styles.tip} style={{ left: `${((x(shown.from) + barWidth / 2) / W) * 100}%`, top: 30 }}>
          <b>t {shown.from.toFixed(1)} to {shown.to.toFixed(1)}</b><br />
          {shown.counts.t3 + shown.counts.t2 + shown.counts.neither} signals
        </div>
      )}
    </figure>
  );
}
