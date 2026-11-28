import React from 'react';
import { Brow, EXPRESSIONS, type Expression, LotusEye, Mouth } from '../face';
import { GripBack, GripFront, JoinedHands, OpenHand, PointHand, RelaxedHand, type Skin } from '../hands';
import { along, capsule, Cel, chain, Ink, OUTLINE, type Pt, pt } from '../shapes';
import { type Arm, type Pose, POSES } from './poses';

/**
 * Lakshmana, exile costume. Approved sheet: docs/characters/lakshmana.md.
 * Coordinates: centre x = 0, ground y = 1000, top of the topknot near y = 0.
 * Reuse this component; do not redraw the character.
 */
const SKIN = { fill: '#D49A57', shade: '#B47B3F' };
const BARK = { fill: '#6F6238', shade: '#524726' };
const BARK_LIGHT = '#8E804C';
const BARK_DARK = '#453B1F';
const HAIR = { fill: '#2B1D16', shade: '#1B110C' };
const HAIR_LIGHT = '#5A3F2D';
const WOOD = { fill: '#8B5A30', shade: '#684020' };
const BEAD = { fill: '#8A4F2C', shade: '#5E331B' };

const SHOULDER_X = 80;
const SHOULDER_Y = 274;
const UPPER = 134;
const FORE = 118;

export const armRig = (shoulderX: number, upper: number, fore: number) => (side: -1 | 1, a: Arm) => {
  const step = (from: Pt, angle: number, length: number) => {
    const r = (angle * Math.PI) / 180;
    return pt(from.x + side * Math.sin(r) * length, from.y + Math.cos(r) * length);
  };
  const shoulder = pt(side * shoulderX, SHOULDER_Y);
  const elbow = step(shoulder, a.upper, upper * a.upperLength);
  const wrist = step(elbow, a.fore, fore * a.foreLength);
  const grip = step(wrist, a.fore, 25);
  return { shoulder, elbow, wrist, grip };
};

const armJoints = armRig(SHOULDER_X, UPPER, FORE);

/** `girth` thickens the limb for a broader character. */
export const ArmShape: React.FC<{
  side: -1 | 1; arm: Arm; skin?: Skin; rig?: ReturnType<typeof armRig>; girth?: number;
}> = ({ side, arm, skin = SKIN, rig = armJoints, girth = 1 }) => {
  if (arm.shape === 'hidden') return null;
  const { shoulder, elbow, wrist } = rig(side, arm);
  const Hand = arm.shape === 'relaxed' ? RelaxedHand : arm.shape === 'open' ? OpenHand : arm.shape === 'point' ? PointHand : null;
  return (
    <g>
      <Cel {...skin} d={chain([
        [shoulder, 28 * girth], [along(shoulder, elbow, 0.45), 23.5 * girth], [elbow, 16.5 * girth], [along(elbow, wrist, 0.3), 19.5 * girth], [wrist, 12.5 * girth],
      ])} />
      {/* hides the arm outline where the shoulder flows into the chest */}
      <path
        transform={`translate(${shoulder.x} ${shoulder.y}) scale(${-side * girth} ${girth})`}
        d="M 4,-30 C 20,-32 37,-20 37,2 C 37,24 30,36 21,42 C 15,30 6,12 4,-30 Z"
        fill={skin.fill}
      />
      {Hand && (
        <g transform={`translate(${wrist.x} ${wrist.y}) rotate(${-side * arm.hand}) scale(${side * girth} ${girth})`}>
          <Hand skin={skin} />
        </g>
      )}
    </g>
  );
};

export const Leg: React.FC<{ side: -1 | 1; step: number; skin?: Skin; back?: boolean }> = ({ side, step, skin = SKIN, back = false }) => {
  const hip = pt(side * 33, 500);
  const knee = pt(side * (39 + step * 5), 724 - step * 20);
  const ankle = pt(side * (43 + step * 2), 946 - step * 40);
  return (
    <g>
      <Cel {...skin} d={chain([
        [hip, 39], [along(hip, knee, 0.5), 32], [knee, 22], [along(knee, ankle, 0.28), 27], [along(knee, ankle, 0.68), 18], [ankle, 12.5],
      ])} />
      <g transform={`translate(${ankle.x} ${ankle.y}) rotate(${-side * step * 5}) scale(${side} ${1 + step * 0.1})`}>
        <path d="M -12,-6 C -13,10 -23,24 -24,38 C -22,52 -6,54 4,52 C 18,50 28,46 27,36 C 24,24 13,12 12,-6 Z" fill={skin.fill} />
        <Ink d="M -12.5,-2 C -13,10 -23,24 -24,38 C -22,52 -6,54 4,52 C 18,50 28,46 27,36 C 24,24 13,12 12.5,-2" />
        {!back && (
          <>
            <Ink d="M -9,39 Q -8,46 -7,52" w={2} />
            <Ink d="M 2,42 L 3,51" w={1.8} />
            <Ink d="M 10,41 L 12,49" w={1.8} />
            <Ink d="M 18,39 L 20,45" w={1.8} />
          </>
        )}
      </g>
    </g>
  );
};

export type ClothTones = { fill: string; shade: string; light: string; dark: string };
const OLIVE: ClothTones = { ...BARK, light: BARK_LIGHT, dark: BARK_DARK };

export const LowerCloth: React.FC<{ leftStep: number; rightStep: number; tones?: ClothTones }> = ({ leftStep, rightStep, tones = OLIVE }) => {
  const l = { x: -39 - leftStep * 5, y: 724 - leftStep * 20 };
  const r = { x: 39 + rightStep * 5, y: 724 - rightStep * 20 };
  const shape = [
    'M -57,442 L 57,442',
    `C 74,472 82,520 ${r.x + 40},${r.y - 4}`,
    `L ${r.x + 24},${r.y + 7} L ${r.x + 8},${r.y} L ${r.x - 10},${r.y + 11} L ${r.x - 29},${r.y + 2}`,
    'C 8,660 5,625 0,596 C -5,625 -8,660',
    `${l.x + 29},${l.y + 2} L ${l.x + 10},${l.y + 11} L ${l.x - 8},${l.y} L ${l.x - 24},${l.y + 7} L ${l.x - 40},${l.y - 4}`,
    'C -82,520 -74,472 -57,442 Z',
  ].join(' ');
  return (
    <g>
      <Cel fill={tones.fill} shade={tones.shade} light={[-10, -3]} d={shape} />
      {/* bark grain */}
      {([-1, 1] as const).map((s) => {
        const k = s === -1 ? l : r;
        return (
          <g key={s}>
            <Ink d={`M ${s * 42},482 C ${s * 56},560 ${k.x + s * 20},630 ${k.x + s * 18},${k.y - 18}`} w={2.4} color={tones.dark} />
            <Ink d={`M ${s * 27},530 C ${s * 31},590 ${k.x},650 ${k.x - s * 3},${k.y - 8}`} w={2} color={tones.dark} />
            <Ink d={`M ${s * 58},530 L ${s * 63},585`} w={3} color={tones.light} />
            <Ink d={`M ${k.x + s * 5},${k.y - 80} L ${k.x + s * 7},${k.y - 35}`} w={3} color={tones.light} />
            <Ink d={`M ${k.x - s * 15},${k.y - 55} L ${k.x - s * 14},${k.y - 22}`} w={2} color={tones.light} />
          </g>
        );
      })}
      {/* front fold */}
      <Cel fill={tones.fill} shade={tones.shade} line={2.4} d="M -20,462 L 22,462 C 24,520 20,580 14,638 L 3,622 L -8,646 C -17,580 -22,520 -20,462 Z" />
      <Ink d="M -6,486 C -8,540 -6,580 -6,616" w={2} color={tones.dark} />
      <Ink d="M 8,480 L 8,560" w={2.6} color={tones.light} />
    </g>
  );
};

export const Sash: React.FC<{ fill?: string; shade?: string }> = ({ fill = '#8A7440', shade = '#665429' }) => (
  <g>
    <Cel fill={fill} shade={shade} d="M -60,436 C -20,448 20,448 60,436 L 63,466 C 22,480 -22,480 -63,466 Z" />
    <Ink d="M -56,452 C -20,464 20,464 56,452" w={2} color={BARK_DARK} />
    <Cel fill={fill} shade={shade} line={2.4} d="M -38,466 C -46,492 -52,512 -50,536 L -32,528 C -30,505 -28,485 -22,470 Z" />
    <Cel fill={fill} shade={shade} line={2.4} d={capsule(pt(-36, 462), 13, pt(-27, 466), 12)} />
  </g>
);

const Torso: React.FC = () => (
  <g>
    <Cel {...SKIN} light={[-10, -3]} d="M -24,222 C -34,243 -66,236 -96,256 C -100,292 -76,326 -66,368 C -57,402 -55,422 -59,456 L 59,456 C 55,422 57,402 66,368 C 76,326 100,292 96,256 C 66,236 34,243 24,222 Z" />
    <Ink d="M -48,252 Q -26,262 -8,254" w={1.8} opacity={0.5} />
    <Ink d="M 48,252 Q 26,262 8,254" w={1.8} opacity={0.5} />
    <Ink d="M -63,326 Q -34,350 -3,330" w={2.2} opacity={0.55} />
    <Ink d="M 63,326 Q 34,350 3,330" w={2.2} opacity={0.55} />
    <Ink d="M 0,296 L 0,330" w={1.6} opacity={0.35} />
    <Ink d="M 0,350 L 0,398" w={1.6} opacity={0.3} />
    <Ink d="M -3,414 Q 1,420 4,413" w={2.2} opacity={0.65} />
  </g>
);

export const ChestBand: React.FC = () => (
  <g>
    <Cel {...BARK} line={2.6} d="M 48,240 L 80,247 C 52,318 0,396 -50,448 L -64,418 C -22,372 22,306 48,240 Z" />
    <Ink d="M 60,254 C 32,318 -12,382 -55,428" w={2} color={BARK_DARK} />
    <Ink d="M 68,258 C 52,292 40,312 28,330" w={2.6} color={BARK_LIGHT} />
    <Ink d="M 6,368 L -26,408" w={2.6} color={BARK_LIGHT} />
  </g>
);

/** The part of the band lying on the shoulder: the same curves as ChestBand, cut short. */
export const ChestBandTop: React.FC = () => (
  <g>
    <path d="M 48,240 L 80,247 C 71.6,268.3 61,290.2 49,311.9 L 20.3,298.9 C 30.8,279.6 40.2,259.8 48,240 Z" fill={BARK.shade} />
    <path d="M 48,240 L 73,245.5 C 64.6,266.8 54,288.7 42,309 L 20.3,298.9 C 30.8,279.6 40.2,259.8 48,240 Z" fill={BARK.fill} />
    <Ink d="M 20.3,298.9 C 30.8,279.6 40.2,259.8 48,240 L 80,247 C 71.6,268.3 61,290.2 49,311.9" w={2.6} />
    <Ink d="M 60,254 C 53,271 45,287 36,303" w={2} color={BARK_DARK} />
  </g>
);

/** One thin bead string. */
export const Beads: React.FC = () => (
  <g>
    {Array.from({ length: 17 }, (_, i) => {
      const t = i / 16;
      const x = (1 - t) ** 2 * -26 + t ** 2 * 26;
      const y = (1 - t) ** 2 * 226 + 2 * t * (1 - t) * 340 + t ** 2 * 226;
      const r = i === 8 ? 7 : 4.6;
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={BEAD.fill} stroke={OUTLINE} strokeWidth={1.8} />
          <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.28} fill="#D99A68" />
        </g>
      );
    })}
  </g>
);

export type Curve = [number, number, number, number, number, number, number, number];
const LOCKS: Array<[Curve, number]> = [
  [[48, 112, 74, 148, 56, 190, 82, 240], 19],
  [[40, 150, 58, 178, 42, 210, 58, 252], 16],
  [[52, 100, 82, 130, 74, 172, 94, 206], 14],
];

/** One matted lock: a rope with short twisted creases across it. */
export const Lock: React.FC<{ curve: Curve; width: number }> = ({ curve: c, width }) => {
  const d = `M ${c[0]},${c[1]} C ${c[2]},${c[3]} ${c[4]},${c[5]} ${c[6]},${c[7]}`;
  const at = (t: number, i: number) => {
    const u = 1 - t;
    return u ** 3 * c[i] + 3 * u * u * t * c[i + 2] + 3 * u * t * t * c[i + 4] + t ** 3 * c[i + 6];
  };
  return (
    <g>
      <Ink d={d} w={width + 5} />
      <Ink d={d} w={width} color={HAIR.fill} />
      {[0.14, 0.28, 0.42, 0.56, 0.7, 0.84].map((t) => {
        const x = at(t, 0);
        const y = at(t, 1);
        const dx = at(t + 0.02, 0) - x;
        const dy = at(t + 0.02, 1) - y;
        const n = Math.hypot(dx, dy);
        const [tx, ty] = [dx / n, dy / n];
        const half = width * 0.34;
        return (
          <Ink
            key={t}
            d={`M ${x - ty * half - tx * 3},${y + tx * half - ty * 3} Q ${x + tx * 7},${y + ty * 7} ${x + ty * half + tx * 2},${y - tx * half + ty * 2}`}
            w={2.6}
            color={HAIR_LIGHT}
          />
        );
      })}
    </g>
  );
};

/** Matted locks behind the head, falling to the shoulders. */
const BackHair: React.FC = () => (
  <g>
    <Cel {...HAIR} d="M -56,100 C -74,135 -72,172 -56,196 C -30,180 30,180 56,196 C 72,172 74,135 56,100 Z" />
    {([-1, 1] as const).map((s) => (
      <g key={s} transform={`scale(${s} 1)`}>
        {LOCKS.map(([curve, width]) => <Lock key={width} curve={curve} width={width} />)}
      </g>
    ))}
  </g>
);

/** One simple round topknot. */
export const Topknot: React.FC = () => (
  <g>
    <Cel {...HAIR} d="M -30,36 C -38,6 -18,-8 0,-8 C 18,-8 38,6 30,36 C 24,52 -24,52 -30,36 Z" />
    <Ink d="M -24,18 C -12,0 12,-2 24,12" w={3} color={HAIR_LIGHT} />
    <Ink d="M -29,30 C -12,12 12,10 28,24" w={3} color={HAIR_LIGHT} />
    <Ink d="M -18,40 C -4,27 12,26 24,36" w={3} color={HAIR_LIGHT} />
    <Cel fill="#7C5B30" shade="#5A401F" line={2.4} d="M -28,40 C -10,50 10,50 28,40 L 29,52 C 10,62 -10,62 -29,52 Z" />
  </g>
);

const Head: React.FC<{ expression: Expression; blink: number }> = ({ expression, blink }) => (
  <g>
    {([-1, 1] as const).map((s) => (
      <g key={s} transform={`scale(${s} 1)`}>
        <Cel {...SKIN} line={2.6} d="M 50,124 C 62,112 71,122 68,137 C 66,150 60,161 50,157 Z" />
        <Ink d="M 56,127 C 64,126 64,140 56,147" w={1.8} opacity={0.65} />
      </g>
    ))}
    {/* face: youthful, with a slightly sharp jaw */}
    <Cel {...SKIN} light={[-9, -3]} d="M -55,108 C -55,66 -30,56 0,56 C 30,56 55,66 55,108 C 56,134 53,154 46,170 C 38,186 20,205 9,208 Q 0,211 -9,208 C -20,205 -38,186 -46,170 C -53,154 -56,134 -55,108 Z" />
    <ellipse cx={-34} cy={158} rx={13} ry={8} fill="#C9714A" opacity={0.2} />
    <ellipse cx={34} cy={158} rx={13} ry={8} fill="#C9714A" opacity={0.2} />

    {([-1, 1] as const).map((s) => (
      <g key={s}>
        <Brow cx={s * 25} cy={113} side={s} arch={2} expression={expression} />
        <LotusEye cx={s * 25} cy={133} side={s} width={16.5} height={10} expression={expression} blink={blink} />
      </g>
    ))}

    {/* nose */}
    <path d="M 4,130 C 5,142 8,150 11,157 C 9,161 5,162 2,162 C 5,152 3,141 4,130 Z" fill={SKIN.shade} opacity={0.75} />
    <Ink d="M -9,157 Q -9,163 -3,162 Q 0,166 4,162 Q 10,163 10,157" w={2} />

    <Mouth cx={0} cy={181} expression={expression} />
    <Ink d="M -6,200 Q 0,202 6,200" w={1.4} opacity={0.3} />

    {/* tilak (convention): a small sandal mark with a red centre */}
    <path d="M -6.5,82 C -7,94 -4,103 0,107 C 4,103 7,94 6.5,82 C 4,84 3,92 0,97 C -3,92 -4,84 -6.5,82 Z" fill="#F4DFA8" stroke="#9C6B35" strokeWidth={1} />
    <path d="M 0,81 C 2.6,87 2,93 0,97 C -2,93 -2.6,87 0,81 Z" fill="#B5301F" />

    {/* hair cap */}
    <Cel {...HAIR} d="M -56,124 C -70,76 -48,44 0,44 C 48,44 70,76 56,124 C 52,116 51,108 47,100 C 40,86 22,73 3,70 L 0,75 L -3,70 C -22,73 -40,86 -47,100 C -51,108 -52,116 -56,124 Z" />
    {([-1, 1] as const).map((s) => (
      <g key={s} transform={`scale(${s} 1)`}>
        <Ink d="M 5,65 C 15,60 22,55 22,50" w={2.6} color={HAIR_LIGHT} />
        <Ink d="M 17,69 C 31,66 40,59 41,54" w={2.6} color={HAIR_LIGHT} />
        <Ink d="M 33,76 C 45,76 53,71 55,68" w={2.6} color={HAIR_LIGHT} />
        <Ink d="M 45,89 C 53,93 58,97 59,102" w={2.6} color={HAIR_LIGHT} />
      </g>
    ))}

    <Topknot />
  </g>
);

export const Quiver: React.FC = () => (
  <g transform="translate(-96 290) rotate(-27)">
    {[-20, -7, 7, 20].map((x, i) => (
      <g key={x} transform={`translate(${x} ${-118 - (i % 2) * 15}) rotate(${x * 0.35})`}>
        <Ink d="M 0,50 L 0,-6" w={8} />
        <Ink d="M 0,50 L 0,-6" w={3.5} color={WOOD.fill} />
        <Cel fill={i % 2 ? '#D8C9A3' : '#B8693C'} shade={i % 2 ? '#AE9C72' : '#8A4826'} line={2.2} d="M 0,-30 C 11,-18 11,2 3,14 L 0,6 L -3,14 C -11,2 -11,-18 0,-30 Z" />
        <Ink d="M 0,-26 L 0,8" w={1.5} />
      </g>
    ))}
    <Cel fill="#7A4B2A" shade="#58331B" d="M -33,-76 L 33,-76 L 25,112 Q 0,126 -25,112 Z" />
    <Cel fill="#A8763F" shade="#7D5429" line={2.4} d="M -35,-80 L 35,-80 L 34,-60 L -34,-60 Z" />
    <Ink d="M -30,-8 L 30,-8" w={5} color="#A8763F" />
  </g>
);

export const QuiverStrap: React.FC = () => (
  <g>
    <Ink d="M -72,247 C -40,310 14,390 56,440" w={13} />
    <Ink d="M -72,247 C -40,310 14,390 56,440" w={8} color="#7A4B2A" />
  </g>
);

/** Sword in its scabbard at the waist. */
export const Sword: React.FC = () => (
  <g transform="translate(-58 462) rotate(31)">
    <Cel fill="#5C3A24" shade="#402617" d="M -13,0 L 13,0 L 10,238 Q 0,262 -10,238 Z" />
    <Cel fill="#A8763F" shade="#7D5429" line={2.4} d="M -13,34 L 13,34 L 13,48 L -13,48 Z" />
    <Cel fill="#A8763F" shade="#7D5429" line={2.4} d="M -10,224 L 10,224 L 9,240 Q 0,260 -9,240 Z" />
    <Cel fill="#B99455" shade="#8A6C3A" d={capsule(pt(-24, -3), 7, pt(24, -3), 7)} />
    <Cel fill="#6B432A" shade="#4A2C1A" d={capsule(pt(0, -12), 9, pt(0, -40), 8)} />
    <Cel fill="#B99455" shade="#8A6C3A" d={capsule(pt(0, -47), 11, pt(0, -48), 11)} />
  </g>
);

/** Bow string; drawn behind the arm. Same origin as the stave. */
export const BowString: React.FC = () => (
  <g>
    <Ink d="M -46,-328 L -48,414" w={4.5} />
    <Ink d="M -46,-328 L -48,414" w={1.8} color="#EADFC2" />
  </g>
);

/** Plain wooden bow; the stave passes through 0,0. */
export const Bow: React.FC<{ band?: string; bandWidth?: number }> = ({ band = '#4E2F18', bandWidth = 6 }) => {
  const stave = 'M -50,-338 C -40,-318 -34,-322 -22,-296 C 8,-220 6,-90 0,0 C -6,110 8,280 -26,380 C -36,408 -44,398 -52,424';
  return (
    <g>
      <Ink d={stave} w={19} />
      <Ink d={stave} w={13} color={WOOD.fill} />
      <g transform="translate(-3.5 0)"><Ink d={stave} w={3} color="#B98250" /></g>
      {[-300, -62, 58, 366].map((y, i) => (
        <Ink key={y} d={`M ${[-30, -8, -9, -35][i]},${y} l ${[17, 15, 15, 17][i]},${[-7, 2, 2, 7][i]}`} w={bandWidth} color={band} />
      ))}
    </g>
  );
};

export type LakshmanaProps = {
  pose?: Pose;
  expression?: Expression;
  blink?: number;
  /** Bow, quiver and sword are carried on the road and set aside for gentle actions. */
  armed?: boolean;
  /** 0..1, a slow chest rise and fall. */
  breath?: number;
};

export const Lakshmana: React.FC<LakshmanaProps> = ({
  pose = POSES.stand, expression = EXPRESSIONS.devoted, blink = 0, armed = false, breath = 0,
}) => {
  const lift = -breath * 2.5;
  const right = armJoints(1, pose.right);
  const left = armJoints(-1, pose.left);
  const joinedHands = pose.left.shape === 'joined' && pose.right.shape === 'joined';
  return (
    <g>
      <g transform={`translate(0 ${pose.bob * 0.4})`}>
        <Leg side={-1} step={pose.leftStep} />
        <Leg side={1} step={pose.rightStep} />
      </g>
      <g transform={`translate(0 ${pose.bob})`}>
        {armed && <g transform={`translate(0 ${lift})`}><Quiver /></g>}
        <g transform={`translate(0 ${lift}) rotate(${pose.headTilt} 0 205)`}><BackHair /></g>
        <LowerCloth leftStep={pose.leftStep} rightStep={pose.rightStep} />
        <g transform={`translate(0 ${lift})`}>
          <Torso />
          {armed && <QuiverStrap />}
          <ChestBand />
        </g>
        <Sash />
        {armed && <Sword />}
        <g transform={`translate(0 ${lift})`}>
          {/* neck */}
          <path d="M -23,178 C -23,206 -24,218 -31,232 Q 0,252 31,232 C 24,218 23,206 23,178 Z" fill={SKIN.fill} />
          <path d="M -23,184 Q 0,232 23,184 L 23,204 Q 0,234 -23,204 Z" fill={SKIN.shade} />
          <Ink d="M -23,178 C -23,206 -24,218 -31,231" />
          <Ink d="M 23,178 C 23,206 24,218 31,231" />
          <Beads />
          <g transform={`rotate(${pose.headTilt} 0 205)`}>
            <Head expression={expression} blink={blink} />
          </g>
        </g>
        <g transform={`translate(0 ${lift})`}>
          {armed && pose.right.shape === 'grip' && <g transform={`translate(${right.grip.x} ${right.grip.y})`}><BowString /></g>}
          <ArmShape side={-1} arm={pose.left} />
          <ArmShape side={1} arm={pose.right} />
          {/* the band passes over the shoulder, so its upper end is drawn again above the arm */}
          <ChestBandTop />
          {pose.right.shape === 'grip' && (
            <>
              <GripBack skin={SKIN} wrist={right.wrist} grip={right.grip} />
              {armed && <g transform={`translate(${right.grip.x} ${right.grip.y})`}><Bow /></g>}
              <GripFront skin={SKIN} grip={right.grip} />
            </>
          )}
          {joinedHands && (
            <g transform={`translate(${(left.wrist.x + right.wrist.x) / 2} ${(left.wrist.y + right.wrist.y) / 2 + 2})`}>
              <JoinedHands skin={SKIN} />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};
