# Mythology Video Studio

Hindi 9:16 story videos (60–90 s) on Indian mythological figures: 2D characters drawn as code, Devanagari word-by-word captions, narration, music. Rendered with Remotion.

**Read `docs/MYTHOLOGY_PLAN.md` before planning or building.** The plan awaits owner approval.

## Current state

- The code is a copy of an informative-video pipeline. Mythology code is in `renderer/src/mythology/` (own entry `index.tsx`).
- Lakshmana and Rama are drawn and approved (2026-11-28). Sita, settings and Hindi voice do not exist yet.
- `README.md` and `docs/PLAN.md` describe the old project. Do not follow them.

## Use few tokens

- One task per session (for example one character).
- Reuse existing characters, settings and effects before drawing new ones.
- Open only the files the task needs.
- Check art with one half-size combined sheet per round, at most three rounds before showing the owner; the owner watches the videos.
- Let code do validation, timing and rendering. In automation, a model returns only the script and a short shot list, never drawing code.
- Use a cheaper model for routine text and a stronger one for artwork.

## Automation

- Goal: topic → script → approval → voice → caption timing → shot list → render → review.
- Automate only after one episode made by hand is good enough to publish.
- Keep human approval of every script and video.

## Content rules

- Captions are in Devanagari. Never split a word into characters.
- Each character has an approved sheet; reuse the approved component and do not redraw it.
- Record the source and tradition of every story and character detail. Mark unverified details.
- Portray figures respectfully. Do not present invented lines as scripture.
- Do not copy another creator's characters, series name or branding.
- Record the licence of every font, sound and image.

## Ask first

Before downloading packages or fonts, spending money, committing or pushing.
