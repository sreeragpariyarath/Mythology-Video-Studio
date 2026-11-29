# Character sheets

> **2026-11-29:** the code-drawn characters were removed. These notes remain as sources and descriptions for image prompts. Code paths, check sheets and approvals below refer to the old drawings (git commit `100cc59`). Painted reference sheets are not yet approved.

Status: **approved by the owner on 2026-11-28**, except the lower garment and belt of Rama and Lakshmana and Rama's upper cloth, [changed and approved on 2026-11-29](#dress-change-2026-11-29). Draw from these sheets. Approval does not verify any **Convention** row.

Sheets: [Rama](rama.md), [Sita](sita.md), [Lakshmana](lakshmana.md). Costume: exile (Panchavati).

## Basis labels

| Label | Meaning |
|---|---|
| **Text** | Stated on a translation page listed below |
| **Convention** | Common in art, **not verified** |
| **Choice** | Ours; not from any source |

All hex colours, shapes and sizes are **Choice**, including where the attribute itself is **Text**.

## Shared style

| Item | Proposal |
|---|---|
| Heights (Rama = 100) | Rama 100, Lakshmana 97, Sita 91 |
| Proportions | About 6.5 heads tall; slightly large head and eyes so faces read on a phone |
| Line | One warm dark outline, `#3A2418`; flat colour with one shadow tone |
| Eyes | Large lotus-petal shape, dark iris; same construction for all three, different brows |
| Feet | Bare |
| Respect | Calm, dignified poses and expressions; no comic distortion |

No height for Sita or Lakshmana was found on the pages checked. Rama is "four cubits" (S35); the ratios are ours.

## Dress change, 2026-11-29

The owner found the knee-length dress too short and supplied a reference image. It supersedes the 2026-11-28 approval for the lower garment and belt only. Sita is unchanged.

| Item | Record |
|---|---|
| New design | Ankle-length dhoti with layered curved folds, hanging centre pleat, belt with a round clasp. Code: `renderer/src/mythology/lakshmana/Dhoti.tsx`, shared by both |
| Reference | Image supplied by the owner and described by them as made with an AI image model. **Tool and licence unverified.** Used to draw from; not copied into the project or the video |
| Source basis | The cited pages say bark cloth (AY37, AY52). The new yellow and olive cloth departs from this. Yellow dress for Rama is common in art (Convention, **not verified**) |
| Check sheets | `output/art-test/rama/` (Sheet, Embrace, Walk), `output/art-test/lakshmana/` (Poses, Wide, CloseUp, FoldedHands-shot04) |
| Approval | Dhoti and belt **approved by the owner on 2026-11-29**, from still frames. Walk not yet watched in motion |
| Rama's upper cloth | Same day, the owner supplied a second image (also taken to be AI-made; **tool and licence unverified**) and asked for its sash in place of the deerskin. Code: `renderer/src/mythology/rama/Uttariya.tsx`. Departs from the black deerskin in AR34. **Approved by the owner on 2026-11-29**, from still frames. Lakshmana's upper cloth unchanged |

## Sources

Read on 2026-11-28 by an automated page reader. The readramayana pages mix summary and commentary and mostly show no verse numbers, so **Text** means "on that page", not checked against the Sanskrit.

| Code | Page | Used for |
|---|---|---|
| S35 | [Sundara Kanda 35](https://www.wisdomlib.org/hinduism/book/the-ramayana-of-valmiki/d/doc424594.html), Shastri translation; Hanuman speaks | Appearance of Rama and Lakshmana |
| AY37 | [Ayodhya Kanda 37](https://www.readramayana.com/kanda/ayodhya/37) | Bark dress; Sita's silk |
| AY39 | [Ayodhya Kanda 39](https://www.readramayana.com/kanda/ayodhya/39) | Sita's ornaments |
| AY52 | [Ayodhya Kanda 52](https://www.readramayana.com/kanda/ayodhya/52) | Matted hair, weapons |
| AR8 | [Aranya Kanda 8](https://www.readramayana.com/kanda/aranya/8) | Bows, quivers, swords |
| AR17 | [Aranya Kanda 17](https://www.readramayana.com/kanda/aranya/17) | Rama at Panchavati |
| AR34 | [Aranya Kanda 34](https://www.readramayana.com/kanda/aranya/34); Shurpanakha speaks | Dress, bow, Sita |
| AR46 | [Aranya Kanda 46](https://www.readramayana.com/kanda/aranya/46); Ravana sees Sita | Sita's silk and jewellery |

S35, AR34 and AR46 describe moments after this episode. We apply them to the whole exile look.

## Still open

- No visual reference has been chosen (public-domain art or approved sketches).
- Every **Convention** row needs a source before it can be called more than convention.
