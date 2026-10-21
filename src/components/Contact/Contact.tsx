import styles from "./Contact.module.css";

const EMAIL = "chintamani.chavan07@gmail.com";

const SOCIALS = [
  { label: "GitHub",         href: "https://github.com/chintamani" },
  { label: "LinkedIn",       href: "https://linkedin.com/in/chintamani" },
  { label: "Google Scholar", href: "https://scholar.google.com/citations?user=chintamani" },
];

/** The production end of the page: a console block with the ways to reach me. */
export function Contact() {
  return (
    <section className={styles.wrapper} id="contact">
      <p className={styles.prompt}>$ contact --author</p>
      <a href={`mailto:${EMAIL}`} className={styles.title}>Write to me.</a>
      <div className={styles.socials}>
        <a href={`mailto:${EMAIL}`} className={styles.socialLink}>{EMAIL}</a>
        {SOCIALS.map((s) => (
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
            {s.label}
          </a>
        ))}
      </div>
    </section>
  );
}
