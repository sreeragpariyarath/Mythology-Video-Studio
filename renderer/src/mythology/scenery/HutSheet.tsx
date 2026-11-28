import React from 'react';
import { AbsoluteFill } from 'remotion';
import { EXPRESSIONS } from '../face';
import { Lakshmana } from '../lakshmana/Lakshmana';
import { Rama } from '../rama/Rama';
import { Sita } from '../sita/Sita';
import { H, W } from './core';
import { BuildingSite, FinishedHut } from './Settings';

/** Check sheet: three growth stages, then the finished hut by day and in the evening. */
export const HUT_SHEET = { width: W * 3, height: H * 2 };

/** An approved character with the feet at (x, y), to check scale and style. */
const At: React.FC<{ x: number; y: number; size?: number; children: React.ReactNode }> = ({ x, y, size = 0.5, children }) => (
  <g transform={`translate(${x} ${y}) scale(${size}) translate(0 -1000)`}>{children}</g>
);

export const HutSheet: React.FC = () => {
  const panels = [
    <BuildingSite stage={1} />,
    <BuildingSite stage={2}>
      <At x={560} y={1760}><Lakshmana expression={EXPRESSIONS.softSmile} /></At>
    </BuildingSite>,
    <BuildingSite stage={3} />,
    <FinishedHut />,
    <FinishedHut mood="evening" />,
    <FinishedHut mood="evening">
      <At x={235} y={1790}><Rama /></At>
      <At x={850} y={1790}><Sita /></At>
    </FinishedHut>,
  ];
  return (
    <AbsoluteFill style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
      {panels.map((panel, i) => (
        <div key={i} style={{ position: 'relative', width: W, height: H, overflow: 'hidden' }}>{panel}</div>
      ))}
    </AbsoluteFill>
  );
};
