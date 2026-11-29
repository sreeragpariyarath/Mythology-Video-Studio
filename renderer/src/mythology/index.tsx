/** Entry for the painted story videos, separate from the old informative pipeline. */
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import { StoryVideo } from './StoryVideo';
import { checkStory, FPS, type Story, totalFrames } from './story';

/** Replaced by an episode's story.json through --props; see tools/render.py. */
const EMPTY: Story = { title: '', source: '', shots: [] };

const Root: React.FC = () => (
  <Composition
    id="Story" component={StoryVideo} width={1080} height={1920} fps={FPS} durationInFrames={1}
    defaultProps={{ story: EMPTY }}
    calculateMetadata={({ props }) => {
      checkStory(props.story);
      return { durationInFrames: totalFrames(props.story) };
    }}
  />
);

registerRoot(Root);
