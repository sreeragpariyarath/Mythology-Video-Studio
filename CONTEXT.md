# Project context

Handover notes for continuing on another PC or in a new AI session. Updated 2026-11-29. Rules are in [CLAUDE.md](CLAUDE.md), the plan in [docs/MYTHOLOGY_PLAN.md](docs/MYTHOLOGY_PLAN.md). Keep this file short and update it when something here changes.

## Who and what

- The project is for the owner's brother and moves to the brother's gaming PC (better hardware than the first laptop). That PC's graphics card is not yet recorded.
- Hindi 9:16 story videos, 60-90 s, from the traditions of India. 100 stories; **30 finished videos before the first upload**.
- Story quality first. Action only where a story needs it.

## Setting up the new PC

The first PC used Windows 11, Node.js 22.22.3, Python 3.11.9 and ffmpeg 9.0.2. Install those or newer, with ffmpeg on `PATH`. The repository is private, so sign in to a GitHub account that has access.

```powershell
git clone https://github.com/sreeragpariyarath/Mythology-Video-Studio.git
```

```powershell
cd Mythology-Video-Studio\renderer
```

```powershell
npm ci
```

```powershell
cd ..
```

```powershell
python tools/render.py episodes/001-panchavati-kutiya --draft
```

Pass: `output/videos/001-panchavati-kutiya-draft.mp4` is a 6.7 s clip of Rama that blinks, with Hindi captions and sound. The first render may download Remotion's headless browser. These steps have not yet been run on a second PC.

- The Python tools need no extra packages. `requirements.txt` belongs to the old project.
- Captions use the Windows font Nirmala UI.

## Not in git: copy by hand if wanted

| File on the first PC | Why it matters |
|---|---|
| `output/videos/episode001-panchavati-kutiya.mp4` | The finished code-drawn episode 1 |
| The painted Rama reference sheets | Master reference for images; save them under `characters/` when copied |
| Windows Downloads, `577623__garuda1982__...wav` (121 MB) | Original of the forest ambience; also on Freesound |
| Claude memory and chat history | Does not travel; this file replaces it |

Accounts used by hand: Google AI Studio (voice), ChatGPT (the images, as suggested; the tool used is not confirmed) and Freesound (sounds).

## Where things stand

- 2026-11-28 to 29: episode 1 was built with code-drawn characters, then the owner and brother preferred painted images moved by code. Commit `100cc59` holds the old system.
- Commit `79ec7a3`: migrated to the painted system. One-shot test works.
- The brother liked the painted test. Rive and code-drawn style variants were tried or discussed and dropped.
- `stories/backlog.json` is empty.

## Next, in order

1. Check the new PC with the render above.
2. Consistency test: reference sheets for two or three characters, then two group pictures.
3. First 10 story candidates ([rules](stories/README.md)); owner picks 3.
4. Build automatic eye detection by comparing the open and closed pictures (suggested, not yet approved). A local detector only if that fails.
5. Prompt writer and per-shot voice timing.
6. Timed pilot episode.

## Open decisions

Listed in the plan: image tool and budget, voice, series name, and whether to remove the old informative-video code. For Panchavati, the suggested dress is simple exile clothing; the test image has royal jewellery.

## Before publishing anything

Check sources, have a Hindi speaker proofread, record each tool's or file's terms, and follow platform AI disclosure rules. Voice terms question: [episode 1 final check](episodes/001-panchavati-kutiya/FINAL_CHECK.md).

## Working with the owner

- Use plain, short English and tables or steps; explain before building when asked to discuss.
- Ask before downloads, spending, committing or pushing.
- Manual art or animation tools are unwanted; automate where possible.
- One task per session, to save tokens.
