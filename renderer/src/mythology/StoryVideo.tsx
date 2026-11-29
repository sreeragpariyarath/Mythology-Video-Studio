import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Captions } from './captions';
import { Fireflies, Leaves, Petals } from './effects';
import { type Camera, estimateWords, type Eye, FPS, type Shot, type Sound, type Story } from './story';

const W = 1080;
const H = 1920;
const DISSOLVE = 8;

const Track: React.FC<{ sound: Sound; loop?: boolean }> = ({ sound, loop }) => (
  <Audio src={staticFile(sound.file)} trimBefore={Math.round((sound.from ?? 0) * FPS)} volume={sound.volume ?? 1} loop={loop} />
);

/** The picture's scale and shift at progress `p` through the shot. */
const move = (camera: Camera, p: number) => {
  const t = Easing.inOut(Easing.sin)(p);
  switch (camera) {
    case 'zoom-in': return { scale: 1.02 + t * 0.12, x: 0, y: 0 };
    case 'zoom-out': return { scale: 1.14 - t * 0.12, x: 0, y: 0 };
    case 'pan-left': return { scale: 1.14, x: -60 + t * 120, y: 0 };
    case 'pan-right': return { scale: 1.14, x: 60 - t * 120, y: 0 };
    case 'pan-up': return { scale: 1.14, x: 0, y: -90 + t * 180 };
    default: return { scale: 1.02, x: 0, y: 0 };
  }
};

/** Eyelid opacity: a quick blink about every three seconds. */
const blink = (frame: number) => {
  const shape = [0.5, 1, 1, 0.7, 0.35];
  const since = (frame + 55) % 92;
  return frame > 15 && since < shape.length ? shape[since] : 0;
};

const mask = (eyes: Eye[]) => eyes
  .map((e) => `radial-gradient(ellipse ${e.rx}px ${e.ry}px at ${e.x}px ${e.y}px, #000 62%, transparent 100%)`)
  .join(', ');

const cover: React.CSSProperties = { position: 'absolute', width: W, height: H, objectFit: 'cover' };

const ShotView: React.FC<{ shot: Shot; frames: number }> = ({ shot, frames }) => {
  const frame = useCurrentFrame();
  const p = Math.min(1, frame / (frames - 1));
  const { scale, x, y } = move(shot.camera ?? 'zoom-in', p);
  const breath = Math.sin((frame / FPS) * Math.PI * 0.7);
  const [fx, fy] = shot.focus ?? [50, 35];
  const effects = new Set(shot.effects ?? []);
  const eyes = shot.eyes?.length ? mask(shot.eyes) : '';
  return (
    <AbsoluteFill style={{ backgroundColor: '#000', opacity: interpolate(frame, [0, DISSOLVE], [0, 1], { extrapolateRight: 'clamp' }) }}>
      <AbsoluteFill style={{ transform: `translate(${x}px, ${y + breath * 3}px) scale(${scale})`, transformOrigin: `${fx}% ${fy}%` }}>
        <Img src={staticFile(shot.image)} style={cover} />
        {/* only the eye areas of the closed-eye picture are shown, so nothing else shifts */}
        {shot.closedImage && eyes && (
          <Img src={staticFile(shot.closedImage)} style={{ ...cover, opacity: blink(frame), maskImage: eyes, WebkitMaskImage: eyes }} />
        )}
      </AbsoluteFill>
      {effects.has('glow') && (
        <AbsoluteFill
          style={{
            mixBlendMode: 'soft-light', opacity: 0.6 + Math.sin((frame / FPS) * 1.3) * 0.15,
            background: `radial-gradient(circle at ${88 - p * 14}% 20%, #ffd27a 0%, rgba(255,170,80,0) 55%)`,
          }}
        />
      )}
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', filter: 'blur(1.5px)' }}>
        {effects.has('fireflies') && <Fireflies />}
        {effects.has('petals') && <Petals />}
        {effects.has('leaves') && <Leaves />}
      </svg>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 38%, rgba(0,0,0,0) 55%, rgba(20,8,4,0.45) 100%)' }} />
    </AbsoluteFill>
  );
};

export const StoryVideo: React.FC<{ story: Story }> = ({ story }) => {
  let from = 0;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {story.music && <Track sound={story.music} loop />}
      {story.ambience && <Track sound={story.ambience} loop />}
      {story.shots.map((shot) => {
        const frames = Math.round(shot.seconds * FPS);
        const start = from;
        from += frames;
        return (
          <Sequence key={shot.id} name={`Shot ${shot.id}`} from={start} durationInFrames={frames}>
            <ShotView shot={shot} frames={frames} />
            <Captions words={shot.words ?? estimateWords(shot)} offsetMs={0} highlight={shot.highlight} centreY={shot.captionY ?? 1560} />
            {shot.voice && <Track sound={shot.voice} />}
            {shot.sounds?.map((sound) => (
              <Sequence key={`${sound.file}${sound.at}`} from={Math.round((sound.at ?? 0) * FPS)}><Track sound={sound} /></Sequence>
            ))}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
