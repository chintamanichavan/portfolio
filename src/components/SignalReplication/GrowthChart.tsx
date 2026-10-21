import { growthPoints } from "../../lib/signalReplication";
import type { Growth, SignalRow } from "../../lib/signalReplication";
import styles from "./SignalReplication.module.css";

const W = 560, H = 240, LEFT = 66, RIGHT = 10, TOP = 14, BOTTOM = 28;

/** Growth of $1 in one signal, on a scale where equal steps up are equal
 *  percentage gains, with the end of its sample and its publication marked. */
export function GrowthChart({ row, growth }: { row: SignalRow; growth: Growth }) {
  const points = growthPoints(growth);
  if (points.length < 2) return null;
  const first = points[0]!.year, last = points[points.length - 1]!.year;
  const logs = points.map((p) => Math.log10(Math.max(p.value, 1e-6)));
  const lo = Math.floor(Math.min(...logs)), hi = Math.ceil(Math.max(...logs));
  const x = (year: number) => LEFT + ((year - first) / (last - first)) * (W - LEFT - RIGHT);
  const y = (log: number) => TOP + ((hi - log) / Math.max(hi - lo, 1)) * (H - TOP - BOTTOM);
  const d = points.map((p, i) => `${i === 0 ? "M" : "L"}${x(p.year).toFixed(1)},${y(logs[i]!).toFixed(1)}`).join(" ");
  const sampleEnd = row.sample[1] + 1;
  const published = row.published + 1;
  const decades = Array.from({ length: Math.floor(last / 10) - Math.ceil(first / 10) + 1 }, (_, i) => (Math.ceil(first / 10) + i) * 10);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Growth of one dollar in ${row.description}, from ${Math.floor(first)} to ${Math.floor(last)}.`} className={styles.chart}>
      {Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).map((log) => (
        <g key={log}>
          <line className={styles.grid} x1={LEFT} x2={W - RIGHT} y1={y(log)} y2={y(log)} />
          <text className={styles.tick} x={LEFT - 6} y={y(log) + 4} textAnchor="end">${10 ** log >= 1 ? (10 ** log).toLocaleString("en-US") : (10 ** log).toFixed(2)}</text>
        </g>
      ))}
      {decades.filter((dec) => dec > first && dec < last).map((dec) => (
        <text key={dec} className={styles.tick} x={x(dec)} y={H - 8} textAnchor="middle">{dec}</text>
      ))}
      {sampleEnd > first && sampleEnd < last && <line className={styles.grid} style={{ stroke: "#7a8cb8", strokeDasharray: "3 4" }} x1={x(sampleEnd)} x2={x(sampleEnd)} y1={TOP} y2={H - BOTTOM} />}
      {published > first && published < last && <line className={styles.publication} x1={x(published)} x2={x(published)} y1={TOP} y2={H - BOTTOM} />}
      <path className={styles.lineStrict} d={d} />
    </svg>
  );
}
