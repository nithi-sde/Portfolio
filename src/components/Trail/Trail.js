import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useMotionValueEvent } from 'framer-motion';
import './Trail.css';

const W = 72;
const MAX_ALTITUDE = 3200; // summit height in metres, purely decorative
const CAP = 0.8; // the hiker never gets past 80% of the trail: the summit is still ahead
const BH = 40; // height of the horizontal (mobile) trail body
const MOBILE_QUERY = '(max-width: 1000px)';
const xAt = (t) => W / 2 + 13 * Math.sin(t * Math.PI * 5);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const Hiker = () => (
  <svg className="hiker" width="40" height="52" viewBox="0 0 40 52" aria-hidden="true">
    <g fill="#fff1de" stroke="#fff1de" strokeLinecap="round" strokeLinejoin="round">
      <line className="leg leg-a" x1="21" y1="32" x2="17" y2="48" strokeWidth="4.2" />
      <line className="leg leg-b" x1="24" y1="32" x2="30" y2="47" strokeWidth="4.2" />
      <line x1="30" y1="21" x2="36" y2="51" strokeWidth="1.6" opacity="0.85" />
      <rect x="9" y="15" width="11" height="18" rx="4" stroke="none" />
      <path d="M16 15 Q27 13 26 24 L25 34 L16 34 Z" stroke="none" />
      <line x1="25" y1="21" x2="31" y2="24" strokeWidth="3" />
      <circle cx="22" cy="9" r="5" stroke="none" />
    </g>
  </svg>
);

const Trail = () => {
  const { scrollYProgress } = useScroll();
  const sp = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  const [p, setP] = useState(0);
  useMotionValueEvent(sp, 'change', setP);

  const [horizontal, setHorizontal] = useState(() => window.matchMedia(MOBILE_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const on = (e) => setHorizontal(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const [H, setH] = useState(420);
  const [BW, setBW] = useState(260);
  const [marks, setMarks] = useState([]);
  const [toast, setToast] = useState(null);
  const lastActive = useRef(-1);

  useEffect(() => {
    const measure = () => {
      const vh = window.innerHeight;
      setH(clamp(vh - 190, 280, 520));
      setBW(clamp(window.innerWidth - 104, 180, 640));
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
  const vis = marks.map((_, i) => (CAP * (i + 1)) / n);
  const toFrac = (pv) => {
    let prevT = 0, prevV = 0;
    for (let i = 0; i < n; i++) {
      const t = Math.max(marks[i].t, prevT + 0.0001);
      if (pv <= t) return prevV + ((pv - prevT) / (t - prevT)) * (vis[i] - prevV);
      prevT = t; prevV = vis[i];
    }
    return n ? CAP : pv;
  };
  const f = toFrac(p);

  // One place that knows where a point t (0..1) sits, in either orientation.
  const pos = (t) => (horizontal
    ? { x: 18 + t * (BW - 36), y: 30 + 5 * Math.sin(t * Math.PI * 5) }
    : { x: xAt(t), y: H * (1 - t) });

  let active = -1;
  marks.forEach((m, idx) => { if (m.t <= p + 0.002) active = idx; });

  useEffect(() => {
    if (active === lastActive.current) return;
    lastActive.current = active;
    if (active < 0 || !marks[active]) { setToast(null); return; }
    setToast({ ...marks[active], k: active });
    const id = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(id);
  }, [active, marks]);

  const jump = (i) => {
    const el = document.querySelectorAll('[data-milestone]')[i];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const pts = [];
  for (let k = 0; k <= 60; k++) { const q = pos(k / 60); pts.push(`${k ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`); }
  const d = pts.join(' ');
  const hp = pos(f);
  const bodyW = horizontal ? BW : W;
  const bodyH = horizontal ? BH : H;
  const altitude = Math.round(f * MAX_ALTITUDE);
  const toastPos = toast ? pos(vis[toast.k] ?? 0) : null;

  return (
    <aside className={`trail ${horizontal ? 'horizontal' : ''}`} aria-label="Climb progress">
      <div className="trail-alt">
        <span className="trail-alt-label">Altitude</span>
        <strong className="trail-alt-top">∞</strong>
      </div>
      <div className="trail-body" style={{ width: bodyW, height: bodyH }}>
        <svg width={bodyW} height={bodyH} viewBox={`0 0 ${bodyW} ${bodyH}`}>
          <defs>
            <clipPath id="trailClip">
              {horizontal
                ? <rect x="0" y="0" width={hp.x} height={bodyH} />
                : <rect x="0" y={hp.y} width={bodyW} height={bodyH - hp.y + 2} />}
            </clipPath>
            <linearGradient id="trailGrad" x1={horizontal ? 0 : 0} y1={horizontal ? 0 : 1} x2={horizontal ? 1 : 0} y2="0">
              <stop offset="0" stopColor="#c9743c" />
              <stop offset="1" stopColor="#ffd08a" />
            </linearGradient>
          </defs>
          <path d={d} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="4" strokeDasharray="2 7" strokeLinecap="round" />
          <path d={d} fill="none" stroke="url(#trailGrad)" strokeWidth="5" strokeLinecap="round" clipPath="url(#trailClip)" />
        </svg>

        {marks.map((m, idx) => (
          <button
            key={m.i}
            className={`flag ${idx <= active ? 'reached' : ''} ${idx === active ? 'current' : ''}`}
            style={{ left: pos(vis[idx]).x, top: pos(vis[idx]).y }}
            onClick={() => jump(m.i)}
            title={m.sub ? `${m.label} · ${m.sub}` : m.label}
            aria-label={`Jump to ${m.label}`}
          >
            <span className="flag-dot" />
          </button>
        ))}

        <div className="summit" style={{ left: pos(1).x, top: horizontal ? pos(1).y : 0 }} title="The summit: the view is still ahead">
          <svg width="34" height="26" viewBox="0 0 34 26" aria-hidden="true">
            <path d="M1 25 L12 8 L17 16 L23 10 L33 25 Z" fill="rgba(255,241,222,0.14)" stroke="rgba(255,241,222,0.7)" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M12 8 L9.4 12 L12 11 L13.6 12.4 Z" fill="#fff1de" />
            <line x1="12" y1="8" x2="12" y2="-6" stroke="#fff1de" strokeWidth="1.5" strokeLinecap="round" />
            <path className="summit-flag" d="M12 -6 L23 -2.5 L12 1 Z" fill="#f0a04b" />
          </svg>
          {horizontal && <span className="summit-inf">∞</span>}
        </div>

        <div className="hiker-wrap" style={{ left: hp.x, top: hp.y }}>
          <Hiker />
          <div className="hiker-alt">{altitude.toLocaleString()} m</div>
        </div>

        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.k}
              className="trail-toast"
              style={horizontal
                ? { left: clamp(toastPos.x, 70, BW - 60), bottom: BH + 34, translateX: '-50%' }
                : { top: toastPos.y }}
              initial={{ opacity: 0, y: horizontal ? 6 : 0, x: horizontal ? 0 : -10 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              exit={{ opacity: 0 }}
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
