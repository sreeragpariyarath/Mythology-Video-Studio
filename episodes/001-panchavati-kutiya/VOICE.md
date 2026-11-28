# Episode 001 voice

Status: narration and word timings made on 2026-11-29. The owner chose a Google AI Studio voice (for now) and said the sample was perfect.

## Tool

- Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts`) in [Google AI Studio](https://aistudio.google.com), Audio tab, used by hand.
- No local setup, download, API key or spending.

## Sample (shot 4)

Text box (the model reads it word for word, so put nothing else in it):

```text
लक्ष्मण ने हाथ जोड़े। बोले, सौ बरस बीत जाएँ, तब भी मैं आपका सेवक हूँ। जगह आप चुनिए।
```

Style instructions (the style field, not the text box):

```text
A calm, warm Hindi storyteller. Slow, even pace with gentle reverence. Short pauses between sentences. A slightly softer tone for Lakshmana's words, without acting or drama.
```

Use one speaker. Try the voices Gacrux (mature), Sulafat (warm) and Vindemiatrix (gentle). Save each download in `audio/sample/` as `shot04-<voice>.wav`.

Listen for: हूँ, जाएँ, चुनिए, the pauses, and whether the pace suits a 9-second shot.

## Chosen settings

| Item | Value |
|---|---|
| Voice | name not yet recorded |
| Style text | the sample's style plus "Pause for about one second between paragraphs." (as instructed; not confirmed) |
| Date generated | 2026-11-29 |

## Licence and terms

Read from the [terms](https://aistudio.google.com/docs/terms) (effective 2026-03-23), [pricing](https://aistudio.google.com/docs/pricing) and [speech guide](https://aistudio.google.com/docs/speech-generation) on 2026-11-28 through a fetch tool. Recheck before publishing.

- Google does not claim ownership of generated content, and may generate similar content for others. The terms read had no explicit commercial-use grant or ban.
- Use is for people aged 18 or over, for professional or business purposes, not consumer use.
- Free (unpaid) use: Google may use the text and audio to improve its products, and human reviewers may read them.
- Pricing page (summarised by the fetch tool): free tier free of charge. Paid audio output is US$9 per million tokens until 2026-12-31, then US$18.
- Watermark: third-party pages report a SynthID watermark; the official text read did not mention it.
- Read YouTube's and Instagram's synthetic-voice disclosure rules before publishing.

## Files

| File | Content |
|---|---|
| `audio/narration.txt` | Approved script for shots 1–11, one paragraph per shot |
| `audio/narration.wav` | Narration made by the owner in AI Studio: 69.84 s, 24 kHz mono 16-bit, -19.6 LUFS |
| `audio/words.json` | Word timings |

Raise loudness to about -14 LUFS with a true-peak limit at assembly (true peak now +1.6 dBFS, highest sample -1.1 dBFS).

## Word timings

```powershell
python tools/word_timings.py episodes/001-panchavati-kutiya/audio
```

Needs only Python and ffmpeg. `captions` follows Remotion's `Caption` fields (`text` with a leading space, `startMs`, `endMs`) plus `shot`. Words are never split. Times at the 27 stretches of speech are measured from pauses; word times inside a stretch are estimated from syllable counts. Check sync in the step 6 test; if it is not good enough, use a local aligner (ask before downloading).

## Shot times

Cuts at the middle of the pause between shots. Shot 12 (title, 4 s) follows, about 74 s in total.

| Shot | Seconds |
|---|---|
| 1 | 0.0–5.5 |
| 2 | 5.5–11.7 |
| 3 | 11.7–17.8 |
| 4 | 17.8–27.9 |
| 5 | 27.9–33.7 |
| 6 | 33.7–40.0 |
| 7 | 40.0–47.3 |
| 8 | 47.3–53.5 |
| 9 | 53.5–58.5 |
| 10 | 58.5–65.2 |
| 11 | 65.2–69.8 |

## For a Hindi proofreader

The approved script is unchanged.

- Shot 8: "वे गोदावरी में नहाए, कमल और फल लाए, और पूजा की" shares one subject, "वे", with "पूजा की", which normally takes "उन्होंने". Check whether it reads correctly.
