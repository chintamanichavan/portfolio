import { METRICS } from "../../data/content";
import { SectionHeader } from "../SectionHeader";
import { MetricCard } from "../MetricCard";
import styles from "./Metrics.module.css";

export function Metrics() {
  return (
    <div className={styles.wrapper} id="metrics">
      <SectionHeader
        title="Metrics"
        subtitle="Numbers that tell the story."
        center
      />
      <div className={styles.grid}>
        {METRICS.map((metric, i) => (
          <MetricCard key={metric.label} metric={metric} index={i} />
        ))}
      </div>
    </div>
  );
}
