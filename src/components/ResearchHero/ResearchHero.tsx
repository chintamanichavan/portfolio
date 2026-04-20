import styles from "./ResearchHero.module.css";

export function ResearchHero() {
  return (
    <section className={styles.hero}>
      <div className={styles.avatarArea}>
        <div className={styles.avatar}>🔬</div>
      </div>
      <div className={styles.titleArea}>
        <h1 className={styles.title}>Applied Research</h1>
        <p className={styles.subtitle}>
          PhD research at the intersection of quantum computing and AI/ML — theory meeting practice.
        </p>
      </div>
    </section>
  );
}
