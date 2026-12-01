"""Builds story.json from edit.json and the measured word timings.

Usage: python tools/make_story.py episodes/<episode>

Needs in the episode folder: edit.json, audio/words.json (tools/word_timings.py),
audio/narration.wav, the pictures, and any sound effects edit.json names
(tools/make_sfx.py). Makes audio/narration-loud.wav if it is missing, cuts the
background sound beds, and writes story.json. Needs only Python and ffmpeg.

edit.json is described in docs/WORKFLOW.md. Example:
episodes/002-pundalik-vitthal/edit.json
"""
import json
import subprocess
import sys
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

FPS = 30
PAGE_GAP_MS = 300  # the renderer starts a new caption page after a gap this long
PAGE_WORDS = 4
PUNCTUATION = "।,?!."


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-v", "error", *map(str, args)], check=True)


def bare(text):
    return text.strip(PUNCTUATION)


def auto_pages(words):
    """Caption page sizes: break at punctuation, or after PAGE_WORDS words."""
    sizes, count = [], 0
    for i, word in enumerate(words):
        count += 1
        ends_phrase = word["text"][-1] in PUNCTUATION and count >= 2
        if ends_phrase or count == PAGE_WORDS or i == len(words) - 1:
            sizes.append(count)
            count = 0
    return sizes


def paged(words, sizes, base, shot):
    """Times relative to the shot, with gaps only where a new caption page starts."""
    if sum(sizes) != len(words):
        sys.exit(f"shot {shot}: pages {sizes} add to {sum(sizes)}, but there are {len(words)} words:\n"
                 + " | ".join(w["text"] for w in words))
    out = [{"text": w["text"], "startMs": max(0, w["startMs"] - base), "endMs": max(0, w["endMs"] - base)}
           for w in words]
    page_ends = {sum(sizes[:i + 1]) - 1 for i in range(len(sizes))}
    for i in range(len(out) - 1):
        gap = out[i + 1]["startMs"] - out[i]["endMs"]
        if i in page_ends:
            out[i]["endMs"] = min(out[i]["endMs"], out[i + 1]["startMs"] - PAGE_GAP_MS)
        elif gap >= PAGE_GAP_MS:
            out[i]["endMs"] = out[i + 1]["startMs"] - 1
    return out


def middle(a_ms, b_ms):
    """The cut between two stretches of speech, in seconds to two places."""
    cent = Decimal("0.01")
    a, b = (Decimal(v) / 1000 for v in (a_ms, b_ms))
    a, b = (v.quantize(cent, ROUND_HALF_UP) for v in (a, b))
    return float(((a + b) / 2).quantize(cent, ROUND_HALF_UP))


def main(folder):
    episode = Path(folder).resolve()
    edit = json.loads((episode / "edit.json").read_text(encoding="utf-8"))
    timing = json.loads((episode / "audio/words.json").read_text(encoding="utf-8"))
    sfx = episode / "audio/sfx"

    loud = episode / "audio/narration-loud.wav"
    if not loud.exists():
        ffmpeg("-i", episode / "audio/narration.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
               "-ar", "48000", "-c:a", "pcm_s16le", loud)

    lines = {}
    for c in timing["captions"]:
        lines.setdefault(c["shot"], []).append(
            {"text": c["text"].strip(), "startMs": c["startMs"], "endMs": c["endMs"]})

    # the words of each shot: a whole narration line, or part of one
    chosen = []
    for shot in edit["shots"]:
        words = lines[shot["line"]]
        chosen.append(words[slice(*shot["words"])] if "words" in shot else words)
    used = sum(len(w) for w in chosen)
    if used != len(timing["captions"]):
        sys.exit(f"edit.json uses {used} words, the narration has {len(timing['captions'])}")

    cuts = [0.0] + [middle(a[-1]["endMs"], b[0]["startMs"]) for a, b in zip(chosen, chosen[1:])]
    cuts.append(float(Decimal(timing["durationMs"]) / 1000))

    story = {"title": edit["title"], "source": edit["source"], "shots": []}
    for i, (shot, words) in enumerate(zip(edit["shots"], chosen)):
        first, last = round(cuts[i] * FPS), round(cuts[i + 1] * FPS)
        item = {
            "id": shot["id"], "seconds": round((last - first) / FPS, 4),
            "narration": " ".join(w["text"] for w in words), "highlight": shot.get("highlight", []),
            "captionY": shot.get("captionY", 1620), "image": shot["image"],
            "focus": shot.get("focus", [50, 50]), "camera": shot.get("camera", "zoom-in"),
            "voice": {"file": "audio/narration-loud.wav", "from": round(first / FPS, 4)},
            "words": paged(words, shot.get("pages") or auto_pages(words),
                           round(first * 1000 / FPS), shot["id"]),
        }
        if shot.get("effects"):
            item["effects"] = shot["effects"]
        story["shots"].append(item)

    card = edit["titleCard"]
    title, source = edit["title"].split(), edit["source"].split()
    words = [{"text": t, "startMs": 200 + i * 120, "endMs": 320 + i * 120} for i, t in enumerate(title)]
    words += [{"text": t, "startMs": 2000 + i * 100, "endMs": int(card["seconds"] * 1000)}
              for i, t in enumerate(source)]
    story["shots"].append({
        "id": card["id"], "seconds": card["seconds"], "narration": " ".join(title + source),
        "highlight": title, "captionY": card.get("captionY", 760), "image": card["image"],
        "focus": card.get("focus", [50, 60]), "camera": card.get("camera", "zoom-in"),
        "effects": card.get("effects", ["glow"]), "words": words,
    })

    shots = {s["id"]: s for s in story["shots"]}
    ids = list(shots)
    start, at = {}, 0.0
    for s in story["shots"]:
        start[s["id"]] = at
        at += s["seconds"]
    plan = {i: [] for i in ids}

    def sound(name, volume=1.0, delay=0, offset=0):
        file = f"audio/sfx/{name}.wav"
        if not (episode / file).exists():
            sys.exit(f"missing {file}")
        item = {"file": file, "volume": volume}
        if delay:
            item["at"] = round(delay, 3)
        if offset:
            item["from"] = round(offset, 4)
        return item

    # background beds: one file per run of shots, so the sound carries across cuts
    for bed in edit.get("beds", []):
        first, last = bed["shots"]
        length = start[last] + shots[last]["seconds"] - start[first]
        fade = 0.35
        sfx.mkdir(parents=True, exist_ok=True)
        ffmpeg("-y", "-ss", bed.get("offset", 0), "-t", f"{length:.3f}", "-i", (episode / bed["source"]).resolve(),
               "-af", f"afade=t=in:d={fade},afade=t=out:st={length - fade:.3f}:d={fade}",
               "-c:a", "pcm_s16le", sfx / f"{bed['name']}.wav")
        for i in ids[ids.index(first):ids.index(last) + 1]:
            plan[i].append(sound(bed["name"], bed.get("volume", 1.0), offset=start[i] - start[first]))

    for one in edit.get("sounds", []):
        delay = one.get("at", 0)
        if "word" in one:
            found = [w for w in shots[one["shot"]]["words"] if bare(w["text"]) == one["word"]]
            if not found:
                sys.exit(f"shot {one['shot']}: no word {one['word']}")
            delay += found[0]["startMs"] / 1000
        plan[one["shot"]].append(sound(one["name"], one.get("volume", 1.0), delay))

    for s in story["shots"]:
        s["sounds"] = plan[s["id"]]
    (episode / "story.json").write_text(json.dumps(story, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(story['shots'])} shots, {sum(s['seconds'] for s in story['shots']):.2f} s -> "
          f"{episode / 'story.json'}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.stdout.reconfigure(encoding="utf-8")
    main(sys.argv[1])
