import { useRef, useCallback, useState, useEffect } from "react";
import { PROJECTS } from "../../data/content";
import { ProjectCard } from "../ProjectCard";
import styles from "./Hero.module.css";

const TAGLINE = "From first principles to production.";

export function Hero() {
  const contentRef = useRef<HTMLDivElement>(null);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    const start = setTimeout(() => {
      const interval = setInterval(() => {
        setCharCount((c) => {
          if (c >= TAGLINE.length) { clearInterval(interval); return c; }
          return c + 1;
        });
      }, 38);
      return () => clearInterval(interval);
    }, 900);
    return () => clearTimeout(start);
  }, []);

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const r  = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left)  / r.width  - 0.5;
    const py = (e.clientY - r.top)   / r.height - 0.5;
    if (contentRef.current) {
      contentRef.current.style.transform =
        `translate(${px * 18}px, ${py * 10}px)`;
    }
  }, []);

  const onMouseLeave = useCallback(() => {
    if (contentRef.current) contentRef.current.style.transform = "";
  }, []);

  return (
    <section
      className={styles.hero}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      <div className={styles.content} ref={contentRef}>
        <p className={styles.eyebrow}>PhD Researcher · Applied Scientist</p>

        <h1 className={styles.name}>
          <span className={styles.nameLine}>Chintamani</span>
          <span className={styles.nameLine}>Chavan.</span>
        </h1>

        <p className={styles.tagline}>
          {TAGLINE.slice(0, charCount).split("\n").map((line, i, arr) => (
            <span key={i}>{line}{i < arr.length - 1 && <br />}</span>
          ))}
          {charCount < TAGLINE.length && <span className={styles.cursor} />}
        </p>
      </div>

      <div className={styles.scrollHint} aria-hidden="true">
        <span>scroll</span>
        <span className={styles.scrollLine} />
      </div>

      <div className={styles.cardsRow}>
        {PROJECTS.map((project, i) => (
          <ProjectCard key={project.id} project={project} index={i} />
        ))}
      </div>
    </section>
  );
}
