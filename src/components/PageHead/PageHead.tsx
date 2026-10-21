import styles from "./PageHead.module.css";

interface Props {
  title: string;
  lead: string;
}

/** The title block at the top of a list page. */
export function PageHead({ title, lead }: Props) {
  return (
    <header className={styles.head}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.lead}>{lead}</p>
    </header>
  );
}
