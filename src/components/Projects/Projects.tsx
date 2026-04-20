import { PROJECTS } from "../../data/content";
import { SectionHeader } from "../SectionHeader";
import { ProjectCard } from "../ProjectCard";
import styles from "./Projects.module.css";

export function Projects() {
  return (
    <section className={styles.section} id="projects">
      <SectionHeader
        title="Projects"
        subtitle="A selection of things I've built and contributed to."
      />
      <div className={styles.grid}>
        {PROJECTS.map((project, i) => (
          <ProjectCard key={project.id} project={project} index={i} />
        ))}
      </div>
    </section>
  );
}
