/* La Champagne: region & history lessons (engine). Content: history_data.js. Plan: reveal_app/MENU_IDEAS.md §1.
   A chapter is a row of small chunks (read / flip / quiz / truth / timeline), stepped with ‹ ›.
   Every chunk opens in English and has its own EN | FR switch (the French gets 🔊 / 🐢 from the lessons' voice).
   Pictures: the photo shows first, then slowly cross-fades to the painted version; a tap fades back (and again). */
'use strict';

const History = (() => {
  const q = s => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const nb = s => s.replace(/ ([!?:;»])/g, ' $1').replace(/« /g, '« ');   // French spacing, never wrapped
  const plain = s => s.replace(/<[^>]+>/g, '');
  const db = {
    get(k, d) { try { const v = localStorage.getItem('hist.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('hist.' + k, JSON.stringify(v)); } catch { } },
  };
  const PAINT_AFTER = 1400;   // ms the photo shows before it starts turning into a painting (the fade itself is CSS, 3.5 s)
  let page = null, C = null, i = 0, paintTimer = 0;

  /* ---------- the weekly Tuesday feature: the newest chapter whose Tuesday has come (all chapters stay open) ---------- */
  function featured() {
    const now = new Date();
    const due = HISTORY.filter(c => new Date(c.feature + 'T00:00:00') <= now);
    return due[due.length - 1] || null;
  }

  /* ---------- shell ---------- */
  function ensurePage() {
    if (page) return page;
    page = el('section', 'screen history');
    page.id = 'history'; page.setAttribute('aria-label', 'La Champagne');
    document.body.append(page);
    return page;
  }
  // the user (1 Dec): no birdsong while reading. Silence it on the way in, and bring it back (at the menu's pace) on the
  // way out; the menu's ♪ preference itself is left alone
  let birdsWas = 0;
  function show() {
    ensurePage();
    if (!page.classList.contains('active') && SFX.birdsGap) { birdsWas = SFX.birdsGap; SFX.birds(false); }
    page.classList.add('active'); requestAnimationFrame(() => page.classList.add('shown'));
  }
  function close() {
    if (birdsWas) { SFX.birds(true, birdsWas); birdsWas = 0; }
    clearTimeout(paintTimer);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    page.classList.remove('shown');
    setTimeout(() => page.classList.remove('active'), 400);
    document.dispatchEvent(new Event('lessonclosed'));   // main.js refreshes the menu (and brings it up after a ?history link)
  }
  // the user's tongue-in-cheek fine print (1 Dec): this is the lay of the land, not the itinerary
  const finePrint = () => el('p', 'fine-print', '* Not all items here are in the final itinerary, please consult your trip coordinator for details.<br>Tous les lieux présentés ne figurent pas forcément au programme ; veuillez consulter votre organisateur de voyage.');
  const head = (title, onHome) => {
    const h = el('header', 'lesson-head', `<button class="round home" aria-label="Menu" title="Menu · back">⌂</button><span class="lesson-title">${title}</span>`);
    h.querySelector('.home').onclick = onHome;
    return h;
  };

  /* ---------- the chapter list ----------
     v1.73: the list is now the « La Champagne » week table in week.js (Weekly.open('hist')), lined up with Cette semaine.
     A chapter's ⌂ and « all chapters » lead back there. The old card list (oldList) is kept but no longer used. */
  function openList() {
    clearTimeout(paintTimer);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    if (page) page.classList.remove('shown', 'active');
    if (birdsWas) { SFX.birds(true, birdsWas); birdsWas = 0; }
    Weekly.open('hist');
  }
  function oldList() {
    ensurePage(); clearTimeout(paintTimer);
    page.innerHTML = '';
    page.append(head('La Champagne · <i>region &amp; history</i>', close));
    const list = el('div', 'hist-list');
    list.append(el('p', 'hist-intro', 'Little bites of the region’s story, in English, with a <b>FR</b> switch on every page. A new one is featured every Tuesday, but they’re all open: read ahead as you like.'));
    const feat = featured(), done = db.get('done', {});
    for (const ch of HISTORY) {
      const b = el('button', 'card hist-card' + (ch === feat ? ' featured' : ''));
      const at = db.get('at.' + ch.id, 0);
      b.innerHTML = `<span class="card-icon">${ch.icon}</span>
        <span class="card-title">${ch.en.title}</span>
        <span class="card-sub"><i>${nb(ch.fr.title)}</i> · ${ch.en.sub}</span>
        <span class="hist-badges">${ch === feat ? '<b class="badge gold">✨ This Tuesday</b>' : ''}${done[ch.id] ? '<b class="badge">✓ Lu · read</b>' : at ? `<b class="badge">${at + 1}/${ch.chunks.length}</b>` : ''}</span>`;
      b.onclick = () => openChapter(ch);
      list.append(b);
    }
    list.append(finePrint());
    page.append(list);
    show();
  }

  /* ---------- a chapter ---------- */
  function openChapter(ch, at) {
    C = ch; i = at != null ? at : db.get('at.' + ch.id, 0);
    if (i >= C.chunks.length) i = 0;
    ensurePage(); page.innerHTML = '';
    page.append(head(`${ch.icon} ${ch.en.title} · <i>${nb(ch.fr.title)}</i>`, openList));
    const nav = el('nav', 'lesson-nav hist-nav');
    nav.innerHTML = `<button class="nav-btn prev" aria-label="Précédent · back">‹</button><div class="hist-dots"></div><button class="nav-btn next" aria-label="Suivant · next">›</button>`;
    nav.querySelector('.prev').onclick = () => go(i - 1);
    nav.querySelector('.next').onclick = () => go(i + 1);
    page.append(nav, el('div', 'hist-body'));
    show();
    go(i);
  }
  function go(n) {
    if (n < 0) return;
    if (n >= C.chunks.length) return finish();
    i = n; db.set('at.' + C.id, i);
    const dots = page.querySelector('.hist-dots');
    dots.innerHTML = C.chunks.map((c, k) => `<span class="${k < i ? 'done' : k === i ? 'on' : ''}" data-k="${k}"></span>`).join('');
    dots.onclick = e => { const d = e.target.closest('[data-k]'); if (d) go(+d.dataset.k); };
    page.querySelector('.prev').disabled = i === 0;
    render(C.chunks[i]);
  }
  function finish() {
    const done = db.get('done', {}); done[C.id] = true; db.set('done', done);
    db.set('at.' + C.id, 0);
    const body = page.querySelector('.hist-body'); body.innerHTML = '';
    const end = el('div', 'hist-end', `<div class="hist-end-icon">🥂</div><h2>Bravo !</h2><p>You’ve finished <b>${C.en.title}</b>.<br><i>${nb(C.fr.title)}</i> · chapitre terminé.</p>`);
    const back = el('button', 'btn', '← Chapitres · all chapters'); back.onclick = openList;
    const again = el('button', 'btn ghost', '↺ Relire · read again'); again.onclick = () => openChapter(C, 0);
    end.append(el('div', 'hist-end-btns'));
    end.lastChild.append(again, back);
    end.append(finePrint());
    body.append(end);
    page.querySelectorAll('.hist-dots span').forEach(s => s.className = 'done');
  }

  /* ---------- pieces ---------- */
  // the picture: photo underneath, painting on top; the painting fades in after a moment, a tap toggles
  function picture(c) {
    const fig = el('figure', 'hist-pic');
    const paint = el('img', 'paint'); paint.alt = '';
    if (c.paint) paint.src = assetUrl('images/' + c.paint);
    if (c.marks) fig.classList.add('has-marks');
    if (c.plain) {   // v1.79: a picture that stays as it is (a satellite view, a microscope view): no painting, no label
      const photo = el('img', 'photo'); photo.alt = ''; photo.src = assetUrl('images/' + c.plain);
      fig.classList.add('painted', 'no-photo');
      fig.append(photo);
    } else if (c.diagram) {   // v1.79: a diagram painted from scratch (labels, arrows and outlines come from `marks`)
      fig.classList.add('painted', 'no-photo');
      fig.append(paint);
    } else if (c.photo && !c.paint) {   // not repainted yet: the photo alone
      const photo = el('img', 'photo'); photo.alt = ''; photo.src = assetUrl('images/' + c.photo);
      fig.classList.add('no-photo');
      fig.append(photo, el('span', 'hist-pic-label', '🎨 painting to come'));
    } else if (c.photo) {
      const photo = el('img', 'photo'); photo.alt = ''; photo.src = assetUrl('images/' + c.photo);
      fig.append(photo, paint);
      const label = el('span', 'hist-pic-label', '📷 Photo');
      fig.append(label);
      const set = painted => { fig.classList.toggle('painted', painted); label.textContent = painted ? '🎨 Peinture · tap for the photo' : '📷 Photo · tap for the painting'; };
      set(false);
      clearTimeout(paintTimer);
      paintTimer = setTimeout(() => set(true), PAINT_AFTER);
      fig.onclick = () => { clearTimeout(paintTimer); set(!fig.classList.contains('painted')); };
    } else {
      fig.classList.add('painted', 'no-photo');
      fig.append(paint, el('span', 'hist-pic-label', '📷 photo to come'));
    }
    if (c.credit) fig.append(el('figcaption', 'hist-credit', c.credit));
    // upright pictures (a statue, a bunch of grapes, an old engraving) would lose too much in a 16:9 crop: show them
    // whole, over a blurred copy of themselves
    const first = fig.querySelector('img[src]');
    if (first) first.addEventListener('load', () => {
      if (c.marks || first.naturalWidth / first.naturalHeight >= 1.25) return;
      fig.classList.add('tall');
      const bg = el('img', 'blur-bg'); bg.alt = ''; bg.src = first.src;
      fig.prepend(bg);
    }, { once: true });
    return fig;
  }
  /* v1.79: a geographer's marks over a picture (the user, 4 Dec: "feel free to insert arrows, or outline something too,
     geographers do that a lot"). Drawn in code so they switch EN | FR with the text. Coordinates in a 1600×900 frame:
     the picture must be 16:9; the svg is cropped exactly like the picture (slice = object-fit: cover).
       { k: 'label', at: [x, y], en, fr, anchor?: 'start'|'middle'|'end', size? }
       { k: 'dot',   at: [x, y], en, fr, anchor? }                     a ringed dot with its name
       { k: 'arrow', from: [x, y], to: [x, y], bend?: px, en?, fr? }   a curved arrow; its words sit at the tail
       { k: 'outline', pts: [[x, y], …], en?, fr?, at?: [x, y] }       a dashed outline round an area
       { k: 'line', pts: [[x, y], …] }                                  a dashed line (a boundary, a slope profile) */
  const MK_NS = 'http://www.w3.org/2000/svg';
  function marksSvg(list, l, cls = 'hist-marks') {
    const svg = document.createElementNS(MK_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1600 900'); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    svg.setAttribute('class', cls); svg.setAttribute('aria-hidden', 'true');
    const T = (m, at, dflt = 'middle') => { const s = m[l] || m.en; if (!s) return ''; const [x, y] = at;
      return `<text class="mk-text" x="${x}" y="${y}" text-anchor="${m.anchor || dflt}" style="${m.size ? 'font-size:' + m.size + 'px' : ''}">${s.split('\n').map((w, k) => `<tspan x="${x}" dy="${k ? '1.1em' : 0}">${w}</tspan>`).join('')}</text>`; };
    const P = pts => pts.map(p => p.join(',')).join(' L');
    svg.innerHTML = `<defs><marker id="mk-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="mk-headfill"/></marker></defs>` +
      list.map(m => {
        if (m.k === 'label') return T(m, m.at);
        if (m.k === 'dot') return `<circle class="mk-dot" cx="${m.at[0]}" cy="${m.at[1]}" r="9"/>` + T(m, [m.at[0] + (m.anchor === 'end' ? -18 : 18), m.at[1] + 12], 'start');
        if (m.k === 'outline') return `<path class="mk-outline" d="M${P(m.pts)} Z"/>` + (m.at ? T(m, m.at) : '');
        if (m.k === 'line') return `<path class="mk-line" d="M${P(m.pts)}"/>`;
        if (m.k === 'arrow') {
          const [x1, y1] = m.from, [x2, y2] = m.to, b = m.bend || 0, dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
          const cx = (x1 + x2) / 2 - dy / len * b, cy = (y1 + y2) / 2 + dx / len * b;
          return `<path class="mk-arrow" d="M${x1},${y1} Q${cx},${cy} ${x2},${y2}" marker-end="url(#mk-head)"/>` + (m.en ? T(m, [x1, y1 + (m.below ? 40 : -16)]) : '');
        }
        return '';
      }).join('');
    return svg;
  }
  // EN | FR switch for one chunk; draw(lang) re-renders the chunk's text
  function langSwitch(draw) {
    const sw = el('div', 'hist-lang', '<button data-l="en" class="on">EN</button><button data-l="fr">FR</button>');
    sw.onclick = e => {
      const b = e.target.closest('[data-l]'); if (!b) return;
      sw.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      draw(b.dataset.l);
    };
    return sw;
  }
  // 🔊 / 🐢 for French text (the lessons' French voice; silent with ?mute)
  function sayPair(text) {
    const w = el('span', 'say-pair');
    const a = el('button', 'say', '🔊'), s = el('button', 'say slow', '🐢');
    a.title = 'Écouter · listen'; s.title = 'Lentement · slowly';
    a.onclick = e => { e.stopPropagation(); Lessons.say(plain(text)); };
    s.onclick = e => { e.stopPropagation(); Lessons.say(plain(text), 0.6); };
    w.append(a, s);
    return w;
  }

  function render(c) {
    clearTimeout(paintTimer);
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    const body = page.querySelector('.hist-body');
    body.innerHTML = ''; body.className = 'hist-body ' + c.type;
    const side = el('div', 'hist-side');
    const text = el('div', 'hist-text');
    let lang = 'en';
    let draw = l => { lang = l; text.innerHTML = ''; (KIND[c.type] || KIND.read)(c, text, l); text.classList.toggle('fr', l === 'fr'); };
    // v1.73 (the user): ‹ › under the words too, out at the edges of the text column: easier to reach in landscape
    const foot = el('div', 'hist-foot', `<button class="nav-btn prev" aria-label="Précédent · back">‹</button><button class="nav-btn next" aria-label="Suivant · next">›</button>`);
    foot.querySelector('.prev').disabled = i === 0;
    foot.querySelector('.prev').onclick = () => go(i - 1);
    foot.querySelector('.next').onclick = () => go(i + 1);
    side.append(langSwitch(l => draw(l)), text, foot);   // v1.79: late-bound, so the marks wrapper below is used too
    let fig = null;
    if (c.type === 'read' || c.type === 'section') fig = picture(c);
    if (c.type === 'timeline') fig = el('figure', 'hist-pic painted no-photo tl-pic');
    if (c.type === 'column') fig = el('figure', 'hist-pic painted no-photo col-pic');   // v1.79: drawn in code
    if (fig) body.append(fig);
    // v1.79: the marks follow the language switch
    const draw0 = draw;
    draw = l => { draw0(l); if (c.marks && fig) { fig.querySelector('.hist-marks')?.remove(); fig.append(marksSvg(c.marks, l)); } };
    body.append(side);
    draw(lang);
    body.scrollTop = 0;
  }

  const KIND = {
    read(c, box, l) {
      const t = c[l];
      const h = el('h2', '', nb(t.h)); if (l === 'fr') h.append(sayPair(t.h));
      const p = el('p', 'hist-p', nb(t.t)); if (l === 'fr') p.append(sayPair(t.t));
      box.append(h, p);
    },
    flip(c, box, l) {
      const t = c[l];
      box.append(el('p', 'qnum', l === 'fr' ? 'Carte · touchez pour retourner' : 'Flash card · tap to flip'));
      const card = el('div', 'flip hist-flip');
      card.innerHTML = `<div class="face front"><span class="emoji">${c.emoji || ''}</span><span class="en">${nb(t.q)}</span><span class="tapme">${l === 'fr' ? 'Touchez pour retourner' : 'Tap to flip'}</span></div><div class="face back"><span class="fr">${nb(t.a)}</span></div>`;
      if (l === 'fr') card.querySelector('.back').append(sayPair(t.a));
      card.onclick = e => { if (e.target.closest('.say')) return; card.classList.toggle('flipped'); };
      box.append(card);
    },
    quiz(c, box, l) {
      const t = c[l];
      box.append(el('p', 'qnum', 'Quiz'));
      const h = el('h2', '', nb(t.q)); if (l === 'fr') h.append(sayPair(t.q)); box.append(h);
      const opts = el('div', 'options');
      t.options.forEach((o, k) => {
        const wrap = el('div', 'opt-wrap'), b = el('button', 'opt', nb(o.t)), why = el('div', 'opt-why'); why.hidden = true;
        b.onclick = () => {
          const ok = k === t.answer;
          b.classList.add(ok ? 'right' : 'wrong');
          why.hidden = false; why.innerHTML = (ok ? '✓ ' : '✗ ') + nb(o.why);
        };
        wrap.append(b, why); opts.append(wrap);
      });
      box.append(opts, el('p', 'en small', l === 'fr' ? 'Touchez une réponse pour savoir pourquoi.' : 'Tap any answer to see why it is or isn’t right.'));
    },
    truth(c, box, l) {
      const t = c[l];
      box.append(el('p', 'qnum', l === 'fr' ? 'Vrai ou mythe ?' : 'True or myth?'));
      const claim = el('div', 'truth-claim', `“${nb(t.claim)}”`); if (l === 'fr') claim.append(sayPair(t.claim));
      const row = el('div', 'truth-btns');
      const yes = el('button', 'opt truth-btn', l === 'fr' ? '✓ Vrai' : '✓ True'), no = el('button', 'opt truth-btn', l === 'fr' ? '✗ Mythe' : '✗ Myth');
      const fb = el('div', 'feedback'); fb.hidden = true;
      const pick = (said, b) => {
        const ok = said === c.truth;
        b.classList.add(ok ? 'right' : 'wrong');
        fb.hidden = false; fb.className = 'feedback ' + (ok ? 'ok' : 'no');
        // a wrong pick never gives the answer away: just try again
        fb.innerHTML = ok ? '🥂 ' + nb(t.why) : (l === 'fr' ? 'Pas tout à fait… essayez encore !' : 'Not quite… have another go!');
        if (ok) { yes.disabled = no.disabled = true; claim.classList.add(c.truth ? 'is-true' : 'is-myth'); }
      };
      yes.onclick = () => pick(true, yes); no.onclick = () => pick(false, no);
      row.append(yes, no);
      box.append(claim, row, fb);
    },
    timeline(c, box, l) {
      const t = c[l], ev = c.events;
      const h = el('h2', '', nb(t.h)); box.append(h, el('p', 'en small', nb(t.t)));
      const wrap = el('div', 'tl');
      const ticks = el('div', 'tl-ticks', ev.map((e, k) => `<button data-k="${k}"><i></i><span>${e.tick || e.year}</span></button>`).join(''));
      const range = el('input'); range.type = 'range'; range.min = 0; range.max = ev.length - 1; range.step = 'any'; range.className = 'tl-range';
      range.setAttribute('aria-label', l === 'fr' ? 'Frise chronologique' : 'Timeline');
      const card = el('div', 'tl-card');
      wrap.append(ticks, range);
      box.append(wrap, card);
      let cur = -1;
      const showEv = k => {
        if (k === cur) return; cur = k;
        const e = ev[k], s = e[l];
        ticks.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === k));
        card.innerHTML = '';
        card.append(el('div', 'tl-year', e.year));
        const hh = el('h3', '', nb(s.h)); const p = el('p', 'hist-p', nb(s.t));
        if (l === 'fr') { hh.append(sayPair(s.h)); p.append(sayPair(s.t)); }
        card.append(hh, p);
        card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
        // the picture: this event's photo (turning into its painting, like the reading pages), faded in over the last
        const now = page.querySelector('.tl-pic');
        if (now) { const pic = picture(e); pic.classList.add('tl-pic', 'fade-in'); if (e.marks) pic.append(marksSvg(e.marks, l)); now.replaceWith(pic); }
      };
      range.oninput = () => showEv(Math.round(+range.value));
      range.onchange = () => { range.value = Math.round(+range.value); };
      ticks.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { range.value = b.dataset.k; showEv(+b.dataset.k); } };
      range.value = 0; showEv(0);
    },
    /* v1.79: a stratigraphic column, drawn in code: tap a layer to read about it. Youngest on top.
       { type: 'column', en: { h, t }, fr: { h, t }, layers: [{ h (relative thickness), fill, age: { en, fr }, en: { h, t }, fr: { h, t } }] }
       fill: sand | chalk | chalk2 | limestone | gap (a wavy "time missing" band, not tappable) */
    column(c, box, l) {
      const t = c[l], L = c.layers;
      box.append(el('h2', '', nb(t.h)), el('p', 'en small', nb(t.t)));
      const card = el('div', 'tl-card');
      box.append(card);
      const fig = page.querySelector('.col-pic');
      const tot = L.reduce((s, x) => s + x.h, 0), H = 780, X0 = 560, W = 420;
      let y = 60;
      const R = L.map((x, k) => { const h = x.h / tot * H, r = { k, y, h, x }; y += h; return r; });
      const PAT = `<defs>
        <pattern id="p-sand" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#e6c98a"/><circle cx="5" cy="6" r="2" fill="#a8823e"/><circle cx="16" cy="15" r="2" fill="#a8823e"/><circle cx="14" cy="4" r="1.3" fill="#a8823e"/></pattern>
        <pattern id="p-chalk" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#f7f4ec"/><path d="M0 30H60M30 0V15M0 15H60M0 15V30" stroke="#d9d2c0" stroke-width="2" fill="none"/><path d="M12 6 l3 7" stroke="#8a6a3a" stroke-width="2.5"/></pattern>
        <pattern id="p-chalk2" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#ebe5d4"/><path d="M0 30H60M30 0V15M0 15H60M0 15V30" stroke="#cfc6b0" stroke-width="2" fill="none"/><path d="M41 19 a4 4 0 1 0 0.1 0" stroke="#8a6a3a" stroke-width="2" fill="none"/></pattern>
        <pattern id="p-limestone" width="60" height="36" patternUnits="userSpaceOnUse"><rect width="60" height="36" fill="#d6c59c"/><path d="M0 18H60M0 36H60M20 0V18M50 18V36" stroke="#9d8a5f" stroke-width="2.5" fill="none"/><path d="M0 27H60" stroke="#b9a476" stroke-width="2" stroke-dasharray="7 6"/></pattern>
      </defs>`;
      const body = R.map(r => {
        const x = r.x;
        if (x.fill === 'gap') return `<path class="col-gap" d="M${X0 - 20} ${r.y + r.h / 2} q 30 -14 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0"/><text class="col-gaptext" x="${X0 + W / 2}" y="${r.y + r.h / 2 - 16}" text-anchor="middle">${esc((x.age || {})[l] || '')}</text>`;
        return `<g class="col-layer" data-k="${r.k}" tabindex="0"><rect x="${X0}" y="${r.y}" width="${W}" height="${r.h}" fill="url(#p-${x.fill})"/>
          <text class="col-name" x="${X0 - 24}" y="${r.y + r.h / 2 + 12}" text-anchor="end">${esc(x[l].short || x[l].h)}</text>
          <text class="col-age" x="${X0 + W + 24}" y="${r.y + r.h / 2 + 12}">${esc(x.age[l])}</text></g>`;
      }).join('');
      const arrow = `<path class="col-time" d="M1500 830 V100" marker-end="url(#col-head)"/><text class="col-timetext" x="1468" y="470" text-anchor="middle" transform="rotate(-90 1468 470)">${l === 'fr' ? 'plus jeune ↑ · plus ancien ↓' : 'younger ↑ · older ↓'}</text>`;
      fig.innerHTML = `<svg class="col-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet">${PAT}<defs><marker id="col-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#E8C872"/></marker></defs>${body}${arrow}</svg>`;
      const show = k => {
        c._sel = k; const x = L[k], s = x[l];
        fig.querySelectorAll('.col-layer').forEach(g => g.classList.toggle('on', +g.dataset.k === k));
        card.innerHTML = '';
        card.append(el('div', 'tl-year col-year', esc(x.age[l])));
        const hh = el('h3', '', nb(s.h)), p = el('p', 'hist-p', nb(s.t));
        if (l === 'fr') { hh.append(sayPair(s.h)); p.append(sayPair(s.t)); }
        card.append(hh, p);
        card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
      };
      fig.onclick = e => { const g = e.target.closest('.col-layer'); if (g) show(+g.dataset.k); };
      fig.onkeydown = e => { const g = e.target.closest('.col-layer'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(+g.dataset.k); } };
      show(c._sel != null && L[c._sel].fill !== 'gap' ? c._sel : 0);
    },
    /* v1.79: one picture cut into zones from left to right (a cross-section of a hillside): drag along it, each zone
       lights up (the rest dims) and its words show. { type: 'section', diagram|photo|paint, marks?, en: { h, t }, fr,
       zones: [{ x0, x1 (in the 1600-wide frame), en: { short?, h, t }, fr: { … }, marks? }] } */
    section(c, box, l) {
      const t = c[l], Z = c.zones;
      box.append(el('h2', '', nb(t.h)), el('p', 'en small', nb(t.t)));
      const wrap = el('div', 'tl');
      const ticks = el('div', 'tl-ticks', Z.map((z, k) => `<button data-k="${k}"><i></i><span>${esc(z[l].short || z[l].h)}</span></button>`).join(''));
      const range = el('input'); range.type = 'range'; range.min = 0; range.max = Z.length - 1; range.step = 'any'; range.className = 'tl-range';
      range.setAttribute('aria-label', l === 'fr' ? 'Le long du versant' : 'Along the hillside');
      const card = el('div', 'tl-card');
      wrap.append(ticks, range);
      box.append(wrap, card);
      const fig = page.querySelector('.hist-pic');
      let cur = -1;
      const showZ = k => {
        if (k === cur) return; cur = k; c._sel = k;
        const z = Z[k], s = z[l];
        ticks.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === k));
        card.innerHTML = '';
        const hh = el('h3', '', nb(s.h)), p = el('p', 'hist-p', nb(s.t));
        if (l === 'fr') { hh.append(sayPair(s.h)); p.append(sayPair(s.t)); }
        card.append(hh, p);
        card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
        if (fig) {
          fig.querySelector('.hist-zone')?.remove();
          const sv = marksSvg(z.marks || [], l, 'hist-zone');
          sv.insertAdjacentHTML('afterbegin', `<rect class="zone-dim" x="-400" y="-100" width="${z.x0 + 400}" height="1100"/><rect class="zone-dim" x="${z.x1}" y="-100" width="${2000 - z.x1}" height="1100"/><rect class="zone-box" x="${z.x0 + 4}" y="6" width="${z.x1 - z.x0 - 8}" height="888" rx="14"/>`);
          fig.append(sv);
        }
      };
      range.oninput = () => showZ(Math.round(+range.value));
      range.onchange = () => { range.value = Math.round(+range.value); };
      ticks.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { range.value = b.dataset.k; showZ(+b.dataset.k); } };
      const k0 = c._sel != null ? c._sel : 0; range.value = k0; showZ(k0);
    },
  };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  return { openList, openChapter, featured, isDone: id => !!db.get('done', {})[id], // v1.73: chapters now uncork with their week (Weekly), so the menu no longer names the Tuesday "featured" one: it
    // could name a chapter that is still corked
    menuLabel: () => 'Little bites of history, week by week' };
})();
