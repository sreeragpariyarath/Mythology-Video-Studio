import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Rama } from '../rama/Rama';
import {
  BuildingSite, Cloud, FallingLeaves, FallingPetals, Glow, GrassBundle, Layer, LotusPatch, Mountains, Pole, River, Sky,
  Tree, Ground,
} from '../scenery';
import { Ink, pt } from '../shapes';
import { ClaspedHands, CloseOpenHand, FistBack, FistFront, LAKSHMANA_SKIN, RAMA_SKIN } from './CloseUpHands';

/**
 * The three close-ups of episode 001. Each fills the screen.
 * The 0..1 settings are for animation in the assembled shot. Captions go below y = 1400.
 */

/** Scale about a screen point. */
const zoom = (k: number, x = 540, y = 960) => `translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`;

/** Shot 1: Rama's open, empty hands. `push` 0..1 is the slow push in. */
export const OpenHandsCloseUp: React.FC<{ push?: number }> = ({ push = 0 }) => (
  <AbsoluteFill style={{ background: '#1E3350' }}>
    <Layer blur={16}>
      <g transform={zoom(1 + push * 0.04)}>
        <Sky mood="evening" horizon={1300} sun={{ x: 540, y: 1000 }} />
        {/* Rama's chest, out of focus; his arms are the large ones in front */}
        <g transform="translate(540 -330) scale(2.7)">
          <Rama part="body" />
        </g>
        <rect width={1080} height={1920} fill="#1E1A2C" opacity={0.38} />
      </g>
    </Layer>
    <Layer>
      <g transform={zoom(1 + push * 0.14, 540, 1000)}>
        <Glow x={540} y={880} r={520} color="#FFC46B" opacity={0.5} />
        <g transform="translate(322 1180) rotate(-5) scale(-0.98 0.98)">
          <CloseOpenHand skin={RAMA_SKIN} light={[16, -10]} />
        </g>
        <g transform="translate(758 1180) rotate(5) scale(0.98)">
          <CloseOpenHand skin={RAMA_SKIN} />
        </g>
      </g>
    </Layer>
  </AbsoluteFill>
);

/** Shot 5, first half: Rama takes Lakshmana's hand. `meet` 0..1 brings it to rest. */
export const ClaspCloseUp: React.FC<{ meet?: number }> = ({ meet = 1 }) => (
  <AbsoluteFill>
    <Layer blur={11}>
      <Sky horizon={1000} sun={{ x: 860, y: 250 }} />
      <Cloud x={260} y={330} />
      <Mountains base={1010} height={400} peaks={3} seed={4} />
      <Mountains depth="near" base={1080} height={270} peaks={3} seed={11} />
      <Ground y={1070} curve={18} deep />
      <River top={1150} bottom={1520} />
      <LotusPatch x={80} y={1330} width={360} height={130} count={5} size={1.1} seed={23} />
      <Ground y={1530} curve={30} />
      <Tree x={-10} y={1640} size={1.7} seed={6} deep />
      <Tree x={1100} y={1620} size={1.4} kind="bamboo" seed={12} />
    </Layer>
    <Layer>
      <Glow x={540} y={1030} r={470} color="#FFF0C0" opacity={0.45} />
      <g transform={`translate(0 ${(1 - meet) * 40}) ${zoom(1.04, 540, 1030)}`}>
        <ClaspedHands />
      </g>
    </Layer>
    <Layer><FallingLeaves count={4} /></Layer>
  </AbsoluteFill>
);

const ROPE = '#8A6232';
const ROPE_LIGHT = '#B98A4E';

const Rope: React.FC<{ d: string }> = ({ d }) => (
  <g>
    <Ink d={d} w={32} />
    <Ink d={d} w={21} color={ROPE} />
    <Ink d={d} w={6} color={ROPE_LIGHT} />
  </g>
);

/** Turns of creeper over the crossing of the two poles, in the order they are wound. */
const TURNS = [
  'M 468,884 L 630,1036',
  'M 462,930 L 590,1052',
  'M 506,862 L 628,978',
  'M 622,880 L 462,1030',
  'M 626,930 L 502,1050',
];

/** Shot 7 insert: Lakshmana lashes a bamboo post to a cross pole. `pull` 0..1 draws the knot tight. */
export const TyingCloseUp: React.FC<{ pull?: number }> = ({ pull = 0.5 }) => {
  const tug = pt(pull * 46, pull * 34);
  const hand = pt(800 + tug.x, 1240 + tug.y);
  return (
    <AbsoluteFill>
      <Layer blur={12}>
        <g transform={zoom(1.35, 540, 1250)}>
          <BuildingSite stage={2} />
        </g>
        <rect width={1080} height={1920} fill="#FFF3D6" opacity={0.12} />
      </Layer>
      <Layer>
        <GrassBundle x={140} y={1860} size={1.9} />
        {/* upright post, with the left hand steadying the cross pole */}
        <Pole a={pt(548, 2020)} b={pt(542, -60)} r={64} joints={3} line={6} />
        <g transform="translate(236 958) rotate(-92)">
          <FistBack skin={LAKSHMANA_SKIN} elbow={pt(-780, -330)} />
        </g>
        <Pole a={pt(-80, 978)} b={pt(1160, 930)} r={52} joints={4} line={6} />
        <g transform="translate(236 958) rotate(-92)">
          <FistFront skin={LAKSHMANA_SKIN} light={[12, -14]} />
        </g>
        {TURNS.map((d) => <Rope key={d} d={d} />)}
        {/* loose end hanging from the knot */}
        <Rope d="M 500,1040 q -40,90 6,150 q 30,44 6,96" />
        {/* right hand drawing the other end tight */}
        <g transform={`translate(${hand.x} ${hand.y}) rotate(40) scale(-1 1)`}>
          <FistBack skin={LAKSHMANA_SKIN} elbow={pt(-420, 600)} />
        </g>
        <Rope d={`M 600,1030 Q ${690 + tug.x * 0.5},${1096 + (1 - pull) * 50} ${hand.x},${hand.y} q 150,60 150,300`} />
        <g transform={`translate(${hand.x} ${hand.y}) rotate(40) scale(-1 1)`}>
          <FistFront skin={LAKSHMANA_SKIN} light={[14, -12]} />
        </g>
      </Layer>
      <Layer><FallingPetals count={3} colours={['#C9B25A', '#8FA845']} /></Layer>
    </AbsoluteFill>
  );
};

export const CLOSEUP_SHEET = { width: 3240, height: 1920 };

/** Shots 1, 5 and 7 side by side, for approval. */
export const CloseUpSheet: React.FC = () => (
  <AbsoluteFill>
    {[<OpenHandsCloseUp push={0.5} />, <ClaspCloseUp />, <TyingCloseUp />].map((shot, i) => (
      <div key={i} style={{ position: 'absolute', left: i * 1080, top: 0, width: 1080, height: 1920, overflow: 'hidden' }}>
        {shot}
      </div>
    ))}
    {[1080, 2160].map((x) => <div key={x} style={{ position: 'absolute', left: x - 3, top: 0, width: 6, height: 1920, background: '#FFF' }} />)}
  </AbsoluteFill>
);
