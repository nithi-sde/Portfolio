import React, { useMemo } from 'react';
import { motion, useScroll, useSpring, useTransform, useReducedMotion } from 'framer-motion';
import './Scene.css';

// Optional real photo: drop src/assets/scene-bg.jpg (or .webp/.png) and it replaces the drawn ridges.
const photoCtx = require.context('../../assets', false, /^\.\/scene-bg\.(jpe?g|webp|png)$/);
const PHOTO = photoCtx.keys().length ? photoCtx(photoCtx.keys()[0]) : null;

const W = 1440;
const H = 500;

const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

// Fractal (midpoint displacement) ridge line: looks like a real mountain skyline.
const ridgeY = (seed, base, amp, rough, levels = 8) => {
  const r = rng(seed);
  let pts = [base + (r() - 0.5) * amp, base + (r() - 0.5) * amp];
  let disp = amp;
  for (let l = 0; l < levels; l++) {
    const next = [];
    for (let i = 0; i < pts.length - 1; i++) {
      next.push(pts[i]);
      next.push((pts[i] + pts[i + 1]) / 2 + (r() - 0.5) * disp);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
    disp *= rough;
  }
  return pts.map((y) => Math.min(H - 20, Math.max(20, y)));
};

const ridgePath = (ys) => {
  const n = ys.length - 1;
  let d = `M0 ${H} L0 ${ys[0].toFixed(1)}`;
  ys.forEach((y, i) => { d += ` L${((i / n) * W).toFixed(1)} ${y.toFixed(1)}`; });
  return d + ` L${W} ${H} Z`;
};

// Same ridge, with conifer spikes along the top for a forest silhouette.
const forestPath = (ys, seed, minH, maxH) => {
  const r = rng(seed);
  const n = ys.length - 1;
  let d = `M0 ${H} L0 ${ys[0].toFixed(1)}`;
  ys.forEach((y, i) => {
    const x = (i / n) * W;
    const h = minH + r() * (maxH - minH);
    d += ` L${(x - 2.4).toFixed(1)} ${y.toFixed(1)} L${x.toFixed(1)} ${(y - h).toFixed(1)} L${(x + 2.4).toFixed(1)} ${y.toFixed(1)}`;
  });
  return d + ` L${W} ${H} Z`;
};

const STREAKS = [
  { top: 10, w: 62, h: 34, dur: 240, delay: -60,  op: 0.55 },
  { top: 19, w: 48, h: 26, dur: 200, delay: -150, op: 0.45 },
  { top: 28, w: 70, h: 40, dur: 280, delay: -20,  op: 0.4 },
  { top: 36, w: 55, h: 30, dur: 220, delay: -110, op: 0.35 },
];

const Scene = () => {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const p = useSpring(scrollYProgress, { stiffness: 70, damping: 24, mass: 0.5 });
  const range = (a, b) => (reduce ? [a, a] : [a, b]);

  const dayOpacity = useTransform(p, [0, 1], [0, 0.4]);
  const sunY = useTransform(p, [0, 1], range('0vh', '-40vh'));
  const sunScale = useTransform(p, [0, 1], range(1.1, 0.85));
  const photoY = useTransform(p, [0, 1], range(0, -60));
  const photoScale = useTransform(p, [0, 1], range(1.12, 1.02));
  const y1 = useTransform(p, [0, 1], range(0, 15));
  const y2 = useTransform(p, [0, 1], range(0, 40));
  const y3 = useTransform(p, [0, 1], range(0, 70));
  const y4 = useTransform(p, [0, 1], range(0, 100));
  const y5 = useTransform(p, [0, 1], range(0, 140));

  const layers = useMemo(() => [
    { cls: 'l1', y: y1, d: ridgePath(ridgeY(5, 240, 170, 0.56)),               g: ['#d79a82', '#9a6674'] },
    { cls: 'l2', y: y2, d: ridgePath(ridgeY(9, 270, 140, 0.56)),               g: ['#b57a76', '#6a4c5e'] },
    { cls: 'l3', y: y3, d: forestPath(ridgeY(14, 300, 110, 0.55), 2, 5, 14),   g: ['#7d5b68', '#43394f'] },
    { cls: 'l4', y: y4, d: forestPath(ridgeY(21, 330, 90, 0.55), 4, 7, 20),    g: ['#463f52', '#272a39'] },
    { cls: 'l5', y: y5, d: forestPath(ridgeY(33, 350, 60, 0.5), 6, 10, 30),    g: ['#1c1f2b', '#0d0f15'] },
  ], [y1, y2, y3, y4, y5]);

  return (
    <div className="scene" aria-hidden="true">
      <div className="sky sky-dawn" />
      <motion.div className="sky sky-day" style={{ opacity: dayOpacity }} />

      {PHOTO ? (
        <>
          <motion.div
            className="photo-bg"
            style={{ backgroundImage: `url(${PHOTO})`, y: photoY, scale: photoScale }}
          />
          <div className="photo-tint" />
        </>
      ) : (
        <>
          <motion.div className="sun-wrap" style={{ y: sunY, scale: sunScale }}>
            <div className="sun-bloom" />
            <div className="sun" />
          </motion.div>

          {STREAKS.map((c, i) => (
            <div className="streak-lane" key={i} style={{ top: `${c.top}%` }}>
              <div
                className="streak"
                style={{ width: `${c.w}vw`, height: `${c.h}px`, opacity: c.op, animationDuration: `${c.dur}s`, animationDelay: `${c.delay}s` }}
              />
            </div>
          ))}

          {layers.map((L, i) => (
            <React.Fragment key={L.cls}>
              <motion.div className={`layer ${L.cls}`} style={{ y: L.y }}>
                <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
                  <defs>
                    <linearGradient id={`g-${L.cls}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor={L.g[0]} />
                      <stop offset="1" stopColor={L.g[1]} />
                    </linearGradient>
                  </defs>
                  <path d={L.d} fill={`url(#g-${L.cls})`} />
                </svg>
              </motion.div>
              {i === 0 && <div className="fog fog-a" />}
              {i === 2 && <div className="fog fog-b" />}
              {i === 3 && <div className="fog fog-c" />}
            </React.Fragment>
          ))}
        </>
      )}

      <div className="vignette" />
      <div className="grain" />
    </div>
  );
};

export default Scene;
