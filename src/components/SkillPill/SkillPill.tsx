import { useState } from "react";
import { useReveal } from "../../hooks";
import type { Skill } from "../../types";
import styles from "./SkillPill.module.css";

interface SkillPillProps {
  skill: Skill;
  index: number;
}

export function SkillPill({ skill, index }: SkillPillProps) {
  const { ref, isVisible } = useReveal();
  const [hovered, setHovered] = useState(false);

  return (
    <div
      ref={ref}
      className={`${styles.pill} ${hovered ? styles.hovered : ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible
          ? hovered ? "translateY(-3px)" : "translateY(0)"
          : "translateY(20px)",
        transitionDelay: `${index * 50}ms`,
      }}
    >
      <span className={styles.dot} />
      {skill.name}
    </div>
  );
}
