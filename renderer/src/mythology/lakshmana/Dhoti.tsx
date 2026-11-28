import React, { useId } from 'react';
import { Cel, Ink, lerp, type Pt, pt } from '../shapes';

/**
 * Ankle-length dhoti and belt, shared by Rama and Lakshmana (docs/characters/README.md).
 * Coordinates are the figures': waist near y = 450, hem just above the ankles (y = 946).
 * Steps are 0..1, as for Leg: the cloth over a stepping leg lifts and bends with it.
 */
export type ClothTones = { fill: string; shade: string; light: string; dark: string };

export const SAFFRON: ClothTones = { fill: '#F6A91B', shade: '#DB840F', light: '#FFCB45', dark: '#9C560C' };
export const OLIVE: ClothTones = { fill: '#747535', shade: '#575A27', light: '#96964A', dark: '#383C17' };

/** One side's drape folds, from the waist down: [start x, y, control x, y, end x, y]; x is the distance from the centre. */
const FOLDS = [
  [22, 482, 40, 534, 86, 528],
  [25, 522, 42, 598, 93, 590],
  [23, 576, 34, 692, 95, 686],
  [18, 640, 24, 772, 92, 772],
  [12, 652, 14, 838, 83, 850],
  [8, 700, 18, 850, 62, 910],
];

export const LowerCloth: React.FC<{ leftStep: number; rightStep: number; tones?: ClothTones }> = ({
  leftStep, rightStep, tones = OLIVE,
}) => {
  const id = `dhoti${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const mid = (leftStep + rightStep) / 2;
  const sway = (rightStep - leftStep) * 6;

  /** Moves a point of one side with that leg: the lower cloth lifts, and the knee pushes it out. */
  const move = (side: -1 | 1, x: number, y: number): Pt => {
    const step = side === -1 ? leftStep : rightStep;
    const near = Math.min(1, x / 40);
    const low = Math.min(1, Math.max(0, (y - 560) / 360));
    const knee = Math.exp(-(((y - 715) / 85) ** 2));
    // the centre line is shared by both legs, so it moves with their average
    const lift = lerp(mid, step, near) * 40 * low;
    return pt(side * (x + step * near * (knee * 9 + low * 4)), y - lift);
  };
  const p = (side: -1 | 1, x: number, y: number) => {
    const q = move(side, x, y);
    return `${q.x.toFixed(1)},${q.y.toFixed(1)}`;
  };

  /** Outline of one side, waist to hem: a soft pouch between each pair of folds. */
  const edge: Array<[number, number]> = [[66, 458], ...FOLDS.map((f): [number, number] => [f[4], f[5]])];
  const bulge = (i: number): [number, number] => {
    const [ax, ay] = edge[i];
    const [bx, by] = edge[i + 1];
    return [Math.max(ax, bx) + (i === edge.length - 2 ? 5 : 9), lerp(ay, by, 0.74)];
  };
  const down = edge.slice(1).map(([x, y], i) => `Q ${p(-1, ...bulge(i))} ${p(-1, x, y)}`);
  const up = edge.slice(0, -1).map(([x, y], i) => `Q ${p(1, ...bulge(i))} ${p(1, x, y)}`).reverse();
  const shape = [
    `M ${p(-1, 66, 458)}`,
    ...down,
    `Q ${p(-1, 56, 946)} ${p(-1, 34, 936)}`,
    `Q ${p(-1, 17, 948)} ${p(-1, 0, 926)}`,
    `Q ${p(1, 17, 948)} ${p(1, 34, 936)}`,
    `Q ${p(1, 56, 946)} ${p(1, 62, 910)}`,
    ...up,
    'Z',
  ].join(' ');

  return (
    <g>
      <Cel fill={tones.fill} shade={tones.shade} light={[-9, -4]} d={shape} />
      <clipPath id={id}><path d={shape} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {([-1, 1] as const).map((s) => {
          const step = s === -1 ? leftStep : rightStep;
          return (
            <g key={s}>
              {FOLDS.map(([x0, y0, cx, cy, x1, y1]) => {
                const crease = (dx: number, dy: number) => (
                  `M ${p(s, x0 + dx, y0 + dy)} Q ${p(s, cx + dx, cy + dy)} ${p(s, x1 + dx, y1 + dy)}`
                );
                return (
                  <g key={y0}>
                    <Ink d={crease(2, 7)} w={10} color={tones.shade} />
                    <Ink d={crease(4, -11)} w={4} color={tones.light} />
                    <Ink d={crease(0, 0)} w={2.6} color={tones.dark} />
                  </g>
                );
              })}
              {/* cloth stretched over the raised knee: one soft fold under it */}
              {step > 0.02 && (
                <g opacity={Math.min(1, step * 1.4)}>
                  <Ink d={`M ${p(s, 14, 722)} Q ${p(s, 50, 762)} ${p(s, 94, 724)}`} w={8} color={tones.shade} />
                  <Ink d={`M ${p(s, 14, 716)} Q ${p(s, 50, 754)} ${p(s, 94, 718)}`} w={2.6} color={tones.dark} />
                </g>
              )}
            </g>
          );
        })}
        {/* pleats falling from the centre panel to the hem */}
        <Ink d={`M ${p(-1, 9, 640)} Q ${p(-1, 14, 790)} ${p(-1, 32, 934)}`} w={2.6} color={tones.dark} />
        <Ink d={`M ${p(1, 9, 640)} Q ${p(1, 5, 790)} ${p(1, 15, 938)}`} w={2.6} color={tones.dark} />
        <Ink d={`M ${p(-1, 0, 660)} Q ${p(-1, 4, 800)} ${p(-1, 6, 924)}`} w={2} color={tones.dark} />
        <Ink d={`M ${p(-1, 17, 700)} Q ${p(-1, 24, 800)} ${p(-1, 40, 905)}`} w={5} color={tones.light} />
        <Ink d={`M ${p(1, 18, 700)} Q ${p(1, 18, 800)} ${p(1, 27, 912)}`} w={5} color={tones.light} />
      </g>
      {/* hanging centre pleat panel */}
      <Cel
        fill={tones.fill} shade={tones.shade} line={2.6}
        d={`M -20,460 L 20,460 C 21,520 ${23 + sway * 0.5},585 ${27 + sway},636 Q ${sway},646 ${-26 + sway},640 C ${-23 + sway * 0.5},585 -21,520 -20,460 Z`}
      />
      <Ink d={`M -7,480 C -8,530 ${-9 + sway * 0.5},585 ${-9 + sway},634`} w={2.2} color={tones.dark} />
      <Ink d={`M 8,480 C 9,530 ${10 + sway * 0.5},585 ${11 + sway},633`} w={5} color={tones.light} />
    </g>
  );
};

export type BeltTones = { fill: string; shade: string; line: string; clasp: [string, string] };

export const SAFFRON_BELT: BeltTones = { fill: '#8E5C26', shade: '#67401A', line: '#4A2C10', clasp: ['#F2BC3C', '#BE841D'] };
export const OLIVE_BELT: BeltTones = { fill: '#6C6A2E', shade: '#4F4D1F', line: '#353312', clasp: ['#C2AC4C', '#8F7B2C'] };

/** Waist belt with a round clasp. From behind there is no clasp, only the tuck of the cloth. */
export const Belt: React.FC<{ tones?: BeltTones; back?: boolean }> = ({ tones = OLIVE_BELT, back = false }) => (
  <g>
    <Cel fill={tones.fill} shade={tones.shade} d="M -64,434 C -22,446 22,446 64,434 L 70,466 C 24,481 -24,481 -70,466 Z" />
    <Ink d="M -63,444 C -22,457 22,457 63,444" w={2} color={tones.line} />
    <Ink d="M -66,458 C -23,472 23,472 66,458" w={2} color={tones.line} />
    {back ? (
      <Cel fill={tones.fill} shade={tones.shade} line={2.4} d="M -15,448 Q 0,452 15,448 L 10,478 Q 0,470 -10,478 Z" />
    ) : (
      <>
        <circle cx={-28} cy={458} r={11.5} fill={tones.shade} stroke={tones.line} strokeWidth={2.6} />
        <circle cx={-30} cy={455} r={6} fill={tones.fill} />
        <circle cx={2} cy={459} r={16} fill={tones.clasp[1]} stroke={tones.line} strokeWidth={2.8} />
        <circle cx={0} cy={457} r={11.5} fill={tones.clasp[0]} />
        <circle cx={-4} cy={453} r={3.4} fill="#FFF0B8" />
      </>
    )}
  </g>
);
