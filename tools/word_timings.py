"""Caption word timings from a known script and its narration audio.

Usage: python tools/word_timings.py episodes/<episode>/audio

Reads narration.txt (one paragraph per shot) and narration.wav, finds the pauses
with ffmpeg, matches each stretch of speech to a run of words, and shares its
time among those words by syllable count. Writes words.json. Needs only Python
and ffmpeg. Times at pauses are measured; times between pauses are estimates.
"""

import json
import re
import subprocess
import sys
import wave
from pathlib import Path

NOISE_DB = -38
MIN_PAUSE = 0.3
NO_PUNCTUATION_PENALTY = 0.3
PUNCTUATION = ",।?!"


def weight(word):
    """Approximate spoken length: syllables, with a little extra per word."""
    letters = re.findall(r"(?<!्)[ऄ-हक़-ॡ]", word)
    long_vowels = re.findall(r"[आईऊाीूे-ौ]", word)
    return len(letters) + 0.3 * len(long_vowels) + 0.3


def speech_stretches(audio):
    with wave.open(str(audio)) as f:
        duration = f.getnframes() / f.getframerate()
    log = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(audio), "-af",
         f"silencedetect=noise={NOISE_DB}dB:d={MIN_PAUSE}", "-f", "null", "-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace", check=True,
    ).stderr
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
    edges = [0.0]
    for start, end in zip(starts, ends):
        edges += [max(start, 0.0), end]
    edges.append(duration)
    stretches = [(a, b) for a, b in zip(edges[::2], edges[1::2]) if b - a > 0.05]
    return stretches, duration


def match(words, shot_ends, stretches):
    """Split the words into one non-empty run per stretch (dynamic programming)."""
    n, m = len(stretches), len(words)
    total = [0.0]
    for word in words:
        total.append(total[-1] + weight(word))
    rate = sum(b - a for a, b in stretches) / total[-1]
    best = {(0, 0): (0.0, None)}
    for i, (a, b) in enumerate(stretches, 1):
        for j in range(i, m + 1):
            for k in range(i - 1, j):
                if (i - 1, k) not in best:
                    continue
                if any(k < end < j for end in shot_ends):  # a shot break needs a pause
                    continue
                expected = rate * (total[j] - total[k])
                cost = best[i - 1, k][0] + (b - a - expected) ** 2 / expected
                if words[j - 1][-1] not in PUNCTUATION:
                    cost += NO_PUNCTUATION_PENALTY
                if (i, j) not in best or cost < best[i, j][0]:
                    best[i, j] = (cost, k)
    if (n, m) not in best:
        sys.exit("Could not match the pauses to the script. Check the audio or NOISE_DB.")
    runs, j = [], m
    for i in range(n, 0, -1):
        k = best[i, j][1]
        runs.append((k, j))
        j = k
    return runs[::-1]


def main(folder):
    folder = Path(folder)
    text = (folder / "narration.txt").read_text(encoding="utf-8").strip()
    shots = [p.split() for p in re.split(r"\n\s*\n", text)]
    words = [w for shot in shots for w in shot]
    shot_of = [n for n, shot in enumerate(shots, 1) for _ in shot]
    shot_ends = [sum(len(s) for s in shots[:n]) for n in range(1, len(shots) + 1)]

    stretches, duration = speech_stretches(folder / "narration.wav")
    captions = []
    for (start, end), (k, j) in zip(stretches, match(words, shot_ends, stretches)):
        share = (end - start) / sum(weight(w) for w in words[k:j])
        t = start
        for index in range(k, j):
            stop = t + share * weight(words[index])
            captions.append({
                "text": " " + words[index], "startMs": round(t * 1000), "endMs": round(stop * 1000),
                "timestampMs": None, "confidence": None, "shot": shot_of[index],
            })
            t = stop
        print(f"{start:6.2f}-{end:6.2f}  {' '.join(words[k:j])}")

    assert [c["text"].strip() for c in captions] == words
    timed = []
    for n in range(1, len(shots) + 1):
        own = [c for c in captions if c["shot"] == n]
        timed.append({"shot": n, "speechStartMs": own[0]["startMs"], "speechEndMs": own[-1]["endMs"]})
    out = {"audio": "narration.wav", "durationMs": round(duration * 1000),
           "method": "pauses measured; word times between pauses estimated",
           "shots": timed, "captions": captions}
    (folder / "words.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(captions)} words, {len(shots)} shots, {duration:.2f} s -> {folder / 'words.json'}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main(sys.argv[1])
