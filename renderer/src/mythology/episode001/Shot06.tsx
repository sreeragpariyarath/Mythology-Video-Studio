import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Riverbank } from '../scenery/AnimalsSheet';

/**
 * Shot 6: a pan along the Godavari, from the lotuses and swans to the deer.
 * `pan` runs 0..1 over the shot; `drink` 0..1 lowers the nearer deer's head to the water.
 */
export const RiverShot: React.FC<{ pan: number; drink?: number }> = ({ pan, drink = 0 }) => (
  <AbsoluteFill style={{ transform: 'scale(1.3)', transformOrigin: `${(1 - pan) * 100}% 62%` }}>
    <Riverbank mood="day" drink={drink} />
  </AbsoluteFill>
);
