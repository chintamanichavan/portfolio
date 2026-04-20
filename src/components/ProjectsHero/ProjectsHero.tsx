import styles from "./ProjectsHero.module.css";

export function ProjectsHero() {
  return (
    <section className={styles.hero}>
      <div className={styles.avatarArea}>
        <div className={styles.avatar}>🚀</div>
      </div>
      <div className={styles.titleArea}>
        <h1 className={styles.title}>Projects</h1>
        <p className={styles.subtitle}>Systems, tools, and prototypes — built from research to production.</p>
      </div>
    </section>
  );
}
