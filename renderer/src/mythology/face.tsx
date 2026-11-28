import React, { useId } from 'react';
import { Ink, lerp, OUTLINE } from './shapes';

/** Eyes, brows and mouth. Construction is shared by all three; each character passes its own sizes. */
export type Expression = {
  eyeOpen: number;
  lowerLid: number;
  browInner: number;
  browOuter: number;
  smile: number;
  mouthWidth: number;
  mouthOpen: number;
  wet: number;
};

export const EXPRESSIONS = {
  devoted: { eyeOpen: 0.9, lowerLid: 0.15, browInner: 2.5, browOuter: 0, smile: 0.35, mouthWidth: 1, mouthOpen: 0, wet: 0 },
  softSmile: { eyeOpen: 0.8, lowerLid: 0.75, browInner: 1, browOuter: 3, smile: 1, mouthWidth: 1.18, mouthOpen: 0, wet: 0 },
  moved: { eyeOpen: 0.68, lowerLid: 0.45, browInner: 10, browOuter: -3, smile: 0, mouthWidth: 0.9, mouthOpen: 0.22, wet: 1 },
} satisfies Record<string, Expression>;

export type ExpressionName = keyof typeof EXPRESSIONS;

export const mixExpression = (a: Expression, b: Expression, t: number): Expression => {
  const out = { ...a };
  (Object.keys(a) as Array<keyof Expression>).forEach((k) => { out[k] = lerp(a[k], b[k], t); });
  return out;
};

/** Lotus-petal eye. `side` is -1 for the screen-left eye, 1 for the screen-right eye. */
export const LotusEye: React.FC<{
  cx: number; cy: number; side: -1 | 1; width: number; height: number; expression: Expression; blink: number;
}> = ({ cx, cy, side, width, height, expression, blink }) => {
  const id = `eye${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const open = expression.eyeOpen * (1 - blink);
  const x = (u: number) => cx + side * u * width;
  const inner = `${x(-1)},${cy + 2}`;
  const outer = `${x(1.12)},${cy - 3}`;
  const closedY = cy + height * 0.45;
  const top = lerp(closedY, cy - height * 1.25, open);
  const bottom = lerp(closedY, cy + height * 0.82 - expression.lowerLid * height * 0.4, Math.min(1, open * 2.5));
  const upper = `C ${x(-0.55)},${top} ${x(0.35)},${top - 1} ${outer}`;
  const shape = `M ${inner} ${upper} C ${x(0.5)},${bottom} ${x(-0.45)},${bottom + 1} ${inner} Z`;
  const iris = height * 0.78;
  return (
    <g>
      {open > 0.05 && (
        <>
          <clipPath id={id}><path d={shape} /></clipPath>
          <path d={shape} fill="#FFF8EC" />
          <g clipPath={`url(#${id})`}>
            <circle cx={cx} cy={cy - 0.5} r={iris} fill="#4A2A17" />
            <circle cx={cx} cy={cy - 0.5} r={iris * 0.52} fill="#150B06" />
            <circle cx={cx - iris * 0.35} cy={cy - iris * 0.42} r={iris * 0.27} fill="#FFFFFF" />
            {expression.wet > 0 && (
              <g opacity={expression.wet}>
                <circle cx={cx + iris * 0.42} cy={cy + iris * 0.2} r={iris * 0.17} fill="#FFFFFF" />
                <path d={`M ${x(-0.8)},${bottom - 3} Q ${cx},${bottom - 0.5} ${x(0.8)},${bottom - 4}`} fill="none" stroke="#E9F4FF" strokeWidth={2.6} opacity={0.9} />
              </g>
            )}
          </g>
          <Ink d={`M ${x(0.95)},${cy - 1} C ${x(0.5)},${bottom} ${x(-0.4)},${bottom + 1} ${x(-0.9)},${cy + 2.5}`} w={1.4} opacity={0.75} />
        </>
      )}
      {/* upper lid line, which becomes the closed-eye line */}
      <path d={`M ${inner} ${upper} L ${x(1.3)},${cy - 6} C ${x(0.5)},${top - 3.6} ${x(-0.5)},${top - 3.4} ${inner} Z`} fill={OUTLINE} stroke={OUTLINE} strokeWidth={1.4} strokeLinejoin="round" />
      <Ink d={`M ${x(-0.7)},${top - 3} Q ${x(0.1)},${top - 9} ${x(0.9)},${cy - 10 + (1 - open) * 4}`} w={1.2} opacity={0.5} />
    </g>
  );
};

export const Brow: React.FC<{ cx: number; cy: number; side: -1 | 1; arch: number; expression: Expression }> = ({
  cx, cy, side, arch, expression,
}) => {
  const x = (u: number) => cx + side * u;
  const yi = cy - expression.browInner;
  const yo = cy - 4 - expression.browOuter;
  const mid = (yi + yo) / 2 - arch;
  return (
    <path
      d={`M ${x(-18)},${yi} Q ${x(2)},${mid - 3.5} ${x(23)},${yo} Q ${x(2)},${mid + 1} ${x(-17)},${yi + 5} Z`}
      fill="#2B1D16" stroke="#2B1D16" strokeWidth={1.2} strokeLinejoin="round"
    />
  );
};

export const Mouth: React.FC<{ cx: number; cy: number; expression: Expression; lips?: [string, string] }> = ({
  cx, cy, expression, lips = ['#A25139', '#B4654A'],
}) => {
  const { smile, mouthOpen, mouthWidth } = expression;
  const w = 15 * mouthWidth;
  const cornerY = cy - smile * 5;
  const open = mouthOpen * 9;
  const centre = cy + smile * 1.5;
  const l = `${cx - w},${cornerY}`;
  const r = `${cx + w},${cornerY}`;
  const seam = `C ${cx - w * 0.5},${centre + 1} ${cx - 4},${centre - 0.5} ${cx},${centre + 0.5} C ${cx + 4},${centre - 0.5} ${cx + w * 0.5},${centre + 1} ${r}`;
  const inside = `M ${l} ${seam} C ${cx + w * 0.45},${centre + open * 1.5} ${cx - w * 0.45},${centre + open * 1.5} ${l} Z`;
  return (
    <g>
      {/* lower lip */}
      <path d={`M ${cx - w * 0.72},${centre + open * 0.7} Q ${cx},${centre + 12 + open * 1.2} ${cx + w * 0.72},${centre + open * 0.7} Q ${cx},${centre + 3 + open * 1.4} ${cx - w * 0.72},${centre + open * 0.7} Z`} fill={lips[1]} />
      {/* upper lip */}
      <path d={`M ${l} C ${cx - w * 0.55},${centre - 4} ${cx - 5},${centre - 8} ${cx},${centre - 4.5} C ${cx + 5},${centre - 8} ${cx + w * 0.55},${centre - 4} ${r} C ${cx + w * 0.5},${centre + 1} ${cx - w * 0.5},${centre + 1} ${l} Z`} fill={lips[0]} />
      {open > 0.8 && (
        <>
          <path d={inside} fill="#5A2418" />
          <path d={`M ${cx - w * 0.55},${centre + 0.8} Q ${cx},${centre + Math.min(open * 0.9, 4.5)} ${cx + w * 0.55},${centre + 0.8} Z`} fill="#FBF1E0" />
        </>
      )}
      <Ink d={`M ${l} ${seam}`} w={2.2} />
      <Ink d={`M ${cx - w - 2},${cornerY - 2} Q ${cx - w},${cornerY} ${cx - w + 1},${cornerY + 1.5}`} w={1.6} />
      <Ink d={`M ${cx + w + 2},${cornerY - 2} Q ${cx + w},${cornerY} ${cx + w - 1},${cornerY + 1.5}`} w={1.6} />
      <Ink d={`M ${cx - w * 0.35},${centre + 13 + open * 1.1} Q ${cx},${centre + 15 + open * 1.1} ${cx + w * 0.35},${centre + 13 + open * 1.1}`} w={1.4} opacity={0.45} />
    </g>
  );
};
