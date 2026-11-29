# Scenery

Shared settings for every episode. Reuse these parts before drawing anything new. Preview approved by the owner on 2026-11-29.

- Coordinates are screen pixels, 1080x1920. Put parts inside `<Layer>` (an SVG; `blur` softens it).
- Draw back to front: sky, moon, clouds, mountains, ground, trees, river, lotus, near ground, grass, flowers, characters, falling things.
- Animation follows the current frame, and positions come from `seed`, so renders repeat exactly. Change `seed` for a different arrangement.
- `mood` is `'day'` (default) or `'evening'`. Pass the same value to every part. Colours are in `PALETTE` (`core.tsx`). Moon, lotus, flower heads, falling things and fireflies keep one colour in both.
- Import from `../scenery`. Example scene: `Preview.tsx`.

## Parts

| Part | File | Settings (default) |
|---|---|---|
| `Sky` | Sky | `mood`, `horizon` (1100), `sun` `{x, y, r}` glow (none), `stars` (on in evening) |
| `Moon` | Sky | `x`, `y`, `r` (70), `glow` (0.6). Animate `y` for moonrise |
| `Cloud` | Sky | `x`, `y`, `size` (1), `mood`, `speed` px/s (8) |
| `Stars` | Sky | `count` (24), `height` (520) |
| `Glow` | Sky | `x`, `y`, `r`, `color`, `opacity` (0.8), `pulse` (0.06). Also for lamps |
| `Mountains` | Mountains | `mood`, `depth` `far`/`near`, `base` (1060), `height` (340), `peaks` (4), `seed`, `offset` for parallax |
| `Tree` | Trees | `x`, `y` (foot), `size` (1), `kind` `round`/`tall`/`bamboo`, `mood`, `deep` darker leaves, `wind` (1), `seed`, `line` (3), `flip` |
| `TreeLine` | Trees | `y`, `mood`, `count` (12), `size` (0.32), `seed`, `line` (2) |
| `Ground` | Ground | `y` (top edge), `mood`, `curve` (60), `tilt` (0), `deep` darker green |
| `Grass` | Ground | `y`, `spread` (80), `count` (14), `size`, `mood`, `wind`, `seed`, `from`, `to` |
| `GrassTuft` | Ground | `x`, `y`, `size`, `mood`, `wind`, `seed`, `line` |
| `Flowers` | Ground | `y`, `spread` (60), `count` (9), `size`, `colours` (`marigold`, `white`, `pink`, `red`), `mood`, `wind`, `seed`, `from`, `to` |
| `Flower` | Ground | `x`, `y`, `size`, `colour`, `mood`, `wind`, `seed` |
| `River` | Water | `top`, `bottom` (banks), `mood`, `flow` px/s (45, negative flows left), `shimmer` (1, 0 for none), `reflectX` moon reflection, `seed` |
| `Lotus` | Lotus | `x`, `y`, `size`, `open` (0.3–1), `bud` |
| `LotusPad` | Lotus | `x`, `y`, `size`, `mood`, `turn` (odd mirrors) |
| `LotusPatch` | Lotus | `x`, `y`, `width` (420), `height` (120), `count` (6), `size` (0.9), `mood`, `seed` |
| `FallingLeaves` | Air | `count` (5), `speed` (105), `size`, `swing` (60), `drift` (0), `colours`, `opacity`, `seed` |
| `FallingPetals` | Air | same; `count` 14, `speed` 80, `swing` 45, `drift` 12 |
| `Fireflies` | Air | `count` (22), `bottom` (1500), `height` (1400), `colour`, `size` |

## Hut and settings

Hut and both settings approved by the owner on 2026-11-29 (check sheet stills).

| Part | File | Settings (default) |
|---|---|---|
| `Hut` | Hut | `x`, `y` (middle of the platform's foot), `size` (1: about 940x720), `stage` 1–4 (4), `rise` 0–1 (1), `mood`, `lamp` 0–1 (on in evening, stage 4 only) |
| `Diya` | Hut | `x`, `y`, `size`, `lit` (1), `seed`. Lamp with flame and glow |
| `Pole` | Hut | bamboo from `a` to `b`: `r` (13), `joints` (3), `mood`, `line` |
| `BambooStack`, `GrassBundle`, `MudHeap`, `LeafPile` | Materials | `x`, `y`, `size`, `mood` |
| `BuildingSite` | Settings | `stage` (1), `rise` (1), `mood`, `moon`, children. Shot 7 |
| `FinishedHut` | Settings | `mood`, `moon` `{x, y}` (860, 360; `null` hides), `lamp`, `rise`, `petals` (on), children. Shots 8–11 |

- Stages: 1 mud walls, 2 bamboo posts and roof frame, 3 half-thatched roof, 4 finished.
- To grow the hut, show each stage in turn and animate its `rise` from 0 to 1.
- A setting is a whole screen: do not put it inside `<Layer>`. Its children are SVG elements in screen coordinates (feet at about y 1750, character scale 0.5).
- Both settings put the hut at `HUT_PLACE`, so cuts between them line up. For shot 11, animate `moon.y` and scale the setting down for the pull back.
- Shot 8 (approved by the owner on 2026-11-29): `DoorOffering` `x`, `y` (540, 1505 in `FinishedHut`), `size`, `mood`, `lit`; `OfferingTray` alone is the plate Lakshmana carries in `POSES.offer`. The full shot is `OfferingShot` (`placed`, `push`) in `episode001/Shot08.tsx`.

### Story details

| Detail | Status |
|---|---|
| Mud walls, long bamboo posts, thatch of grass and leaves, near the Godavari | Taken from the episode plan (Aranya Kanda, sarga 15); the translation was not re-read for this artwork |
| Levelled mud platform, creeper ties | On the translation pages read on 2026-11-29 (see the episode's FINAL_CHECK.md): levelled floor on both, creepers on one, jute twine on the other |
| Hut shape, door, windows, painted band, rolled mat, building order, materials on the ground, flower yard and path | Unverified: our design |
| Lamps and light at the door | Unverified: the plan's shot 8 asks for a lamp; we found no source for it |
| Lotuses and fruit brought for the rites | Taken from the episode plan (Aranya Kanda, sarga 15); the translation was not re-read for this artwork |
| Which fruits (mango, banana, wood apple, berries), leaf plate, lamp in front, folded hands | Unverified: our design |
| Evening, moon, petals, fireflies | Creative choices, not in the source |

Check sheet (stages 1–3 above; finished by day, in the evening, and with Rama and Sita below):

```
npx remotion still src/mythology/index.tsx HutSheet ../output/art-test/hut/Sheet.png --scale=0.5
```

Shot 8 check sheet:

```
npx remotion still src/mythology/index.tsx Shot08Sheet ../output/art-test/shot08/Sheet.png --scale=0.5
```

## Forest, river and title card

Approved by the owner on 2026-11-29, from still frames.

| Part | File | Settings (default) |
|---|---|---|
| `Forest` | Forest | whole screen: `mood`, `push` 0-1 (0), `leaves` (on), children. Shot 2 and the backdrop of shot 4 |
| `ArrivalShot` | `episode001/Shot02` | `walk` 0-1 |
| `RiverShot` | `episode001/Shot06` | `pan` 0-1, `drink` 0-1 (0); uses `Riverbank` from `AnimalsSheet` |
| `TitleCard` | `episode001/TitleCard` | `show` 0-1 (1) |

The forest layout is our design (unverified; not from the source).

```
npx remotion still src/mythology/index.tsx SettingsSheet ../output/art-test/settings/Sheet.png --scale=0.5
```

## Animals

For shot 6. Approved by the owner on 2026-11-29.

| Part | File | Settings (default) |
|---|---|---|
| `Swan` | Swan | `x`, `y` (middle of the body on the waterline), `size` (1: about 270x175), `mood`, `flip` (faces left), `glide` px/s in the direction faced (12), `seed` |
| `Deer` | Deer | `x`, `y` (between the feet), `size` (1: about 340x350 with antlers), `mood`, `flip`, `drink` 0–1 (0 head up, 1 muzzle at foot level), `antlers`, `ripples` (on, shown when drinking), `seed` |
| `Bank` | Bank | tongue of land for animals at the water: `to` (screen x of the tip), `y`, `depth` (120), `side` `left`/`right`, `mood` |

- Put a drinking deer so that its muzzle (about `x` + 218 × `size`, at `y`) is just beyond the bank, over water.
- Deer do not walk.

| Detail | Status |
|---|---|
| Lotuses, swans (हंस) and deer drinking by the Godavari | Taken from the episode plan (Aranya Kanda, sarga 15); the translation was not re-read for this artwork |
| White swan with an orange beak | Unverified: our reading of हंस, which some take to be a goose |
| Spotted deer (chital), stag with antlers | Unverified: our choice of species |

Check sheet (day and evening) and a 6 s clip:

```
npx remotion still src/mythology/index.tsx AnimalsSheet ../output/art-test/animals/Sheet.png --scale=0.5
npx remotion render src/mythology/index.tsx AnimalsPreview ../output/art-test/animals/animals-preview.mp4 --scale=0.5
```

## Preview

From `renderer/`. The clip is 10 s: 5 s day, then 5 s evening.

```
npx remotion render src/mythology/index.tsx SceneryPreview ../output/art-test/scenery/scenery-preview.mp4
```

Check sheet (day and evening side by side): add `--props` with a JSON file holding `{"sheet":true}`, use `still` with `--frame=45 --scale=0.5`.

`episode001/Shot04.tsx` uses `Forest`, blurred, as its backdrop.
