import React from 'react';
import { capsule, Cel, Ink, lerp, LINE, pt, type Pt } from '../shapes';
import { circle, leafPath, type Mood, PALETTE, rand, type Tone, useTime } from './core';
import { Glow } from './Sky';

/**
 * Panchavati's leaf hut: mud walls, bamboo posts, a roof of grass and leaves.
 * Local coordinates: (0,0) is the middle of the foot of the mud platform.
 * The shape, door, windows, painted band and lamps are our design, not from the source.
 */
export type HutStage = 1 | 2 | 3 | 4;

export const HUT_COLOURS: Record<Mood, Record<'mud' | 'floor' | 'band' | 'thatch' | 'thatchOld', Tone>> = {
  day: {
    mud: ['#C98C58', '#A86F40'],
    floor: ['#B97B4A', '#955E36'],
    band: ['#A9533A', '#86402D'],
    thatch: ['#DDB85C', '#B8913E'],
    thatchOld: ['#C9A04A', '#A37E33'],
  },
  evening: {
    mud: ['#8E604A', '#6F4938'],
    floor: ['#7C5240', '#5F3D30'],
    band: ['#733C34', '#592D29'],
    thatch: ['#9A7C48', '#755C36'],
    thatchOld: ['#87693E', '#654E2F'],
  },
};

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** A bamboo pole from `a` to `b` with joint rings. */
export const Pole: React.FC<{ a: Pt; b: Pt; r?: number; mood?: Mood; line?: number; joints?: number }> = ({
  a, b, r = 13, mood = 'day', line = LINE, joints = 3,
}) => {
  const [cane, shade] = PALETTE[mood].bamboo;
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const nx = (-(b.y - a.y) / len) * r;
  const ny = ((b.x - a.x) / len) * r;
  return (
    <g>
      <Cel fill={cane} shade={shade} light={[-r * 0.4, -r * 0.35]} line={line} d={capsule(a, r, b, r * 0.85)} />
      {Array.from({ length: joints }, (_, i) => {
        const t = (i + 1) / (joints + 1);
        const x = lerp(a.x, b.x, t);
        const y = lerp(a.y, b.y, t);
        return <Ink key={i} w={line} d={`M ${x - nx},${y - ny} Q ${x + ny * 0.35},${y - nx * 0.35} ${x + nx},${y + ny}`} />;
      })}
    </g>
  );
};

/** Creeper rope wound round a joint. */
const Tie: React.FC<{ x: number; y: number; line: number }> = ({ x, y, line }) => (
  <g>
    {[-6, 3].map((d) => (
      <Ink key={d} w={line * 1.8} color="#6B4A24" d={`M ${x - 17},${y + d - 5} L ${x + 17},${y + d + 7}`} />
    ))}
    <Ink w={line} color="#6B4A24" d={`M ${x + 10},${y + 8} q 8,14 2,26`} />
  </g>
);

/** The roof narrows from the eave (t = 0) to the ridge (t = 1). */
const roofY = (t: number) => lerp(-336, -668, t);
const roofHalf = (t: number) => lerp(470, 240, t);

/** One course of thatch between heights `t0` and `t1`, covering `from`..`to` of its width (-1..1). */
const Course: React.FC<{
  t0: number; t1: number; mood: Mood; seed: number; line: number; from?: number; to?: number;
}> = ({ t0, t1, mood, seed, line, from = -1, to = 1 }) => {
  const [fill, shade] = HUT_COLOURS[mood][seed % 2 ? 'thatchOld' : 'thatch'];
  const [leaf, leafShade] = PALETTE[mood][seed % 2 ? 'leaf' : 'leafDeep'];
  const teeth = Math.max(4, Math.round((to - from) * 15));
  const at = (u: number, t: number) => pt(u * roofHalf(t), roofY(t));
  const edge = Array.from({ length: teeth * 2 + 1 }, (_, i) => {
    const p = at(lerp(from, to, i / (teeth * 2)), t0);
    return `L ${p.x},${p.y + (i % 2 ? 14 + rand(seed, i) * 20 : -6)}`;
  }).reverse().join(' ');
  const a = at(from, t1);
  const b = at(to, t1);
  const c = at(to, t0);
  const d = `M ${a.x},${a.y} Q ${(a.x + b.x) / 2},${a.y - 14} ${b.x},${b.y} L ${c.x},${c.y} ${edge} Z`;
  return (
    <g>
      <Cel fill={fill} shade={shade} light={[0, -20]} line={line} d={d} />
      {Array.from({ length: teeth * 3 }, (_, i) => {
        const u = lerp(from, to, (i + 0.3 + rand(seed + 1, i) * 0.5) / (teeth * 3));
        const low = at(u, t0 + rand(seed + 2, i) * 0.07);
        const high = at(u, lerp(t0, t1, 0.5 + rand(seed + 3, i) * 0.4));
        return <Ink key={i} w={line * 0.8} opacity={0.38} d={`M ${low.x},${low.y} L ${high.x},${high.y}`} />;
      })}
      {Array.from({ length: Math.round(teeth * 0.8) }, (_, i) => {
        const u = lerp(from, to, (i + 0.2 + rand(seed + 4, i) * 0.6) / Math.round(teeth * 0.8));
        const p = at(u * 0.97, t0 + 0.06 + rand(seed + 5, i) * 0.12);
        return (
          <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${58 + rand(seed + 6, i) * 66})`}>
            <Cel fill={leaf} shade={leafShade} light={[0, -6]} line={line * 0.7} d={leafPath(40 + rand(seed + 7, i) * 20, 12)} />
          </g>
        );
      })}
    </g>
  );
};

/** A clay lamp with a flickering flame; `x`, `y` is the foot of the bowl. */
export const Diya: React.FC<{ x: number; y: number; size?: number; lit?: number; seed?: number; line?: number }> = ({
  x, y, size = 1, lit = 1, seed = 1, line = LINE,
}) => {
  const time = useTime();
  const flicker = Math.sin(time * 11 + seed * 4) * 0.6 + Math.sin(time * 17 + seed) * 0.4;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {lit > 0 && <Glow x={0} y={-42} r={150} color="#FFC25C" opacity={0.75 * lit} pulse={0.08 * lit} />}
      <Cel
        fill="#B4603A" shade="#8E4526" light={[-5, -4]} line={line / size}
        d="M -34,-22 Q 0,-12 34,-22 L 46,-28 Q 36,2 0,0 Q -30,0 -34,-22 Z"
      />
      {lit > 0 && (
        <g transform={`translate(6 -22) rotate(${flicker * 5}) scale(${lit} ${lit * (1 + flicker * 0.1)})`}>
          <path d="M 0,2 C -16,-6 -12,-24 2,-46 C 8,-26 18,-8 0,2 Z" fill="#F7922E" />
          <path d="M 1,0 C -7,-5 -5,-15 2,-27 C 5,-15 9,-6 1,0 Z" fill="#FFF0A8" />
        </g>
      )}
    </g>
  );
};

const wallPath = (x0: number, x1: number, top: number, seed: number) => {
  const bumps = Array.from({ length: 4 }, (_, i) => {
    const a = lerp(x0, x1, i / 4);
    const b = lerp(x0, x1, (i + 1) / 4);
    return `Q ${(a + b) / 2},${top - 8 - rand(seed, i) * 22} ${b},${top + (i < 3 ? rand(seed + 1, i) * 10 : 0)}`;
  }).join(' ');
  return `M ${x0},-48 L ${x0},${top} ${bumps} L ${x1},-48 Z`;
};

const Walls: React.FC<{ stage: HutStage; rise: number; mood: Mood; lamp: number; line: number }> = ({
  stage, rise, mood, lamp, line,
}) => {
  const [mud, mudShade] = HUT_COLOURS[mood].mud;
  const cracks = (top: number) => [[-282, -96], [-168, -176], [196, -104], [286, -262], [-262, -278], [150, -268]]
    .filter(([, y]) => y > top + 24)
    .map(([x, y]) => <Ink key={x} w={line} opacity={0.32} d={`M ${x - 22},${y} q 14,9 26,1 q 8,9 20,6`} />);

  if (stage === 1 || (stage === 2 && rise < 0.5)) {
    const top = stage === 1 ? lerp(-70, -200, rise) : lerp(-200, -348, rise / 0.5);
    return (
      <g>
        <Cel fill={mud} shade={mudShade} light={[-14, 0]} line={line} d={wallPath(-325, -84, top, 3)} />
        <Cel fill={mud} shade={mudShade} light={[-14, 0]} line={line} d={wallPath(84, 325, top, 8)} />
        {cracks(top)}
        {/* the wall goes up in layers of wet mud */}
        {[-96, -146, -196, -246, -296].filter((y) => y > top + 22).map((y) => (
          <Ink key={y} w={line} opacity={0.45} d={`M -322,${y} q 60,9 119,0 t 117,1 M 87,${y + 3} q 60,-9 119,0 t 116,-2`} />
        ))}
      </g>
    );
  }

  const [band] = HUT_COLOURS[mood].band;
  return (
    <g>
      <Cel fill={mud} shade={mudShade} light={[-18, 12]} line={line} d="M -325,-48 L -325,-348 L 325,-348 L 325,-48 Z" />
      {cracks(-340)}
      {stage === 4 && (
        <g opacity={rise}>
          <path d="M -324,-92 L 324,-92 L 324,-50 L -324,-50 Z" fill={band} />
          {Array.from({ length: 17 }, (_, i) => <circle key={i} cx={-304 + i * 38} cy={-104} r={5} fill="#F1DDBA" />)}
          {[-232, 232].map((x) => (
            <g key={x}>
              <Cel fill="#3E2619" shade="#2C1A11" line={line} d={`M ${x - 46},-168 L ${x - 46},-240 Q ${x},-272 ${x + 46},-240 L ${x + 46},-168 Z`} />
              {lamp > 0 && <path d={`M ${x - 44},-170 L ${x - 44},-238 Q ${x},-268 ${x + 44},-238 L ${x + 44},-170 Z`} fill="#F2A94E" opacity={0.7 * lamp} />}
              {[-20, 6].map((dx) => <Pole key={dx} mood={mood} line={line * 0.7} r={5} joints={1} a={pt(x + dx + 7, -170)} b={pt(x + dx + 7, -252)} />)}
              <Pole mood={mood} line={line * 0.7} r={8} joints={2} a={pt(x - 54, -164)} b={pt(x + 54, -164)} />
            </g>
          ))}
        </g>
      )}
      {/* doorway */}
      <Cel fill="#3E2619" shade="#2C1A11" light={[14, 10]} line={line} d="M -84,-48 L -84,-276 Q 0,-330 84,-276 L 84,-48 Z" />
      {lamp > 0 && (
        <g opacity={lamp}>
          <path d="M -80,-50 L -80,-273 Q 0,-324 80,-273 L 80,-50 Z" fill="#C9702E" opacity={0.8} />
          <Glow x={0} y={-120} r={86} color="#FFD27A" opacity={0.9} />
        </g>
      )}
    </g>
  );
};

const Frame: React.FC<{ mood: Mood; line: number }> = ({ mood, line }) => (
  <g>
    {[-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((u) => (
      <Pole key={u} mood={mood} line={line} r={9} a={pt(u * roofHalf(0), roofY(0))} b={pt(u * roofHalf(1), roofY(1) - 14)} />
    ))}
    {[0.36, 0.7].map((t) => (
      <Pole key={t} mood={mood} line={line} r={8} joints={5} a={pt(-roofHalf(t) - 22, roofY(t))} b={pt(roofHalf(t) + 22, roofY(t))} />
    ))}
    <Pole mood={mood} line={line} r={13} joints={4} a={pt(-286, roofY(1))} b={pt(286, roofY(1))} />
    {[-1, -0.33, 0.33, 1].map((u) => <Tie key={u} x={u * roofHalf(1)} y={roofY(1)} line={line} />)}
  </g>
);

const Drop: React.FC<{ r: number; children: React.ReactNode }> = ({ r, children }) => (
  r <= 0 ? null : <g transform={`translate(0 ${(1 - r) * -90})`} opacity={clamp(r * 1.6)}>{children}</g>
);

export type HutProps = {
  /** Middle of the foot of the platform, on screen. */
  x: number;
  y: number;
  /** At 1 the finished hut is about 940 wide and 720 tall. */
  size?: number;
  /** 1 mud walls rising, 2 posts and roof frame, 3 half thatched, 4 finished. */
  stage?: HutStage;
  /** 0 to 1: how far the parts new in this stage have gone up. Animate it for growth. */
  rise?: number;
  mood?: Mood;
  /** Lamps and light at the door of the finished hut, 0 to 1. On in the evening. */
  lamp?: number;
};

export const Hut: React.FC<HutProps> = ({ x, y, size = 1, stage = 4, rise = 1, mood = 'day', lamp }) => {
  const line = LINE / size;
  const r = clamp(rise);
  const light = stage === 4 ? clamp(lamp ?? (mood === 'evening' ? 1 : 0)) : 0;
  const [floor, floorShade] = HUT_COLOURS[mood].floor;
  const postGrow = stage === 2 ? clamp(r / 0.6) : 1;
  const frameIn = stage === 2 ? clamp((r - 0.5) / 0.5) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <ellipse cx={0} cy={0} rx={480} ry={34} fill="#000" opacity={0.16} />
      {/* levelled mud platform */}
      <Cel
        fill={floor} shade={floorShade} light={[0, -18]} line={line}
        d="M -408,0 Q -404,-52 -372,-58 L 372,-58 Q 404,-52 408,0 Q 0,14 -408,0 Z"
      />
      <Walls stage={stage} rise={r} mood={mood} lamp={light} line={line} />
      {stage >= 2 && (stage < 4 || r < 1) && <Drop r={frameIn}><Frame mood={mood} line={line} /></Drop>}
      {stage >= 2 && [-352, -112, 112, 352].map((px) => (
        <g key={px} opacity={postGrow > 0 ? 1 : 0}>
          <Pole mood={mood} line={line} r={15} joints={4} a={pt(px, -44)} b={pt(px, lerp(-90, -364, postGrow))} />
          {frameIn >= 1 && <Tie x={px} y={-348} line={line} />}
        </g>
      ))}
      {stage >= 2 && (
        <Drop r={frameIn}>
          <Pole mood={mood} line={line} r={13} joints={6} a={pt(-432, -356)} b={pt(432, -356)} />
          {[-352, -112, 112, 352].map((px) => <Tie key={px} x={px} y={-356} line={line} />)}
        </Drop>
      )}
      {stage === 3 && (
        <>
          <Drop r={clamp(r / 0.6)}><Course t0={0} t1={0.42} mood={mood} seed={2} line={line} /></Drop>
          <Drop r={clamp((r - 0.4) / 0.6)}><Course t0={0.32} t1={0.72} mood={mood} seed={5} line={line} to={0.15} /></Drop>
        </>
      )}
      {stage === 4 && (
        <>
          <Course t0={0} t1={0.42} mood={mood} seed={2} line={line} />
          {r < 0.5 && <Course t0={0.32} t1={0.72} mood={mood} seed={5} line={line} to={0.15} />}
          <Drop r={clamp(r / 0.5)}><Course t0={0.32} t1={0.72} mood={mood} seed={5} line={line} /></Drop>
          <Drop r={clamp((r - 0.3) / 0.5)}><Course t0={0.62} t1={1} mood={mood} seed={8} line={line} /></Drop>
          <Drop r={clamp((r - 0.6) / 0.4)}>
            <Course t0={0.94} t1={1.14} mood={mood} seed={11} line={line} />
            <Pole mood={mood} line={line} r={11} joints={5} a={pt(-282, roofY(1.07))} b={pt(282, roofY(1.07))} />
            {[-216, -72, 72, 216].map((px) => <Tie key={px} x={px} y={roofY(1.07)} line={line} />)}
          </Drop>
          {/* rolled mat above the door */}
          <Cel fill="#D2B46A" shade="#AC9048" line={line} d={capsule(pt(-78, -296), 14, pt(78, -296), 14)} />
          {[-46, 46].map((px) => <Ink key={px} w={line * 1.6} color="#6B4A24" d={`M ${px},-318 L ${px},-282`} />)}
        </>
      )}
      {/* door step */}
      <Cel fill={floor} shade={floorShade} light={[0, -10]} line={line} d="M -118,4 Q -112,-28 -92,-30 L 92,-30 Q 112,-28 118,4 Q 0,14 -118,4 Z" />
      {stage === 4 && (
        <g opacity={r}>
          {light > 0 && <Glow x={0} y={-90} r={330} color="#FFB64E" opacity={0.5 * light} />}
          {[-176, 176].map((px, i) => <Diya key={px} x={px} y={-40} lit={light} seed={i + 1} line={line} />)}
        </g>
      )}
      {/* fresh lumps of mud waiting on the platform */}
      {stage === 1 && [-366, 362].map((px) => (
        <Cel
          key={px} fill={HUT_COLOURS[mood].mud[0]} shade={HUT_COLOURS[mood].mud[1]} line={line}
          d={[circle(px - 14, -62, 18), circle(px + 14, -60, 15), circle(px, -80, 15)]}
        />
      ))}
    </g>
  );
};
