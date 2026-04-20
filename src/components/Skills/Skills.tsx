import { SKILLS } from "../../data/content";
import { SectionHeader } from "../SectionHeader";
import { SkillPill } from "../SkillPill";
import styles from "./Skills.module.css";

export function Skills() {
  return (
    <section className={styles.section} id="skills">
      <SectionHeader
        title="Skills"
        subtitle="Technologies and tools I work with daily."
      />
      <div className={styles.grid}>
        {SKILLS.map((skill, i) => (
          <SkillPill key={skill.name} skill={skill} index={i} />
        ))}
      </div>
    </section>
  );
}
