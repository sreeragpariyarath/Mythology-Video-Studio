import { Easing, interpolate } from 'remotion';
import timings from '../../../../episodes/001-panchavati-kutiya/audio/words.json';

export const FPS = 30;

/** Cut times in seconds, in the middle of the pauses (VOICE.md). Shot n runs from CUTS[n - 1] to CUTS[n]. */
export const CUTS = [0, 5.5, 11.7, 17.8, 27.9, 33.7, 40, 47.3, 53.5, 58.5, 65.2, 69.8, 73.8];

export const startFrame = (shot: number) => Math.round(CUTS[shot - 1] * FPS);
export const shotFrames = (shot: number) => startFrame(shot + 1) - startFrame(shot);
export const EPISODE_FRAMES = Math.round(CUTS[CUTS.length - 1] * FPS);

export const wordsOf = (shot: number) => timings.captions.filter((c) => c.shot === shot);

/** The frame, counted from the start of the shot, on which a word of its narration starts. */
export const cue = (shot: number, text: string) => {
  const word = wordsOf(shot).find((w) => w.text.trim().startsWith(text));
  if (!word) throw new Error(`Shot ${shot} has no word starting "${text}"`);
  return Math.round((word.startMs / 1000) * FPS) - startFrame(shot);
};

/** 0 before frame `from`, 1 from frame `to`, eased between. */
export const ramp = (frame: number, from: number, to: number) => interpolate(frame, [from, to], [0, 1], {
  extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic),
});

/** 0..1 mouth movement while a word is spoken, from word `first` onwards. For lines a character says. */
export const talkAt = (shot: number, frame: number, first: string, last?: string) => {
  const words = wordsOf(shot);
  const from = words.findIndex((w) => w.text.trim().startsWith(first));
  const to = last ? words.findIndex((w) => w.text.trim().startsWith(last)) : words.length - 1;
  const ms = ((startFrame(shot) + frame) / FPS) * 1000;
  const word = words.slice(from, to + 1).find((w) => ms >= w.startMs && ms < w.endMs);
  return word ? Math.sin(((ms - word.startMs) / (word.endMs - word.startMs)) * Math.PI) : 0;
};
