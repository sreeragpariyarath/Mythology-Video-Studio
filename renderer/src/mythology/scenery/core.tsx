import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

/** Shared base for scenery: screen size, moods, colours and repeatable randomness. */
export const W = 1080;
export const H = 1920;

export type Mood = 'day' | 'evening';

/** [fill, shadow tone] */
export type Tone = readonly [string, string];

export const PALETTE = {
  day: {
    sky: ['#6FB6D9', '#A9D8E4', '#EAF2D8'],
    cloud: ['#FFFDF2', '#DCE9E4'] as Tone,
    mountainFar: ['#9DBFC4', '#86AAB4'] as Tone,
    mountainNear: ['#76A28C', '#5E8A78'] as Tone,
    leaf: ['#6E9A3E', '#4F7A2E'] as Tone,
    leafDeep: ['#4C7F45', '#356034'] as Tone,
    trunk: ['#8A5E3A', '#664227'] as Tone,
    bamboo: ['#B5B04A', '#8C8A33'] as Tone,
    ground: ['#A9B655', '#8A9A42'] as Tone,
    grass: ['#7FA23C', '#5C822C'] as Tone,
    water: ['#4FA3B5', '#37859B'] as Tone,
    glint: '#E9FBFA',
    pad: ['#5E9A55', '#437A40'] as Tone,
  },
  evening: {
    sky: ['#1E3350', '#6A5A7A', '#F0A862'],
    cloud: ['#E79A78', '#B96F70'] as Tone,
    mountainFar: ['#7A6684', '#655372'] as Tone,
    mountainNear: ['#4F5A66', '#3E4854'] as Tone,
    leaf: ['#4C6B3C', '#35502E'] as Tone,
    leafDeep: ['#2F5442', '#1F3D32'] as Tone,
    trunk: ['#664230', '#472C22'] as Tone,
    bamboo: ['#8E8240', '#69602E'] as Tone,
    ground: ['#7A7440', '#5E5A32'] as Tone,
    grass: ['#5F6E32', '#444F25'] as Tone,
    water: ['#3F5F7C', '#2E4763'] as Tone,
    glint: '#FFD79A',
    pad: ['#44704A', '#2F5238'] as Tone,
  },
};

/** A repeatable value in [0, 1) for item `i` of `seed`. Never use Math.random in a render. */
export const rand = (seed: number, i: number) => {
  const v = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** `v` wrapped into [0, span). */
export const wrap = (v: number, span: number) => ((v % span) + span) % span;

/** Seconds on the current frame (inside a Sequence: since the Sequence started). */
export const useTime = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

export const circle = (x: number, y: number, r: number) =>
  `M ${x - r},${y} a ${r},${r} 0 1 0 ${r * 2},0 a ${r},${r} 0 1 0 ${-r * 2},0 Z`;

/** A leaf shape from the stalk at (0,0) to the tip at (length,0). */
export const leafPath = (length: number, width: number) =>
  `M 0,0 C ${length * 0.25},${-width} ${length * 0.7},${-width * 0.8} ${length},0 C ${length * 0.7},${width * 0.8} ${length * 0.25},${width} 0,0 Z`;

/** An id that is safe inside url(#...). */
export const safeId = (prefix: string, raw: string) => prefix + raw.replace(/[^a-zA-Z0-9]/g, '');

/** A full-screen drawing layer in 1080x1920 coordinates. `blur` pushes it into the distance. */
export const Layer: React.FC<{ blur?: number; children: React.ReactNode }> = ({ blur = 0, children }) => (
  <svg
    width="100%" height="100%" viewBox={`0 0 ${W} ${H}`}
    style={{ position: 'absolute', inset: 0, filter: blur ? `blur(${blur}px)` : undefined }}
  >
    {children}
  </svg>
);
