import React, { useId } from 'react';
import { Ink } from '../shapes';
import { H, type Mood, PALETTE, rand, safeId, W } from './core';

/** One mountain range. Draw 'far' first, then 'near' with a lower top and another `seed`. */
export const Mountains: React.FC<{
  mood?: Mood;
  depth?: 'far' | 'near';
  /** Screen height of the foot of the range. */
  base?: number;
  height?: number;
  peaks?: number;
  seed?: number;
  /** Shifts the range sideways, for parallax. Stays covered up to about 200 px. */
  offset?: number;
}> = ({ mood = 'day', depth = 'far', base = 1060, height = 340, peaks = 4, seed = 1, offset = 0 }) => {
  const id = safeId('mt', useId());
  const [fill, shade] = PALETTE[mood][depth === 'far' ? 'mountainFar' : 'mountainNear'];
  const step = (W + 400) / peaks;
  const tops = Array.from({ length: peaks }, (_, i) => ({
    x: -200 + step * (i + 0.3 + rand(seed, i) * 0.4),
    y: base - height * (0.6 + rand(seed + 9, i) * 0.4),
  }));
  const valleys = Array.from({ length: peaks + 1 }, (_, i) => ({
    x: -200 + step * i,
    y: base - height * (0.28 + rand(seed + 23, i) * 0.22),
  }));
  const ridge = tops.map((t, i) => {
    const from = valleys[i];
    const to = valleys[i + 1];
    return `Q ${(from.x + t.x) / 2},${(from.y + t.y) / 2 + 8} ${t.x - 52},${t.y + 24} Q ${t.x},${t.y - 18} ${t.x + 58},${t.y + 28} Q ${(to.x + t.x) / 2 + 6},${(to.y + t.y) / 2 + 6} ${to.x},${to.y}`;
  }).join(' ');
  const line = `M ${valleys[0].x},${valleys[0].y} ${ridge}`;
  const body = `${line} L ${W + 200},${H} L -200,${H} Z`;
  return (
    <g transform={`translate(${offset} 0)`}>
      <clipPath id={id}><path d={body} /></clipPath>
      <path d={body} fill={fill} />
      <g clipPath={`url(#${id})`} fill={shade}>
        {tops.map((t, i) => (
          <path
            key={i}
            d={`M ${t.x},${t.y - 12} L ${t.x + step * 0.8},${t.y - 12} L ${valleys[i + 1].x},${base + 60} L ${t.x + step * 0.12},${base + 60} Q ${t.x - step * 0.06},${(t.y + base) / 2} ${t.x + step * 0.07},${t.y + height * 0.26} Z`}
          />
        ))}
      </g>
      <Ink d={line} w={depth === 'near' ? 2.5 : 2} opacity={depth === 'near' ? 0.6 : 0.35} />
    </g>
  );
};
