import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useMotionValueEvent } from 'framer-motion';
import './Trail.css';

const W = 72;
const MAX_ALTITUDE = 3200; // metres, purely decorative
const xAt = (t) => W / 2 + 13 * Math.sin(t * Math.PI * 5);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const Hiker = () => (
  <svg className="hiker" width="40" height="52" viewBox="0 0 40 52" aria-hidden="true">
    <line className="leg leg-a" x1="20" y1="34" x2="16" y2="49" stroke="#3a2113" strokeWidth="4" strokeLinecap="round" />
    <line className="leg leg-b" x1="24" y1="34" x2="29" y2="48" stroke="#3a2113" strokeWidth="4" strokeLinecap="round" />
    <line x1="30" y1="22" x2="36" y2="51" stroke="#6b4430" strokeWidth="2" strokeLinecap="round" />
    <rect x="9" y="17" width="10" height="17" rx="3" fill="#e8590c" />
    <rect x="15" y="16" width="11" height="19" rx="5" fill="#1f5f6f" />
    <line x1="25" y1="22" x2="31" y2="25" stroke="#1f5f6f" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="22" cy="10" r="5.5" fill="#f1c27d" />
    <path d="M16 9 Q22 0 28 9 Z" fill="#e8590c" />
    <line x1="15" y1="9.5" x2="31" y2="9.5" stroke="#c2410c" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const Trail = () => {
  const { scrollYProgress } = useScroll();
  const sp = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const [p, setP] = useState(0);
  useMotionValueEvent(sp, 'change', setP);

  const [H, setH] = useState(420);
  const [marks, setMarks] = useState([]);
  const [toast, setToast] = useState(null);
  const lastActive = useRef(-1);

  useEffect(() => {
    const measure = () => {
      const vh = window.innerHeight;
      setH(clamp(vh - 190, 280, 520));
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const list = [...document.querySelectorAll('[data-milestone]')].map((el, i) => ({
        i,
        label: el.dataset.milestone,
        sub: el.dataset.sub || '',
        t: clamp((el.getBoundingClientRect().top + window.scrollY - vh * 0.45) / max, 0, 1),
      }));
      list.sort((a, b) => a.t - b.t);
      setMarks(list);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('load', measure);
    };
  }, []);

  // Flags are spaced evenly along the trail; the hiker's position is interpolated
  // between them so he reaches each flag exactly when its section is on screen.
  const n = marks.length;
  const vis = marks.map((_, i) => (i + 1) / n);
  const toFrac = (pv) => {
    let prevT = 0, prevV = 0;
    for (let i = 0; i < n; i++) {
      const t = Math.max(marks[i].t, prevT + 0.0001);
      if (pv <= t) return prevV + ((pv - prevT) / (t - prevT)) * (vis[i] - prevV);
      prevT = t; prevV = vis[i];
    }
    return n ? 1 : pv;
  };
  const f = toFrac(p);

  let active = -1;
  marks.forEach((m, idx) => { if (m.t <= p + 0.002) active = idx; });

  useEffect(() => {
    if (active === lastActive.current) return;
    lastActive.current = active;
    if (active < 0 || !marks[active]) { setToast(null); return; }
    setToast({ ...marks[active], k: active, y: H * (1 - (active + 1) / marks.length) });
    const id = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(id);
  }, [active, marks, H]);

  const jump = (i) => {
    const el = document.querySelectorAll('[data-milestone]')[i];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const pts = [];
  for (let k = 0; k <= 60; k++) { const t = k / 60; pts.push(`${k ? 'L' : 'M'}${xAt(t).toFixed(1)} ${(H * (1 - t)).toFixed(1)}`); }
  const d = pts.join(' ');
  const hx = xAt(f);
  const hy = H * (1 - f);
  const altitude = Math.round(f * MAX_ALTITUDE);

  return (
    <aside className="trail" aria-label="Climb progress">
      <div className="trail-alt">
        <span className="trail-alt-label">Altitude</span>
        <strong>{altitude.toLocaleString()} m</strong>
      </div>
      <div className="trail-body" style={{ width: W, height: H }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <clipPath id="trailClip">
              <rect x="0" y={hy} width={W} height={H - hy + 2} />
            </clipPath>
            <linearGradient id="trailGrad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#2f8f4e" />
              <stop offset="1" stopColor="#ff7a1a" />
            </linearGradient>
          </defs>
          <path d={d} fill="none" stroke="rgba(90,50,20,0.28)" strokeWidth="4" strokeDasharray="2 7" strokeLinecap="round" />
          <path d={d} fill="none" stroke="url(#trailGrad)" strokeWidth="5" strokeLinecap="round" clipPath="url(#trailClip)" />
        </svg>

        {marks.map((m, idx) => (
          <button
            key={m.i}
            className={`flag ${idx <= active ? 'reached' : ''} ${idx === active ? 'current' : ''}`}
            style={{ left: xAt(vis[idx]), top: H * (1 - vis[idx]) }}
            onClick={() => jump(m.i)}
            title={m.sub ? `${m.label} · ${m.sub}` : m.label}
            aria-label={`Jump to ${m.label}`}
          >
            <span className="flag-pole" />
            <span className="flag-cloth" />
          </button>
        ))}

        <div className="hiker-wrap" style={{ left: hx, top: hy }}>
          <Hiker />
        </div>

        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.k}
              className="trail-toast"
              style={{ top: toast.y }}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
            >
              <strong>{toast.label}</strong>
              {toast.sub && <span>{toast.sub}</span>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="trail-base">Base camp</div>
    </aside>
  );
};

export default Trail;
