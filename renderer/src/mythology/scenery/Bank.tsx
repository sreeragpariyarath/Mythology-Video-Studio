import React from 'react';
import { Cel, Ink } from '../shapes';
import { type Mood, PALETTE, W } from './core';

/** A tongue of land reaching into the river from one side, for animals at the water's edge. */
export const Bank: React.FC<{
  /** Screen x of the tip. */
  to: number;
  /** Top of the land at the tip, where feet stand. */
  y: number;
  /** Thickness towards the viewer. */
  depth?: number;
  side?: 'left' | 'right';
  mood?: Mood;
}> = ({ to, y, depth = 120, side = 'left', mood = 'day' }) => {
  const [fill, shade] = PALETTE[mood].ground;
  const right = side === 'right';
  const reach = right ? W - to : to;
  const d = `M -60,${y - 46} C ${reach * 0.35},${y - 62} ${reach * 0.75},${y - 34} ${reach - 24},${y - 14} Q ${reach + 8},${y} ${reach - 18},${y + 20} C ${reach * 0.72},${y + depth * 0.62} ${reach * 0.35},${y + depth * 0.9} -60,${y + depth} Z`;
  return (
    <g transform={right ? `translate(${W} 0) scale(-1 1)` : undefined}>
      <Ink w={8} color={PALETTE[mood].water[1]} d={`M -60,${y + depth + 16} C ${reach * 0.35},${y + depth * 0.9 + 14} ${reach * 0.75},${y + depth * 0.6 + 14} ${reach + 6},${y + 26}`} />
      <Cel fill={fill} shade={shade} light={[-6, -26]} d={d} />
    </g>
  );
};
