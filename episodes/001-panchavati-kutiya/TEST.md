# Episode 001: step 6, 10-second test

Status: rendered on 2026-11-29; re-rendered the same day with the new dress and approved by the owner on 2026-11-29.

Clip: `output/art-test/shot04/shot04-test.mp4` (1080x1920, 30 fps, 10 s, narration 17.8–27.8 s).

## Render

From `renderer/`:

```powershell
npx remotion render src/mythology/index.tsx Shot04Test ../output/art-test/shot04/shot04-test.mp4
```

On a new Windows PC: install Node.js, run `npm ci` once in `renderer/`, then the command above. The first render may download Remotion's headless browser.

## Code

| File (in `renderer/src/mythology/`) | Content |
|---|---|
| `episode001/Shot04.tsx` | Scene timing, blurred forest backdrop, falling leaves |
| `captions.tsx` | Word-by-word captions with gold highlight; reusable |
| `assets.d.ts` | Lets scenes import `.wav` files |

The scene imports `audio/narration.wav` and `audio/words.json` directly; nothing is copied.

## Caption sync

The five phrase starts in the clip's audio match `words.json` (18.5, 20.6, 21.8, 23.9 and 26.1 s). Word times inside a phrase, including सेवक, are estimates; the owner checks them by watching.

## Font licence

| Item | Detail |
|---|---|
| Font | Nirmala UI Bold, supplied with Windows; no download and no font file in this project |
| Copyright | © 2019 Microsoft Corporation ([font page](https://learn.microsoft.com/en-us/typography/font-list/nirmala-ui)) |
| Video use | The [font FAQ](https://learn.microsoft.com/en-us/typography/fonts/font-faq) treats text in video like graphic files: allowed when rendered into the picture without embedding the font file, unless the software used is licensed only for home, student or non-commercial use |
| Not allowed | Redistributing, copying, converting or modifying the font file |

Read on 2026-11-29 through a fetch tool. Recheck before publishing. On a PC without Nirmala UI the captions fall back to another font, so check them there.

## Not final

- The approved clip shows the old placeholder setting. The code now uses the day forest (approved on 2026-11-29); the clip is not re-rendered.
- Narration loudness is unchanged; raise it at assembly ([VOICE.md](VOICE.md)).
