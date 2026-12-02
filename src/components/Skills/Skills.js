import React from "react";
import { motion } from "framer-motion";
import Reveal from "../Motion/Reveal";
import { skillGroups } from "./SkillsData";
import './Skills.css';

const Skills = () => {
  return (
    <section className="skills-section" id="skills" data-milestone="Toolkit" data-sub="Skills & tools">
      <h2 className="skills-title">Skills & Tools</h2>
      <p className="skills-subtitle">Development, AI and compliance</p>

      <div className="skills-grid">
        {skillGroups.map((group, i) => (
          <Reveal key={group.category} delay={i * 0.12}>
          <div className="skill-item">
            <h3 className="skill-category">{group.category}</h3>
            <div className="skill-tags">
              {group.items.map((item, j) => (
                <motion.span
                  className="skill-tag"
                  key={item}
                  initial={{ opacity: 0, scale: 0.6 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + j * 0.04, type: "spring", stiffness: 260, damping: 18 }}
                  whileHover={{ y: -3, scale: 1.08 }}
                >
                  {item}
                </motion.span>
              ))}
            </div>
          </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

export default Skills;
