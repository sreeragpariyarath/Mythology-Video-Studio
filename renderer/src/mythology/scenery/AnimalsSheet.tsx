import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { FallingLeaves, FallingPetals } from './Air';
import { Bank } from './Bank';
import { H, Layer, type Mood, W } from './core';
import { Deer } from './Deer';
import { Flowers, Grass, Ground } from './Ground';
import { LotusPatch } from './Lotus';
import { Mountains } from './Mountains';
import { Cloud, Sky } from './Sky';
import { Swan } from './Swan';
import { Tree, TreeLine } from './Trees';
import { River } from './Water';

/** Check scene for the animals: the Godavari with lotuses, swans and deer (shot 6). */
export const ANIMALS_FRAMES = 180;

/** `drink` 0..1 overrides the check clip's own timing of the nearer deer. */
export const Riverbank: React.FC<{ mood: Mood; drink?: number }> = ({ mood, drink }) => {
  const frame = useCurrentFrame();
  /** The second deer lowers its head to the water during the clip. */
  const lower = interpolate(frame, [40, 100], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const evening = mood === 'evening';
  return (
    <AbsoluteFill>
      <Layer>
        <Sky mood={mood} horizon={820} sun={evening ? { x: 230, y: 650 } : { x: 860, y: 230 }} />
        <Cloud x={230} y={250} mood={mood} />
        <Cloud x={560} y={430} size={0.6} mood={mood} speed={5} />
        <Mountains mood={mood} base={830} height={370} peaks={4} seed={2} />
        <Mountains mood={mood} depth="near" base={870} height={250} peaks={3} seed={7} />
        <Ground y={840} mood={mood} curve={20} deep />
        <TreeLine y={865} mood={mood} count={10} size={0.27} />
        <Ground y={905} mood={mood} curve={16} />
        <River top={940} bottom={1740} mood={mood} />
        <LotusPatch x={80} y={1010} width={330} height={70} count={5} size={0.6} mood={mood} seed={19} />
        <Swan x={640} y={1090} size={0.8} mood={mood} flip seed={2} />
        <Swan x={860} y={1160} size={0.95} mood={mood} flip seed={5} />
        <LotusPatch x={690} y={1260} width={300} height={90} count={4} size={0.9} mood={mood} seed={33} />
        <Swan x={720} y={1420} size={1.35} mood={mood} flip seed={1} />
        <Bank to={520} y={1285} depth={290} mood={mood} />
        <Tree x={15} y={1285} size={1.1} mood={mood} seed={6} deep />
        <Grass y={1260} spread={30} count={5} size={0.8} mood={mood} seed={41} from={40} to={400} />
        <Deer x={255} y={1312} size={0.8} mood={mood} antlers drink={0.04} seed={3} />
        <Deer x={225} y={1470} size={1.08} mood={mood} drink={drink ?? (frame === 0 ? 1 : lower)} seed={8} />
        <Flowers y={1530} spread={25} count={4} mood={mood} seed={47} from={10} to={150} />
        <LotusPatch x={170} y={1610} width={520} height={110} count={6} size={1.25} mood={mood} seed={12} />
        <Ground y={1765} mood={mood} curve={-22} tilt={26} deep />
        <Tree x={1080} y={1830} size={1.1} kind="bamboo" mood={mood} seed={5} />
        <Grass y={1800} spread={110} count={12} size={1.4} mood={mood} seed={9} />
      </Layer>
      <Layer>{evening ? <FallingPetals count={6} /> : <FallingLeaves count={4} />}</Layer>
    </AbsoluteFill>
  );
};

export const ANIMALS_SHEET = { width: W * 2, height: H };

/** Day and evening side by side. Frame 0 shows the nearer deer drinking. */
export const AnimalsSheet: React.FC = () => (
  <AbsoluteFill style={{ flexDirection: 'row' }}>
    {(['day', 'evening'] as const).map((mood) => (
      <div key={mood} style={{ position: 'relative', width: W, height: H, overflow: 'hidden' }}><Riverbank mood={mood} /></div>
    ))}
  </AbsoluteFill>
);

export const AnimalsPreview: React.FC = () => <Riverbank mood="day" />;
