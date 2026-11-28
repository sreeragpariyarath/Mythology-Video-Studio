import React from 'react';
import { OUTLINE } from '../shapes';
import { H, rand, useTime, W, wrap } from './core';

export type FallProps = {
  count?: number;
  /** Pixels per second at size 1. */
  speed?: number;
  size?: number;
  /** Sideways swing in pixels. */
  swing?: number;
  /** Steady sideways drift in pixels per second. */
  drift?: number;
  colours?: string[];
  opacity?: number;
  seed?: number;
};

const Fall: React.FC<Required<FallProps> & { d: string; line: number }> = ({
  count, speed, size, swing, drift, colours, opacity, seed, d, line,
}) => {
  const time = useTime();
  const span = H + 200;
  return (
    <g opacity={opacity}>
      {Array.from({ length: count }, (_, i) => {
        const s = size * (0.7 + rand(seed, i) * 0.5);
        const y = wrap(((i + rand(seed + 1, i) * 0.8) / count) * span + time * speed * s, span) - 100;
        const x = wrap(rand(seed + 2, i) * (W + 200) + time * drift + Math.sin(time * 1.4 + i * 2) * swing, W + 200) - 100;
        const flat = 0.45 + Math.abs(Math.sin(time * 2 + i)) * 0.55;
        return (
          <path
            key={i} d={d} fill={colours[i % colours.length]} stroke={OUTLINE} strokeWidth={line}
            transform={`translate(${x} ${y}) rotate(${time * 55 + i * 80}) scale(${s} ${s * flat})`}
          />
        );
      })}
    </g>
  );
};

/** Leaves falling over the whole screen. */
export const FallingLeaves: React.FC<FallProps> = ({
  count = 5, speed = 105, size = 1, swing = 60, drift = 0, colours = ['#C98B2E', '#7E8F3C'], opacity = 0.95, seed = 21,
}) => (
  <Fall
    {...{ count, speed, size, swing, drift, colours, opacity, seed }} line={2.2}
    d="M -27,0 C -13,-19 11,-15 27,0 C 11,15 -13,19 -27,0 Z"
  />
);

/** Flower petals falling over the whole screen. */
export const FallingPetals: React.FC<FallProps> = ({
  count = 14, speed = 80, size = 1, swing = 45, drift = 12, colours = ['#F2A0B6', '#FBC9D4', '#F2A12E'], opacity = 0.95, seed = 31,
}) => (
  <Fall
    {...{ count, speed, size, swing, drift, colours, opacity, seed }} line={1.6}
    d="M -14,0 C -10,-13 8,-15 15,-4 L 9,0 L 15,5 C 7,14 -10,12 -14,0 Z"
  />
);

/** Small warm lights (fireflies, dust in evening light) drifting upwards from `bottom`. */
export const Fireflies: React.FC<{
  count?: number; bottom?: number; height?: number; colour?: string; size?: number;
}> = ({ count = 22, bottom = 1500, height = 1400, colour = '#FFE7A0', size = 1 }) => {
  const time = useTime();
  return (
    <g fill={colour}>
      {Array.from({ length: count }, (_, i) => {
        const x = ((i * 397) % W) + Math.sin(time * 0.8 + i) * 26;
        const y = bottom - wrap(((i * 211) % height) + time * (24 + (i % 5) * 7), height);
        return <circle key={i} cx={x} cy={y} r={(3 + (i % 3) * 1.6) * size} opacity={0.35 + Math.sin(time * 2 + i * 2.3) * 0.25} />;
      })}
    </g>
  );
};
