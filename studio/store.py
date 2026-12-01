"""Episode data for the Studio: episode.json, prompts, edit.json and the backlog.

Everything an episode needs is kept in episodes/<id>/episode.json. The existing
tools read edit.json, narration.txt and words.json, which are written from it.
"""
import datetime
import html
import json
import os
import re
import shutil
import subprocess
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EPISODES = ROOT / "episodes"
VIDEOS = ROOT / "output" / "videos"
BACKLOG = ROOT / "stories" / "backlog.json"
TEMPLATES = Path(__file__).resolve().parent / "templates"

ID = re.compile(r"^\d{3}-[a-z0-9][a-z0-9-]{0,60}$")
IMAGE_TYPES = {".png", ".jpg", ".jpeg", ".webp"}
AUDIO_TYPES = {".wav", ".mp3", ".m4a", ".ogg", ".flac", ".aac"}
CAMERAS = ["zoom-in", "zoom-out", "pan-left", "pan-right", "pan-up", "still"]
EFFECTS = ["petals", "leaves", "fireflies", "glow"]
SFX = ["bell", "chime", "anklets", "whoosh", "thud"]
BIRDS = "../001-panchavati-kutiya/audio/sfx/forest-ambience.wav"
CRICKETS = "audio/sfx/crickets.wav"
AMBIENCE = {
    "day": {"label": "Birds, daytime", "name": "birds-day", "source": BIRDS, "offset": 4, "volume": 0.6},
    "forest": {"label": "Birds, forest", "name": "birds-forest", "source": BIRDS, "offset": 30, "volume": 0.45},
    "night": {"label": "Crickets, night indoors", "name": "crickets-room", "source": CRICKETS, "offset": 0, "volume": 0.9},
    "evening": {"label": "Crickets, evening outdoors", "name": "crickets-evening", "source": CRICKETS, "offset": 3, "volume": 1.0},
}
WORDS_PER_SECOND = 2.25  # measured on episode 002: 141 words in 62.6 s
PUBLISH_CHECKS = [
    ("proofread", "A Hindi speaker proofread the script and listened to every name"),
    ("sources", "A person opened and checked the story's sources"),
    ("pictures", "Every picture matches its character sheets (faces, marks, ornaments, hands)"),
    ("watched", "Watched the full video on a phone with headphones"),
    ("voiceTerms", "Voice tool's usage terms checked for this use"),
    ("records", "Tool, plan and date recorded for pictures, voice and sounds"),
    ("disclosure", "Platform AI-disclosure rules read; AI pictures and voice are not presented as human-made"),
]


class StudioError(Exception):
    """A problem to show to the person, in plain words."""


def today():
    return datetime.date.today().isoformat()


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def write_json(path, data):
    path = Path(path)
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    os.replace(temp, path)


def inside(base, relative):
    """The path, only if it stays inside base."""
    base = Path(base).resolve()
    path = (base / relative).resolve()
    if path != base and base not in path.parents:
        raise StudioError("That file is outside the episode folder.")
    return path


def folder(episode_id):
    if not ID.match(episode_id or ""):
        raise StudioError("Unknown episode.")
    path = EPISODES / episode_id
    if not path.is_dir():
        raise StudioError("Unknown episode.")
    return path


def slugify(text):
    slug = re.sub(r"[^a-z0-9]+", "-", (text or "").lower()).strip("-")
    return slug[:40].strip("-")


def paragraphs(text):
    return [p.strip() for p in re.split(r"\n\s*\n", text.strip()) if p.strip()]


def clean_pasted(text):
    """Undoes what copying a chat answer as formatted text can add: HTML entities such as &#x20;,
    a backslash at the end of each line, and Markdown escapes such as https\\:// or www\\."""
    text = html.unescape(text).replace(" ", " ")
    text = re.sub(r"\\[ \t]*\r?\n", "\n", text)
    return re.sub(r'\\([^"\\/bfnrtu])', r"\1", text)


def parse_pasted(text):
    """JSON from a chat answer, which may be wrapped in a code block or other text."""
    text = (text or "").strip()
    error = None
    for attempt in (text, clean_pasted(text)):
        starts = [i for i in (attempt.find("{"), attempt.find("[")) if i >= 0]
        if not starts:
            continue
        try:
            value, _ = json.JSONDecoder().raw_decode(attempt[min(starts):])
            return value
        except json.JSONDecodeError as problem:
            error = problem
    if error is None:
        raise StudioError("No JSON found. Paste the whole answer from the chat.")
    raise StudioError(f"The pasted answer is not complete JSON ({error.msg}, character {error.pos}). "
                      "In ChatGPT, use the Copy button at the top of the code block, then paste again.")


def template(name, **values):
    text = (TEMPLATES / f"{name}.txt").read_text(encoding="utf-8")
    for key, value in values.items():
        text = text.replace("{{" + key + "}}", str(value))
    return text.strip()


def mtime(path):
    return path.stat().st_mtime if path.exists() else 0


# ---------------------------------------------------------------- backlog

def backlog():
    return read_json(BACKLOG)


def add_stories(text):
    found = parse_pasted(text)
    found = found if isinstance(found, list) else [found]
    data = backlog()
    titles = {s.get("title") for s in data["stories"]}
    added = []
    for item in found:
        if not isinstance(item, dict) or not item.get("title"):
            continue
        if item["title"] in titles:
            continue
        region = item.get("region") or "india"
        prefix = slugify(region) or "india"
        number = 1 + sum(1 for s in data["stories"] if s.get("id", "").startswith(prefix + "-"))
        entry = {
            "id": f"{prefix}-{number:03d}",
            "slug": slugify(item.get("slug") or "") or f"{prefix}-{number:03d}",
            "region": region,
            "title": item["title"],
            "kind": item.get("kind", ""),
            "summary": item.get("summary", ""),
            "sources": [{"url": s.get("url", ""), "type": s.get("type", ""), "checked": False}
                        for s in item.get("sources", []) if isinstance(s, dict)],
            "uncertain": item.get("uncertain", ""),
            "hooks": [h for h in item.get("hooks", []) if isinstance(h, str)],
            "scores": item.get("scores", {}),
            "status": "candidate",
        }
        data["stories"].append(entry)
        titles.add(entry["title"])
        added.append(entry["title"])
    if not added:
        raise StudioError("No new stories found in the answer (none had a title, or all were already listed).")
    write_json(BACKLOG, data)
    return added


def set_story_status(story_id, status):
    if not story_id:
        return
    data = backlog()
    for story in data["stories"]:
        if story.get("id") == story_id:
            story["status"] = status
    write_json(BACKLOG, data)


def story_ideas_prompt():
    titles = ", ".join(s.get("title", "") for s in backlog()["stories"]) or "none yet"
    return template("story_ideas", EXISTING=titles)


def set_source_checked(story_id, index, checked):
    data = backlog()
    for story in data["stories"]:
        if story.get("id") == story_id:
            story["sources"][int(index)]["checked"] = bool(checked)
    write_json(BACKLOG, data)


# ---------------------------------------------------------------- episodes

def new_episode(story_id, slug):
    story = next((s for s in backlog()["stories"] if s.get("id") == story_id), None)
    if not story:
        raise StudioError("Pick a story from the list first.")
    slug = slugify(slug or story.get("slug") or story_id)
    if not slug:
        raise StudioError("Type a short English name, for example kabir-weaver.")
    numbers = [int(p.name[:3]) for p in EPISODES.iterdir() if p.is_dir() and p.name[:3].isdigit()]
    episode_id = f"{max(numbers, default=0) + 1:03d}-{slug}"
    path = EPISODES / episode_id
    for sub in ("audio/sfx", "sheets", "shots"):
        (path / sub).mkdir(parents=True, exist_ok=True)
    episode = {
        "id": episode_id, "storyId": story_id, "title": story.get("title", ""), "source": "",
        "region": story.get("region", ""), "created": today(),
        "script": {"approved": None, "lines": [], "titlePicture": "", "choices": []},
        "characters": [], "shots": [], "titleCard": None, "voice": {}, "checks": {}, "notes": [],
    }
    save(episode)
    set_story_status(story_id, "picked")
    return episode_id


def save(episode):
    write_json(folder(episode["id"]) / "episode.json", episode)


def load(episode_id):
    path = folder(episode_id)
    if (path / "episode.json").exists():
        return read_json(path / "episode.json")
    if (path / "edit.json").exists():
        episode = import_existing(episode_id)
        save(episode)
        return episode
    raise StudioError("This is an older episode made before the Studio; open its folder instead.")


def list_episodes():
    found = []
    for path in sorted(EPISODES.iterdir()):
        if not (path.is_dir() and ID.match(path.name)):
            continue
        try:
            episode = load(path.name)
        except StudioError:
            found.append({"id": path.name, "title": path.name, "legacy": True})
            continue
        cover = next((s["image"] for s in episode["shots"] if s.get("image")), None)
        found.append({"id": path.name, "title": episode["title"], "stages": stages(episode),
                      "cover": f"/files/{path.name}/{cover}" if cover else None})
    return found


def list_videos():
    """Every rendered video in output/videos, newest first, with its episode's title and status."""
    found = []
    for file in sorted(VIDEOS.glob("*.mp4"), key=lambda p: p.stat().st_mtime, reverse=True):
        draft = file.stem.endswith("-draft")
        episode_id = file.stem[:-6] if draft else file.stem
        title, seconds, checks, cover = episode_id, None, 0, None
        if ID.match(episode_id) and (EPISODES / episode_id).is_dir():
            try:
                episode = load(episode_id)
                title = episode["title"]
                checks = sum(1 for k, _ in PUBLISH_CHECKS if episode["checks"].get(k))
                image = next((s["image"] for s in episode["shots"] if s.get("image")), None)
                cover = f"/files/{episode_id}/{image}" if image else None
            except StudioError:
                pass
            story_file = EPISODES / episode_id / "story.json"
            if story_file.exists():
                seconds = round(sum(s["seconds"] for s in read_json(story_file)["shots"]))
        stat = file.stat()
        found.append({
            "file": file.name, "url": f"/video/{file.name}?t={int(stat.st_mtime)}", "episode": episode_id,
            "title": title, "draft": draft, "seconds": seconds, "mb": round(stat.st_size / 1e6, 1),
            "made": datetime.datetime.fromtimestamp(stat.st_mtime).strftime("%d %b %Y, %H:%M"),
            "checks": checks, "checksTotal": len(PUBLISH_CHECKS), "cover": cover,
        })
    return found


def import_existing(episode_id):
    """episode.json for an episode made with the terminal tools (episode 002)."""
    path = folder(episode_id)
    edit = read_json(path / "edit.json")
    narration = paragraphs((path / "audio/narration.txt").read_text(encoding="utf-8"))
    pictures = {}
    if (path / "SCRIPT.md").exists():
        for row in re.findall(r"^\|\s*(\d+)\s*\|([^|]*)\|([^|]*)\|", (path / "SCRIPT.md").read_text(encoding="utf-8"), re.M):
            pictures[int(row[0])] = row[2].strip()
    beds = {}
    for bed in edit.get("beds", []):
        key = next((k for k, v in AMBIENCE.items() if v["name"] == bed["name"]), None)
        if key:
            beds[key] = bed["shots"]
    ids = [s["id"] for s in edit["shots"]]

    def ambience(shot_id):
        for key, (first, last) in beds.items():
            if first in ids and last in ids and ids.index(first) <= ids.index(shot_id) <= ids.index(last):
                return key
        return ""

    def sfx(shot_id):
        return [{k: v for k, v in s.items() if k != "shot"} for s in edit.get("sounds", []) if s["shot"] == shot_id]

    lines = [{"narration": text, "picture": pictures.get(i + 1, ""), "place": "", "characters": [], "highlight": []}
             for i, text in enumerate(narration)]
    shots = []
    for s in edit["shots"]:
        shots.append({
            "id": s["id"], "line": s["line"], "words": s.get("words"), "pages": s.get("pages"), "scene": "",
            "image": s["image"], "approved": "before Studio", "candidate": None,
            "camera": s.get("camera", "zoom-in"), "focus": s.get("focus", [50, 55]),
            "captionY": s.get("captionY", 1620), "highlight": s.get("highlight", []),
            "effects": s.get("effects", []), "ambience": ambience(s["id"]), "sfx": sfx(s["id"]),
        })
        for word in s.get("highlight", []):
            if word not in lines[s["line"] - 1]["highlight"]:
                lines[s["line"] - 1]["highlight"].append(word)
    card = edit["titleCard"]
    sheets = {}
    for file in sorted((path / "sheets").glob("*")):
        if file.suffix.lower() in IMAGE_TYPES:
            sheets[re.sub(r"-v\d+$", "", file.stem)] = f"sheets/{file.name}"
    story = next((s for s in backlog()["stories"] if s.get("title") == edit["title"]), {})
    return {
        "id": episode_id, "storyId": story.get("id"), "title": edit["title"], "source": edit["source"],
        "region": story.get("region", ""), "created": "before Studio",
        "script": {"approved": "before Studio", "lines": lines, "titlePicture": pictures.get(len(lines) + 1, ""),
                   "choices": []},
        "characters": [{"slug": slug, "name": slug.capitalize(), "description": "", "mustNotAppear": "",
                        "sheet": file, "approved": "before Studio", "candidate": None}
                       for slug, file in sheets.items()],
        "shots": shots,
        "titleCard": {"id": card["id"], "seconds": card["seconds"], "scene": "", "image": card["image"],
                      "approved": "before Studio", "candidate": None, "camera": card.get("camera", "zoom-in"),
                      "focus": card.get("focus", [50, 60]), "captionY": card.get("captionY", 760),
                      "effects": card.get("effects", ["glow"]), "sfx": sfx(card["id"])},
        "voice": {"source": "made by hand in Google AI Studio"},
        "checks": {},
        "notes": ["Imported from the terminal-made files on " + today()],
    }


# ---------------------------------------------------------------- status

def stages(episode):
    path = folder(episode["id"])
    lines = episode["script"]["lines"]
    chars = episode["characters"]
    pictures = episode["shots"] + ([episode["titleCard"]] if episode.get("titleCard") else [])
    voice = path / "audio/narration.wav"
    words = path / "audio/words.json"
    draft = VIDEOS / f"{episode['id']}-draft.mp4"
    final = VIDEOS / f"{episode['id']}.mp4"

    def level(done, total):
        return "done" if total and done == total else ("partial" if done else "todo")

    voice_ok = voice.exists() and mtime(words) >= mtime(voice)
    made = episode.get("rendered", {})
    now = fingerprint(episode)

    def video(file, kind):
        if not file.exists():
            return "todo"
        return "done" if made.get(kind) in (now, None if kind not in made else "") else "partial"
    return {
        "script": "done" if episode["script"]["approved"] else ("partial" if lines else "todo"),
        "characters": level(sum(1 for c in chars if c.get("sheet")), len(chars)) if chars else
        ("done" if episode["script"]["approved"] else "todo"),
        "pictures": level(sum(1 for s in pictures if s.get("image")), len(pictures)),
        "voice": "done" if voice_ok else ("partial" if voice.exists() else "todo"),
        # a video is out of date when the voice, timings or pictures differ from when it was made
        "draft": video(draft, "draft"),
        "final": video(final, "final"),
        "checks": level(sum(1 for k, _ in PUBLISH_CHECKS if episode["checks"].get(k)), len(PUBLISH_CHECKS)),
        "saved": saved_state(episode["id"]),
    }


def fingerprint(episode):
    """Changes when the voice, timings, pictures or shot settings change; not when files are only touched."""
    import hashlib
    path = folder(episode["id"])
    digest = hashlib.sha1()
    for rel in ["audio/narration.wav", "audio/words.json"] + [s.get("image") or "" for s in episode["shots"]] + \
            [(episode.get("titleCard") or {}).get("image") or ""]:
        file = path / rel if rel else None
        digest.update(rel.encode())
        if file and file.is_file():
            stat = file.stat()
            digest.update(str(stat.st_size).encode())
            with file.open("rb") as handle:
                digest.update(handle.read(65536))
                handle.seek(max(0, stat.st_size - 65536))
                digest.update(handle.read())
    shots = [{k: s.get(k) for k in ("camera", "focus", "captionY", "highlight", "effects", "ambience", "sfx")}
             for s in episode["shots"]]
    digest.update(json.dumps(shots, ensure_ascii=False, sort_keys=True).encode())
    return digest.hexdigest()[:16]


def saved_state(episode_id):
    """done: every episode file is committed and in main on GitHub; partial: saved but not merged."""
    def git(*args):
        try:
            result = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8",
                                    errors="replace", creationflags=getattr(subprocess, "CREATE_NO_WINDOW", 0))
            return result.stdout.strip() if result.returncode == 0 else None
        except OSError:
            return None
    rel = f"episodes/{episode_id}"
    if not git("ls-files", rel) or git("status", "--porcelain", "--", rel):
        return "todo"
    in_main = git("ls-tree", "-r", "--name-only", "origin/main", "--", rel)
    return "done" if in_main else "partial"


# ---------------------------------------------------------------- script

def set_script(episode, text):
    data = parse_pasted(text)
    if not isinstance(data, dict) or not isinstance(data.get("lines"), list) or not data["lines"]:
        raise StudioError('The answer has no "lines" list. Ask the chat to follow the JSON shape exactly.')
    lines = []
    for i, line in enumerate(data["lines"], 1):
        narration = " ".join(str(line.get("narration", "")).split())
        if not re.search(r"[ऀ-ॿ]", narration):
            raise StudioError(f"Line {i} has no Hindi narration.")
        highlight = [w for w in line.get("highlight", []) if isinstance(w, str)]
        words = [w.strip("।,?!.") for w in narration.split()]
        lines.append({
            "narration": narration, "picture": str(line.get("picture", "")), "place": slugify(line.get("place", "")),
            "characters": [str(c) for c in line.get("characters", [])],
            "highlight": [w for w in highlight if w in words],
        })
    old = {c["slug"]: c for c in episode["characters"]}
    characters = []
    for item in data.get("characters", []):
        name = str(item.get("name", "")).strip()
        if not name:
            continue
        slug = slugify(name) or f"character-{len(characters) + 1}"
        keep = old.get(slug, {})
        characters.append({
            "slug": slug, "name": name, "description": str(item.get("description", "")),
            "mustNotAppear": str(item.get("mustNotAppear", "")), "sheet": keep.get("sheet"),
            "approved": keep.get("approved"), "candidate": keep.get("candidate"),
        })
    episode["title"] = str(data.get("title") or episode["title"])
    episode["source"] = str(data.get("source") or episode.get("source", ""))
    episode["script"] = {"approved": None, "lines": lines, "titlePicture": str(data.get("titlePicture", "")),
                         "choices": [str(c) for c in data.get("choices", [])]}
    episode["characters"] = characters
    save(episode)
    return script_summary(episode)


def script_summary(episode):
    words = sum(len(line["narration"].split()) for line in episode["script"]["lines"])
    names = {c["name"] for c in episode["characters"]}
    unknown = sorted({n for line in episode["script"]["lines"] for n in line["characters"] if n not in names})
    return {"lines": len(episode["script"]["lines"]), "words": words,
            "seconds": round(words / WORDS_PER_SECOND), "unknownCharacters": unknown}


def approve_script(episode):
    lines = episode["script"]["lines"]
    if not lines:
        raise StudioError("Paste a script first.")
    path = folder(episode["id"])
    (path / "audio").mkdir(exist_ok=True)
    (path / "audio/narration.txt").write_text("\n\n".join(l["narration"] for l in lines) + "\n", encoding="utf-8")
    old = {s["id"]: s for s in episode["shots"]}
    shots = []
    for i, line in enumerate(lines, 1):
        keep = old.get(str(i), {})
        shots.append({
            "id": str(i), "line": i, "words": None, "pages": None, "scene": line["picture"],
            "image": keep.get("image"), "approved": keep.get("approved"), "candidate": keep.get("candidate"),
            "camera": "zoom-in" if i % 2 else "zoom-out", "focus": [50, 55], "captionY": 1620,
            "highlight": line["highlight"], "effects": [], "ambience": keep.get("ambience", ""),
            "sfx": [{"name": "bell"}] if i == 1 else [],
        })
    card = episode.get("titleCard") or {}
    episode["titleCard"] = {
        "id": str(len(lines) + 1), "seconds": 4, "scene": episode["script"]["titlePicture"],
        "image": card.get("image"), "approved": card.get("approved"), "candidate": card.get("candidate"),
        "camera": "zoom-in", "focus": [50, 60], "captionY": 760, "effects": ["glow"],
        "sfx": [{"name": "bell", "volume": 0.8, "at": 0.1}],
    }
    episode["shots"] = shots
    episode["script"]["approved"] = today()
    write_script_md(episode)
    save(episode)
    set_story_status(episode.get("storyId"), "scripted")


def write_script_md(episode):
    lines = episode["script"]["lines"]
    rows = "\n".join(f"| {i} | {l['narration']} | {l['picture'].replace('|', '/')} | {' '.join(l['highlight'])} |"
                     for i, l in enumerate(lines, 1))
    choices = "\n".join(f"- {c}" for c in episode["script"]["choices"]) or "- None listed"
    text = f"""# {episode['title']}

Status: approved by the owner on {episode['script']['approved']} in the Studio. Written with an AI model; Hindi proofreading and the source check are pending.

- Region: {episode.get('region', '')}
- Title card source: {episode.get('source', '')}
- Backlog entry: `{episode.get('storyId')}`
- The narration is our retelling, not a quotation.

## Narration and shots

| # | Narration (also the caption) | Picture (9:16) | Highlight |
|---|---|---|---|
{rows}
| {len(lines) + 1} | (no narration) | Title: {episode['script']['titlePicture'].replace('|', '/')} | |

## Retelling choices to check

{choices}
"""
    (folder(episode["id"]) / "SCRIPT.md").write_text(text, encoding="utf-8")


# ---------------------------------------------------------------- pictures

def picture_target(episode, kind, target):
    if kind == "sheet":
        item = next((c for c in episode["characters"] if c["slug"] == target), None)
    elif kind == "title":
        item = episode.get("titleCard")
    else:
        item = next((s for s in episode["shots"] if s["id"] == target), None)
    if not item:
        raise StudioError("That character or shot no longer exists.")
    return item


def save_candidate(episode, kind, target, filename, data):
    ext = Path(filename).suffix.lower()
    if ext not in IMAGE_TYPES:
        raise StudioError("Drop a picture file: PNG, JPG or WEBP.")
    item = picture_target(episode, kind, target)
    path = folder(episode["id"]) / "candidates"
    path.mkdir(exist_ok=True)
    name = f"{kind}-{slugify(target)}-{time.strftime('%Y%m%d-%H%M%S')}{ext}"
    (path / name).write_bytes(data)
    item["candidate"] = f"candidates/{name}"
    save(episode)


def approve_picture(episode, kind, target):
    item = picture_target(episode, kind, target)
    if not item.get("candidate"):
        raise StudioError("Drop a picture first.")
    path = folder(episode["id"])
    source = inside(path, item["candidate"])
    if kind == "sheet":
        sub, stem = "sheets", item["slug"]
    else:
        sub, stem = "shots", f"shot-{item['id'].zfill(2)}"
    version = 1
    while any((path / sub / f"{stem}-v{version}{e}").exists() for e in IMAGE_TYPES):
        version += 1
    name = f"{stem}-v{version}{source.suffix.lower()}"
    (path / sub).mkdir(exist_ok=True)
    shutil.copy2(source, path / sub / name)
    item["sheet" if kind == "sheet" else "image"] = f"{sub}/{name}"
    item["approved"] = today()
    item["candidate"] = None
    save(episode)


def discard_candidate(episode, kind, target):
    item = picture_target(episode, kind, target)
    item["candidate"] = None
    save(episode)


def split_shot(episode, shot_id, first_words):
    shots = episode["shots"]
    index = next((i for i, s in enumerate(shots) if s["id"] == shot_id), None)
    if index is None or shots[index].get("words"):
        raise StudioError("Only a whole line can be split.")
    shot = shots[index]
    count = len(episode["script"]["lines"][shot["line"] - 1]["narration"].split())
    first_words = int(first_words)
    if not 1 <= first_words < count:
        raise StudioError(f"Choose between 1 and {count - 1} words for the first picture.")
    one = dict(shot, id=f"{shot_id}a", words=[0, first_words], pages=None)
    two = dict(shot, id=f"{shot_id}b", words=[first_words, None], pages=None, image=None, approved=None,
               candidate=None, sfx=[])
    shots[index:index + 1] = [one, two]
    save(episode)


# ---------------------------------------------------------------- prompts

def sheet_files(episode, names):
    found = []
    for c in episode["characters"]:
        if c["name"] in names and c.get("sheet"):
            found.append(f"episodes/{episode['id']}/{c['sheet']}")
    return found


def style_references(episode):
    """Approved sheets to use as a style reference, this episode's first."""
    found = [f"episodes/{episode['id']}/{c['sheet']}" for c in episode["characters"] if c.get("sheet")]
    for path in sorted(EPISODES.glob("*/sheets/*")):
        rel = path.relative_to(ROOT).as_posix()
        if path.suffix.lower() in IMAGE_TYPES and rel not in found:
            found.append(rel)
    return found[:6]


def sheet_prompt(character):
    return template("sheet", CHARACTER=f"{character['name']}. {character['description']}".strip(),
                    MUSTNOT=character.get("mustNotAppear") or "features of any other character")


def shot_prompt(episode, shot, title=False):
    if title:
        scene, people, line = shot.get("scene") or episode["script"]["titlePicture"], [], None
    else:
        line = episode["script"]["lines"][shot["line"] - 1]
        scene, people = shot.get("scene") or line["picture"], line["characters"]
    close = bool(re.search(r"close[- ]?up", scene, re.I))
    if close:
        composition = ("Composition: the face and hands are in the upper 70% of the picture, away from the left and "
                       "right edges. The body continues naturally to the bottom edge; no ground, fog or fading.")
    else:
        composition = ("Composition: keep all faces, hands and important objects in the upper 70% and away from the "
                       "left and right edges. Keep the bottom 30% simple, only ground or floor, for captions.")
    if title:
        extra = ("No people. The main object sits about two thirds of the way down, no lower than 70% of the picture "
                 "height. Leave the upper middle dark and empty for a title added later.")
    elif people:
        extra = (f"Exactly {len(people)} {'person' if len(people) == 1 else 'people'}: {', '.join(people)}, each "
                 "matching their own sheet." + ("" if close else " All feet are no lower than 70% of the picture "
                                                "height, with a clear margin on both sides and space above heads."))
    else:
        extra = "No people."
    return template("shot", COMPOSITION=composition, SCENE=scene, EXTRA=extra)


def shot_attachments(episode, shot, title=False):
    files = [] if title else sheet_files(episode, episode["script"]["lines"][shot["line"] - 1]["characters"])
    place = "" if title else episode["script"]["lines"][shot["line"] - 1].get("place")
    for other in episode["shots"]:
        if other is shot:
            break
        if place and other.get("image") and episode["script"]["lines"][other["line"] - 1].get("place") == place:
            files.append(f"episodes/{episode['id']}/{other['image']}")
            break
    if title:
        first = next((s for s in episode["shots"] if s.get("image")), None)
        if first:
            files.append(f"episodes/{episode['id']}/{first['image']}")
    return files


def script_prompt(episode):
    story = next((s for s in backlog()["stories"] if s.get("id") == episode.get("storyId")), {})
    return template(
        "script", TITLE=story.get("title", episode["title"]), REGION=story.get("region", ""),
        SUMMARY=story.get("summary", ""), UNCERTAIN=story.get("uncertain", ""),
        SOURCES=", ".join(s.get("url", "") for s in story.get("sources", [])) or "none listed",
        HOOKS=" / ".join(story.get("hooks", [])))


def with_prompts(episode):
    """The episode plus everything the website shows: prompts, attachments, status."""
    view = json.loads(json.dumps(episode))
    view["stages"] = stages(episode)
    view["scriptPrompt"] = script_prompt(episode)
    view["summary"] = script_summary(episode)
    for c in view["characters"]:
        c["prompt"] = sheet_prompt(c)
    view["styleReferences"] = style_references(episode)
    own = [f"episodes/{episode['id']}/{c['sheet']}" for c in episode["characters"] if c.get("sheet")]
    rama = "docs/characters/sheets/rama-v1.jpg"  # the project's main style reference
    main = [rama] if (ROOT / rama).exists() else []
    view["styleReference"] = (own or main or view["styleReferences"] or [None])[0]
    if main and rama not in view["styleReferences"]:
        view["styleReferences"].insert(0, rama)
    for raw, shot in zip(episode["shots"], view["shots"]):
        shot["prompt"] = shot_prompt(episode, raw)
        shot["attach"] = shot_attachments(episode, raw)
        line = episode["script"]["lines"][raw["line"] - 1]["narration"].split()
        a, b = raw.get("words") or [0, None]
        shot["narration"] = " ".join(line[a:b])
    if episode.get("titleCard"):
        view["titleCard"]["prompt"] = shot_prompt(episode, episode["titleCard"], title=True)
        view["titleCard"]["attach"] = shot_attachments(episode, episode["titleCard"], title=True)
    path = folder(episode["id"])
    view["files"] = {
        "voice": (path / "audio/narration.wav").exists(),
        "draft": (VIDEOS / f"{episode['id']}-draft.mp4").exists(),
        "final": (VIDEOS / f"{episode['id']}.mp4").exists(),
    }
    frames = ROOT / "output" / "build" / f"frames-{episode['id']}"
    view["frames"] = [f"/frames/{episode['id']}/{p.name}?t={int(mtime(p))}" for p in sorted(frames.glob("sheet*.png"))]
    words = path / "audio/words.json"
    if words.exists():
        timing = read_json(words)
        view["timing"] = timing["shots"]
        view["timingSeconds"] = round(timing["durationMs"] / 1000, 1)
    view["publishChecks"] = [{"key": k, "label": label, "done": episode["checks"].get(k)} for k, label in PUBLISH_CHECKS]
    view["options"] = {"cameras": CAMERAS, "effects": EFFECTS, "sfx": SFX,
                       "ambience": {k: v["label"] for k, v in AMBIENCE.items()}}
    return view


# ---------------------------------------------------------------- edit settings

def update_shots(episode, changes):
    by_id = {s["id"]: s for s in episode["shots"]}
    if episode.get("titleCard"):
        by_id[episode["titleCard"]["id"]] = episode["titleCard"]
    for change in changes:
        shot = by_id.get(change.get("id"))
        if not shot:
            continue
        if change.get("camera") in CAMERAS:
            shot["camera"] = change["camera"]
        if "captionY" in change:
            shot["captionY"] = max(300, min(1800, int(change["captionY"])))
        if "focus" in change:
            shot["focus"] = [max(0, min(100, int(v))) for v in change["focus"][:2]]
        if "effects" in change:
            shot["effects"] = [e for e in change["effects"] if e in EFFECTS]
        if "ambience" in change and shot is not episode.get("titleCard"):
            shot["ambience"] = change["ambience"] if change["ambience"] in AMBIENCE else ""
        if "highlight" in change and shot is not episode.get("titleCard"):
            shot["highlight"] = [w for w in change["highlight"] if isinstance(w, str) and w]
        if "sfx" in change:
            shot["sfx"] = [{k: v for k, v in s.items() if k in ("name", "word", "at", "volume")}
                           for s in change["sfx"] if s.get("name") in SFX]
        if "scene" in change:
            shot["scene"] = str(change["scene"])
    save(episode)


def build_edit(episode):
    """edit.json for tools/make_story.py."""
    missing = [s["id"] for s in episode["shots"] if not s.get("image")]
    if not episode.get("titleCard") or not episode["titleCard"].get("image"):
        missing.append("title")
    if missing:
        raise StudioError("These pictures are still missing: " + ", ".join(missing))
    shots = []
    for s in episode["shots"]:
        item = {"id": s["id"], "line": s["line"]}
        if s.get("words"):
            item["words"] = s["words"]
        if s.get("pages"):
            item["pages"] = s["pages"]
        item.update(image=s["image"], camera=s["camera"], focus=s["focus"], captionY=s["captionY"],
                    highlight=s["highlight"])
        if s.get("effects"):
            item["effects"] = s["effects"]
        shots.append(item)
    beds, used = [], {}
    run = None
    for s in episode["shots"] + [None]:
        key = s.get("ambience") if s else None
        if run and (key != run["key"]):
            spec = AMBIENCE[run["key"]]
            used[spec["name"]] = used.get(spec["name"], 0) + 1
            name = spec["name"] + ("" if used[spec["name"]] == 1 else f"-{used[spec['name']]}")
            beds.append({"name": name, "source": spec["source"], "offset": spec["offset"],
                         "shots": [run["first"], run["last"]], "volume": spec["volume"]})
            run = None
        if key and key in AMBIENCE:
            if run:
                run["last"] = s["id"]
            else:
                run = {"key": key, "first": s["id"], "last": s["id"]}
    card = episode["titleCard"]
    sounds = [dict(shot=s["id"], **x) for s in episode["shots"] + [card] for x in s.get("sfx", [])]
    return {
        "title": episode["title"], "source": episode["source"], "shots": shots,
        "titleCard": {"id": card["id"], "seconds": card["seconds"], "image": card["image"], "camera": card["camera"],
                      "focus": card["focus"], "captionY": card["captionY"], "effects": card["effects"]},
        "beds": beds, "sounds": sounds,
    }


def set_check(episode, key, value):
    if key not in dict(PUBLISH_CHECKS):
        raise StudioError("Unknown check.")
    if value:
        episode["checks"][key] = today()
    else:
        episode["checks"].pop(key, None)
    save(episode)
