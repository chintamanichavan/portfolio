import { useState } from "react";
import { Link } from "react-router-dom";
import { useReveal } from "../../hooks";
import type { Project } from "../../types";
import styles from "./ProjectCard.module.css";

interface ProjectCardProps {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  const { ref, isVisible } = useReveal();
  const [hovered, setHovered] = useState(false);

  const card = (
    <article
      ref={ref}
      className={`${styles.card} ${hovered ? styles.hovered : ""} ${project.href ? styles.clickable : ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible
          ? hovered ? "translateY(-6px)" : "translateY(0)"
          : "translateY(30px)",
        transitionDelay: `${index * 100}ms`,
      }}
    >
      {/* Accent bar */}
      <div className={styles.accent} />

      {/* macOS-style dots */}
      <div className={styles.dots}>
        <span className={styles.dotRed} />
        <span className={styles.dotYellow} />
        <span className={styles.dotGreen} />
      </div>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.icon}>{project.icon}</div>
        <div>
          <h3 className={styles.title}>{project.title}</h3>
          <span className={styles.subtitle}>{project.subtitle}</span>
        </div>
      </div>

      {/* Body */}
      <p className={styles.description}>{project.description}</p>

      {/* Tags */}
      <div className={styles.tags}>
        {project.tags.map((tag) => (
          <span key={tag} className={styles.tag}>{tag}</span>
        ))}
      </div>

      {/* Arrow — visible on hover when card is a link */}
      {project.href && (
        <span className={styles.arrow} aria-hidden>→</span>
      )}
    </article>
  );

  if (project.href) {
    return (
      <Link to={project.href} className={styles.cardLink}>
        {card}
      </Link>
    );
  }

  return card;
}
