# Studio (for developers and AI assistants)

A local website that runs the whole episode flow with buttons. Start it with `Studio.bat` in the project folder, or:

```powershell
python studio/server.py
```

It opens http://127.0.0.1:8765. Python standard library only; no packages or build step.

| File | Role |
|---|---|
| `server.py` | HTTP server on 127.0.0.1 only; checks Host and Origin; JSON API, files, video with Range |
| `store.py` | `episodes/<id>/episode.json`, prompts, `edit.json` builder, backlog, status of each stage |
| `pipeline.py` | Background jobs that call `tools/*.py`, voice, Whisper, GitHub, backups, settings |
| `tts.py` | Gemini text-to-speech over REST; key from the project's `.env` |
| `static/` | The website (plain HTML, CSS, JavaScript) |
| `templates/` | Prompt texts for the chat: story ideas, script, character sheet, shot |
| `settings.json` | Per-PC settings (not in git) |

## Data

- `episode.json` is the source of truth: script lines, characters, shots (picture, camera, captions, effects, background sound, sound effects), title card, voice record and publishing checks.
- The Studio writes `audio/narration.txt`, `SCRIPT.md` and `edit.json` from it; the tools make `words.json`, `story.json` and the video.
- Dropped pictures go to `candidates/` (not in git) until approved; approved ones are copied to `sheets/` or `shots/` with the next free `-vN` name. Replaced voice files are moved to `candidates/`, never deleted.
- Episodes made before the Studio are imported from `edit.json` the first time they open (episode 002). Its rebuilt `story.json` matched the committed one.

## Background sounds

`store.AMBIENCE` maps a choice (day, forest, night, evening) to a bed: episode 001's CC0 birdsong or the code-made crickets. Consecutive shots with the same choice share one bed.

## Limits

- Voice through the API needs the person's own Gemini key; its terms for this use are unchecked.
- One heavy task at a time.
- The site does not make pictures; the person makes them in ChatGPT and drops them in.
