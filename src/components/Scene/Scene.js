import React, { useMemo } from 'react';
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import Flower, { FLOWER_TYPES } from './Flower';
import './Scene.css';

// Small deterministic RNG so the meadow looks the same on every render.
const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const grassPath = (seed, step, min, max, height) => {
  const r = rng(seed);
  let d = '';
  for (let x = -10; x < 1450; x += step) {
    const hh = min + r() * (max - min);
    const lean = (r() - 0.5) * 22;
    d += `M${x} ${height} Q${x + lean * 0.4} ${height - hh * 0.55} ${x + lean} ${height - hh} Q${x + lean * 0.6 + 5} ${height - hh * 0.5} ${x + 9} ${height}Z `;
  }
  return d;
};

const CLOUDS = [
  { top: 9,  scale: 1.5, dur: 150, delay: -40,  op: 0.8,  depth: 20 },
  { top: 20, scale: 1,   dur: 110, delay: -90,  op: 0.7,  depth: 35 },
  { top: 31, scale: 1.9, dur: 190, delay: -20,  op: 0.65, depth: 50 },
  { top: 14, scale: 0.8, dur: 90,  delay: -10,  op: 0.6,  depth: 28 },
  { top: 42, scale: 1.2, dur: 140, delay: -120, op: 0.55, depth: 60 },
  { top: 5,  scale: 1.1, dur: 170, delay: -150, op: 0.75, depth: 15 },
];

const Cloud = ({ scale }) => (
  <svg width={300 * scale} height={110 * scale} viewBox="0 0 300 110" aria-hidden="true">
    <g fill="url(#cloudGrad)">
      <ellipse cx="80" cy="64" rx="70" ry="28" />
      <ellipse cx="135" cy="46" rx="52" ry="34" />
      <ellipse cx="195" cy="62" rx="62" ry="30" />
      <ellipse cx="150" cy="76" rx="120" ry="22" />
    </g>
  </svg>
);

const PINES = [4, 9, 15, 22, 31, 44, 58, 66, 74, 83, 91, 96];

const Pine = ({ size, shade }) => (
  <svg width={size * 0.5} height={size} viewBox="0 0 50 100" aria-hidden="true">
    <rect x="23" y="88" width="4" height="12" fill="#5b3a21" />
    <polygon points="25,4 44,42 6,42" fill={shade} />
    <polygon points="25,24 47,64 3,64" fill={shade} />
    <polygon points="25,46 50,92 0,92" fill={shade} />
  </svg>
);

const Scene = () => {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const p = useSpring(scrollYProgress, { stiffness: 70, damping: 24, mass: 0.5 });
  const range = (a, b) => (reduce ? [a, a] : [a, b]);

  const dayOpacity = useTransform(p, [0, 1], [0, 0.85]);
  const sunY = useTransform(p, [0, 1], range('0vh', '-46vh'));
  const sunScale = useTransform(p, [0, 1], range(1.15, 0.8));
  const farY = useTransform(p, [0, 1], range(0, 70));
  const midY = useTransform(p, [0, 1], range(0, 130));
  const nearY = useTransform(p, [0, 1], range(0, 200));

  const flowers = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: 30 }).map((_, i) => ({
      left: (i / 30) * 100 + r() * 2.5,
      type: FLOWER_TYPES[Math.floor(r() * FLOWER_TYPES.length)],
      h: 70 + r() * 60,
      scale: 0.8 + r() * 0.7,
      bend: (r() - 0.5) * 12,
      delay: -r() * 5,
      dur: 3.5 + r() * 2.5,
    }));
  }, []);

  const backGrass = useMemo(() => grassPath(3, 9, 22, 48, 90), []);
  const frontGrass = useMemo(() => grassPath(11, 13, 16, 36, 90), []);

  return (
    <div className="scene" aria-hidden="true">
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff7ec" />
            <stop offset="0.55" stopColor="#ffd9b0" />
            <stop offset="1" stopColor="#ff9f6b" />
          </linearGradient>
          <linearGradient id="farGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f6b494" />
            <stop offset="1" stopColor="#d9806f" />
          </linearGradient>
          <linearGradient id="midGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a9c27f" />
            <stop offset="1" stopColor="#5f9a62" />
          </linearGradient>
          <linearGradient id="nearGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3f8f50" />
            <stop offset="1" stopColor="#1f5f37" />
          </linearGradient>
        </defs>
      </svg>

      <div className="sky sky-dawn" />
      <motion.div className="sky sky-day" style={{ opacity: dayOpacity }} />

      <motion.div className="sun-wrap" style={{ y: sunY, scale: sunScale }}>
        <div className="sun" />
      </motion.div>

      {CLOUDS.map((c, i) => (
        <div className="cloud-lane" key={i} style={{ top: `${c.top}%` }}>
          <div
            className="cloud"
            style={{ opacity: c.op, animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s` }}
          >
            <Cloud scale={c.scale} />
          </div>
        </div>
      ))}

      <motion.div className="layer layer-far" style={{ y: farY }}>
        <svg viewBox="0 0 1440 500" preserveAspectRatio="none">
          <path
            fill="url(#farGrad)"
            d="M0 300 L90 230 L170 280 L290 150 L380 240 L470 200 L590 90 L700 220 L790 170 L900 260 L1010 120 L1120 240 L1230 190 L1340 260 L1440 210 L1440 500 L0 500 Z"
          />
          <path fill="#fff4e6" opacity="0.9" d="M590 90 L555 138 L575 128 L592 150 L610 126 L630 140 Z" />
          <path fill="#fff4e6" opacity="0.9" d="M290 150 L262 188 L280 180 L292 198 L308 178 L322 190 Z" />
          <path fill="#fff4e6" opacity="0.9" d="M1010 120 L984 158 L1000 150 L1012 168 L1028 148 L1042 160 Z" />
        </svg>
      </motion.div>

      <motion.div className="layer layer-mid" style={{ y: midY }}>
        <svg viewBox="0 0 1440 500" preserveAspectRatio="none">
          <path
            fill="url(#midGrad)"
            d="M0 330 C120 250 200 260 320 310 C440 360 520 240 660 250 C800 262 860 340 1000 320 C1120 300 1220 230 1320 260 C1380 278 1420 300 1440 310 L1440 500 L0 500Z"
          />
        </svg>
      </motion.div>

      <motion.div className="layer layer-near" style={{ y: nearY }}>
        <svg viewBox="0 0 1440 500" preserveAspectRatio="none">
          <path
            fill="url(#nearGrad)"
            d="M0 380 C150 320 300 330 430 370 C560 410 700 330 860 340 C1000 350 1100 410 1240 380 C1340 360 1400 340 1440 350 L1440 500 L0 500Z"
          />
        </svg>
        {PINES.map((left, i) => (
          <div
            key={left}
            className="pine"
            style={{ left: `${left}%`, bottom: `${10 + (i % 4) * 5}%` }}
          >
            <Pine size={60 + (i % 5) * 16} shade={i % 2 ? '#1d5a35' : '#27703f'} />
          </div>
        ))}
      </motion.div>

      <div className="meadow">
        <svg className="grass grass-back" viewBox="0 0 1440 90" preserveAspectRatio="none">
          <path d={backGrass} fill="#2c7a43" />
        </svg>
        {flowers.map((f, i) => (
          <div
            className="flower-sway"
            key={i}
            style={{ left: `${f.left}%`, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s` }}
          >
            <Flower type={f.type} h={f.h} scale={f.scale} bend={f.bend} />
          </div>
        ))}
        <svg className="grass grass-front" viewBox="0 0 1440 90" preserveAspectRatio="none">
          <path d={frontGrass} fill="#256a39" />
        </svg>
      </div>
    </div>
  );
};

export default Scene;
