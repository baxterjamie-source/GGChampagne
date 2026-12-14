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
  // v1.82: tip = false for a bottle that is a button of its own (the guide's ?): no « still corked » tooltip on it
  const corked = (cls = '', tip = true) => `<svg class="bottle-ico corked ${cls}" viewBox="-1 -1 15 42" ${tip ? 'aria-label="bouchée · still corked"' : 'aria-hidden="true"'}>${tip ? '<title>Still corked · coming soon</title>' : ''}${img('props/bottle_corked.png')}</svg>`;
  /* v1.82 (the user: "more realistic corks lying below the bottles once uncorked"): the opening's painted cork
     (scenes.js drawCork: the mushroom head, pinched waist, two pale discs), just the cork. Drawn once, 240×360. */
  let corkUrl = null;
  const corkImage = () => {
    if (corkUrl) return corkUrl;
    try {
      const c = document.createElement('canvas'); c.width = 240; c.height = 360;
      const x = c.getContext('2d'), s = 4, ox = 120, oy = 210;   // drawCork's origin is the lip; its head reaches ~48 up
      drawCork(x, ox, oy, s, 0);   // v1.83 (the user: "no wire on the cork - just the cork"): the cage is gone
      corkUrl = c.toDataURL('image/png');
    } catch { corkUrl = ''; }
    return corkUrl;
  };
  // the cork on its side on the ground beside the bottle's base, head away from the bottle, with a soft shadow
  const lyingCork = (cx, cy, w) => {
    const u = corkImage(), h = w * 1.5;
    if (!u) return '';
    return `<ellipse cx="${cx}" cy="${cy + w * .52}" rx="${h * .45}" ry="${w * .16}" fill="rgba(0,0,0,.35)"/>
      <image href="${u}" x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" transform="rotate(84 ${cx} ${cy})"/>`;
  };
  // the mouth (6.5, 1) turns about the base (6.5, 40) by 30°: it lands at (26, 6.2)
  // v1.86: fizz = false leaves out the foam dots and the css bubbles (the guide's Bienvenue bottle animates its own on a canvas)
  const open = (cls = '', fizz = true) => `<svg class="bottle-ico open ${cls}" viewBox="-3 -14 36 56" aria-label="débouchée · uncorked"><title>Uncorked!</title>
    <g transform="rotate(30 6.5 40)">${img('props/bottle_open.png')}</g>
    ${fizz ? '<circle cx="26.6" cy="5" r="1.6" fill="#FBF5E9" opacity=".95"/><circle cx="25" cy="5.8" r="1.1" fill="#FBF5E9" opacity=".85"/><circle cx="28" cy="6.2" r=".9" fill="#FBF5E9" opacity=".8"/>' : ''}
    ${lyingCork(27.5, 37.6, 5.2)}
    ${fizz ? '<g class="bubbles"><circle class="bub b1" cx="26.5" cy="3" r="1.5"/><circle class="bub b2" cx="28" cy="3" r="1"/><circle class="bub b3" cx="25.2" cy="3" r="1.2"/><circle class="bub b4" cx="27.2" cy="3" r=".8"/><circle class="bub b5" cx="29" cy="3" r="1.1"/></g>' : ''}</svg>`;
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
    // v1.73: keep the uncorked rows on this device, so the lists still work offline (on the trip). Only rows Firestore
    // already gave out are kept, so nothing locked is ever stored.
    if (!PREVIEW) {
      if (!err && all.length) try { localStorage.setItem('wk.rows', JSON.stringify(all.map(r => ({ ...r, unlock: ms(r.unlock) })))); } catch { }
      if (err === 'offline') try { all = JSON.parse(localStorage.getItem('wk.rows') || '[]'); } catch { }
    }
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

  /* ---------- three views of the same rows (v1.73) ----------
     'all' = « Cette semaine »; 'lesson' = « Leçon de français »; 'hist' = « La Champagne ». The two category pages take
     each week's item from the SAME row as Cette semaine (r.lesson, r.history, i.e. ROLLOUT_PLAN's table), never from the
     lesson or chapter's own number, so moving things around in the plan moves them on every page at once. */
  const VIEWS = {
    all: { title: 'Cette semaine · <i>week by week</i>' },
    lesson: { title: 'Leçon de français · <i>French lessons</i>', head: 'Leçon de français', item: 'lesson',
      intro: 'A new lesson is <b>uncorked</b> 🍾 every Friday. Press ▶ to start; a gold ✓ marks the ones you’ve finished.',
      // the lesson for week w: the row's, or (no row yet: rules, first visit offline) the lesson numbered w
      of: (r, w) => { const n = r ? r.lesson : (typeof Lessons !== 'undefined' && Lessons.byWeek(w) ? w : -1); return n >= 0 ? n : null; },
      done: n => Lessons.isDone(n), pct: n => Lessons.progressOf(n) },
    hist: { title: 'La Champagne · <i>region &amp; history</i>', head: 'La Champagne', item: 'hist',
      intro: 'Little bites of the region’s story, in English with a <b>FR</b> switch on every page. A new chapter is <b>uncorked</b> 🍾 on its Friday. Press ▶ to read.',
      of: r => r && r.history ? r.history : null,
      done: id => History.isDone(id), pct: id => History.progressOf(id) },
  };
  let view = 'all';

  function cellLinks(r) {
    const L = r.lesson >= 0 && typeof Lessons !== 'undefined' ? Lessons.byWeek(r.lesson) : null;
    const lesson = r.lesson >= 0 ? `<button class="wk-link" data-go="lesson" data-id="${r.lesson}">🇫🇷 Leçon ${r.lesson}<br><i>${esc(nb(L ? L.titleFr : r.lessonTitle))}</i></button>` : '';
    const ch = r.history && typeof HISTORY !== 'undefined' ? HISTORY.find(c => c.id === r.history) : null;
    const hist = r.history ? `<button class="wk-link" data-go="history" data-id="${esc(r.history)}">🍇 <i>${esc(ch ? ch.en.title : r.historyTitle)}</i></button>` : '';
    const carte = (r.pins || []).map(p => `<button class="wk-link" data-go="pin" data-id="${esc(p.id)}">📍 ${esc(p.name)}</button>`).join('');
    // v1.121: from week 1 on, a secret plays its gift box again (gift.js); week 0's is the bottle and the film
    const reveal = !r.reveal ? '' : r.week >= 1 && typeof Gift !== 'undefined'
      ? `<button class="wk-link wk-reveal wk-gift" data-go="gift" data-id="${r.week}" title="Rouvrir le cadeau · open the gift again">🎁 ${esc(r.reveal)}</button>`
      : `<span class="wk-reveal">${esc(r.reveal)}</span>`;
    return { reveal, lesson, hist, carte };
  }
  const COLS = [['reveal', 'Le secret', 'the reveal'], ['lesson', 'Leçon de français', ''], ['hist', 'La Champagne', ''], ['carte', 'La carte', '']];

  // one category row: the item's name, a ▶ to start it, a gold ✓ once it's finished
  // v1.75: a little picture beside each name. Lessons: images/thumbs/lesson_N.jpg, captured from the lesson's opening
  // scene (a missing one just hides). Chapters: the chapter's first painting, or its own `thumb` (v1.105: sg2, whose
  // paintings all sit inside its timeline).
  const thumb = src => src ? `<span class="wk-thumb"><img src="${assetUrl('images/' + src)}" alt="" loading="lazy" onerror="this.parentNode.remove()"></span>` : '';
  function itemCells(V, id, r) {
    if (V.item === 'lesson') {
      const L = Lessons.byWeek(id);
      return { name: `<button class="wk-link wk-item" data-go="lesson" data-id="${id}">${thumb(`thumbs/lesson_${id}.jpg`)}<span>Leçon ${id}<br><i>${esc(nb(L ? L.titleFr : r?.lessonTitle || ''))}</i></span></button>`,
        play: `<button class="wk-play" data-go="lesson" data-id="${id}" aria-label="Commencer la leçon ${id} · start" title="Commencer · start">▶</button>` };
    }
    const ch = typeof HISTORY !== 'undefined' ? HISTORY.find(c => c.id === id) : null;
    const name = ch ? `${ch.icon} ${esc(ch.en.title)}<br><i>${esc(nb(ch.fr.title))}</i>` : `🍇 <i>${esc(r?.historyTitle || id)}</i>`;
    const pic = ch ? ch.thumb || (ch.chunks.find(c => c.paint) || {}).paint : null;
    return { name: `<button class="wk-link wk-item" data-go="history" data-id="${esc(id)}">${thumb(pic)}<span>${name}</span></button>`,
      play: `<button class="wk-play" data-go="history" data-id="${esc(id)}" aria-label="Lire · read" title="Lire · read">▶</button>` };
  }
  const tick = '<span class="wk-done" title="Terminé · completed" aria-label="Terminé · completed">✓</span>';
  // v1.121 (Batch 4): how much of each lesson / chapter is done, a thin line with the percent
  const meter = p => `<span class="wk-meter${p >= 100 ? ' full' : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}" title="${p} % fait · done"><span class="wk-bar"><i style="width:${p}%"></i></span><small>${p} %</small></span>`;

  function draw() {
    if (!page) return;
    const V = VIEWS[view], cat = view !== 'all';
    page.innerHTML = ''; page.dataset.view = view;
    const h = el('header', 'lesson-head', `<button class="round home" aria-label="Menu" title="Menu · back">⌂</button><span class="lesson-title">${V.title}</span>`);
    h.querySelector('.home').onclick = close;
    page.append(h);
    const wrap = el('div', 'wk-list');
    const bar = dateBar(); if (bar) wrap.append(bar);
    const n = current(asOf);
    wrap.append(el('p', 'wk-intro', cat ? V.intro : n < 0
      ? 'Every Friday a new week is <b>uncorked</b> 🍾. The first one pops on Christmas Day.'
      : `Every Friday a new week is <b>uncorked</b> 🍾. Tap anything to go straight to it.`));
    // v1.120: Mes mots + Mes phrases, everything from the lessons uncorked so far (with ?preview: as of the date above)
    if (view === 'lesson' && typeof Lessons !== 'undefined') {
      const tools = el('div', 'wk-tools');
      const lim = PREVIEW ? { asOf } : null;
      for (const [label, fn] of [['📖 Mes mots <small>· all my words</small>', 'openWords'], ['🗣️ Mes phrases <small>· all my phrases</small>', 'openPhrases']]) {
        const b = el('button', 'btn ghost', label);
        b.onclick = () => leaveTo(() => {
          document.addEventListener('lessonclosed', () => openPage('lesson'), { once: true });
          Lessons[fn](lim);
        });
        tools.append(b);
      }
      wrap.append(tools);
    }
    if (err === 'offline') wrap.append(el('p', 'wk-note', 'Hors ligne · offline: the uncorked weeks will show when you’re back online.'));
    const t = el('table', 'wk-table' + (cat ? ' wk-cat' : ''));
    t.innerHTML = cat
      ? `<thead><tr><th>Semaine</th><th>${V.head}</th><th class="wk-c">Commencer</th><th class="wk-c">Terminé</th></tr></thead>`
      : `<thead><tr><th>Semaine</th>${COLS.map(c => `<th>${c[1]}</th>`).join('')}</tr></thead>`;
    const tb = el('tbody');
    for (let w = 0; w <= WEEKS; w++) {
      const isOpen = unlockOf(w) <= asOf, r = rows[w];
      const tr = el('tr', isOpen ? 'open' : 'locked');
      if (w === n) tr.classList.add('now');
      const wk = `<td class="wk-n">${isOpen ? open : corked}<span><b>${w}</b><small>${fmt(w)}</small></span></td>`;
      if (cat) {
        if (!isOpen) tr.innerHTML = wk + `<td data-h="${V.head}"><span class="wk-soon">coming soon!</span></td><td class="wk-c"></td><td class="wk-c"></td>`;
        else {
          const id = V.of(r, w);
          if (id == null) continue;   // an uncorked week with nothing in this category: no row
          const c = itemCells(V, id, r);
          tr.innerHTML = wk + `<td data-h="${V.head}">${c.name}${meter(V.pct(id))}</td><td class="wk-c">${c.play}</td><td class="wk-c">${V.done(id) ? tick : ''}</td>`;
        }
      } else if (!isOpen) tr.innerHTML = wk + COLS.map(c => `<td data-h="${c[1]}"><span class="wk-soon">coming soon!</span></td>`).join('');
      else {
        // uncorked but no row (rules not published yet, offline): the lesson is public anyway, the rest waits
        const cells = r ? cellLinks(r) : cellLinks({ lesson: typeof Lessons !== 'undefined' && Lessons.byWeek(w) ? w : -1, pins: [] });
        tr.innerHTML = wk + COLS.map(c => `<td data-h="${c[1]}">${cells[c[0]] || '<span class="wk-none">—</span>'}</td>`).join('');
      }
      tb.append(tr);
    }
    t.append(tb); wrap.append(t);
    if (view === 'hist') wrap.append(el('p', 'fine-print', '* Not all items here are in the final itinerary, please consult your trip coordinator for details.<br>Tous les lieux présentés ne figurent pas forcément au programme ; veuillez consulter votre organisateur de voyage.'));
    t.addEventListener('click', e => {
      const b = e.target.closest('[data-go]'); if (!b) return;
      const id = b.dataset.id;
      // from a category page, closing the lesson comes back to the list (a chapter's ⌂ already does: History.openList)
      if (b.dataset.go === 'lesson') leaveTo(() => {
        if (cat) document.addEventListener('lessonclosed', () => openPage('lesson'), { once: true });
        Lessons.open(Lessons.byWeek(+id));
      });
      else if (b.dataset.go === 'history') { const ch = HISTORY.find(c => c.id === id); if (ch) leaveTo(() => History.openChapter(ch)); }
      else if (b.dataset.go === 'pin') leaveTo(() => TripMap.openPin(id));
      else if (b.dataset.go === 'gift' && rows[+id]) Gift.replay(rows[+id]);   // over the table, which stays put
    });
    page.append(wrap);
    requestAnimationFrame(() => (wrap.querySelector('tr.now') || (cat ? wrap.querySelector('tr.locked') : null))?.scrollIntoView({ block: 'center' }));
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

  async function openPage(v = 'all') {
    view = VIEWS[v] ? v : 'all';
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
  // v1.121: the uncorked rows, for the gift boxes (gift.js). The same date-locked read as the table (with ?preview: as of
  // the preview date); offline, the rows kept on this device.
  async function rowsNow() { await load(); return Object.values(rows); }
  return { open: openPage, menuLabel, current, unlockOf, rowsNow };
})();
