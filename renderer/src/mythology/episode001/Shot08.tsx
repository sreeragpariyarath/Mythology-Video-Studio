import React from 'react';
import { AbsoluteFill } from 'remotion';
import { EXPRESSIONS } from '../face';
import { Lakshmana } from '../lakshmana/Lakshmana';
import { POSES } from '../lakshmana/poses';
import { H, W } from '../scenery/core';
import { DoorOffering } from '../scenery/Offering';
import { FinishedHut } from '../scenery/Settings';

/**
 * Shot 8: Lakshmana brings lotuses and fruit to the door, then stands with folded hands
 * beside the offering. `placed` switches between the two; `push` 0..1 moves in on the door.
 */
export const OfferingShot: React.FC<{ placed?: boolean; push?: number; blink?: number; breath?: number }> = ({
  placed = true, push = 1, blink = 0, breath = 0,
}) => {
  // zoomed from the bottom edge, so that the offering stays above the captions
  const scale = 1.55 + push * 0.2;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: '540px 1920px' }}>
      <FinishedHut mood="evening" moon={null} petals={false}>
        {placed && <DoorOffering x={540} y={1505} size={0.95} mood="evening" lit={0.85} />}
        <g transform="translate(775 1640) scale(0.5) translate(0 -1000)">
          <Lakshmana
            pose={placed ? POSES.foldedHands : POSES.offer}
            expression={EXPRESSIONS.devoted}
            blink={blink}
            breath={breath}
          />
        </g>
      </FinishedHut>
    </AbsoluteFill>
  );
};

/** Check sheet: both moments of shot 8, then the new pose and the offering up close. */
export const SHOT08_SHEET = { width: W * 4, height: H };

const Panel: React.FC<{ i: number; children: React.ReactNode }> = ({ i, children }) => (
  <div style={{ position: 'absolute', left: i * W, top: 0, width: W, height: H, overflow: 'hidden', background: '#E8DCC0' }}>
    {children}
  </div>
);

export const Shot08Sheet: React.FC = () => (
  <AbsoluteFill>
    <Panel i={0}><OfferingShot placed={false} push={0} /></Panel>
    <Panel i={1}><OfferingShot /></Panel>
    <Panel i={2}>
      <svg width={W} height={H}>
        <g transform="translate(540 1000) scale(3.1) translate(0 -330)"><Lakshmana pose={POSES.offer} expression={EXPRESSIONS.softSmile} /></g>
      </svg>
    </Panel>
    <Panel i={3}>
      <svg width={W} height={H}>
        <DoorOffering x={540} y={1060} size={2.9} />
      </svg>
    </Panel>
    {[1, 2, 3].map((i) => <div key={i} style={{ position: 'absolute', left: i * W - 3, top: 0, width: 6, height: H, background: '#FFF' }} />)}
  </AbsoluteFill>
);
