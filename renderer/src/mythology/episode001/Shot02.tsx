import React from 'react';
import { Lakshmana } from '../lakshmana/Lakshmana';
import { POSES, walkPose } from '../lakshmana/poses';
import { LAKSHMANA_SCALE, Rama } from '../rama/Rama';
import { RAMA_EXPRESSIONS, RAMA_POSES } from '../rama/poses';
import { lerp } from '../shapes';
import { Forest } from '../scenery/Forest';
import { SITA_POSES } from '../sita/poses';
import { Sita, SITA_SCALE } from '../sita/Sita';

/** A figure with its feet at (x, y) on screen. */
const At: React.FC<{ x: number; y: number; size: number; children: React.ReactNode }> = ({ x, y, size, children }) => (
  <g>
    <ellipse cx={x} cy={y + 40 * size} rx={150 * size} ry={22 * size} fill="#000" opacity={0.18} />
    <g transform={`translate(${x} ${y}) scale(${size}) translate(0 -1000)`}>{children}</g>
  </g>
);

/**
 * Shot 2: the three walk in along the forest path, Rama leading. `walk` runs 0..1 over the shot.
 * Their feet stay above the captions.
 */
export const ArrivalShot: React.FC<{ walk: number }> = ({ walk }) => {
  const steps = walk * 5;
  const size = lerp(0.5, 0.68, walk);
  const near = lerp(1260, 1380, walk);
  const back = near - lerp(40, 55, walk);
  const apart = lerp(190, 270, walk);
  return (
    <Forest push={walk}>
      <At x={540 - apart} y={back} size={size * 0.93 * SITA_SCALE}>
        <Sita pose={walkPose(steps + 0.3, SITA_POSES.stand)} />
      </At>
      <At x={540 + apart} y={back - 8} size={size * 0.9 * LAKSHMANA_SCALE}>
        <Lakshmana pose={walkPose(steps + 0.65, POSES.holdBow)} armed />
      </At>
      <At x={540} y={near} size={size}>
        <Rama pose={walkPose(steps, RAMA_POSES.holdBow)} expression={RAMA_EXPRESSIONS.warmSmile} armed />
      </At>
    </Forest>
  );
};
