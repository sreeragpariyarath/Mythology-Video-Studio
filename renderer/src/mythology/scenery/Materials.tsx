import React from 'react';
import { capsule, Cel, Ink, LINE, pt } from '../shapes';
import { circle, leafPath, type Mood, PALETTE, rand } from './core';
import { HUT_COLOURS, Pole } from './Hut';

/** Building materials lying on the ground. `x`, `y` is the middle of the foot of each pile. */
export type PileProps = { x: number; y: number; size?: number; mood?: Mood };

const Place: React.FC<PileProps & { width: number; children: React.ReactNode }> = ({ x, y, size = 1, width, children }) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse cx={0} cy={0} rx={width} ry={width * 0.12} fill="#000" opacity={0.16} />
    {children}
  </g>
);

export const BambooStack: React.FC<PileProps> = ({ mood = 'day', size = 1, ...at }) => (
  <Place {...at} size={size} width={190}>
    {[[0, -16], [1, -18], [2, -40], [3, -43], [4, -66]].map(([i, y]) => {
      const dx = rand(21, i) * 44 - 22 + (i < 2 ? (i * 2 - 1) * 14 : 0);
      return <Pole key={i} mood={mood} line={LINE / size} joints={4} r={13} a={pt(-168 + dx, y + 6)} b={pt(168 + dx, y - 12)} />;
    })}
  </Place>
);

/** Two tied sheaves of dry grass. */
export const GrassBundle: React.FC<PileProps> = ({ mood = 'day', size = 1, ...at }) => {
  const [fill, shade] = HUT_COLOURS[mood].thatch;
  const line = LINE / size;
  return (
    <Place {...at} size={size} width={150}>
      {[[34, -78, 8], [-18, -34, -6]].map(([dx, dy, turn]) => (
        <g key={dx} transform={`translate(${dx} ${dy}) rotate(${turn})`}>
          <Cel
            fill={fill} shade={shade} light={[0, -12]} line={line}
            d="M -140,-34 L -112,-18 L -136,-4 L -108,6 L -134,28 L -40,16 L 0,18 L 128,36 L 106,12 L 140,-2 L 108,-14 L 132,-36 L 0,-18 L -40,-18 Z"
          />
          {[-12, -2, 8].map((y) => <Ink key={y} w={line * 0.8} opacity={0.4} d={`M -100,${y * 1.6} Q -30,${y * 0.4} 100,${y * 1.8}`} />)}
          <Ink w={line * 2.4} color="#6B4A24" d="M -24,-17 Q -12,0 -24,16" />
          <Ink w={line * 2.4} color="#6B4A24" d="M -8,-17 Q 4,0 -8,17" />
        </g>
      ))}
    </Place>
  );
};

export const MudHeap: React.FC<PileProps> = ({ mood = 'day', size = 1, ...at }) => {
  const [fill, shade] = HUT_COLOURS[mood].mud;
  return (
    <Place {...at} size={size} width={150}>
      <Cel
        fill={fill} shade={shade} light={[-16, -10]} line={LINE / size}
        d={[
          'M -140,0 Q -100,-46 -62,-60 Q -30,-112 14,-100 Q 56,-118 76,-64 Q 118,-46 142,0 Q 0,14 -140,0 Z',
          circle(112, -8, 22), circle(-122, -6, 17),
        ]}
      />
      <Ink w={LINE / size} opacity={0.35} d="M -74,-34 q 24,14 48,-2 M 12,-70 q 18,16 42,6 M 30,-24 q 22,10 40,-4" />
    </Place>
  );
};

export const LeafPile: React.FC<PileProps> = ({ mood = 'day', size = 1, ...at }) => (
  <Place {...at} size={size} width={140}>
    {Array.from({ length: 26 }, (_, i) => {
      const [fill, shade] = PALETTE[mood][i % 3 ? 'leaf' : 'leafDeep'];
      const up = i / 26;
      const x = (rand(31, i) - 0.5) * 230 * (1 - up * 0.6);
      return (
        <g key={i} transform={`translate(${x} ${-8 - up * 66}) rotate(${(i % 2 ? 180 : 0) + rand(33, i) * 70 - 35})`}>
          <Cel fill={fill} shade={shade} light={[0, -7]} line={(LINE * 0.8) / size} d={leafPath(62, 19)} />
        </g>
      );
    })}
    <Cel fill={PALETTE[mood].trunk[0]} shade={PALETTE[mood].trunk[1]} line={LINE / size} d={capsule(pt(-96, -6), 6, pt(104, -22), 3)} />
  </Place>
);
