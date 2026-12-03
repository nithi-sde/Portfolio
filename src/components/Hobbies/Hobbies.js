import React, { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useMotionTemplate } from "framer-motion";
import "./Hobbies.css";
import { hobbiesData } from "./HobbiesData";
import Reveal from "../Motion/Reveal";

const HobbyCard = ({ hobby, index }) => {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-7, 7]), { stiffness: 200, damping: 20 });
  const gx = useTransform(mx, [-0.5, 0.5], ["0%", "100%"]);
  const gy = useTransform(my, [-0.5, 0.5], ["0%", "100%"]);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,0.4), transparent 55%)`;

  // Touch screens have no hover: a tap fires a fake mouseenter AND a click, which cancel out.
  const canHover = () => window.matchMedia("(hover: hover)").matches;

  const onMove = (e) => {
    if (!canHover()) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const reset = () => { mx.set(0); my.set(0); setOpen(false); };

  return (
    <Reveal delay={index * 0.1}>
      <motion.article
        ref={ref}
        className={`hobby-card ${open ? "open" : ""}`}
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        onMouseMove={onMove}
        onMouseEnter={() => canHover() && setOpen(true)}
        onMouseLeave={reset}
        onFocus={() => canHover() && setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => !canHover() && setOpen((o) => !o)}
        tabIndex={0}
        whileHover={canHover() ? { y: -8 } : undefined}
      >
        <img className="hobby-img" src={hobby.image} alt="" style={hobby.imagePosition ? { objectPosition: hobby.imagePosition } : undefined} />
        <div className="hobby-shade" />
        <motion.div className="hobby-glare" style={{ background: glare }} />
        <div className="hobby-badge">{hobby.icon}</div>

        <div className="hobby-info">
          <h3>{hobby.name}</h3>
          <motion.p
            initial={false}
            animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            {hobby.description}
          </motion.p>
          <span className="hobby-hint hint-hover">{open ? "" : "Hover to read"}</span>
          <span className="hobby-hint hint-tap">{open ? "Tap to close" : "Tap to read"}</span>
        </div>
      </motion.article>
    </Reveal>
  );
};

const Hobbies = () => (
  <section className="hobbies-section" id="hobbies">
    <h2 className="hobbies-title">My Hobbies</h2>
    <p className="hobbies-sub">Rest stops along the climb</p>
    <div className="hobbies-grid">
      {hobbiesData.map((hobby, index) => (
        <HobbyCard hobby={hobby} index={index} key={index} />
      ))}
    </div>
  </section>
);

export default Hobbies;
