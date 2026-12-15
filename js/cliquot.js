/* « Cliquot », the lost miniature poodle who follows S & J (v1.123; DESIGN.md "Cliquot the poodle", ART_PROMPTS_v2 § CQ).
   Ten Gemini poses on flat green (images/cliquot/web/, 512², made by tools/cliquot_web.ps1 from the 1024 masters), keyed
   here. They load in the background after startup: until they are ready she simply isn't drawn.
   The art faces LEFT, lit from the left; `flip` mirrors her to face right.
   Every pose is drawn with its feet on the given ground line and its body centred on x, so poses swap in place.

   On the menu (intro.js shot 16 'toast'): once the menu is up she trots in from the left edge towards S & J, stops,
   does one trick (wag, beg, hind legs or a bark: a different one each time, at random), sits a few seconds, then
   curls up and stays curled, now and then opening her eyes for a moment.
   v1.128 (the user, 15 Dec: "too much movement … looks a bit like fidgeting"): no more wags and barks while she sits.
   The sit picture leans one way (tail on the left) and wag / stand / bark lean the other, so every swap read as her
   flipping from side to side. She only livens up when someone talks about her or she's tapped. */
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
      let x0 = c.width, x1 = 0, y0 = c.height, y1 = 0;
      for (let y = 0; y < c.height; y++) for (let xx = 0; xx < c.width; xx++) {
        if (d[(y * c.width + xx) * 4 + 3] > 140) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; y1 = y; }
      }
      P[k] = { c, bottom: y1 + 1, top: y0, cx: (x0 + x1) / 2, w: x1 - x0 };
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
  // v1.128 (the user): a real bark (SOUND_FILES.bark, a placeholder until the file is found) plays ONCE on the menu,
  // as she arrives, and once each time a lesson line talks about her. Silent with ?mute or while the file is missing.
  const bark = () => { if (typeof SFX !== 'undefined') SFX.once('bark', 0.5); };
  const QUIET_TRICKS = ['wag', 'beg', 'hind'];   // the barks are kept for those moments, so a trick is never a bark
  let menu = null;   // the plan for this showing of the menu
  function newMenuPlan() {
    const trick = QUIET_TRICKS[Math.floor(Math.random() * QUIET_TRICKS.length)];
    return { trick, start: 6.3, walk: 2.8, barked: false };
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
    // 2. stands, and barks once (the one bark of the menu)
    if (v < 0.9) {
      const b = v > 0.2 && v < 0.6;
      if (b && !m.barked) { m.barked = true; bark(); }
      drawPose(ctx, b ? 'bark' : 'stand', { x, ground, size, flip, hop: hopAt(v, 0, 4, 0.18) + hopAt(v, 0.2, 6, 0.16) });
      return;
    }
    // 3. the trick
    const w = v - 0.9, TRICK = 2.2;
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
    // 4. sits quietly a few seconds, still (v1.128: was 42 s of sitting with a wag or bark every 11 s)
    const s = w - TRICK, SLEEP = 6;
    if (s < SLEEP) { drawPose(ctx, 'sit', { x, ground, size, flip, hop: hopAt(s, 0, 8) }); return; }
    // 5. curled up, and she stays curled; every ~14 s she opens her eyes for a couple of seconds
    const z = s - SLEEP, e = z % 14;
    const open = z > 4 && e > 9 && e < 11.5;
    // a slow breathing rise and fall
    const breathe = Math.sin(z * 1.6) * 0.006;
    drawPose(ctx, open ? 'curl_open' : 'curl', { x: x - size * 0.05, ground, size, flip, hop: hopAt(z, 0, 6, 0.25), tilt: breathe });
  }

  /* ---- in a lesson scene (SVG, viewBox 0 0 1000 625; v1.126) ----
     A lesson opts in with `cliquot: { x, ground, size, sj: 'left' | 'right', from: 'left' | 'right' | 'none' }` in lesson_data.js
     ('none', v1.138: already there, curled up, no entrance):
     where she sits (viewBox units: her centre, her feet, the 512² picture's size), which side S & J are on, and which
     edge she trots in from. Each time the lesson opens she trots in, does one trick, then sits facing S & J.
     Dialogue lines turn her with pose: { cliquot: 'stranger' } (she stands and looks at whoever they're asking) or
     { cliquot: 'sj' } (back to S & J); LESSON_SCENES.pose passes it here.
     v1.128: after her trick she sits ~5 s, then curls up and stays curled (eyes open now and then). When a line talks
     about her (the 'stranger' / 'sj' cues sit on the « chien » lines) or she's tapped, she perks up, wags, then curls
     up again. She is also a tappable word: an .obj « chien » that follows her (on top, so she wins the tap). */
  const urls = {};   // pose -> blob URL of the keyed picture (made once)
  async function poseUrl(k) {
    if (!urls[k]) urls[k] = new Promise(res => P[k].c.toBlob(b => res(URL.createObjectURL(b)), 'image/png'));
    return urls[k];
  }
  const SCENES = new WeakMap();   // svg -> its state
  function scene(svg, opt) {
    if (!svg || !opt) return;
    load();
    const NS = 'http://www.w3.org/2000/svg';
    const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'layer-cliquot'); g.style.pointerEvents = 'none';
    const shadow = document.createElementNS(NS, 'ellipse'); shadow.setAttribute('fill', 'rgba(28,24,12,.3)');
    const im = document.createElementNS(NS, 'image');
    g.append(shadow, im);
    // above the people and the painting, under the tap shapes (the first .obj), so taps still reach the words
    const firstObj = svg.querySelector('.obj');
    firstObj ? svg.insertBefore(g, firstObj) : svg.append(g);
    // v1.128: her tap shape, « le chien », last in the svg so it's the topmost word; hidden until she's in view
    const hitG = document.createElementNS(NS, 'g'); hitG.setAttribute('class', 'obj off'); hitG.dataset.id = 'chien';
    const hl = document.createElementNS(NS, 'ellipse'); hl.setAttribute('class', 'hl');
    const hit = document.createElementNS(NS, 'ellipse'); hit.setAttribute('fill', '#000'); hit.setAttribute('fill-opacity', '0');
    hitG.append(hl, hit); svg.append(hitG);
    const st = { svg, opt, g, im, shadow, hitG, hl, hit, t0: performance.now(), face: 'sj', turnAt: -9, pokeAt: -9, trick: QUIET_TRICKS[Math.floor(Math.random() * QUIET_TRICKS.length)], shown: null };
    hitG.addEventListener('click', () => { st.pokeAt = (performance.now() - st.t0) / 1000; });   // tapped: she perks up
    SCENES.set(svg, st);
    const tick = () => {
      if (!svg.isConnected) return;   // the lesson closed or another opened
      if (ready) frame(st, (performance.now() - st.t0) / 1000);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  // the dialogue replays every line's poses from the start each time (sync in lessons.js), so only the state that's
  // left when the next frame comes counts: she turns (with a hop) only when it really changed
  function face(svg, who) {
    const st = SCENES.get(svg); if (st && who) st.want = who;
  }
  function frame(st, t) {
    // a turn only ever comes from a line that talks about her (« C'est votre chien ? »…): she barks once, with the sound
    if (st.want && st.want !== st.face) { st.face = st.want; st.turnAt = t; bark(); }
    const barking = t - st.turnAt >= 0.1 && t - st.turnAt < 0.5;
    const { opt } = st, size = opt.size, sjLeft = opt.sj !== 'right';
    const toSJ = !sjLeft, toStranger = sjLeft;   // flip (face right) when the one she looks at is on the right
    let pose = 'sit', x = opt.x, hop = 0, tilt = 0, flip = toSJ;
    // v1.138: from: 'none' = she's already there when the scene opens (curled on the bed in Lesson 16): no trot, no trick
    const still = opt.from === 'none';
    const ENTER = still ? 0 : 0.6, WALK = still ? 0 : 2.2, TRICK = still ? 0 : 2.2, SIT = still ? 0 : 5, PERK = 1.8;
    if (t < ENTER) { st.im.style.display = st.shadow.style.display = 'none'; st.hitG.classList.add('off'); return; }
    st.im.style.display = st.shadow.style.display = '';
    st.hitG.classList.remove('off');
    const u = t - ENTER;
    if (u < WALK) {                                     // trotting in from the edge, easing to a stop
      const from = opt.from || 'right', x0 = from === 'right' ? 1000 + size * 0.5 : -size * 0.5;
      const k = U.easeOut(u / WALK);
      x = U.lerp(x0, opt.x, k);
      pose = Math.floor(u / 0.13) % 2 ? 'walk2' : 'walk1';
      hop = Math.abs(Math.sin(u * Math.PI / 0.13)) * 4 * (1 - k * 0.6);
      flip = from === 'left';                           // trotting rightwards = facing right
    } else if (u < WALK + TRICK) {                      // one trick, facing S & J
      const w = u - WALK;
      if (st.trick === 'bark') { pose = ((w > 0.3 && w < 0.7) || (w > 1.1 && w < 1.5)) ? 'bark' : 'stand'; hop = hopAt(w, 0.3, 5, 0.16) + hopAt(w, 1.1, 5, 0.16); }
      else if (st.trick === 'wag') { pose = 'wag'; hop = hopAt(w, 0, 8); tilt = Math.sin(w * 18) * 0.025; }
      else { pose = st.trick; hop = hopAt(w, 0, 12, 0.28) + Math.abs(Math.sin(w * 3)) * 2.5; tilt = Math.sin(w * 4) * 0.03; }
    } else if (st.face === 'stranger') {                // listening to the stranger: up on her feet, looking at them
      pose = barking ? 'bark' : 'stand'; flip = toStranger; hop = hopAt(t, st.turnAt, 7, 0.2) + hopAt(t, st.turnAt + 0.1, 5, 0.15);
    } else if (barking) {                               // back to S & J, with her bark
      pose = 'bark'; hop = hopAt(t, st.turnAt + 0.1, 6, 0.16);
    } else {                                            // with S & J, settled
      const base = ENTER + WALK + TRICK;
      const wake = Math.max(st.turnAt, st.pokeAt), sw = t - wake;   // the last time she was talked about or tapped
      if (sw >= 0 && sw < PERK) {                       // perks up: a wag, then settles again
        pose = 'wag'; hop = hopAt(sw, 0, 7, 0.2); tilt = Math.sin(sw * 18) * 0.02;
      } else {
        const curlAt = wake > base ? wake + PERK : base + SIT;
        if (t < curlAt) { hop = hopAt(t, base, 5, 0.2); }   // sitting quietly, still
        else {                                          // curled up; eyes open for a couple of seconds every ~14 s
          const z = t - curlAt, e = z % 14;
          pose = z > 4 && e > 9 && e < 11.5 ? 'curl_open' : 'curl';
          hop = hopAt(z, 0, 5, 0.25); tilt = Math.sin(z * 1.6) * 0.006;
          x -= size * 0.05;
        }
      }
    }
    const p = P[pose]; if (!p) return;
    const k = size * (SCALE[pose] || 1) / p.c.width;
    st.g.dataset.pose = pose + (flip ? ' >' : ' <');   // for testing: her pose and the way she faces
    if (st.shown !== pose) { st.shown = pose; poseUrl(pose).then(u => { if (st.shown === pose) st.im.setAttribute('href', u); }); }
    st.im.setAttribute('width', p.c.width * k); st.im.setAttribute('height', p.c.height * k);
    st.im.setAttribute('x', -p.cx * k); st.im.setAttribute('y', -p.bottom * k);
    st.im.setAttribute('transform', `translate(${x.toFixed(1)} ${(opt.ground - hop).toFixed(1)}) rotate(${(tilt * 57.3).toFixed(2)})${flip ? ' scale(-1 1)' : ''}`);
    const sw = Math.max(18, p.w * k * 0.42) * (1 - Math.min(0.4, hop / 40));
    st.shadow.setAttribute('cx', x.toFixed(1)); st.shadow.setAttribute('cy', opt.ground);
    st.shadow.setAttribute('rx', sw.toFixed(1)); st.shadow.setAttribute('ry', (sw * 0.18).toFixed(1));
    // her tap shape and glow follow her (a little bigger than her, so she's easy to tap on a phone)
    const bw = p.w * k / 2, bh = (p.bottom - p.top) * k / 2, cy = opt.ground - hop - bh;
    const rx = Math.max(28, bw * 1.05), ry = Math.max(28, bh * 1.05);
    for (const [e, f] of [[st.hit, 1], [st.hl, 1.3]]) {
      e.setAttribute('cx', x.toFixed(1)); e.setAttribute('cy', cy.toFixed(1));
      e.setAttribute('rx', (rx * f).toFixed(1)); e.setAttribute('ry', (ry * f).toFixed(1));
    }
  }

  return { load, drawPose, drawMenu, scene, face, get ready() { return ready; } };
})();
