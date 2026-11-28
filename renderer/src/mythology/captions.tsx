import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

/**
 * Word-by-word Devanagari captions. A word is always one text node: never split it into characters.
 * Font: Nirmala UI, installed with Windows (nothing to download). See episodes/001-panchavati-kutiya/TEST.md.
 */
export const CAPTION_FONT = '"Nirmala UI", "Noto Sans Devanagari", sans-serif';
const GOLD = '#FFC93C';

export type Word = { text: string; startMs: number; endMs: number };

/** A silence at least this long starts a new caption page. */
const PAGE_GAP_MS = 300;

export const toPages = (words: Word[]): Word[][] => words.reduce<Word[][]>((pages, word) => {
  const page = pages[pages.length - 1];
  if (page && word.startMs - page[page.length - 1].endMs < PAGE_GAP_MS) page.push(word);
  else pages.push([word]);
  return pages;
}, []);

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const Captions: React.FC<{
  words: Word[];
  /** Narration time shown on frame 0. */
  offsetMs: number;
  /** Words to show in gold, without punctuation. */
  highlight?: string[];
  /** Screen height of the middle of the caption block; keeps clear of the phone app buttons. */
  centreY?: number;
}> = ({ words, offsetMs, highlight = [], centreY = 1460 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const now = offsetMs + (frame / fps) * 1000;
  const pages = toPages(words);
  // A word appears one frame early, which reads as in time with the voice.
  const lead = 1000 / fps;
  const index = pages.reduce((found, page, i) => (now >= page[0].startMs - lead ? i : found), -1);
  if (index < 0) return null;
  const page = pages[index];
  const end = page[page.length - 1].endMs;
  const next = pages[index + 1]?.[0].startMs ?? Infinity;
  const gone = Math.min(next - lead, end + 700);
  const fade = interpolate(now, [gone - 180, gone], [1, 0], clamp);
  if (now >= gone) return null;

  return (
    <AbsoluteFill>
      <div
        lang="hi"
        style={{
          position: 'absolute', left: 90, right: 90, top: centreY, transform: 'translateY(-50%)',
          display: 'flex', justifyContent: 'center', opacity: fade,
        }}
      >
        <div
          style={{
            display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', columnGap: 26, rowGap: 4,
            padding: '20px 44px 26px', borderRadius: 40, background: 'rgba(24, 14, 8, 0.66)',
            fontFamily: CAPTION_FONT, fontWeight: 700, fontSize: 84, lineHeight: 1.45, color: '#FFF8EC',
          }}
        >
          {page.map((word) => {
            const text = word.text.trim();
            const gold = highlight.includes(text.replace(/[।,!?.]/g, ''));
            const since = now - (word.startMs - lead);
            const shown = interpolate(since, [0, 110], [0, 1], clamp);
            const pop = gold
              ? interpolate(since, [0, 140, 420], [0.85, 1.3, 1.18], { ...clamp, easing: Easing.out(Easing.quad) })
              : interpolate(since, [0, 140], [0.9, 1], clamp);
            return (
              // Words not yet spoken keep their place, so the line never reflows.
              <span
                key={word.startMs}
                style={{
                  display: 'inline-block', whiteSpace: 'nowrap', opacity: shown,
                  transform: `translateY(${(1 - shown) * 12}px) scale(${pop})`,
                  // the enlarged gold word needs room beside its neighbours
                  margin: gold ? '0 16px' : 0,
                  color: gold ? GOLD : undefined,
                  textShadow: gold ? '0 0 26px rgba(255, 170, 30, 0.75), 0 4px 8px #000' : '0 4px 8px #000',
                }}
              >
                {text}
              </span>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
