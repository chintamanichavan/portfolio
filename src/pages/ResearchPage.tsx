import { RESEARCH_PAPERS } from "../data/content";
import { ResearchHero } from "../components/ResearchHero";
import { PaperCard } from "../components/PaperCard";
import { SectionHeader, Contact } from "../components";
import styles from "./ResearchPage.module.css";

export function ResearchPage() {
  return (
    <>
      <ResearchHero />
      <section className={styles.section}>
        <SectionHeader
          title="Publications"
          subtitle={`${RESEARCH_PAPERS.length} papers, preprints, and conference proceedings.`}
        />
        <div className={styles.list}>
          {RESEARCH_PAPERS.map((paper, i) => (
            <PaperCard key={paper.id} paper={paper} index={i} />
          ))}
        </div>
      </section>
      <Contact />
    </>
  );
}
