import React, { useId } from 'react';
import { capsule, Cel, pt } from '../shapes';
import { circle, H, type Mood, PALETTE, safeId, useTime, W, wrap } from './core';

/** A soft light around a point: sun, moon or lamp. */
export const Glow: React.FC<{ x: number; y: number; r: number; color?: string; opacity?: number; pulse?: number }> = ({
  x, y, r, color = '#FFE9A8', opacity = 0.8, pulse = 0.06,
}) => {
  const id = safeId('glow', useId());
  const time = useTime();
  return (
    <g>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity="0.95" />
        <stop offset="1" stopColor={color} stopOpacity="0" />
      </radialGradient>
      <circle cx={x} cy={y} r={r} fill={`url(#${id})`} opacity={opacity + Math.sin(time * 1.3) * pulse} />
    </g>
  );
};

export const Moon: React.FC<{ x: number; y: number; r?: number; glow?: number }> = ({ x, y, r = 70, glow = 0.6 }) => (
  <g>
    <Glow x={x} y={y} r={r * 3.4} color="#FFF1C8" opacity={glow} pulse={0.04} />
    <Cel d={circle(x, y, r)} fill="#FFF4D2" shade="#EBD9A8" light={[-r * 0.2, -r * 0.14]} line={2} />
    {[[-0.3, -0.25, 0.17], [0.22, 0.2, 0.12], [-0.12, 0.42, 0.08]].map(([dx, dy, s]) => (
      <circle key={dx} cx={x + dx * r} cy={y + dy * r} r={s * r} fill="#EBD9A8" opacity={0.7} />
    ))}
  </g>
);

export const Cloud: React.FC<{ x: number; y: number; size?: number; mood?: Mood; speed?: number }> = ({
  x, y, size = 1, mood = 'day', speed = 8,
}) => {
  const time = useTime();
  const [fill, shade] = PALETTE[mood].cloud;
  const cx = wrap(x + 300 + time * speed, W + 600) - 300;
  return (
    <g transform={`translate(${cx} ${y}) scale(${size})`}>
      <Cel
        fill={fill} shade={shade} light={[-6, -14]} line={0}
        d={[capsule(pt(-120, 14), 26, pt(130, 14), 26), circle(-48, -6, 44), circle(24, -26, 58), circle(88, 0, 36)]}
      />
    </g>
  );
};

export const Stars: React.FC<{ count?: number; height?: number }> = ({ count = 24, height = 520 }) => {
  const time = useTime();
  return (
    <g fill="#FFF4D2">
      {Array.from({ length: count }, (_, i) => (
        <circle
          key={i} cx={(i * 397 + 61) % W} cy={(i * 211 + 37) % height} r={2 + (i % 3)}
          opacity={0.5 + Math.sin(time * 1.7 + i * 2.3) * 0.35}
        />
      ))}
    </g>
  );
};

/** Full-screen sky gradient, with an optional sun glow. Put it first in the scene. */
export const Sky: React.FC<{
  mood?: Mood;
  /** Screen height where the lightest colour sits. */
  horizon?: number;
  sun?: { x: number; y: number; r?: number } | null;
  stars?: boolean;
}> = ({ mood = 'day', horizon = 1100, sun = null, stars = mood === 'evening' }) => {
  const id = safeId('sky', useId());
  const [top, middle, low] = PALETTE[mood].sky;
  return (
    <g>
      <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={horizon}>
        <stop offset="0" stopColor={top} />
        <stop offset="0.55" stopColor={middle} />
        <stop offset="1" stopColor={low} />
      </linearGradient>
      <rect width={W} height={H} fill={`url(#${id})`} />
      {stars && <Stars height={horizon * 0.45} />}
      {sun && <Glow x={sun.x} y={sun.y} r={sun.r ?? 480} />}
    </g>
  );
};
