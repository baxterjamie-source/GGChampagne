/* Core: maths helpers, asset loading, green/white keying, sound effects. */
'use strict';

const W = 1600, H = 900;               // logical film frame (16:9)
const PAL = {
  orange: '#F2A900', gold: '#C9A13B', goldHi: '#E8C872', green: '#1E3B2C',
  pink: '#F3C6C0', blush: '#E89A9A', black: '#121212', cream: '#FBF5E9',
};

const U = {
  lerp: (a, b, t) => a + (b - a) * t,
  clamp: (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  ease: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  easeOut: t => 1 - Math.pow(1 - t, 3),
  easeIn: t => t * t * t,
  // progress of t through [a,b], clamped 0..1
  seg: (t, a, b) => U.clamp((t - a) / (b - a)),
  hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); },
  noise1(x) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return U.lerp(U.hash(i), U.hash(i + 1), u); },
  mix(c1, c2, t) { return [0, 1, 2].map(i => Math.round(U.lerp(c1[i], c2[i], t))); },
  rgb(c, a = 1) { return `rgba(${c[0]},${c[1]},${c[2]},${a})`; },
  rand: (a, b) => a + Math.random() * (b - a),
};

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

/* Rows of the 1600x900 frame that are on screen right now (main.js trims the height on wide phones). */
const VIEW = { top: 0, bottom: 900 };

/* How the 1600x900 frame fills a cw x ch screen: scale sc, left edge x0 (screen px). Wider than 16:9: fill the width.
   Narrower: scale up past "fit" by at most 25%, centred. v1.150 (the user, 16 Dec, Pixel 6a held upright: "considerable
   unused space ... fill the screen more with the image, don't cut off Cliquot or l'église"): the menu picture (menu =
   true) on a phone held upright goes to 40%, centred a touch right of the middle (x 825) so it keeps Cliquot (x ~300)
   and the church (x ~1345) with room to spare (on screen: x ~254 to ~1396). Used by main.js (drawing, placeMenu) and
   help.js (the floating bottle), so they always agree. */
function frameFit(cw, ch, menu) {
  if (cw / ch >= W / H) return { sc: cw / W, x0: 0 };
  const up = menu && ch > cw, sc = Math.min(ch / H, (cw / W) * (up ? 1.4 : 1.25));
  const x0 = up ? Math.min(0, Math.max(cw - W * sc, cw / 2 - 825 * sc)) : (cw - W * sc) / 2;
  return { sc, x0 };
}

/* ---------- Assets ----------
   Images and sounds live in assets/ next to index.html (copied there from reveal_app/images and
   reveal_app/sounds by tools/sync_assets.ps1). The one-file build puts them all in
   window.INLINE_ASSETS as data URLs, keyed by the same path, e.g. 'images/SandJ/Cit-side.jpg'. */
function assetUrl(rel) {
  const inl = window.INLINE_ASSETS && window.INLINE_ASSETS[rel];
  return inl || encodeURI('assets/' + rel);
}
/* sync_assets.ps1 reads this list to know which images to copy: keep one 'key: path' per line. */
const ASSET_FILES = {
  bottle: 'vyno-veuve-clicquot-brut-yellow-label-champagne-bottle.jpg',
  side: 'SandJ/Cit-side.jpg',
  sideWorried: 'SandJ/cit_worried_side.jfif',
  frontWorried: 'SandJ/cit_worried_front.jfif',
  scVinesFwd: 'scenery/shot0/vineyard_hills.jfif',   // looking down the rows: used behind the front-on car
  back: 'SandJ/Cit-back.jpg',
  backRight: 'SandJ/citback_fish4.jfif',   // up the fork (shot 7): turned ~35° right into the bend, mud flying
  cheers: 'SandJ/S-J_cheers.jfif',
  // Batch 2: the roadside chat (same framing as Cit-side.jpg)
  sideChat: 'SandJ/Cit-S-window-chat.jpg',
  sideFwd: 'SandJ/Cit-S-window-chat_forward.jpg',
  sideWave: 'SandJ/Cit-side-wave.jpg',
  woman: 'SandJ/local_woman_back.jfif',
  womanWave: 'SandJ/local_woman_back_wave.jfif',
  // Batch 3: both looking ahead (same framing as Cit-side.jpg)
  sideLook: 'SandJ/cit_side_forward.jfif',
  sideWonder: 'SandJ/cit_side_forward_wonder.jpg',
  // the car from the front, different moods (green screen, same framing as cit_worried_front)
  frontShock: 'SandJ/cit_front_both_shocked.jpg',
  frontSmile: 'SandJ/Cit_front_both_amazed.jpg',
  frontAwe: 'SandJ/Cit_front_both_in_wonder.jpg',
  // inside the car from the back seat (green windows)
  inSunny: 'scenery/inside/interior_sunny_not_anxious.jfif',
  inAnxious: 'scenery/inside/interior_anxious.jfif',
  inShocked: 'scenery/inside/interior_shocked.jfif',
  inSteerR: 'scenery/inside/interior_steer_right.jfif',          // Batch 3: J turning the wheel right (no left one)
  inHands: 'scenery/inside/interior_sunny_holding_hands.jfif',   // Batch 3: the view and the title, holding hands
  // what they see through the windscreen
  fwdVines: 'scenery/forward/fwd_vineyard_lane.jfif',
  fwdFork: 'scenery/forward/fwd_fork.jfif',
  fwdForest: 'scenery/forward/fwd_forest_lane.jfif',
  fwdClearing: 'scenery/forward/fwd_clearing.jfif',
  pano: 'scenery/final/panorama_less_cloudy.jpg',
  clearing: 'scenery/final/clearing_side.jpg',
  // forest, side-on (magenta sky/gaps)
  forestFar: 'scenery/forest/forest_far.jpg',
  forestNear: 'scenery/forest/forest_near.jpg',
  // bistro set (magenta background)
  chair: 'props/bistro_chair.jpg',
  chairBack: 'props/bistro_chair_back.jfif',           // straight from behind (from the car, the toast)
  chairBackSide: 'props/bistro_chair_back_rotated.jfif', // from behind, three-quarter, facing right (side shots)
  // (props/bistro_chair_front.jfif, straight from the front, is kept for later; not loaded yet)
  table: 'props/bistro_table.jpg',
  tableOpen: 'props/bistro_table_open.jpg',            // v1.91: the menu scene (bottle open, cork beside it, no glasses)
  // painted scenery for the side-on vineyard drive (shot 0 and friends)
  scSky: 'scenery/shot0/sky.jfif',
  scFar: 'scenery/shot0/far_hills.jfif',
  scVines: 'scenery/shot0/vineyard_hills2.jfif',
  scRoadside: 'scenery/shot0/roadside.jfif',
  scRoad: 'scenery/shot0/road.jfif',
  scTree: 'scenery/shot0/tree_1.jfif',
  // the opening (v1.40): the painted region map the Earth fly-over cross-fades into (same file as « La carte »)
  regionMap: 'map/region_painted_v2.jpg',   // v1.121: the forest wedge filled (tools/map_fill_wedge.ps1); a new name so phones don't keep the old one
  // v1.41: the mid-flight cut-away to S & J at their window (ART_PROMPTS FF; mirrored so the plane flies left to right)
  // (v1.42: only the wide shot; the close-up faced the wrong way, the user said)
  cutWide: 'opening/plane_window_wide_v2.jpg',   // v2 (8 Dec): fellow passengers in the other windows (ART_PROMPTS FF3)
};
/* Videos (in reveal_app/video/). sync_assets.ps1 reads this list too: keep one 'key: file' per line. */
const VIDEO_FILES = {
  earth: 'opening_yyz_cdg.mp4',     // Earth Studio: Toronto -> Paris-CDG -> down onto Champagne (tools/globe_esp.js)
};
const VID = {};   // HTMLVideoElements, preloading from startup (the intro waits for them at its first shot)
function loadVideos() {
  for (const [k, f] of Object.entries(VIDEO_FILES)) {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.crossOrigin = 'anonymous';
    v.src = assetUrl('video/' + f);
    v.load();
    VID[k] = v;
  }
}
/* Recorded sounds (in sounds/). sync_assets.ps1 reads this list too: keep one 'key: file' per line. */
const SOUND_FILES = {
  idle: 'car-tractor-idling.mp3',
  jet: 'commercial_jet.mp3',        // v1.42: the Earth fly-over (louder during the cut-away beside the plane)
  accordion: 'accordion.mp3',       // v1.146: the film's last stretch, shot 16 + 1 s until just before Cliquot trots in (intro.js ACCORDION)
  bark: 'bark.mp3',                 // v1.128: Cliquot's little bark (cliquot.js). v1.140: the user's recording (0.35 s) is in reveal_app\sounds\.
};
const RAW = {};   // HTMLImageElements
const A = {};     // processed canvases

function loadImage(src) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('Could not load ' + src));
    img.src = assetUrl('images/' + src);
  });
}

async function loadAssets(onProgress) {
  const keys = Object.keys(ASSET_FILES);
  let done = 0;
  loadVideos();                  // not awaited: the video streams in while the bottle is being opened
  await Promise.all(keys.map(async k => {
    RAW[k] = await loadImage(ASSET_FILES[k]);
    onProgress && onProgress(++done / keys.length);
  }));
  processAssets();
}

/* Remove a green-screen background. Returns a canvas with alpha. */
function keyGreen(img, crop, spill = 0) {
  const sx = crop ? crop[0] : 0, sy = crop ? crop[1] : 0;
  const w = crop ? crop[2] : img.width, h = crop ? crop[3] : img.height;
  const c = makeCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, sx, sy, w, h, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], g = p[i + 1], b = p[i + 2];
    const m = Math.max(r, b), diff = g - m;
    if (g > 80 && diff > 30) {
      const k = U.clamp((diff - 30) / 70);       // 0 = keep, 1 = fully keyed
      p[i + 3] = Math.round(p[i + 3] * (1 - k));
    }
    if (diff > 12) p[i + 1] = Math.min(g, m + 12); // despill the green fringe
  }
  // choke the edge: pixels touching the keyed area (2 px deep) lose most of their alpha and
  // all of their green tint, so no green halo shows round hair and faces when zoomed in
  const a0 = new Uint8Array(w * h);
  for (let j = 0; j < w * h; j++) a0[j] = p[j * 4 + 3];
  for (let pass = 0; pass < 2; pass++) {
    const src = pass === 0 ? a0 : Uint8Array.from({ length: w * h }, (_, j) => p[j * 4 + 3]);
    for (let y = 1; y < h - 1; y++) for (let xx = 1; xx < w - 1; xx++) {
      const j = y * w + xx;
      if (src[j] < 10) continue;
      const minN = Math.min(src[j - 1], src[j + 1], src[j - w], src[j + w]);
      if (minN > 200) continue;                         // not on an edge
      const o = j * 4, r = p[o], g = p[o + 1], b = p[o + 2];
      p[o + 1] = Math.min(g, Math.max(r, b) * 0.92);   // remove green tint
      p[o + 3] = Math.round(p[o + 3] * (pass === 0 ? 0.55 : 0.8));
    }
  }
  // spill: a wider band (spill px) round the cut-out where yellow-green light from the screen has soaked into
  // hair and skin. Pull green down there, and thin out pixels that are still clearly green.
  if (spill) {
    const dist = new Uint8Array(w * h).fill(255), q = [];
    for (let j = 0; j < w * h; j++) if (p[j * 4 + 3] < 128) { dist[j] = 0; q.push(j); }
    for (let qi = 0; qi < q.length; qi++) {
      const j = q[qi], dj = dist[j] + 1;
      if (dj > spill) continue;
      const xx = j % w;
      for (const n of [xx > 0 ? j - 1 : -1, xx < w - 1 ? j + 1 : -1, j - w, j + w]) {
        if (n < 0 || n >= w * h || dist[n] <= dj) continue;
        dist[n] = dj; q.push(n);
      }
    }
    for (let j = 0; j < w * h; j++) {
      if (dist[j] === 0 || dist[j] > spill) continue;
      const o = j * 4, r = p[o], g = p[o + 1], b = p[o + 2];
      if (g > b + 15 && g > r * 0.82) {
        p[o + 1] = Math.round(Math.min(g, Math.max(r * 0.8, b)));
        if (g > r + 10) p[o + 3] = Math.round(p[o + 3] * U.clamp(1 - (g - r) / 60));
      }
    }
  }
  x.putImageData(d, 0, 0);
  return c;
}

/* Remove a flat magenta (#FF00FF) background, used for the painted scenery layers. */
function keyMagenta(img, tight = false) {
  const w = img.width, h = img.height;
  const c = makeCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, w, h), p = d.data;
  // tight (the forest layers, Batch 3): key in sooner and despill harder, so no purple rim shows round the leaves in daylight
  const k0 = tight ? 22 : 40, kw = tight ? 60 : 90, s0 = tight ? 4 : 15;
  for (let i = 0; i < p.length; i += 4) {
    const r = p[i], g = p[i + 1], b = p[i + 2];
    const ex = Math.min(r, b) - g;                 // how magenta it is
    if (ex > k0) {
      const k = U.clamp((ex - k0) / kw);
      p[i + 3] = Math.round(p[i + 3] * (1 - k));
    }
    if (ex > s0) { const s = (ex - s0) * (tight ? 1 : 0.8); p[i] = Math.max(g, r - s); p[i + 2] = Math.max(g, b - s); } // despill
  }
  x.putImageData(d, 0, 0);
  return c;
}

/* Crop a keyed canvas to the box around its visible pixels. */
function alphaBox(src, min = 24) {
  const w = src.width, h = src.height, p = src.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (p[(y * w + x) * 4 + 3] < min) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return x1 < x0 ? null : { x0, y0, x1, y1 };
}
function cropBox(src, b) {
  const c = makeCanvas(b.x1 - b.x0 + 1, b.y1 - b.y0 + 1);
  c.getContext('2d').drawImage(src, -b.x0, -b.y0);
  return c;
}
function trimAlpha(src, min = 24) {
  const b = alphaBox(src, min);
  return b ? cropBox(src, b) : src;
}

/* Make a strip tile seamlessly: cross-fade its right end over its left end. */
function makeTileable(src, ov = 160) {
  const w = src.width, h = src.height, out = makeCanvas(w - ov, h), x = out.getContext('2d');
  x.drawImage(src, 0, 0);
  const strip = makeCanvas(ov, h), sx = strip.getContext('2d');
  sx.drawImage(src, w - ov, 0, ov, h, 0, 0, ov, h);
  sx.globalCompositeOperation = 'destination-in';
  const g = sx.createLinearGradient(0, 0, ov, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
  sx.fillStyle = g; sx.fillRect(0, 0, ov, h);
  // fade the original left edge out under the strip, then lay the strip on top
  x.globalCompositeOperation = 'destination-out';
  const g2 = x.createLinearGradient(0, 0, ov, 0); g2.addColorStop(0, '#000'); g2.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g2; x.fillRect(0, 0, ov, h);
  x.globalCompositeOperation = 'source-over';
  x.drawImage(strip, 0, 0);
  return out;
}

/* Flood-fill near-white background from seed points and make it transparent. */
function keyWhite(img, seeds, tol = 26, scale = 1) {
  const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
  const c = makeCanvas(w, h), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), p = d.data;
  const seen = new Uint8Array(w * h);
  const isWhite = i => { const o = i * 4; return p[o] > 255 - tol && p[o + 1] > 255 - tol && p[o + 2] > 255 - tol; };
  const stack = [];
  seeds.forEach(([sx, sy]) => stack.push(Math.round(sy * scale) * w + Math.round(sx * scale)));
  while (stack.length) {
    const i = stack.pop();
    if (i < 0 || i >= w * h || seen[i] || !isWhite(i)) continue;
    seen[i] = 1;
    p[i * 4 + 3] = 0;
    const px = i % w;
    if (px > 0) stack.push(i - 1);
    if (px < w - 1) stack.push(i + 1);
    stack.push(i - w, i + w);
  }
  // soften the fringe: light pixels touching the keyed area become semi-transparent
  for (let y = 1; y < h - 1; y++) for (let xx = 1; xx < w - 1; xx++) {
    const i = y * w + xx;
    if (seen[i]) continue;
    if (seen[i - 1] || seen[i + 1] || seen[i - w] || seen[i + w]) {
      const o = i * 4, lum = (p[o] + p[o + 1] + p[o + 2]) / 3;
      if (lum > 170) p[o + 3] = Math.round(255 * U.clamp((255 - lum) / 85));
    }
  }
  x.putImageData(d, 0, 0);
  return c;
}

/* Car (side view) wheel positions in Cit-side.jpg pixels. Tuned by eye. */
const CAR_WHEELS = [
  { cx: 214, cy: 641, r: 87 },   // rear (top half hidden behind the rear wheel spat)
  { cx: 924, cy: 640, r: 90 },   // front
];

function processAssets() {
  A.bottle = keyWhite(RAW.bottle, [[2, 2], [597, 2], [2, 797], [597, 797], [300, 2]], 22);
  // remove the photo's soft grey floor shadow around the base (the glass there is near-black)
  {
    const bx = A.bottle.getContext('2d', { willReadFrequently: true });
    const d = bx.getImageData(0, 700, 600, 100), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const lum = (p[i] + p[i + 1] + p[i + 2]) / 3;
      if (lum > 70) p[i + 3] = Math.round(p[i + 3] * U.clamp((110 - lum) / 40));
    }
    bx.putImageData(d, 0, 700);
  }

  // Side car: key, cut wheels out so they can spin and bounce on their own.
  // Wheels: the lower half of each wheel is fully visible, so build a whole wheel by mirroring
  // it upwards (the top is hidden by the fender/spat). That wheel spins behind the body.
  // In the body, tyre/hub pixels inside the circle are removed; blue paint (fender, spat) stays on top.
  const parts = carParts(keyGreen(RAW.side));
  A.carBody = parts.body; A.carWheels = parts.wheels;
  A.carBodyWorried = carParts(keyGreen(RAW.sideWorried)).body;   // same car, worried faces
  A.carChat = carParts(keyGreen(RAW.sideChat)).body;              // S leaning out of her window
  A.carFwd = carParts(keyGreen(RAW.sideFwd)).body;                // ...still leaning, looking ahead
  A.carWave = carParts(keyGreen(RAW.sideWave)).body;              // S waving
  A.carLook = carParts(keyGreen(RAW.sideLook)).body;              // both looking ahead (Batch 3)
  A.carWonder = carParts(keyGreen(RAW.sideWonder)).body;          // both looking ahead in wonder (Batch 3)
  A.woman = keyGreen(RAW.woman); A.womanWave = keyGreen(RAW.womanWave);
  A.carFront = keyGreen(RAW.frontWorried, null, 6);
  A.scVinesFwd = keyMagenta(RAW.scVinesFwd);
  finishAssets();
}

function carParts(side) {
  const sx = side.getContext('2d', { willReadFrequently: true });
  const isPaint = (r, g, b) => b - r > 28 && b > 90;   // the 2CV's blue
  const wheels = CAR_WHEELS.map(wh => {
    const s = Math.ceil(wh.r * 2 + 4), c = makeCanvas(s, s), x = c.getContext('2d', { willReadFrequently: true });
    const ox = Math.round(wh.cx - s / 2), oy = Math.round(wh.cy - s / 2);
    const src = sx.getImageData(ox, oy, s, s), out = x.createImageData(s, s);
    const h = s / 2;
    for (let py = 0; py < s; py++) for (let px = 0; px < s; px++) {
      const i = (py * s + px) * 4, dx = px - h, dy = py - h, d = Math.hypot(dx, dy);
      if (d > wh.r) continue;
      const my = Math.min(s - 1, Math.round(h + Math.abs(dy)));   // mirror the top half from the bottom half
      const j = (my * s + px) * 4;
      out.data[i] = src.data[j]; out.data[i + 1] = src.data[j + 1]; out.data[i + 2] = src.data[j + 2];
      out.data[i + 3] = d > wh.r - 1.5 ? 140 : 255;
    }
    for (let py = 0; py < s; py++) for (let px = 0; px < s; px++) {   // remove tyre/hub from the body
      const i = (py * s + px) * 4;
      if (Math.hypot(px - h, py - h) > wh.r + 1) continue;
      if (!isPaint(src.data[i], src.data[i + 1], src.data[i + 2])) src.data[i + 3] = 0;
    }
    x.putImageData(out, 0, 0);
    sx.putImageData(src, ox, oy);
    return c;
  });
  return { body: side, wheels };
}

function finishAssets() {
  A.carBack = keyGreen(RAW.back);
  A.carBackRight = keyGreen(RAW.backRight);
  A.cheers = keyGreen(RAW.cheers);   // 864x1152, glasses touch at ~(430,400)
  // the front-on close-ups get the wider despill (a yellow-green glow showed round S's hair, Batch 3)
  for (const k of ['frontShock', 'frontSmile', 'frontAwe']) A[k] = keyGreen(RAW[k], null, 6);
  for (const k of ['inSunny', 'inAnxious', 'inShocked', 'inSteerR', 'inHands']) A[k] = keyGreen(RAW[k]);
  for (const k of ['fwdVines', 'fwdFork', 'fwdForest', 'fwdClearing', 'pano', 'clearing', 'regionMap', 'cutWide']) A[k] = RAW[k];
  A.forestFar = makeTileable(keyMagenta(RAW.forestFar, true));
  A.forestNear = makeTileable(keyMagenta(RAW.forestNear, true));
  A.chair = trimAlpha(keyMagenta(RAW.chair));
  A.chairBack = trimAlpha(keyMagenta(RAW.chairBack));
  A.chairBackSide = trimAlpha(keyMagenta(RAW.chairBackSide));
  { // v1.91: the menu scene's table has the OPENED bottle, its cork beside it and no glasses (S & J hold them).
    // Same painting edited by Gemini (pixel-aligned), so it's cut with the closed table's box, taller only by the
    // vapour above the neck; tableOpenK keeps the table itself the same size when drawn.
    const tk = keyMagenta(RAW.table), tb = alphaBox(tk);
    A.table = tb ? cropBox(tk, tb) : tk;
    if (RAW.tableOpen && tb) {
      const ok = keyMagenta(RAW.tableOpen), ob = alphaBox(ok) || tb;
      const box = { x0: tb.x0, x1: tb.x1, y1: tb.y1, y0: Math.min(tb.y0, ob.y0) };
      A.tableOpen = cropBox(ok, box);
      A.tableOpenK = (box.y1 - box.y0 + 1) / (tb.y1 - tb.y0 + 1);
    }
  }

  // painted scenery layers
  A.scSky = RAW.scSky;
  A.scFar = makeTileable(keyMagenta(RAW.scFar));
  A.scVines = makeTileable(keyMagenta(RAW.scVines));
  A.scRoadside = makeTileable(keyMagenta(RAW.scRoadside));
  A.scRoad = makeTileable(RAW.scRoad, 200);
  A.scTree = keyMagenta(RAW.scTree);
  // a second, different-looking tree: mirrored and slightly deeper green
  const t2 = makeCanvas(A.scTree.width, A.scTree.height), tx = t2.getContext('2d');
  tx.translate(t2.width, 0); tx.scale(-1, 1); tx.filter = 'hue-rotate(-12deg) saturate(1.15) brightness(0.92)';
  tx.drawImage(A.scTree, 0, 0);
  A.scTree2 = t2;
}

/* ---------- Sound effects (generated, no audio files) ---------- */
const SFX = {
  ctx: null, master: null, noiseBuf: null, rain: null, engine: null, birdsTimer: null, muted: false,

  init() {
    if (this.muted) return;              // ?mute in the URL: silent (for building/testing)
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 2;
    this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
  },
  get t() { return this.ctx ? this.ctx.currentTime : 0; },

  noise(loop = false) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noiseBuf; s.loop = loop;
    return s;
  },
  filter(type, freq, q = 1) {
    const f = this.ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    return f;
  },
  env(peak, attack, decay, start = this.t) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(peak, start + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, start + attack + decay);
    return g;
  },
  chain(...nodes) { for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]); nodes[nodes.length - 1].connect(this.master); },

  pop() {
    if (!this.ctx) return;
    const n = this.noise(), f = this.filter('bandpass', 1400, 0.8), g = this.env(0.9, 0.003, 0.09);
    this.chain(n, f, g); n.start(); n.stop(this.t + 0.2);
    const o = this.ctx.createOscillator(), og = this.env(0.7, 0.002, 0.16);
    o.frequency.setValueAtTime(320, this.t); o.frequency.exponentialRampToValueAtTime(70, this.t + 0.15);
    this.chain(o, og); o.start(); o.stop(this.t + 0.25);
  },
  fizz(dur = 3, level = 0.18) {
    if (!this.ctx) return;
    const n = this.noise(true), f = this.filter('highpass', 3500), g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, this.t);
    g.gain.exponentialRampToValueAtTime(level, this.t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, this.t + dur);
    this.chain(n, f, g); n.start(); n.stop(this.t + dur + 0.1);
  },
  hiss(n = 1) { // a faint escaping-pressure hiss, a little louder with each tap
    if (!this.ctx) return;
    const s = this.noise(), f = this.filter('highpass', 5000 - n * 600), g = this.env(0.015 + n * 0.02, 0.05, 0.4 + n * 0.3);
    this.chain(s, f, g); s.start(); s.stop(this.t + 1.5);
  },
  tick(level = 0.25) { // small glassy clink for each bottle tap
    if (!this.ctx) return;
    const o = this.ctx.createOscillator(), g = this.env(level, 0.002, 0.25);
    o.type = 'sine'; o.frequency.value = 1800 + Math.random() * 300;
    this.chain(o, g); o.start(); o.stop(this.t + 0.3);
  },
  thunder(power = 1) {
    if (!this.ctx) return;
    const t = this.t;
    const crack = this.noise(), cf = this.filter('highpass', 900), cg = this.env(0.35 * power, 0.005, 0.25, t);
    this.chain(crack, cf, cg); crack.start(t); crack.stop(t + 0.4);
    const n = this.noise(true), f = this.filter('lowpass', 260), g = this.ctx.createGain();
    f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(70, t + 3.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1.0 * power, t + 0.15);
    g.gain.setValueAtTime(0.8 * power, t + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 3.8);
    this.chain(n, f, g); n.start(t); n.stop(t + 4);
  },
  setRain(level) {
    if (!this.ctx) return;
    if (!this.rain) {
      const n = this.noise(true), f1 = this.filter('bandpass', 1800, 0.4), f2 = this.filter('lowpass', 6000), g = this.ctx.createGain();
      g.gain.value = 0.0001;
      this.chain(n, f1, f2, g); n.start();
      this.rain = g;
    }
    this.rain.gain.setTargetAtTime(Math.max(0.0001, level * 0.35), this.t, 0.4);
  },
  setEngine(level, pitch = 1) {
    if (!this.ctx) return;
    if (!this.engine) {
      const o = this.ctx.createOscillator(), o2 = this.ctx.createOscillator();
      o.type = 'sawtooth'; o2.type = 'square';
      const f = this.filter('lowpass', 380, 2), g = this.ctx.createGain(), am = this.ctx.createGain();
      const lfo = this.ctx.createOscillator(), lfoG = this.ctx.createGain();
      lfo.frequency.value = 22; lfoG.gain.value = 0.5; am.gain.value = 0.5;
      lfo.connect(lfoG); lfoG.connect(am.gain);
      o.connect(f); o2.connect(f); f.connect(am); am.connect(g); g.connect(this.master);
      g.gain.value = 0.0001;
      o.start(); o2.start(); lfo.start();
      this.engine = { o, o2, lfo, g };
    }
    const e = this.engine;
    e.o.frequency.setTargetAtTime(48 * pitch, this.t, 0.3);
    e.o2.frequency.setTargetAtTime(24.3 * pitch, this.t, 0.3);
    e.lfo.frequency.setTargetAtTime(22 * pitch, this.t, 0.3);
    e.g.gain.setTargetAtTime(Math.max(0.0001, level * 0.12), this.t, 0.25);
  },
  skid(dur = 1) {
    if (!this.ctx) return;
    const n = this.noise(true), f = this.filter('bandpass', 700, 3), g = this.ctx.createGain();
    f.frequency.setValueAtTime(900, this.t); f.frequency.linearRampToValueAtTime(400, this.t + dur);
    g.gain.setValueAtTime(0.0001, this.t);
    g.gain.exponentialRampToValueAtTime(0.4, this.t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, this.t + dur);
    this.chain(n, f, g); n.start(); n.stop(this.t + dur + 0.1);
  },
  squelch() {
    if (!this.ctx) return;
    const n = this.noise(), f = this.filter('lowpass', 500, 4), g = this.env(0.5, 0.01, 0.25);
    f.frequency.setValueAtTime(900, this.t); f.frequency.exponentialRampToValueAtTime(150, this.t + 0.25);
    this.chain(n, f, g); n.start(); n.stop(this.t + 0.35);
  },
  thunk() {
    if (!this.ctx) return;
    const o = this.ctx.createOscillator(), g = this.env(0.4, 0.003, 0.12);
    o.frequency.setValueAtTime(220, this.t); o.frequency.exponentialRampToValueAtTime(90, this.t + 0.1);
    this.chain(o, g); o.start(); o.stop(this.t + 0.2);
  },
  chirp(when = 0) {
    // v1.34 (the user): no birdsong while reading or using the new screens, however they were opened
    // (from the menu, or straight from an email link)
    if (document.querySelector('#history.active, #ratings.active, #tripmap.active, #follow.active')) return;
    if (this.hush) return;               // v1.148: none while the film's accordion plays (intro.js ACCORDION)
    const t = this.t + when;
    const base = 2600 + Math.random() * 2200, n = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) {
      // v1.148 (the user, 15 Dec: "the birds are too loud"): 0.06 → 0.035
      const o = this.ctx.createOscillator(), g = this.env(0.035, 0.01, 0.08, t + i * 0.11);
      o.frequency.setValueAtTime(base, t + i * 0.11);
      o.frequency.exponentialRampToValueAtTime(base * (Math.random() > .5 ? 1.5 : 0.7), t + i * 0.11 + 0.08);
      this.chain(o, g); o.start(t + i * 0.11); o.stop(t + i * 0.11 + 0.12);
    }
  },
  // v1.28 (the user): the menu's ♪ button turns the ambient birdsong off and on; remembered on the phone
  ambientOff: (() => { try { return localStorage.getItem('gg.ambient') === 'off'; } catch { return false; } })(),
  hush: false,   // v1.148: true while the film's accordion plays: no chirps at all (set by intro.js)
  birdsGap: 0,   // the gap of the birdsong that was last asked for (0 = none), to restart it when sound comes back on
  setAmbient(on) {
    this.ambientOff = !on;
    try { localStorage.setItem('gg.ambient', on ? 'on' : 'off'); } catch { }
    if (!on) clearTimeout(this.birdsTimer); else if (this.birdsGap) this.birds(true, this.birdsGap);
  },
  // Occasional birdsong: a short phrase (1–3 chirps), then a quiet spell of 3–10 s (× gap).
  birds(on, gap = 1) {
    this.birdsGap = on ? gap : 0;
    if (!this.ctx) return;
    clearTimeout(this.birdsTimer);
    if (!on || this.ambientOff) return;
    /* v1.141 (the user, 15 Dec: "the bird sound(s) on the menu should only fire 3 times randomly over a span of say
       2 minutes, then never fires again"): the menu's birdsong (gap ≥ 2) is three phrases at random moments in the
       first two minutes after the menu first comes up, once per visit to the app. A slot that falls while she's on
       another page is simply skipped; after the third, or after two minutes, the menu stays quiet. The film's
       birdsong (gap 1) is unchanged. */
    if (gap >= 2) {
      const now = Date.now();
      if (!this.menuBirdTimes) this.menuBirdTimes = [0, 1, 2].map(() => now + 2000 + Math.random() * 118000).sort((a, b) => a - b);
      const next = () => {
        this.menuBirdTimes = this.menuBirdTimes.filter(t => t > Date.now());
        if (!this.menuBirdTimes.length) return;
        this.birdsTimer = setTimeout(() => {
          this.menuBirdTimes.shift();
          const n = 1 + Math.floor(Math.random() * 3);
          for (let i = 0; i < n; i++) this.chirp(i * (0.5 + Math.random() * 0.6));
          next();
        }, Math.max(0, this.menuBirdTimes[0] - Date.now()));
      };
      next();
      return;
    }
    const phrase = () => {
      const n = 1 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) this.chirp(i * (0.5 + Math.random() * 0.6));
      this.birdsTimer = setTimeout(phrase, (3000 + Math.random() * 7000) * gap);
    };
    this.birdsTimer = setTimeout(phrase, 300 + Math.random() * 900);
  },
  clink() {
    if (!this.ctx) return;
    [2637, 3951, 5274].forEach((f, i) => {
      const o = this.ctx.createOscillator(), g = this.env(0.18 / (i + 1), 0.002, 1.4);
      o.frequency.value = f; this.chain(o, g); o.start(); o.stop(this.t + 1.5);
    });
  },
  sparkle() {
    if (!this.ctx) return;
    for (let i = 0; i < 8; i++) {
      const o = this.ctx.createOscillator(), g = this.env(0.05, 0.005, 0.5, this.t + i * 0.07);
      o.frequency.value = 1500 + Math.random() * 3000;
      this.chain(o, g); o.start(this.t + i * 0.07); o.stop(this.t + i * 0.07 + 0.6);
    }
  },
  // One short burst of birdsong (1–3 chirps).
  birdPhrase() {
    if (!this.ctx) return;
    const n = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) this.chirp(i * (0.5 + Math.random() * 0.6));
  },
  /* Recorded loops (SOUND_FILES): loop('idle', 0.3, 1) fades in; stopLoop('idle', 2) fades out. */
  samples: {}, loops: {},
  async sample(key) {
    if (!this.samples[key]) this.samples[key] = fetch(assetUrl('sounds/' + SOUND_FILES[key]))
      .then(r => r.arrayBuffer()).then(b => this.ctx.decodeAudioData(b));
    return this.samples[key];
  },
  async loop(key, vol = 0.3, fade = 1) {
    if (!this.ctx || this.loops[key]) return;
    const g = this.ctx.createGain(); g.gain.value = 0.0001; g.connect(this.master);
    this.loops[key] = { g, src: null };
    const buf = await this.sample(key);
    const l = this.loops[key];
    if (!l || l.g !== g) return;                     // stopped while loading
    const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    src.connect(g); src.start(); l.src = src;
    g.gain.setTargetAtTime(vol, this.t, fade / 3);
  },
  // v1.128: a recorded one-shot (SOUND_FILES), e.g. once('bark'). Quietly does nothing if the file isn't there yet.
  async once(key, vol = 0.6) {
    if (!this.ctx) return;
    let buf;
    try { buf = await this.sample(key); } catch { delete this.samples[key]; return; }
    const g = this.ctx.createGain(); g.gain.value = vol; g.connect(this.master);
    const src = this.ctx.createBufferSource(); src.buffer = buf; src.connect(g); src.start();
    src.onended = () => g.disconnect();
  },
  loopVol(key, vol, fade = 1) {                      // v1.42: change a running loop's volume
    const l = this.loops[key];
    if (l) l.g.gain.setTargetAtTime(Math.max(vol, 0.0001), this.t, fade / 3);
  },
  stopLoop(key, fade = 1) {
    const l = this.loops[key];
    if (!l) return;
    delete this.loops[key];
    l.g.gain.setTargetAtTime(0.0001, this.t, fade / 3);
    setTimeout(() => { try { l.src && l.src.stop(); } catch { } l.g.disconnect(); }, fade * 1000 + 200);
  },
  stopAll() {
    if (!this.ctx) return;
    this.setRain(0); this.setEngine(0); this.birds(false); this.hush = false;
    Object.keys(this.loops).forEach(k => this.stopLoop(k, 0.3));
  },
};

/* v1.88: the browser's back button (the user: "when I have a photo open and press the back button… it should return to
   previous screen not the opening splash"; then: every screen, a lesson or chapter closes in one press, at the menu
   Back leaves the app). One generic rule, so no screen needs wiring: while anything is open over the menu, the app keeps
   one history entry of its own; Back takes it off and presses the close button of whatever is on top, exactly as a tap
   would (a popup's ✕ or « Annuler » first, then the page's ⌂), and puts the entry back if something is still open.
   With nothing open the entry is removed again, so at the menu Back leaves the app (and main.js's 12-hour rule brings
   her straight back to the menu, not the bottle). */
const Back = (() => {
  // popups, the topmost first; then any page's ⌂ (the one actually on top of the others wins)
  const POPS = ['.pv-confirm .pv-no', '.photo-view .pv-x', '.rate-modal .rf-cancel', '.map-fly .map-fly-x', '#guide.shown .guide-x'];
  const PAGES = '.screen.active .lesson-head .home';
  const seen = b => { if (!b || !b.isConnected) return false; const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden'; };
  function top() {
    for (const s of POPS) { const b = [...document.querySelectorAll(s)].reverse().find(seen); if (b) return b; }
    const hs = [...document.querySelectorAll(PAGES)].filter(b => seen(b) && !b.closest('#menu'));
    if (!hs.length) return null;
    const onTop = hs.find(b => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && b.contains(e); });
    return onTop || hs[hs.length - 1];
  }
  let skip = 0, t = 0;
  const mine = () => !!(history.state && history.state.gg);
  function check() {
    const open = !!top();
    if (open && !mine()) history.pushState({ gg: 1 }, '');
    else if (!open && mine()) { skip++; history.back(); }
  }
  const later = (ms = 450) => { if (!t) t = setTimeout(() => { t = 0; check(); }, ms); };   // after the screens' fades (a throttle: the DOM may change all the time)
  addEventListener('popstate', () => {
    if (skip) { skip--; return; }
    const b = top();
    if (b) b.click();
    clearTimeout(t); t = 0; later();
  });
  // anything opening or closing (classes, popups added or removed) re-checks
  new MutationObserver(() => later()).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] });
  return { check, top };
})();