import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { CAPTION_FONT } from '../captions';
import { FinishedHut } from '../scenery/Settings';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const shadow = '0 0 30px rgba(10, 6, 20, 0.9), 0 4px 10px #000';

/**
 * Shot 12: the title and source over the evening hut. `show` 0..1 brings in the title, then the source.
 * Each line is one text node, so that Devanagari is never split into characters.
 */
export const TitleCard: React.FC<{ show?: number }> = ({ show = 1 }) => {
  const title = interpolate(show, [0, 0.5], [0, 1], clamp);
  const source = interpolate(show, [0.4, 1], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <FinishedHut mood="evening" moon={{ x: 880, y: 190 }} />
      <AbsoluteFill style={{ background: 'linear-gradient(to bottom, rgba(18,12,30,0.75) 0%, rgba(18,12,30,0.6) 40%, rgba(18,12,30,0.1) 62%)' }} />
      <div
        lang="hi"
        style={{
          position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center',
          fontFamily: CAPTION_FONT, fontWeight: 700, lineHeight: 1.45, color: '#FFF8EC', textShadow: shadow,
        }}
      >
        <div style={{ fontSize: 108, color: '#FFC93C', opacity: title, transform: `translateY(${(1 - title) * 24}px)` }}>
          पंचवटी की कुटिया
        </div>
        <div style={{ width: 260, height: 5, margin: '26px auto 34px', borderRadius: 3, background: '#FFC93C', opacity: source }} />
        <div style={{ fontSize: 56, opacity: source }}>
          <div>वाल्मीकि रामायण</div>
          <div>अरण्य काण्ड, सर्ग 15</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
