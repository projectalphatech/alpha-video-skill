/* PA.vfx: Effekseer particle effects inside a HyperFrames scene, frame-exact.
   Runtime: effekseer/EffekseerForWebGL 1.70e (MIT, see effekseer/LICENSE). Sample effects in effekseer/fx come from the same repo.

   HyperFrames seeks frames out of order. Effekseer is a stateful sim stepped in 1/60 s frames,
   so a seek forward steps the sim, and a seek backward stops everything and replays from frame 0.
   Each cue gets a fixed random seed, so two renders give the same pixels.

   Usage (canvas sits over the scene; black is dropped by mix-blend-mode: screen, so additive FX overlay anything):
     a 1080x1920 canvas#fx, absolute, inset 0, mix-blend-mode screen; load effekseer/effekseer.min.js, then this file.
     (No HTML tags in this comment: HyperFrames inlines local scripts, and a closing script tag here breaks the page.)
     PAvfx({ canvas: "#fx", key: "fx", cues: [{ fx: "Simple_Ring_Shape1", t: 0.5, end: 2, x: 0, y: 0, z: 0, scale: 1, seed: 1 }] });
   Optional end (s) stops a cue. Effect names are files in effekseer/fx (without .efk). Camera: { fov, eye: [x,y,z], target: [x,y,z] }.
   ponytail: replay from 0 costs O(frame) per backward seek; fine for reel-length scenes, cache snapshots if a scene runs > 60 s. */
(function () {
  window.PAvfx = function (opts) {
    const base = opts.base || "effekseer/";
    const canvas = typeof opts.canvas === "string" ? document.querySelector(opts.canvas) : opts.canvas;
    const cam = Object.assign({ fov: 30, eye: [0, 0, 60], target: [0, 0, 0] }, opts.camera);
    const fps = 60;
    const cues = opts.cues.map((c, i) => Object.assign({ x: 0, y: 0, z: 0, scale: 1, seed: i + 1, rot: [0, 0, 0], speed: 1 }, c, { frame: Math.round(c.t * fps), endFrame: c.end == null ? -1 : Math.round(c.end * fps) }));
    const gl = canvas.getContext("webgl", { alpha: false, antialias: true, preserveDrawingBuffer: true });
    let ctx = null, cur = 0, loaded = false;
    const effects = {};

    const ready = new Promise((resolve, reject) => {
      effekseer.initRuntime(base + "effekseer.wasm", () => {
        ctx = effekseer.createContext();
        ctx.init(gl);
        const names = [...new Set(cues.map((c) => c.fx))];
        let left = names.length;
        const done = () => { loaded = true; resolve(); };
        if (!left) done();
        for (const n of names) {
          effects[n] = ctx.loadEffect(base + "fx/" + n + ".efk", 1.0, () => { if (--left === 0) done(); }, (m, url) => reject(new Error("PAvfx: " + m + " " + url)));
        }
        // Effekseer only finishes a load inside update(); pump with zero-frame updates until all effects are in. Not a clock.
        const pump = () => { if (loaded) return; ctx.update(0); setTimeout(pump, 16); };
        pump();
      }, () => reject(new Error("PAvfx: wasm runtime failed to load")));
    });
    window.__hf = window.__hf || {};
    window.__hf.buildReady = window.__hf.buildReady || {};
    window.__hf.buildReady[opts.key || "vfx"] = ready;

    function spawn(c) {
      const h = c.h = ctx.play(effects[c.fx], c.x, c.y, c.z);
      h.setRandomSeed(c.seed);
      h.setScale(c.scale, c.scale, c.scale);
      h.setRotation(c.rot[0], c.rot[1], c.rot[2]);
      if (c.speed !== 1) h.setSpeed(c.speed);
    }

    function renderAt(t) {
      const target = Math.max(0, Math.round(t * fps));
      if (target < cur) { ctx.stopAll(); ctx.update(0); cur = 0; }
      while (cur < target) {
        for (const c of cues) {
          if (c.frame === cur) spawn(c);
          if (c.endFrame === cur && c.h) c.h.stop();
        }
        ctx.update(1);
        cur++;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      ctx.setProjectionPerspective(cam.fov, canvas.width / canvas.height, 1, 1000);
      ctx.setCameraLookAt(...cam.eye, ...cam.target, 0, 1, 0);
      ctx.draw();
    }

    window.addEventListener("hf-seek", (e) => {
      const t = e.detail.time;
      if (loaded) renderAt(t);
      else e.detail.waitUntil(ready.then(() => renderAt(t)));
    });
    ready.then(() => renderAt(0));
    return { ready, renderAt };
  };
})();
