"""Contact sheets of a rendered episode: one still for every caption page.

Usage: python tools/check_frames.py episodes/<episode> <video.mp4>

Writes sheet1.png, sheet2.png ... to output/build/frames-<episode>/ (not in git).
Check that captions cover no face or feet, the camera cuts nothing off, and the
Hindi displays correctly. Needs only Python and ffmpeg.
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def ffmpeg(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *map(str, args)], check=True)


def main(folder, video):
    episode = Path(folder).resolve()
    story = json.loads((episode / "story.json").read_text(encoding="utf-8"))
    out = ROOT / "output" / "build" / f"frames-{episode.name}"
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob("*.png"):
        old.unlink()

    start, count = 0.0, 0
    for shot in story["shots"]:
        pages = []
        for word in shot.get("words", []):
            if pages and word["startMs"] - pages[-1][-1]["endMs"] < 300:
                pages[-1].append(word)
            else:
                pages.append([word])
        for page in pages:
            count += 1
            at = min(start + (page[-1]["startMs"] + 220) / 1000, start + shot["seconds"] - 0.05)
            ffmpeg("-ss", f"{at:.3f}", "-i", video, "-frames:v", 1, "-vf", "scale=270:480", out / f"p{count:03}.png")
        start += shot["seconds"]

    ffmpeg("-start_number", 1, "-i", out / "p%03d.png", "-vf", "tile=8x3:padding=6", out / "sheet%d.png")
    print(f"{count} caption pages -> {out}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
