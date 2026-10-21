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

  return (
    <article
      ref={ref}
      className={styles.card}
      style={{ opacity: isVisible ? 1 : 0, transitionDelay: `${index * 100}ms` }}
    >
      {project.year && <span className={styles.yearBadge}>{project.year}</span>}

      <span className={styles.subtitle}>{project.subtitle}</span>
      <h3 className={styles.title}>{project.title}</h3>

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
              <Link to={project.liveUrl} className={styles.actionBtnPrimary}>
                Read the write-up →
              </Link>
            ) : (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.actionBtnPrimary}
              >
                Read the write-up →
              </a>
            )
          )}
          {project.sourceUrl && (
            <a
              href={project.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.actionBtn}
            >
              Source
            </a>
          )}
        </div>
      )}
    </article>
  );
}
