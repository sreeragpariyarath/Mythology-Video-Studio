import React from 'react';
import { capsule, Cel, Ink, pt } from './shapes';

/** Hands shared by all characters; only the skin tones change. */
export type Skin = { fill: string; shade: string };

/**
 * Resting hand. Local space: wrist at 0,0, fingers pointing +y, thumb towards -x (the body).
 * The outline is open at the wrist, so the hand joins the forearm without a seam.
 */
const RESTING =
  'M -12.5,-3 C -13,8 -19,16 -19,27 C -19,35 -17,41 -15.5,46 C -13.5,51 -8,50 -8,44 L -7.5,38 ' +
  'C -7,46 -6.5,53 -4.5,58 C -2,64 5,63 5.5,57 C 8.5,61.5 13.5,59 12.5,52.5 C 17,54 19.5,49 17.5,43 ' +
  'C 15.5,32 17,16 12.5,-3';

export const RelaxedHand: React.FC<{ skin: Skin }> = ({ skin }) => (
  <g>
    <path d={`${RESTING} Z`} fill={skin.fill} />
    <path d="M 12,4 C 15,18 13,32 17.5,43 C 19,49 16,52 13,51 C 9,38 8,20 8,6 Z" fill={skin.shade} />
    <Ink d={RESTING} w={2.8} />
    <Ink d="M -7.5,38 C -9,29 -8,21 -3,15" w={2} />
    <Ink d="M 5.5,57 C 5,49 3.5,41 1,33" w={2} />
    <Ink d="M 12.5,52.5 C 12,46 11,39 9,33" w={2} />
  </g>
);

/**
 * Open palm towards the viewer, fingers spread. Local space as the resting hand,
 * but the thumb is on +x (away from the body).
 */
export const OpenHand: React.FC<{ skin: Skin }> = ({ skin }) => (
  <g>
    <Cel
      {...skin}
      light={[-3, -2]}
      line={2.6}
      d={[
        'M -12.5,-2 C -14,10 -19,18 -18,33 C -8,41 8,41 17,33 C 18,22 15,10 12.5,-2 Z',
        capsule(pt(-13, 31), 5.4, pt(-23, 55), 3.9),
        capsule(pt(-5, 35), 5.8, pt(-9, 68), 4.1),
        capsule(pt(4, 35), 5.8, pt(7, 70), 4.1),
        capsule(pt(12, 31), 5.6, pt(21, 61), 4),
        capsule(pt(9, 9), 9, pt(23, 24), 6.2),
        capsule(pt(23, 24), 6.2, pt(31, 41), 4.3),
      ]}
    />
    {/* covers the outline across the wrist */}
    <path d="M -11.4,-6 L 11.4,-6 L 12.4,5 L -12.4,5 Z" fill={skin.fill} />
    <path d="M -11,10 C -16,22 -15,31 -4,34 C 8,36 15,28 13,19 C 6,21 -4,18 -11,10 Z" fill="#FFF3E0" opacity={0.16} />
    <Ink d="M -13,24 C -5,28 4,27 11,21" w={1.7} opacity={0.65} />
    <Ink d="M -14,31 C -5,35 5,34 13,29" w={1.5} opacity={0.5} />
    <Ink d="M 10,25 C 3,19 1,10 2,3" w={1.7} opacity={0.6} />
  </g>
);

/** Pointing hand seen from the side: index finger straight, thumb (+x) along the top. */
export const PointHand: React.FC<{ skin: Skin }> = ({ skin }) => (
  <g>
    <Cel
      {...skin}
      light={[-3, -2]}
      line={2.6}
      d={['M -12.5,-2 C -15,10 -19,22 -15,34 C -6,42 8,40 13,30 C 16,18 14,8 12.5,-2 Z', capsule(pt(7, 28), 6.6, pt(9, 70), 4.1)]}
    />
    <path d="M -11.4,-6 L 11.4,-6 L 12.4,5 L -12.4,5 Z" fill={skin.fill} />
    {[[-12, 28, -8, 43], [-5, 31, -2, 47], [1, 33, 2, 46]].map(([x1, y1, x2, y2]) => (
      <Cel key={x1} {...skin} light={[-2, -2]} line={2} d={capsule(pt(x1, y1), 5.6, pt(x2, y2), 4.8)} />
    ))}
    <Cel {...skin} light={[-2, -2]} line={2.2} d={[capsule(pt(9, 10), 7, pt(14, 27), 5.4), capsule(pt(14, 27), 5.4, pt(10, 40), 4)]} />
  </g>
);

/** Part of the gripping hand behind the held object: palm from wrist to grip point. */
export const GripBack: React.FC<{ skin: Skin; wrist: { x: number; y: number }; grip: { x: number; y: number } }> = ({
  skin, wrist, grip,
}) => <Cel {...skin} line={2.6} d={capsule(wrist, 13, pt(grip.x - 5, grip.y), 18)} />;

/** Fingers and thumb wrapped around an upright shaft passing through `grip`. */
export const GripFront: React.FC<{ skin: Skin; grip: { x: number; y: number } }> = ({ skin, grip }) => (
  <g transform={`translate(${grip.x} ${grip.y})`}>
    {[17, 6, -5, -16].map((y, i) => (
      <Cel key={y} {...skin} light={[-2, -3]} line={2.2} d={capsule(pt(-14, y - 2), 6.4, pt(13 - (i === 0 ? 2 : 0), y + 1), 5.6)} />
    ))}
    <Cel {...skin} light={[-2, -3]} line={2.2} d={[capsule(pt(-19, -6), 8.5, pt(-9, -23), 7), capsule(pt(-9, -23), 7, pt(5, -27), 5)]} />
  </g>
);

/** Joined palms (anjali), seen from the front. Local space: base of the palms at 0,0. */
export const JoinedHands: React.FC<{ skin: Skin }> = ({ skin }) => (
  <g>
    {([-1, 1] as const).map((s) => (
      <g key={s} transform={`scale(${s} 1)`}>
        <Cel
          {...skin}
          light={s === -1 ? [5, -2] : [-5, -2]}
          line={2.6}
          d="M 0,-86 C -6,-86 -9,-80 -11,-72 C -15,-60 -19,-50 -22,-36 C -27,-20 -31,-6 -27,8 L -9,14 C -4,12 -1,10 0,8 Z"
        />
        <Ink d="M -3,-76 C -8,-62 -11,-50 -13,-36" w={1.6} />
        <Ink d="M -9,-66 C -14,-54 -17,-43 -19,-31" w={1.6} />
      </g>
    ))}
    <Ink d="M 0,-84 L 0,4" w={1.4} />
    {([-1, 1] as const).map((s) => (
      <g key={s} transform={`scale(${s} 1)`}>
        <Cel {...skin} light={[-3, -2]} line={2.2} d={[capsule(pt(-20, -4), 8, pt(-12, -25), 6.5), capsule(pt(-12, -25), 6.5, pt(-5, -40), 4.6)]} />
      </g>
    ))}
  </g>
);

/** `side` is the screen side of the arm; the palm reaches from the wrist towards the middle. */
type Support = { skin: Skin; side: -1 | 1; wrist: { x: number; y: number } };

/** Palm under a held plate, drawn behind it. */
export const SupportBack: React.FC<Support> = ({ skin, side, wrist }) => (
  <Cel {...skin} line={2.6} d={capsule(wrist, 12.5, pt(wrist.x - side * 18, wrist.y + 3), 14)} />
);

/** Fingers curling up over the front of the plate. */
export const SupportFront: React.FC<Support> = ({ skin, side, wrist }) => (
  <g transform={`translate(${wrist.x} ${wrist.y}) scale(${side} 1)`}>
    <Cel {...skin} light={[-2, -3]} line={2.4} d={capsule(pt(0, 3), 12.5, pt(-14, 6), 11)} />
    {[-30, -19, -8, 3].map((x, i) => (
      <Cel key={x} {...skin} light={[-2, -2]} line={2} d={capsule(pt(x + 5, 9), 6.2, pt(x, -9 - (i === 1 || i === 2 ? 4 : 0)), 4.8)} />
    ))}
  </g>
);
