"""Compares a narration recording with its script, using Whisper on this PC.

Usage:
  E:\\AI-Models\\whisper-env\\Scripts\\python.exe -I -X utf8 tools/check_narration.py <audio.wav> <script.txt> [out.json]

Prints the words where the transcription differs from the script. A difference is
a reason to listen, not proof of a mistake. On long recordings Whisper can break
down and repeat earlier words; if it does, cut the audio with ffmpeg and check it
in parts, each with the matching lines of the script. Set WHISPER_MODEL to use
another model folder.
"""
import difflib
import json
import os
import re
import sys
import sysconfig
from pathlib import Path

if len(sys.argv) < 3:
    sys.exit(__doc__)

# the CUDA libraries installed by pip are not on the DLL search path
for folder in (Path(sysconfig.get_paths()["purelib"]) / "nvidia").glob("*/bin"):
    os.add_dll_directory(str(folder))
    os.environ["PATH"] = str(folder) + os.pathsep + os.environ["PATH"]

from faster_whisper import WhisperModel  # noqa: E402

model = WhisperModel(os.environ.get("WHISPER_MODEL", r"E:\AI-Models\faster-whisper-large-v3"),
                     device="cuda", compute_type="int8_float16")
segments, info = model.transcribe(sys.argv[1], language="hi", word_timestamps=True)
words = [(w.word.strip(), round(float(w.start), 2), round(float(w.end), 2)) for s in segments for w in s.words]


def normalise(text):
    return re.sub(r"[।,.!?;:\"'“”‘’()\-—…|]", " ", text).split()


script = normalise(Path(sys.argv[2]).read_text(encoding="utf-8"))
heard = normalise(" ".join(w[0] for w in words))
matcher = difflib.SequenceMatcher(a=script, b=heard, autojunk=False)
matched = sum(block.size for block in matcher.get_matching_blocks())
print(f"{info.duration:.2f} s | script words {len(script)} | heard {len(heard)} | exact matches {matched}")
for tag, a, b, c, d in matcher.get_opcodes():
    if tag != "equal":
        print(f"{tag} | script: {' '.join(script[a:b])} | heard: {' '.join(heard[c:d])}")
if len(sys.argv) > 3:
    Path(sys.argv[3]).write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
