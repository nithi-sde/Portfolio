import React from 'react';

const BLOOMS = {
  daisy:     { n: 12, rx: 3.2, ry: 9,  off: 10, fill: '#ffffff', center: '#ffc933', cr: 6 },
  poppy:     { n: 5,  rx: 8,   ry: 10, off: 8,  fill: '#ff5a36', center: '#3b1d12', cr: 4.5 },
  cosmos:    { n: 8,  rx: 5,   ry: 11, off: 11, fill: '#ff6fa5', center: '#ffd23f', cr: 4.5 },
  sunflower: { n: 16, rx: 2.8, ry: 9,  off: 11, fill: '#ffc300', center: '#6b3d14', cr: 8 },
  bluebell:  { n: 6,  rx: 4.5, ry: 9,  off: 9,  fill: '#7a6cff', center: '#fff3b0', cr: 3.5 },
  violet:    { n: 5,  rx: 6,   ry: 9,  off: 8,  fill: '#b05cf0', center: '#ffe066', cr: 3.5 },
};

export const FLOWER_TYPES = [...Object.keys(BLOOMS), 'lavender'];

// A stylised flower on a stem. Unit box is 60 wide x h tall; scale sizes it.
const Flower = ({ type = 'daisy', h = 100, scale = 1, bend = 0, className, style }) => {
  const cx = 30;
  const cy = 26;
  const stem = `M${cx} ${h} Q${cx + bend} ${h * 0.6} ${cx} ${cy + 6}`;
  const leaves = (
    <>
      <ellipse cx={cx - 9} cy={h * 0.72} rx="9" ry="3.6" fill="#3f9a55" transform={`rotate(-28 ${cx - 9} ${h * 0.72})`} />
      <ellipse cx={cx + 9} cy={h * 0.56} rx="9" ry="3.6" fill="#55b36a" transform={`rotate(28 ${cx + 9} ${h * 0.56})`} />
    </>
  );

  let bloom;
  if (type === 'lavender') {
    bloom = Array.from({ length: 8 }).map((_, i) => (
      <ellipse key={i} cx={cx + (i % 2 ? 4 : -4)} cy={cy + 4 + i * 6.5 - 20} rx="4.2" ry="3.4" fill={i % 3 ? '#9b6bd6' : '#b58af0'} />
    ));
  } else {
    const b = BLOOMS[type] || BLOOMS.daisy;
    bloom = (
      <>
        {Array.from({ length: b.n }).map((_, i) => (
          <ellipse
            key={i}
            cx={cx}
            cy={cy - b.off}
            rx={b.rx}
            ry={b.ry}
            fill={b.fill}
            stroke="rgba(0,0,0,0.08)"
            strokeWidth="0.5"
            transform={`rotate(${(360 / b.n) * i} ${cx} ${cy})`}
          />
        ))}
        <circle cx={cx} cy={cy} r={b.cr} fill={b.center} />
      </>
    );
  }

  return (
    <svg
      className={className}
      style={style}
      width={60 * scale}
      height={h * scale}
      viewBox={`0 0 60 ${h}`}
      aria-hidden="true"
    >
      <path d={stem} stroke="#3f9a55" strokeWidth="3" fill="none" strokeLinecap="round" />
      {leaves}
      {bloom}
    </svg>
  );
};

export default Flower;
