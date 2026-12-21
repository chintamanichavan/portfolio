import { ENGINEERING_PROJECTS } from "../data/content";
import type { EngineeringProject } from "../types";
import { ProjectsHero } from "../components/ProjectsHero";
import { EngineeringProjectCard } from "../components/EngineeringProjectCard";
import { SectionHeader, Contact } from "../components";
import styles from "./ProjectsPage.module.css";

/** A project with nothing to open yet is only named, at the foot of the page. */
const isPlanned = (p: EngineeringProject) => p.subtitle.endsWith("Planned");
const BUILT = ENGINEERING_PROJECTS.filter((p) => !isPlanned(p));
const PLANNED = ENGINEERING_PROJECTS.filter(isPlanned);

export function ProjectsPage() {
  return (
    <>
      <ProjectsHero />
      <section className={styles.section}>
        <SectionHeader
          title="Built"
          subtitle="Each one says what is done and what is not."
        />
        <div className={styles.grid}>
          {BUILT.map((project, i) => (
            <EngineeringProjectCard key={project.id} project={project} index={i} />
          ))}
        </div>
        <p className={styles.next}>Next, not started: {PLANNED.map((p) => p.title).join(" · ")}</p>
      </section>
      <Contact />
    </>
  );
}
