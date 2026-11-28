import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import narration from '../../../../episodes/001-panchavati-kutiya/audio/narration.wav';
import timings from '../../../../episodes/001-panchavati-kutiya/audio/words.json';
import { Captions } from '../captions';
import { EXPRESSIONS, mixExpression } from '../face';
import { Lakshmana } from '../lakshmana/Lakshmana';
import { blinkAt, mixPose, POSES } from '../lakshmana/poses';
import { SITA_EXPRESSIONS, SITA_POSES } from '../sita/poses';
import { Sita, SITA_SCALE } from '../sita/Sita';

/**
 * Step 6 test: shot 4 with narration and captions. Times below are seconds of the narration,
 * matched to words.json. The backdrop is a placeholder; the real setting is step 7.
 */
const START_MS = 17800;
export const SHOT04_FRAMES = 300;

const WORDS = timings.captions.filter((c) => c.shot === 4);
/** The words Lakshmana speaks, from "सौ" onwards; the narrator voices them. */
const SPOKEN = WORDS.filter((w) => w.startMs >= 21800);

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = { ...clamp, easing: Easing.inOut(Easing.cubic) } as const;

const Backdrop: React.FC<{ time: number }> = ({ time }) => (
  <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
    <defs>
      <linearGradient id="evening" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#173B45" />
        <stop offset="0.45" stopColor="#5E7F66" />
        <stop offset="0.72" stopColor="#E3B66A" />
        <stop offset="1" stopColor="#6E5A32" />
      </linearGradient>
      <radialGradient id="sun">
        <stop offset="0" stopColor="#FFE9A8" stopOpacity="0.95" />
        <stop offset="1" stopColor="#FFE9A8" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="1080" height="1920" fill="url(#evening)" />
    <circle cx={800} cy={620} r={520} fill="url(#sun)" opacity={0.75 + Math.sin(time * 1.3) * 0.08} />
    <g style={{ filter: 'blur(7px)' }}>
      {[[40, 360, 280, 34], [250, 640, 150, 22], [930, 300, 250, 30], [1070, 700, 200, 26], [660, 880, 110, 16]].map(([x, y, r, w], i) => {
        const sway = Math.sin(time * 0.9 + i * 1.7) * 7;
        return (
          <g key={x} fill={i % 2 ? '#2E5446' : '#1E4038'}>
            <rect x={x - w / 2} y={y} width={w} height={1400 - y} />
            <g transform={`translate(${sway} 0)`}>
              <circle cx={x} cy={y} r={r} />
              <circle cx={x - r * 0.7} cy={y + r * 0.45} r={r * 0.6} />
              <circle cx={x + r * 0.7} cy={y + r * 0.35} r={r * 0.65} />
            </g>
          </g>
        );
      })}
      <path d="M 0,1230 Q 540,1130 1080,1250 L 1080,1920 L 0,1920 Z" fill="#6B6A3E" />
      <path d="M 0,1450 Q 540,1350 1080,1480 L 1080,1920 L 0,1920 Z" fill="#4B4A29" />
    </g>
  </svg>
);

/** Small lights drifting upwards, and a few leaves falling. Positions come from the index, so renders repeat exactly. */
const Air: React.FC<{ time: number }> = ({ time }) => (
  <svg width="100%" height="100%" viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
    {Array.from({ length: 22 }, (_, i) => {
      const x = (i * 397) % 1080 + Math.sin(time * 0.8 + i) * 26;
      const y = 1500 - (((i * 211) % 1400 + time * (24 + (i % 5) * 7)) % 1400);
      return <circle key={i} cx={x} cy={y} r={3 + (i % 3) * 1.6} fill="#FFE7A0" opacity={0.28 + Math.sin(time * 2 + i * 2.3) * 0.2} />;
    })}
    {[[140, 0, 1], [760, 620, 0.8], [960, 260, 1.15], [420, 1050, 0.7]].map(([x, start, size], i) => {
      const y = ((start + time * 105 * size) % 1500) - 100;
      return (
        <path
          key={x}
          transform={`translate(${x + Math.sin(time * 1.4 + i * 2) * 60} ${y}) rotate(${time * 55 + i * 80}) scale(${size} ${size * (0.45 + Math.abs(Math.sin(time * 2 + i)) * 0.55)})`}
          d="M -26,0 C -10,-18 12,-16 28,0 C 12,16 -10,18 -26,0 Z"
          fill={i % 2 ? '#C98B2E' : '#7E8F3C'}
          opacity={0.85}
        />
      );
    })}
  </svg>
);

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

export const Shot04: React.FC = () => {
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
      <Audio src={narration} trimBefore={Math.round((START_MS / 1000) * fps)} />
      <Layer zoom={1 + push * 0.035}><Backdrop time={time} /></Layer>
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
      <Air time={time} />
      <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(20,12,6,0) 62%, rgba(20,12,6,0.55) 100%)' }} />
      <Captions words={WORDS} offsetMs={START_MS} highlight={['सेवक']} />
    </AbsoluteFill>
  );
};
