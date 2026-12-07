"""ElevenLabs from the command line: voiceover, generated sound effects, generated music.

Key: ELEVENLABS_API_KEY (and ELEVENLABS_VOICE_ID for the default voice) from the environment
or from ~/.alpha-video/.env (KEY=value lines). Never commit the key.

usage:
  python eleven.py tts "النص هنا" out.mp3 [--voice <id>] [--model eleven_v4]   (default v4; v2 reads [tags] aloud)
  python eleven.py tts @script.txt out.mp3 [--prev "line before"] [--next "line after"]
  python eleven.py sts take.mp3 out.mp3 [--voice <id>]   voice changer, same timing as the take
  python eleven.py sfx "glass whoosh, short, clean" out.mp3 [--sec 2] [--influence 0.4]
  python eleven.py music "warm lo-fi bed, no vocals, 90 bpm" out.mp3 [--sec 30]
  python eleven.py stt take.mp3 words.json [--lang ara]   Scribe transcript + word timings
  python eleven.py voices                      list voices on the account

After every tts: transcribe the file back (reel/scripts/py/transcribe.py) and check brand
names are read correctly before using the line.
"""
import argparse, json, os, sys, urllib.request

sys.stdout.reconfigure(encoding="utf-8")
envf = os.path.join(os.path.expanduser("~"), ".alpha-video", ".env")
if os.path.exists(envf):
    for line in open(envf, encoding="utf-8"):
        if "=" in line and not line.lstrip().startswith("#"):
            k, v = line.strip().split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"'))
KEY = os.environ.get("ELEVENLABS_API_KEY")
if not KEY:
    sys.exit("Set ELEVENLABS_API_KEY (environment or ~/.alpha-video/.env).")
BASE = "https://api.elevenlabs.io/v1"


def call(path, body=None, out=None):
    req = urllib.request.Request(BASE + path, method="POST" if body is not None else "GET",
                                 data=json.dumps(body).encode() if body is not None else None,
                                 headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            data = r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs {e.code}: {e.read().decode(errors='replace')[:400]}")
    if out:
        open(out, "wb").write(data)
        print("wrote", out, f"({len(data) // 1024} KB)")
    return data


ap = argparse.ArgumentParser()
ap.add_argument("cmd", choices=["tts", "sts", "stt", "sfx", "music", "voices"])
ap.add_argument("text", nargs="?")
ap.add_argument("out", nargs="?")
ap.add_argument("--voice", default=os.environ.get("ELEVENLABS_VOICE_ID"))
ap.add_argument("--model", default="eleven_v4")
ap.add_argument("--sec", type=float, default=None)
ap.add_argument("--influence", type=float, default=0.4)
ap.add_argument("--lang", default=None)
ap.add_argument("--stability", type=float, default=0.5, help="tts: lower = more expressive, higher = steadier")
ap.add_argument("--prev", default=None, help="tts: text spoken before this line (smooth joins when a script is split)")
ap.add_argument("--next", default=None, help="tts: text spoken after this line")
a = ap.parse_args()

text = a.text
if text and text.startswith("@"):
    text = open(text[1:], encoding="utf-8").read().strip()

if a.cmd == "voices":
    for v in json.loads(call("/voices"))["voices"]:
        print(v["voice_id"], "-", v["name"], "-", v.get("labels", {}))
elif a.cmd == "tts":
    if not a.voice:
        sys.exit("Need --voice or ELEVENLABS_VOICE_ID.")
    body = {"text": text, "model_id": a.model, "voice_settings": {"stability": a.stability, "similarity_boost": 0.8}}
    if a.prev:
        body["previous_text"] = a.prev
    if a.next:
        body["next_text"] = a.next
    call(f"/text-to-speech/{a.voice}?output_format=mp3_44100_128", body, a.out)
elif a.cmd == "sts":  # voice changer: keeps the source timing, so lips still match the video
    if not a.voice:
        sys.exit("Need --voice or ELEVENLABS_VOICE_ID.")
    model = "eleven_multilingual_sts_v2" if a.model == "eleven_multilingual_v2" else a.model
    b = "----alphavideo"
    body = (f'--{b}\r\nContent-Disposition: form-data; name="model_id"\r\n\r\n{model}\r\n'
            f'--{b}\r\nContent-Disposition: form-data; name="audio"; filename="in.mp3"\r\n'
            f'Content-Type: audio/mpeg\r\n\r\n').encode() + open(text, "rb").read() + f"\r\n--{b}--\r\n".encode()
    req = urllib.request.Request(f"{BASE}/speech-to-speech/{a.voice}?output_format=mp3_44100_128", data=body,
                                 headers={"xi-api-key": KEY, "Content-Type": f"multipart/form-data; boundary={b}"})
    try:
        data = urllib.request.urlopen(req, timeout=300).read()
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs {e.code}: {e.read().decode(errors='replace')[:400]}")
    open(a.out, "wb").write(data)
    print("wrote", a.out, f"({len(data) // 1024} KB)")
elif a.cmd == "stt":  # Scribe: word timings as JSON [{text,start,end}] (spacing/events dropped)
    b = "----alphavideo"
    parts = [("model_id", "scribe_v1"), ("timestamps_granularity", "word"), ("tag_audio_events", "false")]
    if a.lang:
        parts.append(("language_code", a.lang))
    body = b"".join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in parts)
    body += (f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="in.mp3"\r\n'
             f'Content-Type: audio/mpeg\r\n\r\n').encode() + open(text, "rb").read() + f"\r\n--{b}--\r\n".encode()
    req = urllib.request.Request(f"{BASE}/speech-to-text", data=body,
                                 headers={"xi-api-key": KEY, "Content-Type": f"multipart/form-data; boundary={b}"})
    try:
        res = json.loads(urllib.request.urlopen(req, timeout=300).read())
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs {e.code}: {e.read().decode(errors='replace')[:400]}")
    words = [{"text": w["text"], "start": w["start"], "end": w["end"]} for w in res["words"] if w.get("type") == "word"]
    json.dump(words, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(res["text"])
elif a.cmd == "sfx":
    body = {"text": text, "prompt_influence": a.influence}
    if a.sec:
        body["duration_seconds"] = a.sec
    call("/sound-generation", body, a.out)
elif a.cmd == "music":
    call("/music", {"prompt": text, "music_length_ms": int((a.sec or 30) * 1000)}, a.out)
