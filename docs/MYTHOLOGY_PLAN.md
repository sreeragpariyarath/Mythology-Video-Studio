# Mythology Video Studio: research and plan

Date: 2026-11-28. Status: reviewed draft, waiting for approval.

## Goal

Vertical (9:16) Hindi story videos of 60–90 seconds about Indian mythological figures: animated 2D characters, Devanagari word-by-word captions, narration, music.

Assumptions to confirm: low budget, one reviewer (the owner), YouTube Shorts and Instagram Reels.

## Verdict

Feasible, with two unproven parts: whether the character art can reach the wanted quality, and whether a Hindi voice sounds good enough. Test both before building anything large. Full topic-to-video automation comes last.

## How the code knows what a character looks like

It does not. Code draws only the shapes it is given. An AI model has a general idea of Rama or Sita, but drawing from that idea gives results that drift between scenes and may break tradition. So each character is defined, approved and locked:

1. **Character sheet** (text): complexion, face, hair, clothing, ornaments, mark, weapon, colours, height relative to others, source of each choice.
2. **Visual reference**: public-domain art or our own approved sketches.
3. **Drawing**: layered parts (head, eyes, brows, mouth, hair, torso, upper arm, forearm, hands, legs, cloth, ornaments).
4. **Rig**: joints and named poses (stand, namaste, draw bow, sit, sleep) and expressions.
5. **Approval**: the owner signs off. Later scenes reuse the same component and never redraw it.

Variants (wedding, exile, court) are separate costumes on the same face and body.

## Starting character sheets

Basis: **Text** = checked in a translation. **Convention** = common in art, still to be verified. **Choice** = ours.

| Figure | Attributes | Basis |
|---|---|---|
| Rama | Dark complexion, lotus-petal eyes, broad shoulders, long arms | Text: Valmiki, Sundara Kanda 35 |
| Rama | Blue skin, bow and arrows, crown in royal scenes | Convention: painting traditions |
| Lakshmana | Golden complexion (the reference video draws him brown) | Text: same chapter |
| Rama, Lakshmana (exile) | Bark garments, ascetic dress | Text: Ayodhya Kanda 37 |
| Sita (exile) | Vasishtha objects to bark; she leaves in fine clothing and ornaments | Text: Ayodhya Kanda 37 and 39 |
| Hanuman | Simple lower cloth, few ornaments, often at Rama's feet | Convention: sculpture descriptions |
| Shiva | Third eye, crescent moon, Ganga in matted hair, serpent Vasuki, trishula, damaru, Nandi | Convention: encyclopedia summary |
| Shiva | Tiger skin | Convention: **not verified** |
| Urmila, Nidra Devi, Indrajit | To be researched before drawing | Open |

Translations and traditions differ. Pick one house style per series and record it.

Reference art: Metropolitan Museum Ramayana folios include open-access images. Check each object's rights page.

## Art production options

| Option | Strength | Weakness |
|---|---|---|
| A. Claude writes SVG components | Consistent, editable, no per-image cost | Quality unproven; hands and new angles are hard |
| B. Image model makes art, cut into layers, rigged in Remotion | Richer art quickly | Consistency between images, cleanup, hidden areas must be repaired, tool cost and terms |
| C. Illustrator draws layered characters, we animate | Highest control of quality | Cost and waiting time |

Plan: build Lakshmana with A. If it does not pass, try B (ask before spending on tools), then C. Do not copy another creator's characters, series name or branding; the reference video credits `@dhruv.animates`.

### Art test pass checklist

The owner compares still frames and a short clip with the reference, on a phone. All must be "yes":

1. Recognisable as Lakshmana without a label.
2. Face is appealing in close-up, with two expressions and a blink.
3. Hands look right in two poses (resting, holding a bow).
4. Joints show no gaps or breaks while moving.
5. Looks good in both a wide shot and a close-up.

Up to three revision rounds per option, then change option.

## Animation

- Remotion drives everything from the frame number. The free licence covers individuals and companies of up to three people, including commercial use; some organisation types have conditions. Recheck before relying on it, particularly for version 5.0.
- Start with SVG rigs written in React. Remotion also supports Lottie and Rive through its packages. Community 2D rig toolkits exist but are early prototypes.
- Shared effects: parallax camera, moon and fire glow, particles, petals, cross-fades.

## Hindi voice

Cost per episode should be small with hosted services (an estimated 1,000–1,500 characters).

| Option | Notes |
|---|---|
| Own or hired narrator | Likely the most natural; needs recording time; captions need alignment |
| Sarvam Bulbul | ₹3 (V3) or ₹2 (V4 Flash) per 1,000 characters; word timing not found in docs searched; confirm commercial terms |
| Google Chirp 3: HD (Hindi) | No SSML, so no mark-based word timing; free allowance seen only in search results |
| Google Neural2 / WaveNet (Hindi) | Support SSML; mark timepoints expected to work (inferred, test it) |
| ElevenLabs | Hosted; confirm plan terms and timing support |
| Indic Parler-TTS (local) | Apache 2.0, gated download; slow on CPU; its page recommends the newer Indic-Speak, whose licence has conditions |
| IndicF5 (local) | Listed MIT, commercial status questioned in an open issue |
| Meta MMS-TTS Hindi | Reported non-commercial: do not use |

Decide by listening: the same paragraph in three voices, judged blind by the owner.

## Music and sound effects

- A small approved library: ambient beds (night, court, forest), a few effects, one or two music tracks.
- Record source and licence for every file. YouTube Audio Library terms may not cover other platforms; check them.
- Narration stays clearly louder than music. The reference measures about -14 LUFS.

## Captions

- Devanagari, shown word by word, key words highlighted in gold. Never split a word into characters, which breaks conjuncts and vowel signs.
- Font candidates: Tiro Devanagari Hindi (SIL Open Font License), Noto Serif Devanagari. Adding either needs a download.
- Timing: from the voice service if it returns it; otherwise align the known script to the audio (for example `parseh/aligner-hi`, tagged Apache 2.0, tested by its author only on synthetic speech).

## Stories and sensitivity

- Every episode records its source and tradition. Urmila's 14-year sleep is described as coming from folk Ramayanas, including South Indian tellings; it was not confirmed in Valmiki. Say "लोक कथा के अनुसार".
- The first episode uses at most two or three characters and two settings. The Urmila story needs about six characters, so it comes later.
- Review before publishing: source, names, dress, respectful portrayal, no mockery, no invented quotation presented as scripture.
- In India, BNS section 299 addresses deliberate and malicious outrage of religious feelings. Careful sourcing reduces risk but does not rule out complaints. This is not legal advice.
- YouTube does not monetize content that looks mass-produced or templated, including templated storylines. Reusing characters is fine only if each story has original writing and visible creative work. Read the current disclosure rules for synthetic voice before publishing.

## Where Claude fits

To be decided. The copied pipeline calls Gemini, not Claude.

| Choice | Meaning |
|---|---|
| Claude Code sessions | Claude writes scripts, characters and scenes interactively; no pipeline integration; suits phases 0–4 |
| Claude API in the pipeline | Needed for unattended script and shot-list generation; paid per use; new code replacing the Gemini client |

Proposal: sessions for phases 0–4, decide on the API at phase 5.

## Data flow

```text
topic → sourced story notes → Hindi script → human approval
→ voice audio → word timings → shot list → Remotion render → review
```

A shot names only things that exist in the library: setting, characters, pose, expression, camera move, effects, caption words with times. Unknown names are rejected by validation, as in the current scene schema.

## Automation and token use

Models create assets once; code reuses them.

| Step per video | Done by | Model tokens |
|---|---|---|
| Hindi script | Model, owner approves | Small |
| Shot list from the existing library | Model | Small |
| Voice | Voice service or local model | No language-model tokens |
| Caption timing, validation, render | Code | None |
| Final review | Owner | None |
| New character or setting | Model, image tool or illustrator | Large, once |

A few thousand tokens per video for script and shots is an unmeasured estimate. Keep sessions small, return short structured output, and let code catch errors before asking a model to fix them. Working rules are in `CLAUDE.md`.

## Phases and pass conditions

| Phase | Work | Pass when |
|---|---|---|
| 0 | Confirm assumptions and first story; write its character sheets | Owner approves |
| 1 | Lakshmana art test | Art checklist passes |
| 2 | Voice test: three voices, one paragraph; check word timing | Owner likes a voice and timings are usable |
| 3 | 10-second night-hut scene with camera, voice, captions and ambient sound | Feels alive, readable on a phone, captions in sync |
| 4 | One full episode, assembled by hand | Owner would publish it |
| 5 | Library growth and script → shot list automation | Second episode takes clearly less effort |
| 6 | Automated checks and publishing routine | Repeatable, with human approval kept |

Phases 1 and 2 can run in either order. Record the time and money spent in phases 1–4; no schedule or budget is promised before that.

## Reuse from the copied code

| Part | Assessment |
|---|---|
| Remotion setup; 1080x1920 at 30 fps for `short` | Reuse |
| Script data model (segments, order, durations) | Adapt: add speaker and source; it ties narration to research claim IDs |
| Script generation and prompts | Rewrite: built around verified web claims, with short-form hooks |
| Scene schema and renderer | Replace vocabulary with settings, characters, poses and camera |
| Web research and claim checking | Set aside; sourced story notes are written and reviewed instead |
| Legacy `engine.py`, `pipeline.py`, `validation.py` | Retire; old limits such as 12-second scenes |
| Charts, informative theme, old `docs/PLAN.md`, README | Retire or rewrite |

This assessment comes from the script schema, the pipeline coordinator and code searches, not a full reading of every file.

## Open decisions

1. First story (small cast).
2. Voice: own recording or generated.
3. Monthly budget, including any image tool.
4. Series name.

## Sources

Checked on the page on 2026-11-28 (by an automated page reader):

- Valmiki translations: [Sundara Kanda 35](https://www.wisdomlib.org/hinduism/book/the-ramayana-of-valmiki/d/doc424594.html), [Ayodhya Kanda 37](https://www.readramayana.com/kanda/ayodhya/37), [Ayodhya Kanda 39](https://www.readramayana.com/kanda/ayodhya/39)
- [Urmila in folk Ramayanas](https://devdutt.com/lakshmans-wife-goes-to-sleep/)
- [Remotion licence FAQ](https://www.remotion.dev/docs/license/faq), [Remotion pricing](https://www.remotion.dev/docs/license/pricing)
- [Sarvam pricing](https://www.sarvam.ai/api-pricing), [Chirp 3: HD](https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd), [Google voice list](https://docs.cloud.google.com/text-to-speech/docs/list-voices-and-types), [SSML timepoints](https://docs.cloud.google.com/text-to-speech/docs/ssml)
- [Indic Parler-TTS](https://huggingface.co/ai4bharat/indic-parler-tts), [Hindi aligner](https://huggingface.co/parseh/aligner-hi)
- [Tiro Devanagari Hindi](https://fontsource.org/fonts/tiro-devanagari-hindi/about)
- [YouTube monetization policies](https://support.google.com/youtube/answer/1311392?hl=en)

Seen only in search results, verify before use (several are vendor blogs):

- [Shiva](https://en.wikipedia.org/wiki/Shiva), [Met Museum folio](https://www.metmuseum.org/art/collection/search/37955)
- [Third-party integrations](https://www.remotion.dev/docs/third-party), [2D rig toolkit](https://github.com/Trendtee/remotion-2d-rig-toolkit), [AI art to rig workflow](https://www.neolemon.com/blog/how-to-animate-ai-generated-characters/)
- [Google TTS pricing](https://cloud.google.com/text-to-speech/pricing) (page did not load), [IndicF5 licence issue](https://github.com/AI4Bharat/IndicF5/issues/35), [open Hindi TTS licences](https://www.sonexlabs.com/blog/best-open-source-hindi-tts)
- [Audio Library](https://support.google.com/youtube/answer/3376882?hl=en), [BNS court coverage](https://theprint.in/judiciary/iftar-on-ganga-to-mf-husain-paintings-the-elasticity-of-hurting-religious-sentiments-in-indian-courts/2935081/)
