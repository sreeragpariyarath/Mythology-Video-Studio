import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FallingLeaves } from './Air';
import { Layer, type Mood, PALETTE, W } from './core';
import { Flowers, Grass, Ground } from './Ground';
import { HUT_COLOURS } from './Hut';
import { Mountains } from './Mountains';
import { Cloud, Sky } from './Sky';
import { Tree, TreeLine } from './Trees';

/** One depth of the forest, scaled about the end of the path as the camera moves in. */
const Depth: React.FC<{ zoom: number; blur?: number; children: React.ReactNode }> = ({ zoom, blur, children }) => (
  <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 58%' }}>
    <Layer blur={blur}>{children}</Layer>
  </AbsoluteFill>
);

/**
 * A forest path, for the arrival (shot 2) and as the backdrop of the talk that follows.
 * A whole screen, like the other settings: do not put it inside `<Layer>`. `push` 0..1 moves in,
 * nearer layers faster. Children are SVG elements in screen coordinates, between middle and near trees.
 */
export const Forest: React.FC<{ mood?: Mood; push?: number; leaves?: boolean; children?: React.ReactNode }> = ({
  mood = 'day', push = 0, leaves = true, children,
}) => {
  const [earth] = HUT_COLOURS[mood].floor;
  const [grass] = PALETTE[mood].grass;
  return (
    <AbsoluteFill>
      <Depth zoom={1 + push * 0.03}>
        <Sky mood={mood} horizon={1050} sun={mood === 'evening' ? { x: 230, y: 860 } : { x: 780, y: 270 }} />
        <Cloud x={300} y={250} mood={mood} />
        <Cloud x={700} y={470} size={0.6} mood={mood} speed={5} />
        <Mountains mood={mood} base={1000} height={420} peaks={4} seed={9} />
        <Mountains mood={mood} depth="near" base={1040} height={280} peaks={3} seed={3} />
      </Depth>
      <Depth zoom={1 + push * 0.06} blur={2}>
        <Ground y={1010} mood={mood} curve={24} deep />
        <TreeLine y={1030} mood={mood} count={15} size={0.34} seed={21} />
        <Tree x={130} y={1090} size={0.75} kind="tall" mood={mood} deep seed={4} />
        <Tree x={955} y={1085} size={0.7} mood={mood} deep seed={13} />
        <TreeLine y={1095} mood={mood} count={5} size={0.2} seed={33} />
      </Depth>
      <Depth zoom={1 + push * 0.1}>
        <Ground y={1115} mood={mood} curve={14} />
        {/* the path they come along, narrowing into the distance */}
        <path d="M 505,1112 C 530,1220 330,1500 90,1960 L 990,1960 C 760,1500 560,1220 575,1112 Z" fill={earth} opacity={0.55} />
        <Tree x={55} y={1290} size={1.05} mood={mood} seed={7} />
        <Tree x={1030} y={1265} size={1} kind="bamboo" mood={mood} seed={5} />
        <Tree x={925} y={1180} size={0.8} kind="tall" mood={mood} seed={17} />
        <Tree x={175} y={1170} size={0.75} mood={mood} seed={27} />
        <Tree x={300} y={1128} size={0.45} kind="tall" mood={mood} deep seed={37} />
        <Tree x={790} y={1132} size={0.5} mood={mood} seed={41} />
        <Grass y={1230} spread={60} count={5} size={0.7} mood={mood} seed={51} from={0} to={300} />
        <Grass y={1230} spread={60} count={5} size={0.7} mood={mood} seed={53} from={800} to={1080} />
        <Flowers y={1330} spread={120} count={5} mood={mood} seed={55} from={0} to={230} />
        <Flowers y={1360} spread={110} count={4} colours={['white', 'red']} mood={mood} seed={57} from={880} to={1080} />
      </Depth>
      <Layer>{children}</Layer>
      <Depth zoom={1 + push * 0.24}>
        <ellipse cx={W / 2} cy={2030} rx={900} ry={150} fill={grass} opacity={0.35} />
        <Tree x={5} y={1680} size={2} kind="tall" mood={mood} deep seed={2} />
        <Tree x={1105} y={1660} size={1.7} mood={mood} deep seed={31} />
        <Grass y={1800} spread={120} count={6} size={1.6} mood={mood} seed={61} from={0} to={330} />
        <Grass y={1800} spread={120} count={6} size={1.6} mood={mood} seed={63} from={760} to={1080} />
      </Depth>
      {leaves && <Layer><FallingLeaves count={6} /></Layer>}
    </AbsoluteFill>
  );
};
