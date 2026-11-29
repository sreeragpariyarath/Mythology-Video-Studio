import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EXPRESSIONS, mixExpression } from '../face';
import { Lakshmana } from '../lakshmana/Lakshmana';
import { blinkAt, mixPose, POSES } from '../lakshmana/poses';
import { Embrace } from '../rama/Embrace';
import { LAKSHMANA_SCALE, Rama } from '../rama/Rama';
import { RAMA_EXPRESSIONS, RAMA_POSES } from '../rama/poses';
import { FallingPetals } from '../scenery/Air';
import { Layer } from '../scenery/core';
import { Forest } from '../scenery/Forest';
import { BuildingSite, FinishedHut } from '../scenery/Settings';
import { SITA_EXPRESSIONS, SITA_POSES } from '../sita/poses';
import { Sita, SITA_SCALE } from '../sita/Sita';
import { ClaspCloseUp, OpenHandsCloseUp, TyingCloseUp } from './CloseUps';
import { ArrivalShot } from './Shot02';
import { RiverShot } from './Shot06';
import { OfferingShot } from './Shot08';
import { TitleCard } from './TitleCard';
import { cue, ramp, shotFrames, talkAt } from './timing';

/**
 * The shots of episode 001, each driven by the frame counted from its own start and by the
 * narration's word times. Shot 4 is Shot04.tsx.
 */

const breathe = (frame: number, offset = 0) => (Math.sin(frame / 14 + offset) + 1) / 2;

/** Places a figure: `focusY` (character units) lands on screen height `screenY`. */
const Place: React.FC<{ x: number; screenY?: number; focusY?: number; zoom: number; children: React.ReactNode }> = ({
  x, screenY = 1700, focusY = 1000, zoom, children,
}) => <g transform={`translate(${x} ${screenY}) scale(${zoom}) translate(0 ${-focusY})`}>{children}</g>;

/** A whole screen scaled about a point, optionally out of focus. */
const Camera: React.FC<{ zoom: number; origin?: string; blur?: number; turn?: number; children: React.ReactNode }> = ({
  zoom, origin = '50% 50%', blur = 0, turn = 0, children,
}) => (
  <AbsoluteFill style={{ transform: `scale(${zoom}) rotate(${turn}deg)`, transformOrigin: origin, filter: blur ? `blur(${blur}px)` : undefined }}>
    {children}
  </AbsoluteFill>
);

const through = (frame: number, shot: number) => frame / (shotFrames(shot) - 1);

export const Shot01: React.FC = () => {
  const frame = useCurrentFrame();
  return <OpenHandsCloseUp push={through(frame, 1)} />;
};

export const Shot02: React.FC = () => {
  const frame = useCurrentFrame();
  return <ArrivalShot walk={through(frame, 2)} />;
};

/** Rama turns to Lakshmana and asks him to choose. */
export const Shot03: React.FC = () => {
  const frame = useCurrentFrame();
  const p = through(frame, 3);
  const asks = cue(3, 'लक्ष्मण');
  const turn = ramp(frame, asks - 24, asks + 6);
  const talk = talkAt(3, frame, 'लक्ष्मण');
  const face = RAMA_EXPRESSIONS.warmSmile;
  return (
    <AbsoluteFill>
      <Camera zoom={1.18 + p * 0.04} origin="45% 38%" blur={6}><Forest push={0.4} leaves={false} /></Camera>
      <Camera zoom={1 + p * 0.07} origin="50% 40%">
        <Layer>
          <Place x={815} screenY={760} focusY={170} zoom={1.65 * LAKSHMANA_SCALE}>
            <Lakshmana
              pose={{ ...POSES.stand, headTilt: -4 * turn }}
              expression={mixExpression(EXPRESSIONS.devoted, EXPRESSIONS.softSmile, ramp(frame, asks, asks + 20))}
              blink={blinkAt(frame, [52, 131])} breath={breathe(frame, 2)}
            />
          </Place>
          <Place x={330} screenY={760} focusY={170} zoom={1.8}>
            <Rama
              pose={{ ...RAMA_POSES.stand, headTilt: 3 * turn }} turn={0.75 * turn}
              expression={{ ...face, mouthOpen: face.mouthOpen * 0.4 + talk * 0.4 }}
              blink={blinkAt(frame, [30, 108, 164])} breath={breathe(frame)}
            />
          </Place>
        </Layer>
      </Camera>
    </AbsoluteFill>
  );
};

/** The hand close-up, then Rama points to the place by the river. */
export const Shot05: React.FC = () => {
  const frame = useCurrentFrame();
  const cut = cue(5, 'और') - 4;
  if (frame < cut) return <ClaspCloseUp meet={ramp(frame, 8, cue(5, 'थामा'))} />;
  const point = ramp(frame, cue(5, 'गोदावरी') - 8, cue(5, 'पास') + 4);
  const p = (frame - cut) / (shotFrames(5) - cut);
  return (
    <AbsoluteFill>
      <Camera zoom={1.12 + p * 0.06} origin="70% 55%" blur={4}><RiverShot pan={0.15 + p * 0.1} /></Camera>
      <Layer>
        <Place x={180} screenY={760} focusY={170} zoom={1.3 * LAKSHMANA_SCALE}>
          <Lakshmana
            pose={{ ...POSES.stand, headTilt: 4 * point }} expression={EXPRESSIONS.softSmile}
            blink={blinkAt(frame, [cut + 34])} breath={breathe(frame, 2)}
          />
        </Place>
        <Place x={500} screenY={760} focusY={170} zoom={1.5}>
          <Rama
            pose={mixPose(RAMA_POSES.stand, RAMA_POSES.point, point)} turn={0.7 * point}
            expression={RAMA_EXPRESSIONS.warmSmile} blink={blinkAt(frame, [cut + 18, cut + 70])} breath={breathe(frame)}
          />
        </Place>
      </Layer>
    </AbsoluteFill>
  );
};

export const Shot06: React.FC = () => {
  const frame = useCurrentFrame();
  const drinks = cue(6, 'पानी');
  return <RiverShot pan={ramp(frame, 12, cue(6, 'पीने'))} drink={ramp(frame, drinks - 6, drinks + 36)} />;
};

/** Hands tie bamboo, then the hut grows as walls, posts and roof are named. */
export const Shot07: React.FC = () => {
  const frame = useCurrentFrame();
  const walls = cue(7, 'मिट्टी');
  const posts = cue(7, 'बाँस');
  const roof = cue(7, 'घास');
  const done = cue(7, 'छत');
  if (frame < walls - 4) return <TyingCloseUp pull={ramp(frame, 6, walls - 8)} />;
  const [stage, from, to] = frame < posts ? [1, walls - 4, posts - 6] as const
    : frame < roof ? [2, posts, roof - 6] as const
      : frame < done ? [3, roof, done - 2] as const
        : [4, done, done + 20] as const;
  const p = (frame - walls) / (shotFrames(7) - walls);
  return (
    <Camera zoom={1.06 + p * 0.08} origin="50% 70%">
      <BuildingSite stage={stage} rise={ramp(frame, from, to)} />
    </Camera>
  );
};

/** Lakshmana brings the lotuses and fruit, then the offering is set at the door for the rites. */
export const Shot08: React.FC = () => {
  const frame = useCurrentFrame();
  const rites = cue(8, 'और');
  const placed = ramp(frame, rites - 6, rites + 6);
  const props = { push: through(frame, 8), blink: blinkAt(frame, [44, 112, 168]), breath: breathe(frame) };
  return (
    <AbsoluteFill>
      <OfferingShot {...props} placed={false} />
      {placed > 0 && <AbsoluteFill style={{ opacity: placed }}><OfferingShot {...props} placed /></AbsoluteFill>}
    </AbsoluteFill>
  );
};

/** Rama and Sita look at the hut, then turn back, glad. */
export const Shot09: React.FC = () => {
  const frame = useCurrentFrame();
  const p = through(frame, 9);
  const look = ramp(frame, 6, cue(9, 'कुटिया'));
  const glad = ramp(frame, cue(9, 'बहुत') - 4, cue(9, 'प्रसन्न') + 6);
  return (
    <Camera zoom={1.04 + p * 0.07} origin="50% 70%">
      <FinishedHut mood="evening" moon={null}>
        <Place x={285} screenY={1660} zoom={0.64}>
          <Rama
            pose={{ ...RAMA_POSES.stand, headTilt: 2.5 }} turn={0.8 * look - 0.45 * glad}
            expression={mixExpression(RAMA_EXPRESSIONS.calm, RAMA_EXPRESSIONS.warmSmile, glad)}
            blink={blinkAt(frame, [40, 118])} breath={breathe(frame)}
          />
        </Place>
        <Place x={805} screenY={1660} zoom={0.64 * SITA_SCALE}>
          <Sita
            pose={SITA_POSES.look} turn={-0.8 * look + 0.4 * glad}
            expression={mixExpression(SITA_EXPRESSIONS.calm, SITA_EXPRESSIONS.glad, glad)}
            blink={blinkAt(frame, [58, 130])} breath={breathe(frame, 2)}
          />
        </Place>
      </FinishedHut>
    </Camera>
  );
};

/** The embrace, with a slow drift and petals. */
export const Shot10: React.FC = () => {
  const frame = useCurrentFrame();
  const p = through(frame, 10);
  const talk = talkAt(10, frame, 'देने');
  const face = RAMA_EXPRESSIONS.deeplyMoved;
  return (
    <AbsoluteFill>
      <Camera zoom={1.35 + p * 0.06} origin="50% 55%" blur={9}>
        <FinishedHut mood="evening" moon={null} petals={false} />
      </Camera>
      <Camera zoom={1 + p * 0.1} origin="50% 40%" turn={-1.2 + p * 2.4}>
        <Layer>
          <Place x={540 - 69 * 2.1} screenY={760} focusY={250} zoom={2.1}>
            <Embrace
              rama={{ ...face, mouthOpen: face.mouthOpen + talk * 0.3 }}
              blink={blinkAt(frame, [36, 104, 170])} breath={breathe(frame)}
            />
          </Place>
        </Layer>
      </Camera>
      <Layer><FallingPetals count={18} /></Layer>
    </AbsoluteFill>
  );
};

/** Pull back to the three before the hut while the moon rises. */
export const Shot11: React.FC = () => {
  const frame = useCurrentFrame();
  const p = ramp(frame, 0, shotFrames(11) - 1);
  const talk = talkAt(11, frame, 'तुम');
  const face = RAMA_EXPRESSIONS.warmSmile;
  return (
    <Camera zoom={1.4 - p * 0.4} origin="50% 78%">
      <FinishedHut mood="evening" moon={{ x: 880, y: 760 - p * 520 }}>
        <Place x={250} screenY={1650} zoom={0.55 * SITA_SCALE}>
          <Sita pose={SITA_POSES.look} turn={0.45} expression={SITA_EXPRESSIONS.glad} blink={blinkAt(frame, [48, 110])} breath={breathe(frame, 2)} />
        </Place>
        <Place x={840} screenY={1650} zoom={0.55 * LAKSHMANA_SCALE}>
          <Lakshmana pose={{ ...POSES.stand, headTilt: -3 }} expression={EXPRESSIONS.softSmile} blink={blinkAt(frame, [30, 96])} breath={breathe(frame, 4)} />
        </Place>
        <Place x={545} screenY={1700} zoom={0.55}>
          <Rama
            pose={{ ...RAMA_POSES.stand, headTilt: 2 }} turn={0.45}
            expression={{ ...face, mouthOpen: face.mouthOpen * 0.4 + talk * 0.4 }}
            blink={blinkAt(frame, [66])} breath={breathe(frame)}
          />
        </Place>
      </FinishedHut>
    </Camera>
  );
};

export const Shot12: React.FC = () => {
  const frame = useCurrentFrame();
  return <TitleCard show={ramp(frame, 6, 54)} />;
};
