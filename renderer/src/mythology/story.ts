import type { Word } from './captions';

/**
 * An episode is data: `episodes/<id>/story.json` plus its images and sounds. File names in it are
 * relative to the episode folder, which is passed to Remotion as the public folder.
 */
export const CAMERAS = ['zoom-in', 'zoom-out', 'pan-left', 'pan-right', 'pan-up', 'still'] as const;
export const EFFECTS = ['petals', 'leaves', 'fireflies', 'glow'] as const;

export type Camera = (typeof CAMERAS)[number];
export type Effect = (typeof EFFECTS)[number];

/** An eye area on the 1080x1920 screen: centre and radii in pixels. */
export type Eye = { x: number; y: number; rx: number; ry: number };

export type Sound = { file: string; at?: number; from?: number; volume?: number };

export type Shot = {
  id: string;
  seconds: number;
  narration?: string;
  highlight?: string[];
  /** Screen height of the middle of the captions; default 1560. */
  captionY?: number;
  image: string;
  /** The same picture with the eyes closed, and where the eyes are, for blinking. */
  closedImage?: string;
  eyes?: Eye[];
  /** Point the camera moves about, as percentages of the screen; default [50, 35]. */
  focus?: [number, number];
  camera?: Camera;
  effects?: Effect[];
  /** Narration for this shot. `from` skips into a longer recording. */
  voice?: Sound;
  /** Word times in milliseconds from the start of the shot. Estimated from the narration if absent. */
  words?: Word[];
  sounds?: Sound[];
};

export type Story = {
  title: string;
  source: string;
  /** Plays across the whole episode. */
  music?: Sound;
  ambience?: Sound;
  shots: Shot[];
};

export const FPS = 30;

export const totalFrames = (story: Story) =>
  story.shots.reduce((sum, shot) => sum + Math.round(shot.seconds * FPS), 0);

/** Shares the shot's time among its words by length. A rough stand-in for measured times. */
export const estimateWords = (shot: Shot): Word[] => {
  const words = (shot.narration ?? '').split(/\s+/).filter(Boolean);
  const total = words.reduce((sum, w) => sum + w.length + 2, 0);
  const span = shot.seconds * 1000 - 600;
  let at = 200;
  return words.map((text) => {
    const startMs = Math.round(at);
    at += (span * (text.length + 2)) / total;
    return { text, startMs, endMs: Math.round(at) };
  });
};

/** Stops the render with every problem listed, before any frame is drawn. */
export const checkStory = (story: Story) => {
  const problems: string[] = [];
  if (!story.title) problems.push('"title" is missing');
  if (!story.source) problems.push('"source" is missing: every story records where it comes from');
  if (!story.shots?.length) problems.push('"shots" is empty');
  const ids = new Set<string>();
  (story.shots ?? []).forEach((shot, i) => {
    const name = `shot ${shot.id ?? i + 1}`;
    if (!shot.id || ids.has(shot.id)) problems.push(`${name}: "id" is missing or repeated`);
    ids.add(shot.id);
    if (!(shot.seconds >= 1 && shot.seconds <= 20)) problems.push(`${name}: "seconds" must be 1 to 20`);
    if (!shot.image) problems.push(`${name}: "image" is missing`);
    if (shot.camera && !CAMERAS.includes(shot.camera)) problems.push(`${name}: unknown camera "${shot.camera}"`);
    shot.effects?.filter((e) => !EFFECTS.includes(e)).forEach((e) => problems.push(`${name}: unknown effect "${e}"`));
    if (Boolean(shot.closedImage) !== Boolean(shot.eyes?.length)) problems.push(`${name}: blinking needs both "closedImage" and "eyes"`);
  });
  if (problems.length) throw new Error(`story.json:\n- ${problems.join('\n- ')}`);
};
