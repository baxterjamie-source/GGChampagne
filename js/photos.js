/* « Nos photos » : our trip photos, shared between the two phones (v1.84). Plan: the user, 4 Dec 2026.
   - one photo store for the whole app: the 📷 button on the menu (between the ? bottle and the ✉), and « Notez-le ! »
     (a photo added to an item is a photo placed at that item; v1.83's one-photo-per-item store is retired)
   - shrunk on the phone: 1600 px on the long side, JPEG ~300 KB (at most ~400 KB), plus a 360 px square thumbnail
     (~20–30 KB); kept as raw bytes, not base64 text (a third smaller). The free 1 GiB (shared with GG Mini) holds ~3,000.
   - grouped by place: the trip's itinerary items (champagneTrip_items, the same list as « Notez-le ! »). A photo's place
     is the one picked by hand (itemId), or else a best guess from when it was TAKEN (the photo's own EXIF date, or the
     file's date): the item of that day whose (estimated) time it falls after; early mornings go to last night's hotel.
   - SECRECY: the items name the bookings, so they are read only once the trip has uncorked (Ratings.isOpen(), 17 June,
     or ?preview). Before that every photo is « Non classées » and no place name is ever loaded.
   - a place with no photos isn't shown.
   Collections: champagneTrip_pics/<id>     { by ('S'|'J'|''), taken ('2027-06-18T14:32', the wall clock where taken),
                                               src ('exif'|'file'), itemId ('' = guess), w, h, kb, thumb (Bytes), created }
                champagneTrip_picsFull/<id> { data (Bytes, the 1600 px JPEG) }: read only when the photo is opened
   Dev: ?photos&mute (as today: all « Non classées »), ?photos&preview&mute (the trip open, places shown). */
'use strict';

const Photos = (() => {
  const PICS = 'champagneTrip_pics', FULL = 'champagneTrip_picsFull', ITEMS = 'champagneTrip_items';
  const MAX = 1600, THUMB = 360, AIM_KB = 400, HARD_KB = 900;
  const DAYS = ['2027-06-17', '2027-06-18', '2027-06-19', '2027-06-20', '2027-06-21', '2027-06-22', '2027-06-23'];
  const KINDS = { house: '🍾', wine: '🍷', restaurant: '🍽️', hotel: '🏰', sight: '⛪', activity: '✨', other: '📍' };
  const WHO = { S: 'Stephanie', J: 'Jamie' };
  const FACES = { S: 'SandJ/head_S.png', J: 'SandJ/head_J.png' };
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const who = () => { try { return localStorage.getItem('rate.who') || ''; } catch { return ''; } };
  const setWho = k => { try { localStorage.setItem('rate.who', k); } catch { } };
  const face = w => FACES[w] ? `<img class="rate-face" alt="" src="${assetUrl('images/' + FACES[w])}">` : '';
  const tripOpen = () => Ratings.isOpen();

  let fs = null, db = null, started = false, pics = [], page = null, birdsWas = 0, busy = '', error = '';
  // v1.85: the trip items come from « Le voyage » (date-locked by Firestore); place names only on the trip
  let items = [];
  document.addEventListener('itemschanged', () => { items = tripOpen() ? Ratings.items() : []; render(); if (V) caption(); });
  const thumbs = {};   // id → object URL of the thumbnail
  const fulls = new Map();   // id → object URL of the full photo (the last 12 kept)

  /* ---------- Firebase: the same connection as « Notez-le ! » ---------- */
  async function start() {
    if (started) return;
    started = true;
    try { ({ fs, db } = await Ratings.firebase()); } catch (e) { started = false; error = 'offline'; render(); return; }
    const bad = e => { error = e.code === 'permission-denied' ? 'rules' : 'offline'; render(); };
    fs.onSnapshot(fs.collection(db, PICS), s => {
      pics = s.docs.map(d => ({ id: d.id, ...d.data() }));
      error = ''; changed();
    }, bad);
    if (tripOpen()) Ratings.listen();
  }
  function changed() { render(); document.dispatchEvent(new Event('photoschanged')); if (V) caption(); }
  const bytesUrl = b => URL.createObjectURL(new Blob([b.toUint8Array()], { type: 'image/jpeg' }));
  function thumbUrl(p) {
    if (!thumbs[p.id] && p.thumb?.toUint8Array) thumbs[p.id] = bytesUrl(p.thumb);
    return thumbs[p.id] || '';
  }
  async function fullUrl(id) {
    if (fulls.has(id)) return fulls.get(id);
    const s = await fs.getDoc(fs.doc(db, FULL, id));
    if (!s.exists()) return '';
    const u = bytesUrl(s.data().data);
    fulls.set(id, u);
    if (fulls.size > 12) { const [k, v] = fulls.entries().next().value; URL.revokeObjectURL(v); fulls.delete(k); }
    return u;
  }

  /* ---------- places: chosen by hand, or guessed from when the photo was taken ---------- */
  const mins = t => { const m = /^(\d\d):(\d\d)/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const byId = id => items.find(i => i.id === id);
  const sortDay = list => list.sort((a, b) => (a.order ?? 500) - (b.order ?? 500) || (a.time || '').localeCompare(b.time || '') || a.id.localeCompare(b.id));
  const dayItems = d => sortDay(items.filter(i => i.day === d && !i.parent));
  // each item's time, or an estimate: between the timed ones around it, else 1 h 30 apart; a last untimed restaurant is dinner
  function estimate(list) {
    const t = list.map(i => mins(i.time));
    const est = t.slice();
    for (let i = 0; i < list.length; i++) {
      if (t[i] != null) continue;
      let p = i - 1; while (p >= 0 && t[p] == null) p--;
      let n = i + 1; while (n < list.length && t[n] == null) n++;
      if (p >= 0 && n < list.length) est[i] = t[p] + (t[n] - t[p]) * (i - p) / (n - p);
      else if (p >= 0) est[i] = t[p] + 90 * (i - p);
      else if (n < list.length) est[i] = t[n] - 90 * (n - i);
      else est[i] = 600 + 120 * i;
      if (list[i].kind === 'restaurant' && n >= list.length) est[i] = Math.max(est[i], 19 * 60);
    }
    return est;
  }
  function lastHotel(before) {
    for (let k = DAYS.indexOf(before) - 1; k >= 0; k--) {
      const h = dayItems(DAYS[k]).filter(i => i.kind === 'hotel').pop();
      if (h) return h.id;
    }
    return '';
  }
  function guess(taken) {
    const d = (taken || '').slice(0, 10), t = mins((taken || '').slice(11));
    if (!DAYS.includes(d) || t == null) return '';
    const list = dayItems(d), est = estimate(list);
    let pick = -1;
    est.forEach((e, i) => { if (e <= t + 15) pick = i; });   // a photo a little before we sit down still counts
    if (pick >= 0) return list[pick].id;
    return lastHotel(d) || list[0]?.id || '';   // breakfast: where we slept
  }
  // the item a photo belongs to ('' = not sorted); never anything before the trip uncorks
  function placeOf(p) {
    if (!tripOpen() || !items.length) return '';
    if (p.itemId && byId(p.itemId)) return p.itemId;
    return guess(p.taken);
  }
  const groupOf = p => { const id = placeOf(p), it = byId(id); return it?.parent && byId(it.parent) ? it.parent : id; };
  const byTaken = (a, b) => (a.taken || '').localeCompare(b.taken || '') || a.id.localeCompare(b.id);
  const forItem = id => pics.filter(p => placeOf(p) === id).sort(byTaken);

  /* ---------- the photo's own date (EXIF DateTimeOriginal), read from the JPEG's first 128 KB ---------- */
  async function exifDate(file) {
    try {
      const v = new DataView(await file.slice(0, 131072).arrayBuffer());
      if (v.getUint16(0) !== 0xFFD8) return '';
      let o = 2;
      while (o + 4 < v.byteLength) {
        const mark = v.getUint16(o), len = v.getUint16(o + 2);
        if (mark === 0xFFE1 && v.getUint32(o + 4) === 0x45786966) {   // APP1 « Exif »
          const T = o + 10, le = v.getUint16(T) === 0x4949;
          const u16 = x => v.getUint16(x, le), u32 = x => v.getUint32(x, le);
          const tag = (ifd, want) => { const n = u16(ifd); for (let i = 0; i < n; i++) { const e = ifd + 2 + i * 12; if (u16(e) === want) return e; } return 0; };
          const str = e => { let s = '', p = T + u32(e + 8); for (let i = 0; i < 19; i++) s += String.fromCharCode(v.getUint8(p + i)); return s; };
          const ifd0 = T + u32(T + 4);
          const ex = tag(ifd0, 0x8769);
          let e = ex ? tag(T + u32(ex + 8), 0x9003) : 0;   // DateTimeOriginal
          if (!e) e = tag(ifd0, 0x0132);                    // DateTime
          if (!e) return '';
          const m = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(str(e));
          return m && m[1] !== '0000' ? `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}` : '';
        }
        if ((mark & 0xFF00) !== 0xFF00 || mark === 0xFFDA) break;
        o += 2 + len;
      }
    } catch { }
    return '';
  }
  const pad = n => String(n).padStart(2, '0');
  const wall = ms => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };

  /* ---------- shrinking: 1600 px JPEG under ~400 KB, and a 360 px square thumbnail ---------- */
  function loadImage(file) {
    return new Promise((ok, no) => {
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => { URL.revokeObjectURL(u); ok(im); };
      im.onerror = () => { URL.revokeObjectURL(u); no(new Error('not an image')); };
      im.src = u;
    });
  }
  const blob = (c, q) => new Promise(r => c.toBlob(r, 'image/jpeg', q));
  async function shrink(file) {
    const im = await loadImage(file);
    const W = im.naturalWidth, H = im.naturalHeight;
    let k = Math.min(1, MAX / Math.max(W, H)), full;
    for (let tries = 0; tries < 4; tries++, k *= .8) {
      const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      let q = .82;
      full = await blob(c, q);
      while (full.size > AIM_KB * 1024 && q > .5) { q -= .08; full = await blob(c, q); }
      if (full.size <= HARD_KB * 1024) { full.w = c.width; full.h = c.height; break; }
    }
    const s = Math.min(W, H), t = document.createElement('canvas'); t.width = t.height = THUMB;
    t.getContext('2d').drawImage(im, (W - s) / 2, (H - s) / 2, s, s, 0, 0, THUMB, THUMB);
    const thumb = await blob(t, .72);
    return { full, thumb };
  }
  const toBytes = async b => fs.Bytes.fromUint8Array(new Uint8Array(await b.arrayBuffer()));

  /* ---------- adding: from the menu's page, or from an item in « Notez-le ! » (then placed there) ---------- */
  function pick(opts = {}) {
    if (!who()) return askWho(() => pick(opts));
    const i = el('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = true; i.hidden = true;
    i.onchange = () => { const f = [...i.files]; i.remove(); if (f.length) add(f, opts); };
    document.body.append(i); i.click();
  }
  async function add(files, { itemId = '' } = {}) {
    await start();
    if (!db) { busy = '📶 No connection: try again once online.'; render(); return; }
    let done = 0, bad = 0;
    for (const f of files) {
      busy = `📷 ${done + 1} / ${files.length}…`; render();
      try {
        const taken = await exifDate(f);
        const { full, thumb } = await shrink(f);
        const id = 'p-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        const meta = { by: who(), taken: taken || wall(f.lastModified || Date.now()), src: taken ? 'exif' : 'file', itemId,
                       w: full.w, h: full.h, kb: Math.round(full.size / 1024), thumb: await toBytes(thumb), created: fs.serverTimestamp() };
        // not awaited: offline they wait on the phone and go when it's back; the listener shows them at once
        fs.setDoc(fs.doc(db, FULL, id), { data: await toBytes(full) }).catch(fail);
        fs.setDoc(fs.doc(db, PICS, id), meta).catch(fail);
        done++;
      } catch { bad++; }
    }
    busy = bad ? `📷 ${bad} photo${bad > 1 ? 's' : ''} couldn't be read (not a photo?).` : '';
    render();
    if (busy) setTimeout(() => { busy = ''; render(); }, 6000);
  }
  function fail(e) { busy = e?.code === 'permission-denied' ? '⚙️ Firebase said no: the photo rule isn\'t published yet (reveal_app/FIRESTORE_RULES_ratings.md).' : '📶 Kept on this phone; it goes to the other one once online.'; render(); }

  function askWho(then) {
    const m = el('div', 'photo-modal', `<div class="rate-form"><h3>Qui êtes-vous ?</h3><p>Who's adding photos on this phone? (Asked once.)</p>
      <div class="rate-form-btns">${['S', 'J'].map(k => `<button class="btn" data-w="${k}">${face(k)}${WHO[k]}</button>`).join('')}</div></div>`);
    m.onclick = e => { const b = e.target.closest('[data-w]'); if (b) { setWho(b.dataset.w); m.remove(); then(); } else if (e.target === m) m.remove(); };
    document.body.append(m);
  }

  /* ---------- the page: grouped by place, places with no photos left out ---------- */
  function ensurePage() {
    if (page) return;
    page = el('section', 'screen photos'); page.id = 'photos'; page.setAttribute('aria-label', 'Nos photos');
    document.body.append(page);
  }
  function open() {
    ensurePage();
    if (!page.classList.contains('active')) { if (SFX.birdsGap) { birdsWas = SFX.birdsGap; SFX.birds(false); } Back.push(close); }   // v1.86: the browser's back button closes it
    page.classList.add('active'); requestAnimationFrame(() => page.classList.add('shown'));
    render(); start();
  }
  function close(viaBack) {
    if (viaBack !== true) Back.done(close);
    if (birdsWas) { SFX.birds(true, birdsWas); birdsWas = 0; }
    page.classList.remove('shown'); setTimeout(() => page.classList.remove('active'), 400);
    document.dispatchEvent(new Event('lessonclosed'));
  }
  const dayLabel = d => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const when = taken => { const d = new Date(taken); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) + ' · ' + taken.slice(11, 16); };
  function groups() {
    const out = [], by = {};
    pics.forEach(p => (by[groupOf(p)] ||= []).push(p));
    if (tripOpen()) for (const d of DAYS) for (const it of dayItems(d)) if (by[it.id]) out.push({ it, list: by[it.id].sort(byTaken) });
    if (by['']) out.push({ it: null, list: by[''].sort(byTaken) });
    return out;
  }
  function render() {
    if (!page || !page.classList.contains('active')) return;
    const keep = page.querySelector('.photo-list')?.scrollTop || 0;
    page.innerHTML = '';
    const h = el('header', 'lesson-head', `<button class="round home" aria-label="Menu" title="Menu · back">⌂</button>
      <span class="lesson-title">Nos photos · <i>our photos</i></span>
      <button class="photo-add">＋ Photos</button>`);
    h.querySelector('.home').onclick = close;
    h.querySelector('.photo-add').onclick = () => pick();
    page.append(h);
    const list = el('div', 'photo-list');
    if (error === 'rules') list.append(el('p', 'rate-note', '⚙️ Firebase says no yet: the photo rule isn\'t published (reveal_app/FIRESTORE_RULES_ratings.md).'));
    else if (error) list.append(el('p', 'rate-note', '📶 No connection right now. Photos you add wait on this phone and go once you\'re back online.'));
    if (busy) list.append(el('p', 'rate-note', esc(busy)));
    const gs = groups(), order = gs.flatMap(g => g.list);
    if (!pics.length && !error) {
      const empty = el('div', 'photo-empty', `<p>📷</p><p>No photos yet. Add some from this phone's camera or gallery: they appear on both phones.</p>`);
      const b = el('button', 'btn', '＋ Ajouter des photos'); b.onclick = () => pick();
      empty.append(b); list.append(empty);
    }
    for (const g of gs) {
      const it = g.it;
      list.append(el('h3', 'photo-place', it
        ? `<span>${KINDS[it.kind] || '📍'}</span> ${esc(it.name)} <small>${dayLabel(it.day)}${it.time ? ' · ' + it.time : ''}</small>`
        : `<span>📷</span> Non classées <small>${tripOpen() ? 'not placed on the trip' : 'not sorted yet'}</small>`));
      list.append(grid(g.list, order));
    }
    if (pics.length) {
      const mb = pics.reduce((s, p) => s + (p.kb || 0) + 25, 0) / 1024;
      list.append(el('p', 'photo-foot', `${pics.length} photo${pics.length > 1 ? 's' : ''} · ${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB of our 1 GB`));
    }
    page.append(list);
    list.scrollTop = keep;
  }
  // a grid of thumbnails; a tap opens the viewer on the whole sequence (nav = every photo in display order)
  function grid(list, nav = list) {
    const g = el('div', 'photo-grid');
    for (const p of list) {
      const b = el('button', 'photo-thumb', `<img alt="" src="${thumbUrl(p)}">`);
      b.title = when(p.taken);
      b.onclick = () => view(nav, nav.indexOf(p));
      g.append(b);
    }
    return g;
  }

  /* ---------- the viewer: full size, ‹ › over it, ✕, swipe, ← → Esc ---------- */
  let V = null;
  function view(list, i) {
    if (!list.length) return;
    if (V) V.box.remove(); else Back.push(closeView);   // v1.86: back closes the photo, not the app
    const box = el('div', 'photo-view', `<img class="pv-img" alt="">
      <button class="round pv-x" aria-label="Fermer · close">✕</button>
      <button class="pv-nav pv-prev" aria-label="Précédente · previous">‹</button>
      <button class="pv-nav pv-next" aria-label="Suivante · next">›</button>
      <div class="pv-cap"></div>`);
    V = { box, list: list.map(p => p.id), i };
    box.querySelector('.pv-x').onclick = closeView;
    box.querySelector('.pv-prev').onclick = e => { e.stopPropagation(); step(-1); };
    box.querySelector('.pv-next').onclick = e => { e.stopPropagation(); step(1); };
    box.onclick = e => { if (e.target === box) closeView(); };
    let x0 = null;
    box.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    box.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });
    document.body.append(box);
    show();
  }
  function closeView(viaBack) { if (!V) return; if (viaBack !== true) Back.done(closeView); V.box.remove(); V = null; }
  function step(d) { if (!V) return; V.i = (V.i + d + V.list.length) % V.list.length; show(); }
  document.addEventListener('keydown', e => {
    if (!V) return;
    const ask = V.box.querySelector('.pv-confirm');
    if (ask) { if (e.key === 'Escape') ask.remove(); return; }
    if (e.key === 'Escape') closeView(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
  });
  async function show() {
    const id = V.list[V.i], p = pics.find(x => x.id === id), box = V.box;
    if (!p) { closeView(); return; }
    const img = box.querySelector('.pv-img');
    img.src = thumbUrl(p); img.classList.add('soft');
    box.querySelectorAll('.pv-nav').forEach(b => b.hidden = V.list.length < 2);
    const cap = caption();
    try {
      const u = await fullUrl(id);
      if (V && V.list[V.i] === id && u) { img.src = u; img.classList.remove('soft'); }
      else if (V && V.list[V.i] === id) cap.querySelector('span').append(' · 📶 the full photo arrives once the other phone has signal');
      const nx = V && V.list[(V.i + 1) % V.list.length];
      if (nx && nx !== id) fullUrl(nx).catch(() => { });   // the next one, ready for the swipe
    } catch { }
  }
  // the place, date, who, n / N; the place picker (once the trip is open) and « Supprimer » with its own confirm
  function caption() {
    const id = V.list[V.i], p = pics.find(x => x.id === id), box = V.box;
    const cap = box.querySelector('.pv-cap');
    if (!p) return cap;
    if (box.querySelector('.pv-confirm')) return cap;   // don't redraw under an open « are you sure? »
    const it = byId(placeOf(p));
    cap.innerHTML = `<b>${it ? `${KINDS[it.kind] || '📍'} ${esc(it.name)}` : '📷 Non classée'}</b>
      <span>${esc(when(p.taken))}${p.by && WHO[p.by] ? ` · ${face(p.by)}${WHO[p.by]}` : ''} · ${V.i + 1} / ${V.list.length}</span>
      <span class="pv-acts"></span>`;
    const acts = cap.querySelector('.pv-acts');
    if (tripOpen() && items.length) {
      const sel = el('select', 'pv-place'); sel.title = 'Changer de lieu · move to another place';
      sel.innerHTML = `<option value="">📍 ${p.itemId ? 'Deviner · guess from the time' : 'Lieu deviné · guessed from the time'}</option>` +
        DAYS.map(d => { const l = dayItems(d); return l.length ? `<optgroup label="${dayLabel(d)}">${l.map(i => `<option value="${i.id}"${p.itemId === i.id ? ' selected' : ''}>${KINDS[i.kind] || ''} ${esc(i.name)}</option>`).join('')}</optgroup>` : ''; }).join('');
      sel.onchange = () => { fs.updateDoc(fs.doc(db, PICS, p.id), { itemId: sel.value }).catch(fail); };
      acts.append(sel);
    }
    const del = el('button', 'btn ghost small', '🗑 Supprimer');
    del.onclick = () => askDelete(p);
    acts.append(del);
    return cap;
  }
  function askDelete(p) {
    const c = el('div', 'pv-confirm', `<div class="rate-form"><h3>Supprimer cette photo ?</h3>
      <p>Delete this photo from both phones? This can't be undone.</p>
      <div class="rate-form-btns"><button class="btn ghost pv-no">Annuler</button><button class="btn pv-yes">🗑 Supprimer</button></div></div>`);
    const off = () => c.remove();
    c.querySelector('.pv-no').onclick = e => { e.stopPropagation(); off(); };
    c.onclick = e => { e.stopPropagation(); if (e.target === c) off(); };
    c.querySelector('.pv-yes').onclick = e => {
      e.stopPropagation(); off();
      fs.deleteDoc(fs.doc(db, FULL, p.id)).catch(fail); fs.deleteDoc(fs.doc(db, PICS, p.id)).catch(fail);
      V.list.splice(V.list.indexOf(p.id), 1);
      if (!V.list.length) closeView(); else { V.i %= V.list.length; show(); }
    };
    V.box.append(c);
  }

  return { open, start, pick, add, view, forItem, grid, thumbUrl, count: id => forItem(id).length, placeAt: guess };
})();
