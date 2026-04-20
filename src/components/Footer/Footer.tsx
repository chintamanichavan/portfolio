import { SITE_CONFIG } from "../../data/content";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <p className={styles.copyright}>{SITE_CONFIG.copyright}</p>
    </footer>
  );
}
