import React from 'react';
import type { Skin } from '../hands';
import { capsule, Cel, chain, Ink, type Pt, pt } from '../shapes';

/**
 * Large hands for the close-ups of episode 001, drawn in screen pixels.
 * Same style as ../hands.tsx, with the detail a full-screen hand needs.
 */
export const RAMA_SKIN: Skin = { fill: '#5F7F99', shade: '#47637C' };
export const LAKSHMANA_SKIN: Skin = { fill: '#D49A57', shade: '#B47B3F' };

const LINE = 6;
const GLOW = '#FFF3E0';

type Joints = Array<[number, number, number]>;
const limb = (j: Joints) => chain(j.map(([x, y, r]): [Pt, number] => [pt(x, y), r]));

const Part: React.FC<{ skin: Skin; d: string | string[]; light?: [number, number] }> = ({ skin, d, light = [-16, -10] }) => (
  <Cel {...skin} d={d} light={light} line={LINE} />
);

/**
 * One open, empty palm. Local space: wrist at 0,0, fingers up, thumb on +x.
 * The forearm runs down and towards the thumb side.
 */
export const CloseOpenHand: React.FC<{ skin: Skin; light?: [number, number] }> = ({ skin, light = [-16, -10] }) => (
  <g>
    {([
      [[-88, -222, 36], [-116, -306, 31], [-128, -372, 25]],
      [[-36, -240, 40], [-50, -352, 35], [-52, -438, 28]],
      [[28, -244, 41], [30, -368, 36], [34, -460, 29]],
      [[88, -226, 39], [106, -334, 34], [118, -412, 28]],
    ] as Joints[]).map((j) => {
      const [[x0, y0], [x1, y1, r1], [x2, y2]] = j;
      return (
        <g key={x0}>
          <Part skin={skin} light={light} d={limb(j)} />
          {/* soft finger pad and the two joint creases */}
          <ellipse cx={x2} cy={y2 + 4} rx={13} ry={18} fill={GLOW} opacity={0.14} />
          <Ink w={4} opacity={0.45} d={`M ${x1 - r1 * 0.72},${y1} q ${r1 * 0.72},12 ${r1 * 1.44},0`} />
          <Ink w={3.5} opacity={0.35} d={`M ${(x1 + x2) / 2 - 20},${(y1 + y2) / 2 + 2} q 20,9 40,0`} />
          <Ink w={3} opacity={0.2} d={`M ${(x0 + x1) / 2},${(y0 + y1) / 2 + 8} L ${x1},${y1 + 22}`} />
        </g>
      );
    })}
    <Part
      skin={skin} light={light}
      d={[
        // palm
        'M -100,10 C -122,-60 -134,-140 -122,-226 C -80,-262 -30,-268 22,-262 C 70,-262 110,-250 124,-220 C 134,-160 124,-60 100,10 Z',
        // thumb
        ...limb([[48, -40, 76], [140, -128, 52], [196, -198, 39], [224, -262, 29]]),
        // forearm
        ...limb([[0, 14, 100], [92, 250, 128], [250, 640, 165], [380, 980, 150]]),
      ]}
    />
    {/* hides the palm outline where the fingers grow out of it */}
    <path d="M -118,-226 C -86,-298 78,-298 120,-224 L 108,-190 L -108,-190 Z" fill={skin.fill} />
    {[-88, -36, 28, 88].map((x) => (
      <Ink key={x} w={4} opacity={0.5} d={`M ${x - 30},${-222} q 30,16 58,0`} />
    ))}
    {/* hollow of the palm */}
    <ellipse cx={-14} cy={-120} rx={66} ry={74} fill={skin.shade} opacity={0.3} />
    {/* palm lines */}
    <Ink w={5} opacity={0.6} d="M 108,-170 C 40,-150 20,-80 22,-6" />
    <Ink w={4.5} opacity={0.55} d="M 104,-172 C 40,-168 -34,-140 -78,-96" />
    <Ink w={4.5} opacity={0.5} d="M -110,-176 C -60,-210 0,-200 44,-214" />
    <Ink w={3.5} opacity={0.35} d="M -62,2 q 62,18 124,0" />
  </g>
);

/**
 * Rama takes Lakshmana's hand. Screen coordinates: the clasp is near 540,1030,
 * Rama's arm comes from the left and Lakshmana's from the right.
 */
export const ClaspedHands: React.FC = () => (
  <g>
    {/* Lakshmana: thumb resting along the top, palm and arm */}
    <Part
      skin={LAKSHMANA_SKIN} light={[-6, -18]}
      d={limb([[780, 962, 62], [668, 884, 38], [548, 872, 27]])}
    />
    <Ink w={4} opacity={0.45} d="M 656,850 q -16,32 0,66" />
    {([
      [[600, 962, 38], [486, 960, 30], [396, 992, 24]],
      [[596, 1016, 40], [470, 1024, 32], [378, 1062, 25]],
      [[606, 1068, 37], [494, 1086, 30], [420, 1124, 23]],
    ] as Joints[]).map((j) => {
      const [, [x, y, r]] = j;
      return (
        <g key={y}>
          <Part skin={LAKSHMANA_SKIN} light={[-6, -14]} d={limb(j)} />
          <Ink w={4} opacity={0.45} d={`M ${x},${y - r * 0.7} q -12,${r * 0.7} 0,${r * 1.4}`} />
        </g>
      );
    })}
    <Part
      skin={LAKSHMANA_SKIN} light={[-6, -18]}
      d={[
        ...limb([[560, 1012, 76], [660, 1010, 96], [806, 984, 70]]),
        ...limb([[806, 984, 70], [1010, 884, 112], [1280, 760, 165]]),
      ]}
    />
    <Ink w={4} opacity={0.3} d="M 650,1020 C 700,1018 740,1010 780,994" />

    {/* Rama: fingers closing over the hand from below */}
    {([
      [[690, 1196, 40], [712, 1120, 33], [690, 1060, 24]],
      [[610, 1216, 43], [624, 1128, 35], [594, 1064, 25]],
      [[522, 1222, 43], [528, 1136, 35], [496, 1076, 25]],
    ] as Joints[]).map((j) => {
      const [, [x, y, r], [tx, ty]] = j;
      return (
        <g key={x}>
          <Part skin={RAMA_SKIN} d={limb(j)} />
          <Ink w={4} opacity={0.5} d={`M ${x - r * 0.75},${y + 6} q ${r * 0.75},-14 ${r * 1.5},-4`} />
          <ellipse cx={tx} cy={ty + 3} rx={11} ry={17} transform={`rotate(-28 ${tx} ${ty})`} fill={GLOW} opacity={0.22} />
        </g>
      );
    })}
    {/* Rama: arm, heel of the hand and thumb pressed across the top, in one piece */}
    <Part
      skin={RAMA_SKIN}
      d={[
        ...limb([[-190, 1330, 180], [60, 1210, 128], [300, 1100, 84]]),
        ...limb([[300, 1100, 84], [470, 1190, 80], [690, 1214, 40]]),
        ...limb([[300, 1100, 84], [364, 1044, 80], [468, 940, 50], [568, 950, 38], [640, 990, 27]]),
      ]}
    />
    <Ink w={4} opacity={0.45} d="M 420,1150 C 480,1190 580,1196 660,1188" />
    <Ink w={4} opacity={0.5} d="M 548,914 q -18,34 -6,68" />
    <Ink w={5} color="#8FAAC0" d="M 616,962 C 636,968 652,982 658,996 C 640,998 620,990 610,978 Z" />
    <Ink w={4} opacity={0.4} d="M 320,1100 C 380,1040 430,1004 496,994" />
  </g>
);

/**
 * A fist closed round a shaft that runs upright through 0,0. Palm side towards -x,
 * knuckles on +x. Draw `FistBack`, then the held object, then `FistFront`.
 * `elbow` is the far end of the forearm, below and to the -x side.
 */
export const FistBack: React.FC<{ skin: Skin; elbow: Pt }> = ({ skin, elbow }) => {
  const wrist = pt(-128, 74);
  return (
    <Part
      skin={skin}
      d={[
        capsule(elbow, 150, pt((elbow.x + wrist.x) / 2, (elbow.y + wrist.y) / 2), 112),
        capsule(pt((elbow.x + wrist.x) / 2, (elbow.y + wrist.y) / 2), 112, wrist, 70),
        capsule(wrist, 70, pt(-46, 4), 104),
      ]}
    />
  );
};

export const FistFront: React.FC<{ skin: Skin; light?: [number, number] }> = ({ skin, light = [-14, -12] }) => (
  <g>
    {([[92, 70, 34], [36, 92, 39], [-26, 96, 40], [-90, 80, 37]] as const).map(([y, reach, r]) => (
      <g key={y}>
        <Part skin={skin} light={light} d={limb([[-84, y + 8, r + 3], [reach - 14, y - 4, r], [reach + 4, y + 22, r - 10]])} />
        <Ink w={4} opacity={0.45} d={`M ${reach - 34},${y - r * 0.7} q 12,${r * 0.7} 0,${r * 1.35}`} />
      </g>
    ))}
    {/* heel of the hand and thumb, folded over the fingers */}
    <Part skin={skin} light={light} d={limb([[-122, 40, 74], [-96, -82, 56], [-24, -138, 40], [48, -146, 28]])} />
    <path d="M -178,40 L -78,6 L -66,90 L -150,106 Z" fill={skin.fill} />
    {/* joins the heel to the wrist */}
    <circle cx={-132} cy={86} r={46} fill={skin.fill} />
    <Ink w={4} opacity={0.45} d="M -122,30 C -96,-10 -86,-50 -88,-80" />
    <Ink w={4} opacity={0.45} d="M -40,-170 q 16,30 6,62" />
    <Ink w={5} opacity={0.5} d="M 24,-166 C 48,-166 64,-156 68,-146 C 54,-132 34,-132 22,-138 Z" />
  </g>
);
