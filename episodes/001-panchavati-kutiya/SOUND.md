# Episode 001: sound

Status: forest ambience and match strike and music added on 2026-11-29, approved by the owner on 2026-11-29 in the full draft.

## In the video

Downloaded on 2026-11-29 from Freesound with the owner's approval and sign-in. Both pages showed Creative Commons 0 that day.

| File in `audio/sfx/` | Source | Change | Used |
|---|---|---|---|
| `forest-ambience.wav` | [forest with small river birds](https://freesound.org/people/Garuda1982/sounds/577623/) by Garuda1982 | 73.8 s from 0:30, high-pass 80 Hz, +8 dB, faded, 48 kHz 16-bit | Whole episode |
| `match-strike.wav` | [Match strike 03](https://freesound.org/people/scalywhale/sounds/423811/) by scalywhale | None | Shot 8, before "और पूजा", at 0.45 volume |

The 121 MB original is not in the project; it is in the Windows Downloads folder as `577623__garuda1982__...wav`.

```powershell
ffmpeg -y -ss 30 -t 73.8 -i "$env:USERPROFILE\Downloads\577623__garuda1982__forest-with-small-river-birds-and-nature-field-recording.wav" -af "highpass=f=80,volume=8dB,afade=t=in:d=1,afade=t=out:st=71.3:d=2.5" -ar 48000 -c:a pcm_s16le forest-ambience.wav
```

## Music

`audio/music.wav` is made entirely by `tools/make_music.py`: a synthesised flute over a plucked drone, our own melody, no samples or recordings, so no third-party licence. It uses a five-note scale (Sa Re Ga Pa Dha, as in raga Bhupali); we have not checked the melody against the raga's rules. About -28 LUFS, played at 0.75 volume under the voice and 1.3 on the title.

```powershell
python tools/make_music.py episodes/001-panchavati-kutiya/audio/music.wav
```

## Narration

`audio/narration-loud.wav` is `audio/narration.wav` raised to -13.9 LUFS, true peak -1.7 dBFS:

```powershell
ffmpeg -y -i narration.wav -af "aresample=192000,volume=8.6dB,alimiter=limit=0.82:level=false:attack=3:release=60,aresample=48000" -c:a pcm_s16le narration-loud.wav
```

## Candidates

Licences as each Freesound page stated them, read on 2026-11-29 through a fetch tool. Not listened to. Recheck on the page when downloading.

| Use | Sound | Author | Length | Licence | Verdict |
|---|---|---|---|---|---|
| Forest and river ambience | [forest with small river birds](https://freesound.org/people/Garuda1982/sounds/577623/) | Garuda1982 | 3:41 | CC0 | Suggested. Recorded in Germany, so listen for birds that sound out of place |
| Lamp (shot 8) | [Match strike 03](https://freesound.org/people/scalywhale/sounds/423811/) | scalywhale | 1.4 s | CC0 | Suggested |
| River | [forest stream close recording](https://freesound.org/s/235943/) | odilonmarcenaro | 1:00 | CC BY 4.0 | Usable with a credit |
| River | [Legend river & forest birds](https://freesound.org/people/arnaud%20coutancier/sounds/521834/) | arnaud coutancier | 3:01 | CC BY-NC 3.0 | Do not use: non-commercial |
| Flute | [bansuri set](https://freesound.org/people/PhonosUPF/sounds/490809/), [tremolo](https://freesound.org/people/PhonosUPF/sounds/490828/) | PhonosUPF | 15 s, 6 s | Marked CC0 | Do not use: described as a filtered 1976 concert recording of Hariprasad Chaurasia, so the uploader's right to mark it CC0 is doubtful |

## Still missing

- Bamboo knock (shot 7). The search page could not be read; try again or leave it out.
