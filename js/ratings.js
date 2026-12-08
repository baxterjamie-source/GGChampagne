/* « Le voyage » : the trip, day by day, uncorking week by week; on the trip, « Notez-le ! » inside it (v1.85).
   History: « Notez-le ! » (v1.31, the user 1 Dec 2026, MENU_IDEAS.md §2): two phones (Stephanie, Jamie), each rates every
   trip item 1–5 whole bottles + one comment, our average and top three; the items live ONLY in Firestore (gg-mini-crossword),
   never in this public repo, because they name the bookings. v1.83: « ＋ Ajouter » on every day (a popup: icons, 🍷 wines
   under the visit they were tasted at, style, vintage). v1.84: photos in « Nos photos » (js/photos.js).
   v1.85 (the user, 4 Dec 2026): the itinerary page, merged with « Notez-le ! » into one page, « Le voyage » (the menu's
   Notez-le card is gone):
   - GROWS WEEK BY WEEK: open from Christmas. Each item has an `unlock` date (its map pin's Friday, or its hotel's, or a
     default; set in reveal_app/tools/seed_ratings_items.js) and a Firestore rule refuses to send it before then. Until then
     a nameless corked row stands in its place (champagneTrip_slots: day, time, order, unlock; no name, no kind).
   - each item: address (a Google Maps link), « Voir sur la carte » (its pin), phone and website when known, its photos.
   - from 17 June (the trip): rating, « ＋ Ajouter », wines, photos, « maintenant » on what's on now; it opens on today.
   - one list, all 7 days, with day chips at the top.
   Collections: champagneTrip_items/<id> { name, kind, day, time, order, unlock, place?, address?, pin?, phone?, web?,
                                           custom, addedBy?, parent?, house?, style?, vintage? }   (read only from unlock)
                champagneTrip_slots/<s01…> { day, time, order, unlock }                             (open, nameless)
                champagneTrip_ratings/<itemId>_<S|J> { itemId, who, bottles, comment, updatedAt }
   Dev: ?voyage&mute (as Steph today), ?voyage&preview&mute (Jamie: everything, the trip on; needs the preview key that
   La carte asks for), ?voyage&preview&asof=2027-03-01&mute (as of that day). ?ratings still works. */
'use strict';

const Ratings = (() => {
  const TRIP = new Date('2027-06-17T00:00:00');
  const FB = {
    apiKey: 'AIzaSyDPRO3fS8hrhU2Mbe17U9TEgx1IR3ig3T0', authDomain: 'gg-mini-crossword.firebaseapp.com',
    projectId: 'gg-mini-crossword', storageBucket: 'gg-mini-crossword.firebasestorage.app',
    messagingSenderId: '1059859771208', appId: '1:1059859771208:web:43d0f51b589e903a9dcd7d',
  };
  const SDK = 'https://www.gstatic.com/firebasejs/10.13.2/';
  const ITEMS = 'champagneTrip_items', SLOTS = 'champagneTrip_slots', RATES = 'champagneTrip_ratings';
  // v1.106: flights (Jun 17 out, Jun 23 home)
  const KINDS = { house: '🍾', wine: '🍷', restaurant: '🍽️', hotel: '🏰', sight: '⛪', activity: '✨', flight: '✈️', other: '📍' };
  const KIND_LABEL = { house: 'Maison', wine: 'Vin', restaurant: 'Restaurant', hotel: 'Hôtel', sight: 'Visite', activity: 'Activité', flight: 'Vol', other: 'Autre' };
  const STYLES = ['Brut', 'Rosé', 'Blanc de blancs', 'Blanc de noirs', 'Extra brut', 'Brut nature', 'Demi-sec'];
  const DAYS = ['2027-06-17', '2027-06-18', '2027-06-19', '2027-06-20', '2027-06-21', '2027-06-22', '2027-06-23'];
  const WHO = { S: 'Stephanie', J: 'Jamie' };
  const params = new URLSearchParams(location.search);
  const preview = params.has('preview') || params.has('ratings');
  // Jamie's preview: everything, as of ?asof= (default: the whole trip, rating on)
  const ASOF = preview && params.get('asof') ? new Date(params.get('asof') + 'T23:59:00') : null;
  const asOf = () => ASOF ? ASOF.getTime() : preview ? new Date('2027-06-20T12:00:00').getTime() : Date.now();
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get: (k, d) => { try { return localStorage.getItem('rate.' + k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('rate.' + k, v); } catch { } } };
  const FACES = { S: 'SandJ/head_S.png', J: 'SandJ/head_J.png' };   // cut from SandJ/S-J_cheers.jfif (v1.83)
  const face = (w, cls = 'rate-face') => FACES[w] ? `<img class="${cls}" alt="" src="${assetUrl('images/' + FACES[w])}">` : '';
  const ms = t => t?.toMillis ? t.toMillis() : t ? +new Date(t) : 0;

  let fs = null, db = null, page = null, items = [], slots = [], rates = {}, open = null, unsub = [], birdsWas = 0, error = '', saved = {};
  let real = [], slotsReal = [], prev = null, listening = false;
  let modal = null, flash = '', jumped = false;
  document.addEventListener('photoschanged', () => render());

  const isTrip = () => asOf() >= TRIP.getTime();
  const dayLabel = d => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const chipLabel = d => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' });
  const shortDate = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  const avg = id => { const v = ['S', 'J'].map(w => rates[`${id}_${w}`]?.bottles || 0).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  const fmt = n => (Math.round(n * 2) / 2).toString().replace('.', ',');
  const fail = e => e?.code === 'permission-denied' ? '⚙️ Firebase said no: a Firestore rule is missing (reveal_app/FIRESTORE_RULES_ratings.md).' : '📶 Kept on this phone; it will reach the other phone once online.';
  const sortDay = (a, b) => (a.order ?? 500) - (b.order ?? 500) || (a.time || '').localeCompare(b.time || '') || String(a.id).localeCompare(String(b.id));

  /* ---------- Firebase (loaded only when the page opens, so the reveal app never waits on it) ---------- */
  async function connect() {
    if (db) return;
    const [app, f] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore.js')]);
    fs = f;
    const fbApp = app.getApps().find(a => a.name === 'ggchampagne') || app.initializeApp(FB, 'ggchampagne');
    try {   // offline first: the cellars have no signal, so ratings are kept on the phone and sent when it's back
      db = f.initializeFirestore(fbApp, { localCache: f.persistentLocalCache({ tabManager: f.persistentMultipleTabManager() }) });
    } catch { db = f.getFirestore(fbApp); }
  }
  // the items the rule lets through (unlock ≤ now), plus the nameless corked slots; Jamie's preview reads its secret copy
  async function listen() {
    if (listening) return;
    listening = true;
    await connect();
    const bad = e => { error = e.code === 'permission-denied' ? 'rules' : (e.message || 'error'); render(); };
    const now = fs.Timestamp.fromMillis(Date.now() - 120000);   // a little behind the server clock, so the rule accepts the query
    unsub.push(fs.onSnapshot(fs.query(fs.collection(db, ITEMS), fs.where('unlock', '<=', now)), s => {
      real = s.docs.map(d => ({ id: d.id, ...d.data() })); error = ''; merge();
    }, bad));
    unsub.push(fs.onSnapshot(fs.collection(db, SLOTS), s => { slotsReal = s.docs.map(d => ({ id: d.id, ...d.data() })); merge(); }, () => { }));
    unsub.push(fs.onSnapshot(fs.collection(db, RATES), s => { rates = {}; s.docs.forEach(d => rates[d.id] = d.data()); render(); }, bad));
    let pkey = ''; try { pkey = localStorage.getItem('map.pkey') || ''; } catch { }
    if (preview && pkey) {
      try { prev = (await fs.getDocs(fs.collection(db, 'champagneTrip_preview', pkey, 'items'))).docs.map(d => ({ id: d.id, ...d.data() })); }
      catch { prev = null; }
      merge();
    }
  }
  function merge() {
    const t = asOf();
    if (prev) {   // preview: everything from the secret copy, shown as of the chosen day; our own additions on top
      const have = new Set(prev.map(i => i.id));
      items = prev.filter(i => ms(i.unlock) <= t).concat(real.filter(i => !have.has(i.id)));
      slots = prev.filter(i => ms(i.unlock) > t).map(i => ({ id: 's-' + i.id, day: i.day, time: i.time, order: i.order, unlock: i.unlock }));
    } else {
      items = real;
      slots = slotsReal.filter(s => ms(s.unlock) > t);
    }
    if (!preview) store.set('seen', String(items.filter(i => !i.custom).length));   // the menu card's count (Steph's real view only)
    render();
    document.dispatchEvent(new Event('itemschanged'));
  }
  async function saveRating(id, bottles, comment) {
    const who = store.get('who');
    // v1.87: no bottles and no comment = no rating at all (cleared), so nobody is held to a tap that was only a look
    if (!bottles && !comment.trim()) return fs.deleteDoc(fs.doc(db, RATES, `${id}_${who}`));
    await fs.setDoc(fs.doc(db, RATES, `${id}_${who}`), { itemId: id, who, bottles, comment: comment.slice(0, 2000), updatedAt: fs.serverTimestamp() });
  }
  // writes are not awaited: offline they only resolve once the phone is back online, but the listener shows them at once
  const send = writes => Promise.all(writes).catch(e => { flash = fail(e); render(); });
  function addItem(d) {
    const id = 'x-' + Date.now().toString(36);
    // our own additions are open at once (an unlock in the past, so the date rule lets them through)
    const it = { name: d.name.slice(0, 120), kind: d.kind, day: d.day, time: d.time || '', place: '', order: 900, custom: true,
                 addedBy: store.get('who'), unlock: fs.Timestamp.fromDate(new Date('2026-12-25T00:00:00Z')) };
    if (d.parent) it.parent = d.parent;
    if (d.kind === 'wine') Object.assign(it, { house: (d.house || '').slice(0, 80), style: d.style || '', vintage: d.vintage || 'NV' });
    const w = [fs.setDoc(fs.doc(db, ITEMS, id), it)];
    if (d.files?.length) Photos.add(d.files, { itemId: id });   // v1.84: into « Nos photos », placed at the new item
    open = id;
    send(w);
  }
  // the camera or the gallery (the phone offers both for an image input without « capture »); several at once
  function pickFiles(then) {
    const i = el('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = true; i.hidden = true;
    i.onchange = () => { const f = [...i.files]; i.remove(); if (f.length) then(f); };
    document.body.append(i); i.click();
  }

  /* ---------- screen ---------- */
  function ensurePage() {
    if (page) return;
    page = el('section', 'screen ratings'); page.id = 'ratings'; page.setAttribute('aria-label', 'Le voyage');
    document.body.append(page);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal) closeModal(); });
  }
  async function openPage() {
    ensurePage();
    if (!page.classList.contains('active') && SFX.birdsGap) { birdsWas = SFX.birdsGap; SFX.birds(false); }   // quiet, like La Champagne
    page.classList.add('active'); requestAnimationFrame(() => page.classList.add('shown'));
    if (isTrip() && !store.get('who')) return askWho();
    jumped = false;
    render();
    try { await listen(); Photos.start(); } catch (e) { error = 'offline'; render(); }
  }
  // quiet = going straight on to another screen (the map): no « back to the menu »
  function close(quiet = false) {
    if (birdsWas && !quiet) { SFX.birds(true, birdsWas); birdsWas = 0; }
    if (modal) { modal.remove(); modal = null; }
    page.classList.remove('shown'); setTimeout(() => page.classList.remove('active'), 400);
    if (!quiet) document.dispatchEvent(new Event('lessonclosed'));
  }
  function head() {
    const who = store.get('who');
    const h = el('header', 'lesson-head', `<button class="round home" aria-label="Menu" title="Menu · back">⌂</button>
      <span class="lesson-title">Le voyage · <i>${isTrip() ? 'day by day, rate it out of 5 🍾' : 'our trip, day by day'}</i></span>
      ${isTrip() ? `<button class="who-chip" title="Changer · switch person">${face(who)}${who ? WHO[who] : '?'}</button>` : ''}`);
    h.querySelector('.home').onclick = () => close();
    const wc = h.querySelector('.who-chip'); if (wc) wc.onclick = askWho;
    return h;
  }
  function askWho() {
    page.innerHTML = ''; page.append(head());
    const box = el('div', 'rate-who', `<h2>Qui êtes-vous ?</h2><p>Who's rating on this phone? (Asked once; tap your name at the top to change.)</p>`);
    for (const k of ['S', 'J']) {
      const b = el('button', 'btn', `${face(k)}${WHO[k]}`);
      b.onclick = () => { store.set('who', k); openPage(); };
      box.append(b);
    }
    page.append(box);
  }
  function bottles(n, cls = '') { return `<span class="bottles ${cls}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= Math.round(n) ? 'on' : ''}">🍾</i>`).join('')}</span>`; }
  const byId = id => items.find(i => i.id === id);
  const wines = id => items.filter(i => i.parent === id).sort((a, b) => a.id.localeCompare(b.id));
  const today = () => { const d = new Date(asOf()); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  // what's on now (the photo place guess, from the clock): only on the trip
  function nowItem() {
    if (!isTrip() || !DAYS.includes(today())) return '';
    const d = new Date(asOf());
    return Photos.placeAt(`${today()}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`);
  }

  function render() {
    if (!page || !page.classList.contains('active') || (isTrip() && !store.get('who'))) return;
    const keep = page.querySelector('.rate-list')?.scrollTop || 0;
    const editing = document.activeElement && page.contains(document.activeElement) && /TEXTAREA|INPUT|SELECT/.test(document.activeElement.tagName);
    if (editing) return;   // don't redraw under her thumbs; the next change redraws
    page.innerHTML = ''; page.append(head());
    const trip = isTrip(), td = today(), now = nowItem();
    // the day chips: jump to a day
    const chips = el('nav', 'voy-days');
    for (const d of DAYS) {
      const c = el('button', 'voy-day' + (trip && d === td ? ' today' : ''), chipLabel(d));
      c.onclick = () => page.querySelector(`[data-day="${d}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      chips.append(c);
    }
    page.append(chips);
    const list = el('div', 'rate-list');
    if (error === 'rules') list.append(el('p', 'rate-note', '⚙️ Firebase says no yet: the Firestore rule for « Le voyage » hasn\'t been added. See reveal_app/FIRESTORE_RULES_ratings.md.'));
    else if (error) list.append(el('p', 'rate-note', '📶 No connection right now. Your ratings are kept on this phone and sent when you\'re back online.'));
    if (flash) { const n = el('p', 'rate-note', esc(flash)); list.append(n); flash = ''; }
    if (!trip) {
      const n = items.filter(i => !i.custom).length, all = n + slots.length;
      list.append(el('p', 'voy-intro', all
        ? `🍾 <b>${n}</b> of ${all} uncorked so far. One pops every Friday; the corked ones are still a surprise.`
        : '🍾 Our days in Champagne, uncorking one by one between now and June.'));
    }
    // top three so far (both of us), a little souvenir as it fills in
    const ranked = items.filter(i => avg(i.id)).sort((a, b) => avg(b.id) - avg(a.id)).slice(0, 3);
    if (ranked.length) {
      const top = el('div', 'rate-top', '<h3>🏆 Nos préférés · our favourites so far</h3>');
      ranked.forEach((it, k) => top.append(el('div', 'rate-top-row', `<b>${['🥇', '🥈', '🥉'][k]}</b> ${KINDS[it.kind] || ''} ${esc(it.name)} <span class="avg">🍾 ${fmt(avg(it.id))}</span>`)));
      list.append(top);
    }
    for (const d of DAYS) {
      const h = el('div', 'rate-day-row', `<h3 class="rate-day">${dayLabel(d)}${trip && d === td ? ' <small class="voy-today">aujourd\'hui</small>' : ''}</h3>`);
      h.dataset.day = d;
      if (trip) {
        const add = el('button', 'rate-day-add', '＋ Ajouter'); add.title = 'Ajouter quelque chose · add something to this day';
        add.onclick = () => openModal({ day: d });
        h.append(add);
      }
      list.append(h);
      // a wine whose visit is gone shows on its own; corked slots sit among the open items in their place
      const tops = items.filter(i => i.day === d && !(i.parent && byId(i.parent))).map(i => ({ ...i, _item: true }))
        .concat(slots.filter(s => s.day === d)).sort(sortDay);
      if (!tops.length) list.append(el('p', 'rate-empty', 'Rien encore · nothing yet'));
      tops.forEach(it => {
        if (!it._item) return list.append(corked(it));
        const item = byId(it.id);
        list.append(row(item, false, now === item.id));
        wines(item.id).forEach(w => list.append(row(w, true)));
      });
    }
    if (!trip) list.append(el('p', 'fine-print', 'From 17 June: we each rate everything out of 5 bottles 🍾, add what we find, and the photos land here.'));
    page.append(list);
    if (modal) page.append(modal);
    list.scrollTop = keep;
    // on the trip, open on today
    if (trip && !jumped && items.length && DAYS.includes(td)) { jumped = true; setTimeout(() => page.querySelector(`.rate-list [data-day="${td}"]`)?.scrollIntoView({ block: 'start' }), 120); }   // the list as it is then (it may have been redrawn)
  }
  function corked(s) {
    return el('div', 'rate-row voy-corked', `<div class="rate-head"><span class="kind">${Bottle.corked('voy-bottle', false)}</span>
      <span class="what"><b>Bientôt débouché</b><small>${s.time ? esc(s.time) + ' · ' : ''}coming soon · uncorks ${shortDate(ms(s.unlock))}</small></span></div>`);
  }
  function details(it) {
    const box = el('div', 'voy-details');
    const addr = it.address || it.place;
    if (it.kind === 'flight') { if (it.place) box.append(el('p', 'voy-link', `✈️ ${esc(it.place)}`)); }   // a route, not an address
    else if (addr) {
      const a = el('a', 'voy-link', `📍 ${esc(addr)}`);
      a.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(it.address || `${it.name}, ${it.place}`);
      a.target = '_blank'; a.rel = 'noopener';
      box.append(a);
    }
    if (it.pin) {
      const b = el('button', 'voy-link', '🗺️ Voir sur la carte · on our map');
      b.onclick = () => { close(true); TripMap.openPin(it.pin); };
      box.append(b);
    }
    if (it.phone) { const a = el('a', 'voy-link', `☎ ${esc(it.phone)}`); a.href = 'tel:' + it.phone.replace(/[^\d+]/g, ''); box.append(a); }
    if (it.web) { const a = el('a', 'voy-link', `🌐 ${esc(it.web.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))}`); a.href = it.web; a.target = '_blank'; a.rel = 'noopener'; box.append(a); }
    return box.childElementCount ? box : null;
  }
  function row(it, kid = false, isNow = false) {
    const trip = isTrip();
    const me = store.get('who'), other = me === 'S' ? 'J' : 'S';
    const mine = rates[`${it.id}_${me}`], theirs = rates[`${it.id}_${other}`], a = avg(it.id);
    const fresh = !trip && !it.custom && asOf() - ms(it.unlock) < 7 * 86400000;
    const r = el('div', 'rate-row' + (kid ? ' kid' : '') + (open === it.id ? ' open' : '') + (isNow ? ' now' : ''));
    const sub = it.kind === 'wine'
      ? [it.house, it.style, it.vintage === 'NV' ? 'non millésimé' : it.vintage]
      : [it.time, KIND_LABEL[it.kind]];
    if (it.addedBy && WHO[it.addedBy]) sub.push(`ajouté par ${WHO[it.addedBy]}`);
    const n = Photos.count(it.id);
    const score = trip ? (a ? `🍾 ${fmt(a)}` : '<span class="todo">à noter</span>') : fresh ? '<span class="voy-new">nouveau !</span>' : '';
    const top = el('button', 'rate-head', `<span class="kind">${KINDS[it.kind] || '📍'}</span>
      <span class="what"><b>${esc(it.name)}</b><small>${esc(sub.filter(Boolean).join(' · '))}${n ? ` · 📷 ${n}` : ''}</small></span>
      ${isNow ? '<span class="voy-now">maintenant</span>' : ''}<span class="score">${score}</span>`);
    top.onclick = () => { open = open === it.id ? null : it.id; render(); };
    r.append(top);
    if (open !== it.id) return r;
    const card = el('div', 'rate-card');
    const det = details(it); if (det) card.append(det);
    const pics = Photos.forItem(it.id);   // v1.84: every photo placed here, a strip of thumbnails → the viewer
    if (pics.length) card.append(Photos.grid(pics));
    if (!trip) {
      card.append(el('p', 'voy-later', '🍾 Notez-le ! from 17 June: we each rate it out of 5 bottles, right here.'));
      r.append(card);
      return r;
    }
    let nb = mine?.bottles || 0;
    const pick = el('div', 'rate-pick');
    // v1.87 (the user: "allow resetting the rating… just looking"): tap the same bottle again, or « ✕ effacer », to clear it
    const draw = () => { pick.innerHTML = [1, 2, 3, 4, 5].map(i => `<button data-n="${i}" class="${i <= nb ? 'on' : ''}" aria-label="${i} bouteille${i > 1 ? 's' : ''}">🍾</button>`).join('') + `<span class="n">${nb ? nb + ' / 5' : 'Touchez · tap'}</span>` + (nb ? `<button class="rate-clear" data-n="0" aria-label="Effacer ma note · clear my rating">✕ effacer</button>` : ''); };
    draw();
    const note = el('textarea', 'rate-comment'); note.placeholder = 'Un commentaire ? · a comment (optional)'; note.value = mine?.comment || ''; note.maxLength = 2000;
    // the confirmation survives the redraw that the saved rating itself triggers (it shows for 4 s)
    const status = el('span', 'rate-status', saved.id === it.id && Date.now() - saved.t < 4000 ? saved.msg : '');
    status.dataset.id = it.id;
    // (v1.87: the card may be redrawn while saving, so the message goes to whichever copy is on screen)
    const say = msg => { saved = { id: it.id, t: Date.now(), msg }; status.textContent = msg; page?.querySelectorAll(`.rate-status[data-id="${CSS.escape(it.id)}"]`).forEach(s => s.textContent = msg); };
    const save = async () => {
      say('Enregistrement…');
      try { await saveRating(it.id, nb, note.value); say(nb ? '✓ Enregistré · saved' : '✓ Effacé · cleared'); }
      catch (e) { say(e.code === 'permission-denied' ? '⚙️ rule not added yet' : '📶 saved on this phone, will sync'); }
    };
    pick.onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; const n = +b.dataset.n; nb = n === nb ? 0 : n; draw(); save(); };
    note.onchange = save;
    card.append(el('p', 'rate-me', `${face(me)}${WHO[me]} :`), pick, note, status);
    card.append(el('div', 'rate-other', theirs?.bottles
      ? `${face(other)}${WHO[other]} : ${bottles(theirs.bottles, 'small')}${theirs.comment ? `<q>${esc(theirs.comment)}</q>` : ''}`
      : `${face(other)}${WHO[other]} hasn't rated this yet.`));
    const acts = el('div', 'rate-acts');
    const ph = el('button', 'btn ghost small', '📷 Ajouter des photos');
    ph.onclick = () => Photos.pick({ itemId: it.id });
    acts.append(ph);
    if (!kid && it.kind !== 'wine') {
      const w = el('button', 'btn ghost small', '🍷 ＋ Ajouter un vin');
      w.onclick = () => openModal({ day: it.day, parent: it });
      acts.append(w);
    }
    card.append(acts);
    r.append(card);
    return r;
  }

  /* ---------- the popup: add something to a day, or a wine to a visit ---------- */
  function closeModal() { if (modal) modal.remove(); modal = null; render(); }
  function openModal({ day, parent = null }) {
    let kind = parent ? 'wine' : 'other', style = '', files = [];
    modal = el('div', 'rate-modal');
    const f = el('form', 'rate-form', `<h3>${parent ? `Ajouter un vin · <i>${esc(parent.name)}</i>` : `Ajouter · <i>${dayLabel(day)}</i>`}</h3>
      <div class="rf-kinds" role="radiogroup" aria-label="Genre · kind">${Object.keys(KINDS).map(k => `<button type="button" role="radio" data-k="${k}"><span>${KINDS[k]}</span><small>${KIND_LABEL[k]}</small></button>`).join('')}</div>
      <label><span class="rf-name-l"></span><input name="name" required maxlength="120" autocomplete="off"></label>
      <div class="rf-wine">
        <label>Maison · champagne house <input name="house" maxlength="80" autocomplete="off" placeholder="Veuve Clicquot…"></label>
        <div class="rf-lab">Style</div>
        <div class="rf-styles">${STYLES.map(s => `<button type="button" data-s="${s}">${s}</button>`).join('')}</div>
        <div class="rf-vint"><label>Millésime · vintage <input name="vintage" type="number" inputmode="numeric" min="1900" max="2027" placeholder="2015"></label>
          <label class="rf-nv"><input type="checkbox" name="nv" checked> Non millésimé</label></div>
      </div>
      <label class="rf-time">Heure · time (optional) <input name="time" type="time"></label>
      <div class="rf-photo"><button type="button" class="btn ghost small rf-pbtn">📷 Ajouter des photos</button><img class="rf-thumb" alt="" hidden><small class="rf-pn"></small></div>
      <div class="rate-form-btns"><button type="button" class="btn ghost rf-cancel">Annuler</button><button class="btn">Ajouter</button></div>`);
    modal.append(f);
    const F = f.elements;
    const nameL = f.querySelector('.rf-name-l');
    const setKind = k => {
      kind = k;
      f.querySelectorAll('[data-k]').forEach(b => { b.classList.toggle('on', b.dataset.k === k); b.setAttribute('aria-checked', b.dataset.k === k); });
      f.classList.toggle('is-wine', k === 'wine');
      nameL.textContent = k === 'wine' ? 'Cuvée · the wine' : 'Quoi ? · what';
      F.name.placeholder = k === 'wine' ? 'La Grande Dame…' : 'Un bistrot à Hautvillers…';
    };
    setKind(kind);
    if (parent?.kind === 'house') F.house.value = parent.name;
    f.querySelector('.rf-kinds').onclick = e => { const b = e.target.closest('[data-k]'); if (b) setKind(b.dataset.k); };
    f.querySelector('.rf-styles').onclick = e => {
      const b = e.target.closest('[data-s]'); if (!b) return;
      style = style === b.dataset.s ? '' : b.dataset.s;
      f.querySelectorAll('[data-s]').forEach(x => x.classList.toggle('on', x.dataset.s === style));
    };
    F.vintage.oninput = () => { F.nv.checked = !F.vintage.value; };
    F.nv.onchange = () => { if (F.nv.checked) F.vintage.value = ''; };
    const pb = f.querySelector('.rf-pbtn'), thumb = f.querySelector('.rf-thumb');
    pb.onclick = () => pickFiles(fl => {
      files = fl;
      if (thumb.src.startsWith('blob:')) URL.revokeObjectURL(thumb.src);
      thumb.src = URL.createObjectURL(fl[0]); thumb.hidden = false;
      modal.querySelector('.rf-pn').textContent = fl.length > 1 ? `+ ${fl.length - 1}` : '';
      pb.textContent = '📷 Changer · change';
    });
    f.querySelector('.rf-cancel').onclick = closeModal;
    modal.onclick = e => { if (e.target === modal) closeModal(); };
    f.onsubmit = e => {
      e.preventDefault();
      const name = F.name.value.trim();
      if (!name) return;
      const y = parseInt(F.vintage.value, 10);
      if (!db) { flash = fail(); closeModal(); return; }
      addItem({ name, kind, day, parent: parent?.id, time: F.time.value, house: F.house.value.trim(), style,
                vintage: !F.nv.checked && y >= 1900 && y <= 2027 ? String(y) : 'NV', files });
      document.activeElement?.blur();
      closeModal();
    };
    page.append(modal);
    setTimeout(() => F.name.focus(), 60);
  }

  return {
    open: openPage,
    openFromMenu() { openPage(); return true; },
    menuLabel: () => isTrip() ? 'Day by day · rate it 🍾' : (+store.get('seen', 0) ? `${store.get('seen')} places uncorked` : 'Uncorks week by week'),
    menuOpen: () => isTrip() || +store.get('seen', 0) > 0,   // the menu card's bottle: open once something has uncorked
    isOpen: isTrip,   // « Nos photos » shows place names only on the trip
    isTrip,
    items: () => items,   // the open items, for « Nos photos »
    listen: () => listen().catch(() => { }),
    firebase: async () => { await connect(); return { fs, db }; },   // v1.84: shared with « Nos photos »
    average: avg,
  };
})();
