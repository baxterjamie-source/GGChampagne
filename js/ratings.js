/* « Notez-le ! » : rate each trip item out of 5 champagne bottles (v1.31). Plan: reveal_app/MENU_IDEAS.md §2.
   Decisions (the user, 1 Dec 2026):
   - two phones (Stephanie, Jamie), stored in the GG Mini Firebase project (gg-mini-crossword), open rules like GG Mini
     (rule text: reveal_app/FIRESTORE_RULES_ratings.md)
   - overall 1–5 whole bottles + one comment, for everything (houses and restaurants too); our average shows per item
   - the items (hotels, houses, restaurants…) live ONLY in Firestore, never in this public repo: they name the bookings
   - a souvenir summary page comes later
   v1.83 (the user, 4 Dec 2026): « ＋ Ajouter » beside every day (17–23 June, all shown even when empty) opens a popup:
   the page's icons plus 🍷 for a wine at a tasting; a wine has its cuvée, house, style and vintage, and sits under the
   visit it was tasted at (« ＋ Ajouter un vin » inside an opened item), each wine rated on its own. One photo per item,
   from the camera or the gallery, shrunk on the phone to ~1000 px and kept in Firestore. Whatever one of us adds
   appears on both phones (Firestore), for the other to rate. The page unlocks on 17 June (dev link: ?ratings&preview).
   Collections: champagneTrip_items/<id> { name, kind, day, time, place, order, custom, addedBy?, parent?,
                                           house?, style?, vintage? ('NV' or '2015'), hasPhoto? }
                champagneTrip_ratings/<itemId>_<S|J> { itemId, who, bottles, comment, updatedAt }
                champagneTrip_photos/<itemId> { itemId, data (a JPEG data URL), updatedAt }: read only when its card opens */
'use strict';

const Ratings = (() => {
  const UNLOCK = new Date('2027-06-17T00:00:00');
  const FB = {
    apiKey: 'AIzaSyDPRO3fS8hrhU2Mbe17U9TEgx1IR3ig3T0', authDomain: 'gg-mini-crossword.firebaseapp.com',
    projectId: 'gg-mini-crossword', storageBucket: 'gg-mini-crossword.firebasestorage.app',
    messagingSenderId: '1059859771208', appId: '1:1059859771208:web:43d0f51b589e903a9dcd7d',
  };
  const SDK = 'https://www.gstatic.com/firebasejs/10.13.2/';
  const ITEMS = 'champagneTrip_items', RATES = 'champagneTrip_ratings', PHOTOS = 'champagneTrip_photos';
  const KINDS = { house: '🍾', wine: '🍷', restaurant: '🍽️', hotel: '🏰', sight: '⛪', activity: '✨', other: '📍' };
  const KIND_LABEL = { house: 'Maison', wine: 'Vin', restaurant: 'Restaurant', hotel: 'Hôtel', sight: 'Visite', activity: 'Activité', other: 'Autre' };
  const STYLES = ['Brut', 'Rosé', 'Blanc de blancs', 'Blanc de noirs', 'Extra brut', 'Brut nature', 'Demi-sec'];
  const DAYS = ['2027-06-17', '2027-06-18', '2027-06-19', '2027-06-20', '2027-06-21', '2027-06-22', '2027-06-23'];
  const WHO = { S: 'Stephanie', J: 'Jamie' };
  const params = new URLSearchParams(location.search);
  const preview = params.has('preview') || params.has('ratings');
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get: (k, d) => { try { return localStorage.getItem('rate.' + k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('rate.' + k, v); } catch { } } };
  const FACES = { S: 'SandJ/head_S.png', J: 'SandJ/head_J.png' };   // cut from SandJ/S-J_cheers.jfif (v1.83)
  const face = (w, cls = 'rate-face') => FACES[w] ? `<img class="${cls}" alt="" src="${assetUrl('images/' + FACES[w])}">` : '';

  let fs = null, db = null, page = null, items = [], rates = {}, open = null, unsub = [], birdsWas = 0, error = '', saved = {};
  let modal = null, flash = '';
  const photos = {};   // itemId → data URL ('' while loading or missing)

  const isOpen = () => preview || new Date() >= UNLOCK;
  const dayLabel = d => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const avg = id => { const v = ['S', 'J'].map(w => rates[`${id}_${w}`]?.bottles || 0).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  const fmt = n => (Math.round(n * 2) / 2).toString().replace('.', ',');
  const fail = e => e?.code === 'permission-denied' ? '⚙️ Firebase said no: a Firestore rule is missing (reveal_app/FIRESTORE_RULES_ratings.md).' : '📶 Kept on this phone; it will reach the other phone once online.';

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
  function listen() {
    unsub.forEach(u => u()); unsub = [];
    const bad = e => { error = e.code === 'permission-denied' ? 'rules' : (e.message || 'error'); render(); };
    unsub.push(fs.onSnapshot(fs.collection(db, ITEMS), s => { items = s.docs.map(d => ({ id: d.id, ...d.data() })); error = ''; render(); }, bad));
    unsub.push(fs.onSnapshot(fs.collection(db, RATES), s => { rates = {}; s.docs.forEach(d => rates[d.id] = d.data()); render(); }, bad));
  }
  async function saveRating(id, bottles, comment) {
    const who = store.get('who');
    await fs.setDoc(fs.doc(db, RATES, `${id}_${who}`), { itemId: id, who, bottles, comment: comment.slice(0, 2000), updatedAt: fs.serverTimestamp() });
  }
  // writes are not awaited: offline they only resolve once the phone is back online, but the listener shows them at once
  const send = writes => Promise.all(writes).catch(e => { flash = fail(e); render(); });
  function addItem(d) {
    const id = 'x-' + Date.now().toString(36);
    const it = { name: d.name.slice(0, 120), kind: d.kind, day: d.day, time: d.time || '', place: '', order: 900, custom: true, addedBy: store.get('who') };
    if (d.parent) it.parent = d.parent;
    if (d.kind === 'wine') Object.assign(it, { house: (d.house || '').slice(0, 80), style: d.style || '', vintage: d.vintage || 'NV' });
    if (d.photo) it.hasPhoto = true;
    const w = [fs.setDoc(fs.doc(db, ITEMS, id), it)];
    if (d.photo) { photos[id] = d.photo; w.push(fs.setDoc(fs.doc(db, PHOTOS, id), { itemId: id, data: d.photo, updatedAt: fs.serverTimestamp() })); }
    open = id;
    send(w);
  }
  function setPhoto(it, data) {
    photos[it.id] = data;
    send([fs.setDoc(fs.doc(db, PHOTOS, it.id), { itemId: it.id, data, updatedAt: fs.serverTimestamp() }),
          fs.updateDoc(fs.doc(db, ITEMS, it.id), { hasPhoto: true })]);
  }
  // '' while loading; null when it hasn't arrived yet (sent from the other phone with no signal): asked again after 30 s
  const tried = {};
  function loadPhoto(id) {
    if (photos[id] || photos[id] === '' || !db || Date.now() - (tried[id] || 0) < 30000) return;
    photos[id] = ''; tried[id] = Date.now();
    fs.getDoc(fs.doc(db, PHOTOS, id)).then(s => { photos[id] = s.exists() ? s.data().data : null; render(); })
      .catch(() => { photos[id] = null; render(); });
  }

  /* ---------- photos: shrunk on the phone to ≤1000 px, as a JPEG under ~850 KB (a Firestore document holds 1 MB) ---------- */
  function shrink(file, max = 1000) {
    return new Promise((ok, no) => {
      const u = URL.createObjectURL(file), im = new Image();
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
        const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u);
        let q = .78, s = c.toDataURL('image/jpeg', q);
        while (s.length > 850000 && q > .35) { q -= .1; s = c.toDataURL('image/jpeg', q); }
        ok(s);
      };
      im.onerror = () => { URL.revokeObjectURL(u); no(new Error('not an image')); };
      im.src = u;
    });
  }
  // the camera or the gallery: the phone offers both for an image input without « capture »
  function pickPhoto(then) {
    const i = el('input'); i.type = 'file'; i.accept = 'image/*'; i.hidden = true;
    i.onchange = async () => { const f = i.files[0]; i.remove(); if (!f) return; try { then(await shrink(f)); } catch { flash = '📷 That photo couldn\'t be read. Try another?'; render(); } };
    document.body.append(i); i.click();
  }

  /* ---------- screen ---------- */
  function ensurePage() {
    if (page) return;
    page = el('section', 'screen ratings'); page.id = 'ratings'; page.setAttribute('aria-label', 'Notez-le !');
    document.body.append(page);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal) closeModal(); });
  }
  async function openPage() {
    ensurePage();
    if (!page.classList.contains('active') && SFX.birdsGap) { birdsWas = SFX.birdsGap; SFX.birds(false); }   // quiet, like La Champagne
    page.classList.add('active'); requestAnimationFrame(() => page.classList.add('shown'));
    if (!store.get('who')) return askWho();
    render();
    try { await connect(); listen(); } catch (e) { error = 'offline'; render(); }
  }
  function close() {
    if (birdsWas) { SFX.birds(true, birdsWas); birdsWas = 0; }
    unsub.forEach(u => u()); unsub = [];
    if (modal) { modal.remove(); modal = null; }
    page.classList.remove('shown'); setTimeout(() => page.classList.remove('active'), 400);
    document.dispatchEvent(new Event('lessonclosed'));
  }
  function head() {
    const who = store.get('who');
    const h = el('header', 'lesson-head', `<button class="round home" aria-label="Menu" title="Menu · back">⌂</button>
      <span class="lesson-title">Notez-le ! · <i>rate it out of 5 bottles</i></span>
      <button class="who-chip" title="Changer · switch person">${face(who)}${who ? WHO[who] : '?'}</button>`);
    h.querySelector('.home').onclick = close;
    h.querySelector('.who-chip').onclick = askWho;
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

  function render() {
    if (!page || !page.classList.contains('active') || !store.get('who')) return;
    const keep = page.querySelector('.rate-list')?.scrollTop || 0;
    const editing = document.activeElement && page.contains(document.activeElement) && /TEXTAREA|INPUT|SELECT/.test(document.activeElement.tagName);
    if (editing) return;   // don't redraw under her thumbs; the next change redraws
    page.innerHTML = ''; page.append(head());
    const list = el('div', 'rate-list');
    if (error === 'rules') list.append(el('p', 'rate-note', '⚙️ Firebase says no yet: the Firestore rule for « Notez-le ! » hasn\'t been added. See reveal_app/FIRESTORE_RULES_ratings.md.'));
    else if (error) list.append(el('p', 'rate-note', '📶 No connection right now. Your ratings are kept on this phone and sent when you\'re back online.'));
    if (flash) { const n = el('p', 'rate-note', esc(flash)); list.append(n); flash = ''; }
    // top three so far (both of us), a little souvenir as it fills in
    const ranked = items.filter(i => avg(i.id)).sort((a, b) => avg(b.id) - avg(a.id)).slice(0, 3);
    if (ranked.length) {
      const top = el('div', 'rate-top', '<h3>🏆 Nos préférés · our favourites so far</h3>');
      ranked.forEach((it, k) => top.append(el('div', 'rate-top-row', `<b>${['🥇', '🥈', '🥉'][k]}</b> ${KINDS[it.kind] || ''} ${esc(it.name)} <span class="avg">🍾 ${fmt(avg(it.id))}</span>`)));
      list.append(top);
    }
    for (const d of DAYS) {
      const h = el('div', 'rate-day-row', `<h3 class="rate-day">${dayLabel(d)}</h3>`);
      const add = el('button', 'rate-day-add', '＋ Ajouter'); add.title = 'Ajouter quelque chose · add something to this day';
      add.onclick = () => openModal({ day: d });
      h.append(add); list.append(h);
      // a wine whose visit is gone shows on its own
      const tops = items.filter(i => i.day === d && !(i.parent && byId(i.parent)))
        .sort((a, b) => (a.order ?? 500) - (b.order ?? 500) || (a.time || '').localeCompare(b.time || '') || a.id.localeCompare(b.id));
      if (!tops.length) list.append(el('p', 'rate-empty', 'Rien encore · nothing yet'));
      tops.forEach(it => { list.append(row(it)); wines(it.id).forEach(w => list.append(row(w, true))); });
    }
    page.append(list);
    if (modal) page.append(modal);
    list.scrollTop = keep;
  }
  function row(it, kid = false) {
    const me = store.get('who'), other = me === 'S' ? 'J' : 'S';
    const mine = rates[`${it.id}_${me}`], theirs = rates[`${it.id}_${other}`], a = avg(it.id);
    const r = el('div', 'rate-row' + (kid ? ' kid' : '') + (open === it.id ? ' open' : ''));
    const sub = it.kind === 'wine'
      ? [it.house, it.style, it.vintage === 'NV' ? 'non millésimé' : it.vintage]
      : [it.time, KIND_LABEL[it.kind]];
    if (it.addedBy && WHO[it.addedBy]) sub.push(`ajouté par ${WHO[it.addedBy]}`);
    const top = el('button', 'rate-head', `<span class="kind">${KINDS[it.kind] || '📍'}</span>
      <span class="what"><b>${esc(it.name)}</b><small>${esc(sub.filter(Boolean).join(' · '))}${it.hasPhoto ? ' · 📷' : ''}</small></span>
      <span class="score">${a ? `🍾 ${fmt(a)}` : '<span class="todo">à noter</span>'}</span>`);
    top.onclick = () => { open = open === it.id ? null : it.id; render(); };
    r.append(top);
    if (open !== it.id) return r;
    const card = el('div', 'rate-card');
    if (it.hasPhoto || photos[it.id]) {
      loadPhoto(it.id);
      const fig = el('button', 'rate-photo', photos[it.id] ? `<img alt="" src="${photos[it.id]}">`
        : photos[it.id] === null ? '<span>📷 La photo arrive bientôt · not here yet (it comes once the other phone has signal)</span>' : '<span>📷 Un instant…</span>');
      fig.title = 'Voir en grand · see it large';
      fig.onclick = () => photos[it.id] && lightbox(photos[it.id]);
      card.append(fig);
    }
    let n = mine?.bottles || 0;
    const pick = el('div', 'rate-pick');
    const draw = () => { pick.innerHTML = [1, 2, 3, 4, 5].map(i => `<button data-n="${i}" class="${i <= n ? 'on' : ''}" aria-label="${i} bouteille${i > 1 ? 's' : ''}">🍾</button>`).join('') + `<span class="n">${n ? n + ' / 5' : 'Touchez · tap'}</span>`; };
    draw();
    const note = el('textarea', 'rate-comment'); note.placeholder = 'Un commentaire ? · a comment (optional)'; note.value = mine?.comment || ''; note.maxLength = 2000;
    // the confirmation survives the redraw that the saved rating itself triggers (it shows for 4 s)
    const status = el('span', 'rate-status', saved.id === it.id && Date.now() - saved.t < 4000 ? saved.msg : '');
    const say = msg => { saved = { id: it.id, t: Date.now(), msg }; status.textContent = msg; };
    const save = async () => {
      say('Enregistrement…');
      try { await saveRating(it.id, n, note.value); say('✓ Enregistré · saved'); }
      catch (e) { say(e.code === 'permission-denied' ? '⚙️ rule not added yet' : '📶 saved on this phone, will sync'); }
    };
    pick.onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; n = +b.dataset.n; draw(); save(); };
    note.onchange = save;
    card.append(el('p', 'rate-me', `${face(me)}${WHO[me]} :`), pick, note, status);
    card.append(el('div', 'rate-other', theirs?.bottles
      ? `${face(other)}${WHO[other]} : ${bottles(theirs.bottles, 'small')}${theirs.comment ? `<q>${esc(theirs.comment)}</q>` : ''}`
      : `${face(other)}${WHO[other]} hasn't rated this yet.`));
    const acts = el('div', 'rate-acts');
    const ph = el('button', 'btn ghost small', it.hasPhoto ? '📷 Changer la photo' : '📷 Ajouter une photo');
    ph.onclick = () => pickPhoto(data => { setPhoto(it, data); render(); });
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
  function lightbox(src) {
    modal = el('div', 'rate-modal rate-lightbox', `<img alt="" src="${src}"><button class="round" aria-label="Fermer · close">✕</button>`);
    modal.onclick = closeModal;
    page.append(modal);
  }
  function openModal({ day, parent = null }) {
    let kind = parent ? 'wine' : 'other', style = '', photo = '';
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
      <div class="rf-photo"><button type="button" class="btn ghost small rf-pbtn">📷 Ajouter une photo</button><img class="rf-thumb" alt="" hidden></div>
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
    pb.onclick = () => pickPhoto(data => { photo = data; thumb.src = data; thumb.hidden = false; pb.textContent = '📷 Changer la photo'; });
    f.querySelector('.rf-cancel').onclick = closeModal;
    modal.onclick = e => { if (e.target === modal) closeModal(); };
    f.onsubmit = e => {
      e.preventDefault();
      const name = F.name.value.trim();
      if (!name) return;
      const y = parseInt(F.vintage.value, 10);
      if (!db) { flash = fail(); closeModal(); return; }
      addItem({ name, kind, day, parent: parent?.id, time: F.time.value, house: F.house.value.trim(), style,
                vintage: !F.nv.checked && y >= 1900 && y <= 2027 ? String(y) : 'NV', photo });
      document.activeElement?.blur();
      closeModal();
    };
    page.append(modal);
    setTimeout(() => F.name.focus(), 60);
  }

  return {
    openFromMenu() { if (!isOpen()) return false; openPage(); return true; },
    open: openPage,
    menuLabel: () => isOpen() ? 'Rate it out of 5 🍾' : 'Uncorks on 17 June',
    isOpen,
    average: avg,   // for the itinerary / map later: Ratings.average(itemId)
  };
})();
