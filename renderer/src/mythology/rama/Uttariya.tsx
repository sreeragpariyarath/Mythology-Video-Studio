import React, { useId } from 'react';
import { Cel, Ink, lerp } from '../shapes';

/**
 * Rama's upper cloth: a gold-bordered sash from the left shoulder (screen right) to the waist,
 * with a loose end hanging from the same shoulder. Coordinates are the figure's.
 */
const GOLD = { fill: '#F7B224', shade: '#D58A14' };
const MIDDLE = '#C8660F';
const LINE_COLOR = '#8A450A';
const PATTERN = '#FFE08A';

/** Both edges of the sash, shoulder to waist, as cubic curves: [x, y] x 4. */
const INNER = [[48, 237], [32, 296], [-14, 372], [-70, 421]];
const OUTER = [[101, 251], [78, 296], [30, 376], [-50, 449]];

/** A line running along the sash; 0 is the inner edge and 1 the outer. */
const lane = (f: number) => INNER.map((a, i) => `${lerp(a[0], OUTER[i][0], f).toFixed(1)},${lerp(a[1], OUTER[i][1], f).toFixed(1)}`);
const run = (f: number) => {
  const [a, b, c, d] = lane(f);
  return `M ${a} C ${b} ${c} ${d}`;
};
const back = (f: number) => {
  const [a, b, c, d] = lane(f);
  return `L ${d} C ${c} ${b} ${a}`;
};

const Dots: React.FC<{ d: string }> = ({ d }) => (
  <path d={d} fill="none" stroke={PATTERN} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="1 9" />
);

const Band: React.FC = () => (
  <g>
    <Cel {...GOLD} line={2.6} d={`${run(0)} ${back(1)} Z`} />
    <path d={`${run(0.34)} ${back(0.66)} Z`} fill={MIDDLE} />
    {[0.34, 0.66].map((f) => <Ink key={f} d={run(f)} w={2} color={LINE_COLOR} />)}
    {[0.17, 0.83].map((f) => <Dots key={f} d={run(f)} />)}
  </g>
);

/** The loose end behind the arm; draw it after the belt. `sway` moves its lower end. */
export const UttariyaTail: React.FC<{ sway?: number }> = ({ sway = 0 }) => (
  <g>
    <Cel
      fill="#DE8414" shade="#B4640C" line={2.6}
      d={`M 70,296 C 80,350 82,410 74,452 C 76,492 ${82 + sway},525 ${80 + sway},556 L ${117 + sway},545 C ${110 + sway},510 112,470 109,436 C 105,380 111,320 104,262 Z`}
    />
    <Ink d={`M 99,300 C 100,360 96,400 100,445 C 102,485 ${101 + sway},510 ${106 + sway},546`} w={11} color={GOLD.fill} />
    <Dots d={`M 99,300 C 100,360 96,400 100,445 C 102,485 ${101 + sway},510 ${106 + sway},546`} />
    <Ink d={`M ${82 + sway},540 L ${113 + sway},531`} w={5} color={GOLD.fill} />
    <Ink d={`M 84,330 C 90,390 84,430 87,480`} w={2.2} color={LINE_COLOR} />
  </g>
);

export const Uttariya: React.FC = () => <Band />;

/** The part lying over the shoulder, drawn again above the arm. */
export const UttariyaShoulder: React.FC = () => {
  const id = `sash${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <g>
      <clipPath id={id}><path d="M 20,200 L 140,200 L 140,350 L 20,350 Z" /></clipPath>
      <g clipPath={`url(#${id})`}><Band /></g>
    </g>
  );
};
