import React from 'react';
import { AbsoluteFill } from 'remotion';
import { EXPRESSIONS } from '../face';
import { Lakshmana } from '../lakshmana/Lakshmana';
import { walkPose } from '../lakshmana/poses';
import { Embrace } from './Embrace';
import { LAKSHMANA_SCALE, Rama, ramaHandAt, type RamaProps } from './Rama';
import { PARTNER_POSES, RAMA_EXPRESSIONS, RAMA_POSES } from './poses';

/** One combined check sheet. Render at half size: --scale=0.5. */
export const SHEET = { width: 2160, height: 2880 };

const Cell: React.FC<{ x: number; y: number; w?: number; label: string; children: React.ReactNode }> = ({
  x, y, w = 540, label, children,
}) => (
  <g>
    <svg x={x} y={y} width={w} height={900} viewBox={`0 0 ${w} 900`} overflow="hidden">{children}</svg>
    <text x={x + w / 2} y={y + 938} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={34} fill="#3A2418">{label}</text>
  </g>
);

/** Places the figure: `focusY` (character units) lands on `screenY`. */
const At: React.FC<{ x: number; screenY?: number; focusY?: number; zoom?: number; children: React.ReactNode }> = ({
  x, screenY = 890, focusY = 1000, zoom = 0.84, children,
}) => <g transform={`translate(${x} ${screenY}) scale(${zoom}) translate(0 ${-focusY})`}>{children}</g>;

const Full: React.FC<RamaProps & { x?: number }> = ({ x = 270, ...rama }) => <At x={x}><Rama {...rama} /></At>;

const Face: React.FC<RamaProps> = (rama) => (
  <At x={270} screenY={215} focusY={102} zoom={1.62}><Rama {...rama} /></At>
);

export const EMBRACE_SHEET = { width: 2160, height: 1200 };

/** Shot 10 on its own: full figures, and the closer framing the shot will use. */
export const EmbraceSheet: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#E8DCC0' }}>
    <svg width="100%" height="100%" viewBox="0 0 2160 1200">
      <svg width={800} height={1200} overflow="hidden"><At x={400 - 69 * 1.1} screenY={1160} zoom={1.1}><Embrace /></At></svg>
      <svg x={880} width={1280} height={1200} overflow="hidden"><At x={640 - 69 * 2.3} screenY={560} focusY={250} zoom={2.3}><Embrace /></At></svg>
    </svg>
  </AbsoluteFill>
);

export const RamaSheet: React.FC = () => {
  // Lakshmana is placed so that the two hands meet.
  const meet = ramaHandAt(1, RAMA_POSES.holdHand);
  const partnerX = meet.x + 218;
  return (
    <AbsoluteFill style={{ backgroundColor: '#E8DCC0' }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${SHEET.width} ${SHEET.height}`}>
        <Cell x={0} y={0} label="stand"><Full /></Cell>
        <Cell x={540} y={0} label="bow, quiver, sword"><Full x={235} pose={RAMA_POSES.holdBow} armed /></Cell>
        <Cell x={1080} y={0} label="walk"><Full x={245} pose={walkPose(0.25, RAMA_POSES.holdBow)} armed /></Cell>
        <Cell x={1620} y={0} label="turn"><Full pose={{ ...RAMA_POSES.stand, headTilt: 2 }} turn={1} expression={RAMA_EXPRESSIONS.warmSmile} /></Cell>

        <Cell x={0} y={960} label="open hands"><Full pose={RAMA_POSES.openHands} /></Cell>
        <Cell x={540} y={960} label="point"><Full x={185} pose={RAMA_POSES.point} turn={0.7} /></Cell>
        <Cell x={1080} y={960} w={1080} label="holds Lakshmana's hand (with Lakshmana, 97)">
          <At x={540 - (partnerX / 2) * 0.84}>
            <g transform={`translate(${partnerX} 1000) scale(${LAKSHMANA_SCALE}) translate(0 -1000)`}>
              <Lakshmana pose={PARTNER_POSES.handHeld} expression={EXPRESSIONS.softSmile} />
            </g>
            <Rama pose={RAMA_POSES.holdHand} turn={0.5} expression={RAMA_EXPRESSIONS.warmSmile} />
          </At>
        </Cell>

        <Cell x={0} y={1920} w={1080} label="embrace"><At x={540 - 69 * 0.84}><Embrace /></At></Cell>
        {([
          ['calm', {}, 1080, 1920],
          ['warm smile', { expression: RAMA_EXPRESSIONS.warmSmile }, 1620, 1920],
          ['deeply moved', { expression: RAMA_EXPRESSIONS.deeplyMoved }, 1080, 2400],
          ['blink (eyes closed)', { blink: 1 }, 1620, 2400],
        ] as Array<[string, RamaProps, number, number]>).map(([label, props, x, y]) => (
          <g key={label}>
            <svg x={x} y={y} width={540} height={430} viewBox="0 0 540 430" overflow="hidden"><Face {...props} /></svg>
            <text x={x + 270} y={y + 462} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={34} fill="#3A2418">{label}</text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
