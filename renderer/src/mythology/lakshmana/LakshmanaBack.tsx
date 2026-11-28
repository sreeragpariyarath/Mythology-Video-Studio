import React from 'react';
import { Cel, Ink } from '../shapes';
import { ArmShape, ChestBand, ChestBandTop, type Curve, Leg, Lock, LowerCloth, Topknot } from './Lakshmana';
import { type Arm, POSES } from './poses';

/**
 * Lakshmana seen from behind, for the embrace. Same proportions, colours and parts as the
 * front view. His forearms reach round the other figure, so no hands are drawn here.
 */
const SKIN = { fill: '#D49A57', shade: '#B47B3F' };
const HAIR = { fill: '#2B1D16', shade: '#1B110C' };
const HAIR_LIGHT = '#5A3F2D';

const reach = (upper: number, fore: number, foreLength: number): Arm => ({
  ...POSES.stand.left, upper, fore, foreLength, shape: 'clasp',
});
/** Elbows low, forearms going forward, so their ends are hidden behind the back. */
const LEFT = reach(15, -75, 0.6);
const RIGHT = LEFT;

const LOCKS: Array<[Curve, number]> = [
  [[-44, 120, -72, 160, -52, 205, -78, 252], 18],
  [[-22, 150, -36, 190, -18, 225, -34, 272], 17],
  [[2, 160, 14, 195, -8, 235, 4, 284], 17],
  [[24, 150, 38, 188, 20, 228, 36, 270], 17],
  [[45, 120, 72, 158, 54, 204, 80, 248], 18],
];

export const LakshmanaBack: React.FC<{ headTilt?: number; bob?: number; breath?: number }> = ({
  headTilt = 0, bob = 0, breath = 0,
}) => {
  const lift = -breath * 2.5;
  return (
    <g>
      <g transform={`translate(0 ${bob * 0.4})`}>
        <Leg side={-1} step={0} back />
        <Leg side={1} step={0} back />
      </g>
      <g transform={`translate(0 ${bob})`}>
        <LowerCloth leftStep={0} rightStep={0} />
        <g transform={`translate(0 ${lift})`}>
          <ArmShape side={-1} arm={LEFT} />
          <ArmShape side={1} arm={RIGHT} />
          <Cel {...SKIN} light={[-10, -3]} d="M -24,200 C -28,236 -66,236 -96,256 C -100,292 -76,326 -66,368 C -57,402 -55,422 -59,456 L 59,456 C 55,422 57,402 66,368 C 76,326 100,292 96,256 C 66,236 28,236 24,200 Z" />
          {/* spine and shoulder blades */}
          <Ink d="M 0,272 C 3,320 -2,380 0,428" w={2} opacity={0.4} />
          <Ink d="M -56,286 C -34,300 -24,318 -22,340" w={2} opacity={0.4} />
          <Ink d="M 56,286 C 34,300 24,318 22,340" w={2} opacity={0.4} />
          <g transform="scale(-1 1)"><ChestBand /></g>
        </g>
        {/* waist sash, without the front knot */}
        <Cel fill="#8A7440" shade="#665429" d="M -60,436 C -20,448 20,448 60,436 L 63,466 C 22,480 -22,480 -63,466 Z" />
        <Ink d="M -56,452 C -20,464 20,464 56,452" w={2} color="#453B1F" />
        <g transform={`translate(0 ${lift})`}>
          <g transform="scale(-1 1)"><ChestBandTop /></g>
          <g transform={`rotate(${headTilt} 0 205)`}>
            <Cel {...HAIR} d="M -57,112 C -66,66 -40,44 0,44 C 40,44 66,66 57,112 C 56,150 46,184 28,198 C 10,208 -10,208 -28,198 C -46,184 -56,150 -57,112 Z" />
            {LOCKS.map(([curve, width], i) => <Lock key={i} curve={curve} width={width} />)}
            {/* strands drawn up into the topknot */}
            {[-44, -22, 0, 22, 44].map((x) => (
              <Ink key={x} d={`M ${x},${128 - Math.abs(x) * 0.4} Q ${x * 1.1},78 ${x * 0.35},50`} w={2.6} color={HAIR_LIGHT} />
            ))}
            <Topknot />
          </g>
        </g>
      </g>
    </g>
  );
};
