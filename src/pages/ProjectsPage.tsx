import { ENGINEERING_PROJECTS } from "../data/content";
import { ProjectsHero } from "../components/ProjectsHero";
import { EngineeringProjectCard } from "../components/EngineeringProjectCard";
import { SectionHeader, Contact } from "../components";
import styles from "./ProjectsPage.module.css";

export function ProjectsPage() {
  return (
    <>
      <ProjectsHero />
      <section className={styles.section}>
        <SectionHeader
          title="All Projects"
          subtitle="Each one says what is done and what is not."
        />
        <div className={styles.grid}>
          {ENGINEERING_PROJECTS.map((project, i) => (
            <EngineeringProjectCard key={project.id} project={project} index={i} />
          ))}
        </div>
      </section>
      <Contact />
    </>
  );
}
