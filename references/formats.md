# Formats, series, editing styles and visual hooks

The brief picks one entry from each section: visual hook, format, editing style, and a series if the video belongs to one.
The four buckets follow the Sandcastles.ai collection taxonomy (Visual Hooks, Signature Series, Editing Styles, Formats). The entries below are general short-form practice; their example videos were not read (login wall, 2026-12-04). Replace an entry once a real reference proves or breaks it: study it with `tools/fetch_ref.py`, fill in its `breakdown.md`, and add the reference link here.

Spoken hooks stay in `viral-hooks.md`. A visual hook runs in the same first 1-2 s: the eye and the ear get one promise each, and both say the same thing.

## Visual hooks (first frame to 2 s)

Frame 0 must already carry the hook. No logo, no fade-in, no "hi guys".

| Hook | What the viewer sees | How we build it |
|---|---|---|
| Result first | The finished thing (site, dashboard, bill at $0) before any talk | Scene 1 is the end state, then a hard cut to the speaker |
| Object in hand | He holds or points at the thing (phone, receipt, laptop) close to the lens | Record it; snap zoom on frame 0 |
| Text-only hook | Big 3-6 word claim on screen, speaker silent for ~0.5 s | Kinetic type scene over the first word |
| Motion into lens | Walks or leans into the frame, or the camera pushes in | Dolly push or crash zoom (`camera-and-cuts.md`) |
| Pattern interrupt | Something wrong in frame: stamp, glitch, crossed-out price | `PA.*` stamp cut or tape pull on word 1 |
| Before / after split | Two halves: the pain and the fix | `layout: "camBottom"`, top half split |
| Screen proof | A real screen recording of the claim (terminal, bill, analytics) | Screen capture as scene 1, his face small or below |
| Number on screen | One provable figure huge on screen ("$0/month") | Kinetic type; only numbers we can prove |

Check: mute the video and watch the first 2 s. If the promise is not clear without sound, the visual hook failed.

## Formats (the shape of the idea)

| Format | Beats | Fits |
|---|---|---|
| Breakdown | Hook, the thing, 3 parts explained, takeaway | Explaining how a tool, site or ad works |
| Quick tutorial | Result, step 1-2-3 on screen, CTA keyword | Saves; "something worth saving" rule |
| Myth vs fact | "Everyone says X", proof it is wrong, what to do instead | Contrarian / authority-flip hooks |
| Pain to fix | Name the pain (money, time), show the fix, proof | Our best performer (VPS reel) |
| List / tier list | N items, fastest first or worst to best | Tool roundups |
| Styles card + live demo | "10 animation styles": a clean numbered card of N styles or tools, one live demo playing beside or above it, item by item | Top saves in the AI-tools niche (10-15k saves, feed study 2026-12-07); easy to build in HyperFrames |
| Motion tutorial | The finished animation first, then the timeline or keyframes that make it | Motion/After Effects teaching reels; result-first held across both feed studies (12-06, 12-07) |
| Case study | Client problem, what we built, result | Project Alpha proof; real numbers only |
| Experiment | "I tried X for N days", setup, result, verdict | Challenge hooks |
| Reaction / commentary | Someone else's clip or post, his take | Study-only footage rule: describe it or show a screenshot, never re-post their video |
| Day-in-the-life / behind the scenes | Real moments, one lesson | Trust; vlog hybrid style |

## Editing styles (the look and pace)

Each style is a set of config choices for the `reel/` engine or a HyperFrames scene plan.

| Style | Layout | Cut pace | Captions | Use with |
|---|---|---|---|---|
| Talking head + graphics (house) | Full-frame face, scenes pop over the words | Jump cut every 1.5-3 s; `zoomCuts` on long takes | Word by word, house pink/yellow/lime | Most reels |
| Split screen | `layout: "camBottom"`, graphics or screen on top | Graphic changes every beat | Word by word, between graphics and face | Tutorials, screen proof |
| Vlog hybrid | Real moments (walking, desk, phone) plus talking head pieces | Fast cuts between B-roll and face, 0.8-2 s | Short phrases, not every word | Day-in-the-life, behind the scenes |
| Voice only, full-screen scenes | Mode A2: no face, one scene per beat | Scene per phrase | Big kinetic words | Voice notes, fast explainers |
| Green-screen commentary | Him cut out over a screenshot or article | Background changes per point | Word by word | Reaction / commentary |
| Fast-cut list | Number card, then the item, repeat | Hard cut every 1-1.5 s, beat-synced | Item names only | Lists, tier lists |
| Code-only motion | Mode B (HyperFrames), no footage | On the music grid | Kinetic type | Launches, product demos |

His real room stays the background in every style that shows him. No world swaps; graphics go on top.

## Signature series (recurring segments)

A series is a format plus a fixed wrapper that repeats every episode. Viewers who liked episode 1 recognise episode 2 in the first frame, which is what turns one-off views into follows.

A series defines, once:
- **Name** (short, plain words) and **promise** (what every episode gives).
- **Opening**: a fixed sting or title card, under 1 s, after the hook (never before it).
- **Look**: one accent color and one recurring graphic (an episode counter, a stamp, a lower third).
- **Format**: one entry from the table above.
- **Ending**: the same CTA line and keyword pattern.
- **Episode number** on screen.

Keep each series in `alpha-content/<account>/series/<slug>.md` with the fields above and a list of episodes. Reuse the same HyperFrames blocks for the wrapper so episodes stay identical. Running series for @sharkawyai: see `instagram-audit.md`.

## Seen on the feed (Claude Alpha feed study, 2026-12-07)

1,493 reels in the AI tools / motion niche, 726 watched. Notes: `alpha-content/instagram-claude-alpha/vault/inbox/2026-12-07-feed-learn-repos/note.md`.
- **"Comment WORD and I'll send you…" carries the highest saves** in this niche (15.4k, 15.2k, 10.8k, 10.2k). It matches audit rule 3 (plain-word keyword).
- **Most of these funnels end in a paid product or an email list**, not the free file promised. Ours must deliver the file in the DM, with no email gate, or it reads as bait.
- **Repos named on screen** (the repo path visible in the video) were the only reliable free resources. Show the real link or path on screen when the reel promises a tool.
- Creators sell Claude reel skills for $20-49 (eightsenses on Gumroad): a market exists for packaged skills like this one.
