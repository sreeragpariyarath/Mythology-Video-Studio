import React from 'react';
import { capsule, Cel, chain, Ink, pt } from '../shapes';
import { circle, leafPath, type Mood, PALETTE, rand, useTime, W } from './core';

export type TreeKind = 'round' | 'tall' | 'bamboo';

export type TreeProps = {
  /** Foot of the trunk. */
  x: number;
  y: number;
  /** At 1 a round tree is about 570 px tall. */
  size?: number;
  kind?: TreeKind;
  mood?: Mood;
  /** Darker leaves, to separate overlapping trees. */
  deep?: boolean;
  /** 0 is still air, 1 a light breeze. */
  wind?: number;
  seed?: number;
  /** Outline width on screen; use a thinner one for distant trees. */
  line?: number;
  flip?: boolean;
};

const CROWN: Array<[number, number, number]> = [
  [0, -420, 118], [-112, -356, 84], [112, -362, 90], [-58, -296, 72], [66, -292, 76], [-70, -448, 70], [76, -452, 66],
];

const TALL_CROWN = 'M 0,-640 C 34,-590 78,-540 66,-496 L 44,-500 C 94,-448 118,-398 98,-362 L 70,-368 C 124,-308 142,-246 112,-206 C 80,-168 34,-186 0,-160 C -34,-186 -80,-168 -112,-206 C -142,-246 -124,-308 -70,-368 L -98,-362 C -118,-398 -94,-448 -44,-500 L -66,-496 C -78,-540 -34,-590 0,-640 Z';

export const Tree: React.FC<TreeProps> = ({
  x, y, size = 1, kind = 'round', mood = 'day', deep = false, wind = 1, seed = 1, line = 3, flip = false,
}) => {
  const time = useTime();
  const colours = PALETTE[mood];
  const [leaf, leafShade] = colours[deep ? 'leafDeep' : 'leaf'];
  const [bark, barkShade] = colours.trunk;
  const w = line / size;
  const sway = Math.sin(time * 0.9 + seed * 1.7) * wind;
  const place = `translate(${x} ${y}) scale(${flip ? -size : size} ${size})`;

  if (kind === 'bamboo') {
    const [cane, caneShade] = colours.bamboo;
    return (
      <g transform={place}>
        {[-70, -8, 62].map((dx, i) => {
          const height = 430 + rand(seed, i) * 150;
          const lean = (i - 1) * 46 + sway * 9;
          const at = (t: number) => pt(dx + lean * t * t, -height * t);
          return (
            <g key={dx}>
              <Cel fill={cane} shade={caneShade} light={[-6, 0]} line={w} d={chain([[at(0), 13], [at(0.34), 12], [at(0.67), 10], [at(1), 6]])} />
              {[0.18, 0.34, 0.5, 0.67, 0.83].map((t) => {
                const p = at(t);
                return <Ink key={t} w={w} d={`M ${p.x - 11},${p.y} Q ${p.x},${p.y + 5} ${p.x + 11},${p.y}`} />;
              })}
              {[0.58, 0.76, 0.9, 1].map((t, j) => {
                const p = at(t);
                return [-1, 1].map((s) => (
                  <g
                    key={`${t}${s}`}
                    transform={`translate(${p.x} ${p.y}) rotate(${(s < 0 ? 158 : 22) + rand(seed + i, j * 2 + s) * 34 - 17 + sway * 4})`}
                  >
                    <Cel fill={leaf} shade={leafShade} light={[0, -7]} line={w * 0.8} d={leafPath(86 - j * 7, 17)} />
                  </g>
                ));
              })}
            </g>
          );
        })}
      </g>
    );
  }

  if (kind === 'tall') {
    return (
      <g transform={place}>
        <Cel fill={bark} shade={barkShade} line={w} d={capsule(pt(0, 0), 22, pt(0, -200), 14)} />
        <g transform={`rotate(${sway * 0.9} 0 -120)`}>
          <Cel fill={leaf} shade={leafShade} light={[-24, -14]} line={w} d={TALL_CROWN} />
          <Ink w={w} opacity={0.45} d="M 0,-590 L 0,-215 M 0,-470 L 40,-430 M 0,-390 L -48,-345 M 0,-310 L 56,-262" />
        </g>
      </g>
    );
  }

  return (
    <g transform={place}>
      <Cel
        fill={bark} shade={barkShade} line={w}
        d={[
          ...chain([[pt(0, 0), 36], [pt(-6, -130), 24], [pt(4, -300), 17]]),
          capsule(pt(-6, -170), 14, pt(-82, -300), 7),
          capsule(pt(0, -190), 13, pt(86, -310), 7),
          capsule(pt(0, -6), 20, pt(-52, 4), 5),
          capsule(pt(0, -6), 20, pt(52, 4), 5),
        ]}
      />
      <Ink w={w} opacity={0.5} d="M -8,-40 Q -16,-80 -10,-118 M 12,-70 Q 6,-100 10,-132" />
      <g transform={`rotate(${sway * 1.1} 0 -240)`}>
        <Cel
          fill={leaf} shade={leafShade} light={[-22, -20]} line={w}
          d={CROWN.map(([cx, cy, r], i) => circle(cx + rand(seed, i) * 24 - 12, cy + rand(seed + 5, i) * 24 - 12, r))}
        />
        {Array.from({ length: 11 }, (_, i) => {
          const lx = rand(seed + 11, i) * 280 - 140;
          const ly = -470 + rand(seed + 17, i) * 180;
          return <Ink key={i} w={w} opacity={0.4} d={`M ${lx - 20},${ly} q 10,16 22,2 q 10,14 20,-2`} />;
        })}
      </g>
    </g>
  );
};

/** A band of small trees for the middle distance. */
export const TreeLine: React.FC<{
  y: number; mood?: Mood; count?: number; size?: number; seed?: number; line?: number;
}> = ({ y, mood = 'day', count = 12, size = 0.32, seed = 3, line = 2 }) => (
  <g>
    {Array.from({ length: count }, (_, i) => (
      <Tree
        key={i}
        x={((i + 0.2 + rand(seed, i) * 0.6) / count) * (W + 120) - 60}
        y={y + rand(seed + 1, i) * 24}
        size={size * (0.75 + rand(seed + 2, i) * 0.5)}
        kind={rand(seed + 3, i) > 0.68 ? 'tall' : 'round'}
        deep={i % 2 === 0}
        mood={mood} seed={seed + i} line={line}
      />
    ))}
  </g>
);
