import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import narration from '../../../../episodes/001-panchavati-kutiya/audio/narration.wav';
import timings from '../../../../episodes/001-panchavati-kutiya/audio/words.json';
import { Captions } from '../captions';
import { EXPRESSIONS, mixExpression } from '../face';
import { Lakshmana } from '../lakshmana/Lakshmana';
import { blinkAt, mixPose, POSES } from '../lakshmana/poses';
import { FallingLeaves } from '../scenery/Air';
import { Forest } from '../scenery/Forest';
import { SITA_EXPRESSIONS, SITA_POSES } from '../sita/poses';
import { Sita, SITA_SCALE } from '../sita/Sita';

/**
 * Step 6 test: shot 4 with narration and captions. Times below are seconds of the narration,
 * matched to words.json.
 */
const START_MS = 17800;
export const SHOT04_FRAMES = 300;

const WORDS = timings.captions.filter((c) => c.shot === 4);
/** The words Lakshmana speaks, from "सौ" onwards; the narrator voices them. */
const SPOKEN = WORDS.filter((w) => w.startMs >= 21800);

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) } as const;

/** Places a figure: `focusY` (character units) lands on screen height `screenY`. */
const Place: React.FC<{ x: number; screenY: number; focusY: number; zoom: number; children: React.ReactNode }> = ({
  x, screenY, focusY, zoom, children,
}) => (
  <g transform={`translate(${x} ${screenY}) scale(${zoom}) translate(0 ${-focusY})`}>{children}</g>
);

const Layer: React.FC<{ zoom: number; blur?: number; children: React.ReactNode }> = ({ zoom, blur = 0, children }) => (
  <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '45% 38%', filter: blur ? `blur(${blur}px)` : undefined }}>
    {children}
  </AbsoluteFill>
);

/** `sound` is off inside the whole episode, which plays the narration once. */
export const Shot04: React.FC<{ sound?: boolean }> = ({ sound = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame / fps;
  const nowMs = START_MS + time * 1000;
  const t = nowMs / 1000;
  const push = interpolate(frame, [0, SHOT04_FRAMES], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });

  // हाथ जोड़े: the hands rise and meet as the words are spoken.
  const fold = interpolate(t, [18.35, 19.65], [0, 1], ease);
  // A small bow on सेवक हूँ, released before जगह आप चुनिए.
  const bow = interpolate(t, [24.5, 25.15, 25.9, 26.5], [0, 1, 1, 0.25], ease);
  const pose = mixPose(POSES.stand, POSES.foldedHands, fold);
  const lakshmanaPose = { ...pose, headTilt: pose.headTilt + bow * 4.5, bob: bow * 7 };

  const word = SPOKEN.find((w) => nowMs >= w.startMs && nowMs < w.endMs);
  const talk = word ? Math.sin(((nowMs - word.startMs) / (word.endMs - word.startMs)) * Math.PI) : 0;
  const smile = interpolate(t, [24.7, 25.4], [0, 0.8], ease);
  const face = mixExpression(EXPRESSIONS.devoted, EXPRESSIONS.softSmile, smile);
  const expression = {
    ...face,
    mouthOpen: face.mouthOpen + talk * 0.42,
    // lowered eyes during the bow
    eyeOpen: face.eyeOpen - bow * 0.16,
  };

  // Sita turns to watch him, and is gladdened by his answer.
  const turn = interpolate(t, [20.3, 21.5], [-0.15, -0.65], ease);
  const sitaGlad = interpolate(t, [25.2, 26.2], [0, 0.75], ease);

  return (
    <AbsoluteFill style={{ backgroundColor: '#173B45' }}>
      {sound && <Audio src={narration} trimBefore={Math.round((START_MS / 1000) * fps)} />}
      {/* the forest of shot 2, closer and out of focus */}
      <Layer zoom={1.18 + push * 0.04} blur={6}><Forest push={0.4} leaves={false} /></Layer>
      <Layer zoom={1 + push * 0.06} blur={2.2}>
        <svg width="100%" height="100%" viewBox="0 0 1080 1920">
          <Place x={835} screenY={700} focusY={140} zoom={2.15 * SITA_SCALE}>
            <Sita
              pose={{ ...SITA_POSES.look, headTilt: interpolate(t, [20.3, 21.5], [0, 4], ease) }}
              expression={mixExpression(SITA_EXPRESSIONS.calm, SITA_EXPRESSIONS.glad, sitaGlad)}
              turn={turn}
              blink={blinkAt(frame, [27, 121, 214, 280])}
              breath={(Math.sin(time * Math.PI * 0.6 + 2) + 1) / 2}
            />
          </Place>
        </svg>
      </Layer>
      <Layer zoom={1 + push * 0.13}>
        <svg width="100%" height="100%" viewBox="0 0 1080 1920">
          <Place x={405} screenY={715} focusY={190} zoom={3.0}>
            <Lakshmana
              pose={lakshmanaPose}
              expression={expression}
              blink={blinkAt(frame, [68, 106, 172, 256])}
              breath={(Math.sin(time * Math.PI * 0.75) + 1) / 2}
            />
          </Place>
        </svg>
      </Layer>
      <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{ position: 'absolute' }}><FallingLeaves count={4} /></svg>
      <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(20,12,6,0) 62%, rgba(20,12,6,0.55) 100%)' }} />
      <Captions words={WORDS} offsetMs={START_MS} highlight={['सेवक']} />
    </AbsoluteFill>
  );
};
