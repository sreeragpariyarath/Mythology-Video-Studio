"""Mythology Video Studio: a website on this PC for making episodes.

Run:  python studio/server.py        (or double-click Studio.bat)
Then open http://127.0.0.1:8765 . Only this PC can reach it.
"""
import json
import mimetypes
import re
import socket
import sys
import tempfile
import time
import traceback
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

sys.path.insert(0, str(Path(__file__).resolve().parent))

import pipeline  # noqa: E402
import store  # noqa: E402
from store import ROOT, StudioError  # noqa: E402

HOST, PORT = "127.0.0.1", 8765
STATIC = Path(__file__).resolve().parent / "static"
ALLOWED_HOSTS = {f"127.0.0.1:{PORT}", f"localhost:{PORT}"}
MAX_UPLOAD = 200 * 1024 * 1024
LOG = ROOT / "output" / "studio.log"
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("text/javascript", ".js")


def episode_view(episode_id):
    return store.with_prompts(store.load(episode_id))


class Handler(BaseHTTPRequestHandler):
    server_version = "MythologyStudio"

    def log_message(self, *args):
        pass

    def not_found(self):
        with LOG.open("a", encoding="utf-8") as log:
            log.write(f"{time.strftime('%Y-%m-%d %H:%M:%S')} not found {self.command} {self.path[:120]}\n")
        self.send_json({"error": f"Not found: {unquote(self.path)[:120]}"}, HTTPStatus.NOT_FOUND)

    def refuse(self):
        note = f"{self.command} {self.path[:80]} Host={self.headers.get('Host')} Origin={self.headers.get('Origin')}"
        print("Refused:", note, flush=True)
        with LOG.open("a", encoding="utf-8") as log:
            log.write(f"{time.strftime('%Y-%m-%d %H:%M:%S')} refused {note}\n")
        self.send_json({"error": "The Studio refused this request (" + note + "). Open the Studio at "
                        f"http://127.0.0.1:{PORT}/ and try again."}, HTTPStatus.FORBIDDEN)

    # ------------------------------------------------------------ helpers

    def allowed(self):
        if self.headers.get("Host") not in ALLOWED_HOSTS:
            return False
        origin = self.headers.get("Origin")
        return self.command == "GET" or origin is None or origin.split("//", 1)[-1] in ALLOWED_HOSTS

    def send_json(self, data, status=HTTPStatus.OK):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def send_file(self, path):
        if not path.is_file():
            return self.not_found()
        size = path.stat().st_size
        start, end = 0, size - 1
        found = re.match(r"bytes=(\d*)-(\d*)", self.headers.get("Range", ""))
        if found and (found.group(1) or found.group(2)):
            if found.group(1):
                start = int(found.group(1))
                end = int(found.group(2)) if found.group(2) else end
            else:
                start = max(0, size - int(found.group(2)))
            end = min(end, size - 1)
            self.send_response(HTTPStatus.PARTIAL_CONTENT)
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        else:
            self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", mimetypes.guess_type(path.name)[0] or "application/octet-stream")
        self.send_header("Content-Length", str(end - start + 1))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        with path.open("rb") as file:
            file.seek(start)
            left = end - start + 1
            try:
                while left > 0:
                    chunk = file.read(min(1 << 16, left))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    left -= len(chunk)
            except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
                pass

    def body(self):
        length = int(self.headers.get("Content-Length") or 0)
        if length > MAX_UPLOAD:
            raise StudioError("That file is too large.")
        return self.rfile.read(length) if length else b""

    def json_body(self):
        raw = self.body()
        return json.loads(raw.decode("utf-8")) if raw else {}

    # ------------------------------------------------------------ routes

    def do_GET(self):
        if not self.allowed():
            return self.refuse()
        url = urlparse(self.path)
        route = unquote(url.path)
        try:
            if route == "/" or route.startswith("/static/"):
                name = "index.html" if route == "/" else route[len("/static/"):]
                return self.send_file(store.inside(STATIC, name))
            if route.startswith("/files/"):
                episode_id, _, rel = route[len("/files/"):].partition("/")
                return self.send_file(store.inside(store.folder(episode_id), rel))
            if route.startswith("/repo/"):
                rel = route[len("/repo/"):]
                if not (rel.startswith("episodes/") or rel.startswith("docs/characters/sheets/")):
                    raise StudioError("Not allowed.")
                return self.send_file(store.inside(ROOT, rel))
            if route.startswith("/video/"):
                return self.send_file(store.inside(store.VIDEOS, route[len("/video/"):]))
            if route.startswith("/frames/"):
                episode_id, _, name = route[len("/frames/"):].partition("/")
                store.folder(episode_id)
                return self.send_file(store.inside(ROOT / "output" / "build" / f"frames-{episode_id}", name))
            if route == "/api/episodes":
                return self.send_json({"episodes": store.list_episodes(), "job": pipeline.running_job()})
            if route == "/api/videos":
                return self.send_json({"videos": store.list_videos()})
            if route == "/api/backlog":
                return self.send_json({"stories": store.backlog()["stories"], "prompt": store.story_ideas_prompt()})
            if route == "/api/settings":
                return self.send_json(pipeline.settings_view())
            if route.startswith("/api/jobs/"):
                job = pipeline.JOBS.get(route.rsplit("/", 1)[-1])
                return self.send_json(job.view() if job else {"status": "missing"})
            found = re.fullmatch(r"/api/ep/([^/]+)", route)
            if found:
                return self.send_json(episode_view(found.group(1)))
            self.not_found()
        except StudioError as error:
            self.send_json({"error": str(error)}, HTTPStatus.BAD_REQUEST)
        except Exception as error:  # noqa: BLE001
            traceback.print_exc()
            self.send_json({"error": f"Something went wrong: {error}"}, HTTPStatus.INTERNAL_SERVER_ERROR)

    def do_POST(self):
        if not self.allowed():
            return self.refuse()
        url = urlparse(self.path)
        route = unquote(url.path)
        query = {k: v[0] for k, v in parse_qs(url.query).items()}
        try:
            self.send_json(self.post(route, query))
        except StudioError as error:
            self.send_json({"error": str(error)}, HTTPStatus.BAD_REQUEST)
        except Exception as error:  # noqa: BLE001
            traceback.print_exc()
            with LOG.open("a", encoding="utf-8") as log:
                log.write(time.strftime("%Y-%m-%d %H:%M:%S ") + self.path[:80] + "\n" + traceback.format_exc())
            self.send_json({"error": f"Something went wrong: {error}"}, HTTPStatus.INTERNAL_SERVER_ERROR)

    def post(self, route, query):
        if route == "/api/backlog/add":
            return {"added": store.add_stories(self.json_body().get("text", ""))}
        if route == "/api/backlog/checked":
            data = self.json_body()
            store.set_source_checked(data["story"], data["index"], data["checked"])
            return {"ok": True}
        if route == "/api/episodes/new":
            data = self.json_body()
            return {"id": store.new_episode(data.get("story"), data.get("slug"))}
        if route == "/api/settings":
            pipeline.save_settings(self.json_body())
            return pipeline.settings_view()
        if route == "/api/open":
            pipeline.open_in_explorer(self.json_body().get("path", ""))
            return {"ok": True}
        found = re.fullmatch(r"/api/ep/([^/]+)/([a-z-]+)", route)
        if not found:
            raise StudioError("Unknown action.")
        episode_id, action = found.groups()
        episode = store.load(episode_id)
        if action == "script":
            store.set_script(episode, self.json_body().get("text", ""))
        elif action == "approve-script":
            store.approve_script(episode)
        elif action == "upload":
            name = unquote(self.headers.get("X-Filename", "picture.png"))
            store.save_candidate(episode, query.get("kind"), query.get("target"), name, self.body())
        elif action == "approve":
            data = self.json_body()
            store.approve_picture(episode, data.get("kind"), data.get("target"))
        elif action == "discard":
            data = self.json_body()
            store.discard_candidate(episode, data.get("kind"), data.get("target"))
        elif action == "split":
            data = self.json_body()
            store.split_shot(episode, data.get("shot"), data.get("words", 0))
        elif action == "shots":
            store.update_shots(episode, self.json_body().get("shots", []))
        elif action == "check":
            data = self.json_body()
            store.set_check(episode, data.get("key"), data.get("done"))
        elif action == "voice":
            data = self.json_body()
            options = pipeline.settings()
            return {"job": pipeline.start("Making the voice", episode_id, pipeline.generate_voice, episode_id,
                                          data.get("voice") or options["voice"], data.get("style") or options["style"])}
        elif action == "voice-upload":
            name = unquote(self.headers.get("X-Filename", "voice.wav"))
            if Path(name).suffix.lower() not in store.AUDIO_TYPES:
                raise StudioError("Drop a sound file: WAV, MP3 or M4A.")
            handle = tempfile.NamedTemporaryFile(delete=False, suffix=Path(name).suffix.lower())
            handle.write(self.body())
            handle.close()
            return {"job": pipeline.start("Adding the recording", episode_id, pipeline.import_voice, episode_id,
                                          handle.name)}
        elif action == "timings":
            return {"job": pipeline.start("Measuring timings", episode_id, pipeline.timings, episode_id)}
        elif action == "pronunciation":
            return {"job": pipeline.start("Checking pronunciation", episode_id, pipeline.check_pronunciation,
                                          episode_id)}
        elif action == "draft":
            return {"job": pipeline.start("Making the draft video", episode_id, pipeline.make_video, episode_id, False)}
        elif action == "final":
            return {"job": pipeline.start("Making the final video", episode_id, pipeline.make_video, episode_id, True)}
        elif action == "backup":
            return {"job": pipeline.start("Backing up the video", episode_id, pipeline.backup, episode_id,
                                          self.json_body().get("folder", ""))}
        elif action == "github-save":
            return {"job": pipeline.start("Saving to GitHub", episode_id, pipeline.save_to_github, episode_id)}
        elif action == "github-merge":
            return {"job": pipeline.start("Merging on GitHub", episode_id, pipeline.merge_on_github, episode_id)}
        else:
            raise StudioError("Unknown action.")
        return episode_view(episode_id)


def already_running():
    with socket.socket() as probe:
        probe.settimeout(0.5)
        return probe.connect_ex((HOST, PORT)) == 0


def main():
    url = f"http://{HOST}:{PORT}/"
    if already_running():
        print(f"The Studio is already running: {url}")
        if "--no-browser" not in sys.argv:
            webbrowser.open(url)
        return
    pipeline.refresh_path()
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    server.daemon_threads = True
    print(f"Mythology Video Studio is running at {url}")
    print("Keep this window open while you work. Close it to stop the Studio.")
    if "--no-browser" not in sys.argv:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == "__main__":
    main()
