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
    // v1.121: the furthest page reached, for the progress meter on « La Champagne » (pages before it count as done)
    const far = db.get('far', {}); if (i > (far[C.id] || 0)) { far[C.id] = i; db.set('far', far); }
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
        if (m.k === 'path') return `<path class="mk-path ${m.cls || ''}" d="${m.d}"/>`;   // v1.80: a ready-made svg path (a river, drawn from map data)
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
    body.innerHTML = ''; body.className = 'hist-body ' + (c.type === 'truth' && c.paint ? 'read truth-pic' : c.type);   // v1.101: a « true or myth » with a picture takes the read layout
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
    if (c.type === 'read' || c.type === 'section' || (c.type === 'truth' && c.paint)) fig = picture(c);
    if (c.type === 'timeline') fig = el('figure', 'hist-pic painted no-photo tl-pic');
    if (c.type === 'column') fig = el('figure', 'hist-pic painted no-photo col-pic');   // v1.79: drawn in code
    if (c.type === 'chart') fig = el('figure', 'hist-pic painted no-photo col-pic ch-pic');   // v1.80: a chart, drawn in code
    if (c.type === 'order') fig = el('figure', 'hist-pic painted no-photo ord-pic');   // v1.81: stack the rocks, drawn in code
    if (c.type === 'dragmap') { fig = picture({ plain: c.plain, credit: c.credit }); fig.classList.add('has-marks', 'dm-pic'); }   // v1.92: name the rivers
    if (fig && c.credit && (c.type === 'chart')) fig.append(el('figcaption', 'hist-credit', c.credit));
    if (fig) body.append(fig);
    // v1.79: the marks follow the language switch
    const draw0 = draw;
    draw = l => { draw0(l); if (c.marks && fig && c.type !== 'dragmap') {   /* v1.104: a dragmap draws its own marks under its rings */ fig.querySelector('.hist-marks')?.remove(); fig.append(marksSvg(c.marks, l)); } };
    body.append(side);
    draw(lang);
    body.scrollTop = 0;
  }

  // v1.81: the rock patterns, shared by the column and the « stack the rocks » piece
  const COL_PAT = `<defs>
        <pattern id="p-sand" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#e6c98a"/><circle cx="5" cy="6" r="2" fill="#a8823e"/><circle cx="16" cy="15" r="2" fill="#a8823e"/><circle cx="14" cy="4" r="1.3" fill="#a8823e"/></pattern>
        <pattern id="p-chalk" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#f7f4ec"/><path d="M0 30H60M30 0V15M0 15H60M0 15V30" stroke="#d9d2c0" stroke-width="2" fill="none"/><path d="M12 6 l3 7" stroke="#8a6a3a" stroke-width="2.5"/></pattern>
        <pattern id="p-chalk2" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" fill="#ebe5d4"/><path d="M0 30H60M30 0V15M0 15H60M0 15V30" stroke="#cfc6b0" stroke-width="2" fill="none"/><path d="M41 19 a4 4 0 1 0 0.1 0" stroke="#8a6a3a" stroke-width="2" fill="none"/></pattern>
        <pattern id="p-gold" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#E8C872"/></pattern>
        <pattern id="p-rose" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#F3C6C0"/></pattern>
        <pattern id="p-sage" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#B9D3A0"/></pattern>
        <pattern id="p-apricot" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#F2B36B"/></pattern>
        <pattern id="p-paper" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#F7F4EC"/></pattern>
        <pattern id="p-limestone" width="60" height="36" patternUnits="userSpaceOnUse"><rect width="60" height="36" fill="#d6c59c"/><path d="M0 18H60M0 36H60M20 0V18M50 18V36" stroke="#9d8a5f" stroke-width="2.5" fill="none"/><path d="M0 27H60" stroke="#b9a476" stroke-width="2" stroke-dasharray="7 6"/></pattern>
      </defs>`;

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
      const PAT = COL_PAT;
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
    /* v1.81: « stack the rocks » (the user, 4 Dec: "cut the rock column into pieces, stack these in the correct order;
       don't leave a frame to put them in, because then it is just a jigsaw puzzle"). The column's layers lie jumbled on
       the left; a tap puts one on the stack (the first goes at the bottom), a tap on a stacked one lifts it and all above
       it off. Once all are stacked it checks itself: wrong ones get a red edge; right shows the ages.
       { type: 'order', layers?: (default: the chapter's column), en: { h, t, ok, no }, fr: { … } } */
    order(c, box, l) {
      const t = c[l];
      const L = (c.layers || C.chunks.find(x => x.type === 'column').layers).filter(x => x.fill !== 'gap'), n = L.length;
      box.append(el('h2', '', nb(t.h)), el('p', 'en small', nb(t.t)));
      const card = el('div', 'tl-card'); card.hidden = true;
      box.append(card);
      const fig = page.querySelector('.ord-pic');
      // bottom-up, the right stack is the column read upwards: L[n-1] (oldest) … L[0]
      const RIGHT = L.map((x, k) => n - 1 - k);
      // v1.112 (the user, 9 Dec: "too challenging/frustrating, lets pre-slot 3"): c.fixed = layer indices that start in
      // their right place on the stack and can't be lifted. c._stack is one entry per place, bottom up (a layer index or
      // null); a tap fills the lowest free place.
      const FIX = c.fixed || [];
      const fresh = () => { const s = Array(n).fill(null); FIX.forEach(k => { s[n - 1 - k] = k; }); return s; };
      if (!c._slot) {   // where each loose piece lies in the jumble: a shuffle that never starts in the right order
        const free = RIGHT.filter(k => !FIX.includes(k));
        let p; do { p = [...free].sort(() => Math.random() - .5); } while (free.length > 1 && p.every((v, k) => v === free[k]));
        c._slot = p; c._stack = fresh();
      }
      // v1.99: optional c.w (piece width) and c.font (label size) for word pieces (ww2's events); the jumble's rows
      // close up when there are more of them, so the last piece stays inside the frame
      const W = c.w || 380, SC = 66, X0 = 880, BASE = 872;
      const H = L.map(x => x.h * SC);
      const ROWS = Math.ceil(n / 2), STEP = Math.min(390, (820 - Math.max(...H) - 50) / Math.max(1, ROWS - 1));
      const SLOT = k => [30 + (k % 2) * 410 + (k % 3) * 12, 60 + Math.floor(k / 2) * STEP + (k % 2) * 50];
      const ROT = [-6, 5, 3, -4, 6, -3];
      const lab = x => esc(x[l].short || x[l].h);
      fig.innerHTML = `<svg class="ord-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet">${COL_PAT}` +
        `<g class="ord-holes"></g>` +
        L.map((x, k) => `<g class="ord-piece${FIX.includes(k) ? ' fixed' : ''}" data-k="${k}"${FIX.includes(k) ? '' : ' tabindex="0" role="button"'} aria-label="${lab(x)}"><rect width="${W}" height="${H[k]}" rx="8" fill="url(#p-${x.fill})"/><text class="ord-name" x="${W / 2}" y="${H[k] / 2 + (c.font ? c.font * .36 : 12)}" text-anchor="middle"${c.font ? ` style="font-size:${c.font}px"` : ''}>${lab(x)}</text></g>`).join('') +
        `<g class="ord-ages"></g></svg>`;
      const G = [...fig.querySelectorAll('.ord-piece')];
      const layout = () => {
        // each place's top edge: a filled place takes its piece's height, an empty one the right piece's
        const TOP = []; let y = BASE;
        c._stack.forEach((k, j) => { y -= H[k != null ? k : RIGHT[j]]; TOP[j] = y; });
        const pos = {};
        c._stack.forEach((k, j) => { if (k != null) pos[k] = [X0, TOP[j], 0]; });
        c._slot.forEach((k, s) => { if (!(k in pos)) { const [sx, sy] = SLOT(s); pos[k] = [sx, sy, ROT[s % ROT.length]]; } });
        G.forEach((g, k) => {
          const [x, yy, r] = pos[k];
          g.style.transform = `translate(${x}px, ${yy}px) rotate(${r}deg)`;
          g.classList.toggle('stacked', c._stack.includes(k));
          g.classList.remove('wrong', 'ok');
        });
        // the empty places under a pre-slotted piece show as dashed outlines; with c.holes, every empty place does
        // (v1.113, the user: "make it clearer … where the stack starts and stops")
        const top = c.holes ? n : c._stack.reduce((m, k, j) => (k != null ? j : m), -1);
        fig.querySelector('.ord-holes').innerHTML = c._stack.map((k, j) => (k == null && j < top
          ? `<rect class="ord-hole" x="${X0}" y="${TOP[j] + 3}" width="${W}" height="${H[RIGHT[j]] - 6}" rx="8"/>` : '')).join('');
        // the stack's last-placed piece is drawn on top of the jumble
        c._stack.forEach(k => { if (k != null) G[k].parentNode.appendChild(G[k]); });
        const ages = fig.querySelector('.ord-ages'); ages.innerHTML = '';
        card.hidden = true; fig.classList.remove('solved');
        if (c._stack.includes(null)) return;
        // v1.108: pieces sharing a `tie` key (fm's two films rated 6.3 on IMDb) may swap places
        const fits = (k, j) => k === RIGHT[j] || (L[k].tie != null && L[k].tie === L[RIGHT[j]].tie);
        const good = c._stack.every(fits);
        card.hidden = false; card.innerHTML = '';
        const hh = el('h3', '', good ? (l === 'fr' ? 'Bravo !' : 'Well done!') : (l === 'fr' ? 'Pas tout à fait…' : 'Not quite…'));
        const p = el('p', 'hist-p', nb(good ? t.ok : t.no));
        if (l === 'fr') p.append(sayPair(good ? t.ok : t.no));
        card.append(hh, p);
        card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
        if (good) {
          fig.classList.add('solved');
          // v1.112: c.agesLeft puts the values left of the stack, right-aligned against the arrow (fm's IMDb ratings),
          // under a small c.agesHead[l] title
          // v1.113: or a second value per layer, `rating` (bk's Goodreads ratings), on the left under c.ratingsHead,
          // while the ages stay on the right
          const column = (side, get, head) => {
            const AX = side === 'left' ? X0 - 64 : X0 + W + 24, anchor = side === 'left' ? ' text-anchor="end"' : '';
            let yy = BASE;
            return c._stack.map(k => {
              yy -= H[k]; const a = get(L[k]) || '', cut = a.search(/ (million|millions)/);
              const lines = cut > 0 ? [a.slice(0, cut), a.slice(cut + 1)] : [a];
              return `<text class="ord-age" x="${AX}" y="${yy + H[k] / 2 + (lines.length > 1 ? -4 : 10)}"${anchor}>${lines.map((w, j) => `<tspan x="${AX}" dy="${j ? '1.1em' : 0}">${esc(w)}</tspan>`).join('')}</text>`;
            }).join('') + (head ? `<text class="ord-age ord-agehead" x="${AX}" y="${yy - 22}"${anchor}>${esc(head[l] || head.en)}</text>` : '');
          };
          const age = x => (x.age || {})[l];
          ages.innerHTML = (c.agesLeft ? column('left', age, c.agesHead) : column('right', age, c.agesHead)
            + (L.some(x => x.rating) ? column('left', x => (x.rating || {})[l], c.ratingsHead) : ''))
            + `<path class="col-time" d="M${X0 - 40} ${BASE} V${BASE - c._stack.reduce((s, k) => s + H[k], 0)}" marker-end="url(#ord-head)"/>`;
          G.forEach(g => g.classList.add('ok'));
        } else c._stack.forEach((k, j) => { if (!fits(k, j)) G[k].classList.add('wrong'); });
      };
      const tap = k => {
        if (fig.classList.contains('solved') || FIX.includes(k)) return;
        const j = c._stack.indexOf(k);
        // v1.114 (the user, 9 Dec): a stacked piece lifts off ON ITS OWN, leaving a dotted gap (it used to take every loose
        // piece above it, so right ones fell off too); a loose one fills the lowest free place
        if (j >= 0) c._stack[j] = null;
        else c._stack[c._stack.indexOf(null)] = k;
        layout();
      };
      fig.querySelector('svg').insertAdjacentHTML('afterbegin', `<defs><marker id="ord-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#E8C872"/></marker></defs>`);
      fig.onclick = e => { const g = e.target.closest('.ord-piece'); if (g) tap(+g.dataset.k); };
      fig.onkeydown = e => { const g = e.target.closest('.ord-piece'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(+g.dataset.k); } };
      layout();
      // a « try again » once solved, so it can be played more than once
      const again = el('button', 'btn ghost ord-again', l === 'fr' ? '↺ Mélanger · shuffle' : '↺ Shuffle again');
      again.onclick = () => { c._slot = null; c._stack = null; KIND.order(c, (box.innerHTML = '', box), l); };
      box.append(again);
    },
    /* v1.92: « name the rivers » (the user, 5 Dec: "a drag and drop the river names onto the rivers quiz"). A plain map
       (1600×900 frame, like marks); each name chip is dragged onto its ring on the map, or tapped, then its ring tapped.
       A ring sits on its river: `near` is snapped to the closest point of `d` (an svg path in the frame).
       { type: 'dragmap', plain, credit?, dots?: [{ at, en, fr, anchor? }], marks?: [marksSvg items], en: { h, t, ok }, fr: { … },
         targets: [{ name: { en, fr }, d, near: [x, y] }] } */
    dragmap(c, box, l) {
      const t = c[l], T = c.targets, n = T.length;
      box.append(el('h2', '', nb(t.h)), el('p', 'en small', nb(t.t)));
      const chips = el('div', 'dm-chips'), fb = el('div', 'feedback'); fb.hidden = true;
      const card = el('div', 'tl-card'); card.hidden = true;
      // v1.96: the chips sit in the text column, beside the picture in landscape (the whole picture stays on screen)
      box.append(chips, fb, card);
      const fig = page.querySelector('.dm-pic');
      if (!c._order) c._order = [...Array(n).keys()].sort(() => Math.random() - .5);
      c._placed = c._placed || [];
      const name = k => T[k].name[l] || T[k].name.en;
      // the overlay: towns for orientation, then a ring per river
      fig.querySelector('.dm-svg')?.remove();
      // v1.104: `marks` (arrows, labels… as in marksSvg) drawn under the towns, e.g. armies on the 1814 map
      const svg = marksSvg([...(c.marks || []), ...(c.dots || []).map(d => ({ k: 'dot', ...d }))], l, 'hist-marks dm-svg');
      fig.append(svg);
      const NS = MK_NS, ring = [];
      T.forEach((x, k) => {
        // snap the ring onto its river (v1.96: or a plain point, `at`, for a place on a picture or a diagram)
        let best = x.at || x.near;
        if (x.d) {
          const p = document.createElementNS(NS, 'path'); p.setAttribute('d', x.d); p.setAttribute('class', 'dm-probe'); svg.append(p);
          let bd = 1e9; const len = p.getTotalLength();
          for (let s = 0; s <= len; s += 4) { const q = p.getPointAtLength(s), dd = (q.x - x.near[0]) ** 2 + (q.y - x.near[1]) ** 2; if (dd < bd) { bd = dd; best = [q.x, q.y]; } }
          p.remove();
        }
        const g = document.createElementNS(NS, 'g');
        g.setAttribute('class', 'dm-t'); g.dataset.k = k; g.setAttribute('transform', `translate(${best[0]},${best[1]})`);
        // v1.103: `lab: 'down'` puts the name under the ring (two rings close together)
        g.innerHTML = `<circle class="dm-hit" r="70"/><circle class="dm-ring" r="30"/><text class="dm-name" y="${x.lab === 'down' ? 78 : -46}" text-anchor="middle"></text>`;
        svg.append(g); ring[k] = { g, at: best };
      });
      const say = (ok, k) => {
        fb.hidden = false; fb.className = 'feedback ' + (ok ? 'ok' : 'no');
        fb.textContent = ok ? (l === 'fr' ? `✓ Oui : ${name(k)} !` : `✓ Yes: ${name(k)}!`)
          : (l === 'fr' ? 'Pas là… essayez encore !' : 'Not there… have another go!');
      };
      let sel = null;
      const paint = () => {
        chips.innerHTML = '';
        c._order.forEach(k => {
          if (c._placed.includes(k)) return;
          const b = el('button', 'dm-chip' + (sel === k ? ' sel' : ''), esc(name(k))); b.dataset.k = k;
          chips.append(b);
        });
        T.forEach((x, k) => {
          const on = c._placed.includes(k);
          ring[k].g.classList.toggle('done', on);
          // v1.108: an optional `short` name for the map once placed (bk: the chip is a whole sentence)
          ring[k].g.querySelector('.dm-name').textContent = on ? (x.short ? x.short[l] || x.short.en : name(k)) : '';
        });
        if (c._placed.length === n) {
          card.hidden = false; card.innerHTML = '';
          const hh = el('h3', '', l === 'fr' ? 'Bravo !' : 'Well done!'), p = el('p', 'hist-p', nb(t.ok));
          if (l === 'fr') p.append(sayPair(t.ok));
          card.append(hh, p); card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
          const again = el('button', 'btn ghost ord-again', l === 'fr' ? '↺ Recommencer' : '↺ Play again');
          again.onclick = () => { c._placed = []; c._order = null; KIND.dragmap(c, (box.innerHTML = '', box), l); };
          card.append(again);
        }
      };
      const tryPlace = (k, j) => {   // chip k dropped on ring j
        if (k === j) {
          c._placed.push(k); sel = null; say(true, k); paint();
          if (c._placed.length === n) setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 900);
          return;
        }
        say(false);
        ring[j].g.classList.remove('wrong'); void ring[j].g.getBoundingClientRect(); ring[j].g.classList.add('wrong');
        setTimeout(() => ring[j].g.classList.remove('wrong'), 700);
      };
      // the ring nearest a screen point, if close enough (in frame units)
      const ringAt = (cx, cy) => {
        const m = svg.getScreenCTM(); if (!m) return null;
        const pt = new DOMPoint(cx, cy).matrixTransform(m.inverse());
        let best = null, bd = 120 * 120;
        T.forEach((x, j) => { if (c._placed.includes(j)) return; const dd = (pt.x - ring[j].at[0]) ** 2 + (pt.y - ring[j].at[1]) ** 2; if (dd < bd) { bd = dd; best = j; } });
        return best;
      };
      // drag a chip (pointer), or tap it and then tap a ring
      chips.onpointerdown = e => {
        const b = e.target.closest('.dm-chip'); if (!b) return;
        e.preventDefault();
        const k = +b.dataset.k, x0 = e.clientX, y0 = e.clientY;
        let ghost = null;
        const move = ev => {
          if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 8) return;
          if (!ghost) { ghost = el('div', 'dm-ghost', esc(name(k))); document.body.append(ghost); b.classList.add('lifted'); }
          ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
          const j = ringAt(ev.clientX, ev.clientY);
          ring.forEach((r, q) => r.g.classList.toggle('hover', q === j));
        };
        const up = ev => {
          removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
          ring.forEach(r => r.g.classList.remove('hover'));
          if (ghost) { ghost.remove(); b.classList.remove('lifted'); const j = ringAt(ev.clientX, ev.clientY); if (j != null) tryPlace(k, j); return; }
          sel = sel === k ? null : k; paint();   // a tap: select it
        };
        addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
      };
      svg.onclick = e => {
        const g = e.target.closest('.dm-t'); if (!g || sel == null) return;
        const j = +g.dataset.k; if (!c._placed.includes(j)) tryPlace(sel, j);
      };
      paint();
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
    /* v1.80: a chart, drawn in code in the app's colours (the user, 4 Dec: geography textbooks use graphs). Tap a point
       (or a month) to read about it.
       { type: 'chart', credit?, en: { h, t }, fr: { h, t }, chart: {…}, items?: [{ x, y, lab?: 'up' | 'down', en: { tag, h, t }, fr: { … } }] }
       chart.kind:
         'profile' a river's long profile: { pts: [[km, m], …], xMax, yMax, xStep, yStep, xLabel: { en, fr }, yLabel: { en, fr } }
         'climo'   a climograph: { T: [12 × °C], P: [12 × mm], place: { en, fr } } (rain at twice the temperature scale, as
                   geographers draw them); every month is tappable, items not needed (notes?: { monthIndex: { en, fr } })
         'trend'   a dated line: { pts: [[year, dayOfYear], …], x0, x1, y0, y1 (days of year), yTicks: [doy, …], yLabel }
         v1.89 (sg1): 'pies' (donuts, tap a slice), 'bars' (horizontal bars, tap a row), 'label' (a champagne label drawn in
         code, tap its parts), 'map' (a map picture with tappable villages): see each branch below */
    chart(c, box, l) {
      const t = c[l], C = c.chart, fr = l === 'fr';
      box.append(el('h2', '', nb(t.h)), el('p', 'en small', nb(t.t)));
      const card = el('div', 'tl-card');
      box.append(card);
      const fig = page.querySelector('.ch-pic');
      const X0 = 230, X1 = 1500, Y0 = 760, Y1 = 110;   // the plot area in the 1600×900 frame
      const MON = fr ? ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'] : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const MONL = fr ? ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'] : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const num = v => fr ? String(v).replace('.', ',') : String(v);
      const doyLabel = d => { const dt = new Date(Date.UTC(2001, 0, d)); return fr ? `${dt.getUTCDate()} ${MON[dt.getUTCMonth()]}` : `${dt.getUTCDate()} ${MON[dt.getUTCMonth()]}`; };
      let svg = '', items = c.items || [], custom = false;   // custom: the kind draws its own tappable items (v1.89)
      const axisX = (x) => `<line class="ch-axis" x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}"/>`;
      if (C.kind === 'profile') {
        const sx = v => X0 + v / C.xMax * (X1 - X0), sy = v => Y0 - v / C.yMax * (Y0 - Y1);
        for (let v = 0; v <= C.yMax; v += C.yStep) svg += `<line class="ch-grid" x1="${X0}" y1="${sy(v)}" x2="${X1}" y2="${sy(v)}"/><text class="ch-tick" x="${X0 - 18}" y="${sy(v) + 11}" text-anchor="end">${v}</text>`;
        for (let v = 0; v <= C.xMax; v += C.xStep) svg += `<text class="ch-tick" x="${sx(v)}" y="${Y0 + 46}" text-anchor="middle">${v}</text>`;
        const line = C.pts.map(p => `${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join(' L');
        svg += `<defs><linearGradient id="ch-earth" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a6a3a" stop-opacity=".55"/><stop offset="1" stop-color="#3a2c18" stop-opacity=".25"/></linearGradient></defs>`;
        svg += `<path class="ch-earth" d="M${sx(C.pts[0][0])},${Y0} L${line} L${sx(C.pts[C.pts.length - 1][0])},${Y0} Z"/><path class="ch-river" d="M${line}"/>`;
        svg += axisX() + `<text class="ch-label" x="${(X0 + X1) / 2}" y="${Y0 + 100}" text-anchor="middle">${esc(C.xLabel[l])}</text><text class="ch-label" x="${X0 - 120}" y="${(Y0 + Y1) / 2}" text-anchor="middle" transform="rotate(-90 ${X0 - 120} ${(Y0 + Y1) / 2})">${esc(C.yLabel[l])}</text>`;
        items = items.map(it => ({ ...it, px: sx(it.x), py: sy(it.y) }));
      } else if (C.kind === 'trend') {
        const sx = v => X0 + (v - C.x0) / (C.x1 - C.x0) * (X1 - X0), sy = d => Y0 - (d - C.y0) / (C.y1 - C.y0) * (Y0 - Y1);
        for (const d of C.yTicks) svg += `<line class="ch-grid" x1="${X0}" y1="${sy(d)}" x2="${X1}" y2="${sy(d)}"/><text class="ch-tick" x="${X0 - 18}" y="${sy(d) + 11}" text-anchor="end">${doyLabel(d)}</text>`;
        for (let v = Math.ceil(C.x0 / 10) * 10; v <= C.x1; v += 10) svg += `<text class="ch-tick" x="${sx(v)}" y="${Y0 + 46}" text-anchor="middle">${v}</text>`;
        svg += `<path class="ch-trend" d="M${C.pts.map(p => `${sx(p[0]).toFixed(1)},${sy(p[1]).toFixed(1)}`).join(' L')}"/>`;
        svg += axisX() + `<text class="ch-label" x="${X0 - 150}" y="${(Y0 + Y1) / 2}" text-anchor="middle" transform="rotate(-90 ${X0 - 150} ${(Y0 + Y1) / 2})">${esc(C.yLabel[l])}</text>`;
        items = items.map(it => ({ ...it, px: sx(it.x), py: sy(it.y) }));
      } else if (C.kind === 'climo') {
        const w = (X1 - X0) / 12, sT = v => Y0 - v / 40 * (Y0 - Y1), sP = v => Y0 - v / 80 * (Y0 - Y1);
        for (let v = 0; v <= 40; v += 10) svg += `<line class="ch-grid" x1="${X0}" y1="${sT(v)}" x2="${X1}" y2="${sT(v)}"/><text class="ch-tick ch-t" x="${X0 - 18}" y="${sT(v) + 11}" text-anchor="end">${v}</text><text class="ch-tick ch-p" x="${X1 + 18}" y="${sT(v) + 11}">${v * 2}</text>`;
        svg += `<text class="ch-label ch-t" x="${X0 - 105}" y="${(Y0 + Y1) / 2}" text-anchor="middle" transform="rotate(-90 ${X0 - 105} ${(Y0 + Y1) / 2})">°C</text><text class="ch-label ch-p" x="${X1 + 115}" y="${(Y0 + Y1) / 2}" text-anchor="middle" transform="rotate(90 ${X1 + 115} ${(Y0 + Y1) / 2})">mm</text>`;
        C.P.forEach((p, k) => { svg += `<rect class="ch-bar" x="${X0 + k * w + w * .16}" y="${sP(p)}" width="${w * .68}" height="${Y0 - sP(p)}"/><text class="ch-tick" x="${X0 + k * w + w / 2}" y="${Y0 + 46}" text-anchor="middle">${MON[k]}</text>`; });
        svg += `<path class="ch-temp" d="M${C.T.map((v, k) => `${(X0 + k * w + w / 2).toFixed(1)},${sT(v).toFixed(1)}`).join(' L')}"/>` + axisX();
        items = C.T.map((v, k) => ({ px: X0 + k * w + w / 2, py: sT(v), month: k,
          [l]: { h: MONL[k][0].toUpperCase() + MONL[k].slice(1), t: (fr ? `${num(v)} °C en moyenne · ${num(C.P[k])} mm de pluie` : `${v} °C on average · ${C.P[k]} mm of rain`) + ((C.notes || {})[k] ? ' ' + C.notes[k][l] : '') } }));
      } else if (C.kind === 'pies') {
        /* v1.89 (sg1): side-by-side donuts. pies: [{ en, fr (titles), slices: [{ v (%), color, en: { tag, h, t }, fr }] }];
           every slice is tappable (items come from the slices, in order) */
        custom = true; items = [];
        const n = C.pies.length, R = 255, r0 = 120, cy = 480;
        C.pies.forEach((pie, pi) => {
          const cx = 1600 * (pi + 0.5) / n;
          svg += `<text class="ch-label ch-pietitle" x="${cx}" y="120" text-anchor="middle">${esc(pie[l])}</text>`;
          let a = -Math.PI / 2;
          for (const s of pie.slices) {
            const a1 = a + s.v / 100 * Math.PI * 2, big = a1 - a > Math.PI ? 1 : 0, P = (rr, t) => `${(cx + rr * Math.cos(t)).toFixed(1)},${(cy + rr * Math.sin(t)).toFixed(1)}`;
            const mid = (a + a1) / 2, k = items.length;
            const d = `M${P(R, a)} A${R},${R} 0 ${big} 1 ${P(R, a1)} L${P(r0, a1)} A${r0},${r0} 0 ${big} 0 ${P(r0, a)} Z`;
            const [tx, ty] = P((R + r0) / 2, mid).split(',');
            svg += `<g class="ch-item ch-slicegrp" data-k="${k}" tabindex="0"><path class="ch-slice" d="${d}" style="fill:${s.color}"/>` +
              `<text class="ch-pct" x="${tx}" y="${+ty + 14}" text-anchor="middle">${num(s.v)} %</text>` +
              `<text class="ch-tag" x="${P(R + 60, mid).split(',')[0]}" y="${+P(R + 60, mid).split(',')[1] + 12}" text-anchor="${Math.cos(mid) > 0.25 ? 'start' : Math.cos(mid) < -0.25 ? 'end' : 'middle'}">${esc(s[l].tag)}</text></g>`;
            items.push(s); a = a1;
          }
        });
      } else if (C.kind === 'bars') {
        /* v1.89 (sg1): horizontal bars on one scale. bars: [{ v, color?, en: { tag, h, t }, fr }], unit: { en, fr }, max?;
           each row is tappable. The tiniest bar still shows as a sliver, on purpose */
        custom = true; items = C.bars;
        const max = C.max || Math.max(...C.bars.map(b => b.v)), BX0 = 600, BX1 = 1500, rowH = Math.min(190, 640 / C.bars.length);
        const fmt = v => (fr ? v.toLocaleString('fr-FR') : v.toLocaleString('en-GB')).replace(/ | /g, fr ? ' ' : ',');
        C.bars.forEach((b, k) => {
          const y = 150 + k * rowH, w = Math.max(6, b.v / max * (BX1 - BX0)), h = rowH * 0.5;
          svg += `<g class="ch-item ch-rowgrp" data-k="${k}" tabindex="0"><rect class="ch-hit" x="40" y="${y - 10}" width="1540" height="${rowH - 10}"/>` +
            `<text class="ch-rowlab" x="${BX0 - 30}" y="${y + h / 2 + 12}" text-anchor="end">${esc(b[l].tag)}</text>` +
            `<rect class="ch-hbar" x="${BX0}" y="${y}" width="${w}" height="${h}" rx="8" style="fill:${b.color || 'var(--gold-hi)'}"/>` +
            (w > BX1 - BX0 - 360
              ? `<text class="ch-val in" x="${BX0 + w - 24}" y="${y + h / 2 + 12}" text-anchor="end">${fmt(b.v)} ${esc(C.unit[l])}</text></g>`
              : `<text class="ch-val" x="${BX0 + w + 20}" y="${y + h / 2 + 12}">${fmt(b.v)} ${esc(C.unit[l])}</text></g>`);
        });
        svg += `<line class="ch-axis" x1="${BX0}" y1="130" x2="${BX0}" y2="${150 + C.bars.length * rowH - 20}"/>`;
      } else if (C.kind === 'label') {
        /* v1.89 (sg1): a champagne label drawn in code (made-up grower), with tappable parts.
           lines: [{ y, s (text, same in both languages: it is French on the label), cls }], spots: [{ x, y, w, h, en: { tag, h, t }, fr }] */
        custom = true; items = C.spots;
        svg += `<rect class="lb-card" x="300" y="90" width="1000" height="720" rx="40"/><rect class="lb-rule" x="330" y="120" width="940" height="660" rx="26"/>`;
        svg += C.lines.map(t => `<text class="lb-text ${t.cls || ''}" x="800" y="${t.y}" text-anchor="middle">${esc(t.s)}</text>`).join('');
        svg += C.spots.map((s, k) => `<g class="ch-item lb-spot" data-k="${k}" tabindex="0"><rect class="lb-hot" x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="14"/>` +
          `<circle class="ch-dot" cx="${s.x + s.w + 4}" cy="${s.y + 4}" r="13"/></g>`).join('');
      } else if (C.kind === 'map') {
        /* v1.89 (sg1): a map picture (images/…, 1600×900) with plain dots (no tap) and tappable items { x, y, en: { tag, h, t }, fr } */
        svg += `<image href="${assetUrl('images/' + C.img)}" x="0" y="0" width="1600" height="900"/>`;
        svg += (C.dots || []).map(d => `<circle class="ch-mdot" cx="${d[0]}" cy="${d[1]}" r="10"/>`).join('');
        svg += (C.labels || []).map(t => `<text class="ch-maplab" x="${t.at[0]}" y="${t.at[1]}" text-anchor="${t.anchor || 'middle'}">${esc(t[l])}</text>`).join('');
        items = items.map(it => ({ ...it, px: it.x, py: it.y }));
      } else if (C.kind === 'stages' || C.kind === 'sun') {
        /* v1.96 (the user, 5 Dec: "I love your custom frost pockets diagram … add a bit more learning like that").
           Three side-by-side diagrams drawn in code, each tappable. panels: [{ en: { tag, h, t }, fr }] (three of them).
           'stages': how a witness hill (butte témoin) is left behind as an escarpment wears back: cross-sections, a hard
             capping layer over soft chalk. 'sun': one beam of noon sunlight at 49° N in spring or autumn (41° up) landing on
             a slope turned to the sun, flat ground, and a slope turned away: the gold stripe is the ground it warms. */
        custom = true; items = C.panels;
        const PW = 500, PX = k => 50 + k * 520;
        svg += COL_PAT;
        if (C.kind === 'stages') {
          // surface profiles (x within the panel, y): plateau 300, plain 600; the cap's base at y 400
          const prof = [
            [[0, 300], [300, 300], [420, 600], [500, 600]],
            [[0, 300], [210, 300], [270, 470], [300, 490], [330, 330], [380, 330], [450, 600], [500, 600]],
            [[0, 300], [130, 300], [230, 600], [320, 600], [350, 360], [410, 360], [460, 600], [500, 600]] ];
          prof.forEach((P, k) => {
            const x0 = PX(k), pts = P.map(([x, y]) => `${x0 + x},${y}`).join(' ');
            svg += `<clipPath id="stg-${k}"><polygon points="${pts} ${x0 + PW},800 ${x0},800"/></clipPath>` +
              `<g class="ch-item stg-grp" data-k="${k}" tabindex="0"><rect class="ch-hit" x="${x0}" y="120" width="${PW}" height="740"/>` +
              `<rect class="stg-sky" x="${x0}" y="160" width="${PW}" height="640" rx="18"/><g clip-path="url(#stg-${k})"><rect x="${x0}" y="0" width="${PW}" height="800" fill="url(#p-chalk)"/><rect x="${x0}" y="0" width="${PW}" height="400" fill="url(#p-sand)"/></g>` +
              `<polyline class="stg-surf" points="${pts}"/><rect class="stg-frame" x="${x0}" y="160" width="${PW}" height="640" rx="18"/>` +
              `<text class="stg-num" x="${x0 + 34}" y="225">${k + 1}</text>` +
              `<text class="ch-tag stg-tag" x="${x0 + PW / 2}" y="860" text-anchor="middle">${esc(C.panels[k][l].tag)}</text></g>`;
          });
          svg += `<text class="stg-key" x="70" y="110"><tspan class="stg-key-sand">■</tspan> ${fr ? 'couche dure du sommet' : 'hard capping layer'}   <tspan class="stg-key-chalk">■</tspan> ${fr ? 'craie, plus tendre' : 'softer chalk'}</text>`;
        } else {
          const E = 41 * Math.PI / 180, d = [Math.cos(E), Math.sin(E)], B = 150, TILT = [20, 0, -20];
          svg += `<circle class="sun-disc" cx="80" cy="80" r="58"/>`;
          TILT.forEach((tdeg, k) => {
            const x0 = PX(k), t = tdeg * Math.PI / 180, u = [Math.cos(t), -Math.sin(t)], P0 = [x0 + PW / 2 + 40, 640];
            const L = B / Math.sin(E + t), at = s => [P0[0] + u[0] * s, P0[1] + u[1] * s];
            const g0 = at(-260), g1 = at(260), f0 = at(-L / 2), f1 = at(L / 2);
            svg += `<g class="ch-item sun-grp" data-k="${k}" tabindex="0"><rect class="ch-hit" x="${x0}" y="120" width="${PW}" height="740"/><rect class="stg-sky" x="${x0}" y="150" width="${PW}" height="660" rx="18"/>` +
              `<clipPath id="sun-${k}"><rect x="${x0}" y="150" width="${PW}" height="660" rx="18"/></clipPath><g clip-path="url(#sun-${k})">` +
              `<polygon class="sun-ground" points="${g0[0]},${g0[1]} ${g1[0]},${g1[1]} ${g1[0]},820 ${g0[0]},820"/>`;
            for (let i = 0; i < 5; i++) {
              const g = at(-L / 2 + i * L / 4), s = [g[0] - d[0] * 520, g[1] - d[1] * 520];
              svg += `<line class="sun-ray" x1="${s[0].toFixed(1)}" y1="${s[1].toFixed(1)}" x2="${g[0].toFixed(1)}" y2="${g[1].toFixed(1)}"/><circle class="sun-hit" cx="${g[0].toFixed(1)}" cy="${g[1].toFixed(1)}" r="7"/>`;
            }
            svg += `<line class="sun-foot" x1="${f0[0].toFixed(1)}" y1="${f0[1].toFixed(1)}" x2="${f1[0].toFixed(1)}" y2="${f1[1].toFixed(1)}"/></g>` +
              `<rect class="stg-frame" x="${x0}" y="150" width="${PW}" height="660" rx="18"/>` +
              `<text class="ch-tag stg-tag" x="${x0 + PW / 2}" y="860" text-anchor="middle">${esc(C.panels[k][l].tag)}</text></g>`;
          });
        }
      }
      if (!custom) svg += items.map((it, k) => {
        const tag = it.month != null ? '' : esc((it[l] || {}).tag || ''), up = it.lab !== 'down';
        return `<g class="ch-item" data-k="${k}" tabindex="0"><circle class="ch-hit" cx="${it.px}" cy="${it.py}" r="${it.month != null ? 46 : 34}"/><circle class="ch-dot" cx="${it.px}" cy="${it.py}" r="13"/>` +
          (tag ? `<text class="ch-tag" x="${it.px}" y="${it.py + (up ? -30 : 58)}" text-anchor="${it.anchor || 'middle'}">${tag}</text>` : '') + '</g>';
      }).join('');
      fig.querySelector('.ch-svg')?.remove();
      fig.insertAdjacentHTML('afterbegin', `<svg class="col-svg ch-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid meet">${svg}</svg>`);
      const show = k => {
        c._sel = k; const s = items[k][l];
        fig.querySelectorAll('.ch-item').forEach(g => g.classList.toggle('on', +g.dataset.k === k));
        card.innerHTML = '';
        if (s.tag) card.append(el('div', 'tl-year col-year', esc(s.tag)));
        const hh = el('h3', '', nb(s.h)), p = el('p', 'hist-p', nb(s.t));
        if (fr) { hh.append(sayPair(s.h)); p.append(sayPair(s.t)); }
        card.append(hh, p);
        card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
      };
      fig.onclick = e => { const g = e.target.closest('.ch-item'); if (g) show(+g.dataset.k); };
      fig.onkeydown = e => { const g = e.target.closest('.ch-item'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(+g.dataset.k); } };
      if (items.length) show(c._sel != null && c._sel < items.length ? c._sel : (C.start || 0));
    },
  };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  return { openList, openChapter, featured, isDone: id => !!db.get('done', {})[id],
    // v1.121: 0–100 for the progress meter (finished = 100; else the furthest page reached, or before v1.121 the page it's on)
    progressOf: id => {
      if (db.get('done', {})[id]) return 100;
      const ch = HISTORY.find(c => c.id === id); if (!ch) return 0;
      const far = Math.max(db.get('far', {})[id] || 0, db.get('at.' + id, 0) || 0);
      return Math.round(far / ch.chunks.length * 100);
    }, // v1.73: chapters now uncork with their week (Weekly), so the menu no longer names the Tuesday "featured" one: it
    // could name a chapter that is still corked
    menuLabel: () => 'Little bites of history, week by week' };
})();
