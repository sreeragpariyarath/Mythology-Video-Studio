import React from 'react';
import { Brow, type Expression, LotusEye, Mouth } from '../face';
import { ArmShape, armRig, Leg } from '../lakshmana/Lakshmana';
import type { Arm, Pose } from '../lakshmana/poses';
import { along, capsule, Cel, Ink, OUTLINE, pt } from '../shapes';
import { SITA_EXPRESSIONS, SITA_POSES } from './poses';

/**
 * Sita, exile: ochre silk sari with a deep red border, fine gold ornaments, no bark.
 * Sheet: docs/characters/sita.md.
 * Coordinates as Lakshmana: centre x = 0, ground y = 1000, top of the covered head near y = 28.
 * Rama is drawn at scale 1; scale Sita by SITA_SCALE beside him.
 * Reuse this component; do not redraw the character.
 */
export const SITA_SCALE = 0.91;

const SKIN = { fill: '#E9B97E', shade: '#CB955B' };
const SILK = { fill: '#E0A526', shade: '#B88115' };
const SILK_LIGHT = '#F4C75A';
const SILK_DARK = '#9A6A10';
const RED = { fill: '#8E2F2A', shade: '#6A201D' };
const HAIR = { fill: '#1F1512', shade: '#120C0A' };
const HAIR_LIGHT = '#533A2E';
const GOLD = { fill: '#E8C25A', shade: '#B8902F' };
const LIPS: [string, string] = ['#AC4244', '#C25A56'];
const SINDOOR = '#C0241C';
const GIRTH = 0.8;
/** Widens the dressed body a little around the centre line. */
const BODY = 'scale(1.1 1)';

const armJoints = armRig(68, 126, 112);

/** A gold line with a thin dark edge: chains, bangles and trims. */
const GoldLine: React.FC<{ d: string; w?: number }> = ({ d, w = 4 }) => (
  <g>
    <Ink d={d} w={w + 2.6} />
    <Ink d={d} w={w} color={GOLD.fill} />
  </g>
);

/** The red sari border with its gold thread, following one edge. */
const Border: React.FC<{ d: string; w?: number }> = ({ d, w = 11 }) => (
  <g>
    <Ink d={d} w={w + 3} />
    <Ink d={d} w={w} color={RED.fill} />
    <Ink d={d} w={2} color={GOLD.fill} />
  </g>
);

const Bead: React.FC<{ x: number; y: number; r: number; fill?: string }> = ({ x, y, r, fill = GOLD.fill }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={fill} stroke={OUTLINE} strokeWidth={1.5} />
    <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.28} fill="#FFF3C4" />
  </g>
);

/** The end of the sari behind the head and shoulders, with its tail falling from her left shoulder. */
const BackDrape: React.FC = () => (
  <g>
    <Cel fill={SILK.shade} shade="#946510" d="M -60,90 C -84,150 -76,215 -80,262 C -83,300 -78,330 -66,350 C -48,336 -30,330 0,330 L 56,330 C 66,420 62,500 74,596 C 92,604 108,596 118,582 C 104,480 108,380 98,290 C 90,232 86,150 60,90 Z" />
    <Border w={9} d="M 77,590 C 92,598 105,592 114,580" />
    <Ink d="M 92,360 C 94,440 90,500 96,570" w={2.2} color={SILK_DARK} />
  </g>
);

/** Smooth hair behind the face and neck; the braid starts here. */
const BackHair: React.FC = () => (
  <Cel {...HAIR} d="M -56,90 C -72,140 -66,182 -44,206 C -22,196 22,196 44,206 C 66,182 72,140 56,90 Z" />
);

const Blouse: React.FC = () => (
  <g>
    <Cel {...RED} light={[-9, -3]} d="M -20,222 C -28,242 -52,238 -70,255 C -73,290 -58,320 -49,360 C -41,394 -42,420 -52,458 L 52,458 C 42,420 41,394 49,360 C 58,320 73,290 70,255 C 52,238 28,242 20,222 Z" />
    <Ink d="M -52,302 Q -34,324 -10,314" w={2} opacity={0.5} />
  </g>
);

/** The sari drawn across the body from her right hip to her left shoulder. */
const Pallu: React.FC = () => (
  <g>
    <Cel {...SILK} d="M 24,240 L 68,251 C 70,292 56,324 49,362 C 42,396 43,424 53,458 L -52,458 C -47,436 -45,418 -45,398 C -12,358 12,302 24,240 Z" />
    <Ink d="M 38,256 C 24,326 -4,386 -36,442" w={2.4} color={SILK_DARK} />
    <Ink d="M 52,272 C 40,340 18,396 -4,446" w={2.4} color={SILK_DARK} />
    <Ink d="M 46,270 C 36,322 22,362 8,390" w={3} color={SILK_LIGHT} />
    <Ink d="M 38,380 C 34,404 28,424 22,438" w={3} color={SILK_LIGHT} />
    <Border d="M 27,243 C 15,303 -10,356 -43,397" />
  </g>
);

/** The part of the sari lying on the shoulder, drawn again above the arm. */
const PalluShoulder: React.FC = () => (
  <g>
    <Cel {...SILK} line={2.6} d="M 25,240 C 46,238 70,242 81,258 C 88,284 86,312 79,338 C 70,346 58,344 49,336 C 48,300 40,268 25,240 Z" />
    <Ink d="M 46,252 C 62,274 66,302 62,332" w={2.2} color={SILK_DARK} />
    <Ink d="M 60,254 C 74,272 76,292 74,312" w={2.8} color={SILK_LIGHT} />
    <Border w={9} d="M 27,243 C 40,268 48,300 49,334" />
  </g>
);

const Skirt: React.FC<{ leftStep: number; rightStep: number }> = ({ leftStep, rightStep }) => {
  const ly = 940 - leftStep * 34;
  const ry = 940 - rightStep * 34;
  const lx = -72 - leftStep * 4;
  const rx = 72 + rightStep * 4;
  const sway = (rightStep - leftStep) * 18;
  const shape = `M -52,442 L 52,442 C 72,478 82,530 76,620 C 68,734 66,840 ${rx},${ry} C 34,${ry + 12} ${sway + 16},954 ${sway},952 C ${sway - 16},954 -34,${ly + 12} ${lx},${ly} C -66,840 -68,734 -76,620 C -82,530 -72,478 -52,442 Z`;
  const hem = (up: number) => `M ${lx - 6},${ly - up} C -34,${ly + 12 - up} ${sway - 16},${954 - up} ${sway},${952 - up} C ${sway + 16},${954 - up} 34,${ry + 12 - up} ${rx + 6},${ry - up}`;
  return (
    <g>
      <Cel {...SILK} light={[-10, -3]} d={shape} />
      <clipPath id="sita-skirt"><path d={shape} /></clipPath>
      <g clipPath="url(#sita-skirt)">
        <path d={`${hem(34)} L ${rx + 6},1000 L ${lx - 6},1000 Z`} fill={RED.fill} />
        <Ink d={hem(34)} w={2.6} />
        <Ink d={hem(25)} w={3.5} color={GOLD.fill} />
        <Ink d={hem(44)} w={2.5} color={GOLD.fill} />
      </g>
      {/* folds at the sides; the stepping knee presses into the silk */}
      {([-1, 1] as const).map((s) => {
        const step = s === -1 ? leftStep : rightStep;
        return (
          <g key={s}>
            <Ink d={`M ${s * 50},492 C ${s * 62},610 ${s * 46},760 ${s * 54},870`} w={2.2} color={SILK_DARK} />
            <Ink d={`M ${s * 66},580 C ${s * 64},650 ${s * 58},690 ${s * 60},740`} w={3} color={SILK_LIGHT} />
            {step > 0.2 && (
              <>
                <Ink d={`M ${s * 68},600 C ${s * 56},660 ${s * 44},694 ${s * 20},${724 - step * 20}`} w={4} color={SILK_DARK} opacity={step} />
                <Ink d={`M ${s * 56},${706 - step * 20} Q ${s * 40},${722 - step * 20} ${s * 28},${748 - step * 20}`} w={8} color={SILK_LIGHT} opacity={step} />
              </>
            )}
          </g>
        );
      })}
      {/* front pleats, fanning out towards the hem */}
      <Cel {...SILK} line={2.4} d={`M -16,458 L 18,458 C 22,600 30,760 ${36 + sway},922 L ${24 + sway},915 L ${14 + sway},928 L ${2 + sway},917 L ${-10 + sway},930 L ${-22 + sway},918 L ${-33 + sway},924 C -26,760 -20,600 -16,458 Z`} />
      <Ink d={`M -7,478 C -9,620 ${-16 + sway},790 ${-21 + sway},912`} w={2.2} color={SILK_DARK} />
      <Ink d={`M 3,478 C 3,620 ${1 + sway},790 ${2 + sway},912`} w={2.2} color={SILK_DARK} />
      <Ink d={`M 11,478 C 14,620 ${20 + sway},790 ${24 + sway},910`} w={2.2} color={SILK_DARK} />
      <Ink d={`M -2,520 C -3,620 ${-6 + sway},740 ${-8 + sway},850`} w={3} color={SILK_LIGHT} />
      <Border w={9} d={`M 19,466 C 23,600 30,760 ${36 + sway},918`} />
    </g>
  );
};

const WaistBand: React.FC = () => (
  <g>
    <Cel {...GOLD} line={2.6} d="M -52,436 C -18,448 18,448 52,436 L 54,458 C 18,472 -18,472 -54,458 Z" />
    {[-40, -27, -14, 14, 27, 40].map((x) => (
      <circle key={x} cx={x} cy={456 - (x * x) / 220} r={2.4} fill={RED.fill} />
    ))}
    <Cel {...GOLD} line={2.4} d="M 0,440 C 13,442 14,458 0,470 C -14,458 -13,442 0,440 Z" />
    <circle cx={0} cy={454} r={4} fill={RED.fill} stroke={OUTLINE} strokeWidth={1.4} />
  </g>
);

const Anklet: React.FC<{ side: -1 | 1; step: number }> = ({ side, step }) => {
  const x = side * (43 + step * 2) * 0.88;
  const y = 954 - step * 40;
  return (
    <g>
      <GoldLine d={`M ${x - 11.5},${y} Q ${x},${y + 8} ${x + 11.5},${y}`} w={5} />
      {[-6, 0, 6].map((dx) => <Bead key={dx} x={x + dx} y={y + 8 - (dx * dx) / 18} r={2.4} />)}
    </g>
  );
};

const Necklaces: React.FC = () => (
  <g>
    <GoldLine d="M -22,229 Q 0,262 22,229" w={5} />
    <Bead x={0} y={249} r={5.5} fill={RED.fill} />
    <GoldLine d="M -26,236 C -22,280 -10,308 0,310 C 10,308 22,280 26,236" w={3} />
    <Cel {...GOLD} line={2.2} d="M 0,304 C 11,310 12,322 0,332 C -12,322 -11,310 0,304 Z" />
    <circle cx={0} cy={318} r={3.4} fill={RED.fill} />
  </g>
);

/** Short blouse sleeve and gold bangles, drawn over the shared arm. */
const Arms: React.FC<{ side: -1 | 1; arm: Arm }> = ({ side, arm }) => {
  const { shoulder, elbow, wrist } = armJoints(side, arm);
  const end = along(shoulder, elbow, 0.52);
  const back = along(shoulder, elbow, 0.44);
  const angle = -side * arm.fore;
  return (
    <g>
      <ArmShape side={side} arm={arm} skin={SKIN} rig={armJoints} girth={GIRTH} />
      <Cel {...RED} line={2.6} d={capsule(shoulder, 23.5, end, 18)} />
      <path
        transform={`translate(${shoulder.x} ${shoulder.y}) scale(${-side} 1)`}
        d="M 2,-22 C 14,-23 26,-14 26,2 C 26,18 22,28 14,34 C 10,22 4,8 2,-22 Z"
        fill={RED.fill}
      />
      <GoldLine d={`M ${back.x - 17.5},${back.y + side * 3} Q ${back.x},${back.y + 9} ${back.x + 17.5},${back.y - side * 3}`} w={4.5} />
      <g transform={`translate(${wrist.x} ${wrist.y}) rotate(${angle})`}>
        {[-17, -10, -3].map((y) => <GoldLine key={y} d={`M -10.5,${y} Q 0,${y + 5} 10.5,${y}`} w={3.6} />)}
      </g>
    </g>
  );
};

/** One thick braid over her right shoulder, with a few small flowers. */
const Braid: React.FC = () => {
  const c = [[-40, 176], [-80, 236], [-36, 330], [-52, 452]];
  const at = (t: number, i: 0 | 1) => {
    const u = 1 - t;
    return u ** 3 * c[0][i] + 3 * u * u * t * c[1][i] + 3 * u * t * t * c[2][i] + t ** 3 * c[3][i];
  };
  const links = Array.from({ length: 13 }, (_, k) => {
    const t = k / 13;
    const x = at(t, 0);
    const y = at(t, 1);
    const angle = (Math.atan2(at(t + 0.02, 0) - x, at(t + 0.02, 1) - y) * 180) / Math.PI;
    return { k, x, y, angle: -angle, w: 19 - t * 8 };
  });
  const end = pt(at(1, 0), at(1, 1));
  return (
    <g>
      {/* loose tuft below the tie */}
      <Cel {...HAIR} line={2.6} d={`M ${end.x - 8},${end.y} C ${end.x - 18},${end.y + 26} ${end.x - 12},${end.y + 44} ${end.x - 4},${end.y + 54} C ${end.x - 2},${end.y + 40} ${end.x + 2},${end.y + 36} ${end.x + 6},${end.y + 46} C ${end.x + 14},${end.y + 28} ${end.x + 12},${end.y + 14} ${end.x + 8},${end.y} Z`} />
      {links.map(({ k, x, y, angle, w }) => {
        const s = k % 2 ? 1 : -1;
        return (
          <g key={k} transform={`translate(${x} ${y}) rotate(${angle}) scale(${s * w} ${w})`}>
            <path d="M -0.95,-0.5 C -0.4,-0.95 0.7,-0.5 0.85,0.25 C 1,0.95 0.35,1.45 -0.1,1.5 C -0.2,0.7 -0.8,0.2 -0.95,-0.5 Z" fill={HAIR.fill} stroke={OUTLINE} strokeWidth={0.15} strokeLinejoin="round" />
            <path d="M -0.55,-0.35 C 0.05,-0.35 0.5,0.15 0.5,0.8" fill="none" stroke={HAIR_LIGHT} strokeWidth={0.16} strokeLinecap="round" />
          </g>
        );
      })}
      <Cel {...RED} line={2.4} d={capsule(pt(end.x - 8, end.y + 3), 6, pt(end.x + 8, end.y + 3), 6)} />
      <Ink d={`M ${end.x - 12},${end.y + 3} L ${end.x + 12},${end.y + 3}`} w={2.4} color={GOLD.fill} />
      {[0.34, 0.55, 0.77].map((t) => (
        <g key={t} transform={`translate(${at(t, 0) - 4} ${at(t, 1)})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cy={-6} rx={4.4} ry={6} fill="#FFF6E4" stroke={OUTLINE} strokeWidth={1.2} transform={`rotate(${a})`} />
          ))}
          <circle r={3.2} fill="#F0A92E" />
        </g>
      ))}
    </g>
  );
};

/** `turn` -1..1 turns the face towards screen left or right (three-quarter view at most). */
const Head: React.FC<{ expression: Expression; blink: number; turn: number }> = ({ expression, blink, turn }) => {
  const shift = turn * 13;
  const amount = Math.abs(turn);
  return (
    <g>
      {([-1, 1] as const).map((s) => (
        // the ear on the side turned towards slides behind the face
        <g key={s} transform={`translate(${-turn * 4 - s * Math.max(0, s * turn) * 13} 0) scale(${s} 1)`}>
          <Cel {...SKIN} line={2.4} d="M 48,126 C 59,115 66,125 64,139 C 62,151 57,160 47,156 Z" />
        </g>
      ))}
      {/* face: a round, gentle oval; the chin follows the turn */}
      <Cel {...SKIN} light={[-9 - turn * 5, -3]} d={`M -53,110 C -53,68 -30,56 0,56 C 30,56 53,68 53,110 C 54,140 49,163 ${37 + turn * 4},181 C ${25 + shift * 0.6},197 ${14 + shift},205 ${shift},205 C ${-14 + shift},205 ${-25 + shift * 0.6},197 ${-37 + turn * 4},181 C -49,163 -54,140 -53,110 Z`} />
      <g transform={`translate(${shift} 0)`}>
        {([-1, 1] as const).map((s) => {
          const narrow = 1 - Math.max(0, s * turn) * 0.22;
          const cx = s * 24.5 * (1 - Math.max(0, s * turn) * 0.1);
          return (
            <g key={s}>
              <ellipse cx={s * 32} cy={159} rx={12.5 * narrow} ry={8.5} fill="#D9685A" opacity={0.24} />
              <g transform={`translate(${cx} 0) scale(${narrow} 1) translate(${-cx} 0)`}>
                {/* finer brows than the brothers' */}
                <g transform={`translate(${cx} 112) scale(0.94 0.74) translate(${-cx} -112)`}>
                  <Brow cx={cx} cy={110} side={s} arch={7.5} expression={expression} />
                </g>
                <LotusEye cx={cx} cy={134} side={s} width={17.5} height={11.6} expression={expression} blink={blink} />
                {/* dark lashes at the outer corner */}
                <Ink d={`M ${cx + s * 19},130 Q ${cx + s * 23},129 ${cx + s * 25.5},125`} w={2.4} />
                {blink < 0.5 && <Ink d={`M ${cx + s * 19},133 Q ${cx + s * 22},133.5 ${cx + s * 25},131.5`} w={1.8} />}
              </g>
            </g>
          );
        })}

        {/* small straight nose */}
        <g transform={`translate(${turn * 3} 0)`}>
          <path d="M 3,134 C 3.5,144 5,152 8,158 C 6.5,162 4,163 1,163 C 3.5,152 2,143 3,134 Z" fill={SKIN.shade} opacity={0.8} />
          <Ink d={`M ${turn},149 Q ${turn * 4},153 ${turn * 5},157`} w={1.4} opacity={amount * 0.45} />
          <Ink d="M -6.5,158 Q -6.5,163.5 -2,162.5 Q 0,165.5 3,162.5 Q 7.5,163.5 7.5,158" w={1.8} />
        </g>

        <g transform="translate(0 180) scale(0.94 1.08) translate(0 -180)">
          <Mouth cx={0} cy={180} expression={expression} lips={LIPS} />
        </g>

        {/* small red bindi (convention) */}
        <circle cx={0} cy={101} r={4.6} fill={SINDOOR} stroke="#7C130E" strokeWidth={1} />
      </g>

      {/* hair: centre parting, drawn smoothly down over the tops of the ears */}
      <Cel {...HAIR} d={`M -55,146 C -72,80 -49,43 0,43 C 49,43 72,80 55,146 C 53,130 52,116 46,102 C ${38 + shift * 0.5},86 ${20 + shift},77 ${shift},69 C ${-20 + shift},77 ${-38 + shift * 0.5},86 -46,102 C -52,116 -53,130 -55,146 Z`} />
      {([-1, 1] as const).map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <Ink d="M 12,63 C 30,68 44,80 52,98" w={2.6} color={HAIR_LIGHT} />
          <Ink d="M 24,56 C 42,62 55,78 59,96" w={2.2} color={HAIR_LIGHT} />
        </g>
      ))}
      {/* red in the parting (convention) */}
      <Ink d={`M ${shift},69 Q ${shift * 0.7},60 ${shift * 0.35},52`} w={4.6} color={SINDOOR} />

      {/* the end of the sari lightly over the back of the head */}
      <g transform={`translate(${-turn * 3} 0)`}>
        <Cel {...SILK} line={2.6} d="M -76,214 C -96,110 -68,28 0,28 C 68,28 96,110 76,214 L 66,208 C 82,120 58,50 0,50 C -58,50 -82,120 -66,208 Z" />
        <Border w={8} d="M -67,205 C -81,120 -57,51 0,51 C 57,51 81,120 67,205" />
        <Ink d="M -56,52 C -34,35 -8,34 8,35" w={3} color={SILK_LIGHT} />
      </g>

      {/* gold earrings: a stud and a small bell */}
      {([-1, 1] as const).map((s) => {
        const x = s * (57 - Math.max(0, s * turn) * 13) - turn * 4;
        // the earring on the far side of a turn is hidden behind the face
        if (s * turn > 0.6) return null;
        return (
          <g key={s}>
            <Bead x={x} y={153} r={5} />
            <Cel {...GOLD} line={2} d={`M ${x},160 C ${x + 8},161 ${x + 10},170 ${x + 10},175 Q ${x},179 ${x - 10},175 C ${x - 10},170 ${x - 8},161 ${x},160 Z`} />
            {[-6, 0, 6].map((dx) => <Bead key={dx} x={x + dx} y={181 - Math.abs(dx) / 4} r={2.6} />)}
          </g>
        );
      })}
    </g>
  );
};

export type SitaProps = {
  pose?: Pose;
  expression?: Expression;
  blink?: number;
  /** -1..1, head and shoulders turn towards screen left or right. */
  turn?: number;
  /** 0..1, a slow chest rise and fall. */
  breath?: number;
};

export const Sita: React.FC<SitaProps> = ({
  pose = SITA_POSES.stand, expression = SITA_EXPRESSIONS.calm, blink = 0, turn = 0, breath = 0,
}) => {
  const lift = -breath * 2.5;
  /** The chest narrows a little as the shoulders turn. */
  const swivel = `scale(${1 - Math.abs(turn) * 0.07} 1)`;
  return (
    <g>
      <g transform={`translate(0 ${pose.bob * 0.4}) scale(0.88 1)`}>
        <Leg side={-1} step={pose.leftStep} skin={SKIN} />
        <Leg side={1} step={pose.rightStep} skin={SKIN} />
      </g>
      <g transform={`translate(0 ${pose.bob * 0.4})`}>
        <Anklet side={-1} step={pose.leftStep} />
        <Anklet side={1} step={pose.rightStep} />
      </g>
      <g transform={`translate(0 ${pose.bob})`}>
        <g transform={`translate(${-turn * 3} ${lift})`}>
          <g transform={BODY}><BackDrape /></g>
          <g transform={`rotate(${pose.headTilt} 0 205)`}><BackHair /></g>
        </g>
      </g>
      {/* the hem stays near the ground while the body bobs */}
      <g transform={`translate(0 ${pose.bob * 0.5})`}>
        <g transform={BODY}><Skirt leftStep={pose.leftStep} rightStep={pose.rightStep} /></g>
      </g>
      <g transform={`translate(0 ${pose.bob})`}>
        <g transform={`translate(0 ${lift}) ${swivel}`}>
          <g transform={BODY}>
            <Blouse />
            <Pallu />
          </g>
        </g>
        <g transform={BODY}><WaistBand /></g>
        <g transform={`translate(0 ${lift})`}>
          {/* neck and round neckline */}
          <path d="M -17,178 C -17,206 -18,216 -27,230 Q 0,270 27,230 C 18,216 17,206 17,178 Z" fill={SKIN.fill} />
          <path d="M -17,182 Q ${0},228 17,182 L 17,204 Q 0,232 -17,204 Z" fill={SKIN.shade} />
          <Ink d="M -17,178 C -17,206 -18,216 -26,229" />
          <Ink d="M 17,178 C 17,206 18,216 26,229" />
          <GoldLine d="M -27,230 Q 0,270 27,230" w={3} />
          <g transform={`translate(${turn * 3} 0)`}><Necklaces /></g>
        </g>
        <g transform={`translate(0 ${lift}) ${swivel}`}>
          <Arms side={-1} arm={pose.left} />
          <Arms side={1} arm={pose.right} />
          <g transform={BODY}><PalluShoulder /></g>
        </g>
        <g transform={`translate(0 ${lift})`}>
          <Braid />
          <g transform={`rotate(${pose.headTilt} 0 205)`}>
            <Head expression={expression} blink={blink} turn={turn} />
          </g>
        </g>
      </g>
    </g>
  );
};
