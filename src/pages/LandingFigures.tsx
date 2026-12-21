/**
 * Hand-built SVG figures for the landing page. Each one is a small picture of
 * the system it sits beside, drawn with the page's two inks.
 */
import styles from "./LandingPage.module.css";

/** A limit order book: resting bids on the left, asks on the right. */
export function OrderBookFigure() {
  const depth = [92, 70, 54, 38, 22];
  return (
    <svg viewBox="0 0 240 120" className={styles.plate} role="img" aria-label="Order book depth ladder">
      {depth.map((d, i) => (
        <g key={i}>
          <rect x={118 - d} y={10 + i * 21} width={d} height="13" className={styles.bid}
                style={{ animationDelay: `${i * 90}ms` }} />
          <rect x="122" y={10 + i * 21} width={depth[depth.length - 1 - i]} height="13" className={styles.ask}
                style={{ animationDelay: `${i * 90 + 45}ms` }} />
        </g>
      ))}
      <line x1="120" y1="4" x2="120" y2="116" className={styles.rule} strokeDasharray="2 4" />
    </svg>
  );
}

/**
 * A/B line arbitration: each line drops different packets, and taking the
 * first good copy of every sequence number leaves one complete stream.
 */
export function ArbitrationFigure() {
  const lost = { A: [2, 6], B: [4] };
  const cell = (i: number) => 22 + i * 25;
  return (
    <svg viewBox="0 0 240 120" className={styles.plate} role="img"
         aria-label="Two packet lines with different gaps merging into one complete stream">
      {(["A", "B"] as const).map((line, row) => (
        <g key={line}>
          <text x="4" y={27 + row * 32} className={styles.axis}>{line}</text>
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={cell(i)} y={16 + row * 32} width="17" height="15"
                  className={lost[line].includes(i) ? styles.lost : styles.bid} />
          ))}
        </g>
      ))}
      <path d="M120 66v10" className={styles.wire} />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={cell(i)} y="84" width="17" height="15" className={styles.ask} />)}
    </svg>
  );
}

/** The share of a published signal's return that survives, before and after its paper. */
export function KeptReturnFigure() {
  const rows = [
    { label: "In the paper", kept: 100 },
    { label: "Before publication", kept: 69 },
    { label: "After publication", kept: 48 },
  ];
  return (
    <svg viewBox="0 0 240 120" className={styles.plate} role="img"
         aria-label="Signals keep 69 percent of their return before publication and 48 percent after">
      {rows.map(({ label, kept }, i) => (
        <g key={label}>
          <text x="8" y={16 + i * 38} className={styles.axis}>{label}</text>
          <rect x="8" y={21 + i * 38} width={kept * 1.9} height="13" className={i === 2 ? styles.ask : styles.kept} />
          <text x={14 + kept * 1.9} y={31 + i * 38} className={styles.axis}>{kept}%</text>
        </g>
      ))}
    </svg>
  );
}
