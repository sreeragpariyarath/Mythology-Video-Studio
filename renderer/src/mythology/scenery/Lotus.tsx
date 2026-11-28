import React from 'react';
import { Cel, Ink } from '../shapes';
import { type Mood, PALETTE, rand, type Tone, useTime } from './core';

const PINK: Tone = ['#F2A0B6', '#D4708E'];
const PINK_LIGHT: Tone = ['#FBC9D4', '#E99BB0'];

const petal = (length: number, width: number) =>
  `M 0,0 C ${-width * 1.3},${-length * 0.3} ${-width * 0.7},${-length * 0.75} 0,${-length} C ${width * 0.7},${-length * 0.75} ${width * 1.3},${-length * 0.3} 0,0 Z`;

/** A floating leaf; `x`,`y` is its centre on the water. An odd `turn` mirrors it. */
export const LotusPad: React.FC<{ x: number; y: number; size?: number; mood?: Mood; turn?: number }> = ({
  x, y, size = 1, mood = 'day', turn = 0,
}) => {
  const [fill, shade] = PALETTE[mood].pad;
  return (
    <g transform={`translate(${x} ${y}) scale(${turn % 2 ? size : -size} ${size})`}>
      <Cel
        fill={fill} shade={shade} light={[-5, -6]} line={2.5 / size}
        d="M 0,0 L 64,6 C 56,22 28,28 0,28 C -40,28 -70,16 -70,0 C -70,-18 -36,-29 2,-28 C 34,-27 58,-18 64,-8 Z"
      />
      <Ink w={1.6 / size} opacity={0.45} d="M 0,0 L -54,0 M 0,0 L -34,-18 M 0,0 L -32,18 M 0,0 L 18,-21 M 0,0 L 22,20" />
    </g>
  );
};

/** A lotus bloom or bud; `x`,`y` is where it meets the water. `open` runs from 0.3 (half closed) to 1. */
export const Lotus: React.FC<{ x: number; y: number; size?: number; open?: number; bud?: boolean }> = ({
  x, y, size = 1, open = 1, bud = false,
}) => {
  const line = 2.5 / size;
  if (bud) {
    return (
      <g transform={`translate(${x} ${y}) scale(${size})`}>
        <Ink d="M 0,6 Q 8,-18 0,-36" w={line * 2.6} color="#4F7A3A" />
        <g transform="translate(0 -34)">
          <Cel fill={PINK[0]} shade={PINK[1]} line={line} light={[-6, -3]} d={petal(56, 20)} />
          <Ink w={line * 0.7} d="M -3,-2 Q -14,-24 -2,-44" />
        </g>
      </g>
    );
  }
  const ring = (angles: number[], length: number, width: number, tone: Tone) => angles.map((angle) => (
    <g key={`${angle}${length}`} transform={`rotate(${angle * open})`}>
      <Cel fill={tone[0]} shade={tone[1]} line={line} light={[-5, -3]} d={petal(length, width)} />
    </g>
  ));
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {ring([-18, 18], 70, 19, PINK)}
      {ring([-52, 52], 62, 18, PINK)}
      {ring([-76, 76], 54, 15, PINK_LIGHT)}
      {ring([-30, 30, 0], 46, 18, PINK_LIGHT)}
    </g>
  );
};

/** Pads, blooms and buds scattered on water inside a box, bobbing gently. */
export const LotusPatch: React.FC<{
  x: number; y: number; width?: number; height?: number; count?: number; size?: number; mood?: Mood; seed?: number;
}> = ({ x, y, width = 420, height = 120, count = 6, size = 0.9, mood = 'day', seed = 12 }) => {
  const time = useTime();
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const row = (i + rand(seed, i)) / count;
        // alternate left and right so that pads do not pile up
        const col = ((i % 2) + rand(seed + 1, i) * 0.8) / 2;
        const px = x + col * width;
        const py = y + row * height + Math.sin(time * 1.4 + i * 1.9) * 3;
        const s = size * (0.65 + row * 0.5);
        return (
          <g key={i}>
            <LotusPad x={px} y={py} size={s} mood={mood} turn={i} />
            {i % 3 === 0 && <Lotus x={px + 14 * s} y={py + 2} size={s} />}
            {i % 3 === 2 && <Lotus x={px + 40 * s} y={py - 4} size={s * 0.85} bud />}
          </g>
        );
      })}
    </g>
  );
};
