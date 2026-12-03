/* « Notez-le ! » : rate each trip item out of 5 champagne bottles (v1.31). Plan: reveal_app/MENU_IDEAS.md §2.
   Decisions (the user, 1 Dec 2026):
   - two phones (Stephanie, Jamie), stored in the GG Mini Firebase project (gg-mini-crossword), open rules like GG Mini
     (rule text: reveal_app/FIRESTORE_RULES_ratings.md)
   - overall 1–5 whole bottles + one comment, for everything (houses and restaurants too); our average shows per item
   - the items (hotels, houses, restaurants…) live ONLY in Firestore, never in this public repo: they name the bookings
   - "+ Ajouter" for things we do in open time; a souvenir summary page comes later
   - the menu card stays locked until Fri 18 June 2027 (dev link: ?ratings&preview)
   Collections: champagneTrip_items/<id> { name, kind, day, time, place, order, custom }
                champagneTrip_ratings/<itemId>_<S|J> { itemId, who, bottles, comment, updatedAt } */
'use strict';

const Ratings = (() => {
  const UNLOCK = new Date('2027-06-18T00:00:00');
  const FB = {
    apiKey: 'AIzaSyDPRO3fS8hrhU2Mbe17U9TEgx1IR3ig3T0', authDomain: 'gg-mini-crossword.firebaseapp.com',
    projectId: 'gg-mini-crossword', storageBucket: 'gg-mini-crossword.firebasestorage.app',
    messagingSenderId: '1059859771208', appId: '1:1059859771208:web:43d0f51b589e903a9dcd7d',
  };
  const SDK = 'https://www.gstatic.com/firebasejs/10.13.2/';
  const ITEMS = 'champagneTrip_items', RATES = 'champagneTrip_ratings';
  const KINDS = { house: '🍾', restaurant: '🍽️', hotel: '🏰', sight: '⛪', activity: '✨', other: '📍' };
  const KIND_LABEL = { house: 'Maison de champagne', restaurant: 'Restaurant', hotel: 'Hôtel', sight: 'Visite', activity: 'Activité', other: 'Autre' };
  const DAYS = ['2027-06-18', '2027-06-19', '2027-06-20', '2027-06-21', '2027-06-22', '2027-06-23'];
  const WHO = { S: 'Stephanie', J: 'Jamie' };
  const params = new URLSearchParams(location.search);
  const preview = params.has('preview') || params.has('ratings');
  const q = s => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get: (k, d) => { try { return localStorage.getItem('rate.' + k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('rate.' + k, v); } catch { } } };

  let fs = null, db = null, page = null, items = [], rates = {}, open = null, unsub = [], birdsWas = 0, error = '', saved = {};

  const isOpen = () => preview || new Date() >= UNLOCK;
  const dayLabel = d => new Date(d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const avg = id => { const v = ['S', 'J'].map(w => rates[`${id}_${w}`]?.bottles || 0).filter(Boolean); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };
  const fmt = n => (Math.round(n * 2) / 2).toString().replace('.', ',');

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
    const fail = e => { error = e.code === 'permission-denied' ? 'rules' : (e.message || 'error'); render(); };
    unsub.push(fs.onSnapshot(fs.collection(db, ITEMS), s => { items = s.docs.map(d => ({ id: d.id, ...d.data() })); error = ''; render(); }, fail));
    unsub.push(fs.onSnapshot(fs.collection(db, RATES), s => { rates = {}; s.docs.forEach(d => rates[d.id] = d.data()); render(); }, fail));
  }
  async function saveRating(id, bottles, comment) {
    const who = store.get('who');
    await fs.setDoc(fs.doc(db, RATES, `${id}_${who}`), { itemId: id, who, bottles, comment: comment.slice(0, 2000), updatedAt: fs.serverTimestamp() });
  }
  async function addItem(d) {
    const id = 'x-' + Date.now().toString(36);
    await fs.setDoc(fs.doc(db, ITEMS, id), { name: d.name.slice(0, 120), kind: d.kind, day: d.day, time: d.time || '', place: '', order: 900, custom: true });
    open = id;
  }

  /* ---------- screen ---------- */
  function ensurePage() {
    if (page) return;
    page = el('section', 'screen ratings'); page.id = 'ratings'; page.setAttribute('aria-label', 'Notez-le !');
    document.body.append(page);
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
    page.classList.remove('shown'); setTimeout(() => page.classList.remove('active'), 400);
    document.dispatchEvent(new Event('lessonclosed'));
  }
  function head() {
    const who = store.get('who');
    const h = el('header', 'lesson-head', `<button class="round home" aria-label="Menu" title="Menu · back">⌂</button>
      <span class="lesson-title">Notez-le ! · <i>rate it out of 5 bottles</i></span>
      <button class="who-chip" title="Changer · switch person">${who ? WHO[who] : '?'}</button>`);
    h.querySelector('.home').onclick = close;
    h.querySelector('.who-chip').onclick = askWho;
    return h;
  }
  function askWho() {
    page.innerHTML = ''; page.append(head());
    const box = el('div', 'rate-who', `<h2>Qui êtes-vous ?</h2><p>Who's rating on this phone? (Asked once; tap your name at the top to change.)</p>`);
    for (const k of ['S', 'J']) {
      const b = el('button', 'btn', WHO[k]);
      b.onclick = () => { store.set('who', k); openPage(); };
      box.append(b);
    }
    page.append(box);
  }
  function bottles(n, cls = '') { return `<span class="bottles ${cls}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= Math.round(n) ? 'on' : ''}">🍾</i>`).join('')}</span>`; }

  function render() {
    if (!page || !page.classList.contains('active') || !store.get('who')) return;
    const keep = page.querySelector('.rate-list')?.scrollTop || 0;
    const editing = document.activeElement && page.contains(document.activeElement) && /TEXTAREA|INPUT|SELECT/.test(document.activeElement.tagName);
    if (editing) return;   // don't redraw under her thumbs; the next change redraws
    page.innerHTML = ''; page.append(head());
    const list = el('div', 'rate-list');
    if (error === 'rules') list.append(el('p', 'rate-note', '⚙️ Firebase says no yet: the Firestore rule for « Notez-le ! » hasn\'t been added. See reveal_app/FIRESTORE_RULES_ratings.md.'));
    else if (error) list.append(el('p', 'rate-note', '📶 No connection right now. Your ratings are kept on this phone and sent when you\'re back online.'));
    else if (!items.length) list.append(el('p', 'rate-note', 'Un instant… loading the trip.'));
    // top three so far (both of us), a little souvenir as it fills in
    const ranked = items.filter(i => avg(i.id)).sort((a, b) => avg(b.id) - avg(a.id)).slice(0, 3);
    if (ranked.length) {
      const top = el('div', 'rate-top', '<h3>🏆 Nos préférés · our favourites so far</h3>');
      ranked.forEach((it, k) => top.append(el('div', 'rate-top-row', `<b>${['🥇', '🥈', '🥉'][k]}</b> ${esc(it.name)} <span class="avg">🍾 ${fmt(avg(it.id))}</span>`)));
      list.append(top);
    }
    for (const d of DAYS) {
      const dayItems = items.filter(i => i.day === d).sort((a, b) => (a.order ?? 500) - (b.order ?? 500) || (a.time || '').localeCompare(b.time || ''));
      if (!dayItems.length) continue;
      list.append(el('h3', 'rate-day', dayLabel(d)));
      dayItems.forEach(it => list.append(row(it)));
    }
    const add = el('button', 'btn ghost rate-add', '＋ Ajouter quelque chose · add something we did');
    add.onclick = () => { open = 'new'; render(); };
    list.append(add);
    if (open === 'new') list.append(addForm());
    page.append(list);
    list.scrollTop = keep;
  }
  function row(it) {
    const me = store.get('who'), other = me === 'S' ? 'J' : 'S';
    const mine = rates[`${it.id}_${me}`], theirs = rates[`${it.id}_${other}`], a = avg(it.id);
    const r = el('div', 'rate-row' + (open === it.id ? ' open' : ''));
    const top = el('button', 'rate-head', `<span class="kind">${KINDS[it.kind] || '📍'}</span>
      <span class="what"><b>${esc(it.name)}</b><small>${esc([it.time, KIND_LABEL[it.kind]].filter(Boolean).join(' · '))}${it.custom ? ' · ajouté' : ''}</small></span>
      <span class="score">${a ? `🍾 ${fmt(a)}` : '<span class="todo">à noter</span>'}</span>`);
    top.onclick = () => { open = open === it.id ? null : it.id; render(); };
    r.append(top);
    if (open !== it.id) return r;
    const card = el('div', 'rate-card');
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
    card.append(el('p', 'rate-me', `${WHO[me]} :`), pick, note, status);
    card.append(el('div', 'rate-other', theirs?.bottles
      ? `${WHO[other]} : ${bottles(theirs.bottles, 'small')}${theirs.comment ? `<q>${esc(theirs.comment)}</q>` : ''}`
      : `${WHO[other]} hasn't rated this yet.`));
    r.append(card);
    return r;
  }
  function addForm() {
    const f = el('form', 'rate-form', `<h3>Ajouter · add something</h3>
      <label>Quoi ? · what <input name="name" required maxlength="120" placeholder="Un bistrot à Hautvillers…"></label>
      <label>Quel jour ? · which day <select name="day">${DAYS.map(d => `<option value="${d}">${dayLabel(d)}</option>`).join('')}</select></label>
      <label>Genre · kind <select name="kind">${Object.keys(KINDS).map(k => `<option value="${k}">${KINDS[k]} ${KIND_LABEL[k]}</option>`).join('')}</select></label>
      <label>Heure · time (optional) <input name="time" type="time"></label>
      <div class="rate-form-btns"><button type="button" class="btn ghost">Annuler</button><button class="btn">Ajouter</button></div>`);
    const today = new Date().toISOString().slice(0, 10);
    if (DAYS.includes(today)) f.day.value = today;
    f.querySelector('.ghost').onclick = () => { open = null; render(); };
    f.onsubmit = async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      if (!d.name.trim()) return;
      try { await addItem({ ...d, name: d.name.trim() }); } catch (err) { alertBox(f, err); return; }
      document.activeElement?.blur(); render();
    };
    setTimeout(() => f.name.focus(), 50);
    return f;
  }
  const alertBox = (f, e) => f.append(el('p', 'rate-note', e.code === 'permission-denied' ? '⚙️ The Firestore rule hasn\'t been added yet.' : '📶 Saved on this phone; it will appear everywhere once online.'));

  return {
    openFromMenu() { if (!isOpen()) return false; openPage(); return true; },
    open: openPage,
    menuLabel: () => isOpen() ? 'Rate it out of 5 🍾' : 'Uncorks on 18 June',
    isOpen,
    average: avg,   // for the itinerary / map later: Ratings.average(itemId)
  };
})();
