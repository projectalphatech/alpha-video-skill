# Motion rules

How a move should feel. `camera-and-cuts.md` says which move to use. This file says how to time and ease it. The rules are based on Disney's 12 principles of animation (via [dylantarre/animation-principles](https://github.com/dylantarre/animation-principles), MIT) and rewritten for GSAP in HyperFrames reels.

Times are in seconds because GSAP uses seconds. 1 frame = 0.033 s at 30 fps and 0.017 s at 60 fps.

## Timing by weight

Speed tells the viewer how heavy and how important a thing is.

| Element | Enter | Exit | Ease in / out |
|---|---|---|---|
| Small chip, icon, emoji, arrow | 0.2-0.3 s | 0.15-0.2 s | `back.out(1.7)` / `power2.in` |
| Caption word, label | 0.25-0.35 s | 0.2 s | `power3.out` / `power2.in` |
| Headline, big number | 0.4-0.6 s | 0.3 s | `power4.out` / `power3.in` |
| Card, panel, phone | 0.5-0.7 s | 0.35 s | `expo.out` / `power3.in` |
| Whole-scene camera move | 0.8-2 s | | `power2.inOut` / `sine.inOut` |

- Exits are faster than entrances: about 0.6 times the enter time. Viewers have already read the element.
- Hold every read-once element for at least its word count × 0.25 s, with 0.8 s as the minimum.
- Never use linear (`ease: "none"`) for anything that moves. Keep it for progress bars, tickers, scrolling backgrounds and loops.

## The 8 rules that matter in a reel

1. **Ease every move (slow in, slow out).** Things enter with `.out` eases and leave with `.in` eases. Move inside the frame with `.inOut`.
2. **Wind up before big moves (anticipation).** Before a pop, punch or slam, move 2-4 frames (0.07-0.13 s) the opposite way: scale to 0.92 before a scale-up, or move 10-20 px back before a slide. Skip the wind-up on caption words, because it would slow the read.
3. **Overshoot, then settle.** Pops land at 105-115% and settle to 100%: `back.out(1.7)`, or `back.out(2.2)` for a joke beat. Slams use `elastic.out(1, 0.5)`. Keep big overshoot (120-150%) for one hero moment per reel.
4. **Parts finish late (follow-through).** When a card stops, its children settle 4-8 frames (0.13-0.27 s) later: a shadow, an underline, a sticker. Do this with a later start time on the child tween, not with a wobble.
5. **Stagger with variation.** Groups enter 0.04-0.08 s apart. A plain list uses `stagger: {each: 0.06, from: "start"}`. A grid uses `from: "center"`. Lines of a headline get different eases or distances, so the group does not move as one block.
6. **Move along arcs.** A slide across more than about 300 px gets a small curve: tween `x` and `y` with different eases (`x: power2.out`, `y: power3.out`), or add a 3-8° rotation that settles to 0.
7. **Squash on impact.** Something that lands or gets hit compresses for 2 frames (`scaleX: 1.12, scaleY: 0.88`) and then springs back. Keep the area the same: if one axis grows, the other shrinks.
8. **One focus at a time (staging).** One element moves per beat. Everything else holds, or dims to 40-60% opacity or gets a 2-4 px blur. If two things must move together, give one 2 times more motion than the other.

9. **One key light per scene.** Graphics scenes get one brightest area, and it is the subject of the line. Write it as a real value: a radial gradient behind the subject, a glow, an emissive surface. Everything else falls off to 50-70% brightness. Two elements equally bright? Dim one. Even light across the frame reads flat. (Footage scenes: the face key light already does this.)

## Sync

- An element lands on the word, not after it. Start its tween 0.1-0.15 s before the word starts in the transcript, so the settle meets the word.
- Hits (snap zoom, stamp, slam) land exactly on a beat from the beat grid. Put the SFX at the moment of landing, not at the tween start.
- After a big hit, hold everything still for 0.2-0.4 s. The pause makes the hit read.
- Outside that hold, the frame is never frozen while the voice talks. A line longer than about 1.5 s gets a slow drift on the scene: scale 1.00 to 1.03, or 10-20 px of parallax on the background, with `sine.inOut`. The drift is the camera, so it does not break rule 8.

## Fixes for things that look wrong

| Looks like | Usually because | Fix |
|---|---|---|
| Robotic, "PowerPoint" | linear or `power1` eases, everything the same speed | rule 1 and the timing table |
| Floaty, no weight | entrances too slow, no settle | shorter entrances, `back.out`, rule 4 |
| Busy, can't read | many things moving at once | rule 8, longer holds |
| Mushy hits | no wind-up, no pause after | rule 2, the 0.2-0.4 s hold |
| Stiff group | stagger too even, same ease on every element | rule 5 |
| Flat, "template" | even light, no subject | rule 9 |
| Dead frame mid-sentence | everything landed and stopped | slow scene drift (Sync) |
