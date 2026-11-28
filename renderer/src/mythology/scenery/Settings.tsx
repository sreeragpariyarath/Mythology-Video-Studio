import React from 'react';
import { FallingLeaves, FallingPetals, Fireflies } from './Air';
import { Layer, type Mood, W } from './core';
import { Flowers, Grass, Ground } from './Ground';
import { Hut, HUT_COLOURS, type HutProps } from './Hut';
import { LotusPatch } from './Lotus';
import { BambooStack, GrassBundle, LeafPile, MudHeap } from './Materials';
import { Mountains } from './Mountains';
import { Cloud, Glow, Moon, Sky } from './Sky';
import { Tree, TreeLine } from './Trees';
import { River } from './Water';

/** Where the hut stands in both settings, so cuts between them line up. */
export const HUT_PLACE = { x: 540, y: 1450, size: 0.9 };

export type SettingProps = {
  mood?: Mood;
  /** Moon position in the evening; animate `y` for moonrise. `null` hides it. */
  moon?: { x: number; y: number } | null;
  /** Characters and props standing in front of the hut, in screen coordinates. */
  children?: React.ReactNode;
};

/** Sky, hills and the Godavari behind the hut's clearing. */
const Backdrop: React.FC<Pick<SettingProps, 'mood' | 'moon'>> = ({ mood = 'day', moon = { x: 860, y: 360 } }) => {
  const evening = mood === 'evening';
  return (
    <g>
      <Sky mood={mood} horizon={1020} sun={evening ? { x: 190, y: 880 } : { x: 860, y: 250 }} />
      {evening && moon && <Moon x={moon.x} y={moon.y} />}
      <Cloud x={220} y={300} mood={mood} />
      <Cloud x={520} y={540} size={0.6} mood={mood} speed={5} />
      <Mountains mood={mood} base={1030} height={390} peaks={4} seed={4} />
      <Mountains mood={mood} depth="near" base={1070} height={270} peaks={3} seed={11} />
      <Ground y={1045} mood={mood} curve={18} deep />
      <TreeLine y={1070} mood={mood} count={11} size={0.25} seed={8} />
      <River top={1105} bottom={1215} mood={mood} reflectX={evening && moon ? moon.x : undefined} />
      <LotusPatch x={20} y={1150} width={230} height={50} count={4} size={0.5} mood={mood} seed={23} />
      <LotusPatch x={840} y={1160} width={220} height={40} count={3} size={0.5} mood={mood} seed={29} />
      <Ground y={1225} mood={mood} curve={26} />
      <Tree x={20} y={1360} size={1.05} mood={mood} seed={6} deep />
      <Tree x={1080} y={1345} size={1} kind="bamboo" mood={mood} seed={12} />
    </g>
  );
};

const Foreground: React.FC<{ mood: Mood }> = ({ mood }) => (
  <g>
    <Ground y={1830} mood={mood} curve={-18} tilt={20} deep />
    <Grass y={1850} spread={90} count={11} size={1.4} mood={mood} seed={15} />
  </g>
);

/** The clearing while the hut is being built: earth, materials and the growing hut. */
export const BuildingSite: React.FC<SettingProps & Pick<HutProps, 'stage' | 'rise'>> = ({
  mood = 'day', moon, stage = 1, rise = 1, children,
}) => {
  const [earth, earthShade] = HUT_COLOURS[mood].floor;
  return (
    <>
      <Layer>
        <Backdrop mood={mood} moon={moon} />
        {/* cleared earth */}
        <ellipse cx={W / 2} cy={1540} rx={620} ry={190} fill={earthShade} opacity={0.35} />
        <ellipse cx={W / 2} cy={1530} rx={550} ry={150} fill={earth} opacity={0.4} />
        <Hut {...HUT_PLACE} stage={stage} rise={rise} mood={mood} />
        <Grass y={1380} spread={40} count={4} size={0.7} mood={mood} seed={31} from={0} to={190} />
        <Grass y={1380} spread={40} count={4} size={0.7} mood={mood} seed={37} from={890} to={1080} />
        <BambooStack x={225} y={1590} mood={mood} size={stage < 3 ? 1 : 0.8} />
        <GrassBundle x={875} y={1580} mood={mood} />
        {stage < 3 && <MudHeap x={910} y={1735} mood={mood} />}
        <LeafPile x={150} y={1760} mood={mood} />
        {children}
        <Foreground mood={mood} />
      </Layer>
      <Layer>{mood === 'evening' ? <Fireflies count={12} /> : <FallingLeaves count={5} />}</Layer>
    </>
  );
};

/** The finished hut in its flowering yard. */
export const FinishedHut: React.FC<SettingProps & Pick<HutProps, 'rise' | 'lamp'> & { petals?: boolean }> = ({
  mood = 'day', moon, rise = 1, lamp, petals = true, children,
}) => {
  const evening = mood === 'evening';
  const light = lamp ?? (evening ? 1 : 0);
  const [earth] = HUT_COLOURS[mood].floor;
  return (
    <>
      <Layer>
        <Backdrop mood={mood} moon={moon} />
        {/* trodden path to the door */}
        <path d="M 468,1440 C 448,1580 330,1720 250,1960 L 830,1960 C 750,1720 632,1580 612,1440 Z" fill={earth} opacity={0.45} />
        <Hut {...HUT_PLACE} stage={4} rise={rise} mood={mood} lamp={light} />
        {light > 0 && <Glow x={W / 2} y={1500} r={330} color="#FFB64E" opacity={0.3 * light} />}
        <Grass y={1425} spread={50} count={5} size={0.8} mood={mood} seed={41} from={0} to={210} />
        <Grass y={1425} spread={50} count={5} size={0.8} mood={mood} seed={43} from={870} to={1080} />
        <Flowers y={1520} spread={190} count={8} mood={mood} seed={45} from={0} to={260} />
        <Flowers y={1520} spread={190} count={7} colours={['white', 'red', 'marigold']} mood={mood} seed={47} from={820} to={1080} />
        {children}
        <Foreground mood={mood} />
      </Layer>
      <Layer>
        {evening && <Fireflies count={16} />}
        {petals && <FallingPetals count={evening ? 10 : 6} />}
      </Layer>
    </>
  );
};
