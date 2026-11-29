"""Render one episode from its story.json.

Usage: python tools/render.py episodes/<episode> [--draft]

The episode folder holds story.json and the images and sounds it names.
The video is written to output/videos/. --draft renders at half size.
"""

import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def main(args):
    draft = "--draft" in args
    folders = [a for a in args if not a.startswith("--")]
    if len(folders) != 1:
        sys.exit(__doc__)
    episode = Path(folders[0]).resolve()
    story = json.loads((episode / "story.json").read_text(encoding="utf-8"))

    named = []
    for item in [story] + story.get("shots", []):
        for key in ("music", "ambience", "voice"):
            if item.get(key):
                named.append(item[key]["file"])
        named += [item[key] for key in ("image", "closedImage") if item.get(key)]
        named += [sound["file"] for sound in item.get("sounds", [])]
    missing = sorted({n for n in named if not (episode / n).is_file()})
    if missing:
        sys.exit("Missing files in the episode folder:\n- " + "\n- ".join(missing))

    build = ROOT / "output" / "build"
    build.mkdir(parents=True, exist_ok=True)
    props = build / f"{episode.name}.json"
    props.write_text(json.dumps({"story": story}, ensure_ascii=False), encoding="utf-8")
    video = ROOT / "output" / "videos" / f"{episode.name}{'-draft' if draft else ''}.mp4"
    npx = shutil.which("npx")
    if not npx:
        sys.exit("npx not found. Install Node.js, then run npm ci in renderer/.")
    command = [npx, "remotion", "render", "src/mythology/index.tsx", "Story", str(video),
               f"--props={props}", f"--public-dir={episode}"]
    if draft:
        command.append("--scale=0.5")
    subprocess.run(command, cwd=ROOT / "renderer", check=True)
    print(video)


if __name__ == "__main__":
    main(sys.argv[1:])
