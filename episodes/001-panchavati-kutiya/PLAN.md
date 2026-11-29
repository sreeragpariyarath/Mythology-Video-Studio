# Episode 001: पंचवटी की कुटिया

> **2026-11-29:** this records the code-drawn version (git commit `100cc59`). The project now uses painted images; see [the plan](../../docs/MYTHOLOGY_PLAN.md). `story.json` here is a one-shot test of the new renderer.

Status: story and script approved by the owner on 2026-11-28 (build step 1 done). [Character sheets](../../docs/characters/README.md) approved on 2026-11-28 (step 2 done). Lakshmana drawn and art test approved on 2026-11-28 (step 3 done). Step 4 done: Rama drawn and approved on 2026-11-28, including the embrace with Lakshmana's back view. Sita drawn and approved on 2026-11-28 (output/art-test/sita/Sheet.png). Step 5: [narration and word timings](VOICE.md) made on 2026-11-29; caption sync is checked in step 6. [Step 6 test clip](TEST.md) approved on 2026-11-29 (step 6 done). Step 7: scenery and hut approved on 2026-11-29; [close-ups](../../output/art-test/closeups/Sheet.png) for shots 1, 5 and 7 approved on 2026-11-29; [swans and deer](../../output/art-test/animals/Sheet.png) approved on 2026-11-29; [shot 8's offering](../../output/art-test/shot08/Sheet.png) and Lakshmana's offer pose approved on 2026-11-29. [Forest, shot 4 backdrop, river pan and title card](../../output/art-test/settings/Sheet.png) approved on 2026-11-29 (step 7 done). Step 8 done: the owner approved the draft with [music and effects](SOUND.md) on 2026-11-29 (`output/art-test/episode001/episode001-draft.mp4`, half size). The bamboo knock was not added. Full-size render made on 2026-11-29: `output/videos/episode001-panchavati-kutiya.mp4` (not in git; render with the command below without `--scale`, to that path). [Step 9 final check](FINAL_CHECK.md) made on 2026-11-29; the owner's decisions are pending. Render from `renderer/`: `npx remotion render src/mythology/index.tsx Episode001 ../output/art-test/episode001/episode001-draft.mp4 --scale=0.5`.

- Length: about 70 seconds, 1080x1920, 30 fps
- Cast: Rama, Sita, Lakshmana
- Source: Valmiki Ramayana, Aranya Kanda, sarga 15, read in translation: [readramayana](https://www.readramayana.com/kanda/aranya/15), [Shastri translation](https://www.wisdomlib.org/hinduism/book/the-ramayana-of-valmiki/d/doc424112.html)

## Story

In exile, the three reach Panchavati. Rama asks Lakshmana to choose the place for their hut. Lakshmana answers that he is Rama's servant and asks Rama to choose. Rama takes his hand and picks a spot near the Godavari. Lakshmana builds the hut, bathes in the river, brings lotuses and fruit, and performs the entering rites. Rama, seeing it with Sita, embraces Lakshmana: an embrace is what he has to give, and with such a brother their father is not lost to them.

## Narration and shots

The narration is our retelling, not a quotation. Times are estimates until the voice is recorded.

| # | Seconds | Narration (also the caption) | Picture and movement | Highlight |
|---|---|---|---|---|
| 1 | 0–6 | जब राम के पास देने को कुछ नहीं था, तब उन्होंने क्या दिया? | Close-up of Rama's open hands, slow push in | कुछ नहीं |
| 2 | 6–12 | वनवास के दिन थे। राम, सीता और लक्ष्मण पंचवटी पहुँचे। | Wide forest, three walk in, layered camera move | पंचवटी |
| 3 | 12–17 | राम ने कहा, लक्ष्मण, कुटिया के लिए जगह तुम चुनो। | Medium shot of Rama turning to Lakshmana | तुम चुनो |
| 4 | 17–26 | लक्ष्मण ने हाथ जोड़े। बोले, सौ बरस बीत जाएँ, तब भी मैं आपका सेवक हूँ। जगह आप चुनिए। | Lakshmana close-up, folded hands, blink; Sita behind | सेवक |
| 5 | 26–32 | तब राम ने लक्ष्मण का हाथ थामा, और गोदावरी के पास एक जगह दिखाई। | Hands close-up, then Rama points | गोदावरी |
| 6 | 32–38 | जहाँ कमल खिले थे, हंस तैरते थे, और हिरण पानी पीने आते थे। | River pan: lotuses, swans, deer | कमल |
| 7 | 38–46 | फिर लक्ष्मण जुट गए। मिट्टी की दीवारें, बाँस के खंभे, और घास-पत्तों की छत। | Hut grows in three stages; hands tie bamboo | लक्ष्मण |
| 8 | 46–52 | कुटिया बनी, तो वे गोदावरी में नहाए, कमल और फल लाए, और पूजा की। | Offering of lotuses and fruit at the door, lamp glow | पूजा |
| 9 | 52–57 | राम और सीता ने कुटिया देखी। राम बहुत प्रसन्न हुए। | Rama and Sita before the finished hut, evening light | प्रसन्न |
| 10 | 57–63 | उन्होंने लक्ष्मण को गले लगाया, और कहा, देने को मेरे पास बस यही है। | Embrace, slow circle-like drift, petals | बस यही |
| 11 | 63–68 | तुम साथ हो, तो लगता है पिताजी अब भी हमारे साथ हैं। | Pull back: three figures, hut, moon rising | पिताजी |
| 12 | 68–72 | (no narration) | Title: पंचवटी की कुटिया. Source: वाल्मीकि रामायण, अरण्य काण्ड, सर्ग 15 | |

Creative choices not in the source: the opening question, evening and moonlight, petals, camera moves, Lakshmana's hands tying bamboo.

## Artwork needed

| Item | Detail |
|---|---|
| Rama | Exile dress, topknot, bow; poses: stand, turn, point, open hands, embrace |
| Lakshmana | Exile dress, bow and quiver; poses: walk, folded hands, tie bamboo, offer, embrace |
| Sita | Fine clothing and ornaments; poses: walk, stand, look |
| Close-ups | Open hands, joined hands, hands tying bamboo |
| Settings | Forest, Godavari bank, building site, finished hut (day and evening) |
| Animals | Swans, deer (simple, mostly side view) |
| Effects | Parallax, water shimmer, leaves, petals, lamp glow, moon |

Hardest items: the embrace, the hands, and the deer. If one fails, use a silhouette or a closer shot.

## Sound

- One Hindi narrator, calm pace.
- Ambient forest and river, soft flute-like music, a few effects (bamboo, water, lamp).
- Licence recorded for every file.

## Build order

Each row is one fresh session.

| Step | Work | Pass when |
|---|---|---|
| 1 | Approve story and script | Owner agrees with every line |
| 2 | Character sheets for the three | Owner approves |
| 3 | Draw Lakshmana | Art checklist in the main plan passes |
| 4 | Draw Rama and Sita in the same style | All three look like one world |
| 5 | Voice test, then record narration and word timings | Voice liked, timings usable |
| 6 | 10-second test: shot 4 with captions and voice | Alive and readable on a phone |
| 7 | Settings, close-ups, animals | Still frames approved |
| 8 | Assemble all shots, add music and effects | Full watch-through approved |
| 9 | Final check: facts, spelling, respectful portrayal, licences | Owner would publish it |

## Decisions and permissions

- Voice: own recording or generated.
- Ask before downloading the Hindi font, audio files or voice tools, and before any spending.
- A Hindi speaker should proofread the script; it was written by an AI model.
