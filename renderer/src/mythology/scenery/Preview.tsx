import React from 'react';
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { EXPRESSIONS } from '../face';
import { Lakshmana } from '../lakshmana/Lakshmana';
import { blinkAt } from '../lakshmana/poses';
import { FallingLeaves, FallingPetals, Fireflies } from './Air';
import { H, Layer, type Mood, useTime, W } from './core';
import { Flowers, Grass, Ground } from './Ground';
import { LotusPatch } from './Lotus';
import { Mountains } from './Mountains';
import { Cloud, Moon, Sky } from './Sky';
import { Tree, TreeLine } from './Trees';
import { River } from './Water';

/** One riverside setting built only from the shared parts, shown by day and in the evening. */
const HALF = 150;
export const SCENERY_FRAMES = HALF * 2;
/** `--props='{"sheet":true}'` puts day and evening side by side for checking the art. */
export type SceneryProps = { sheet?: boolean };

const Riverside: React.FC<{ mood: Mood }> = ({ mood }) => {
  const frame = useCurrentFrame();
  const time = useTime();
  const evening = mood === 'evening';
  const moonY = interpolate(frame, [0, HALF], [600, 380], { extrapolateRight: 'clamp' });
  const push = 1 + (frame / HALF) * 0.04;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: '50% 55%' }}>
        <Layer>
          <Sky mood={mood} horizon={1050} sun={evening ? { x: 230, y: 860 } : { x: 860, y: 260 }} />
          {evening && <Moon x={800} y={moonY} />}
          <Cloud x={230} y={260} mood={mood} />
          <Cloud x={430} y={520} size={0.6} mood={mood} speed={5} />
          <Mountains mood={mood} base={1060} height={430} peaks={4} seed={2} />
          <Mountains mood={mood} depth="near" base={1100} height={300} peaks={3} seed={7} />
          <Ground y={1070} mood={mood} curve={20} deep />
          <TreeLine y={1095} mood={mood} count={10} size={0.27} />
          <Ground y={1140} mood={mood} curve={16} />
          <River top={1175} bottom={1480} mood={mood} reflectX={evening ? 800 : undefined} />
          <LotusPatch x={110} y={1265} width={340} mood={mood} />
          <LotusPatch x={730} y={1340} width={260} height={80} count={4} mood={mood} seed={19} />
          <Ground y={1500} mood={mood} curve={30} tilt={-20} />
          <Tree x={35} y={1545} size={1.15} mood={mood} seed={2} deep />
          <Tree x={1075} y={1520} size={1.05} kind="bamboo" mood={mood} seed={5} />
          <Grass y={1505} spread={70} count={13} mood={mood} />
          <Flowers y={1580} spread={90} count={7} mood={mood} from={40} to={420} />
          <Flowers y={1600} spread={80} count={5} colours={['white', 'red']} mood={mood} seed={14} from={780} to={1060} />
          {/* an approved character, to check that the scenery matches */}
          <g transform="translate(610 1750) scale(0.62) translate(0 -1000)">
            <Lakshmana expression={EXPRESSIONS.softSmile} blink={blinkAt(frame, [40, 118])} breath={(Math.sin(time * 2.2) + 1) / 2} />
          </g>
          <Ground y={1800} mood={mood} curve={-20} tilt={30} deep />
          <Grass y={1835} spread={100} count={10} size={1.5} mood={mood} seed={9} />
        </Layer>
      </AbsoluteFill>
      <Layer>
        {evening
          ? <><Fireflies /><FallingPetals /></>
          : <><FallingLeaves count={7} /><FallingPetals count={5} /></>}
      </Layer>
    </AbsoluteFill>
  );
};

export const SceneryPreview: React.FC<SceneryProps> = ({ sheet = false }) => (sheet ? (
  <AbsoluteFill style={{ flexDirection: 'row' }}>
    {(['day', 'evening'] as const).map((mood) => (
      <div key={mood} style={{ position: 'relative', width: W, height: H, overflow: 'hidden' }}><Riverside mood={mood} /></div>
    ))}
  </AbsoluteFill>
) : (
  <AbsoluteFill>
    <Sequence durationInFrames={HALF}><Riverside mood="day" /></Sequence>
    <Sequence from={HALF}><Riverside mood="evening" /></Sequence>
  </AbsoluteFill>
));
