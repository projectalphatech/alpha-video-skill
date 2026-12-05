// Reel engine: split screen (speaker on top, or at the bottom with layout: "camBottom"), or layout: "full" (speaker fills the
// frame, graphics on top, cfg.portrait windows shrink the face into a portrait over a screen scene), or layout: "card" (speaker
// in an outlined card on a flat stage; cfg.cardMoves switch it between cfg.card.big and cfg.card.small). Crop, jump-cut zooms, punches, flashes,
// karaoke captions), explainer scenes at the bottom, SFX and a ducked music bed.
// Everything video-specific comes from the project's reel.config.mjs.
import fs from "node:fs";
import path from "node:path";

export const DEFAULT_COLORS = { bg: "#0b141a", card: "#111b21", inBub: "#202c33", outBub: "#005c4b", green: "#25d366", ink: "#e9edef", mute: "#8696a0", red: "#ff4d5e", blue: "#2f7bff" };
const GSAP = `<script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>`;
// camera moves and paper cuts (PA.snapZoom, PA.tapePull...), inlined into every scene: studio/blocks/pa-motion.js
const MOTION = `<script>${fs.readFileSync(new URL("../../../studio/blocks/pa-motion.js", import.meta.url), "utf8")}</script>`;
const clean = t => t.replace(/[،؟,.!?]/g, "");

// Word lookups used by configs. at() searches from h.FROM (the current beat) so a word
// repeated earlier in the video never pulls a scene's animation to the wrong time.
export function helpers(words, DUR, C) {
  const h = { words, DUR, C, FROM: 0, B: {} };
  h.at = txt => { const w = words.find(w => w.start >= h.FROM - 0.01 && clean(w.text) === txt); if (!w) throw new Error(`word "${txt}" not found after ${h.FROM}s`); return w.start; };
  h.atN = (txt, n = 0) => { const w = words.filter(w => clean(w.text) === txt)[n]; if (!w) throw new Error(`word "${txt}" #${n} not found`); return w.start; };
  h.w = h.atN;
  h.end = (txt, n = 0) => words.filter(w => clean(w.text) === txt)[n].end;
  h.L = (beat, t) => +(t - h.B[beat]).toFixed(3); // root time -> scene-local time
  return h;
}

const fontFace = fam => `@font-face{font-family:"${fam}";src:url("assets/fonts/ReadexPro.ttf") format("truetype");font-weight:200 700;}`;

// Shared UI kit for the bottom explainer: WhatsApp-style chat cards, bubbles, stamps, chips.
const baseCss = (C, dir, fam, stageTop = 960, stageH = 960) => `
${fontFace(fam)}
#root{position:absolute;inset:0;width:1080px;height:1920px;overflow:hidden;font-family:"${fam}",sans-serif;color:${C.ink};direction:${dir};}
#root *{box-sizing:border-box;}
.stage{position:absolute;left:0;right:0;top:${stageTop}px;height:${stageH}px;}
.card{position:absolute;left:90px;right:90px;background:${C.card};border-radius:36px;border:2px solid #1f2c34;box-shadow:0 30px 80px rgba(0,0,0,.45);overflow:hidden;}
.hdr{display:flex;align-items:center;gap:22px;padding:22px 30px;background:#202c33;}
.av{width:72px;height:72px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:700;color:#0b141a;flex:none;}
.hname{font-size:34px;font-weight:600;line-height:1.2}
.hsub{font-size:24px;color:${C.mute}}
.msgs{position:relative;padding:26px 28px;display:flex;flex-direction:column;gap:18px;}
.b{max-width:76%;padding:16px 24px 12px;border-radius:26px;font-size:34px;line-height:1.4;position:relative;}
.b .t{display:block;font-size:20px;color:#aebac1;text-align:left;margin-top:4px;direction:ltr}
.in{align-self:flex-start;background:${C.inBub};border-top-right-radius:6px;transform-origin:right top;}
.out{align-self:flex-end;background:${C.outBub};border-top-left-radius:6px;transform-origin:left top;}
.stamp{position:absolute;padding:14px 40px;border:8px solid ${C.red};color:${C.red};font-size:64px;font-weight:700;border-radius:20px;background:rgba(11,20,26,.85);}
.h1{position:absolute;left:60px;right:60px;text-align:center;font-weight:700;line-height:1.2;text-wrap:balance;}
.chip{display:inline-flex;align-items:center;gap:12px;padding:12px 26px;border-radius:999px;font-size:30px;font-weight:600;}
`;

function sceneFile(id, dur, base, css, html, js, lang) {
  return `<!doctype html>
<html lang="${lang}">
  <head><meta charset="UTF-8" /><title>${id}</title></head>
  <body>
    <template>
      <div id="root" data-composition-id="${id}" data-start="0" data-duration="${dur}" data-width="1080" data-height="1920">
        <style>${base}${css}</style>
        <div class="stage" id="${id}-stage">${html}</div>
        ${GSAP}
        ${MOTION}
        <script>
          (function () {
            var R = document.querySelector('[data-composition-id="${id}"]');
            var $ = function (s) { return R.querySelector(s); };
            var $$ = function (s) { return R.querySelectorAll(s); };
            var D = ${dur};
            var tl = gsap.timeline({ paused: true });
            var pop = function (el, t, from) { tl.fromTo(el, Object.assign({ opacity: 0, scale: 0.75 }, from || {}), { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.18, ease: "back.out(2)" }, t); };
            gsap.set($("#${id}-stage"), { opacity: 1 });
            ${js}
            tl.to($("#${id}-stage"), { opacity: 0, duration: 0.1, ease: "power1.in" }, D - 0.1);
            window.__timelines = window.__timelines || {};
            window.__timelines["${id}"] = tl;
          })();
        </script>
      </div>
    </template>
  </body>
</html>
`;
}

function captionsFile(words, B, DUR, C, cap, fam, dir, lang) {
  const K = { maxWords: 3, top: 760, size: 80, pause: 0.15, accent: C.green, ...cap };
  const beatStarts = Object.values(B).slice(1, -1);
  const groups = []; let cur = [];
  words.forEach((w, i) => {
    cur.push(w);
    const n = words[i + 1];
    const brk = !n || /[،؟,.!?]$/.test(w.text) || n.start - w.end >= K.pause || cur.length >= K.maxWords || beatStarts.some(b => Math.abs(b - n.start) < 0.01);
    if (brk) { groups.push(cur); cur = []; }
  });
  // cap.skip = [[from, to], ...]: no captions there (e.g. a graphic sits where the captions go)
  if (cap.skip) groups.splice(0, groups.length, ...groups.filter(g => !cap.skip.some(([a, b]) => g[0].start >= a - 0.01 && g[0].start < b)));
  const gHtml = groups.map((g, gi) => `<div class="cg" id="cg${gi}">${g.map((w, wi) => `<span class="cw" id="cw${gi}-${wi}">${w.text.replace(/[،,]$/, "")}</span>`).join(" ")}</div>`).join("\n");
  const gData = groups.map((g, gi) => ({ s: Math.max(0, g[0].start - 0.05), e: groups[gi + 1] ? Math.min(groups[gi + 1][0].start - 0.05, g.at(-1).end + 0.4) : DUR, w: g.map(w => [w.start, w.end]) }));
  const rgb = K.accent.replace("#", "").match(/../g).map(x => parseInt(x, 16)).join(",");
  const rest = K.bg ?? `rgba(${rgb},0)`; // cap.bg: pill behind every word (light backgrounds)
  return { count: groups.length, html: `<!doctype html>
<html lang="${lang}">
  <head><meta charset="UTF-8" /><title>captions</title></head>
  <body>
    <template>
      <div id="root" data-composition-id="captions" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
        <style>
          ${fontFace(fam)}
          #root{position:absolute;inset:0;width:1080px;height:1920px;overflow:hidden;font-family:"${fam}",sans-serif;direction:${dir};}
          .cg{position:absolute;left:0;right:0;top:${K.top}px;text-align:center;opacity:0;overflow:visible;white-space:nowrap;}
          .cw{display:inline-block;font-size:${K.size}px;font-weight:700;color:#ffffff;padding:4px 14px;border-radius:18px;
            text-shadow:0 4px 0 rgba(0,0,0,.55),0 0 24px rgba(0,0,0,.6);-webkit-text-stroke:2px rgba(0,0,0,.35);}
        </style>
        ${gHtml}
        ${GSAP}
        <script>
          (function () {
            var G = ${JSON.stringify(gData)};
            var tl = gsap.timeline({ paused: true });
            G.forEach(function (g, gi) {
              var el = document.getElementById("cg" + gi);
              tl.fromTo(el, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.08, ease: "power2.out" }, g.s);
              g.w.forEach(function (w, wi) {
                var we = document.getElementById("cw" + gi + "-" + wi);
                tl.set(we, { color: "#ffffff", backgroundColor: "${rest}", scale: 1 }, g.s);
                tl.to(we, { color: "#0b141a", backgroundColor: "rgba(${rgb},1)", scale: 1.12, duration: 0.08, ease: "power2.out" }, w[0]);
                tl.to(we, { color: "${K.accent}", backgroundColor: "${rest}", scale: 1, duration: 0.12, ease: "power2.inOut" }, Math.max(w[0] + 0.1, w[1]));
              });
              tl.to(el, { opacity: 0, duration: 0.06, ease: "power2.in" }, g.e - 0.06);
              tl.set(el, { opacity: 0, visibility: "hidden" }, g.e);
            });
            window.__timelines = window.__timelines || {};
            window.__timelines["captions"] = tl;
          })();
        </script>
      </div>
    </template>
  </body>
</html>
` };
}

export function build(proj, cfg, { sfxLen = {} } = {}) {
  const P = p => path.join(proj, p);
  const words = JSON.parse(fs.readFileSync(P("assets/words.json"), "utf8"));
  const edl = JSON.parse(fs.readFileSync(P("assets/edl.json"), "utf8"));
  const DUR = +edl.duration.toFixed(2);
  const C = { ...DEFAULT_COLORS, ...(cfg.colors || {}) };
  const lang = cfg.lang ?? "ar", dir = cfg.dir ?? (lang === "ar" ? "rtl" : "ltr"), fam = "Readex Pro";
  const h = helpers(words, DUR, C);
  h.B = { ...cfg.beats(h), end: DUR };
  const B = h.B;
  // camBottom: explainer scenes on top, speaker at the bottom
  // full: speaker fills the frame, scenes are a transparent overlay on top of the face
  const card = cfg.layout === "card", full = cfg.layout === "full" || card, camH = full ? 1920 : 960;
  const camTop = cfg.layout === "camBottom" ? 960 : 0, stageTop = full ? 0 : 960 - camTop;
  const base = baseCss(C, dir, fam, stageTop, camH);

  fs.mkdirSync(P("compositions"), { recursive: true });
  for (const f of fs.readdirSync(P("compositions"))) if (/^s-.*\.html$/.test(f)) fs.rmSync(P("compositions/" + f));
  const scenes = cfg.scenes.map(s => {
    h.FROM = B[s.from];
    const { css = "", html = "", js = "" } = s.make(h);
    const dur = +(B[s.to] - B[s.from]).toFixed(3);
    if (dur <= 0) throw new Error(`scene ${s.id}: beat "${s.to}" is not after "${s.from}"`);
    fs.writeFileSync(P(`compositions/${s.id}.html`), sceneFile(s.id, dur, base, css, html, js, lang));
    return { ...s, start: B[s.from], dur };
  });
  h.FROM = 0;

  const cap = captionsFile(words, B, DUR, C, { top: full ? 1150 : camTop ? 1000 : 760, ...cfg.captions, skip: cfg.captionSkip?.(h) }, fam, dir, lang);
  fs.writeFileSync(P("compositions/captions.html"), cap.html);

  // camera: crop the source to the 1080x960 camera half, centred on the face
  const cam = { wide: 0.95, tight: 1.22, push: 1.035, punch: 1.14, ...(cfg.camera || {}) };
  // camFace: face in displayed srcW x srcH pixels when the source is scaled (cfg.face stays in source pixels for the grade)
  const face = cfg.camFace ?? cfg.face, faceY = cfg.faceTargetY ?? 500;
  const punches = (cfg.punches ? cfg.punches(h) : []).filter(t => t >= 0 && t < DUR);
  // wide/tight switches: every jump cut, plus extra times from cfg.zoomCuts (a take with few cuts still gets a montage rhythm)
  const zoomCuts = [...new Set([...edl.cuts, ...(cfg.zoomCuts ? cfg.zoomCuts(h, B) : [])].map(t => +(+t).toFixed(3)))].filter(t => t >= 0 && t < DUR - 0.3).sort((a, b) => a - b);
  const flashes = (cfg.flashes || []).map(b => B[b]);
  // full layout: cfg.portrait windows [[from, to]] shrink the face into a framed portrait so a screen scene can fill the frame.
  // pb: w x h region around the face, shown at `scale`, its centre moved to y
  const portraits = full && cfg.portrait ? cfg.portrait(h, B) : [];
  const pb = { w: 600, h: 760, scale: 0.6, y: 1318, radius: 60, ...(cfg.portraitBox || {}) };
  const pbox = { left: 540 - pb.w * pb.scale / 2, top: pb.y - pb.h * pb.scale / 2, w: pb.w * pb.scale, h: pb.h * pb.scale };
  const hosts = scenes.map(s => `      <div id="h-${s.id}" class="clip" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${s.start.toFixed(3)}" data-duration="${s.dur.toFixed(3)}" data-track-kind="graphics" data-track-index="${s.track ?? 2}"${s.z != null ? ` style="z-index:${s.z}"` : ""}></div>`).join("\n");
  // card layout: #cam is the card box (border + hard shadow keep their weight), #camfit scales the picture with it
  const cd = card ? { radius: 44, border: 8, shadow: 16, ...cfg.card } : null;
  const cardMoves = card && cfg.cardMoves ? cfg.cardMoves(h, B) : [];
  const box = b => `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;transform:rotate(${b.rot ?? 0}deg)`;

  const SFXLEN = { pop: 0.7, whoosh: 0.6, click: 0.4, impact: 2.1, chime: 2.5, typing: 1.5, ...cfg.sfxLen, ...sfxLen };
  const cues = (cfg.sfx ? cfg.sfx(h, B) : []).filter(([, t]) => t < DUR - 0.05);
  // greedy lanes from track 5 up: overlapping cues never share a track
  const laneEnd = [];
  const sfxHtml = cues.map(([n, t, v], i) => { const st = Math.max(0, t), d = Math.min(SFXLEN[n] ?? 1, DUR - st); let ln = laneEnd.findIndex(e => e <= st); if (ln < 0) ln = laneEnd.length; laneEnd[ln] = st + d; return `      <audio id="sfx-${i}" class="clip" data-start="${st.toFixed(3)}" data-duration="${d.toFixed(2)}" data-track-index="${5 + ln}" data-volume="${v}" data-audio-group="sfx" src="assets/sfx/${n}.mp3"></audio>`; }).join("\n");

  let bgm = "";
  if (fs.existsSync(P("assets/bgm/bed.m4a"))) {
    const m = { bed: 0.22, outro: 0.55, ...(cfg.music || {}) };
    const lastEnd = words.at(-1).end;
    const auto = { version: 1, lanes: [{ target: "volume", points: [{ t: 0, v: m.bed }, { t: +lastEnd.toFixed(2), v: m.bed }, { t: +(lastEnd + 0.3).toFixed(2), v: m.outro }, { t: DUR, v: m.outro }] }] };
    bgm = `      <audio id="bgm" class="clip" data-start="0" data-duration="${DUR}" data-track-index="4" data-audio-group="music" data-automation="${JSON.stringify(auto).replace(/"/g, "&quot;")}" src="assets/bgm/bed.m4a"></audio>`;
  }

  fs.writeFileSync(P("index.html"), `<!doctype html>
<html lang="${lang}" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    ${GSAP}
    <style>
      ${fontFace(fam)}
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: ${C.bg}; }
      #root { position: relative; width: 1080px; height: 1920px; font-family: "${fam}", sans-serif; }
      ${card ? `#panel { position: absolute; inset: 0; background: ${C.stage ?? "radial-gradient(1200px 1400px at 50% 40%, #FFFFFF 0%, #E9E7E2 100%)"}; }
      #cam { position: absolute; ${box(cd.big)}; overflow: hidden; background: #000; border: ${cd.border}px solid ${C.ink}; border-radius: ${cd.radius}px; box-shadow: ${cd.shadow}px ${cd.shadow}px 0 ${C.ink}; z-index: 5; }
      #camfit { position: absolute; left: 0; top: 0; width: ${cd.big.w}px; height: ${cd.big.h}px; transform-origin: 0 0; }
      #camzoom { position: absolute; left: ${cd.big.w / 2 - cd.border - face.x}px; top: ${cd.faceY - face.y}px; width: ${cfg.srcW}px; height: ${cfg.srcH}px; }
      #talk { width: ${cfg.srcW}px; height: ${cfg.srcH}px; display: block; }
      #flash { position: absolute; inset: 0; background: #fff; opacity: 0; }
      #h-captions { z-index: 30; }` : `#panel { display: ${full ? "none" : "block"}; position: absolute; left: 0; right: 0; top: ${stageTop}px; height: 960px; background: radial-gradient(900px 500px at 50% 30%, ${C.panelGlow ?? "#143225"} 0%, ${C.bg} 70%); }
      #cam { position: absolute; left: 0; top: ${camTop}px; width: 1080px; height: ${camH}px; overflow: hidden; background: #000; }
      #camzoom { position: absolute; left: ${540 - face.x}px; top: ${faceY - face.y}px; width: ${cfg.srcW ?? 1920}px; height: ${cfg.srcH ?? 1080}px; }
      #talk { width: ${cfg.srcW ?? 1920}px; height: ${cfg.srcH ?? 1080}px; display: block; }
      #flash { position: absolute; left: 0; top: 0; width: 1080px; height: ${camH}px; background: #fff; opacity: 0; }
      #camshade { position: absolute; left: 0; right: 0; top: ${camTop}px; height: 300px; background: linear-gradient(rgba(5,10,14,.72), rgba(5,10,14,0)); }
      #pframe { position: absolute; left: ${pbox.left - 6}px; top: ${pbox.top - 6}px; width: ${pbox.w + 12}px; height: ${pbox.h + 12}px; border: 6px solid ${C.green}; border-radius: ${pb.radius * pb.scale + 6}px; box-shadow: 0 0 40px ${C.green}66; opacity: 0; z-index: 25; }
      #h-captions { z-index: 30; }
      #seam { position: absolute; left: 0; right: 0; top: 957px; height: 6px; background: ${C.green}; box-shadow: 0 0 30px ${C.green}; }`}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${DUR}" data-width="1080" data-height="1920">
      <div id="panel"></div>
      <div id="cam">${card ? `<div id="camfit">` : ""}
        <div id="camzoom">
          <video id="talk" class="clip" data-start="0" data-duration="${DUR}" data-track-index="0" data-has-audio="true" src="assets/talk.mp4"></video>
        </div>${card ? `</div>` : ""}
        <div id="flash"></div>
      </div>
      ${camTop ? `<div id="camshade"></div>` : ""}
      ${full ? "" : `<div id="seam"></div>`}
      ${portraits.length ? `<div id="pframe"></div>` : ""}
${hosts}
      <div id="h-captions" class="clip" data-composition-id="captions" data-composition-src="compositions/captions.html" data-start="0" data-duration="${DUR}" data-track-kind="captions" data-track-index="3"></div>
${sfxHtml}
${bgm}
    </div>
    <script>
      (function () {
        var tl = gsap.timeline({ paused: true });
        var cuts = ${JSON.stringify(zoomCuts)}, punches = ${JSON.stringify(punches)}, flashes = ${JSON.stringify(flashes)}, DUR = ${DUR};
        var WIDE = ${cam.wide}, TIGHT = ${cam.tight}, PUSH = ${cam.push}, PUNCH = ${cam.punch};
        var cz = document.getElementById("camzoom");
        gsap.set(cz, { transformOrigin: "${face.x}px ${face.y}px", scale: WIDE });
        // alternate wide / tight at every jump cut so cuts read as edits, slow push inside each piece
        cuts.forEach(function (c, i) {
          var base = i % 2 ? TIGHT : WIDE;
          var next = cuts[i + 1] !== undefined ? cuts[i + 1] : DUR;
          tl.set(cz, { scale: base }, c);
          tl.to(cz, { scale: base * PUSH, duration: Math.max(0.1, next - c - 0.02), ease: "none" }, c + 0.01);
        });
        // quick punch-in on key words, held until the next cut
        punches.forEach(function (p) {
          var i = cuts.filter(function (c) { return c <= p; }).length - 1;
          var base = i % 2 ? TIGHT : WIDE;
          var next = cuts[i + 1] !== undefined ? cuts[i + 1] : DUR;
          tl.to(cz, { scale: base * PUNCH, duration: 0.12, ease: "power3.out", overwrite: false }, p);
          tl.to(cz, { scale: base * (PUNCH + 0.03), duration: Math.max(0.1, next - p - 0.15), ease: "none" }, p + 0.12);
        });
        flashes.forEach(function (f) {
          tl.fromTo("#flash", { opacity: 0.75 }, { opacity: 0, duration: 0.18, ease: "power2.out", immediateRender: false }, f);
        });
        // portrait windows: face shrinks into the frame above the scene (z 20), grows back at the end
        var PW = ${JSON.stringify(portraits)}, cam = document.getElementById("cam"), pf = document.getElementById("pframe");
        if (PW.length) {
          var py = ${faceY};
          var T = ${faceY - pb.h / 2}, Bm = ${camH - faceY - pb.h / 2}, S = ${540 - pb.w / 2};
          var FULLC = "inset(0px 0px 0px 0px round 0px)", PORT = "inset(" + T + "px " + S + "px " + Bm + "px " + S + "px round ${pb.radius}px)";
          gsap.set(cam, { transformOrigin: "540px " + py + "px", clipPath: FULLC, zIndex: 0 });
          PW.forEach(function (w) {
            tl.set(cam, { zIndex: 20 }, w[0]);
            tl.to(cam, { clipPath: PORT, scale: ${pb.scale}, y: ${pb.y - faceY}, duration: 0.35, ease: "power3.inOut" }, w[0]);
            tl.to(pf, { opacity: 1, duration: 0.15 }, w[0] + 0.25);
            tl.to(pf, { opacity: 0, duration: 0.1 }, w[1] - 0.32);
            tl.to(cam, { clipPath: FULLC, scale: 1, y: 0, duration: 0.3, ease: "power3.inOut" }, w[1] - 0.3);
            tl.set(cam, { zIndex: 0 }, w[1]);
          });
        }
        // card moves [t, "big" | "small"]: the box animates layout so the outline keeps its weight
        var CM = ${JSON.stringify(cardMoves)}, CD = ${JSON.stringify(cd)};
        CM.forEach(function (m) {
          var b = CD[m[1]];
          tl.to("#cam", { x: b.x - CD.big.x, y: b.y - CD.big.y, width: b.w, height: b.h, rotation: b.rot || 0, duration: 0.4, ease: "power3.inOut" }, m[0]);
          tl.to("#camfit", { scale: b.w / CD.big.w, duration: 0.4, ease: "power3.inOut" }, m[0]);
        });
        window.__timelines = window.__timelines || {};
        window.__timelines["main"] = tl;
      })();
    </script>
  </body>
</html>
`);
  return { DUR, beats: B, scenes: scenes.length, captionGroups: cap.count, sfx: cues.length, music: !!bgm };
}
