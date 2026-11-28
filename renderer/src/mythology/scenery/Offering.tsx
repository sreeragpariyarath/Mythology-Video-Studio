import React from 'react';
import { Cel, capsule, Ink, pt } from '../shapes';
import { circle, leafPath, type Mood, PALETTE, type Tone } from './core';
import { Diya } from './Hut';
import { Lotus } from './Lotus';

const MANGO: Tone = ['#F4B93A', '#D98E24'];
const BANANA: Tone = ['#F6D54A', '#D2AA2C'];
const BERRY: Tone = ['#B8452F', '#8C2E20'];
const BEL: Tone = ['#B9B35A', '#918B3C'];

const LEAF_VEINS = [-70, -35, 0, 35, 70];

/**
 * A leaf plate heaped with fruit and lotus blooms. `x`,`y` is the middle of its underside;
 * at size 1 it is about 230 wide and 105 tall. Held by Lakshmana and set down at the door.
 */
export const OfferingTray: React.FC<{ x?: number; y?: number; size?: number; mood?: Mood }> = ({
  x = 0, y = 0, size = 1, mood = 'day',
}) => {
  const [leaf, leafShade] = PALETTE[mood].pad;
  const line = 2.4 / size;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {/* inside of the plate */}
      <Cel fill={leafShade} shade={leafShade} line={line} d="M -114,-30 C -90,-52 90,-52 114,-30 C 90,-10 -90,-10 -114,-30 Z" />
      <Lotus x={-70} y={-28} size={0.78} />
      <Lotus x={72} y={-28} size={0.72} open={0.85} />
      {/* bananas behind the round fruit */}
      {[-14, 4].map((turn, i) => (
        <g key={turn} transform={`translate(${-6 + i * 12} ${-40 - i * 2}) rotate(${turn - 12})`}>
          <Cel fill={BANANA[0]} shade={BANANA[1]} line={line} light={[-2, -5]} d="M -42,-20 Q -6,6 42,-24 Q 50,-22 46,-12 Q 4,34 -44,-10 Q -50,-18 -42,-20 Z" />
          <Ink d="M 42,-23 l 8,-7" w={line * 2} />
        </g>
      ))}
      {/* a wood apple and two mangoes */}
      <Cel fill={BEL[0]} shade={BEL[1]} line={line} d={circle(6, -42, 21)} />
      <Cel fill={MANGO[0]} shade={MANGO[1]} line={line} d="M -52,-42 C -52,-62 -24,-68 -12,-54 C 0,-38 -12,-20 -32,-22 C -48,-23 -52,-30 -52,-42 Z" />
      <Cel fill={MANGO[0]} shade={MANGO[1]} line={line} d="M 54,-40 C 56,-60 30,-66 18,-52 C 6,-36 18,-18 38,-20 C 50,-22 54,-30 54,-40 Z" />
      <Ink d="M -22,-60 l 5,-8 M 28,-58 l -4,-8" w={line * 1.5} />
      {[[-72, -26], [-56, -18], [66, -21], [-8, -22], [10, -18]].map(([bx, by]) => (
        <Cel key={bx} fill={BERRY[0]} shade={BERRY[1]} line={line * 0.8} light={[-3, -3]} d={circle(bx, by, 10)} />
      ))}
      {/* front of the woven leaf plate */}
      <Cel fill={leaf} shade={leafShade} line={line} light={[-8, -6]} d="M -118,-32 C -84,-8 84,-8 118,-32 C 104,-4 58,2 0,2 C -58,2 -104,-4 -118,-32 Z" />
      {LEAF_VEINS.map((vx) => <Ink key={vx} w={line * 0.6} opacity={0.55} d={`M ${vx * 0.55},0 L ${vx},${-16 - Math.abs(vx) * 0.04}`} />)}
    </g>
  );
};

const LooseLeaf: React.FC<{ x: number; y: number; turn: number; mood: Mood }> = ({ x, y, turn, mood }) => {
  const [fill, shade] = PALETTE[mood].leaf;
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(1 0.55)`}>
      <Cel fill={fill} shade={shade} line={2.4} light={[0, -5]} d={leafPath(76, 28)} />
      <Ink d="M 4,0 L 62,0" w={1.4} opacity={0.5} />
    </g>
  );
};

/**
 * Shot 8: the offering set down before the door, with a lamp in front.
 * `x`,`y` is the foot of the tray; at size 1 it is about 340 wide. For `FinishedHut` use x 540, y 1505.
 */
export const DoorOffering: React.FC<{ x: number; y: number; size?: number; mood?: Mood; lit?: number }> = ({
  x, y, size = 1, mood = 'day', lit = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${size})`}>
    <ellipse cx={0} cy={6} rx={180} ry={30} fill="#000" opacity={0.14} />
    <LooseLeaf x={-62} y={4} turn={172} mood={mood} />
    <LooseLeaf x={64} y={2} turn={6} mood={mood} />
    <OfferingTray y={0} size={0.85} mood={mood} />
    {/* loose blooms and a bud laid on the leaves */}
    <g transform="translate(-132 14) rotate(-24)"><Lotus x={0} y={0} size={0.6} /></g>
    <g transform="translate(134 12) rotate(76)"><Lotus x={0} y={0} size={0.7} bud /></g>
    {[[-88, 30], [-70, 36], [84, 32]].map(([bx, by]) => (
      <Cel key={bx} fill={BERRY[0]} shade={BERRY[1]} line={2} light={[-3, -3]} d={circle(bx, by, 8)} />
    ))}
    {[[44, 38, 62, 34], [-36, 40, -20, 44]].map(([ax, ay, bx, by]) => (
      <Cel key={ax} fill="#FBC9D4" shade="#E99BB0" line={1.8} light={[-2, -2]} d={capsule(pt(ax, ay), 6, pt(bx, by), 1.5)} />
    ))}
    <Diya x={4} y={58} size={0.72} lit={lit} seed={5} />
  </g>
);
