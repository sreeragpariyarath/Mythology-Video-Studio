# Mythology Video Studio: plan

Restarted on 2026-11-29. Status: **approved by the owner on 2026-11-29.** The open decisions below are still open.

The owner replaced the code-drawn characters with painted images from an image tool, moved by code. The old system is in git at commit `100cc59`.

Handed over to Dheeraj on 2026-12-01. The working steps are in [WORKFLOW.md](WORKFLOW.md); episode 002 was the first finished painted video.

## Goal

- Hindi vertical videos (60-90 s): one story each, from the regions and traditions of India. 100 stories.
- **30 finished videos in stock before the first upload.** After that, one a day or fewer, decided from measured effort.
- Story quality comes first. Action is used only where a story needs it.
- Style, approved 2026-11-29: semi-realistic painted 2D, visible brush texture, crisp light and shadow, warm rim light, minimal outlines ([shared style](characters/README.md#shared-style), [images](characters/sheets/README.md)). Do not copy a studio's distinctive style, characters or branding.

## Pipeline

| # | Step | Done by | AI use |
|---|---|---|---|
| 1 | Find candidate stories, in batches of 10 | Model with web search | The largest text use |
| 2 | Check sources, pick | Person | None |
| 3 | Script and `story.json` from the template | Model; person approves | One small request |
| 4 | Image prompts | Code | None |
| 5 | Images | Person in an image tool | Image tool |
| 6 | Voice, one file per shot | Person in a voice tool | Voice tool |
| 7 | Loudness, shot lengths, word times | Code | None |
| 8 | Camera, blink, effects, captions, sound, render | Code | None |
| 9 | Watch, proofread, approve | Person | None |

Voice and image APIs come later, and only if the manual steps are the bottleneck.

## What exists

| Part | State |
|---|---|
| Renderer driven by `story.json` | Built: `renderer/src/mythology/` |
| Render command `python tools/render.py <episode>` | Built |
| Captions, petals, leaves, fireflies, glow, camera moves, blink | Built. Eye areas are entered by hand |
| Story backlog `stories/backlog.json` and [rules](../stories/README.md) | One story, produced |
| Edit builder, sound effects, narration and frame checks | `tools/make_story.py`, `make_sfx.py`, `check_narration.py`, `check_frames.py` |
| Word timings | `tools/word_timings.py` handles one long recording, not per-shot files yet |
| Music | `tools/make_music.py` makes one fixed length |
| Prompt writer, character descriptions, automatic eye areas, per-shot voice timing, action effects | Not built |
| Image-to-video clips | Not built or tested |

## `story.json`

Fields and allowed values: `renderer/src/mythology/story.ts`. Example: `episodes/001-panchavati-kutiya/story.json`. File names are relative to the episode folder. Unknown camera moves or effects stop the render.

## Consistent characters

- One fixed description and one approved reference sheet per character and costume.
- Attach the sheets to every image request; for groups, attach all of them.
- Remake any image whose face, mark, dress, ornaments or hands differ.
- [Character notes](characters/README.md) hold the sources and master sheets. Rama and Sita have approved sheets; their costume (court or exile) is not yet named.

## Action

| Level | How | Use |
|---|---|---|
| A | 2-5 images per action; code adds shake, flashes, speed lines, dust, flying cut-outs | Most action |
| B | A video model animates one approved image | 1-3 key shots; walking, animals. Test local Wan 2.2 or a paid service |

## Pace

Estimate, not measured: 15-30 images per episode, so 450-900 images for the first 30. Free tool limits are unlikely to cover daily work. Time the first three episodes before promising dates.

## Phases

| Phase | Work | Pass when |
|---|---|---|
| 1 | Consistency test: sheets for two or three characters, two group pictures | Faces and dress stay the same |
| 2 | First 10 story candidates; owner picks 3 | Sources checked |
| 3 | Prompt writer, per-shot voice timing, automatic eye areas | A new episode needs no code edit |
| 4 | Pilot episode, including one action moment | Owner would publish it; hours, images, retries and cost written down |
| 5 | Stock of 30, backlog of 100 | 30 approved videos |
| 6 | Publish; use viewer retention to improve | One change per round |
| 7 | APIs and image-to-video, as needed | Costs approved first |

## Quality and risk

- Record the source, region and tradition of every story. Label folk tellings. Check two independent sources where possible.
- Retell in our own words. Do not present invented lines as scripture.
- Local deities and community traditions need extra care. Respectful portrayal; no mockery.
- A Hindi speaker proofreads each script.
- Record the tool, date and terms for every image, voice, sound and font. Other users may get similar images.
- YouTube can withhold monetization from mass-produced or repetitive channels: vary stories and treatment. Read each platform's AI disclosure rules.

## Image tool

Decided by the owner on 2026-11-29: **ChatGPT Plus** (existing plan; no new spending for Phase 1).

- ChatGPT Go, also held, is extra volume only if its results match Plus on the same request. Gemini is the fallback if consistency fails; not tested.
- [Terms of Use](https://openai.com/policies/row-terms-of-use/), effective 2026-01-01, read on 2026-11-29 by an automated page reader: OpenAI assigns its rights in the output to the user, others may get similar output, and output must not be presented as human-made. No ban on commercial use was found. Not legal advice.
- Not stated on the OpenAI pages checked: daily image limits, images per message, 9:16 by name, watermarks. Phase 1 tests them.

## Open decisions

1. Monthly budget beyond the existing ChatGPT plans.
2. Voice: Google AI Studio (terms question in `episodes/001-panchavati-kutiya/FINAL_CHECK.md`), paid API, local model or a narrator.
3. Graphics card of the second PC.
4. Series name.
5. Whether to remove the old informative-video pipeline (`orchestrator/`, `tests/`, other `renderer/src/` files, `README.md`, `docs/PLAN.md`).
