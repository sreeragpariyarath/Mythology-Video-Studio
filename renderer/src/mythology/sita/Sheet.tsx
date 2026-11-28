import React from 'react';
import { AbsoluteFill } from 'remotion';
import { EXPRESSIONS } from '../face';
import { Lakshmana } from '../lakshmana/Lakshmana';
import { walkPose } from '../lakshmana/poses';
import { RAMA_EXPRESSIONS } from '../rama/poses';
import { LAKSHMANA_SCALE, Rama } from '../rama/Rama';
import { SITA_EXPRESSIONS, SITA_POSES } from './poses';
import { Sita, SITA_SCALE, type SitaProps } from './Sita';

/** One combined check sheet. Render at half size: --scale=0.5. */
export const SITA_SHEET = { width: 2160, height: 2700 };

const Label: React.FC<{ x: number; y: number; text: string }> = ({ x, y, text }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize={34} fill="#3A2418">{text}</text>
);

const Cell: React.FC<{ x: number; y: number; w?: number; h?: number; label: string; children: React.ReactNode }> = ({
  x, y, w = 540, h = 900, label, children,
}) => (
  <g>
    <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`} overflow="hidden">{children}</svg>
    <Label x={x + w / 2} y={y + h + 38} text={label} />
  </g>
);

/** Places a figure drawn at `size` beside Rama: `focusY` (character units) lands on `screenY`. */
const At: React.FC<{
  x: number; screenY?: number; focusY?: number; zoom?: number; size?: number; children: React.ReactNode;
}> = ({ x, screenY = 890, focusY = 1000, zoom = 0.84, size = SITA_SCALE, children }) => (
  <g transform={`translate(${x} ${screenY}) scale(${zoom}) translate(0 ${-focusY})`}>
    <g transform={`translate(0 1000) scale(${size}) translate(0 -1000)`}>{children}</g>
  </g>
);

const Full: React.FC<SitaProps> = (sita) => <At x={270}><Sita {...sita} /></At>;

const Face: React.FC<SitaProps> = (sita) => (
  <At x={270} screenY={270} focusY={125} zoom={2.45} size={1}><Sita {...sita} /></At>
);

export const SitaSheet: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#E8DCC0' }}>
    <svg width="100%" height="100%" viewBox={`0 0 ${SITA_SHEET.width} ${SITA_SHEET.height}`}>
      <Cell x={0} y={0} label="stand"><Full /></Cell>
      <Cell x={540} y={0} label="walk (one step)"><Full pose={walkPose(0.25, SITA_POSES.stand)} /></Cell>
      <Cell x={1080} y={0} label="walk (other step)"><Full pose={walkPose(0.75, SITA_POSES.stand)} /></Cell>
      <Cell x={1620} y={0} label="look right"><Full pose={SITA_POSES.look} turn={1} /></Cell>

      <Cell x={0} y={960} label="look left, glad">
        <Full pose={{ ...SITA_POSES.look, headTilt: -3.5 }} turn={-1} expression={SITA_EXPRESSIONS.glad} />
      </Cell>
      <Cell x={540} y={960} w={1080} label="together: Rama 100, Sita 91, Lakshmana 97">
        <At x={260} size={1}><Rama turn={0.45} expression={RAMA_EXPRESSIONS.warmSmile} /></At>
        <At x={540}><Sita expression={SITA_EXPRESSIONS.glad} /></At>
        <At x={820} size={LAKSHMANA_SCALE}><Lakshmana expression={EXPRESSIONS.softSmile} /></At>
      </Cell>
      <Cell x={1620} y={960} label="stand, glad"><Full expression={SITA_EXPRESSIONS.glad} /></Cell>

      {([
        ['calm', {}],
        ['glad', { expression: SITA_EXPRESSIONS.glad }],
        ['blink (eyes closed)', { blink: 1 }],
        ['look (close)', { pose: SITA_POSES.look, turn: 0.9 }],
      ] as Array<[string, SitaProps]>).map(([label, props], i) => (
        <Cell key={label} x={i * 540} y={1920} h={700} label={label}><Face {...props} /></Cell>
      ))}
    </svg>
  </AbsoluteFill>
);
