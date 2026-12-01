# Episode 002 sound

Status: effects added on 2026-11-30 and approved by the owner for the full-size render that day. The assistant checked them by level measurement only. No music yet. The full video measures -16.5 LUFS, true peak -2.8 dBFS.

## In the video

| Shot | Sound |
|---|---|
| 1 | Temple bell |
| 2–4 | Birds, daytime |
| 5 | Crickets, night |
| 6–7 | Birds, forest |
| 8 | Anklets on arrival, over evening crickets |
| 9 | Air whoosh and brick thud after "फेंकी", over evening crickets |
| 10a–12 | Evening crickets |
| 11 | Soft chime on "वरदान" |
| 13–14 | Temple bell |

Times and volumes are in `story.json` (`sounds`).

## Sources and licences

| File in `audio/sfx/` | Source | Licence |
|---|---|---|
| `bell`, `crickets`, `anklets`, `whoosh`, `thud`, `chime` | Made entirely by [tools/make_sfx.py](../../tools/make_sfx.py); no samples | No third-party licence |
| `crickets-room`, `crickets-evening` | Cut from `crickets.wav` | As above |
| `birds-day`, `birds-forest` | Cut from episode 001's forest ambience, made from [forest with small river birds](https://freesound.org/people/Garuda1982/sounds/577623/) by Garuda1982 (see [episode 001 sound](../001-panchavati-kutiya/SOUND.md)) | CC0, as the page showed on 2026-11-29 |

The bird recording was described as made in Germany: listen for birds that sound out of place.

## Remake

```powershell
python tools/make_sfx.py episodes/002-pundalik-vitthal/audio/sfx
```

The bird and cricket cuts and the sound entries are listed in [edit.json](edit.json) and made by `python tools/make_story.py episodes/002-pundalik-vitthal`.
