import { useReveal } from "../../hooks";
import { SITE_CONFIG } from "../../data/content";
import type { ResearchPaper } from "../../types";
import styles from "./PaperCard.module.css";

interface Props {
  paper: ResearchPaper;
  index: number;
}

const STATUS_LABELS: Record<NonNullable<ResearchPaper["status"]>, string> = {
  published:     "Published",
  preprint:      "Preprint",
  "under-review": "Under Review",
};

export function PaperCard({ paper, index }: Props) {
  const { ref, isVisible } = useReveal();

  return (
    <article
      ref={ref}
      className={styles.card}
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translateY(0)" : "translateY(24px)",
        transition: "all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        transitionDelay: `${index * 80}ms`,
      }}
    >
      {/* Status badge */}
      {paper.status && (
        <span className={`${styles.badge} ${styles[paper.status.replace("-", "_") as keyof typeof styles]}`}>
          {STATUS_LABELS[paper.status]}
        </span>
      )}

      {/* Award */}
      {paper.award && (
        <div className={styles.award}>🏆 {paper.award}</div>
      )}

      {/* Title */}
      <h3 className={styles.title}>{paper.title}</h3>

      {/* Authors — your name auto-bolded */}
      <p className={styles.authors}>
        {paper.authors.map((author, i) => (
          <span key={author}>
            {author === SITE_CONFIG.name
              ? <strong className={styles.yourName}>{author}</strong>
              : author}
            {i < paper.authors.length - 1 && ", "}
          </span>
        ))}
      </p>

      {/* Venue + year */}
      <p className={styles.venue}>{paper.venue} · {paper.year}</p>

      {/* Abstract */}
      <p className={styles.abstract}>{paper.abstract}</p>

      {/* Tags */}
      {paper.tags && paper.tags.length > 0 && (
        <div className={styles.tags}>
          {paper.tags.map((tag) => (
            <span key={tag} className={styles.tag}>{tag}</span>
          ))}
        </div>
      )}

      {/* Links */}
      {(paper.pdfUrl || paper.arxivUrl || paper.doiUrl) && (
        <div className={styles.links}>
          {paper.pdfUrl && (
            <a
              href={paper.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${styles.linkBtn} ${styles.linkBtnPdf}`}
            >
              📄 PDF
            </a>
          )}
          {paper.arxivUrl && (
            <a
              href={paper.arxivUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.linkBtn}
            >
              arXiv
            </a>
          )}
          {paper.doiUrl && (
            <a
              href={paper.doiUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.linkBtn}
            >
              DOI
            </a>
          )}
        </div>
      )}
    </article>
  );
}
