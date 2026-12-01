"""Sound effects made entirely in code: no samples or recordings, so no third-party licence.

Usage: python tools/make_sfx.py episodes/<episode>/audio/sfx
Writes bell, crickets, anklets, whoosh, thud and chime. Needs only Python.
The output is the same on every run.
"""
import array
import math
import random
import sys
import wave
from pathlib import Path

RATE = 48000
TAU = 2 * math.pi


def silence(seconds):
    return [0.0] * int(seconds * RATE)


def add_tone(out, start, pitch, level, decay, attack=0.004):
    first = int(start * RATE)
    for n in range(first, min(len(out), first + int(decay * 6 * RATE))):
        t = (n - first) / RATE
        out[n] += level * min(1.0, t / attack) * math.exp(-t / decay) * math.sin(TAU * pitch * t)


def bell():
    """A temple bell: a few partials that are not whole multiples, the low ones ringing longest."""
    out = silence(4.5)
    for ratio, level, decay in ((1, 1.0, 1.4), (1.003, 0.6, 1.3), (2.0, 0.5, 0.9), (2.76, 0.35, 0.6), (5.4, 0.15, 0.25)):
        add_tone(out, 0.02, 520 * ratio, level, decay)
    return out


def crickets(seconds=30):
    """Two crickets chirping at slightly different rates."""
    rng = random.Random(2)
    out = silence(seconds)
    for pitch, period, level in ((4300, 0.83, 1.0), (3800, 1.17, 0.55)):
        at = rng.uniform(0, 0.4)
        while at < seconds - 0.2:
            for pulse in range(3):
                first = int((at + pulse * 0.038) * RATE)
                length = int(0.022 * RATE)
                for n in range(length):
                    envelope = math.sin(math.pi * n / length) ** 2
                    out[first + n] += level * envelope * math.sin(TAU * pitch * n / RATE)
            at += period * rng.uniform(0.9, 1.1)
    return out


def anklets():
    """Small metal bells shaken twice, like two soft steps."""
    rng = random.Random(3)
    out = silence(1.4)
    for step in (0.05, 0.6):
        for _ in range(14):
            add_tone(out, step + rng.uniform(0, 0.14), rng.uniform(3200, 7000), rng.uniform(0.2, 1.0), 0.05, 0.001)
    return out


def whoosh():
    """Air moving past: noise whose brightness rises and falls."""
    rng = random.Random(4)
    out = silence(0.5)
    low = lower = 0.0
    for n in range(len(out)):
        swell = math.sin(math.pi * n / len(out))
        low += (0.03 + 0.20 * swell) * (rng.uniform(-1, 1) - low)
        lower += 0.02 * (low - lower)
        out[n] = (low - lower) * swell ** 2
    return out


def thud():
    """A clay brick landing on earth."""
    rng = random.Random(5)
    out = silence(0.6)
    low = 0.0
    for n in range(len(out)):
        t = n / RATE
        low += 0.12 * (rng.uniform(-1, 1) - low)
        body = math.sin(TAU * (70 * t + 2.5 * (1 - math.exp(-t / 0.03)))) * math.exp(-t / 0.09)
        out[n] = min(1.0, t / 0.002) * (body + 1.6 * low * math.exp(-t / 0.045))
    return out


def chime():
    """Three soft rising notes."""
    out = silence(3.0)
    for start, pitch in ((0.02, 587.33), (0.22, 880.0), (0.42, 1174.66)):
        add_tone(out, start, pitch, 1.0, 0.8, 0.02)
        add_tone(out, start, pitch * 2.01, 0.15, 0.4, 0.02)
    return out


# name: (maker, peak in dB below full scale)
SOUNDS = {
    "bell": (bell, -14), "crickets": (crickets, -24), "anklets": (anklets, -22),
    "whoosh": (whoosh, -16), "thud": (thud, -9), "chime": (chime, -19),
}


def main(folder):
    folder = Path(folder)
    folder.mkdir(parents=True, exist_ok=True)
    for name, (maker, peak_db) in SOUNDS.items():
        signal = maker()
        scale = 10 ** (peak_db / 20) / max(abs(v) for v in signal) * 32767
        tail = int(0.02 * RATE)
        samples = array.array("h", (int(v * scale * min(1.0, (len(signal) - n) / tail)) for n, v in enumerate(signal)))
        with wave.open(str(folder / f"{name}.wav"), "wb") as out:
            out.setnchannels(1)
            out.setsampwidth(2)
            out.setframerate(RATE)
            out.writeframes(samples.tobytes())
        print(folder / f"{name}.wav")


if __name__ == "__main__":
    main(sys.argv[1])
