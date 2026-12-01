# Episode 002 voice

Status: narration and word timings made on 2026-11-30. The owner has not yet confirmed the pronunciation.

## Tool

Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts`) in [Google AI Studio](https://aistudio.google.com), Audio tab, used by hand, as for [episode 001](../001-panchavati-kutiya/VOICE.md). The model name and screen may have changed since.

## Settings

One speaker. Try Gacrux, Sulafat and Vindemiatrix on lines 1 and 9 first.

Style instructions (the style field, not the text box):

```text
A calm, warm Hindi storyteller telling a devotional folk story to a family. Slow, clear, even pace with gentle reverence and a little curiosity in the opening question. Pronounce every name carefully. Pause for about one second between paragraphs. A slightly softer tone for the words of Pundalik, without acting or drama. Read only the text, word for word.
```

Text box: all of [narration.txt](audio/narration.txt), with its blank lines.

## After generating

1. Listen for विठ्ठल, कुक्कुट, दंडीवन, रखुमाई, पुंडलिक and पंढरपुर, and a pause between all 13 paragraphs.
2. Save one recording of all 13 lines as `audio/narration.wav`.
3. Expected length is about 69 s of speech plus pauses (an estimate).

## Record

| Item | Value |
|---|---|
| Voice | Enzo (shown as "Crisp and eager., Low pitch"), from the owner's screenshot |
| Model name shown | Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts`) |
| Style text used | Begins "A calm, warm" in the screenshot; assumed to be the text above |
| Date | 2026-11-30 |
| File | `audio/narration.wav`: 62.62 s, 24 kHz mono 16-bit, -22.7 LUFS, true peak -1.0 dBFS |

Raise loudness to about -14 LUFS with a true-peak limit at assembly.

## Checks

- Word timings: `python tools/word_timings.py episodes/002-pundalik-vitthal/audio` wrote `audio/words.json`: 141 words, 13 lines, each line separated by a pause. Times between pauses are estimates.
- Local Whisper (large-v3): on the whole file it broke down after 31.6 s and repeated earlier words. Run again on 32.1 s to the end in two parts, it found all 71 words of lines 8–13 in order. Lines 1–7 matched in the first run.
- To check by ear, where Whisper heard something else: महाराष्ट्र (line 2), रूठकर (6), फेंकी (9), लगे (10), विठ्ठल (1, 13), विराजते (13). These may be Whisper's errors.

## Shot times

Cuts at the middle of the pause between lines. Shot 14 is the title (4 s, no narration), about 66.6 s in total.

| Shot | Seconds |
|---|---|
| 1 | 0.00–4.66 |
| 2 | 4.66–9.72 |
| 3 | 9.72–15.53 |
| 4 | 15.53–20.44 |
| 5 | 20.44–24.64 |
| 6 | 24.64–28.44 |
| 7 | 28.44–32.16 |
| 8 | 32.16–34.99 |
| 9 | 34.99–41.21 |
| 10a | 41.21–43.79 |
| 10b | 43.79–47.02 |
| 11 | 47.02–51.57 |
| 12 | 51.57–57.65 |
| 13 | 57.65–62.62 |
| 14 | 62.62–66.62 |

## Licence and terms

Recheck before publishing. Notes read on 2026-11-28 through a fetch tool are in [episode 001](../001-panchavati-kutiya/VOICE.md#licence-and-terms): no explicit commercial-use grant or ban was seen, use is for people 18 or over for professional or business purposes, and with free use Google may use and review the text and audio. The question of these terms is still open.
