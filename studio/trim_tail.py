"""Removes a short burst of noise that text-to-speech sometimes adds after the last word.

Usage: python studio/trim_tail.py <narration.wav> [--dry-run]
Looks at the last 2.5 seconds: if a pause of at least 0.25 s is followed by under 0.9 s of sound
before the end, the sound after the pause is cut. Prints what it found. Standard library only.
"""
import array
import math
import sys
import wave

WINDOW = 0.02
QUIET_DB = -42
MIN_GAP = 0.25
MAX_BURST = 0.9
LOOK_BACK = 2.5


def trim(path, dry_run=False):
    with wave.open(path) as source:
        params = source.getparams()
        frames = source.readframes(params.nframes)
    if params.sampwidth != 2:
        return "skipped: not 16-bit audio"
    samples = array.array("h", frames)
    channels, rate = params.nchannels, params.framerate
    step = int(rate * WINDOW) * channels
    levels = []
    for start in range(0, len(samples), step):
        chunk = samples[start:start + step]
        rms = math.sqrt(sum(v * v for v in chunk) / max(1, len(chunk))) / 32768
        levels.append(20 * math.log10(rms) if rms > 0 else -120)
    first = max(0, len(levels) - int(LOOK_BACK / WINDOW))
    gap_start = gap_len = None
    run = 0
    for i in range(first, len(levels)):
        if levels[i] < QUIET_DB:
            run += 1
        else:
            if run * WINDOW >= MIN_GAP:
                gap_start, gap_len = i - run, run
            run = 0
    if gap_start is None:
        return "nothing to trim"
    burst = (len(levels) - (gap_start + gap_len)) * WINDOW
    if run * WINDOW >= MIN_GAP or burst > MAX_BURST or burst <= 0:
        return f"nothing to trim (last sound {burst:.2f} s)"
    keep = (gap_start + int(0.15 / WINDOW)) * step
    note = f"cut {burst:.2f} s of sound after a {gap_len * WINDOW:.2f} s pause; new length {keep / channels / rate:.2f} s"
    if not dry_run:
        with wave.open(path, "wb") as out:
            out.setparams(params)
            out.writeframes(samples[:keep].tobytes())
    return note


if __name__ == "__main__":
    print(trim(sys.argv[1], "--dry-run" in sys.argv))
