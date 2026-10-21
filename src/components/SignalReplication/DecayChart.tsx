import { useState } from "react";
import { percent, smoothYears } from "../../lib/signalReplication";
import type { Group } from "../../lib/signalReplication";
import styles from "./SignalReplication.module.css";

const YEARS = 15; // years after publication drawn
const W = 760, H = 320, LEFT = 46, RIGHT = 16, TOP = 16, BOTTOM = 44;
// Places along the axis: in sample, before publication, then one per year.
// The first two get extra room so their labels do not collide.
const AT_SAMPLE = 0, AT_BEFORE = 2.7, AT_YEAR_0 = 3.2;
const SPAN = AT_YEAR_0 + YEARS;

interface Point { label: string; at: number; strict: number | null; loose: number | null; rawStrict?: number | null; rawLoose?: number | null }

/** What each group kept, step by step: in sample (100% by definition), the
 *  years before publication, then each year after it. Single years swing a
 *  lot, so the line is a three-year average and the single years are dots. */
export function DecayChart({ strict, loose }: { strict: Group; loose: Group }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const smoothStrict = smoothYears(strict.by_year);
  const smoothLoose = smoothYears(loose.by_year);
  const find = (list: { year: number; mean: number }[], year: number) => list.find((b) => b.year === year)?.mean ?? null;

  const points: Point[] = [
    { label: "In sample", at: AT_SAMPLE, strict: 1, loose: 1 },
    { label: "Before publication", at: AT_BEFORE, strict: strict.kept_before.value, loose: loose.kept_before.value },
    ...Array.from({ length: YEARS }, (_, i) => ({
      label: `Year ${i + 1} after publication`,
      at: AT_YEAR_0 + i + 1,
      strict: find(smoothStrict, i + 1),
      loose: find(smoothLoose, i + 1),
      rawStrict: find(strict.by_year, i + 1),
      rawLoose: find(loose.by_year, i + 1),
    })),
  ];
  const lo = -0.2, hi = 1.4;
  const px = (at: number) => LEFT + (at / SPAN) * (W - LEFT - RIGHT);
  const py = (v: number) => TOP + ((hi - Math.max(lo, Math.min(hi, v))) / (hi - lo)) * (H - TOP - BOTTOM);
  const path = (key: "strict" | "loose") =>
    points.filter((p) => p[key] !== null).map((p, i) => `${i === 0 ? "M" : "L"}${px(p.at).toFixed(1)},${py(p[key]!).toFixed(1)}`).join(" ");
  const shown = hovered === null ? null : points[hovered];

  return (
    <figure className={styles.chart} style={{ margin: 0 }}>
      <div className={styles.legend}>
        <span className={styles.key}><i className={styles.keyLine} style={{ borderColor: "var(--ink)" }} />past t = 3 ({strict.signals} signals)</span>
        <span className={styles.key}><i className={styles.keyLine} style={{ borderColor: "#7a8cb8" }} />past t = 2 only ({loose.signals})</span>
        <span className={styles.key}><i className={styles.keyDash} style={{ borderColor: "var(--signal)" }} />paper published</span>
        <span className={styles.key}>dots: single years · line: three-year average</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Return kept as a share of the in-sample return. Both groups fall to about 70% before publication and about 50% after, and the stricter group does not hold up better." onPointerLeave={() => setHovered(null)}
        onPointerMove={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          const at = (((e.clientX - box.left) / box.width) * W - LEFT) / (W - LEFT - RIGHT) * SPAN;
          let nearest = 0;
          points.forEach((p, i) => { if (Math.abs(p.at - at) < Math.abs(points[nearest]!.at - at)) nearest = i; });
          setHovered(nearest);
        }}>
        {[0, 0.5, 1].map((v) => (
          <g key={v}>
            <line className={v === 0 ? styles.axis : styles.grid} x1={LEFT} x2={W - RIGHT} y1={py(v)} y2={py(v)} />
            <text className={styles.tick} x={LEFT - 8} y={py(v) + 4} textAnchor="end">{percent(v)}</text>
          </g>
        ))}
        <line className={styles.publication} x1={px(AT_YEAR_0 + 0.5)} x2={px(AT_YEAR_0 + 0.5)} y1={TOP} y2={H - BOTTOM} />
        {points.slice(2).map((p) => (
          <g key={p.label} opacity={0.35}>
            {p.rawLoose != null && <circle className={styles.dotLoose} cx={px(p.at)} cy={py(p.rawLoose)} r={3} />}
            {p.rawStrict != null && <circle className={styles.dotStrict} cx={px(p.at)} cy={py(p.rawStrict)} r={3} />}
          </g>
        ))}
        <path className={styles.lineLoose} d={path("loose")} />
        <path className={styles.lineStrict} d={path("strict")} />
        {points.slice(0, 2).map((p) => (
          <g key={p.label}>
            {p.loose !== null && <circle className={styles.dotLoose} cx={px(p.at)} cy={py(p.loose)} r={5} />}
            {p.strict !== null && <circle className={styles.dotStrict} cx={px(p.at)} cy={py(p.strict)} r={5} />}
          </g>
        ))}
        <text className={styles.tick} x={px(AT_SAMPLE)} y={H - BOTTOM + 18} textAnchor="start">in sample</text>
        <text className={styles.tick} x={px(AT_BEFORE)} y={H - BOTTOM + 18} textAnchor="middle">before</text>
        {[1, 5, 10, 15].map((year) => (
          <text key={year} className={styles.tick} x={px(AT_YEAR_0 + year)} y={H - BOTTOM + 18} textAnchor="middle">{year}</text>
        ))}
        <text className={styles.axisName} x={(px(AT_YEAR_0) + W - RIGHT) / 2} y={H - 6} textAnchor="middle">years after publication</text>
        {shown && <line className={styles.cross} x1={px(shown.at)} x2={px(shown.at)} y1={TOP} y2={H - BOTTOM} />}
      </svg>
      {shown && (
        <div className={styles.tip} style={{ left: `${Math.min(85, Math.max(15, (px(shown.at) / W) * 100))}%`, top: 34 }}>
          <b>{shown.label}</b><br />
          past t = 3: {percent(shown.strict)}{shown.rawStrict != null ? ` (that year alone ${percent(shown.rawStrict)})` : ""}<br />
          past t = 2 only: {percent(shown.loose)}{shown.rawLoose != null ? ` (that year alone ${percent(shown.rawLoose)})` : ""}
        </div>
      )}
    </figure>
  );
}
