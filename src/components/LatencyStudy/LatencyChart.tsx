import { useState } from "react";
import { firstRun, formatRange, logShare, spread } from "../../lib/latencyStudy";
import type { Stage, Stat } from "../../lib/latencyStudy";
import styles from "./LatencyStudy.module.css";

const FROM = 50, TO = 200_000;
const W = 760, H = 360, LEFT = 58, RIGHT = 40, TOP = 14, BOTTOM = 52;
const TICKS = [{ ns: 100, label: "100 ns" }, { ns: 1000, label: "1 µs" }, { ns: 10_000, label: "10 µs" }, { ns: 100_000, label: "100 µs" }];

const SERIES: { stat: Stat; label: string }[] = [
  { stat: "p50", label: "median" },
  { stat: "p99", label: "p99" },
  { stat: "p99_9", label: "p99.9" },
  { stat: "p99_99", label: "p99.99" },
  { stat: "max", label: "worst call" },
];

/** Every call's latency at five percentiles, after each fix, on a log scale.
 *  Each point is the middle of three runs; its whisker spans all three. The
 *  band is the worst call of a busy loop with no engine in it, timed the same
 *  way: the machine's own noise. */
export function LatencyChart({ stages, changes }: { stages: Stage[]; changes: string[] }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const x = (i: number) => LEFT + (i / (stages.length - 1)) * (W - LEFT - RIGHT);
  const y = (ns: number) => H - BOTTOM - logShare(ns, FROM, TO) * (H - TOP - BOTTOM);
  const column = (W - LEFT - RIGHT) / (stages.length - 1);

  const noiseRuns = stages.flatMap((s) => s.runs).filter((r) => r.busy_loop);
  const noise = noiseRuns.length > 0 ? spread(noiseRuns, (r) => r.busy_loop?.max ?? 0) : null;

  const shown = hovered === null ? null : stages[hovered];
  return (
    <figure className={styles.chart} style={{ margin: 0 }}>
      <div className={styles.legend}>
        {SERIES.map((s) => (
          <span key={s.stat} className={styles.key}><i className={`${styles[s.stat]} ${s.stat === "max" ? styles.dotted : ""}`} />{s.label}</span>
        ))}
        {noise && <span className={styles.key}><i className={styles.band} />worst call of a loop with no engine in it</span>}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Latency of every engine call at five percentiles after each of four fixes. p99.9 falls from about 7 microseconds to about 310 nanoseconds; the worst call falls to the level of the machine's own noise." onPointerLeave={() => setHovered(null)}>
        {TICKS.map(({ ns, label }) => (
          <g key={ns}>
            <line className={styles.grid} x1={LEFT} x2={W - RIGHT} y1={y(ns)} y2={y(ns)} />
            <text className={styles.tick} x={LEFT - 8} y={y(ns) + 4} textAnchor="end">{label}</text>
          </g>
        ))}
        {noise && (
          <g>
            <rect className={styles.noise} x={LEFT} width={W - LEFT - RIGHT} y={y(noise.high) - 3} height={y(noise.low) - y(noise.high) + 6} />
            <text className={styles.noiseLabel} x={LEFT + 6} y={y(noise.high) - 7}>machine noise</text>
          </g>
        )}
        {hovered !== null && <rect className={styles.hover} x={x(hovered) - column / 2} width={column} y={TOP} height={H - TOP - BOTTOM} />}
        {SERIES.map(({ stat }) => {
          const points = stages.map((s) => spread(s.runs, (r) => r.all[stat]));
          const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(p.mid).toFixed(1)}`).join(" ");
          return (
            <g key={stat}>
              <path className={`${styles.line} ${styles[stat]}`} d={d} />
              {points.map((p, i) => (
                <g key={i}>
                  <line className={`${styles.whisker} ${styles[stat]}`} x1={x(i)} x2={x(i)} y1={y(p.high)} y2={y(p.low)} />
                  <circle className={`${styles.dot} ${styles[stat]}`} cx={x(i)} cy={y(p.mid)} r={stat === "p99_9" ? 5 : 4} />
                </g>
              ))}
            </g>
          );
        })}
        <line className={styles.axis} x1={LEFT} x2={W - RIGHT} y1={H - BOTTOM} y2={H - BOTTOM} />
        {stages.map((s, i) => (
          <g key={s.key}>
            <text className={styles.stageName} x={x(i)} y={H - BOTTOM + 20} textAnchor="middle">{s.label}</text>
            <text className={styles.stageChange} x={x(i)} y={H - BOTTOM + 36} textAnchor="middle">{changes[i]}</text>
            <rect x={x(i) - column / 2} width={column} y={TOP} height={H - TOP} fill="transparent" onPointerEnter={() => setHovered(i)} />
          </g>
        ))}
      </svg>
      {shown && (
        <div className={styles.tip} style={{ left: `${(Math.min(Math.max(x(hovered!), 110), W - 110) / W) * 100}%`, top: 40 }}>
          <b>{shown.label}{changes[hovered!] ? ` · ${changes[hovered!]}` : ""}</b><br />
          {[...SERIES].reverse().map(({ stat, label }) => (
            <span key={stat}>{label}: {formatRange(spread(shown.runs, (r) => r.all[stat]))}<br /></span>
          ))}
          allocations per call: {firstRun(shown).allocations_per_call.toFixed(2)}
        </div>
      )}
    </figure>
  );
}
