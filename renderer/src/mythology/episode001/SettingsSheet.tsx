import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { H, W } from '../scenery/core';
import { ArrivalShot } from './Shot02';
import { Shot04 } from './Shot04';
import { RiverShot } from './Shot06';
import { TitleCard } from './TitleCard';

/** Check sheet: shot 2, shot 4, both ends of the shot 6 pan, and shot 12. */
export const SETTINGS_SHEET = { width: W * 5, height: H };

export const SettingsSheet: React.FC = () => (
  <AbsoluteFill>
    {[
      <ArrivalShot walk={0.75} />,
      <Sequence from={-225}><Shot04 /></Sequence>,
      <RiverShot pan={0} />,
      <RiverShot pan={1} drink={1} />,
      <TitleCard />,
    ].map((shot, i) => (
      <div key={i} style={{ position: 'absolute', left: i * W, top: 0, width: W, height: H, overflow: 'hidden' }}>{shot}</div>
    ))}
    {[1, 2, 3, 4].map((i) => <div key={i} style={{ position: 'absolute', left: i * W - 3, top: 0, width: 6, height: H, background: '#FFF' }} />)}
  </AbsoluteFill>
);
