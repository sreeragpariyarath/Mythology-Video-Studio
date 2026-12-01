# Prompts

Copy, fill the `<...>` parts, and paste. Full worked sets: [episode 002 sheets](../episodes/002-pundalik-vitthal/CHARACTER_PROMPTS.md) and [shots](../episodes/002-pundalik-vitthal/SHOT_PROMPTS.md). Written for ChatGPT's image tool.

## Start a session with an assistant

For an assistant that can open the project folder (for example Claude Code or Antigravity):

```text
Read AGENTS.md, then docs/HANDOVER.md and docs/WORKFLOW.md. Then tell me where the project stands and help me make the next video, one step at a time.
```

For a chat assistant without folder access (for example ChatGPT in a browser), attach `AGENTS.md`, `docs/WORKFLOW.md`, `docs/PROMPTS.md` and the current episode's files, then:

```text
These files describe my video project. Follow them. You cannot run commands, so give me prompts, check the pictures I send, and give me file contents and commands to run. Work one step at a time.
```

## Style

> Semi-realistic painted 2D illustration, visible brush texture, crisp planes of light and shadow, warm orange rim light, deep charcoal-violet background, minimal outlines.

## Character sheet

Attach one approved sheet as a style reference. New chat per character.

```text
Create a character reference sheet, landscape 3:2.
The attached image is only a reference for painting style, lighting and layout. Draw the new person described below; do not copy the attached person's face, skin, dress or ornaments.
Style: semi-realistic painted 2D illustration, visible brush texture, crisp planes of light and shadow, warm orange rim light, deep charcoal-violet background, minimal outlines.
Layout: a large head-and-shoulders close-up, then full body front, three-quarter, side and back. Identical face, dress and colours in every view. Dignified and respectful. No text, labels or watermark.

Character: <name>, <human or deity>, <age>. A new face, clearly different from any <man or woman> drawn before: <face shape, nose, eyebrows, eyes, mouth>. <Skin>. <Build>. <Hair>. <Dress and colours>. <Ornaments, with numbers>. <Forehead mark>. <Objects, and which hand>. Bare feet, standing directly on the ground.
Must not appear: <features of other characters>, a brick or pedestal.
```

## Shot picture

Attach the sheets of everyone in the shot, plus an approved picture of the place if there is one.

```text
Create one picture, portrait 9:16. A single scene, not a reference sheet: no collage, panels, repeated figures or colour swatches.
Attached character sheets show the people. Keep each person's face, skin colour, hair, forehead mark, dress and ornaments exactly as on their own sheet. Do not mix features between people. If a scene picture is also attached, use it only for the place and its colours, not for people or poses.
Style: semi-realistic painted 2D illustration, visible brush texture, crisp planes of light and shadow, warm orange rim light, minimal outlines. Paint every person, young or old, with the same brush style, not photographic.
Composition: keep all faces, hands and important objects in the upper 70% and away from the left and right edges. Keep the bottom 30% simple, only ground or floor, for captions.
Natural hands with five fingers. Dignified and respectful. No text, labels, watermark or border.

Scene: <place, time, light>. <Who does what, where they stand, expressions>. Exactly <number> people. <Details that must be right: marks, ornaments, objects and hands>. All feet are no lower than 70% of the picture height, with a clear margin on both sides and space above heads.
```

For a **close-up**, replace the Composition line and the last sentence with: `The face and hands are in the upper 70%. The body continues naturally to the bottom edge; no ground, fog or fading.`

## Fixes

```text
Change only <the fault>. Keep everything else exactly the same.
```

```text
Change only the framing. Show the same scene from slightly farther back and move everything higher, so that the feet are no lower than 70% of the picture height from the top, with plain empty ground filling the bottom 30%. Space above the head. Keep faces, poses, clothes, setting, lighting and painting style exactly the same.
```

## Voice

Google AI Studio, Audio tab, model Gemini 3.8 Flash TTS, one speaker (names and screen may change). Episode 002 used the voice **Enzo**.

Style field:

```text
A calm, warm Hindi storyteller telling a devotional folk story to a family. Slow, clear, even pace with gentle reverence and a little curiosity in the opening question. Pronounce every name carefully. Pause for about one second between paragraphs. A slightly softer tone for the words of <character>, without acting or drama. Read only the text, word for word.
```

Text field: the whole of `audio/narration.txt`, with its blank lines.

Free use: Google may use and review the text and audio. The usage terms are still an open question ([notes](../episodes/001-panchavati-kutiya/VOICE.md#licence-and-terms)); check them before publishing.
