import React, { useId } from 'react';

/** Shared drawing helpers for every character (see docs/characters/README.md). */
export const OUTLINE = '#3A2418';
export const LINE = 3;

export type Pt = { x: number; y: number };
export const pt = (x: number, y: number): Pt => ({ x, y });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const along = (a: Pt, b: Pt, t: number): Pt => pt(lerp(a.x, b.x, t), lerp(a.y, b.y, t));

/** A tapered capsule: circle at `a`, circle at `b`, joined by their tangents. */
export const capsule = (a: Pt, ra: number, b: Pt, rb: number): string => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len <= Math.abs(ra - rb) + 0.01) {
    const [c, r] = ra > rb ? [a, ra] : [b, rb];
    return `M ${c.x - r},${c.y} a ${r},${r} 0 1 0 ${r * 2},0 a ${r},${r} 0 1 0 ${-r * 2},0 Z`;
  }
  const d = Math.atan2(dy, dx);
  const o = Math.acos((ra - rb) / len);
  const on = (c: Pt, r: number, ang: number) => `${c.x + r * Math.cos(ang)},${c.y + r * Math.sin(ang)}`;
  return [
    `M ${on(a, ra, d + o)}`,
    `A ${ra},${ra} 0 ${o < Math.PI / 2 ? 1 : 0} 1 ${on(a, ra, d - o)}`,
    `L ${on(b, rb, d - o)}`,
    `A ${rb},${rb} 0 ${o > Math.PI / 2 ? 1 : 0} 1 ${on(b, rb, d + o)}`,
    'Z',
  ].join(' ');
};

/** Capsules through several joints: one limb with muscle shape and no seams. */
export const chain = (joints: Array<[Pt, number]>): string[] =>
  joints.slice(1).map(([p, r], i) => capsule(joints[i][0], joints[i][1], p, r));

/**
 * Flat colour with one shadow tone and one outline around the union of `d`.
 * Outline is painted first and covered by the fills, so overlapping parts never show seams.
 */
export const Cel: React.FC<{
  d: string | string[];
  fill: string;
  shade: string;
  light?: [number, number];
  line?: number;
}> = ({ d, fill, shade, light = [-7, -4], line = LINE }) => {
  const id = `cel${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const paths = Array.isArray(d) ? d : [d];
  return (
    <g>
      {line > 0 && paths.map((p, i) => (
        <path key={i} d={p} fill={OUTLINE} stroke={OUTLINE} strokeWidth={line * 2} strokeLinejoin="round" />
      ))}
      <clipPath id={id}>
        {paths.map((p, i) => <path key={i} d={p} />)}
      </clipPath>
      {paths.map((p, i) => <path key={i} d={p} fill={shade} />)}
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${light[0]} ${light[1]})`}>
          {paths.map((p, i) => <path key={i} d={p} fill={fill} />)}
        </g>
      </g>
    </g>
  );
};

/** A drawn line in the outline colour. */
export const Ink: React.FC<{ d: string; w?: number; color?: string; opacity?: number }> = ({
  d, w = LINE, color = OUTLINE, opacity = 1,
}) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={opacity} />
);
