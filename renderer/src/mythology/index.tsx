/** Separate Remotion entry for the mythology work, so the copied pipeline stays untouched. */
import React from 'react';
import { Composition, registerRoot, Still } from 'remotion';
import { ArtTestClip, CLIP_FRAMES, CloseUp, FaceSheet, HandSheet, PoseSheet, WideShot } from './lakshmana/ArtTest';
import { CLOSEUP_SHEET, CloseUpSheet } from './episode001/CloseUps';
import { Shot04, SHOT04_FRAMES } from './episode001/Shot04';
import { EPISODE, Episode001 } from './episode001/Episode';
import { SHOT08_SHEET, Shot08Sheet } from './episode001/Shot08';
import { SETTINGS_SHEET, SettingsSheet } from './episode001/SettingsSheet';
import { EMBRACE_SHEET, EmbraceSheet, RamaSheet, SHEET } from './rama/Sheet';
import { SITA_SHEET, SitaSheet } from './sita/Sheet';
import { ANIMALS_FRAMES, ANIMALS_SHEET, AnimalsPreview, AnimalsSheet } from './scenery/AnimalsSheet';
import { SCENERY_FRAMES, SceneryPreview } from './scenery/Preview';
import { HUT_SHEET, HutSheet } from './scenery/HutSheet';

const size = { width: 1080, height: 1920 };

const Root: React.FC = () => (
  <>
    <Still id="AnimalsSheet" component={AnimalsSheet} {...ANIMALS_SHEET} />
    <Composition id="AnimalsPreview" component={AnimalsPreview} fps={30} durationInFrames={ANIMALS_FRAMES} {...size} />
    <Still id="CloseUpSheet" component={CloseUpSheet} {...CLOSEUP_SHEET} />
    <Composition id="Episode001" component={Episode001} {...EPISODE} />
    <Still id="SettingsSheet" component={SettingsSheet} {...SETTINGS_SHEET} />
    <Still id="Shot08Sheet" component={Shot08Sheet} {...SHOT08_SHEET} />
    <Still id="HutSheet" component={HutSheet} {...HUT_SHEET} />
    <Still id="SitaSheet" component={SitaSheet} {...SITA_SHEET} />
    <Still id="RamaSheet" component={RamaSheet} {...SHEET} />
    <Still id="RamaEmbrace" component={EmbraceSheet} {...EMBRACE_SHEET} />
    <Still id="LakshmanaPoses" component={PoseSheet} {...size} />
    <Still id="LakshmanaFaces" component={FaceSheet} {...size} />
    <Still id="LakshmanaHands" component={HandSheet} {...size} />
    <Still id="LakshmanaWide" component={WideShot} {...size} />
    <Still id="LakshmanaCloseUp" component={CloseUp} {...size} />
    <Composition id="LakshmanaArtTest" component={ArtTestClip} fps={30} durationInFrames={CLIP_FRAMES} {...size} />
    <Composition id="Shot04Test" component={Shot04} fps={30} durationInFrames={SHOT04_FRAMES} {...size} />
    <Composition
      id="SceneryPreview" component={SceneryPreview} fps={30} durationInFrames={SCENERY_FRAMES} {...size}
      defaultProps={{ sheet: false }}
      calculateMetadata={({ props }) => ({ width: props.sheet ? size.width * 2 : size.width })}
    />
  </>
);

registerRoot(Root);
