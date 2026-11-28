import React from 'react';
import { Brow, type Expression, LotusEye, Mouth } from '../face';
import { GripBack, GripFront } from '../hands';
import {
  ArmShape, armRig, Beads, Bow, BowString, type Curve, Leg, Lock, LowerCloth, Quiver, QuiverStrap, Sash, Sword,
} from '../lakshmana/Lakshmana';
import type { Pose } from '../lakshmana/poses';
import { along, Cel, Ink, type Pt, pt } from '../shapes';
import { RAMA_EXPRESSIONS, RAMA_POSES } from './poses';

/**
 * Rama, exile costume. Approved sheet: docs/characters/rama.md.
 * Coordinates as Lakshmana: centre x = 0, ground y = 1000, top of the topknot near y = -14.
 * Rama is drawn at scale 1; scale Lakshmana by LAKSHMANA_SCALE beside him.
 * Reuse this component; do not redraw the character.
 */
export const LAKSHMANA_SCALE = 0.97;

const SKIN = { fill: '#5F7F99', shade: '#47637C' };
const BARK = { fill: '#9A7447', shade: '#765530', light: '#BB975F', dark: '#5C4022' };
const HIDE = { fill: '#33281F', shade: '#1F1812' };
const FUR = '#6E5A48';
const HAIR = { fill: '#2B1D16', shade: '#1B110C' };
const HAIR_LIGHT = '#5A3F2D';
const GOLD = '#DDAE45';
const LIPS: [string, string] = ['#8E4552', '#A55A62'];
const GIRTH = 1.1;

const armJoints = armRig(90, 140, 122);

/** A hand's centre, used to bring two figures' hands together. */
export const ramaHandAt = (side: -1 | 1, pose: Pose): Pt => {
  const { wrist, grip } = armJoints(side, side === 1 ? pose.right : pose.left);
  return along(wrist, grip, 1.2);
};

const Torso: React.FC = () => (
  <g>
    <Cel {...SKIN} light={[-10, -3]} d="M -28,220 C -40,242 -76,234 -108,254 C -113,293 -86,328 -73,370 C -62,402 -59,424 -63,456 L 63,456 C 59,424 62,402 73,370 C 86,328 113,293 108,254 C 76,234 40,242 28,220 Z" />
    <Ink d="M -56,250 Q -30,262 -9,253" w={1.8} opacity={0.5} />
    <Ink d="M 56,250 Q 30,262 9,253" w={1.8} opacity={0.5} />
    <Ink d="M -71,325 Q -38,353 -3,331" w={2.2} opacity={0.55} />
    <Ink d="M 71,325 Q 38,353 3,331" w={2.2} opacity={0.55} />
    <Ink d="M 0,294 L 0,331" w={1.6} opacity={0.35} />
    <Ink d="M 0,350 L 0,398" w={1.6} opacity={0.3} />
    <Ink d="M -3,414 Q 1,420 4,413" w={2.2} opacity={0.65} />
  </g>
);

/** Short fur strokes, listed as [x, y, dx, dy]. */
const Fur: React.FC<{ strokes: number[][] }> = ({ strokes }) => (
  <g>
    {strokes.map(([x, y, dx, dy]) => <Ink key={`${x},${y}`} d={`M ${x},${y} l ${dx},${dy}`} w={2.4} color={FUR} />)}
  </g>
);

/** Black deerskin from the left shoulder (screen right) to the waist, with a ragged edge. */
const Deerskin: React.FC = () => (
  <g>
    <Cel {...HIDE} line={2.6} d="M 40,238 L 92,250 C 88,276 82,292 73,306 L 77,318 L 62,322 L 63,336 L 48,342 L 46,357 L 31,363 L 27,379 L 12,384 L 5,400 L -11,404 L -18,420 L -34,424 L -42,440 L -58,450 L -66,436 L -60,426 L -68,414 C -40,396 -12,362 4,330 C 20,300 32,270 40,238 Z" />
    <Fur strokes={[[62, 262, -7, 15], [76, 268, -6, 13], [50, 296, -8, 14], [62, 296, -6, 11], [30, 332, -10, 13], [43, 322, -8, 11], [8, 366, -11, 12], [22, 356, -9, 10], [-20, 396, -12, 11], [-6, 386, -10, 10], [-48, 424, -10, 7]]} />
  </g>
);

/** The part of the hide lying over the shoulder, drawn again above the arm. */
const DeerskinShoulder: React.FC = () => (
  <g>
    <Cel {...HIDE} line={2.6} d="M 38,238 C 66,234 98,240 113,260 C 120,278 119,294 115,308 L 105,299 L 101,316 L 90,303 L 81,318 L 73,305 L 60,314 L 55,298 L 40,303 L 21,291 C 29,274 35,256 38,238 Z" />
    <Fur strokes={[[56, 250, -5, 15], [75, 251, -2, 17], [92, 258, 2, 17], [104, 272, 3, 15], [42, 272, -6, 12], [72, 278, -3, 13], [90, 280, 0, 12]]} />
  </g>
);

const LOCKS: Array<[Curve, number]> = [
  [[48, 112, 80, 150, 62, 196, 92, 250], 20],
  [[42, 150, 62, 182, 46, 216, 66, 264], 17],
  [[52, 98, 88, 128, 80, 170, 104, 208], 15],
];

/** Matted locks behind the head, falling to the shoulders. */
const BackHair: React.FC = () => (
  <g>
    <Cel {...HAIR} d="M -58,100 C -78,138 -76,176 -60,200 C -32,184 32,184 60,200 C 76,176 78,138 58,100 Z" />
    {([-1, 1] as const).map((s) => (
      <g key={s} transform={`scale(${s} 1)`}>
        {LOCKS.map(([curve, width]) => <Lock key={width} curve={curve} width={width} />)}
      </g>
    ))}
  </g>
);

/** Topknot of three coils. */
const Topknot: React.FC = () => (
  <g>
    {[
      'M -35,40 C -42,24 -26,18 0,18 C 26,18 42,24 35,40 C 28,56 -28,56 -35,40 Z',
      'M -27,17 C -34,2 -20,-4 0,-4 C 20,-4 34,2 27,17 C 21,31 -21,31 -27,17 Z',
      'M -18,-4 C -23,-17 -12,-23 0,-23 C 12,-23 23,-17 18,-4 C 13,7 -13,7 -18,-4 Z',
    ].map((d) => <Cel key={d} {...HAIR} light={[-4, -4]} d={d} />)}
    <Ink d="M -29,34 C -14,46 8,46 28,31" w={3} color={HAIR_LIGHT} />
    <Ink d="M -22,12 C -10,22 8,21 21,9" w={3} color={HAIR_LIGHT} />
    <Ink d="M -13,-9 C -5,-2 6,-3 13,-11" w={2.6} color={HAIR_LIGHT} />
    <Cel fill="#8C6636" shade="#664822" line={2.4} d="M -31,45 C -10,55 10,55 31,45 L 31,55 C 10,65 -10,65 -31,55 Z" />
  </g>
);

/** `turn` -1..1 turns the face towards screen left or right (three-quarter view at most). */
const Head: React.FC<{ expression: Expression; blink: number; turn: number }> = ({ expression, blink, turn }) => {
  const shift = turn * 13;
  const amount = Math.abs(turn);
  return (
    <g>
      {([-1, 1] as const).map((s) => (
        // the ear on the side turned towards slides behind the face
        <g key={s} transform={`translate(${-turn * 4 - s * Math.max(0, s * turn) * 14} 0) scale(${s} 1)`}>
          <Cel {...SKIN} line={2.6} d="M 51,124 C 63,112 72,122 69,138 C 67,151 61,162 51,158 Z" />
          <Ink d="M 57,127 C 65,126 65,141 57,148" w={1.8} opacity={0.65} />
        </g>
      ))}
      {/* face: a soft oval; the chin follows the turn */}
      <Cel {...SKIN} light={[-9 - turn * 5, -3]} d={`M -56,108 C -56,66 -31,56 0,56 C 31,56 56,66 56,108 C 57,138 52,165 ${40 + turn * 4},184 C ${29 + shift * 0.6},200 ${15 + shift},209 ${shift},209 C ${-15 + shift},209 ${-29 + shift * 0.6},200 ${-40 + turn * 4},184 C -52,165 -57,138 -56,108 Z`} />
      <g transform={`translate(${shift} 0)`}>
        {([-1, 1] as const).map((s) => {
          const narrow = 1 - Math.max(0, s * turn) * 0.22;
          const cx = s * 25.5 * (1 - Math.max(0, s * turn) * 0.1);
          return (
            <g key={s}>
              <ellipse cx={s * 34} cy={159} rx={12 * narrow} ry={8} fill="#C46C78" opacity={0.2} />
              <g transform={`translate(${cx} 0) scale(${narrow} 1) translate(${-cx} 0)`}>
                <Brow cx={cx} cy={112} side={s} arch={6.5} expression={expression} />
                <LotusEye cx={cx} cy={133} side={s} width={17.5} height={10.6} expression={expression} blink={blink} />
              </g>
            </g>
          );
        })}

        {/* long straight nose */}
        <g transform={`translate(${turn * 3} 0)`}>
          <path d="M 3.5,126 C 4,141 6,152 10,160 C 8,165 4,166 1,166 C 4,152 2.5,139 3.5,126 Z" fill={SKIN.shade} opacity={0.85} />
          <Ink d={`M ${-turn * 4},144 L ${turn * 5},158`} w={1.6} opacity={amount * 0.7} />
          <Ink d="M -9,160 Q -9,166.5 -3,165.5 Q 0,170 4,165.5 Q 10,166.5 10,160" w={2} />
        </g>

        {/* full lips */}
        <g transform="translate(0 183) scale(1.03 1.2) translate(0 -183)">
          <Mouth cx={0} cy={183} expression={expression} lips={LIPS} />
        </g>

        {/* tilak (convention): slim vertical, sandal with a red centre */}
        <path d="M -8,76 C -9,94 -5,104 0,109 C 5,104 9,94 8,76 L 4.4,77 C 5,91 3,99 0,101 C -3,99 -5,91 -4.4,77 Z" fill="#F4DFA8" stroke="#9C6B35" strokeWidth={1} />
        <path d="M 0,76 C 2.8,85 2.2,94 0,101 C -2.2,94 -2.8,85 0,76 Z" fill="#B5301F" />
      </g>

      {/* hair cap */}
      <Cel {...HAIR} d={`M -57,126 C -72,76 -49,43 0,43 C 49,43 72,76 57,126 C 53,117 52,108 48,99 C ${40 + shift * 0.5},83 ${23 + shift},70 ${shift},68 C ${-23 + shift},70 ${-40 + shift * 0.5},83 -48,99 C -52,108 -53,117 -57,126 Z`} />
      {([-1, 1] as const).map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <Ink d="M 4,62 C 18,60 27,54 28,49" w={2.6} color={HAIR_LIGHT} />
          <Ink d="M 22,70 C 36,68 45,61 46,56" w={2.6} color={HAIR_LIGHT} />
          <Ink d="M 38,79 C 49,80 55,75 57,72" w={2.6} color={HAIR_LIGHT} />
          <Ink d="M 48,93 C 54,97 59,101 60,106" w={2.6} color={HAIR_LIGHT} />
        </g>
      ))}
      <g transform={`translate(${shift * 0.35} 0)`}><Topknot /></g>
    </g>
  );
};

export type RamaProps = {
  pose?: Pose;
  expression?: Expression;
  blink?: number;
  /** Bow, quiver and sword are carried on the road and set aside for gentle actions. */
  armed?: boolean;
  /** -1..1, head and shoulders turn towards screen left or right. */
  turn?: number;
  /** 0..1, a slow chest rise and fall. */
  breath?: number;
  /** `body` and `arms` let another figure be drawn between them, as in the embrace. */
  part?: 'all' | 'body' | 'arms';
};

export const Rama: React.FC<RamaProps> = ({
  pose = RAMA_POSES.stand, expression = RAMA_EXPRESSIONS.calm, blink = 0, armed = false, turn = 0, breath = 0,
  part = 'all',
}) => {
  const lift = -breath * 2.5;
  const body = part !== 'arms';
  const arms = part !== 'body';
  const right = armJoints(1, pose.right);
  /** The chest narrows a little as the shoulders turn. */
  const swivel = `scale(${1 - Math.abs(turn) * 0.07} 1)`;
  return (
    <g>
      {body && (
        <g transform={`translate(0 ${pose.bob * 0.4}) scale(1.05 1)`}>
          <Leg side={-1} step={pose.leftStep} skin={SKIN} />
          <Leg side={1} step={pose.rightStep} skin={SKIN} />
        </g>
      )}
      <g transform={`translate(0 ${pose.bob})`}>
        {body && (
          <>
            {armed && <g transform={`translate(-10 ${lift})`}><Quiver /></g>}
            <g transform={`translate(${-turn * 7} ${lift}) rotate(${pose.headTilt} 0 205)`}><BackHair /></g>
            <g transform="scale(1.08 1)"><LowerCloth leftStep={pose.leftStep} rightStep={pose.rightStep} tones={BARK} /></g>
            <g transform={`translate(0 ${lift}) ${swivel}`}>
              <Torso />
              {armed && <g transform="scale(1.08 1)"><QuiverStrap /></g>}
              <Deerskin />
            </g>
            <g transform="scale(1.08 1)"><Sash fill="#7E5A30" shade="#5C3F1F" /></g>
            {armed && <g transform="translate(-6 0)"><Sword /></g>}
            <g transform={`translate(0 ${lift})`}>
              {/* strong neck */}
              <path d="M -27,178 C -27,206 -29,218 -37,231 Q 0,254 37,231 C 29,218 27,206 27,178 Z" fill={SKIN.fill} />
              <path d={`M -27,184 Q ${turn * 8},234 27,184 L 27,204 Q ${turn * 8},237 -27,204 Z`} fill={SKIN.shade} />
              <Ink d="M -27,178 C -27,206 -29,218 -37,230" />
              <Ink d="M 27,178 C 27,206 29,218 37,230" />
              <g transform={`translate(${turn * 4} 0)`}><Beads /></g>
              <g transform={`rotate(${pose.headTilt} 0 205)`}>
                <Head expression={expression} blink={blink} turn={turn} />
              </g>
            </g>
          </>
        )}
        <g transform={`translate(0 ${lift}) ${swivel}`}>
          {arms && (
            <>
              {armed && pose.right.shape === 'grip' && (
                <g transform={`translate(${right.grip.x} ${right.grip.y}) scale(1 1.04)`}><BowString /></g>
              )}
              <ArmShape side={-1} arm={pose.left} skin={SKIN} rig={armJoints} girth={GIRTH} />
              <ArmShape side={1} arm={pose.right} skin={SKIN} rig={armJoints} girth={GIRTH} />
            </>
          )}
          {body && <DeerskinShoulder />}
          {arms && ([-1, 1] as const).map((s) => {
            const a = s === 1 ? pose.right : pose.left;
            if (a.shape !== 'grip' && a.shape !== 'clasp') return null;
            const { wrist, grip } = armJoints(s, a);
            if (a.shape === 'clasp') {
              // fingers wrap across the line of the forearm, over the other figure's hand
              return (
                <g key={s} transform={`translate(${wrist.x} ${wrist.y}) rotate(${-s * a.hand}) scale(${s * GIRTH} ${GIRTH})`}>
                  <GripBack skin={SKIN} wrist={pt(0, 0)} grip={pt(5, 22)} />
                  <GripFront skin={SKIN} grip={pt(0, 30)} />
                </g>
              );
            }
            return (
              <g key={s}>
                <GripBack skin={SKIN} wrist={wrist} grip={grip} />
                {armed && <g transform={`translate(${grip.x} ${grip.y}) scale(1 1.04)`}><Bow band={GOLD} bandWidth={9} /></g>}
                <GripFront skin={SKIN} grip={grip} />
              </g>
            );
          })}
        </g>
      </g>
    </g>
  );
};
