import React from 'react';
import { Cel, Ink } from '../shapes';
import { circle, H, leafPath, type Mood, PALETTE, rand, useTime, W } from './core';

/** A rolling piece of land from `y` down to the foot of the screen. */
export const Ground: React.FC<{
  y: number; mood?: Mood;
  /** Rise of the middle of the top edge; negative dips. */
  curve?: number;
  /** Height of the right end below the left end. */
  tilt?: number;
  /** The darker grass colour instead of the ground colour. */
  deep?: boolean;
}> = ({ y, mood = 'day', curve = 60, tilt = 0, deep = false }) => {
  const [fill, shade] = PALETTE[mood][deep ? 'grass' : 'ground'];
  return (
    <Cel
      fill={fill} shade={shade} light={[0, 34]}
      d={`M -40,${y} C 300,${y - curve * 1.5} 760,${y + tilt - curve} ${W + 40},${y + tilt} L ${W + 40},${H + 60} L -40,${H + 60} Z`}
    />
  );
};

const blade = (dx: number, h: number, bend: number) =>
  `M ${dx - 8},0 Q ${dx - 5 + bend * 0.3},${-h * 0.6} ${dx + bend},${-h} Q ${dx + 6 + bend * 0.4},${-h * 0.55} ${dx + 8},0 Z`;

export const GrassTuft: React.FC<{
  x: number; y: number; size?: number; mood?: Mood; wind?: number; seed?: number; line?: number;
}> = ({ x, y, size = 1, mood = 'day', wind = 1, seed = 1, line = 2.5 }) => {
  const time = useTime();
  const [fill, shade] = PALETTE[mood].grass;
  const sway = Math.sin(time * 1.6 + seed * 2.1) * 7 * wind;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <Cel
        fill={fill} shade={shade} light={[-6, -2]} line={line / size}
        d={[-2, -1, 0, 1, 2].map((i) => blade(i * 12, 74 - Math.abs(i) * 15 + rand(seed, i + 3) * 18, i * 17 + sway))}
      />
    </g>
  );
};

/** Items spread across a band, sorted so that lower (nearer) ones are drawn last. */
const scatter = (count: number, seed: number, from: number, to: number) =>
  Array.from({ length: count }, (_, i) => ({
    i,
    depth: rand(seed, i),
    x: from + ((i + rand(seed + 1, i)) / count) * (to - from),
  })).sort((p, q) => p.depth - q.depth);

/** Tufts scattered over a band of ground, from `y` to `y + spread`. Lower tufts are larger. */
export const Grass: React.FC<{
  y: number; spread?: number; count?: number; size?: number; mood?: Mood; wind?: number; seed?: number; from?: number; to?: number;
}> = ({ y, spread = 80, count = 14, size = 1, mood = 'day', wind = 1, seed = 4, from = 0, to = W }) => (
  <g>
    {scatter(count, seed, from, to).map(({ i, depth, x }) => (
      <GrassTuft key={i} x={x} y={y + depth * spread} size={size * (0.7 + depth * 0.55)} mood={mood} wind={wind} seed={seed + i} />
    ))}
  </g>
);

export const FLOWER_COLOURS = {
  marigold: ['#F2A12E', '#CE7A18'],
  white: ['#FFF6E6', '#E0D0B8'],
  pink: ['#E9849E', '#C55F7C'],
  red: ['#D9533F', '#B03A2C'],
} as const;
export type FlowerColour = keyof typeof FLOWER_COLOURS;

/** A five-petal flower on a stalk; `y` is the foot of the stalk. */
export const Flower: React.FC<{
  x: number; y: number; size?: number; colour?: FlowerColour; mood?: Mood; wind?: number; seed?: number;
}> = ({ x, y, size = 1, colour = 'marigold', mood = 'day', wind = 1, seed = 1 }) => {
  const time = useTime();
  const [leaf, leafShade] = PALETTE[mood].grass;
  const [fill, shade] = FLOWER_COLOURS[colour];
  const sway = Math.sin(time * 1.5 + seed * 1.3) * 5 * wind;
  const line = 2.2 / size;
  return (
    <g transform={`translate(${x} ${y}) scale(${size}) rotate(${sway})`}>
      <Ink d="M 0,0 Q -8,-24 0,-48" w={line * 2.4} color={leafShade} />
      <g transform="translate(-3 -18) rotate(205)">
        <Cel fill={leaf} shade={leafShade} light={[0, 4]} line={line} d={leafPath(26, 9)} />
      </g>
      <g transform="translate(0 -54)">
        <Cel
          fill={fill} shade={shade} light={[-3, -3]} line={line}
          d={[0, 1, 2, 3, 4].map((i) => circle(Math.sin((i * 2 * Math.PI) / 5) * 13, -Math.cos((i * 2 * Math.PI) / 5) * 13, 10.5))}
        />
        <circle r={7} fill={colour === 'marigold' ? '#8A4F1E' : '#F4C23C'} />
      </g>
    </g>
  );
};

/** Flowers scattered over a band of ground. */
export const Flowers: React.FC<{
  y: number; spread?: number; count?: number; size?: number; colours?: FlowerColour[]; mood?: Mood; wind?: number; seed?: number; from?: number; to?: number;
}> = ({ y, spread = 60, count = 9, size = 1, colours = ['marigold', 'white', 'pink'], mood = 'day', wind = 1, seed = 6, from = 0, to = W }) => (
  <g>
    {scatter(count, seed, from, to).map(({ i, depth, x }) => (
      <Flower
        key={i} x={x} y={y + depth * spread} size={size * (0.7 + depth * 0.5)}
        colour={colours[i % colours.length]} mood={mood} wind={wind} seed={seed + i}
      />
    ))}
  </g>
);
