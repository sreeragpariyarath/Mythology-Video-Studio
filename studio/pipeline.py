"""Long tasks for the Studio: voice, timings, renders, checks, GitHub and backups.

Each task runs in a background thread as a job; the website polls its status.
The steps call the existing tools in tools/, so the terminal way keeps working.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import threading
import time
import traceback
import uuid
from pathlib import Path

import store
import trim_tail
import tts
from store import ROOT, StudioError

PYTHON = sys.executable
WHISPER_PYTHON = Path(r"E:\AI-Models\whisper-env\Scripts\python.exe")
SETTINGS = Path(__file__).resolve().parent / "settings.json"
ENV = ROOT / ".env"
DEFAULTS = {"ttsModel": "gemini-3.8-flash-tts", "voice": "Enzo", "style": tts.STYLE,
            "backupFolder": str(Path.home() / "Videos" / "Mythology")}
NO_WINDOW = getattr(subprocess, "CREATE_NO_WINDOW", 0)

JOBS = {}
BUSY = threading.Lock()  # one heavy task at a time


# ---------------------------------------------------------------- settings

def refresh_path():
    """PATH as Windows has it now, so newly installed programs are found."""
    if os.name != "nt":
        return
    import winreg
    parts = []
    for hive, key in ((winreg.HKEY_LOCAL_MACHINE, r"SYSTEM\CurrentControlSet\Control\Session Manager\Environment"),
                      (winreg.HKEY_CURRENT_USER, "Environment")):
        try:
            with winreg.OpenKey(hive, key) as handle:
                parts.append(os.path.expandvars(winreg.QueryValueEx(handle, "Path")[0]))
        except OSError:
            pass
    if parts:
        os.environ["PATH"] = os.pathsep.join(parts + [os.environ.get("PATH", "")])


def read_env():
    values = {}
    if ENV.exists():
        for line in ENV.read_text(encoding="utf-8").splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                name, value = line.split("=", 1)
                values[name.strip()] = value.strip().strip('"')
    return values


def write_env(name, value):
    lines = ENV.read_text(encoding="utf-8").splitlines() if ENV.exists() else []
    lines = [line for line in lines if not line.split("=", 1)[0].strip() == name]
    if value:
        lines.append(f"{name}={value}")
    ENV.write_text("\n".join(lines) + ("\n" if lines else ""), encoding="utf-8")


def settings():
    data = dict(DEFAULTS)
    if SETTINGS.exists():
        data.update(store.read_json(SETTINGS))
    data["style"] = tts.short_style(data["style"])
    return data


def settings_view():
    data = settings()
    data["hasKey"] = bool(read_env().get("GEMINI_API_KEY"))
    data["voices"] = tts.VOICES
    data["gitName"] = git_output("config", "user.name")
    data["gitEmail"] = git_output("config", "user.email")
    data["github"] = github_account()
    data["whisper"] = WHISPER_PYTHON.exists()
    return data


def save_settings(change):
    data = settings()
    for key in ("ttsModel", "voice", "style", "backupFolder"):
        if isinstance(change.get(key), str) and change[key].strip():
            data[key] = change[key].strip()
    store.write_json(SETTINGS, {k: data[k] for k in DEFAULTS})
    if change.get("apiKey"):
        write_env("GEMINI_API_KEY", change["apiKey"].strip())
    if change.get("clearKey"):
        write_env("GEMINI_API_KEY", "")
    for key, option in (("gitName", "user.name"), ("gitEmail", "user.email")):
        if isinstance(change.get(key), str) and change[key].strip():
            git("config", option, change[key].strip())


# ---------------------------------------------------------------- jobs

class Job:
    def __init__(self, title, episode):
        self.id = uuid.uuid4().hex[:10]
        self.title, self.episode = title, episode
        self.status, self.step, self.log, self.progress = "running", "Starting", [], None
        self.error, self.result = None, {}
        self.started = time.time()

    def say(self, step):
        self.step = step
        self.log.append(f"— {step}")

    def view(self):
        return {"id": self.id, "title": self.title, "episode": self.episode, "status": self.status,
                "step": self.step, "log": self.log[-40:], "progress": self.progress, "error": self.error,
                "result": self.result, "seconds": round(time.time() - self.started)}


def start(title, episode, task, *args):
    if not BUSY.acquire(blocking=False):
        raise StudioError("Another task is still running. Wait for it to finish.")
    job = Job(title, episode)
    JOBS[job.id] = job

    def work():
        try:
            task(job, *args)
            job.status, job.step = "done", "Finished"
        except (StudioError, tts.TTSError) as error:
            job.status, job.error = "failed", str(error)
        except Exception as error:  # noqa: BLE001 - shown to the person, details in the log
            job.status, job.error = "failed", f"Something went wrong: {error}"
            job.log.append(traceback.format_exc())
        finally:
            BUSY.release()

    threading.Thread(target=work, daemon=True).start()
    return job.view()


def running_job():
    return next((j.view() for j in JOBS.values() if j.status == "running"), None)


def run(job, command, failure, cwd=ROOT, env=None):
    """Runs a command, keeping its output in the job log. Raises StudioError(failure) if it fails."""
    process = subprocess.Popen([str(c) for c in command], cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                               stdin=subprocess.DEVNULL, env=env, creationflags=NO_WINDOW)
    buffer = b""
    lines = []
    while True:
        chunk = process.stdout.read1(4096) if hasattr(process.stdout, "read1") else process.stdout.read(4096)
        if not chunk:
            break
        buffer += chunk
        *done, buffer = re.split(rb"[\r\n]+", buffer)
        for raw in done:
            line = raw.decode("utf-8", "replace").strip()
            if not line:
                continue
            lines.append(line)
            found = re.search(r"(Rendered|Encoded) (\d+)/(\d+)", line)
            if found:
                job.progress = round(100 * int(found.group(2)) / max(1, int(found.group(3))))
                job.step = f"{found.group(1)} frames {found.group(2)} of {found.group(3)}"
                continue
            found = re.search(r"Getting Headless Shell - ([\d.]+) Mb/([\d.]+) Mb", line)
            if found:
                job.step = f"First-time download of the video engine: {found.group(1)} of {found.group(2)} MB"
                continue
            if not re.match(r"(Bundling|Copying public dir) ", line):
                job.log.append(line)
    if buffer.strip():
        lines.append(buffer.decode("utf-8", "replace").strip())
        job.log.append(lines[-1])
    if process.wait() != 0:
        detail = " ".join(lines[-3:])
        raise StudioError(f"{failure} Details: {detail}" if detail else failure)
    return lines


# ---------------------------------------------------------------- voice and timings

def timings(job, episode_id):
    path = store.folder(episode_id)
    job.say("Measuring the pauses and word times")
    try:
        run(job, [PYTHON, "tools/word_timings.py", path / "audio"],
            "The pauses in the voice do not match the script lines.")
    except StudioError as error:
        raise StudioError(str(error) + " Each script line needs a clear pause after it. Regenerate the voice, "
                          "or check that the recording reads every line.") from error
    words = store.read_json(path / "audio/words.json")
    job.result = {"seconds": round(words["durationMs"] / 1000, 1), "lines": len(words["shots"])}


def retire(path, names):
    """Moves files that are being replaced into candidates/, so nothing is lost."""
    keep = path / "candidates"
    keep.mkdir(exist_ok=True)
    stamp = time.strftime("%Y%m%d-%H%M%S")
    for name in names:
        file = path / name
        if file.exists():
            shutil.move(str(file), str(keep / f"old-{stamp}-{file.name}"))


def generate_voice(job, episode_id, voice, style):
    path = store.folder(episode_id)
    episode = store.load(episode_id)
    if not episode["script"]["approved"]:
        raise StudioError("Approve the script first.")
    options = settings()
    text = (path / "audio/narration.txt").read_text(encoding="utf-8")
    job.say(f"Asking Google for the voice ({voice}); this takes about a minute")
    audio = tts.synthesize(text, voice, style, options["ttsModel"], read_env().get("GEMINI_API_KEY", ""))
    retire(path, ["audio/narration.wav", "audio/narration-loud.wav", "audio/words.json"])
    (path / "audio/narration.wav").write_bytes(audio)
    episode["voice"] = {"source": "Gemini API", "model": options["ttsModel"], "voice": voice,
                        "style": tts.short_style(style), "date": store.today()}
    store.save(episode)
    job.say("Removing noise after the last word")
    job.log.append(trim_tail.trim(str(path / "audio/narration.wav")))
    check_language(job, path / "audio/narration.wav")
    timings(job, episode_id)


def check_language(job, audio):
    """Stops if the start of the recording is not Hindi (for example, instructions read aloud in English)."""
    if not WHISPER_PYTHON.exists():
        job.log.append("Language check skipped: Whisper is not installed.")
        return
    job.say("Checking that the voice speaks Hindi")
    lines = run(job, [WHISPER_PYTHON, "-I", "-X", "utf8", "studio/check_language.py", audio],
                "Could not check the voice's language.")
    found = json.loads(next(l for l in reversed(lines) if l.startswith("{")))
    job.result = {"heard": found["heard"]}
    english = re.findall(r"[A-Za-z]{3,}", found["heard"])
    if found["language"] != "hi" or len(english) >= 3:
        raise StudioError(f"The voice is not Hindi (heard {found['language']}: “{found['heard'][:120]}”). "
                          "Press Make the voice again. If it repeats, make the voice by hand in Google AI Studio "
                          "and drop the file below.")


def import_voice(job, episode_id, upload):
    path = store.folder(episode_id)
    job.say("Converting the recording")
    temp = path / "audio" / "narration-new.wav"
    run(job, ["ffmpeg", "-v", "error", "-y", "-i", upload, "-ac", "1", "-c:a", "pcm_s16le", temp],
        "Could not read that sound file.")
    retire(path, ["audio/narration.wav", "audio/narration-loud.wav", "audio/words.json"])
    os.replace(temp, path / "audio/narration.wav")
    Path(upload).unlink(missing_ok=True)
    episode = store.load(episode_id)
    episode["voice"] = {"source": "recording added by hand", "date": store.today()}
    store.save(episode)
    timings(job, episode_id)


def check_pronunciation(job, episode_id):
    if not WHISPER_PYTHON.exists():
        raise StudioError("The local Whisper model is not installed on this PC.")
    path = store.folder(episode_id)
    job.say("Listening to the voice with Whisper (about a minute)")
    env = dict(os.environ, PYTHONIOENCODING="utf-8")
    lines = run(job, [WHISPER_PYTHON, "-I", "-X", "utf8", "tools/check_narration.py", path / "audio/narration.wav",
                      path / "audio/narration.txt"], "Whisper could not check the voice.", env=env)
    job.result = {"lines": [l for l in lines if " | script:" in l or "matches" in l]}


# ---------------------------------------------------------------- video

def make_video(job, episode_id, full):
    path = store.folder(episode_id)
    episode = store.load(episode_id)
    edit = store.build_edit(episode)
    if not (path / "audio/narration.wav").exists():
        raise StudioError("Make the voice first.")
    words = path / "audio/words.json"
    if store.mtime(words) < store.mtime(path / "audio/narration.wav"):
        timings(job, episode_id)
    needed = {b["source"] for b in edit["beds"] if b["source"].startswith("audio/")}
    needed |= {f"audio/sfx/{s['name']}.wav" for s in edit["sounds"]}
    if any(not (path / n).exists() for n in needed):
        job.say("Making the sound effects")
        run(job, [PYTHON, "tools/make_sfx.py", path / "audio/sfx"], "Could not make the sound effects.")
    job.say("Preparing shots, captions and sounds")
    store.write_json(path / "edit.json", edit)
    run(job, [PYTHON, "tools/make_story.py", path], "Could not prepare the video data.")
    job.say("Making the " + ("final full-size video (about 2–4 minutes)" if full else "draft video (about 1–2 minutes)"))
    job.progress = 0
    run(job, [PYTHON, "tools/render.py", path] + ([] if full else ["--draft"]), "The video could not be made.")
    name = f"{episode_id}{'' if full else '-draft'}.mp4"
    episode = store.load(episode_id)
    episode.setdefault("rendered", {})["final" if full else "draft"] = store.fingerprint(episode)
    store.save(episode)
    job.result = {"video": f"/video/{name}?t={int(time.time())}"}
    if not full:
        job.say("Making still frames of every caption")
        job.progress = None
        run(job, [PYTHON, "tools/check_frames.py", path, store.VIDEOS / name], "Could not make the still frames.")
        frames = ROOT / "output" / "build" / f"frames-{episode_id}"
        job.result["frames"] = [f"/frames/{episode_id}/{p.name}?t={int(time.time())}"
                                for p in sorted(frames.glob("sheet*.png"))]


def backup(job, episode_id, target):
    target = Path(target or settings()["backupFolder"]).expanduser()
    target.mkdir(parents=True, exist_ok=True)
    copied = []
    for name in (f"{episode_id}.mp4", f"{episode_id}-draft.mp4"):
        source = store.VIDEOS / name
        if source.exists():
            job.say(f"Copying {name}")
            shutil.copy2(source, target / name)
            copied.append(str(target / name))
    if not copied:
        raise StudioError("There is no video to back up yet.")
    job.result = {"copied": copied}


# ---------------------------------------------------------------- GitHub

def git(*args, check=True):
    result = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8",
                            errors="replace", creationflags=NO_WINDOW)
    if check and result.returncode != 0:
        raise StudioError(f"Git failed: {(result.stderr or result.stdout).strip()[-300:]}")
    return result.stdout.strip()


def git_output(*args):
    try:
        return git(*args, check=False)
    except OSError:
        return ""


def github_account():
    try:
        result = subprocess.run(["gh", "auth", "status"], capture_output=True, text=True, encoding="utf-8",
                                errors="replace", creationflags=NO_WINDOW)
    except OSError:
        return None
    found = re.search(r"account (\S+)", result.stdout + result.stderr)
    return found.group(1) if found and result.returncode == 0 else None


def save_to_github(job, episode_id):
    store.folder(episode_id)
    if not github_account():
        raise StudioError("Not signed in to GitHub on this PC. See the Settings page.")
    if not git_output("config", "user.name") or not git_output("config", "user.email"):
        raise StudioError("Add your name and email for GitHub on the Settings page first.")
    paths = ["--", f"episodes/{episode_id}", "stories/backlog.json"]
    if not git("status", "--porcelain", *paths):
        job.say("Nothing new to save")
        job.result = {"nothing": True}
        return
    # Always start from an up-to-date main, on a new branch, so an old merged branch is never reused.
    job.say("Using a new branch")
    if git("branch", "--show-current") != "main":
        git("switch", "main")
    run(job, ["git", "pull", "--ff-only", "origin", "main"], "Could not update this PC from GitHub.")
    branch = f"episode/{episode_id}-{time.strftime('%Y%m%d-%H%M%S')}"
    git("switch", "-c", branch)
    try:
        job.say("Saving the episode files")
        git("add", *paths)
        title = store.load(episode_id)["title"]
        git("commit", "-m", f"feat(episode): {episode_id} {title}")
        job.say("Uploading to GitHub")
        run(job, ["git", "push", "-u", "origin", branch], "Could not upload to GitHub.")
        job.say("Opening a pull request")
        lines = run(job, ["gh", "pr", "create", "--base", "main", "--head", branch, "--title",
                          f"Episode {episode_id}", "--body", "Made in the Mythology Video Studio."],
                    "Could not open the pull request.")
        pr = next((l for l in lines if l.startswith("https://")), "")
        job.say("Merging into the main version")
        run(job, ["gh", "pr", "merge", branch, "--merge"], "Could not merge the pull request.")
    finally:
        git("switch", "main", check=False)
    job.say("Updating this PC")
    run(job, ["git", "pull", "--ff-only", "origin", "main"], "Could not update this PC from GitHub.")
    git("branch", "-d", branch, check=False)
    job.result = {"pr": pr, "branch": branch}


def merge_on_github(job, episode_id):
    """Kept for old pages: saving now also merges."""
    save_to_github(job, episode_id)


def open_in_explorer(relative):
    path = store.inside(ROOT, relative)
    if not path.exists():
        raise StudioError("That file or folder does not exist yet.")
    if os.name == "nt":
        subprocess.Popen(["explorer", f"/select,{path}"] if path.is_file() else ["explorer", str(path)])
