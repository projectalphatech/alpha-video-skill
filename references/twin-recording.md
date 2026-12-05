# Digital twin: looks, gestures and what to record

The HeyGen twin (`tools/twin.py`) can stand in for a real take. Each shot can change:
- the look (outfit, angle, framing)
- the energy and gestures
- the language

The voice is always the ElevenLabs clone.

## Where variety comes from

| You want | Comes from | How |
|---|---|---|
| Another outfit or room corner | A new **look** | Record 2-5 min. In HeyGen go to the twin, choose Add look and upload it. Then run `twin.py sync` |
| Another angle (front / 45° / close / wide) | A new **look** per angle | Same as above, one upload per framing |
| Calm vs hype energy | A look recorded in that energy, plus `--motion` | A motion prompt switches the render to the Avatar V engine, the only one that takes it for digital twins |
| A gesture exactly on a word | A real **gesture clip** | Cut in by the reel engine at the cue word |
| Arabic or English | `eleven.py` voice | Same look, other script |

A twin only moves the way its training footage moves. If a look was recorded stiff, it stays stiff, and a motion prompt can only nudge it.

## Quality defaults (A/B 2026-12-03)

- Mouth: `heygen-avatar-6` won the lip-sync test and is the default engine.
- Body: `avatar_v` with no motion prompt looked more natural than with one. Add `"engine": "avatar_v"` to wider shots where the hands show; leave `motion` out unless a shot needs a specific gesture.
- Change look every shot, never the same look twice in a row. Keep shots 3-6 s.

## Recording a look (training footage)

- 2-5 min of natural talking, continuous, looking into the lens. Talk about anything.
- Keep gestures inside the talking: open hands, counting, small points. Keep hands below the chin and never cover the mouth.
- One framing per look. Don't zoom or move the phone.
- Use the real room background with no green screen. Use the face key light, because his takes run dark.
- iPhone: set it to SDR (turn off HDR video). If it was shot in HDR, tonemap to bt709 before uploading.
- Mouth closed and still for the first 2-3 s and the last 2-3 s.

### Starter look set (aim for 6-8)

| Look | Outfit | Angle | Energy |
|---|---|---|---|
| main-front | everyday | front, chest-up | calm/teach |
| main-hype | everyday | front, chest-up | hype |
| main-45 | everyday | 45° | calm |
| main-close | everyday | close, face | teach |
| smart-front | shirt/blazer | front | calm |
| smart-45 | shirt/blazer | 45° | teach |
| casual-wide | hoodie/tee | wide, waist-up | hype |

After `twin.py sync`, fill `outfit`, `angle` and `energy` for each look in `twin/looks.json`. Use the same words as the table. `--look "main hype"` then finds it.

## Gesture library (real clips, no HeyGen)

Film each gesture at 3-5 s in the same framing and outfit as a look, so the cut is invisible. Start and end in a neutral pose.

Point at camera · count 1-2-3 on fingers · shrug · thumbs up · "wait" palm · lean in (secret) · laugh · mind-blown · facepalm · arms crossed nod · chef's kiss · "come here" wave

Save each clip as `twin/gestures/<gesture>_<look>.mp4`, for example `point_main-front.mp4`. In a reel, cut it in on the cue word. It replaces the twin picture and the voice keeps running underneath.

## Making a video

Write the script first. One line per shot means one look per shot:

```json
{"shots": [
  {"text": "بتصرف كام على الإعلانات كل شهر؟", "look": "main hype", "motion": "lean in, raise eyebrows"},
  {"text": "خليني أوريك الطريقة اللي بنستخدمها", "look": "main 45"},
  {"text": "تلات خطوات بس", "look": "main close", "motion": "count three on fingers"}
], "aspect": "9:16"}
```

1. Run `python tools/twin.py shots plan.json out/`. It makes the voice per shot and prints the seconds, then stops.
2. Listen to `out/shot*.mp3` and check the names. Then re-run with `--yes`. Voice files are reused and only the renders cost credits.
3. Run `node reel/scripts/reel.mjs init "out/take.mp4" <project>`. Continue Mode A1 as with a real take. `out/shots.json` holds each shot's start and end, so cuts can line up with them.

Cost: renders go through the `heygen` CLI on the OAuth session, so they spend Creator plan credits (1080p max), not API credits. Confirm with the user before `--yes` on anything over a short test.
