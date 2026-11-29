import React from 'react';
import { AbsoluteFill, Audio, Sequence, useCurrentFrame } from 'remotion';
import music from '../../../../episodes/001-panchavati-kutiya/audio/music.wav';
import narration from '../../../../episodes/001-panchavati-kutiya/audio/narration-loud.wav';
import ambience from '../../../../episodes/001-panchavati-kutiya/audio/sfx/forest-ambience.wav';
import matchStrike from '../../../../episodes/001-panchavati-kutiya/audio/sfx/match-strike.wav';
import { Captions } from '../captions';
import { H, W } from '../scenery/core';
import { Shot04 } from './Shot04';
import {
  Shot01, Shot02, Shot03, Shot05, Shot06, Shot07, Shot08, Shot09, Shot10, Shot11, Shot12,
} from './Shots';
import { cue, EPISODE_FRAMES, FPS, ramp, shotFrames, startFrame, wordsOf } from './timing';

/** Build step 8: shots 1-12 on the narration, with captions and sound (SOUND.md). */

const SHOTS = [Shot01, Shot02, Shot03, Shot04, Shot05, Shot06, Shot07, Shot08, Shot09, Shot10, Shot11, Shot12];

/** Gold words of each shot (PLAN.md). */
const HIGHLIGHT = [
  ['कुछ', 'नहीं'], ['पंचवटी'], ['तुम', 'चुनो'], ['सेवक'], ['गोदावरी'], ['कमल'], ['लक्ष्मण'], ['पूजा'], ['प्रसन्न'],
  ['बस', 'यही'], ['पिताजी'],
];

/** Captions move to the sky where the usual place would hide the action. */
const CAPTION_Y: Record<number, number> = { 6: 480, 7: 520, 11: 520 };

/** Shots that fade in over the one before, where the time of day or the picture changes. The rest cut. */
const DISSOLVES = [8, 12];
const OVERLAP = 12;

const FadeIn: React.FC<{ frames: number; children: React.ReactNode }> = ({ frames, children }) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: frames ? ramp(frame, 0, frames) : 1 }}>{children}</AbsoluteFill>;
};

export const Episode001: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: '#000' }}>
    <Audio src={narration} />
    {/* made by tools/make_music.py; held back under the voice, a little fuller on the title */}
    <Audio src={music} volume={(f) => 0.75 + 0.55 * ramp(f, startFrame(12) - 15, startFrame(12) + 20)} />
    {/* forest and river, about 18 dB under the voice; trimmed and faded beforehand */}
    <Audio src={ambience} />
    {/* the lamp is struck in the pause before the rites of shot 8 */}
    <Sequence name="Match" from={startFrame(8) + cue(8, 'और') - 14}><Audio src={matchStrike} volume={0.45} /></Sequence>
    {SHOTS.map((Shot, i) => {
      const shot = i + 1;
      const hold = DISSOLVES.includes(shot + 1) ? OVERLAP : 0;
      const words = wordsOf(shot);
      return (
        <Sequence key={shot} name={`Shot ${shot}`} from={startFrame(shot)} durationInFrames={shotFrames(shot) + hold}>
          <FadeIn frames={DISSOLVES.includes(shot) ? OVERLAP : 0}>
            {/* shot 4 was made first and draws its own captions */}
            {shot === 4 ? <Shot04 sound={false} /> : <Shot />}
            {shot !== 4 && words.length > 0 && (
              <Captions words={words} offsetMs={(startFrame(shot) / FPS) * 1000} highlight={HIGHLIGHT[i]} centreY={CAPTION_Y[shot]} />
            )}
          </FadeIn>
        </Sequence>
      );
    })}
  </AbsoluteFill>
);

export const EPISODE = { fps: FPS, durationInFrames: EPISODE_FRAMES, width: W, height: H };
