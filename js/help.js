/* « Comment ça marche ? » · How this app works (v1.81). The user, 4 Dec 2026:
   - a ? at the top right beside the ✉ opens a "How this app works" screen: a slide carousel with ‹ › arrows, not full
     screen but large, laid over the menu. English, with the French titles of the menu. Keep it simple; tell about the
     Friday email that says what has been uncorked that week. Pictures: the little lesson-0 picture, the first La Champagne
     painting and the map (with no pins: no secrets).
   - The first time the menu comes up, a bottle of Veuve floats in the air to the right of S & J, scaled to them and
     their flutes; the same four taps as the opening bottle, then the cork pops and bursting bubbles open the guide.
   - The ? beside the ✉ is a small bottle too, but it opens with one tap.
   Dev: ?aide opens it over the menu; ?aide=bottle brings back the floating bottle (also ?reset). */
'use strict';

const Help = (() => {
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const SEEN = 'helpSeen';
  const img = (f, cls = '') => `<img class="guide-img ${cls}" alt="" src="${assetUrl('images/' + f)}">`;
  const btl = n => `<span class="bottles">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}">🍾</i>`).join('')}</span>`;
  const REPLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.5a7.5 7.5 0 1 0 7.2 9.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M15.2 2.6 20.6 4.9 17.4 9.6Z" fill="currentColor"/><path d="M10 8.6v6.8l5.4-3.4Z" fill="currentColor"/></svg>`;

  /* v1.82 (the user: "generate a sample email… don't reveal secrets in the email, just indicate where there are new
     items"): the Friday email in miniature, laid out like the real one (mailer/send.mjs: the black bar, « Bonjour », one
     section per new item with its gold button, the fine print), every section's words blurred out. */
  const blur = w => `<i class="gm-blur" style="width:${w}%"></i>`;
  const sec = (icon, h, fr, cta, w1, w2) => `<div class="gm-sec"><b>${icon} ${h}</b><em>${fr}</em>${blur(w1)}${blur(w2)}<span class="gm-cta">${cta}</span></div>`;
  const EMAIL = `<div class="guide-mail-mock" aria-label="A sample Friday email">
      <div class="gm-meta"><span><b>From</b> Steph's Champagne Birthday</span><span><b>Subject</b> Champagne Birthday details uncorked (Week 1 of 25)</span><small>Friday, 7:00 am</small></div>
      <div class="gm-bar">Steph's Champagne Birthday 🥂</div>
      <div class="gm-body"><p>Bonjour Steph,</p>
        ${/* v1.121: the Friday email is one gift box now (mailer/send.mjs), and its words give nothing away, so they show */ ''}
        <div class="gm-sec"><b>🎁 Un cadeau vous attend</b><em>A gift is waiting for you</em><span class="gm-txt">Week 1 of 25 is uncorked, and it comes with a little surprise. Open the box to find this week's secret!</span><span class="gm-cta">Ouvrir le cadeau · open the gift</span></div>
        <p class="gm-fine">À bientôt ! · Change what you receive, or unsubscribe</p></div></div>`;

  /* v1.140 (the user, 15 Dec: "too much detail … intimidating for a first visit … she needs to know the very basics"):
     every slide is one short sentence now; she can find the rest on her own. */
  // « Cette semaine » in miniature: the real table's four columns, week 0 uncorked, the next weeks still corked. Week 0's
  // secret is the trip itself (the opening film tells it); the map cell is blurred, as no pin is named before its week.
  const TABLE = `<div class="guide-table" aria-label="A sample of the week-by-week table">
      <div class="gt-row gt-head"><span>Sem.</span><span>Le secret</span><span>Leçon</span><span>La Champagne</span><span>La carte</span></div>
      <div class="gt-row gt-now"><span class="gt-n">${Bottle.open()}<b>0</b></span><span>🎁 Champagne in June!</span><span>🇫🇷 Bonsoir !</span><span>🍇 2,000 years of bubbles</span><span>📍 ${blur(70)}</span></div>
      <div class="gt-row"><span class="gt-n">${Bottle.corked()}<b>1</b></span><span class="gt-soon">coming soon!</span><span class="gt-soon">…</span><span class="gt-soon">…</span><span class="gt-soon">…</span></div>
      <div class="gt-row"><span class="gt-n">${Bottle.corked()}<b>2</b></span><span class="gt-soon">coming soon!</span><span class="gt-soon">…</span><span class="gt-soon">…</span><span class="gt-soon">…</span></div></div>`;

  // the slides: { fr: the French title, en: the English title, pic: html, t: html }
  const SLIDES = [
    { fr: 'Bienvenue !', en: 'Welcome!', pic: `<div class="guide-big guide-hero-box">${Bottle.open('guide-hero', false)}<canvas class="guide-fizz" aria-hidden="true"></canvas></div>`,
      t: 'Your present: a trip to <b>Champagne</b> in June 2027, uncorked a little more every week.' },
    { fr: 'Chaque vendredi', en: 'Every Friday', pic: EMAIL, tall: true,
      t: 'Every <b>Friday morning</b> something new is uncorked 🍾: a secret about the trip, a French lesson, and often a chapter about Champagne.' },
    /* v1.121 (Batch 4): the gift box, in place of the bottle */
    { fr: 'Le cadeau', en: 'The gift box', pic: `<div class="guide-big guide-gift">${typeof Gift !== 'undefined' ? Gift.mini() : '🎁'}</div>`,
      t: 'Secrets come as a wrapped <b>gift box</b>: tap it to open.' },
    { fr: 'Cette semaine', en: 'Week by week', pic: TABLE, tall: true,
      t: 'Everything uncorked so far, week by week, with links to its lesson and the map.' },
    { fr: 'Leçon de français', en: 'French lessons', pic: img('thumbs/lesson_0.jpg'),
      t: 'A little French lesson each week for the places we’ll go.' },
    { fr: 'La Champagne', en: 'The region', pic: img('history/where_paint.jpg'),
      t: 'Short chapters on the region’s history and how champagne is made.' },
    { fr: 'La carte', en: 'The map', pic: img('map/region_painted_v2.jpg', 'guide-map'),
      t: 'The map of the trip, filling in as places are uncorked.' },
    /* v1.83 (the user: "find an image of Napoleon Bonaparte and have ratings from S (5 bottles) and J (4 bottles) -
       have tiny versions of our heads next to our ratings"): a sample Notez-le ! card. The portrait is David's
       « Napoléon dans son cabinet de travail » (1812, public domain, via Wikimedia Commons), cropped. */
    { fr: 'Le voyage · Notez-le !', en: 'For the trip', pic: `<div class="guide-rate">
        ${img('history/napoleon.jpg', 'gr-pic')}
        <div class="gr-body"><b class="gr-name">Napoléon Bonaparte</b><small>« Champagne ! In victory you deserve it… »</small>
          <div class="gr-row">${img('SandJ/head_S.png', 'gr-head')}${btl(5)}</div>
          <div class="gr-row">${img('SandJ/head_J.png', 'gr-head')}${btl(4)}</div></div></div>`,
      t: 'Our trip day by day, and on the trip we’ll rate everything out of 5 bottles 🍾.' },
    { fr: 'Suivez-nous', en: 'Family and friends', pic: `<div class="guide-big guide-mail">✉</div>`,
      t: 'The <b>✉</b> lets family and friends follow along too.' },
    { fr: 'Petits conseils', en: 'Little tips', pic: null,
      t: `<ul class="guide-tips">
        <li><span class="ht round guide-mini">${Bottle.corked('', false)}</span>Tap the little bottle at the top any time to see this guide again.</li></ul>` },
  ];

  let wrap = null, k = 0;
  function build() {
    wrap = el('div', 'guide-wrap'); wrap.id = 'guide';
    wrap.innerHTML = `<div class="guide-card" role="dialog" aria-modal="true" aria-label="Comment ça marche · how this app works">
        <header class="guide-head"><span class="guide-title">Comment ça marche ? · <i>how this app works</i></span><button class="round guide-x" aria-label="Fermer · close" title="Fermer · close">✕</button></header>
        <div class="guide-view"><div class="guide-track">${SLIDES.map((s, j) => `<section class="guide-slide${s.pic ? '' : ' no-pic'}${s.tall ? ' tall-pic' : ''}" aria-roledescription="slide" aria-label="${j + 1} / ${SLIDES.length}">
          ${s.pic ? `<div class="guide-pic">${s.pic}</div>` : ''}
          <div class="guide-words"><h2>${s.fr}</h2><p class="guide-en">${s.en}</p><div class="guide-t">${s.t}</div></div></section>`).join('')}</div></div>
        <nav class="guide-nav"><button class="nav-btn prev" aria-label="Précédent · back">‹</button><div class="hist-dots guide-dots">${SLIDES.map((s, j) => `<span data-k="${j}"></span>`).join('')}</div><button class="nav-btn next" aria-label="Suivant · next">›</button></nav>
      </div>`;
    document.body.append(wrap);
    wrap.querySelector('.guide-x').onclick = close;
    wrap.onclick = e => { if (e.target === wrap) close(); };   // a tap outside the card closes it
    wrap.querySelector('.prev').onclick = () => go(k - 1);
    wrap.querySelector('.next').onclick = () => k === SLIDES.length - 1 ? close() : go(k + 1);
    wrap.querySelector('.guide-dots').onclick = e => { const d = e.target.closest('[data-k]'); if (d) go(+d.dataset.k); };
    /* swipe (v1.140, the user: "can we activate swiping in this container?"): the slides follow the finger (or the
       mouse) and settle on the next or previous one past a fifth of the width or a quick flick. v1.81's version only
       looked at pointerup, which a touch screen often never sends (pointercancel), and dragging a picture started the
       browser's own image drag instead. */
    const view = wrap.querySelector('.guide-view'), track = wrap.querySelector('.guide-track');
    view.querySelectorAll('img').forEach(i => i.draggable = false);
    let x0 = null, y0 = 0, t0 = 0, dx = 0, drag = false;
    view.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      x0 = e.clientX; y0 = e.clientY; t0 = performance.now(); dx = 0; drag = false;
    });
    view.addEventListener('pointermove', e => {
      if (x0 == null) return;
      dx = e.clientX - x0; const dy = e.clientY - y0;
      if (!drag) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { x0 = null; return; }   // scrolling up/down: not a swipe
        if (Math.abs(dx) < 8) return;
        drag = true; try { view.setPointerCapture(e.pointerId); } catch { }
        track.style.transition = 'none';
      }
      const edge = (k === 0 && dx > 0) || (k === SLIDES.length - 1 && dx < 0);   // a little give at the ends
      track.style.transform = `translateX(calc(${-100 * k}% + ${edge ? dx / 3 : dx}px))`;
    });
    const end = () => {
      if (x0 == null) return; x0 = null;
      if (!drag) return; drag = false;
      track.style.transition = '';
      const w = view.clientWidth || 1, fast = Math.abs(dx) / Math.max(1, performance.now() - t0) > 0.5;
      go(Math.abs(dx) > w / 5 || (fast && Math.abs(dx) > 30) ? k + (dx < 0 ? 1 : -1) : k);
    };
    view.addEventListener('pointerup', end);
    view.addEventListener('pointercancel', end);
    // a drag that ends on a dot or a picture is not a tap
    view.addEventListener('click', e => { if (Math.abs(dx) > 8) { e.stopPropagation(); e.preventDefault(); } }, true);
    addEventListener('keydown', e => {
      if (!wrap.classList.contains('shown')) return;
      if (e.key === 'ArrowRight') go(k + 1); else if (e.key === 'ArrowLeft') go(k - 1); else if (e.key === 'Escape') close();
    });
  }
  function go(n) {
    k = Math.max(0, Math.min(SLIDES.length - 1, n));
    wrap.querySelector('.guide-track').style.transform = `translateX(${-100 * k}%)`;
    wrap.querySelectorAll('.guide-dots span').forEach((s, j) => s.className = j < k ? 'done' : j === k ? 'on' : '');
    wrap.querySelector('.prev').disabled = k === 0;
    const nx = wrap.querySelector('.next'); nx.textContent = k === SLIDES.length - 1 ? '✓' : '›';
    nx.setAttribute('aria-label', k === SLIDES.length - 1 ? 'Fermer · done' : 'Suivant · next');
    wrap.querySelectorAll('.guide-slide').forEach((s, j) => s.setAttribute('aria-hidden', String(j !== k)));
    if (k === 0) fizz();
  }

  /* v1.86 (the user: "the bubbles animation could be better… reproduce [the opening splash and the menu] kind… remove the
     static bubbles above the bottle"): the Bienvenue bottle fizzes on a canvas, drawn like the opening's pour (a pale ring,
     a white glint, a sway): a gush from the neck when the slide comes up, then a steady stream that rises, spreads and
     bursts near the top, and bubbles rising from the bottom of the picture until it's full of them, over a golden glow.
     It runs only while the first slide is in view. */
  let fz = null;
  function fizz() {
    const box = wrap.querySelector('.guide-hero-box'), cv = box && box.querySelector('.guide-fizz'), bt = box && box.querySelector('.guide-hero');
    if (!cv) return;
    if (fz) { fz.gush = true; return; }
    const c = cv.getContext('2d'), B = [];
    let last = performance.now(), t = 0, W = 0, H = 0, dpr = 1, mouth = { x: 0, y: 0 }, acc = 0, amb = 0;
    fz = { gush: true };
    const size = () => {
      const r = cv.getBoundingClientRect(), b = bt.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 2);
      if (Math.round(r.width * dpr) !== cv.width || Math.round(r.height * dpr) !== cv.height) { cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); }
      W = r.width; H = r.height;
      // the svg's viewBox is -3 -14 36 56 (meet, centred); the mouth of the tipped bottle is at (26.6, 5)
      const s = Math.min(b.width / 36, b.height / 56);
      mouth = { x: b.left - r.left + (b.width - 36 * s) / 2 + 29.6 * s, y: b.top - r.top + (b.height - 56 * s) / 2 + 19 * s, s };
    };
    const add = (x, y, vx, vy, r) => B.push({ x, y, vx, vy, r, ph: Math.random() * 6, top: H * (0.02 + Math.random() * 0.25), burst: -1 });
    requestAnimationFrame(function frame(now) {   // (next frame: open() marks the card shown just after go(0))
      if (!wrap.classList.contains('shown') || k !== 0) { fz = null; c.clearRect(0, 0, cv.width, cv.height); return; }
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      size();
      const m = mouth, u = Math.max(.6, Math.min(1.6, H / 220));
      if (fz.gush) {   // the pop: a fan of bubbles out of the neck
        fz.gush = false;
        for (let i = 0; i < 46; i++) { const a = -Math.PI / 2 + 0.35 + (Math.random() - .5) * 1.9, v = (90 + Math.random() * 260) * u; add(m.x, m.y, Math.cos(a) * v, Math.sin(a) * v, (1.5 + Math.random() * 5.5) * u); }
      }
      // a steady stream from the neck…
      acc += dt * 22;
      while (acc > 1) { acc--; add(m.x + (Math.random() - .5) * 4 * u, m.y, (8 + Math.random() * 26) * u, -(30 + Math.random() * 70) * u, (1 + Math.random() * 3.6) * u); }
      // …and bubbles rising from the bottom of the picture, more and more until it's full of them
      amb += dt * Math.min(16, 3 + t * 3);
      while (amb > 1) { amb--; add(Math.random() * W, H + 10, (Math.random() - .5) * 10, -(40 + Math.random() * 110) * u, (1 + Math.random() * 4.5) * u); }
      c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      // a warm glow at the neck, like the opening's golden wash
      const g = c.createRadialGradient(m.x, m.y, 0, m.x, m.y, Math.max(W, H) * .55);
      const glow = .16 + .05 * Math.sin(t * 2.2);
      g.addColorStop(0, `rgba(248,222,140,${glow})`); g.addColorStop(1, 'rgba(226,169,42,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = B.length - 1; i >= 0; i--) {
        const b = B[i];
        if (b.burst < 0) {
          b.vx *= 1 - 1.6 * dt; b.vy = b.vy * (1 - 1.2 * dt) - 55 * u * dt; b.ph += dt * 3;
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.y < b.top) b.burst = 0;
        } else b.burst += dt / .25;
        const bx = b.x + Math.sin(b.ph) * 4 * u;
        if (b.burst < 0) {
          c.strokeStyle = 'rgba(255,246,214,.85)'; c.lineWidth = 1.2;
          c.beginPath(); c.arc(bx, b.y, b.r, 0, 7); c.stroke();
          c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(bx - b.r * .35, b.y - b.r * .35, b.r * .3, 0, 7); c.fill();
        } else if (b.burst < 1) {   // the burst: a ring that widens and fades, and a few droplets
          const p = b.burst;
          c.strokeStyle = `rgba(255,246,214,${.85 * (1 - p)})`; c.lineWidth = 1;
          c.beginPath(); c.arc(bx, b.y, b.r * (1 + p * 1.2), 0, 7); c.stroke();
          c.fillStyle = `rgba(255,246,214,${1 - p})`;
          for (let j = 0; j < 4; j++) { const a = j * 1.571 + b.ph; c.beginPath(); c.arc(bx + Math.cos(a) * b.r * (1.3 + p * 1.5), b.y + Math.sin(a) * b.r * (1.3 + p * 1.5), 1, 0, 7); c.fill(); }
        } else B.splice(i, 1);
      }
      requestAnimationFrame(frame);
    });
  }
  // from: a rect on screen (the bottle that popped), so the card grows out of it
  function open(from) {
    if (!wrap) build();
    const card = wrap.querySelector('.guide-card');
    go(0);
    wrap.classList.add('active');   // laid out now, so the card's size is known
    if (from) {
      const cr = card.getBoundingClientRect();   // (the scale transform keeps its centre, so the box's centre is the card's)
      const cx = from.left + from.width / 2, cy = from.top + from.height / 2;
      card.style.transformOrigin = `${cx - (cr.left + cr.width / 2) + card.offsetWidth / 2}px ${cy - (cr.top + cr.height / 2) + card.offsetHeight / 2}px`;
    } else card.style.transformOrigin = '';
    void card.offsetWidth;   // commit the starting scale, then let it grow
    wrap.classList.add('shown');
    wrap.querySelector('.next').focus({ preventScroll: true });
  }
  function close() {
    if (!wrap) return;
    wrap.classList.remove('shown');
    setTimeout(() => wrap.classList.remove('active'), 350);
  }

  /* ---------- the pop: cork, foam and bubbles that burst, over everything ---------- */
  // (x, y) = the bottle's mouth on screen (css px); s = scale (1 = the floating bottle, ~.35 = the little ? one)
  function pop(x, y, s, then) {
    SFX.init(); SFX.pop(); SFX.fizz(s > .6 ? 2.2 : 1.2, s > .6 ? 0.14 : 0.08);
    if (navigator.vibrate) navigator.vibrate(s > .6 ? [40, 30, 80] : 25);
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const cv = el('canvas', 'guide-pop'); cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    document.body.append(cv);
    const c = cv.getContext('2d'); c.scale(dpr, dpr);
    const N = Math.round(26 + 50 * s);
    const B = Array.from({ length: N }, () => {
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = (120 + Math.random() * 520) * (0.55 + s * .6);
      return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (3 + Math.random() * 11) * (0.6 + s * .5), life: .5 + Math.random() * 1.1, ph: Math.random() * 6 };
    });
    const F = Array.from({ length: Math.round(30 * s) + 6 }, () => ({ vx: (Math.random() - .5) * 260 * s, vy: (-300 - Math.random() * 500) * s, r: (2 + Math.random() * 5) * s + 1 }));
    let t = 0, last = performance.now();
    // on the clock, not the frames: the guide opens and the canvas goes even when animation frames are throttled
    setTimeout(() => then && then(), s > .6 ? 500 : 250);
    setTimeout(() => { t = 99; cv.remove(); }, 2600);
    (function frame(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
      c.clearRect(0, 0, innerWidth, innerHeight);
      // the cork
      if (t < 1.4) drawCork(c, x + t * 240 * s + t * 30, y - t * 900 * s + t * t * 1100 * s, .9 * s + .15, t * 10);
      // foam from the neck
      c.fillStyle = 'rgba(255,248,225,.9)';
      for (const f of F) { const fx = x + f.vx * t, fy = y + f.vy * t + 900 * s * t * t; if (t < .9) { c.globalAlpha = 1 - t / .9; c.beginPath(); c.arc(fx, fy, f.r, 0, 7); c.fill(); } }
      c.globalAlpha = 1;
      // bubbles fly out, slow down, drift up and burst (a ring that widens and fades)
      for (const b of B) {
        if (b.done) continue;
        b.vx *= 1 - 2.2 * dt; b.vy = b.vy * (1 - 2.2 * dt) - 60 * dt; b.ph += dt * 4;
        b.x += b.vx * dt; b.y += b.vy * dt;
        const bx = b.x + Math.sin(b.ph) * 3;
        if (t < b.life) {
          c.strokeStyle = 'rgba(255,246,214,.9)'; c.lineWidth = 1.4;
          c.beginPath(); c.arc(bx, b.y, b.r, 0, 7); c.stroke();
          c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(bx - b.r * .35, b.y - b.r * .35, b.r * .3, 0, 7); c.fill();
        } else {
          const p = (t - b.life) / .22;
          if (p >= 1) { b.done = true; continue; }
          c.strokeStyle = `rgba(255,246,214,${.9 * (1 - p)})`; c.lineWidth = 1.2;
          c.beginPath(); c.arc(bx, b.y, b.r * (1 + p * 1.2), 0, 7); c.stroke();
          for (let i = 0; i < 5; i++) { const a = i * 1.257 + b.ph; c.beginPath(); c.arc(bx + Math.cos(a) * b.r * (1.3 + p * 1.6), b.y + Math.sin(a) * b.r * (1.3 + p * 1.6), 1.3, 0, 7); c.fillStyle = `rgba(255,246,214,${1 - p})`; c.fill(); }
        }
      }
      if (t < 2.2) requestAnimationFrame(frame); else cv.remove();
    })(last);
  }

  /* ---------- the floating bottle beside S & J, the first time the menu shows ---------- */
  let fb = null;
  function floatBottle() {
    if (fb || !document.querySelector('#menu.active')) return;
    const box = el('div', 'guide-float'); box.setAttribute('role', 'button'); box.setAttribute('aria-label', 'Débouchez-moi · uncork me: how this app works'); box.tabIndex = 0;
    const cv = el('canvas', 'guide-float-cv'); cv.width = 600; cv.height = 800;
    // v1.147 (the user, 15 Dec): no « Tap ×4 » label any more ("let the user figure it out"); instead a finger points
    // at the bottle for ~2 s once it has floated in, then fades away for good (CSS .guide-finger)
    const finger = el('span', 'guide-finger', '👈'); finger.setAttribute('aria-hidden', 'true');
    finger.addEventListener('animationend', () => finger.remove());
    box.append(cv, finger);
    document.querySelector('#menu').append(box);
    const base = makeOpenBottle(), x = cv.getContext('2d');
    let taps = 0, lift = 0, target = 0, gone = false;
    const draw = () => {
      x.clearRect(0, 0, 600, 800); x.drawImage(base, 0, 0);
      if (gone) return;
      x.save(); x.beginPath(); x.rect(0, 0, 600, CORK.lip + 2); x.clip(); drawCork(x, CORK.x, CORK.y - lift, CORK.s, 0); x.restore();
    };
    draw();
    (function ease() { if (gone) return; if (Math.abs(lift - target) > .05) { lift += (target - lift) * .12; draw(); } requestAnimationFrame(ease); })();
    fb = { box, place: () => placeFloat(box) };
    fb.place();
    requestAnimationFrame(() => box.classList.add('in'));
    const tap = e => {
      e.stopPropagation(); if (gone) return;
      SFX.init(); taps++;
      cv.classList.remove('tap1', 'tap2', 'tap3'); void cv.offsetWidth;
      if (taps < 4) {
        cv.classList.add('tap' + taps); target = [0, 3, 7, 13][taps];
        SFX.tick(0.08 + taps * 0.05); SFX.hiss(taps); if (navigator.vibrate) navigator.vibrate(12 * taps);
        return;
      }
      gone = true; draw();
      const r = cv.getBoundingClientRect();
      try { localStorage.setItem(SEEN, '1'); } catch { }
      pop(r.left + r.width * CORK.x / 600, r.top + r.height * (CORK.y - lift) / 800, 1, () => open(r));
      box.classList.add('out'); setTimeout(() => { box.remove(); fb = null; }, 700);
    };
    box.addEventListener('pointerdown', tap);
    box.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(e); } });
  }
  /* Where S & J stand in the menu's scene (intro.js shot 16 'toast': centred at x 560 of the 1600×900 frame, feet at Y,
     h tall), turned into screen px with the same fill as main.js; the bottle floats at their shoulder height to their right,
     its height ~ a fifth of theirs (a touch bigger than true scale, so a finger can find it). If the menu's title is in
     the way it drifts further right, and it never goes under the top buttons or the cards. */
  function placeFloat(box) {
    const st = document.querySelector('#stage'), cw = st.clientWidth || innerWidth, ch = st.clientHeight || innerHeight;
    const sc = cw / ch >= W / H ? cw / W : Math.min(ch / H, (cw / W) * 1.25), spare = ch - H * sc;
    const fy = spare >= 0 ? 0.5 : 0.95, top = Math.max(0, -spare * fy / sc), bottom = Math.min(H, top + ch / sc);
    const room = bottom - top, Y = Math.min(860, bottom - 40), h = Math.min(760, room - 50);
    const w = A.cheers ? A.cheers.width * h / A.cheers.height : h * .75;
    const X = v => (cw - W * sc) / 2 + v * sc, Yp = v => spare * fy + v * sc;
    const bh = Math.max(64, h * 0.21 * sc), bw = bh * 600 / 800 * 0.62;   // the canvas is 600×800 but the bottle itself is narrower
    let cx = X(560 + w * 0.42 + h * 0.12), cy = Yp(Y - h + 30 + h * 0.3);
    const cards = document.querySelector('.menu-cards')?.getBoundingClientRect();
    // the words themselves, not their full-width boxes
    const ink = e => { if (e.matches('.round')) return e.getBoundingClientRect(); const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
    const avoid = [...document.querySelectorAll('.menu-head .eyebrow, .menu-head h1, .menu-head .replay-btn, .menu-head .sub, .round.follow-btn, .round.photo-btn, .round.menu-sound, .round.guide-btn')].map(ink).filter(r => r.width);
    const hit = (x, y) => avoid.some(r => x + bw / 2 > r.left - 6 && x - bw / 2 < r.right + 6 && y + bh / 2 > r.top - 6 && y - bh / 2 < r.bottom + 6);
    // keep clear of the cards and the screen edges, then take the clear spot nearest to that first choice
    const yMax = (cards ? cards.top - 8 : ch - 8) - bh / 2, yMin = bh / 2 + 8, xMax = cw - bw / 2 - 8;
    cy = Math.min(yMax, Math.max(yMin, cy)); cx = Math.min(xMax, cx);
    if (hit(cx, cy)) {
      let best = null;
      for (let y = yMin; y <= yMax; y += 6) for (let x = Math.max(bw / 2 + 8, cx - 60); x <= xMax; x += 6) {
        if (hit(x, y)) continue;
        const d = Math.hypot((x - cx) * 0.8, y - cy);
        if (!best || d < best.d) best = { x, y, d };
      }
      if (best) { cx = best.x; cy = best.y; }
    }
    box.style.cssText = `left:${cx - bh * 0.375}px; top:${cy - bh / 2}px; width:${bh * 0.75}px; height:${bh}px;`;
  }
  addEventListener('resize', () => fb && setTimeout(fb.place, 60));

  // the menu came up: float the bottle the first time
  function menuShown() {
    let seen = false; try { seen = localStorage.getItem(SEEN) === '1'; } catch { }
    if (!seen) setTimeout(floatBottle, 1400);   // after the menu has faded in
  }

  /* ---------- the little ? bottle beside the ✉: one tap ---------- */
  function setupButton() {
    const b = document.querySelector('.guide-btn');
    if (!b) return;
    b.innerHTML = `${Bottle.corked('guide-btn-ico', false)}<b class="guide-q">?</b>`;   // v1.82: no « still corked » tooltip: the guide is always open
    b.addEventListener('click', e => {
      e.stopPropagation();
      const r = b.getBoundingClientRect();
      b.classList.add('popped'); setTimeout(() => b.classList.remove('popped'), 900);
      pop(r.left + r.width / 2, r.top + 4, .35, () => open(r));
    });
  }

  return { open, close, menuShown, setupButton, floatBottle, SEEN };
})();
