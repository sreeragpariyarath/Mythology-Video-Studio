import React from 'react';
import type { Expression } from '../face';
import { RelaxedHand, type Skin } from '../hands';
import { LakshmanaBack } from '../lakshmana/LakshmanaBack';
import { Cel, capsule, Ink, pt } from '../shapes';
import { LAKSHMANA_SCALE, Rama } from './Rama';
import { RAMA_EXPRESSIONS, RAMA_POSES } from './poses';

const RAMA_SKIN: Skin = { fill: '#5F7F99', shade: '#47637C' };
const LAKSHMANA_SKIN: Skin = { fill: '#D49A57', shade: '#B47B3F' };
/** Distance between the two centre lines. */
const APART = 138;

/**
 * Shot 10. Rama faces the viewer; Lakshmana is seen from behind, held in both arms.
 * Origin as for one figure: Rama at x = 0, ground y = 1000, Lakshmana to screen right.
 */
export const Embrace: React.FC<{ rama?: Expression; blink?: number; breath?: number }> = ({
  rama = RAMA_EXPRESSIONS.deeplyMoved, blink = 0, breath = 0,
}) => {
  const shared = { pose: RAMA_POSES.embrace, expression: rama, blink, breath };
  const lift = -breath * 2.5;
  return (
    <g>
      <Rama {...shared} part="body" />
      {/* Lakshmana's hand comes round to rest on Rama's side */}
      <g transform={`translate(-34 ${432 + lift}) rotate(84) scale(1.15)`}>
        <RelaxedHand skin={LAKSHMANA_SKIN} />
      </g>
      <g transform={`translate(${APART} 1000) scale(${LAKSHMANA_SCALE}) translate(0 -1000)`}>
        <LakshmanaBack headTilt={-13} bob={10} breath={breath} />
      </g>
      <Rama {...shared} part="arms" />
      {/* Rama's far arm comes round Lakshmana's side onto the upper back */}
      <g transform={`translate(0 ${lift})`}>
        {/* cut at the outline of Lakshmana's arm, where Rama's arm goes behind it */}
        <clipPath id="embrace-far-arm"><path d={`M 0,0 L ${APART + 103},0 L ${APART + 122},420 L 0,420 Z`} /></clipPath>
        <g clipPath="url(#embrace-far-arm)">
          <Cel {...RAMA_SKIN} d={capsule(pt(APART + 140, 352), 21, pt(APART + 42, 322), 13.5)} />
        </g>
        <Ink d={`M ${APART + 109},320 L ${APART + 112},370`} />
        <g transform={`translate(${APART + 42} 322) rotate(109) scale(1.15)`}>
          <RelaxedHand skin={RAMA_SKIN} />
        </g>
      </g>
    </g>
  );
};
