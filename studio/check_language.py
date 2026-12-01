"""Prints the language and first words heard in a recording. Run with the Whisper environment:

E:\\AI-Models\\whisper-env\\Scripts\\python.exe -I -X utf8 studio/check_language.py <audio.wav>
"""
import json
import os
import sys
import sysconfig
from pathlib import Path

for folder in (Path(sysconfig.get_paths()["purelib"]) / "nvidia").glob("*/bin"):
    os.add_dll_directory(str(folder))
    os.environ["PATH"] = str(folder) + os.pathsep + os.environ["PATH"]

from faster_whisper import WhisperModel  # noqa: E402

model = WhisperModel(os.environ.get("WHISPER_MODEL", r"E:\AI-Models\faster-whisper-large-v3"),
                     device="cuda", compute_type="int8_float16")
segments, info = model.transcribe(sys.argv[1], clip_timestamps=[0, 12])
words = " ".join(s.text.strip() for s in segments)
print(json.dumps({"language": info.language, "probability": round(info.language_probability, 2), "heard": words},
                 ensure_ascii=False))
