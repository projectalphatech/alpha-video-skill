"""HeyGen digital twin: your looks speak with your ElevenLabs voice, one shot or a multi-look take.

HeyGen: the `heygen` CLI (Windows build from static.heygen.ai/cli, in ~/.local/bin) signed in with
`heygen auth login --oauth`, so renders bill the web plan (Creator: 1080p), not API credits.
HEYGEN_API_KEY is stripped from the CLI's env on purpose: it would win and bill API credits.
Voice: ELEVENLABS_VOICE_ID through tools/eleven.py. Never commit keys.

usage:
  python twin.py sync                         list your digital-twin looks into twin/looks.json (keeps tags)
  python twin.py say "النص" out.mp4 --look "front calm" [--motion "..."] [--yes]
  python twin.py say @script.txt out.mp4 --look <look id>
  python twin.py audio voice.mp3 out.mp4 --look ...      lip-sync to an audio you already have
  python twin.py shots plan.json outdir/ [--yes]         one take, each shot on its own look
  python twin.py --selftest

--look matches a look id, or every word against the look's name + tags (outfit/angle/energy).
Every render spends HeyGen credits: without --yes it prints the seconds and stops.

plan.json: {"shots": [{"text": "...", "look": "front calm", "motion": "small open-hand gestures"}, ...],
            "aspect": "9:16"}   (optional "engine" on the plan or on a shot; a shot with "motion" uses avatar_v)
Engines (A/B 2026-12-03): heygen-avatar-6 has the best mouth and is the default; avatar_v with no motion
prompt moves the most naturally, so put "engine": "avatar_v" on shots where the body matters.
shots writes outdir/take.mp4 (all shots joined, 1080x1920) + outdir/shots.json (start/end per shot).
take.mp4 is a normal take for the reel engine: reel.mjs init "outdir/take.mp4" <project>.
"""
import argparse, json, os, subprocess, sys

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LOOKS = os.path.join(ROOT, "twin", "looks.json")
envf = os.path.join(os.path.expanduser("~"), ".alpha-video", ".env")
if os.path.exists(envf):
    for line in open(envf, encoding="utf-8"):
        if "=" in line and not line.lstrip().startswith("#"):
            k, v = line.strip().split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"'))


def hg(*args, stdin=None):
    """Run the heygen CLI on the signed-in OAuth session (Creator plan credits), never the API key."""
    env = {k: v for k, v in os.environ.items() if k != "HEYGEN_API_KEY"}
    env["HEYGEN_NO_ANALYTICS"] = "1"
    try:
        r = subprocess.run(["heygen", *args], input=stdin, capture_output=True, text=True, encoding="utf-8", env=env)
    except FileNotFoundError:
        sys.exit("heygen CLI not found: install it to ~/.local/bin, then `heygen auth login --oauth`.")
    out = r.stdout.strip()
    if r.returncode:
        sys.exit(f"heygen {args[0]} {args[1] if len(args) > 1 else ''} failed ({r.returncode}): {(out or r.stderr)[:800]}")
    return json.loads(out) if out.startswith(("{", "[")) else out


def data_of(res):
    return res.get("data", res) if isinstance(res, dict) else res


# ---------- looks ----------
def sync():
    old = {l["id"]: l for l in load_looks(missing_ok=True)}
    looks, token = [], None
    while True:
        res = hg("avatar", "looks", "list", "--avatar-type", "digital_twin", "--ownership", "private",
                 "--limit", "50", *(["--token", token] if token else []))
        for l in data_of(res) or []:
            prev = old.get(l["id"], {})
            looks.append({"id": l["id"], "name": l.get("name", ""), "group_id": l.get("group_id"),
                          "status": l.get("status"), "engines": l.get("supported_api_engines", []),
                          "preview_image_url": l.get("preview_image_url"),
                          "preview_video_url": l.get("preview_video_url"),
                          "outfit": prev.get("outfit", ""), "angle": prev.get("angle", ""),
                          "energy": prev.get("energy", "")})
        token = res.get("next_token") if res.get("has_more") else None
        if not token:
            break
    os.makedirs(os.path.dirname(LOOKS), exist_ok=True)
    json.dump(looks, open(LOOKS, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for l in looks:
        print(l["id"], "|", l["name"], "|", l["status"], "|", " ".join(x for x in (l["outfit"], l["angle"], l["energy"]) if x) or "(untagged)")
    print(f"{len(looks)} looks -> {LOOKS}. Tag outfit/angle/energy by viewing preview_image_url.")


def load_looks(missing_ok=False):
    if not os.path.exists(LOOKS):
        if missing_ok:
            return []
        sys.exit("No twin/looks.json yet: run `python twin.py sync` first.")
    return json.load(open(LOOKS, encoding="utf-8"))


def match_look(query, looks):
    for l in looks:
        if l["id"] == query:
            return l
    words = query.lower().split()
    hits = [l for l in looks
            if all(w in " ".join([l["name"], l["outfit"], l["angle"], l["energy"]]).lower() for w in words)]
    if not hits:
        sys.exit(f'No look matches "{query}". Run sync and tag looks in {LOOKS}.')
    if len(hits) > 1:
        print(f'note: {len(hits)} looks match "{query}", using {hits[0]["id"]} ({hits[0]["name"]})')
    return hits[0]


# ---------- audio + render ----------
def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def tts(text, out, prev=None, nxt=None):
    cmd = [sys.executable, os.path.join(HERE, "eleven.py"), "tts", text, out]
    if prev:
        cmd += ["--prev", prev]
    if nxt:
        cmd += ["--next", nxt]
    subprocess.run(cmd, check=True)


def upload(path):
    return data_of(hg("asset", "create", "--file", path))["asset_id"]


def render(audio, look, out, motion=None, aspect="9:16", engine=None):
    body = {"type": "avatar", "avatar_id": look["id"], "audio_asset_id": upload(audio),
            "title": os.path.basename(out), "aspect_ratio": aspect, "resolution": "1080p"}
    if motion and not engine:
        engine = "avatar_v"  # digital twins take motion_prompt only on Avatar V
    engine = engine or "heygen-avatar-6"  # best mouth in the 2026-12-03 A/B; with no engine the CLI sends the turbo
    body["engine"] = {"type": engine}
    if motion:
        body["motion_prompt"] = motion
    print("rendering on", look["id"], look["name"], "engine", engine)
    d = data_of(hg("video", "create", "-d", "-", "--wait", "--timeout", "30m", stdin=json.dumps(body)))
    vid = d.get("video_id") or d.get("id")
    if d.get("status") == "failed":
        sys.exit(f"HeyGen render failed: {d.get('failure_code')} {d.get('failure_message')}")
    hg("video", "download", vid, "--output-path", out, "--force")
    print("wrote", out, f"(video {vid})")
    return out


def gate(seconds, yes):
    print(f"HeyGen render: {seconds:.1f} s of avatar video (spends HeyGen plan credits).")
    if not yes:
        sys.exit("Not rendered. Re-run with --yes to spend the credits.")


# ---------- shots ----------
def offsets(durs):
    t, out = 0.0, []
    for d in durs:
        out.append((round(t, 3), round(t + d, 3)))
        t += d
    return out


def shots(plan_path, outdir, yes):
    plan = json.load(open(plan_path, encoding="utf-8"))
    looks = load_looks()
    sh = plan["shots"]
    os.makedirs(outdir, exist_ok=True)
    picked = [match_look(s["look"], looks) for s in sh]  # fail before spending anything
    auds = []
    for i, s in enumerate(sh):
        a = os.path.join(outdir, f"shot{i:02d}.mp3")
        if not os.path.exists(a):
            tts(s["text"], a, sh[i - 1]["text"] if i else None, sh[i + 1]["text"] if i + 1 < len(sh) else None)
        auds.append(a)
    durs = [duration(a) for a in auds]
    gate(sum(durs), yes)
    clips = []
    for i, (s, a, l) in enumerate(zip(sh, auds, picked)):
        c = os.path.join(outdir, f"shot{i:02d}.mp4")
        if not os.path.exists(c):
            render(a, l, c, s.get("motion"), plan.get("aspect", "9:16"), s.get("engine") or plan.get("engine"))
        clips.append(c)
    # same size + fps so the joins are clean
    n = len(clips)
    fc = "".join(f"[{i}:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1[v{i}];"
                 for i in range(n))
    fc += "".join(f"[v{i}][{i}:a]" for i in range(n)) + f"concat=n={n}:v=1:a=1[v][a]"
    take = os.path.join(outdir, "take.mp4")
    cmd = ["ffmpeg", "-y", "-v", "error"] + sum([["-i", c] for c in clips], []) + [
        "-filter_complex", fc, "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "16", "-c:a", "aac", take]
    subprocess.run(cmd, check=True)
    spans = offsets([duration(c) for c in clips])
    meta = [{"i": i, "text": s["text"], "look": l["id"], "look_name": l["name"], "start": a, "end": b, "clip": c}
            for i, (s, l, (a, b), c) in enumerate(zip(sh, picked, spans, clips))]
    json.dump(meta, open(os.path.join(outdir, "shots.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("wrote", take, f"({spans[-1][1]:.1f} s, {n} shots) + shots.json")


def selftest():
    looks = [{"id": "l1", "name": "Black tee", "outfit": "black", "angle": "front", "energy": "calm"},
             {"id": "l2", "name": "Black tee side", "outfit": "black", "angle": "45", "energy": "hype"},
             {"id": "l3", "name": "Suit", "outfit": "suit", "angle": "close", "energy": "teach"}]
    assert match_look("l3", looks)["id"] == "l3"
    assert match_look("black hype", looks)["id"] == "l2"
    assert match_look("SUIT close", looks)["id"] == "l3"
    assert match_look("black", looks)["id"] == "l1"
    try:
        match_look("pyjamas", looks)
        raise AssertionError("expected no match")
    except SystemExit:
        pass
    assert offsets([1.5, 2.25, 1.0]) == [(0.0, 1.5), (1.5, 3.75), (3.75, 4.75)]
    print("selftest ok")


ap = argparse.ArgumentParser()
ap.add_argument("cmd", nargs="?", choices=["sync", "say", "audio", "shots"])
ap.add_argument("src", nargs="?")
ap.add_argument("out", nargs="?")
ap.add_argument("--look")
ap.add_argument("--motion")
ap.add_argument("--aspect", default="9:16")
ap.add_argument("--engine", default=None, help="heygen-avatar-6 (default, best mouth) | avatar_v (best body motion) | avatar_iv | avatar_iii; avatar_v when --motion")
ap.add_argument("--yes", action="store_true")
ap.add_argument("--selftest", action="store_true")
a = ap.parse_args()

if a.selftest:
    selftest()
elif a.cmd == "sync":
    sync()
elif a.cmd in ("say", "audio"):
    if not (a.src and a.out and a.look):
        sys.exit("need: <text|@file|audio> <out.mp4> --look <query>")
    look = match_look(a.look, load_looks())
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    audio = a.src
    if a.cmd == "say":
        audio = os.path.splitext(a.out)[0] + ".mp3"
        text = open(a.src[1:], encoding="utf-8").read().strip() if a.src.startswith("@") else a.src
        tts(text, audio)
        print("Check the voice: transcribe", audio, "and confirm names are read right before rendering.")
    gate(duration(audio), a.yes)
    render(audio, look, a.out, a.motion, a.aspect, a.engine)
elif a.cmd == "shots":
    if not (a.src and a.out):
        sys.exit("need: plan.json outdir/")
    shots(a.src, a.out, a.yes)
else:
    ap.print_help()
