import React from 'react';
import { capsule, Cel, chain, Ink, lerp, type Pt, pt } from '../shapes';
import { circle, leafPath, type Mood, PALETTE, type Tone, useTime } from './core';

const COLOURS: Record<Mood, { coat: Tone; far: Tone; pale: string; dark: string; antler: Tone }> = {
  day: { coat: ['#C98245', '#A5622F'], far: ['#9E5E30', '#834B24'], pale: '#F6E6CC', dark: '#7A4522', antler: ['#B99A6C', '#8F7249'] },
  evening: { coat: ['#9E603E', '#7B452E'], far: ['#744430', '#5C3325'], pale: '#DCC2AE', dark: '#573020', antler: ['#917256', '#6C503C'] },
};

const SPOTS: Array<[number, number, number]> = [
  [-112, -168, 5], [-92, -184, 6], [-96, -148, 4.5], [-68, -170, 5], [-72, -136, 4], [-46, -187, 5.5],
  [-42, -152, 4.5], [-20, -174, 5], [-14, -139, 3.5], [4, -186, 4.5], [12, -156, 5], [34, -176, 4],
  [38, -145, 3.5], [-112, -130, 4], [56, -168, 3.5],
];

export type DeerProps = {
  /** Middle of the body on the ground, between the feet. */
  x: number; y: number; size?: number; mood?: Mood;
  /** Face towards screen left. */
  flip?: boolean;
  /** 0 head up, 1 muzzle at the level of the feet. Animate to lower the head. */
  drink?: number;
  antlers?: boolean;
  /** Rings on the water where the muzzle touches, when drinking. */
  ripples?: boolean;
  seed?: number;
};

/** A spotted deer in side view. Its ears and tail flick; it breathes and, when drinking, sips. */
export const Deer: React.FC<DeerProps> = ({
  x, y, size = 1, mood = 'day', flip = false, drink = 0, antlers = false, ripples = true, seed = 1,
}) => {
  const time = useTime();
  const c = COLOURS[mood];
  const line = 3 / size;
  const phase = seed * 2.3;
  /** A short quick movement now and then. */
  const flick = (every: number) => Math.max(0, Math.sin((time * Math.PI * 2) / every + phase) - 0.9) * 10;
  const nod = Math.sin(time * (drink > 0.8 ? 4.2 : 1.1) + phase) * (drink > 0.8 ? 3 : 4);
  // the head travels on a curve that passes in front of the chest
  const bend = (a: number, b: number, d: number) => lerp(lerp(a, b, drink), lerp(b, d, drink), drink);
  const head = pt(bend(114, 196, 152), bend(-250, -170, -50) + nod);
  const tilt = lerp(14, 66, drink);
  const root = pt(52, -152);
  const mid = pt(lerp(root.x, head.x, 0.5) + lerp(-4, 18, drink), lerp(root.y, head.y, 0.5) - lerp(0, 22, drink));
  const neck = chain([[root, 40], [mid, 22], [head, 18]]);

  const hoof = (points: Array<[Pt, number]>, key: string) => {
    const foot = points[points.length - 1][0];
    return <Cel key={key} fill="#4A2F20" shade="#32200F" line={line * 0.7} light={[-3, -2]} d={`M ${foot.x - 6},${foot.y - 6} L ${foot.x + 7},${foot.y - 6} L ${foot.x + 13},${foot.y + 8} L ${foot.x - 7},${foot.y + 8} Z`} />;
  };
  const front = (dx: number): Array<[Pt, number]> => [
    [pt(50 + dx, -138), 25], [pt(56 + dx, -82), 9], [pt(54 + dx * 1.3, -42), 6.5], [pt(56 + dx * 1.4, -8), 5.5],
  ];
  const back = (dx: number): Array<[Pt, number]> => [
    [pt(-80 + dx, -146), 34], [pt(-62 + dx, -100), 17], [pt(-100 + dx * 1.2, -64), 8], [pt(-88 + dx * 1.3, -8), 5.5],
  ];
  const farLeg = (points: Array<[Pt, number]>, key: string) => (
    <g key={key}>
      <Cel fill={c.far[0]} shade={c.far[1]} line={line} light={[-4, -2]} d={chain(points)} />
      {hoof(points, key)}
    </g>
  );
  const ear = (angle: number, tone: Tone) => (
    <g transform={`translate(-2 -12) rotate(${angle})`}>
      <Cel fill={tone[0]} shade={tone[1]} line={line * 0.9} light={[-3, -3]} d={leafPath(46, 15)} />
      <path d={leafPath(36, 7)} transform="translate(5 0)" fill={c.pale} opacity={0.75} />
    </g>
  );
  const antler = (dx: number, tone: Tone) => (
    <g transform={`translate(${dx} 0)`}>
      <Cel
        fill={tone[0]} shade={tone[1]} line={line * 0.9} light={[-2, -2]}
        d={[
          ...chain([[pt(6, -14), 6.5], [pt(-16, -56), 5], [pt(-22, -98), 3.8], [pt(-6, -128), 1.8]]),
          capsule(pt(2, -24), 4.5, pt(30, -52), 1.8),
          capsule(pt(-20, -82), 4, pt(-48, -112), 1.8),
        ]}
      />
    </g>
  );

  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -size : size} ${size})`}>
      <ellipse cx={-10} cy={6} rx={140} ry={15} fill="#000" opacity={0.16} />
      {ripples && drink > 0.9 && [0, 1].map((i) => {
        const spread = (time * 0.7 + i / 2) % 1;
        return (
          <ellipse
            key={i} cx={head.x + 22} cy={8} rx={14 + spread * 60} ry={4 + spread * 13}
            fill="none" stroke={PALETTE[mood].glint} strokeWidth={3.5} opacity={0.85 * (1 - spread)}
          />
        );
      })}
      {farLeg(back(40), 'back-far')}
      {farLeg(front(30), 'front-far')}
      {/* far ear and antler, behind the head */}
      <g transform={`translate(${head.x} ${head.y}) rotate(${tilt})`}>
        {antlers && antler(18, c.far)}
        {ear(-72 - flick(3.7) * 12, c.far)}
      </g>
      {/* tail */}
      <g transform={`rotate(${flick(2.9) * 26} -118 -164)`}>
        <Cel fill={c.coat[0]} shade={c.coat[1]} line={line} light={[-3, -4]} d="M -114,-176 C -140,-170 -150,-146 -144,-120 C -132,-126 -118,-142 -108,-154 Z" />
        <path d="M -144,-122 C -143,-140 -134,-152 -122,-160 C -122,-144 -130,-130 -144,-122 Z" fill={c.pale} />
      </g>
      {/* body, neck and near legs in one outline */}
      <g>
        <Cel
          fill={c.coat[0]} shade={c.coat[1]} line={line} light={[-6, -12]}
          d={[
            'M -124,-152 C -126,-190 -88,-204 -50,-196 C -14,-188 20,-194 52,-192 C 88,-186 102,-158 92,-132 C 82,-108 50,-104 26,-104 C -8,-98 -40,-102 -62,-110 C -100,-104 -122,-124 -124,-152 Z',
            ...neck, ...chain(back(0)), ...chain(front(0)),
          ]}
        />
      </g>
      <path d="M -66,-114 C -40,-122 4,-118 30,-122 C 52,-126 70,-124 80,-122 C 66,-108 44,-107 26,-107 C -8,-101 -38,-105 -66,-114 Z" fill={c.pale} opacity={0.55} />
      <Ink w={6} color={c.dark} opacity={0.65} d="M -104,-188 C -70,-200 -40,-188 -10,-185 C 20,-184 40,-188 58,-183" />
      {SPOTS.map(([sx, sy, r]) => <path key={`${sx}${sy}`} d={circle(sx, sy, r)} fill={c.pale} opacity={0.9} />)}
      <Ink w={line * 0.7} opacity={0.45} d="M -52,-118 C -48,-146 -62,-172 -88,-178 M 40,-112 C 34,-132 38,-150 50,-162" />
      {hoof(back(0), 'back-near')}
      {hoof(front(0), 'front-near')}
      <g transform={`translate(${head.x} ${head.y}) rotate(${tilt})`}>
        <Cel
          fill={c.coat[0]} shade={c.coat[1]} line={line} light={[-3, -7]}
          d={[capsule(pt(0, 0), 23, pt(30, 4), 17), capsule(pt(30, 4), 17, pt(58, 9), 10)]}
        />
        {/* covers the outline where the neck runs into the head */}
        <circle cx={-3} cy={2} r={17} fill={c.coat[0]} />
        <path d="M 22,16 C 36,22 52,22 62,15 C 56,6 40,6 22,16 Z" fill={c.pale} opacity={0.85} />
        <path d="M 58,0 C 68,0 72,8 68,13 C 62,14 57,9 58,0 Z" fill="#33200F" />
        <path d={circle(18, -4, 5.4)} fill="#24150E" />
        <path d={circle(16, -6, 1.7)} fill="#FFF6E6" />
        <Ink w={line * 0.7} d="M 9,-12 Q 18,-16 27,-9" />
        <Ink w={line * 0.7} opacity={0.6} d="M 44,15 Q 54,17 63,13" />
        {antlers && antler(0, c.antler)}
        {ear(-132 + flick(4.3) * 14, c.coat)}
      </g>
    </g>
  );
};
