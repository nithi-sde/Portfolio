import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import './Body.css';
import avatar from '../../assets/avatar.jpg';
import { SiLeetcode } from "react-icons/si";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.15, delayChildren: 0.1 } } };
const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

const Body = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const figureScale = useTransform(scrollYProgress, [0, 1], [1, 1.22]);
  const figureY = useTransform(scrollYProgress, [0, 1], ['0%', '-7%']);
  const glow = useTransform(scrollYProgress, [0, 1], [0.15, 0.7]);
  const cardRotate = useTransform(scrollYProgress, [0, 1], [0, -5]);
  const chip1Y = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const chip2Y = useTransform(scrollYProgress, [0, 1], [0, -130]);
  const chip3Y = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const fade = useTransform(scrollYProgress, [0, 0.9], [1, 0.2]);

  return (
    <section className="body-section" id="home" ref={ref}>
      <motion.div className="body-container" variants={container} initial="hidden" animate="show" style={{ opacity: fade }}>
        <motion.div className="body-image" variants={item} style={{ y: imageY, rotate: cardRotate }}>
          <div className="avatar-frame">
            <motion.img src={avatar} alt="Nithish Kumar" className="profile-image avatar-img" style={{ scale: figureScale, y: figureY }} />
            <motion.div className="avatar-glow" style={{ opacity: glow }} />
          </div>
          <motion.span className="avatar-chip chip-a" style={{ y: chip1Y }}>Java · Spring Boot</motion.span>
          <motion.span className="avatar-chip chip-b" style={{ y: chip2Y }}>AI Agents</motion.span>
          <motion.span className="avatar-chip chip-c" style={{ y: chip3Y }}>ISO · CSA STAR</motion.span>
        </motion.div>

        <motion.div className="body-content" style={{ y: textY }}>
          <motion.h1 variants={item}>Hello, I'm <span className="gradient-text">Nithish Kumar</span></motion.h1>
          <motion.p variants={item}>Software Developer | AI Agent Builder | Compliance Engineer</motion.p>
          <motion.p variants={item}>
            Member Technical Staff at Zoho Corporation, building ServiceDesk Plus Cloud features and AI agents,
            and leading ISO/CSA STAR compliance audits. Skilled in Java, React, Next.js and Spring Boot.
            Open to relocation anywhere in the world.
          </motion.p>

          <motion.div className="leetcode-badge" variants={item}>
  <div className="leetcode-stats">
    <SiLeetcode color="#FFA116" size="1.5em" style={{ marginRight: "8px" }} />
    <strong>195+ LeetCode Problems Solved</strong>
  </div>
  <div className="leetcode-link">
    <a 
      href="https://leetcode.com/u/nithish_sat/" 
      target="_blank" 
      rel="noopener noreferrer"
    >
      See My Coding Progress...
    </a>
  </div>
</motion.div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Body;
