/* « Cette semaine » (v1.65): the week-by-week table. Plan: reveal_app/ROLLOUT_PLAN.md (the source of the rows).
   - Week 0 = Christmas Day (Fri 25 Dec 2026) … week 25 = Fri 18 June 2027. A row "uncorks" on its Friday at 7 am Toronto,
     the hour of the weekly email.
   - SECRECY: the rows live in Firestore (champagneTrip_weeks, filled by reveal_app/tools/seed_weeks.js) and the rule
     refuses a row before its date. Nothing here names a reveal: a locked row is only its number, its date, a corked
     bottle and "coming soon!".
   - ?preview: Jamie's date picker (the map's secret key, saved on this device) shows the rows as of any Friday. */
'use strict';

/* ---------- the uncork imagery, used across the app (the user, 3 Dec: "use uncork metaphor and imagery throughout"):
   locked = a bottle standing upright with its cork and wire cage; uncorked = the same bottle tipped over, no cork,
   bubbles rising from its neck in a loop and a little foam at the lip. Both in the Veuve Clicquot palette. ---------- */
const Bottle = (() => {
  // the painted Veuve bottle from the menu's bistro table (reveal_app/tools/make_bottle_icons.ps1), 65×200 px; drawn here
  // at 13×40 units: corked = foil cap on, upright; open = foil torn off, glass lip, tipped 30° with foam and bubbles
  const img = f => `<image href="${assetUrl('images/' + f)}" x="0" y="0" width="13" height="40"/>`;
  const corked = (cls = '') => `<svg class="bottle-ico corked ${cls}" viewBox="-1 -1 15 42" aria-label="bouchée · still corked"><title>Still corked · coming soon</title>${img('props/bottle_corked.png')}</svg>`;
  // the mouth (6.5, 1) turns about the base (6.5, 40) by 30°: it lands at (26, 6.2)
  const open = (cls = '') => `<svg class="bottle-ico open ${cls}" viewBox="-3 -14 36 56" aria-label="débouchée · uncorked"><title>Uncorked!</title>
    <g transform="rotate(30 6.5 40)">${img('props/bottle_open.png')}</g>
    <circle cx="26.6" cy="5" r="1.6" fill="#FBF5E9" opacity=".95"/><circle cx="25" cy="5.8" r="1.1" fill="#FBF5E9" opacity=".85"/><circle cx="28" cy="6.2" r=".9" fill="#FBF5E9" opacity=".8"/>
    <g transform="rotate(-75 27 38)"><path d="M25.2 38.5h3.6l-.25-4.6c0-.4-.3-.7-.7-.7h-1.7c-.4 0-.7.3-.7.7Z" fill="#d8b98a" stroke="#8a6a3a" stroke-width=".4"/><path d="M25 37.4h4" stroke="#E8C872" stroke-width=".5"/></g>
    <g class="bubbles"><circle class="bub b1" cx="26.5" cy="3" r="1.5"/><circle class="bub b2" cx="28" cy="3" r="1"/><circle class="bub b3" cx="25.2" cy="3" r="1.2"/><circle class="bub b4" cx="27.2" cy="3" r=".8"/><circle class="bub b5" cx="29" cy="3" r="1.1"/></g></svg>`;
  return { corked, open };
})();

const Weekly = (() => {
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const nb = s => s.replace(/ ([!?:;»])/g, ' $1').replace(/« /g, '« ');
  const PREVIEW = new URLSearchParams(location.search).has('preview');
  const WEEKS = 25, WEEK0 = Date.UTC(2026, 11, 25);

  // Friday of week n, 7:00 in Toronto (EST −5 until 14 Mar 2027, then EDT −4): the same as the seed script
  const fridayIso = n => new Date(WEEK0 + n * 7 * 864e5).toISOString().slice(0, 10);
  const unlockOf = n => { const d = fridayIso(n); return +new Date(`${d}T07:00:00${d < '2027-03-14' ? '-05:00' : '-04:00'}`); };
  const fmt = n => new Date(fridayIso(n) + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  const ms = t => t?.toMillis ? t.toMillis() : +new Date(t);
  function current(at = Date.now()) { let n = -1; for (let i = 0; i <= WEEKS; i++) if (unlockOf(i) <= at) n = i; return n; }

  const corked = Bottle.corked(), open = Bottle.open();

  /* ---------- the rows: Firestore (date-locked), or the preview copy ---------- */
  // dev: ?semaine&preview&asof=2027-02-27 draws the bottles as of that day (display only: Firestore still sends only what's
  // really uncorked, so it can't show a secret early)
  const ASOF = PREVIEW && new URLSearchParams(location.search).get('asof');   // only with ?preview: the lesson links follow it
  let page = null, rows = {}, all = null, asOf = ASOF ? +new Date(ASOF + 'T23:00:00') : Date.now(), err = '', birdsWas = 0;
  async function load() {
    err = '';
    try {
      const { fs, db } = await TripMap.initDb();
      const pkey = TripMap.previewKey();
      if (PREVIEW && pkey) {
        all = (await fs.getDocs(fs.collection(db, 'champagneTrip_preview', pkey, 'weeks'))).docs.map(d => d.data());
        if (!all.length) err = 'empty';
      } else {
        const now = fs.Timestamp.fromMillis(Date.now() - 120000);   // a little behind the server clock, so the rule accepts it
        all = (await fs.getDocs(fs.query(fs.collection(db, 'champagneTrip_weeks'), fs.where('unlock', '<=', now)))).docs.map(d => d.data());
      }
    } catch (e) { all = []; err = e.code === 'permission-denied' ? 'rules' : 'offline'; }
    rows = {}; for (const r of all) if (ms(r.unlock) <= asOf) rows[r.week] = r;
  }

  /* ---------- the screen ---------- */
  function ensure() { if (page) return; page = el('section', 'screen weekly'); page.id = 'weekly'; page.setAttribute('aria-label', 'Cette semaine'); document.body.append(page); }
  function close() {
    if (birdsWas) { SFX.birds(true, birdsWas); birdsWas = 0; }
    page.classList.remove('shown'); setTimeout(() => page.classList.remove('active'), 400);
    document.dispatchEvent(new Event('lessonclosed'));   // main.js refreshes the menu
  }
  function leaveTo(fn) { page.classList.remove('shown', 'active'); if (birdsWas) { SFX.birds(true, birdsWas); birdsWas = 0; } fn(); }

  function cellLinks(r) {
    const L = r.lesson >= 0 && typeof Lessons !== 'undefined' ? Lessons.byWeek(r.lesson) : null;
    const lesson = r.lesson >= 0 ? `<button class="wk-link" data-go="lesson" data-id="${r.lesson}">🇫🇷 Leçon ${r.lesson}<br><i>${esc(nb(L ? L.titleFr : r.lessonTitle))}</i></button>` : '';
    const ch = r.history && typeof HISTORY !== 'undefined' ? HISTORY.find(c => c.id === r.history) : null;
    const hist = r.history ? `<button class="wk-link" data-go="history" data-id="${esc(r.history)}">🍇 <i>${esc(ch ? ch.en.title : r.historyTitle)}</i></button>` : '';
    const carte = (r.pins || []).map(p => `<button class="wk-link" data-go="pin" data-id="${esc(p.id)}">📍 ${esc(p.name)}</button>`).join('');
    return { reveal: r.reveal ? `<span class="wk-reveal">${esc(r.reveal)}</span>` : '', lesson, hist, carte };
  }
  const COLS = [['reveal', 'Le secret', 'the reveal'], ['lesson', 'Leçon de français', ''], ['hist', 'La Champagne', ''], ['carte', 'La carte', '']];

  function draw() {
    if (!page) return;
    page.innerHTML = '';
    const h = el('header', 'lesson-head', `<button class="round home" aria-label="Menu" title="Menu · back">⌂</button><span class="lesson-title">Cette semaine · <i>week by week</i></span>`);
    h.querySelector('.home').onclick = close;
    page.append(h);
    const wrap = el('div', 'wk-list');
    const bar = dateBar(); if (bar) wrap.append(bar);
    const n = current(asOf);
    wrap.append(el('p', 'wk-intro', n < 0
      ? 'Every Friday a new week is <b>uncorked</b> 🍾. The first one pops on Christmas Day.'
      : `Every Friday a new week is <b>uncorked</b> 🍾. Tap anything to go straight to it.`));
    if (err === 'offline') wrap.append(el('p', 'wk-note', 'Hors ligne · offline: the uncorked weeks will show when you’re back online.'));
    const t = el('table', 'wk-table');
    t.innerHTML = `<thead><tr><th>Semaine</th>${COLS.map(c => `<th>${c[1]}</th>`).join('')}</tr></thead>`;
    const tb = el('tbody');
    for (let w = 0; w <= WEEKS; w++) {
      const isOpen = unlockOf(w) <= asOf, r = rows[w];
      const tr = el('tr', isOpen ? 'open' : 'locked');
      if (w === n) tr.classList.add('now');
      const wk = `<td class="wk-n">${isOpen ? open : corked}<span><b>${w}</b><small>${fmt(w)}</small></span></td>`;
      if (!isOpen) tr.innerHTML = wk + COLS.map(c => `<td data-h="${c[1]}"><span class="wk-soon">coming soon!</span></td>`).join('');
      else {
        // uncorked but no row (rules not published yet, offline): the lesson is public anyway, the rest waits
        const cells = r ? cellLinks(r) : cellLinks({ lesson: typeof Lessons !== 'undefined' && Lessons.byWeek(w) ? w : -1, pins: [] });
        tr.innerHTML = wk + COLS.map(c => `<td data-h="${c[1]}">${cells[c[0]] || '<span class="wk-none">—</span>'}</td>`).join('');
      }
      tb.append(tr);
    }
    t.append(tb); wrap.append(t);
    t.addEventListener('click', e => {
      const b = e.target.closest('[data-go]'); if (!b) return;
      const id = b.dataset.id;
      if (b.dataset.go === 'lesson') leaveTo(() => Lessons.open(Lessons.byWeek(+id)));
      else if (b.dataset.go === 'history') { const ch = HISTORY.find(c => c.id === id); leaveTo(() => ch ? History.openChapter(ch) : History.openList()); }
      else if (b.dataset.go === 'pin') leaveTo(() => TripMap.openPin(id));
    });
    page.append(wrap);
    requestAnimationFrame(() => wrap.querySelector('tr.now')?.scrollIntoView({ block: 'center' }));
  }

  // ?preview: the 26 Fridays (and today), like the map's date picker
  function dateBar() {
    if (!PREVIEW) return null;
    const bar = el('div', 'map-asof');
    if (!TripMap.previewKey() || err === 'rules') { bar.textContent = '👁 Aperçu: enter the preview key on the map first (?map&preview)'; return bar; }
    if (err === 'empty') { bar.textContent = '👁 Preview copy is empty (run tools/seed_weeks.js)'; return bar; }
    const today = Date.now(), opts = [{ t: today, label: "Aujourd'hui · today" }];
    for (let w = 0; w <= WEEKS; w++) opts.push({ t: unlockOf(w) + 60000, label: `Semaine ${w} · ${fmt(w)}` });
    opts.sort((a, b) => a.t - b.t);
    const near = opts.reduce((b, o) => Math.abs(o.t - asOf) < Math.abs(b.t - asOf) ? o : b, opts[0]);
    bar.innerHTML = `<label>👁 Aperçu au · preview as of <select aria-label="Preview date">${opts.map(o => `<option value="${o.t}"${o === near ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select></label>`;
    bar.querySelector('select').onchange = e => { asOf = +e.target.value; rows = {}; for (const r of all || []) if (ms(r.unlock) <= asOf) rows[r.week] = r; draw(); };
    return bar;
  }

  async function openPage() {
    ensure();
    if (!page.classList.contains('active') && SFX.birdsGap) { birdsWas = SFX.birdsGap; SFX.birds(false); }
    page.classList.add('active'); requestAnimationFrame(() => page.classList.add('shown'));
    draw();
    await load();
    draw();
  }
  function menuLabel() {
    const n = current();
    return n < 0 ? 'First week uncorked on Christmas Day' : n === 0 ? 'Joyeux Noël ! Week 0 is uncorked' : `Week ${n} of ${WEEKS} uncorked`;
  }
  return { open: openPage, menuLabel, current, unlockOf };
})();
