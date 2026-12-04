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
    if (c.photo && !c.paint) {   // not repainted yet: the photo alone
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
      if (first.naturalWidth / first.naturalHeight >= 1.25) return;
      fig.classList.add('tall');
      const bg = el('img', 'blur-bg'); bg.alt = ''; bg.src = first.src;
      fig.prepend(bg);
    }, { once: true });
    return fig;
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
    const draw = l => { lang = l; text.innerHTML = ''; (KIND[c.type] || KIND.read)(c, text, l); text.classList.toggle('fr', l === 'fr'); };
    // v1.73 (the user): ‹ › under the words too, out at the edges of the text column: easier to reach in landscape
    const foot = el('div', 'hist-foot', `<button class="nav-btn prev" aria-label="Précédent · back">‹</button><button class="nav-btn next" aria-label="Suivant · next">›</button>`);
    foot.querySelector('.prev').disabled = i === 0;
    foot.querySelector('.prev').onclick = () => go(i - 1);
    foot.querySelector('.next').onclick = () => go(i + 1);
    side.append(langSwitch(draw), text, foot);
    if (c.type === 'read') body.append(picture(c));
    if (c.type === 'timeline') body.append(el('figure', 'hist-pic painted no-photo tl-pic'));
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
      const ticks = el('div', 'tl-ticks', ev.map((e, k) => `<button data-k="${k}"><i></i><span>${e.year}</span></button>`).join(''));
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
        if (now) { const pic = picture(e); pic.classList.add('tl-pic', 'fade-in'); now.replaceWith(pic); }
      };
      range.oninput = () => showEv(Math.round(+range.value));
      range.onchange = () => { range.value = Math.round(+range.value); };
      ticks.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { range.value = b.dataset.k; showEv(+b.dataset.k); } };
      range.value = 0; showEv(0);
    },
  };

  return { openList, openChapter, featured, isDone: id => !!db.get('done', {})[id], // v1.73: chapters now uncork with their week (Weekly), so the menu no longer names the Tuesday "featured" one: it
    // could name a chapter that is still corked
    menuLabel: () => 'Little bites of history, week by week' };
})();
