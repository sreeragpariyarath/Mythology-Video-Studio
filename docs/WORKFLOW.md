# How to make a video

> **The easy way:** double-click `Studio.bat` and follow the Studio's steps; it does everything below with buttons. This page explains what happens underneath and is the fallback when the Studio is not available.

The flow that produced episode 002 on 2026-11-30. Example files are in [episodes/002-pundalik-vitthal](../episodes/002-pundalik-vitthal/). Prompts are in [PROMPTS.md](PROMPTS.md).

## The flow

```mermaid
flowchart LR
  A[Pick story] --> B[Script] --> C[Character sheets] --> D[Shot pictures]
  D --> E[Voice] --> F[Timings and check] --> G[Sounds and edit.json]
  G --> H[Draft render] --> I[Watch and fix] --> J[Full render] --> K[Checks, commit]
```

| # | Stage | Result | Approval |
|---|---|---|---|
| 1 | Pick a story | Entry in `stories/backlog.json` | Person picks |
| 2 | Script | `SCRIPT.md`, `audio/narration.txt` | Person approves every line |
| 3 | Character sheets | `sheets/`, `CHARACTER_PROMPTS.md` | Each sheet |
| 4 | Shot pictures | `shots/`, `SHOT_PROMPTS.md` | Each picture |
| 5 | Voice | `audio/narration.wav`, `VOICE.md` | Person listens |
| 6 | Timings and check | `audio/words.json` | |
| 7 | Sounds and edit | `audio/sfx/`, `edit.json`, `story.json`, `SOUND.md` | |
| 8 | Draft render | `output/videos/<id>-draft.mp4` | Person watches |
| 9 | Full render | `output/videos/<id>.mp4` | Person watches on a phone |
| 10 | Records | Docs, backlog status, commit, pull request | Ask first |

A new episode folder is `episodes/<number>-<short-name>/`, for example `episodes/003-.../`.

## 1. Story

- Offer a few candidates with a source a person can open. Rules: [stories/README.md](../stories/README.md).
- Pick stories with a question that hooks, one clear conflict, few characters and few places.
- When versions differ, say how, let the owner choose one, and record the choice and what is uncertain.

## 2. Script

- Hook first, one idea per shot, a payoff that answers the hook, a calm last line.
- Episode 002: 13 narrated shots, 141 words, 62.6 s of voice, plus a 4 s title.
- A table in `SCRIPT.md`: shot, narration, picture, highlight words. List invented lines and creative choices.
- `audio/narration.txt`: one paragraph per narrated line, blank lines between. No title line.

## 3. Character sheets

- Landscape 3:2: close-up, front, three-quarter, side, back. One new chat per character, one style reference attached.
- Make the main figure first.
- Give every new character a clearly different face, and a "Must not appear" list. Without this, new faces copy earlier ones.
- Save as `sheets/<name>-v1.webp`; record approval, tool and differences in `CHARACTER_PROMPTS.md`.

## 4. Shot pictures

- Portrait 9:16. Write all shot prompts first, with the files to attach for each.
- Make the picture that fixes a recurring place first, then attach it to later shots in that place.
- A shot may need two pictures (episode 002: shot 10a and 10b).
- Save as `shots/shot-NN-v1.png` or `.webp`; keep the picture record in `SHOT_PROMPTS.md`.
- To fix a fault, reply in the same chat: `Change only <the fault>. Keep everything else exactly the same.`

### Check every picture

| Check | Pass |
|---|---|
| People | Right number; each matches their sheet: face, skin, hair, forehead mark, dress, ornaments, number of bead strings, objects in the correct hands |
| Anatomy | Zoom in: five fingers, natural legs and feet, no stray toes or extra limbs |
| Age | Adults look adult |
| Place | Same layout as earlier shots, not mirrored |
| Caption space | Feet and key objects no lower than about 70% of the height |
| Camera room | Space above heads and crowns and at both sides, or a push in cuts them off |
| Text | No words, labels or watermark |

### Faults we met

| Fault | Cause | Fix |
|---|---|---|
| New woman looked like an earlier one | Reference face copied | Distinct face description; attach a sheet of the other gender |
| A woman looked very heavy | "Full face, fuller build" in the prompt | Ask for a slim, graceful build |
| A young wife looked like a teenager | "Round face, large eyes, dimples" | State adult age and proportions |
| Another character stood on Vitthal's brick | Copied from the attached sheet | "No brick or pedestal" |
| The family's house appeared outside its own door | Exterior picture attached to an interior view | Describe the outside as an open yard |
| Brick with a slot | Modern brick | "Plain solid hand-made clay brick, no slot or hole" |
| Detached-looking foot | Cross-legged side view | Ask for kneeling, feet tucked under |
| Close-up body faded into the ground | "Plain ground in the bottom 30%" used on a close-up | Leave that rule out of close-ups |
| Forehead dot missing | Side views | Name it in the prompt; accept only if barely visible, and record it |

## 5. Voice

- Google AI Studio, text to speech. Settings: [PROMPTS.md](PROMPTS.md#voice).
- One recording of all lines with a pause between paragraphs, saved as `audio/narration.wav` (WAV, mono).
- Record voice, model, style text and date in `VOICE.md`.

## 6. Timings and check

```powershell
python tools/word_timings.py episodes/<id>/audio
```

The line list it prints should show each script line separately. Pause times are measured; word times inside a stretch are estimated.

Optional check with local Whisper:

```powershell
E:\AI-Models\whisper-env\Scripts\python.exe -I -X utf8 tools/check_narration.py episodes/<id>/audio/narration.wav episodes/<id>/audio/narration.txt
```

Whisper broke down on the long episode 002 file and had to be run in parts. Captions always use the script's text, never Whisper's. A person listens to every name.

## 7. Sounds and edit.json

```powershell
python tools/make_sfx.py episodes/<id>/audio/sfx
```

Makes bell, crickets, anklets, whoosh, thud and chime in code (no licence needed). Episode 002 also cut birdsong from episode 001's CC0 recording. New downloaded sounds need approval and a licence record.

Write `episodes/<id>/edit.json` (copy [episode 002's](../episodes/002-pundalik-vitthal/edit.json)), then:

```powershell
python tools/make_story.py episodes/<id>
```

It makes `narration-loud.wav` if missing, places the cuts in the pauses, builds the captions and sounds, and writes `story.json`. **Edit `edit.json`, not `story.json`.** If you replace `narration.wav`, delete `narration-loud.wav` and rerun the timings.

### edit.json

| Field | Meaning |
|---|---|
| `title`, `source` | Shown on the title card |
| `shots[].id` | Shot name, unique |
| `shots[].line` | Narration paragraph number, from 1 |
| `shots[].words` | Optional `[from, to]` when one line spans two shots; `null` means the end. All words must be used once, in order |
| `shots[].pages` | Words per caption screen; must add up to the shot's words. Left out: breaks at punctuation or every 4 words |
| `shots[].image` | Picture path in the episode folder |
| `shots[].camera` | `zoom-in`, `zoom-out`, `pan-left`, `pan-right`, `pan-up`, `still` |
| `shots[].focus` | `[x, y]` percent: the point that stays put while zooming |
| `shots[].captionY` | Middle of the captions on a 1920 high screen; about 1600–1670 |
| `shots[].highlight` | Words shown in gold, without punctuation |
| `shots[].effects` | `petals`, `leaves`, `fireflies`, `glow` |
| `titleCard` | `id`, `seconds`, `image`, `captionY`, optional `camera`, `focus`, `effects` |
| `beds[]` | Background sound across a run of shots: `name` (output file), `source`, `offset` seconds, `shots` `[first, last]`, `volume` |
| `sounds[]` | One effect: `shot`, `name` (file in `audio/sfx/`), optional `volume`, `at` seconds, `word` (start at that word, plus `at`) |

**Choosing `focus`:** zooming scales up to 1.14 around it. A point at `p`% moves to `F + (p − F) × 1.14`. Set F's height near the feet to stop them moving into the captions. A head or crown `t`% from the top stays in view only if F is at most about 8 × t.

## 8–9. Render and watch

```powershell
python tools/render.py episodes/<id> --draft
python tools/check_frames.py episodes/<id> output/videos/<id>-draft.mp4
python tools/render.py episodes/<id>
```

The draft is half size and looks blurry; judge sharpness on the full render. The first render on a new setup downloads a headless browser (131 MB here): ask first. The owner watches on a phone with headphones: caption timing, pronunciation, sound volume, camera moves, title.

## 10. Finish

- Update `SCRIPT.md`, `VOICE.md`, `SOUND.md`, the records, and the backlog `status`.
- Ask before committing. Work on a branch, push, open a pull request, ask before merging:

```powershell
git switch -c feat/episode-003-name
```

```powershell
gh pr create --base main --fill
```

```powershell
gh pr merge --merge
```

Videos in `output/videos/` are not in git; back them up separately.

## Before publishing

- [ ] A Hindi speaker proofread the script and listened to the names
- [ ] A person opened and checked the sources (`checked: true`)
- [ ] Voice tool terms checked
- [ ] Tool, plan and date recorded for pictures, voice and sounds
- [ ] Each platform's AI disclosure rules read; pictures and voice are not presented as human-made
- [ ] 30 finished videos in stock before the first upload

## Known limits

| Limit | Detail |
|---|---|
| Fast caption fade | The last word before a caption change inside a line fades quickly (renderer behaviour, not fixed) |
| Caption height | Low captions may sit under phone app buttons; check on a phone |
| Word times | Estimated between pauses |
| Loudness | Episode 002 full video measured -16.5 LUFS; the aim was about -14 |
| Music | `tools/make_music.py` only makes episode 001's fixed track; episode 002 has no music |
| Pictures only | `story.json` takes still pictures; video clips need new renderer code |
