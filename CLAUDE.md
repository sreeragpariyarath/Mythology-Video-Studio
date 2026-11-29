# Mythology Video Studio

Hindi 9:16 story videos (60–90 s) from the traditions of India: painted images from an image tool, moved by code, with Devanagari word-by-word captions, narration and music. Rendered with Remotion.

**Read `CONTEXT.md` first, then `docs/MYTHOLOGY_PLAN.md` before planning or building.** The plan awaits owner approval. Update `CONTEXT.md` when the state or next steps change.

## Current state

- Restarted 2026-11-29. The code-drawn (SVG) characters and scenes were removed; they are in git at commit `100cc59`.
- An episode is data: `episodes/<id>/story.json` plus images and sounds. Render: `python tools/render.py episodes/<id> [--draft]` (needs Node.js, `npm ci` in `renderer/`, Python, ffmpeg).
- Renderer: `renderer/src/mythology/` (entry `index.tsx`). Story rules and backlog: `stories/`.
- Goal: 100 stories, with 30 finished videos before the first upload.
- The rest of `renderer/src/`, `orchestrator/`, `README.md` and `docs/PLAN.md` belong to the old informative project. Do not follow them.

## Use few tokens

- One task per session.
- A new episode needs data and images, never new drawing code.
- A model returns only candidates, the script and `story.json`; code does checks, timing and rendering.
- Do not send videos to a model. Look at images only when a check needs it.
- Open only the files the task needs. Use a cheaper model for routine text.

## Content rules

- Captions are in Devanagari. Never split a word into characters.
- One approved reference sheet per character and costume; every image must match it.
- Record the source, region and tradition of every story. Mark unverified details.
- Portray figures respectfully. Do not present invented lines as scripture.
- Do not copy another creator's characters, style, series name or branding.
- Record the tool or licence of every image, voice, font and sound.
- Keep human approval of every story, script and video.

## Ask first

Before downloading packages or fonts, spending money, committing or pushing.
