/* « Cliquot », the lost miniature poodle who follows S & J (v1.123; DESIGN.md "Cliquot the poodle", ART_PROMPTS_v2 § CQ).
   Ten Gemini poses on flat green (images/cliquot/web/, 512², made by tools/cliquot_web.ps1 from the 1024 masters), keyed
   here. They load in the background after startup: until they are ready she simply isn't drawn.
   The art faces LEFT, lit from the left; `flip` mirrors her to face right.
   Every pose is drawn with its feet on the given ground line and its body centred on x, so poses swap in place.

   On the menu (intro.js shot 16 'toast'): once the menu is up she trots in from the left edge towards S & J, stops,
   does one trick (wag, beg, hind legs or a bark: a different one each time, at random), then sits quietly. Every so
   often she wags or barks; after a while sitting she curls up asleep and now and then blinks her eyes open. */
const Cliquot = (() => {
  // sync_assets.ps1 copies every quoted image path in this file: keep one literal path per pose
  const FILES = {
    sit: 'cliquot/web/cliquot_sit.jpg',
    wag: 'cliquot/web/cliquot_wag.jpg',
    stand: 'cliquot/web/cliquot_stand.jpg',
    walk1: 'cliquot/web/cliquot_walk1.jpg',
    walk2: 'cliquot/web/cliquot_walk2.jpg',
    beg: 'cliquot/web/cliquot_beg.jpg',
    hind: 'cliquot/web/cliquot_hind.jpg',
    curl: 'cliquot/web/cliquot_curl.jpg',
    curl_open: 'cliquot/web/cliquot_curl_open.jpg',
    bark: 'cliquot/web/cliquot_bark.jpg',
  };
  const SCALE = { hind: 1.1 };   // CQ7 came out a little smaller than the rest
  const P = {};                   // pose -> { c: keyed canvas, bottom, cx, w } in source px (0..512)
  let ready = false, loading = false;

  function load() {
    if (loading) return; loading = true;
    Promise.all(Object.entries(FILES).map(async ([k, f]) => {
      const img = await loadImage(f), c = keyGreen(img);
      // the opaque box: feet = lowest opaque row, centre = middle of the opaque columns
      const x = c.getContext('2d', { willReadFrequently: true }), d = x.getImageData(0, 0, c.width, c.height).data;
      let x0 = c.width, x1 = 0, y1 = 0;
      for (let y = 0; y < c.height; y++) for (let xx = 0; xx < c.width; xx++) {
        if (d[(y * c.width + xx) * 4 + 3] > 140) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; y1 = y; }
      }
      P[k] = { c, bottom: y1 + 1, cx: (x0 + x1) / 2, w: x1 - x0 };
    })).then(() => { ready = true; }).catch(e => console.warn('Cliquot:', e.message));
  }

  /* Draw one pose. x, ground: frame px of her centre and feet; size: frame px of the whole 512² picture;
     flip: face right; hop: px lifted off the ground; tilt: radians, pivoting on her feet. */
  function drawPose(ctx, pose, { x, ground, size, flip = false, hop = 0, tilt = 0, alpha = 1 }) {
    const p = P[pose]; if (!p) return;
    const k = size * (SCALE[pose] || 1) / p.c.width;
    // a soft shadow on the grass, shrinking as she hops
    const sw = Math.max(30, p.w * k * 0.42) * (1 - Math.min(0.4, hop / 60));
    ctx.save();
    ctx.globalAlpha = 0.28 * alpha;
    const g = ctx.createRadialGradient(x, ground, 0, x, ground, sw);
    g.addColorStop(0, 'rgba(28,36,12,1)'); g.addColorStop(1, 'rgba(28,36,12,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, ground, sw, sw * 0.18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, ground - hop); ctx.rotate(tilt);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(p.c, -p.cx * k, -p.bottom * k, p.c.width * k, p.c.height * k);
    ctx.restore();
  }

  /* ---- the menu ---- */
  const TRICKS = ['wag', 'beg', 'hind', 'bark'];
  let menu = null;   // the plan for this showing of the menu
  function newMenuPlan() {
    const trick = TRICKS[Math.floor(Math.random() * TRICKS.length)];
    return { trick, start: 6.3, walk: 2.8 };
  }
  // a little hop each time she changes pose, so the swap reads as a movement, not a jump cut
  const hopAt = (t, t0, hgt = 10, dur = 0.22) => (t >= t0 && t < t0 + dur) ? Math.sin(Math.PI * (t - t0) / dur) * hgt : 0;

  /* t: the toast shot's clock (the menu comes up at 5.5 s). x, ground, size: where she ends up (frame px). */
  function drawMenu(ctx, t, { x, ground, size }) {
    load();
    if (!ready) return;
    if (!menu || t < menu.lastT) menu = newMenuPlan();   // the shot (re)started: a new entrance, a new trick
    menu.lastT = t;
    const m = menu, flip = true;   // she looks right, at S & J
    const u = t - m.start;
    if (u < 0) return;
    const x0 = Math.min(-size * 0.6, x - 520);   // starts just off the left edge
    // 1. trotting in: the two trot frames alternate, a bob on each stride, easing to a stop
    if (u < m.walk) {
      const k = U.easeOut(u / m.walk);
      const stride = Math.floor(u / 0.13) % 2, bob = Math.abs(Math.sin(u * Math.PI / 0.13)) * 5 * (1 - k * 0.6);
      drawPose(ctx, stride ? 'walk2' : 'walk1', { x: U.lerp(x0, x, k), ground, size, flip, hop: bob });
      return;
    }
    const v = u - m.walk;
    // 2. stands a moment
    if (v < 0.6) { drawPose(ctx, 'stand', { x, ground, size, flip, hop: hopAt(v, 0, 4, 0.18) }); return; }
    // 3. the trick
    const w = v - 0.6, TRICK = 2.2;
    if (w < TRICK) {
      if (m.trick === 'bark') {
        // two barks: a jolt on each
        const b = (w > 0.3 && w < 0.75) || (w > 1.15 && w < 1.6);
        drawPose(ctx, b ? 'bark' : 'stand', { x, ground, size, flip, hop: hopAt(w, 0.3, 6, 0.16) + hopAt(w, 1.15, 6, 0.16) });
      } else if (m.trick === 'wag') {
        drawPose(ctx, 'wag', { x, ground, size, flip, hop: hopAt(w, 0, 10), tilt: Math.sin(w * 18) * 0.025 });
      } else {
        // beg / hind legs: up with a hop, a gentle sway while she balances
        drawPose(ctx, m.trick, { x, ground, size, flip, hop: hopAt(w, 0, 14, 0.28) + Math.abs(Math.sin(w * 3)) * 3, tilt: Math.sin(w * 4) * 0.03 });
      }
      return;
    }
    // 4. sits quietly; now and then a wag, sometimes a bark; after a while she curls up asleep
    const s = w - TRICK, SLEEP = 42;
    if (s < SLEEP) {
      const c = s % 11;                      // every 11 s...
      const n = Math.floor(s / 11);
      if (s > 0.5 && c > 7.5 && c < 8.9) {
        if (n % 3 === 2) {                   // ...every third time a bark, the others a wag
          drawPose(ctx, (c > 7.8 && c < 8.3) ? 'bark' : 'stand', { x, ground, size, flip, hop: hopAt(c, 7.5, 6, 0.2) + hopAt(c, 7.8, 5, 0.15) });
        } else {
          drawPose(ctx, 'wag', { x, ground, size, flip, hop: hopAt(c, 7.5, 6, 0.2), tilt: Math.sin(c * 18) * 0.02 });
        }
        return;
      }
      drawPose(ctx, 'sit', { x, ground, size, flip, hop: hopAt(s, 0, 8) + hopAt(c, 8.9, 5, 0.2) });
      return;
    }
    // 5. curled up asleep, eyes closed; every ~9 s she opens them for a moment, then dozes off again
    const z = s - SLEEP, e = z % 9;
    const open = z > 3 && e > 6 && e < 7.6;
    // a slow breathing rise and fall
    const breathe = Math.sin(z * 1.6) * 0.006;
    drawPose(ctx, open ? 'curl_open' : 'curl', { x: x - size * 0.05, ground, size, flip, hop: hopAt(z, 0, 6, 0.25), tilt: breathe });
  }

  return { load, drawPose, drawMenu, get ready() { return ready; } };
})();
