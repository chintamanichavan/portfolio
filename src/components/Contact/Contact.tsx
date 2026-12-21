import { SITE_CONFIG, SOCIAL_LINKS } from "../../data/content";
import styles from "./Contact.module.css";

const EMAIL = SITE_CONFIG.email;

/** The production end of the page: a console block with the ways to reach me. */
export function Contact() {
  return (
    <section className={styles.wrapper} id="contact">
      <p className={styles.prompt}>$ contact --author</p>
      <a href={`mailto:${EMAIL}`} className={styles.title}>Write to me.</a>
      <div className={styles.socials}>
        <a href={`mailto:${EMAIL}`} className={styles.socialLink}>{EMAIL}</a>
        {SOCIAL_LINKS.map((s) => (
          <a key={s.platform} href={s.url} target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
            {s.platform}
          </a>
        ))}
      </div>
    </section>
  );
}
