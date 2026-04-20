import { useState } from "react";
import { useReveal } from "../../hooks";
import type { Metric } from "../../types";
import styles from "./MetricCard.module.css";

interface MetricCardProps {
  metric: Metric;
  index: number;
}

export function MetricCard({ metric, index }: MetricCardProps) {
  const { ref, isVisible } = useReveal();
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={ref}
      className={`${styles.card} ${hovered ? styles.hovered : ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible
          ? hovered ? "translateY(-4px)" : "translateY(0)"
          : "translateY(24px)",
        transitionDelay: `${index * 80}ms`,
      }}
    >
      <div className={styles.icon}>{metric.icon}</div>
      <h3 className={styles.value}>{metric.value}</h3>
      <span className={styles.label}>{metric.label}</span>
    </div>
  );
}
