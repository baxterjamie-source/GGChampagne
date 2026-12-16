/* App flow: loading → bottle (tap 4×) → cork pop + bubbles → opening sequence (first visit) → menu. */
'use strict';

const CONFIG = {
  firstReveal: new Date('2027-01-01T08:00:00'),   // placeholder: reveal day not decided yet
};

const $ = s => document.querySelector(s);
const stage = $('#stage'), sctx = stage.getContext('2d');
const params = new URLSearchParams(location.search);

const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode: fine */ } },
  del(k) { try { localStorage.removeItem(k); } catch { } },
};
if (params.has('reset')) { store.del('introSeen'); store.del('helpSeen'); }
if (params.get('aide') === 'bottle') store.del('helpSeen');   // dev (v1.81): bring back the floating bottle
if (params.has('mute')) SFX.muted = true;

function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id)); }

/* ---------- Stage canvas + render loop ---------- */
let dpr = 1, mode = null;   // mode: { frame(dt) }
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  // size the pixels to the canvas as laid out (100vw x 100dvh), falling back to the window
  const w = stage.clientWidth || innerWidth, h = stage.clientHeight || innerHeight;
  stage.width = Math.round(w * dpr); stage.height = Math.round(h * dpr);
  $('#rotate-hint').hidden = !(Intro.running && !Intro.menuShown && h > w);
  placeMenu();
}
/* v1.124 (the user: "on my phone, in portrait mode, the menu buttons block the main image (and Cliquot) while there is
   unused space above the picture, so lets move the top two buttons above the picture"): where the film frame sits on
   screen, with the same fill as mode.frame below. When there's room for a row of cards between the round buttons at
   the top and the picture, #menu gets .stacked and the first two cards sit there, just above the picture (style.css). */
function placeMenu() {
  const m = $('#menu'); if (!m) return;
  const cw = stage.clientWidth || innerWidth, ch = stage.clientHeight || innerHeight;
  const { sc } = frameFit(cw, ch, true), spare = ch - H * sc;
  const top = spare > 0 ? spare / 2 : 0;
  m.style.setProperty('--pic-top', top + 'px');
  m.style.setProperty('--pic-h', Math.min(ch, H * sc) + 'px');
  m.classList.toggle('stacked', ch > cw && top >= 175);   // round buttons ~60 px + a row of cards ~110 px
  // v1.125 (the user: "the french lessons button is not the same size as Cette Semaine"): the two cards above the
  // picture take the height of the taller one
  const pair = [m.querySelector('.card-reveal'), m.querySelector('.card-trip')];   // v1.150: « Le voyage » is up top now
  pair.forEach(c => c && (c.style.height = ''));
  const row = m.querySelector('.menu-cards');
  m.style.removeProperty('--top-y'); if (row) row.style.marginBottom = '';
  if (m.classList.contains('stacked') && pair[0] && pair[1]) {
    const hgt = Math.max(pair[0].offsetHeight, pair[1].offsetHeight);
    if (hgt) pair.forEach(c => c.style.height = hgt + 'px');
    // v1.151 (the user: "center the buttons in their regions"): the top pair halfway between the round buttons and the
    // picture (--top-y = the cards' bottom edge, style.css); the bottom row halfway between the dates and the version
    const mr = m.getBoundingClientRect();
    if (hgt && mr.height) {
      const btns = [...m.querySelectorAll(':scope > .round')].map(b => b.getBoundingClientRect()).filter(r => r.height);
      const above = btns.length ? Math.max(...btns.map(r => r.bottom)) - mr.top : 0;
      m.style.setProperty('--top-y', Math.min(top - 6, (above + top) / 2 + hgt / 2) + 'px');
      const sub = m.querySelector('.menu-head .sub')?.getBoundingClientRect(), ver = document.querySelector('.ver')?.getBoundingClientRect();
      const low = [...row.children].filter(c => !pair.includes(c)).map(c => c.getBoundingClientRect());
      if (sub && sub.height && low.length) {
        const rTop = Math.min(...low.map(r => r.top)), rBot = Math.max(...low.map(r => r.bottom));
        const floor = ver && ver.height ? ver.top : mr.bottom;
        const shift = (sub.bottom + floor) / 2 - (rTop + rBot) / 2;   // > 0 moves the row down
        row.style.marginBottom = Math.max(-40, -shift) + 'px';
      }
    }
  }
}
addEventListener('resize', resize);
addEventListener('orientationchange', () => setTimeout(resize, 250));
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  // iPhones sometimes report the old size right after rotating: re-check against the real CSS size
  if (stage.clientWidth && (Math.abs(stage.width - Math.round(stage.clientWidth * dpr)) > 2 ||
      Math.abs(stage.height - Math.round(stage.clientHeight * dpr)) > 2)) resize();
  if (mode) mode.frame(dt);
  requestAnimationFrame(loop);
}

/* ---------- Bottle screen ---------- */
const bottleCanvas = $('#bottle-canvas');
let taps = 0, popping = false, corkLift = 0, corkLiftTarget = 0, idleTimer = null, bottleBase = null;
const CORK = { x: 301, y: 103, s: 1.38, lip: 93 };   // cork seat in bottle-image pixels

/* The bottle with its foil torn off: green glass neck, lip, wire cage ring (the cork is drawn live). */
function makeOpenBottle() {
  const c = makeCanvas(600, 800), x = c.getContext('2d');
  x.drawImage(A.bottle, 0, 0);
  // tear away the foil capsule above a ragged edge
  x.globalCompositeOperation = 'destination-out';
  x.beginPath(); x.moveTo(240, 0); x.lineTo(360, 0); x.lineTo(360, 140);
  for (let px = 360; px >= 240; px -= 6) x.lineTo(px, 140 + (U.hash(px) - 0.5) * 10 + (px % 12 ? 3 : -2));
  x.closePath(); x.fill();
  // glass neck behind the remaining foil
  x.globalCompositeOperation = 'destination-over';
  const g = x.createLinearGradient(268, 0, 334, 0);
  g.addColorStop(0, '#0b1f15'); g.addColorStop(0.3, '#2c5a3f'); g.addColorStop(0.42, '#5d8a6c'); g.addColorStop(0.55, '#244b34'); g.addColorStop(1, '#09180f');
  x.fillStyle = g;
  x.beginPath(); x.moveTo(273, 160); x.lineTo(274, 104); x.lineTo(328, 104); x.lineTo(329, 160); x.closePath(); x.fill();
  x.globalCompositeOperation = 'source-over';
  // the lip (bead) of the bottle
  x.fillStyle = g; x.beginPath(); x.roundRect(268, 92, 66, 14, 6); x.fill();
  x.strokeStyle = 'rgba(160,200,170,.45)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(272, 95); x.lineTo(330, 95); x.stroke();
  return c;
}
function drawBottleFrame() {
  const x = bottleCanvas.getContext('2d');
  x.clearRect(0, 0, 600, 800);
  x.drawImage(bottleBase, 0, 0);
  if (popping) return;
  // the cork, creeping out of the neck as the pressure builds
  x.save();
  x.beginPath(); x.rect(0, 0, 600, CORK.lip + 2); x.clip();    // the part still inside the neck is hidden
  drawCork(x, CORK.x, CORK.y - corkLift, CORK.s, 0);
  x.restore();
}
function setupBottle() {
  bottleCanvas.width = 600; bottleCanvas.height = 800;
  bottleBase = makeOpenBottle();
  drawBottleFrame();
  $('.bottle-stage').addEventListener('pointerdown', onTap);
  // ease the cork towards its target lift
  (function corkLoop() {
    if (popping) return;
    if (Math.abs(corkLift - corkLiftTarget) > 0.05) { corkLift += (corkLiftTarget - corkLift) * 0.12; drawBottleFrame(); }
    requestAnimationFrame(corkLoop);
  })();
  scheduleNudge();
}
// If she doesn't touch it, the bottle gives a tiny wobble now and then.
function scheduleNudge() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (taps > 0 || popping) return;
    bottleCanvas.classList.remove('nudge'); void bottleCanvas.offsetWidth; bottleCanvas.classList.add('nudge');
    scheduleNudge();
  }, 5000 + Math.random() * 4000);
}
/* Android: go true full screen (no status bar, address bar or camera strip) on the first tap.
   Browsers only allow it from a tap. iPhones don't support it for pages; that's fine, nothing happens. */
function goFullscreen() {
  const el = document.documentElement, fn = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!fn || document.fullscreenElement || document.webkitFullscreenElement) return;
  try { const p = fn.call(el, { navigationUI: 'hide' }); if (p && p.catch) p.catch(() => {}); } catch { }
}
function onTap() {
  if (popping) return;
  SFX.init();
  goFullscreen();
  clearTimeout(idleTimer);
  taps++;
  bottleCanvas.classList.remove('nudge', 'tap1', 'tap2', 'tap3');
  void bottleCanvas.offsetWidth;   // restart the animation
  if (taps < 4) {
    bottleCanvas.classList.add('tap' + taps);
    corkLiftTarget = [0, 3, 7, 13][taps];
    SFX.tick(0.08 + taps * 0.05);
    SFX.hiss(taps);
    if (navigator.vibrate) navigator.vibrate(12 * taps);
    return;
  }
  popping = true;
  drawBottleFrame();               // the cork leaves the bottle…
  popCork();                       // …and flies off in the pop animation
}

/* Cork pops, foam gushes, then bubbles pour down the screen for 3 seconds. */
function popCork() {
  const r = bottleCanvas.getBoundingClientRect();
  const sc = r.height / 800 * dpr;
  const neck = { x: (r.left + r.width * CORK.x / 600) * dpr, y: (r.top + r.height * (CORK.y - corkLift) / 800) * dpr };
  SFX.pop(); SFX.fizz(3.6, 0.2);
  if (navigator.vibrate) navigator.vibrate([40, 30, 80]);
  stage.classList.add('on'); stage.classList.remove('solid');
  const foam = [], bubbles = [];
  let t = 0, done = false;
  mode = {
    frame(dt) {
      t += dt;
      const cw = stage.width, ch = stage.height, x = sctx;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cw, ch);
      // golden wash builds up behind the bubbles
      const wash = U.clamp((t - 0.6) / 2.2);
      if (wash > 0) {
        const g = x.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, `rgba(248,222,140,${0.9 * wash})`); g.addColorStop(1, `rgba(226,169,42,${0.95 * wash})`);
        x.fillStyle = g; x.fillRect(0, 0, cw, ch);
      }
      // cork + cage flying off
      const ca = t;
      if (ca < 1.5) drawCork(x, neck.x + ca * 420 * dpr, neck.y - ca * 1500 * dpr + ca * ca * 1400 * dpr, sc * CORK.s, ca * 12);
      // foam gush from the neck
      if (t < 0.7) for (let i = 0; i < 14; i++) foam.push({ x: neck.x, y: neck.y, vx: (Math.random() - .5) * 500 * dpr, vy: (-600 - Math.random() * 900) * dpr, r: (3 + Math.random() * 7) * dpr, age: 0 });
      x.fillStyle = 'rgba(255,248,225,.9)';
      for (const f of foam) { f.age += dt; f.vy += 1500 * dpr * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.age < 1.4) { x.globalAlpha = 1 - f.age / 1.4; x.beginPath(); x.arc(f.x, f.y, f.r, 0, Math.PI * 2); x.fill(); } }
      x.globalAlpha = 1;
      // bubbles pouring down the screen
      if (t > 0.25 && t < 3.3) {
        const n = Math.round(U.lerp(6, 40, U.clamp((t - 0.25) / 1.5)));
        for (let i = 0; i < n; i++) bubbles.push({ x: Math.random() * cw, y: -20 * dpr - Math.random() * 60 * dpr, v: (250 + Math.random() * 700) * dpr, r: (2 + Math.random() * 10) * dpr, ph: Math.random() * 6 });
      }
      for (const b of bubbles) {
        b.y += b.v * dt; b.ph += dt * 3;
        const bx = b.x + Math.sin(b.ph) * 8 * dpr;
        x.strokeStyle = 'rgba(255,246,214,.85)'; x.lineWidth = 1.3 * dpr;
        x.beginPath(); x.arc(bx, b.y, b.r, 0, Math.PI * 2); x.stroke();
        x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(bx - b.r * .35, b.y - b.r * .35, b.r * .3, 0, Math.PI * 2); x.fill();
      }
      for (let i = bubbles.length - 1; i >= 0; i--) if (bubbles[i].y > ch + 30) bubbles.splice(i, 1);
      // fade out to the next screen
      if (t > 3.3) {
        x.fillStyle = `rgba(18,18,18,${U.clamp((t - 3.3) / 0.6)})`; x.fillRect(0, 0, cw, ch);
      }
      if (t > 3.9 && !done) { done = true; afterPop(); }
    },
  };
}

function afterPop() {
  show(null);
  const seen = store.get('introSeen') === '1';
  startIntro(seen ? SHOTS.length - 1 : 0);
}

/* ---------- Tweak bar (?tweak): pause / step / jump through the film while we fine-tune it ----------
   TEMPORARY. To remove: delete this block, the two "Tweak" lines in startIntro, and .tweak in style.css. */
const Tweak = {
  on: params.has('tweak'), paused: false, stepBy: 0, bar: null,
  dt(dt) {                                   // the time to advance this frame, or null to hold the picture
    if (!this.paused) return dt;
    if (this.stepBy) { const s = this.stepBy; this.stepBy = 0; return s; }
    return null;
  },
  setPaused(p) {
    this.paused = p;
    if (SFX.ctx) p ? SFX.ctx.suspend() : SFX.ctx.resume();
    // the Earth video pauses with everything else (but stays paused on resume while the cut-away runs)
    if (VID.earth && SHOTS[Intro.idx] && SHOTS[Intro.idx].name === 'earth') {
      if (p) VID.earth.pause();
      else if (!(Intro.L && typeof Intro.L.cut === 'number')) VID.earth.play().catch(() => {});   // (v1.153: the cut-away restarts it itself outside its hold)
    }
    if ('speechSynthesis' in window) p ? speechSynthesis.pause() : speechSynthesis.resume();
    // v1.43: the intro's own pause/play button shows the same state
    const pb = $('#intro-pause');
    if (pb) { pb.textContent = p ? '▶' : '❚❚'; pb.classList.toggle('paused', p); pb.setAttribute('aria-label', p ? 'Lecture' : 'Pause'); pb.title = p ? 'Lecture · play' : 'Pause'; }
    this.update();
  },
  jump(i) {
    i = U.clamp(i, 0, SHOTS.length - 1);
    SFX.birds(false); if ('speechSynthesis' in window) speechSynthesis.cancel();
    Intro.menuShown = false; hideMenu(); Intro.running = true;
    Intro.go(i); this.stepBy = 1 / 30;       // draw its first frame even while paused
    this.update();
  },
  show() {
    if (this.bar) { this.bar.hidden = false; return; }
    const b = this.bar = document.createElement('div');
    b.className = 'tweak';
    b.innerHTML = '<button data-k="prev" title="Previous shot">⏮</button><button data-k="back" title="Restart this shot">↺</button>' +
      '<button data-k="play" title="Play / pause (space)">⏸</button><button data-k="step" title="Step 0.1 s">+0.1s</button>' +
      '<button data-k="next" title="Next shot">⏭</button><span></span>';
    b.addEventListener('click', e => {
      const k = e.target.dataset && e.target.dataset.k;
      if (k === 'play') this.setPaused(!this.paused);
      else if (k === 'step') { if (!this.paused) this.setPaused(true); this.stepBy = 0.1; }
      else if (k === 'prev') this.jump(Intro.idx - 1);
      else if (k === 'next') this.jump(Intro.idx + 1);
      else if (k === 'back') this.jump(Intro.idx);
      e.stopPropagation();
    });
    addEventListener('keydown', e => {
      // never steal keys from a text box (the space bar did nothing in Lesson 21's typing answers under ?tweak)
      const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.key === ' ') { e.preventDefault(); this.setPaused(!this.paused); }
      else if (e.key === 'ArrowRight') { if (!this.paused) this.setPaused(true); this.stepBy = 0.1; }
      else if (e.key === 'ArrowUp' || e.key === 'PageDown') this.jump(Intro.idx + 1);
      else if (e.key === 'ArrowDown' || e.key === 'PageUp') this.jump(Intro.idx - 1);
    });
    document.body.append(b);
    setInterval(() => this.update(), 100);
  },
  update() {
    if (!this.bar) return;
    this.bar.querySelector('[data-k="play"]').textContent = this.paused ? '▶' : '⏸';
    const sh = SHOTS[Intro.idx] || {};
    this.bar.querySelector('span').textContent = `Shot ${Intro.idx} · ${sh.name || ''} · ${(Intro.t || 0).toFixed(1)} s / ${sh.dur || 0}`;
  },
};

/* ---------- Intro ---------- */
function startIntro(from = 0) {
  stage.classList.add('on', 'solid');
  hideMenu();
  Intro.start(sctx, { from, onMenu: showMenu });
  $('#skip').hidden = from >= SHOTS.length - 1;
  if (Tweak.paused) Tweak.setPaused(false);
  $('#intro-pause').hidden = false;                  // v1.43: pause / play, left of « Passer »
  resize();
  if (Tweak.on) Tweak.show();
  mode = {
    frame(dt) {
      if (Tweak.on || Tweak.paused) { dt = Tweak.dt(dt); if (dt === null) return; }   // paused (tweak bar or the pause button): keep the frame on screen
      // Fill the screen. Wider than 16:9 (a phone held sideways, even with the browser bar showing,
      // up to ~2.6:1): always fill the width and trim the spare height. Narrower (tablets): scale up
      // past "fit" by at most 25%. The trim happens where each shot can lose it: shot.fy is
      // 0 = keep the top, 0.5 = trim evenly, 1 = keep the bottom (a number, or fn(t)).
      // VIEW tells the shots which rows of the 1600x900 frame are actually on screen.
      const cw = stage.width, ch = stage.height;
      const { sc, x0 } = frameFit(cw, ch, Intro.idx === SHOTS.length - 1);   // v1.150: the last shot (the menu) fills more of an upright phone
      const sh = SHOTS[Intro.idx] || {}, spare = ch - H * sc;
      const fy = spare >= 0 ? 0.5 : (typeof sh.fy === 'function' ? sh.fy(Intro.t) : (sh.fy ?? 0.5));
      VIEW.top = Math.max(0, -spare * fy / sc); VIEW.bottom = Math.min(H, VIEW.top + ch / sc);
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.fillStyle = '#000'; sctx.fillRect(0, 0, cw, ch);
      sctx.setTransform(sc, 0, 0, sc, x0, spare * fy);
      sctx.save(); sctx.beginPath(); sctx.rect(0, 0, W, H); sctx.clip();
      Intro.frame(sctx, dt);
      sctx.restore();
    },
  };
}
$('#intro-pause').addEventListener('click', e => { e.stopPropagation(); Tweak.setPaused(!Tweak.paused); });
$('#skip').addEventListener('click', () => {
  if (Tweak.paused) Tweak.setPaused(false);
  SFX.setRain(0); SFX.setEngine(0);
  Intro.go(SHOTS.length - 1);
  $('#skip').hidden = true;
});

/* ---------- Menu ---------- */
function showMenu() {
  store.set('introSeen', '1');
  $('#skip').hidden = true; $('#rotate-hint').hidden = true; $('#intro-pause').hidden = true;
  const m = $('#menu');
  m.classList.add('active'); m.classList.remove('standalone');
  placeMenu();
  requestAnimationFrame(() => m.classList.add('shown'));
  updateNextReveal();
  Help.menuShown();   // v1.81: the first time, a bottle floats beside S & J; uncorking it opens « Comment ça marche ? »
  if (params.has('aide') && params.get('aide') !== 'bottle' && !showMenu.aided) { showMenu.aided = true; setTimeout(() => Help.open(), 300); }
}
function hideMenu() { const m = $('#menu'); m.classList.remove('active', 'shown'); $('#menu-toast').hidden = true; }

/* v1.149: « Cette semaine »'s icon, a tear-off calendar page in the Clicquot palette showing today's date
   (orange header with the French month, cream page, black day number, gold binder rings, a pink folded corner). */
function calendarIcon(d = new Date()) {
  const mon = d.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '').toUpperCase();
  return `<svg class="cal-ico" viewBox="0 0 32 34" aria-label="${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}">
    <rect x="1.5" y="4" width="29" height="28.5" rx="4" fill="#FBF5E9" stroke="#121212" stroke-width="1.2"/>
    <path d="M1.5 8a4 4 0 0 1 4-4h21a4 4 0 0 1 4 4v4.5h-29z" fill="#F2A900" stroke="#121212" stroke-width="1.2"/>
    <text x="16" y="11.2" text-anchor="middle" font-family="system-ui, sans-serif" font-weight="800" font-size="5.6" fill="#121212" letter-spacing=".3">${mon}</text>
    <text x="16" y="28.2" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="14" fill="#121212">${d.getDate()}</text>
    <path d="M24.5 32.5l6-6v2a4 4 0 0 1-4 4z" fill="#F3C6C0" stroke="#121212" stroke-width=".8"/>
    <rect x="8" y="1.5" width="2.6" height="5.5" rx="1.3" fill="#C9A13B" stroke="#121212" stroke-width=".8"/>
    <rect x="21.4" y="1.5" width="2.6" height="5.5" rx="1.3" fill="#C9A13B" stroke="#121212" stroke-width=".8"/>
  </svg>`;
}
function daysUntil(d) { return Math.ceil((d - new Date()) / 86400000); }
function updateNextReveal() {
  $('#next-reveal').textContent = Weekly.menuLabel();
  $('#french-sub').textContent = Lessons.menuLabel();
  $('#history-sub').textContent = History.menuLabel();
  // v1.65 (the user: "use uncork metaphor and imagery throughout"): locked = an upright corked bottle, open = tipped and bubbling
  // v1.149 (the user: "we have the same symbol for Le voyage and Cette semaine, how about a calendar for cette semaine?")
  $('#reveal-icon').innerHTML = calendarIcon();
  // v1.85: « Le voyage » (with « Notez-le ! » inside it) uncorks week by week
  $('#trip-sub').textContent = Ratings.menuLabel();
  $('#trip-icon').innerHTML = Ratings.menuOpen() ? Bottle.open() : Bottle.corked();
  placeMenu();   // the new labels can change the cards' heights
}
document.fonts && document.fonts.ready.then(() => placeMenu());
document.addEventListener('lessonclosed', () => {
  // a lesson opened straight from a link (?lesson=N) has no menu under it: bring up the menu scene
  if (!$('#menu').classList.contains('active')) { SFX.init(); startIntro(SHOTS.length - 1); }
  updateNextReveal();
});
function toast(html) { const t = $('#menu-toast'); t.innerHTML = html; t.hidden = false; }

// v1.28 (the user): a subtle ♪ on the menu turns the birdsong off and on (remembered), like the lessons' music button
const menuSound = $('#menu-sound');
const showMenuSound = () => { menuSound.classList.toggle('off', SFX.ambientOff); menuSound.setAttribute('aria-pressed', String(!SFX.ambientOff)); };
menuSound.addEventListener('click', e => { e.stopPropagation(); SFX.init(); SFX.setAmbient(SFX.ambientOff); showMenuSound(); });
showMenuSound();

$('#menu').addEventListener('click', e => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  SFX.init();
  if (b.dataset.action === 'replay') goFullscreen();
  const a = b.dataset.action;
  if (a === 'replay') { SFX.stopAll(); startIntro(0); }
  else if (a === 'reveal') {   // v1.65: « Cette semaine », the week-by-week table (js/week.js)
    $('#menu-toast').hidden = true;
    Weekly.open();
  } else if (a === 'french') {
    $('#menu-toast').hidden = true;
    Weekly.open('lesson');   // v1.73: the lessons week by week, lined up with « Cette semaine »
  } else if (a === 'history') {
    $('#menu-toast').hidden = true;
    Weekly.open('hist');
  } else if (a === 'follow') {
    $('#menu-toast').hidden = true;
    Follow.signUp();
  } else if (a === 'photos') {   // v1.84: « Nos photos », the 📷 between the ? bottle and the ✉
    $('#menu-toast').hidden = true;
    Photos.open();
  } else if (a === 'map') {
    $('#menu-toast').hidden = true;
    TripMap.openFromMenu();
  } else if (a === 'trip') {   // v1.85: the itinerary, uncorking week by week, with « Notez-le ! » inside it
    $('#menu-toast').hidden = true;
    Ratings.open();
  }
});

/* ---------- Boot ---------- */
(async function boot() {
  requestAnimationFrame(loop);
  try {
    await Promise.all([
      loadAssets(p => { $('#loading-text').textContent = `Un instant… ${Math.round(p * 100)}%`; }),
      // the title font: wait for it, but never more than 2 s (a slow connection must not block the app)
      Promise.race([
        document.fonts ? document.fonts.load('italic 700 100px "Playfair Display"').catch(() => { }) : null,
        new Promise(r => setTimeout(r, 2000)),
      ]),
    ]);
  } catch (err) {
    $('#loading-text').textContent = location.protocol === 'file:'
      ? 'Oh là là! Open this through the preview server: run "node reveal_app/serve.js", then go to http://localhost:8427/'
      : 'Oh là là, something did not load. ' + err.message;
    console.error(err);
    return;
  }
  setupBottle();
  Help.setupButton();
  resize();
  if (params.has('aide')) {             // dev (v1.81): the menu with « Comment ça marche ? », e.g. ?aide&mute (or ?aide=bottle for the floating bottle)
    show(null); SFX.init(); startIntro(SHOTS.length - 1);
    return;
  }
  if (params.has('debug')) {            // dev: screen-size readout, e.g. ?shot=1&mute&debug
    const box = document.createElement('div'), probe = document.createElement('div');
    box.style.cssText = 'position:fixed;left:50%;top:40%;transform:translateX(-50%);z-index:99;background:rgba(0,0,0,.8);color:#ff0;font:14px/1.4 monospace;padding:8px 12px;border:2px solid #ff0;white-space:pre';
    probe.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
    document.body.append(box, probe);
    const tick = () => {
      const p = getComputedStyle(probe), vv = window.visualViewport, r = stage.getBoundingClientRect();
      box.textContent = `window ${innerWidth}x${innerHeight}  visual ${vv ? Math.round(vv.width) + 'x' + Math.round(vv.height) : '-'}\n` +
        `canvas css ${Math.round(r.width)}x${Math.round(r.height)} at ${Math.round(r.left)},${Math.round(r.top)}  px ${stage.width}x${stage.height}  dpr ${devicePixelRatio}\n` +
        `screen ${screen.width}x${screen.height}  safe T${p.paddingTop} R${p.paddingRight} B${p.paddingBottom} L${p.paddingLeft}\n` +
        `view rows ${Math.round(VIEW.top)}-${Math.round(VIEW.bottom)}  ${navigator.userAgent.match(/(iPhone|Android|CriOS|FxiOS|Version\/[\d.]+|Chrome\/\d+)/g)?.join(' ') || ''}`;
    };
    tick(); setInterval(tick, 1000);
  }
  if (params.has('lesson')) {           // dev: open a lesson straight away, e.g. ?lesson=0 (&tab=sayit)
    show(null); SFX.init();
    if (/^(mots|99)$/i.test(params.get('lesson'))) { Lessons.openWords(); return; }   // the word page (v1.22)
    Lessons.open(Lessons.byWeek(+params.get('lesson') || 0), { tab: params.get('tab') || 'lesson' });
    return;
  }
  if (params.has('suivre') || params.has('abonnements')) {   // v1.33: the weekly emails: sign up, or the link in every email
    show(null); SFX.init();
    if (params.get('abonnements')) Follow.manage(params.get('abonnements')); else Follow.signUp();
    return;
  }
  if (params.has('map')) {              // dev (v1.32): « La carte », e.g. ?map&mute or ?map=paris&mute
    show(null); SFX.init(); TripMap.open(params.get('map') === 'paris' ? 'paris' : 'region');
    return;
  }
  if (params.has('semaine')) {          // dev (v1.65): « Cette semaine », e.g. ?semaine&mute (or &preview); v1.73: ?semaine=lesson / =hist
    show(null); SFX.init(); Weekly.open(params.get('semaine') || 'all');
    return;
  }
  if (params.has('voyage') || params.has('ratings')) {   // dev (v1.85): « Le voyage », e.g. ?voyage&mute, ?voyage&preview&mute, &asof=2027-03-01
    show(null); SFX.init(); Ratings.open();
    return;
  }
  if (params.has('photos')) {           // dev (v1.84): « Nos photos », e.g. ?photos&mute (as today) or ?photos&preview&mute (trip open)
    show(null); SFX.init(); Photos.open();
    return;
  }
  if (params.has('history')) {          // dev (v1.30): the region & history chapters, e.g. ?history or ?history=craie (&at=3)
    show(null); SFX.init();
    const ch = HISTORY.find(c => c.id === params.get('history'));
    if (ch) History.openChapter(ch, params.has('at') ? +params.get('at') : undefined); else History.openList();
    return;
  }
  if (params.has('shot')) {             // dev: jump straight to a shot, e.g. ?shot=5
    show(null); SFX.init(); startIntro(U.clamp(+params.get('shot') || 0, 0, SHOTS.length - 1));
    return;
  }
  // v1.121 (Batch 4): a week's secret is a gift box, shown INSTEAD of the bottle until it's opened (gift.js). Not on the
  // very first visit (that's Christmas: the bottle and the film), except from an email's ?cadeau=N link. After the last
  // box: the menu, with « Cette semaine » open on top.
  if (store.get('introSeen') === '1' || params.has('cadeau')) {
    const gifts = await Gift.pending(params.get('cadeau'));
    if (gifts.length) {
      show(null);   // hides the loading screen; gift.js shows its own
      Gift.play(gifts, () => { SFX.init(); startIntro(SHOTS.length - 1); setTimeout(() => Weekly.open('all'), 60); });
      return;
    }
  }
  // v1.88 (the user: "I don't want to jump all the way back to the beginning and have to tap the bottle 4 times"; chosen:
  // skip for a while): opened on this phone in the last 12 hours = straight to the menu, no bottle, no film. After that the
  // bottle again, so it still feels like an occasion. ?reset (or the ↻ replay button) still gives the whole opening.
  const lastUsed = +store.get('lastUsed') || 0;
  if (store.get('introSeen') === '1' && Date.now() - lastUsed < 12 * 3600e3 && !params.has('reset')) {
    show(null); SFX.init(); startIntro(SHOTS.length - 1);
    return;
  }
  show('bottle-screen');
})();
// the clock for the 12-hour rule: the last time the menu or any screen over it was in use
const markUsed = () => { if (Intro.menuShown || $('#menu').classList.contains('active')) store.set('lastUsed', String(Date.now())); };
document.addEventListener('visibilitychange', () => { if (document.hidden) markUsed(); });
addEventListener('pagehide', markUsed);
setInterval(markUsed, 60000);
