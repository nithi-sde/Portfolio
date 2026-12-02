import React, { useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import Reveal from '../Motion/Reveal';
import './Experience.css';
import { HiOutlineDocumentText } from "react-icons/hi";
import { experiences, education, languages } from './ExperienceData';

const Experience = () => {
  const timelineRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: timelineRef, offset: ['start 70%', 'end 70%'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 80, damping: 25 });

  return (
    <section className="experience" id="about">
      <h2>Professional Experience</h2>
      <p className="experience-sub">My climb so far: base camp at the bottom, newest step at the top.</p>
      <div className="timeline" ref={timelineRef}>
        <motion.div className="timeline-progress" style={{ scaleY }} />
        <Reveal className="timeline-item" x={-40} y={20} data-milestone="Base camp: Education" data-sub="Integrated M.Tech, VIT">
          <div className="timeline-dot" />
          <div className="timeline-content">
            <h3>Education</h3>
            <span className="duration">{education.duration}</span>
            <ul>
              <li><strong>{education.degree}</strong> – {education.school}</li>
              <li>{education.note}</li>
              <li>Languages: {languages}</li>
            </ul>
          </div>
        </Reveal>
        {[...experiences].reverse().map((exp) => (
          <Reveal className="timeline-item" key={exp.company} x={-40} y={20} data-milestone={exp.company} data-sub={exp.duration}>
            <div className="timeline-dot" />
            <div className="timeline-content">
              <h3>
                {exp.company}
                {exp.cert && (
                  <div className="tooltip-container">
                    <a
                      href={exp.cert}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="document-icon"
                    >
                      <HiOutlineDocumentText />
                      <span className="custom-tooltip">View Completion Certificate</span>
                    </a>
                  </div>
                )}
              </h3>
              <span className="duration">
                {exp.role} · {exp.location} · {exp.duration}
              </span>
              {exp.groups ? (
                exp.groups.map((g) => (
                  <div key={g.heading}>
                    <h4 className="exp-group">{g.heading}</h4>
                    <ul>
                      {g.points.map((pt) => <li key={pt}>{pt}</li>)}
                    </ul>
                  </div>
                ))
              ) : (
                <ul>
                  {exp.points.map((pt) => <li key={pt}>{pt}</li>)}
                </ul>
              )}
            </div>
          </Reveal>
        ))}

      </div>
    </section>
  );
};

export default Experience;
