import React from 'react';
import { Cel, Ink } from '../shapes';
import { circle, type Mood, PALETTE, type Tone, useTime } from './core';

const COLOURS: Record<Mood, { body: Tone; wing: Tone; beak: Tone }> = {
  day: { body: ['#FFFAEE', '#D5E0E0'], wing: ['#F4F0E4', '#C6D4D8'], beak: ['#EE8A2E', '#C8661A'] },
  evening: { body: ['#F3DCCB', '#BFA6B2'], wing: ['#E6CCC0', '#AC94A6'], beak: ['#DC7430', '#AE5220'] },
};

export type SwanProps = {
  /** Middle of the body on the waterline. */
  x: number; y: number; size?: number; mood?: Mood;
  /** Face towards screen left. */
  flip?: boolean;
  /** Pixels per second in the direction faced. */
  glide?: number;
  seed?: number;
};

/** A swan floating in side view; it bobs, sways its neck and leaves ripples. */
export const Swan: React.FC<SwanProps> = ({ x, y, size = 1, mood = 'day', flip = false, glide = 12, seed = 1 }) => {
  const time = useTime();
  const c = COLOURS[mood];
  const glint = PALETTE[mood].glint;
  const line = 3 / size;
  const bob = Math.sin(time * 1.7 + seed * 2.3) * 3;
  const s = Math.sin(time * 0.9 + seed * 1.7) * 6;
  const px = x + (flip ? -1 : 1) * glide * time;
  return (
    <g transform={`translate(${px} ${y}) scale(${flip ? -size : size} ${size})`}>
      {/* soft reflection and the water spreading behind */}
      <ellipse cx={-4} cy={18} rx={88} ry={14} fill={c.body[0]} opacity={0.28} />
      {[0, 1, 2].map((i) => {
        const spread = (time * 0.5 + i / 3 + seed * 0.17) % 1;
        const half = 100 + spread * 70;
        return <Ink key={i} color={glint} w={3.5} opacity={0.7 * (1 - spread)} d={`M ${-half},${6 + spread * 14} Q 0,${26 + spread * 26} ${half},${6 + spread * 14}`} />;
      })}
      <g transform={`translate(0 ${bob})`}>
        <Cel
          fill={c.body[0]} shade={c.body[1]} line={line} light={[-4, -10]}
          d={[
            // body with the raised tail
            'M -122,-60 C -96,-56 -76,-64 -40,-66 C 20,-72 84,-58 86,-26 C 88,-4 60,8 18,8 L -38,8 C -78,6 -106,-18 -122,-60 Z',
            // S-shaped neck and head
            `M 36,-46 C 80,-58 ${86 + s * 0.4},-80 ${68 + s * 0.6},-100 C ${44 + s},-128 ${56 + s},-164 ${88 + s},-164 C ${108 + s},-164 ${118 + s},-150 ${114 + s},-138 C ${106 + s},-132 ${96 + s},-134 ${90 + s},-134 C ${74 + s},-128 ${80 + s * 0.8},-116 ${94 + s * 0.6},-102 C ${120 + s * 0.3},-74 112,-36 76,-16 Z`,
          ]}
        />
        {/* folded wing */}
        <Cel
          fill={c.wing[0]} shade={c.wing[1]} line={line * 0.8} light={[-3, -7]}
          d="M 44,-36 C 24,-62 -34,-68 -66,-52 L -96,-46 L -70,-38 L -86,-28 L -56,-24 L -64,-12 C -28,-6 22,-12 44,-36 Z"
        />
        <Ink w={line * 0.6} opacity={0.4} d="M 22,-34 C -6,-26 -34,-26 -60,-32 M 16,-23 C -4,-17 -24,-16 -46,-19" />
        <g transform={`translate(${s} 0)`}>
          <Cel fill={c.beak[0]} shade={c.beak[1]} line={line * 0.8} light={[-2, -4]} d="M 111,-154 C 124,-150 136,-142 147,-134 C 136,-130 122,-134 112,-140 Z" />
          <path d="M 103,-157 C 110,-158 116,-153 117,-148 L 110,-144 C 108,-149 105,-153 103,-157 Z" fill="#3A2418" />
          <path d={circle(99, -149, 3.6)} fill="#24150E" />
        </g>
      </g>
      {/* water in front of the breast */}
      <Ink color={PALETTE[mood].water[1]} w={5} opacity={0.8} d="M -62,9 Q -20,15 24,9 T 84,6" />
      <Ink color={glint} w={3} opacity={0.8} d="M -84,13 Q -50,8 -22,14 M 30,15 Q 60,9 98,12" />
    </g>
  );
};
