/* « Le cadeau » (v1.121, Batch 4): each week's secret (weeks 1–25; week 0 is the bottle and the film) arrives as a gift box.
   The user's choices (14 Dec 2026):
   - shown in place of the Veuve bottle on any visit from the reveal day on, until that week's box has been opened once on
     this device; the email's link (?cadeau=N) opens it too, on any device
   - several waiting: a stack, oldest first; one tap opens the front box, « Cadeau suivant » brings the next one forward,
     and after the last one a button goes to « Cette semaine »
   - the Friday email is now a teaser and one button, no secret in it (mailer/send.mjs)
   - in the « Le secret » column, tapping a secret plays its box again
   SECRECY: the secrets come only from Firestore (champagneTrip_weeks, refused before their date: Weekly.rowsNow), never
   from this file. ?cadeau=demo plays two made-up secrets for testing.
   The box: painted pictures (images/gift/gift_body.png + gift_lid.png, ART_PROMPTS_v2 § GB) when they exist, else the
   same box drawn in code. Either way the lid is its own layer, so it can fly off. */
'use strict';

const Gift = (() => {
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nb = s => s.replace(/ ([!?:;»])/g, ' $1').replace(/« /g, '« ');
  const PREVIEW = new URLSearchParams(location.search).has('preview');
  const KEY = 'gift.opened';
  const opened = () => { try { return new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { return new Set(); } };
  const markOpened = w => { if (PREVIEW) return; const s = opened(); s.add(w); try { localStorage.setItem(KEY, JSON.stringify([...s])); } catch { } };

  const DEMO = [
    { week: 3, demo: true, reveal: 'Démo · un faux secret pour tester la boîte (a made-up secret, to test the box)' },
    { week: 4, demo: true, reveal: 'Démo · un deuxième faux secret (a second made-up one)' },
  ];

  /* The boxes waiting: every uncorked week (1–25) with a secret, not opened on this device, oldest first.
     want = the ?cadeau value: 'demo', a week number (that week even if it was opened already), or '' / null. */
  async function pending(want) {
    if (want === 'demo') return DEMO.slice();
    let rows = [];
    try { rows = await Promise.race([Weekly.rowsNow(), new Promise(r => setTimeout(() => r([]), 6000))]); } catch { rows = []; }
    const done = opened(), n = want != null && want !== '' && !isNaN(+want) ? +want : null;
    return rows.filter(r => r.week >= 1 && r.reveal && (!done.has(r.week) || r.week === n)).sort((a, b) => a.week - b.week);
  }

  /* ---------- the box ---------- */
  // painted layers if present (checked once), else SVG. Both are drawn in a 400 × 400 box, the lid's bottom edge at y 170.
  // The painted layers (14 Dec 2026, Gemini GB1 + GB2, cut by tools/gift_layers.ps1: both 800 × 800, the same frame;
  // the lid's lower edge at y 402). Loaded once; if either fails, the drawn box below stands in.
  const ART = { body: 'gift/gift_body.png', lid: 'gift/gift_lid.png' };
  let painted = null;
  async function checkPainted() {
    if (painted !== null) return painted;
    const ok = src => new Promise(r => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = assetUrl('images/' + src); });
    painted = (await Promise.all([ok(ART.body), ok(ART.lid)])).every(Boolean);
    return painted;
  }
  const svgBody = `<svg viewBox="0 0 400 400" class="gift-body" aria-hidden="true">
    <defs>
      <linearGradient id="gb-o" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C96A00"/><stop offset=".45" stop-color="#F2A900"/><stop offset="1" stop-color="#B85F00"/></linearGradient>
      <linearGradient id="gb-p" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C9708A"/><stop offset=".5" stop-color="#F4B6C8"/><stop offset="1" stop-color="#C06A84"/></linearGradient>
      <radialGradient id="gb-in" cx=".5" cy=".1" r=".9"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".5" stop-color="#F2C14E"/><stop offset="1" stop-color="#8A5200"/></radialGradient>
    </defs>
    <ellipse cx="200" cy="378" rx="150" ry="14" fill="rgba(0,0,0,.45)"/>
    <path d="M78 176 H322 V196 H78 Z" fill="url(#gb-in)" class="gift-inside"/>
    <rect x="70" y="180" width="260" height="190" rx="8" fill="url(#gb-o)"/>
    <rect x="70" y="180" width="260" height="190" rx="8" fill="none" stroke="#7A3F00" stroke-opacity=".35" stroke-width="2"/>
    <g fill="#FFF2C9" opacity=".55"><circle cx="110" cy="230" r="2.5"/><circle cx="290" cy="300" r="2"/><circle cx="130" cy="330" r="1.8"/><circle cx="300" cy="220" r="2.2"/><circle cx="250" cy="345" r="1.6"/></g>
    <rect x="182" y="180" width="36" height="190" fill="url(#gb-p)"/>
    <rect x="70" y="180" width="260" height="10" fill="#000" opacity=".12"/>
  </svg>`;
  const svgLid = `<svg viewBox="0 0 400 400" class="gift-lid" aria-hidden="true">
    <defs>
      <linearGradient id="gl-o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFC233"/><stop offset="1" stop-color="#D98200"/></linearGradient>
      <linearGradient id="gl-p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7C4D3"/><stop offset="1" stop-color="#C9708A"/></linearGradient>
    </defs>
    <g class="gift-bow">
      <path d="M200 128 C150 70 98 92 120 124 C134 144 176 138 200 128 Z" fill="url(#gl-p)" stroke="#9E4F68" stroke-width="2"/>
      <path d="M200 128 C250 70 302 92 280 124 C266 144 224 138 200 128 Z" fill="url(#gl-p)" stroke="#9E4F68" stroke-width="2"/>
      <path d="M192 134 L170 176 L184 172 L196 140 Z M208 134 L230 176 L216 172 L204 140 Z" fill="#D98BA2"/>
      <ellipse cx="200" cy="130" rx="15" ry="13" fill="#E89AB2" stroke="#9E4F68" stroke-width="2"/>
    </g>
    <rect x="58" y="134" width="284" height="40" rx="7" fill="url(#gl-o)"/>
    <rect x="58" y="134" width="284" height="40" rx="7" fill="none" stroke="#7A3F00" stroke-opacity=".35" stroke-width="2"/>
    <rect x="180" y="134" width="40" height="40" fill="url(#gl-p)"/>
    <rect x="58" y="134" width="284" height="8" rx="4" fill="#FFF0B8" opacity=".35"/>
  </svg>`;
  const boxHTML = () => painted
    ? `<img class="gift-body" src="${assetUrl('images/' + ART.body)}" alt=""><img class="gift-lid" src="${assetUrl('images/' + ART.lid)}" alt="">`
    : svgBody + svgLid;

  /* ---------- the screen ---------- */
  let root = null;
  function ensure() {
    if (root) return root;
    root = el('section', 'screen gift-screen'); root.id = 'gift-screen'; root.setAttribute('aria-label', 'Le cadeau de la semaine');
    document.body.append(root);
    return root;
  }

  /* gold bubbles and confetti out of the box, on a canvas over the stage */
  function burst(stage, from) {
    const c = el('canvas', 'gift-burst'); stage.append(c);
    const dpr = Math.min(2, devicePixelRatio || 1), r = stage.getBoundingClientRect();
    c.width = r.width * dpr; c.height = r.height * dpr;
    const x = c.getContext('2d'), ox = (from.x - r.left) * dpr, oy = (from.y - r.top) * dpr;
    const COL = ['#F2A900', '#FFD36B', '#F4B6C8', '#E07B00', '#2F6B45', '#FBF5E9'];
    const P = [];
    for (let i = 0; i < 140; i++) {
      const a = -Math.PI / 2 + (Math.random() - .5) * 1.9, v = (420 + Math.random() * 760) * dpr, bub = Math.random() < .45;
      P.push({ x: ox + (Math.random() - .5) * 120 * dpr, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, bub, r: (bub ? 3 + Math.random() * 9 : 4 + Math.random() * 5) * dpr,
        c: COL[i % COL.length], rot: Math.random() * 6, vr: (Math.random() - .5) * 12, age: 0, life: 1.6 + Math.random() * 1.4 });
    }
    let last = performance.now();
    (function frame(now) {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      x.clearRect(0, 0, c.width, c.height);
      let alive = 0;
      for (const p of P) {
        p.age += dt; if (p.age > p.life) continue; alive++;
        p.vy += (p.bub ? -260 : 900) * dpr * dt * (p.bub ? .3 : 1); p.vx *= .985; p.vy *= p.bub ? .97 : .99;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        x.globalAlpha = Math.min(1, (p.life - p.age) / .5);
        if (p.bub) {
          x.strokeStyle = 'rgba(255,246,214,.9)'; x.lineWidth = 1.4 * dpr; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.stroke();
          x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(p.x - p.r * .35, p.y - p.r * .35, p.r * .28, 0, 6.283); x.fill();
        } else {
          x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.fillStyle = p.c; x.fillRect(-p.r, -p.r * .45, p.r * 2, p.r * .9); x.restore();
        }
      }
      x.globalAlpha = 1;
      if (alive) requestAnimationFrame(frame); else c.remove();
    })(last);
  }

  /* One run: queue = rows to open, in order. opts.end = { label, fn } for the last button; opts.overlay = over another
     page (the replay from « Le secret »). */
  async function run(queue, opts) {
    await checkPainted();
    const host = opts.overlay ? el('div', 'gift-screen gift-overlay') : ensure();
    if (opts.overlay) document.body.append(host);
    host.innerHTML = '';
    host.classList.add('active');
    requestAnimationFrame(() => host.classList.add('shown'));
    const stage = el('div', 'gift-stage');
    const head = el('p', 'gift-head');
    const pile = el('div', 'gift-pile');
    const hint = el('p', 'gift-hint', 'Touchez le cadeau · <i>tap the gift</i>');
    const card = el('div', 'gift-card'); card.hidden = true;
    const actions = el('div', 'gift-actions');
    stage.append(head, pile, card, hint, actions);
    host.append(stage);

    let i = 0, busy = false;
    function lay() {
      const left = queue.length - i;
      head.innerHTML = left > 1 ? `${left} cadeaux vous attendent 🎁 <i>· ${left} gifts are waiting</i>` : opts.overlay ? `Semaine ${queue[i].week} 🎁` : 'Un cadeau pour vous 🎁 <i>· a gift for you</i>';
      pile.innerHTML = '';
      // up to two boxes peek out behind the front one
      for (let k = Math.min(left, 3) - 1; k >= 0; k--) {
        const b = el('div', `gift-box${k === 0 ? ' front' : ' behind b' + k}`, boxHTML());
        if (k === 0) { b.tabIndex = 0; b.setAttribute('role', 'button'); b.setAttribute('aria-label', `Ouvrir le cadeau de la semaine ${queue[i].week} · open the gift`); }
        pile.append(b);
      }
      card.hidden = true; card.className = 'gift-card'; actions.innerHTML = ''; hint.hidden = false;
      const front = pile.querySelector('.front');
      front.onclick = open; front.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
    }
    function open() {
      if (busy) return; busy = true;
      if (typeof SFX !== 'undefined') { SFX.init(); try { SFX.pop(); SFX.fizz(2.4, .15); } catch { } }
      if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
      const row = queue[i], front = pile.querySelector('.front');
      if (!opts.overlay && !row.demo) markOpened(row.week);
      hint.hidden = true;
      front.classList.add('opening');   // CSS: the shake, the bow untying, the lid flying off, the glow inside
      pile.querySelectorAll('.behind').forEach(b => b.classList.add('dim'));
      setTimeout(() => {
        const r = front.getBoundingClientRect();
        burst(stage, { x: r.left + r.width / 2, y: r.top + r.height * .45 });
      }, 520);
      card.innerHTML = `<p class="gift-eyebrow">Semaine ${row.week} · le secret de la semaine</p><p class="gift-secret">${esc(nb(row.reveal))}</p>`;
      setTimeout(() => { card.hidden = false; card.classList.add('rise'); }, 650);
      setTimeout(() => {
        busy = false;
        actions.innerHTML = '';
        if (i < queue.length - 1) {
          const n = el('button', 'btn', 'Cadeau suivant › <small>· next gift</small>');
          n.onclick = () => { i++; lay(); };
          actions.append(n);
        } else {
          const b = el('button', 'btn', opts.end.label);
          b.onclick = () => { host.classList.remove('shown'); setTimeout(() => { host.classList.remove('active'); if (opts.overlay) host.remove(); }, 400); opts.end.fn(); };
          actions.append(b);
        }
        actions.querySelector('button').focus();
      }, 1900);
    }
    lay();
  }

  // from the boot: the boxes waiting, then « Cette semaine »
  const play = (queue, done) => run(queue, { end: { label: 'Cette semaine › <small>· this week</small>', fn: done } });
  // from the « Le secret » column: one box again, over the table
  const replay = row => run([row], { overlay: true, end: { label: '← Cette semaine <small>· back</small>', fn: () => {} } });

  // the closed box, for the guide's slide (help.js); the drawn one (the guide never waits for pictures)
  // the painted layers (an <img> that fails just shows nothing behind the other, so no wait is needed)
  const mini = () => `<div class="gift-mini" aria-hidden="true"><img src="${assetUrl('images/' + ART.body)}" alt=""><img src="${assetUrl('images/' + ART.lid)}" alt=""></div>`;
  return { pending, play, replay, opened, mini };
})();
