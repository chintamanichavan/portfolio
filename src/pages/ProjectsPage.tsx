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
          subtitle={`${ENGINEERING_PROJECTS.length} things built and shipped.`}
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
