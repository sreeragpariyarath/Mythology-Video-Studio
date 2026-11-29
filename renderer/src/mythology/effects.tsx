import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

/** Things drifting over a picture. Positions come from the item's number, so renders repeat exactly. */
const W = 1080;
const H = 1920;

const rand = (seed: number, i: number) => {
  const v = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const wrap = (v: number, span: number) => ((v % span) + span) % span;

const useTime = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

const PETAL = 'M 0,-14 C 12,-10 12,6 0,14 C -12,6 -12,-10 0,-14 Z';
const LEAF = 'M -26,0 C -10,-18 12,-16 28,0 C 12,16 -10,18 -26,0 Z';

const Fall: React.FC<{ d: string; colours: string[]; count: number; speed: number; seed: number }> = ({
  d, colours, count, speed, seed,
}) => {
  const time = useTime();
  return (
    <g opacity={0.9}>
      {Array.from({ length: count }, (_, i) => {
        const size = 0.7 + rand(seed, i) * 0.5;
        const y = wrap(((i + rand(seed + 1, i) * 0.8) / count) * (H + 200) + time * speed * size, H + 200) - 100;
        // kept towards the sides, so that they do not cross faces in the middle
        const side = i % 2 ? 0.78 : 0;
        const x = (side + rand(seed + 2, i) * 0.22) * W + Math.sin(time * 1.4 + i * 2) * 45;
        const flat = 0.45 + Math.abs(Math.sin(time * 2 + i)) * 0.55;
        return (
          <path
            key={i} d={d} fill={colours[i % colours.length]}
            transform={`translate(${x} ${y}) rotate(${time * 55 + i * 80}) scale(${size} ${size * flat})`}
          />
        );
      })}
    </g>
  );
};

export const Petals: React.FC = () => <Fall d={PETAL} colours={['#F7B7C8', '#FFE1E8', '#F29BB4']} count={12} speed={85} seed={3} />;

export const Leaves: React.FC = () => <Fall d={LEAF} colours={['#D69A2E', '#8A9A3C', '#C06A28']} count={8} speed={110} seed={7} />;

export const Fireflies: React.FC = () => {
  const time = useTime();
  return (
    <g>
      {Array.from({ length: 20 }, (_, i) => {
        const x = rand(11, i) * W + Math.sin(time * 0.8 + i) * 26;
        const y = 1500 - wrap(rand(12, i) * 1400 + time * (24 + (i % 5) * 7), 1400);
        return <circle key={i} cx={x} cy={y} r={3 + (i % 3) * 1.6} fill="#FFE7A0" opacity={0.35 + Math.sin(time * 2 + i * 2.3) * 0.25} />;
      })}
    </g>
  );
};
