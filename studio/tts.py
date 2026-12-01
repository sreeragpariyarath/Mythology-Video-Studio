"""Narration from the Gemini text-to-speech API, using only the Python standard library.

The key is the person's own, kept in the project's .env file (never committed).
"""
import base64
import io
import json
import re
import urllib.error
import urllib.request
import wave

URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
VOICES = ["Enzo", "Gacrux", "Sulafat", "Vindemiatrix", "Charon", "Kore"]
STYLE = "a calm, warm storyteller's voice at a natural pace, with a short pause between paragraphs"
OLD_STYLES = ("A calm, warm Hindi storyteller",)  # long instructions that the model read aloud


def short_style(style):
    """A short phrase for "Say in ...:". Long instructions get read aloud, so they are replaced."""
    style = " ".join((style or "").split()).rstrip(".")
    if not style or style.startswith(OLD_STYLES) or len(style) > 160 or style.count(".") > 1:
        return STYLE
    return style


class TTSError(Exception):
    pass


def synthesize(text, voice, style, model, key, timeout=300):
    """WAV bytes of the text read aloud."""
    if not key:
        raise TTSError("No Gemini API key yet. Add it on the Settings page.")
    # Only the words to speak are sent. Every way of adding a reading style (in the text or as a
    # system instruction) was read aloud by this model, so the style is not sent at all.
    body = {
        "contents": [{"parts": [{"text": text.strip()}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}},
        },
    }
    return _request(body, model, key, timeout)


def _request(body, model, key, timeout):
    request = urllib.request.Request(
        URL.format(model=model), data=json.dumps(body).encode("utf-8"), method="POST",
        headers={"Content-Type": "application/json", "x-goog-api-key": key})
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            data = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        try:
            message = json.loads(error.read().decode("utf-8"))["error"]["message"]
        except Exception:  # noqa: BLE001 - any unreadable error body
            message = error.reason
        hint = {400: "Check the model and voice names in Settings.", 403: "The API key was refused.",
                404: "The model name was not found; check it in Settings.",
                429: "The free limit was reached; wait and try again later."}.get(error.code, "")
        raise TTSError(f"Google refused the request ({error.code}): {message} {hint}".strip()) from error
    except urllib.error.URLError as error:
        raise TTSError(f"Could not reach Google ({error.reason}). Check the internet connection.") from error
    try:
        inline = next(p["inlineData"] for p in data["candidates"][0]["content"]["parts"] if "inlineData" in p)
    except (KeyError, IndexError, StopIteration) as error:
        raise TTSError("Google sent no audio. Try again, or shorten the text.") from error
    pcm = base64.b64decode(inline["data"])
    found = re.search(r"rate=(\d+)", inline.get("mimeType", ""))
    rate = int(found.group(1)) if found else 24000
    buffer = io.BytesIO()
    with wave.open(buffer, "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(rate)
        out.writeframes(pcm)
    return buffer.getvalue()
