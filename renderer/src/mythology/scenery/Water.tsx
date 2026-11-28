import React, { useId } from 'react';
import { Cel, Ink } from '../shapes';
import { type Mood, PALETTE, rand, safeId, useTime, W, wrap } from './core';

/** A river across the screen between two wavy banks, with moving flow lines and glints. */
export const River: React.FC<{
  /** Far bank. */
  top: number;
  /** Near bank. */
  bottom: number;
  mood?: Mood;
  /** Pixels per second; negative flows left. */
  flow?: number;
  /** Amount of glints: 0 none, 1 normal. */
  shimmer?: number;
  /** Screen x of a moon or sun, to draw its broken reflection. */
  reflectX?: number;
  seed?: number;
}> = ({ top, bottom, mood = 'day', flow = 45, shimmer = 1, reflectX, seed = 8 }) => {
  const id = safeId('river', useId());
  const time = useTime();
  const [water, deep] = PALETTE[mood].water;
  const glint = PALETTE[mood].glint;
  const depth = bottom - top;
  const d = [
    `M -40,${top + 10} C 240,${top - 24} 460,${top + 28} 700,${top + 4} S 980,${top - 14} ${W + 40},${top + 6}`,
    `L ${W + 40},${bottom}`,
    `C 860,${bottom + 36} 640,${bottom - 30} 400,${bottom + 4} S 100,${bottom + 26} -40,${bottom - 8} Z`,
  ].join(' ');
  return (
    <g>
      <clipPath id={id}><path d={d} /></clipPath>
      <Cel fill={water} shade={deep} light={[0, Math.min(44, depth * 0.18)]} d={d} />
      <g clipPath={`url(#${id})`}>
        {Array.from({ length: 26 }, (_, i) => {
          const near = (i + 0.5) / 26;
          const length = 60 + near * 130;
          const x = wrap(rand(seed, i) * 1500 + time * flow * (0.4 + near), 1500) - 220;
          const y = top + 24 + near * (depth - 34) + Math.sin(time * 1.2 + i) * 3;
          return (
            <Ink
              key={i} color={i % 3 ? glint : deep} w={2.5 + near * 3} opacity={0.5}
              d={`M ${x},${y} q ${length * 0.25},${-7 - near * 5} ${length * 0.5},0 t ${length * 0.5},0`}
            />
          );
        })}
        {reflectX !== undefined && Array.from({ length: 9 }, (_, i) => {
          const near = i / 9;
          const half = 22 + near * 50 + Math.sin(time * 2.4 + i * 2) * 14;
          const x = reflectX + Math.sin(time * 1.6 + i * 1.4) * 16;
          const y = top + 28 + near * (depth - 40);
          return <Ink key={i} color="#FFF1C8" w={7} opacity={0.75 - near * 0.4} d={`M ${x - half},${y} L ${x + half},${y}`} />;
        })}
        {Array.from({ length: Math.round(34 * shimmer) }, (_, i) => {
          const pulse = Math.max(0, Math.sin(time * (2 + rand(seed + 3, i) * 2) + i * 2.7));
          const x = wrap(rand(seed + 1, i) * 1200 + time * flow * 0.5, 1200) - 60;
          const y = top + 22 + rand(seed + 2, i) * (depth - 36);
          const r = 3 + pulse * 9;
          return (
            <path
              key={i} fill={glint} opacity={pulse}
              d={`M ${x - r * 1.8},${y} Q ${x},${y} ${x},${y - r} Q ${x},${y} ${x + r * 1.8},${y} Q ${x},${y} ${x},${y + r} Q ${x},${y} ${x - r * 1.8},${y} Z`}
            />
          );
        })}
      </g>
    </g>
  );
};
