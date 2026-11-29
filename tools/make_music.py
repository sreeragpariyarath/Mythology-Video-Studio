"""Music for episode 001, made entirely in code: a synthesised flute over a plucked drone.

Our own melody on a five-note scale (Sa Re Ga Pa Dha, as in raga Bhupali). No samples or recordings.
Usage: python tools/make_music.py episodes/001-panchavati-kutiya/audio/music.wav
Needs only Python. The output is the same on every run.
"""
import array
import math
import random
import sys
import wave

RATE = 48000
LENGTH = 73.8
# Peak of the finished track: about -27 LUFS, some 13 dB under the narration.
LEVEL = 0.105
SA = 293.66  # D4

# Semitones from Sa. A trailing "." is the lower octave, "'" the upper one.
NOTES = {"P.": -5, "D.": -3, "S": 0, "R": 2, "G": 4, "P": 7, "D": 9, "S'": 12, "R'": 14, "G'": 16}

# (start in seconds, loudness, [(note, seconds)]). Phrases follow the shots of the episode.
PHRASES = [
    (0.8, 0.55, [("D.", 0.9), ("S", 2.6)]),
    (5.8, 0.75, [("S", 0.6), ("R", 0.6), ("G", 1.4), ("R", 0.5), ("G", 0.5), ("P", 2.0)]),
    (12.4, 0.65, [("P", 0.8), ("G", 0.6), ("R", 0.6), ("G", 2.2)]),
    (18.6, 0.50, [("R", 1.2), ("S", 0.7), ("D.", 0.7), ("S", 2.8)]),
    (25.0, 0.45, [("G", 0.9), ("R", 0.7), ("S", 1.8)]),
    (29.0, 0.65, [("S", 0.5), ("G", 0.5), ("P", 1.2), ("D", 0.8), ("P", 1.8)]),
    (34.0, 0.85, [("P", 0.6), ("D", 0.6), ("S'", 1.6), ("D", 0.5), ("P", 0.7), ("G", 1.8)]),
    (40.4, 0.65, [("S", 0.4), ("R", 0.4), ("G", 0.4), ("P", 0.8), ("G", 0.4), ("P", 0.4), ("D", 1.2), ("P", 1.6)]),
    (47.8, 0.70, [("G", 1.0), ("P", 0.7), ("D", 0.7), ("S'", 2.2)]),
    (53.6, 0.75, [("D", 0.7), ("S'", 0.7), ("R'", 1.0), ("S'", 2.0)]),
    (58.8, 0.90, [("P", 0.7), ("D", 0.7), ("S'", 0.8), ("G'", 1.8), ("R'", 0.7), ("S'", 1.3)]),
    (65.4, 0.80, [("R'", 1.0), ("S'", 0.8), ("D", 0.8), ("P", 1.4)]),
    (69.9, 0.95, [("G", 0.6), ("R", 0.6), ("S", 2.4)]),
]


def frequency(note):
    return SA * 2 ** (NOTES[note] / 12)


def smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def flute(out, rng):
    """One breath per phrase: pitch slides between notes, vibrato grows on held ones."""
    for start, level, notes in PHRASES:
        total = sum(d for _, d in notes)
        edges = []
        t = 0.0
        for note, dur in notes:
            edges.append((t, dur, frequency(note)))
            t += dur
        phase = 0.0
        noise = 0.0
        index = 0
        first = int(start * RATE)
        for n in range(int((total + 0.5) * RATE)):
            if first + n >= len(out):
                break
            time = n / RATE
            while index + 1 < len(edges) and time >= edges[index + 1][0]:
                index += 1
            begin, dur, target = edges[index]
            into = time - begin
            previous = edges[index - 1][2] if index else target * 0.97
            glide = smooth(into / 0.13)
            pitch = previous * (target / previous) ** glide
            vibrato = 0.006 * smooth((into - 0.35) / 0.6) * math.sin(2 * math.pi * 5.1 * time)
            phase += 2 * math.pi * pitch * (1 + vibrato) / RATE
            breath = smooth(time / 0.35) * smooth((total + 0.5 - time) / 0.8)
            # a slight dip at each new note, like the tongue or fingers moving
            breath *= 0.82 + 0.18 * smooth(into / 0.09) if index else 1.0
            noise += 0.12 * (rng.uniform(-1, 1) - noise)
            tone = math.sin(phase) + 0.22 * math.sin(2 * phase) + 0.07 * math.sin(3 * phase)
            out[first + n] += 0.30 * level * breath * (tone + 0.20 * noise)


def drone(out):
    """A tanpura-like cycle: Pa, high Sa twice, low Sa, each pluck ringing on."""
    cycle = [SA * 0.75, SA, SA, SA * 0.5]
    gap = 1.15
    ring = 4.5
    pluck = 0
    while pluck * gap < LENGTH - 1.5:
        pitch = cycle[pluck % 4] * (1.0015 if pluck % 4 == 2 else 1.0)
        first = int(pluck * gap * RATE)
        harmonics = [(k, 1 / k ** 1.25) for k in range(1, 9)]
        for n in range(int(ring * RATE)):
            if first + n >= len(out):
                break
            time = n / RATE
            envelope = smooth(time / 0.04) * math.exp(-time / 1.5) * smooth((ring - time) / 0.5)
            angle = 2 * math.pi * pitch * time
            tone = 0.0
            for k, amount in harmonics:
                # upper harmonics swell a little after the pluck, giving the shimmer
                swell = 1.0 if k < 4 else smooth(time / (0.12 * k)) * math.exp(-time / 2.0)
                tone += amount * swell * math.sin(k * angle)
            out[first + n] += 0.055 * envelope * tone
        pluck += 1


def reverb(dry, delays, feedback=0.74, wet=0.30):
    total = array.array("d", bytes(8 * len(dry)))
    for seconds in delays:
        size = int(seconds * RATE)
        line = [0.0] * size
        low = 0.0
        for n, value in enumerate(dry):
            echo = line[n % size]
            low += 0.35 * (echo - low)
            line[n % size] = value + feedback * low
            total[n] += echo
    return [d + wet * t / len(delays) for d, t in zip(dry, total)]


def highpass(signal, cutoff=90):
    """Removes the rumble below the drone."""
    keep = math.exp(-2 * math.pi * cutoff / RATE)
    for _ in range(2):
        last_in = last_out = 0.0
        result = []
        for value in signal:
            last_out = keep * (last_out + value - last_in)
            last_in = value
            result.append(last_out)
        signal = result
    return signal


def main(path):
    count = int(LENGTH * RATE)
    melody = array.array("d", bytes(8 * count))
    bed = array.array("d", bytes(8 * count))
    flute(melody, random.Random(1))
    drone(bed)
    mix = highpass([m + b for m, b in zip(melody, bed)])
    channels = [reverb(mix, (0.0437, 0.0531, 0.0677, 0.0797)), reverb(mix, (0.0461, 0.0563, 0.0641, 0.0833))]
    peak = max(max(abs(v) for v in c) for c in channels)
    samples = array.array("h")
    for n in range(count):
        time = n / RATE
        fade = smooth(time / 1.0) * smooth((LENGTH - time) / 2.5)
        for channel in channels:
            samples.append(int(channel[n] / peak * LEVEL * fade * 32767))
    with wave.open(path, "wb") as out:
        out.setnchannels(2)
        out.setsampwidth(2)
        out.setframerate(RATE)
        out.writeframes(samples.tobytes())
    print(path)


if __name__ == "__main__":
    main(sys.argv[1])
