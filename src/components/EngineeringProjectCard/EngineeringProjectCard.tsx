import { useState } from "react";
import { Link } from "react-router-dom";
import { useReveal } from "../../hooks";
import type { EngineeringProject } from "../../types";
import styles from "./EngineeringProjectCard.module.css";

interface Props {
  project: EngineeringProject;
  index: number;
}

export function EngineeringProjectCard({ project, index }: Props) {
  const { ref, isVisible } = useReveal();
  const [hovered, setHovered] = useState(false);

  return (
    <article
      ref={ref}
      className={`${styles.card} ${hovered ? styles.hovered : ""}`}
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

      {/* macOS dots */}
      <div className={styles.dots}>
        <span className={styles.dotRed} />
        <span className={styles.dotYellow} />
        <span className={styles.dotGreen} />
      </div>

      {/* Year badge */}
      {project.year && (
        <span className={styles.yearBadge}>{project.year}</span>
      )}

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.icon}>{project.icon}</div>
        <div>
          <h3 className={styles.title}>{project.title}</h3>
          <span className={styles.subtitle}>{project.subtitle}</span>
        </div>
      </div>

      {/* Description */}
      <p className={styles.description}>{project.description}</p>

      {/* Highlights */}
      {project.highlights && project.highlights.length > 0 && (
        <ul className={styles.highlights}>
          {project.highlights.map((h) => (
            <li key={h} className={styles.highlight}>{h}</li>
          ))}
        </ul>
      )}

      {/* Tags */}
      <div className={styles.tags}>
        {project.tags.map((tag) => (
          <span key={tag} className={styles.tag}>{tag}</span>
        ))}
      </div>

      {/* Action buttons */}
      {(project.liveUrl || project.sourceUrl) && (
        <div className={styles.actions}>
          {project.liveUrl && (
            project.liveUrl.startsWith("/") ? (
              <Link to={project.liveUrl} className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}>
                View Live
              </Link>
            ) : (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
              >
                View Live
              </a>
            )
          )}
          {project.sourceUrl && (
            <a
              href={project.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.actionBtn} ${styles.actionBtnOutline}`}
            >
              Source
            </a>
          )}
        </div>
      )}
    </article>
  );
}
