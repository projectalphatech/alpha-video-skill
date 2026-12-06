---
description: Start a new video. Reads the whole alpha-video skill, then plans the video with you before anything is built.
argument-hint: <idea, file path or reference URL>
---

New video: $ARGUMENTS

1. Read all of these in full before you answer. Do not skim and do not skip one:
   - `${CLAUDE_PLUGIN_ROOT}/SKILL.md`
   - every file in `${CLAUDE_PLUGIN_ROOT}/references/`
   - the user's private house rules, if the file exists: `~/.alpha-video/house.md`
   - the `CLAUDE.md` of the folder where the video project will live, if there is one
2. If the input is a file, transcribe it and read every line. If it is a URL, fetch it with `tools/fetch_ref.py` and fill in `breakdown.md`.
3. Pick the mode (A1, A2, Twin or B) and say why in one line.
4. Write the brief from SKILL.md: the one-sentence goal ("After this video the viewer understands that ___"), 3 spoken hooks from `viral-hooks.md`, visual hook, proof, call to action, format, editing style and series.
5. Give 2-3 different approaches to the same video. For each one: the look, the motion, the sound and the length. Also give what it costs (credits, render time) and its main risk. Say which one you recommend and why, using the rules and lessons you just read.
6. Stop. Wait for the user to choose and confirm. Build nothing, generate no voice and spend no credits before that.
