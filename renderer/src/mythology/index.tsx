/** Separate Remotion entry for the mythology work, so the copied pipeline stays untouched. */
import React from 'react';
import { Composition, registerRoot, Still } from 'remotion';
import { ArtTestClip, CLIP_FRAMES, CloseUp, FaceSheet, HandSheet, PoseSheet, WideShot } from './lakshmana/ArtTest';
import { EMBRACE_SHEET, EmbraceSheet, RamaSheet, SHEET } from './rama/Sheet';
import { SITA_SHEET, SitaSheet } from './sita/Sheet';

const size = { width: 1080, height: 1920 };

const Root: React.FC = () => (
  <>
    <Still id="SitaSheet" component={SitaSheet} {...SITA_SHEET} />
    <Still id="RamaSheet" component={RamaSheet} {...SHEET} />
    <Still id="RamaEmbrace" component={EmbraceSheet} {...EMBRACE_SHEET} />
    <Still id="LakshmanaPoses" component={PoseSheet} {...size} />
    <Still id="LakshmanaFaces" component={FaceSheet} {...size} />
    <Still id="LakshmanaHands" component={HandSheet} {...size} />
    <Still id="LakshmanaWide" component={WideShot} {...size} />
    <Still id="LakshmanaCloseUp" component={CloseUp} {...size} />
    <Composition id="LakshmanaArtTest" component={ArtTestClip} fps={30} durationInFrames={CLIP_FRAMES} {...size} />
  </>
);

registerRoot(Root);
