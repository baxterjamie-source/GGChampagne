/* « Suivez-nous » : the weekly emails (v1.33). Plan: reveal_app/MENU_IDEAS.md "Weekly messages" + "Sign-up".
   Decisions (the user, 1 Dec 2026): email only (no SMS); sent by a GitHub Actions job from Jamie's Gmail
   (mailer/send.mjs); anyone with the link may sign up; each person picks items separately.
   v1.65 (the user, 3 Dec): ONE email every Friday ("…uncorked (Week N of 25)"), the items are its sections:
     french · the week's lesson · history · La Champagne chapter (if any) · itinerary · new map pins (if any)
     reveals · the week's reveal line (the same email for family, an hour after Steph's)
   Stephanie and Jamie get everything at 7 am; family & friends at 8 am (so Steph always sees it first).
   Privacy: subscriptions live in Firestore champagneTrip_subs/<random token>; the rule lets a doc be read only by its
   exact token (the link in every email), never listed, so nobody can harvest the addresses.
   Pages: ?suivre (sign up) · ?abonnements=<token> (change or stop). */
'use strict';

const Follow = (() => {
  const FB = {
    apiKey: 'AIzaSyDPRO3fS8hrhU2Mbe17U9TEgx1IR3ig3T0', authDomain: 'gg-mini-crossword.firebaseapp.com',
    projectId: 'gg-mini-crossword', storageBucket: 'gg-mini-crossword.firebasestorage.app',
    messagingSenderId: '1059859771208', appId: '1:1059859771208:web:43d0f51b589e903a9dcd7d',
  };
  const SDK = 'https://www.gstatic.com/firebasejs/10.13.2/';
  const ITEMS = [
    // v1.65: one email on Friday mornings, "Champagne Birthday details uncorked (Week N of 25)"; these pick what's in it
    ['french', '🇫🇷 French lessons', "The week's French lesson"],
    ['history', '🍇 La Champagne', 'A little bite of the region and its history, when there is one'],
    ['itinerary', '🗺️ The itinerary', 'New places on the map as they are uncorked'],
    ['reveals', '🍾 The weekly reveals', "The week's secret, an hour after Steph uncorks it"],
  ];
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let fs = null, db = null, page = null;

  async function connect() {
    if (db) return;
    const [app, f] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore.js')]);
    fs = f;
    const fbApp = app.getApps().find(a => a.name === 'ggchampagne') || app.initializeApp(FB, 'ggchampagne');
    db = f.getFirestore(fbApp);
  }
  const token = () => { const a = new Uint8Array(18); crypto.getRandomValues(a); return Array.from(a, b => b.toString(36).padStart(2, '0')).join('').slice(0, 28); };

  function ensure() { if (page) return; page = el('section', 'screen follow'); page.id = 'follow'; page.setAttribute('aria-label', 'Suivez-nous'); document.body.append(page); }
  function show(title) {
    ensure(); page.innerHTML = '';
    const h = el('header', 'lesson-head', `<button class="round home" aria-label="Menu" title="Menu · back">⌂</button><span class="lesson-title">${title}</span>`);
    h.querySelector('.home').onclick = close;
    page.append(h);
    const body = el('div', 'follow-body'); page.append(body);
    page.classList.add('active'); requestAnimationFrame(() => page.classList.add('shown'));
    return body;
  }
  function close() {
    page.classList.remove('shown'); setTimeout(() => page.classList.remove('active'), 400);
    if (/[?&](suivre|abonnements)/.test(location.search)) history.replaceState(history.state, '', location.pathname);   // (v1.88: keeps core.js Back's entry)
    document.dispatchEvent(new Event('lessonclosed'));
  }
  const checks = (on = {}) => ITEMS.map(([k, t, d]) => `<label class="follow-item"><input type="checkbox" name="${k}" ${on[k] !== false ? 'checked' : ''}><span><b>${t}</b><small>${d}</small></span></label>`).join('');

  /* ---------- sign up ---------- */
  function signUp() {
    const b = show('Suivez-nous · <i>follow along by email</i>');
    const f = el('form', 'follow-form', `<p class="follow-lead">Steph is already subscribed, but you too can follow Steph's Champagne adventure: a short email when something new arrives. Pick what you'd like, and change or stop it any time from the link in every email.</p>
      <label>Your name <input name="name" required maxlength="60" autocomplete="name"></label>
      <label>Your email <input name="email" type="email" required maxlength="190" autocomplete="email"></label>
      <fieldset><legend>What would you like?</legend>${checks()}</fieldset>
      <label class="follow-consent"><input type="checkbox" name="consent" required> Yes, please email me these updates. I can unsubscribe at any time.</label>
      <button class="btn">✉ M'abonner · sign me up</button>
      <p class="follow-msg" hidden></p>`);
    f.onsubmit = async e => {
      e.preventDefault();
      const msg = f.querySelector('.follow-msg'), btn = f.querySelector('.btn');
      const items = Object.fromEntries(ITEMS.map(([k]) => [k, f[k].checked]));
      if (!Object.values(items).some(Boolean)) { msg.hidden = false; msg.textContent = 'Pick at least one thing to follow.'; return; }
      btn.disabled = true; msg.hidden = false; msg.textContent = 'Un instant…';
      try {
        await connect();
        const t = token();
        await fs.setDoc(fs.doc(db, 'champagneTrip_subs', t), { name: f.name.value.trim(), email: f.email.value.trim().toLowerCase(), items, consent: true, created: fs.serverTimestamp() });
        f.replaceWith(el('div', 'follow-done', `<h2>Merci, ${esc(f.name.value.trim())} ! 🥂</h2><p>You're signed up. The first email arrives with the next update, with a link to change or stop it.</p>
          <p class="follow-keep">Your own link to change these settings: <a href="?abonnements=${t}">keep this page</a>.</p>`));
      } catch (err) {
        btn.disabled = false;
        msg.textContent = err.code === 'permission-denied' ? 'Hmm, that didn’t go through (check the email address).' : '📶 No connection. Please try again in a moment.';
      }
    };
    b.append(f);
  }

  /* ---------- change or stop (the link in every email) ---------- */
  async function manage(t) {
    const b = show('Vos abonnements · <i>your emails</i>');
    b.append(el('p', 'follow-lead', 'Un instant…'));
    let data = null;
    try { await connect(); const s = await fs.getDoc(fs.doc(db, 'champagneTrip_subs', t)); data = s.exists() ? s.data() : null; } catch { }
    b.innerHTML = '';
    if (!data) { b.append(el('p', 'follow-lead', 'This link doesn’t match a subscription (it may have been mistyped). You can sign up again from the app.')); return; }
    const f = el('form', 'follow-form', `<p class="follow-lead">Hello ${esc(data.name)}! Emails go to <b>${esc(data.email)}</b>.</p>
      <fieldset><legend>What would you like?</legend>${checks(data.unsubscribed ? Object.fromEntries(ITEMS.map(([k]) => [k, false])) : data.items)}</fieldset>
      <button class="btn">✓ Enregistrer · save</button>
      <button type="button" class="btn ghost follow-stop">Stop all emails</button>
      <p class="follow-msg" hidden></p>`);
    const save = async items => {
      const msg = f.querySelector('.follow-msg'); msg.hidden = false; msg.textContent = 'Un instant…';
      try {
        await fs.updateDoc(fs.doc(db, 'champagneTrip_subs', t), { items, unsubscribed: !Object.values(items).some(Boolean) });
        msg.textContent = Object.values(items).some(Boolean) ? '✓ Saved. Merci !' : '✓ Done: no more emails. You can switch them back on here any time.';
      } catch { msg.textContent = '📶 That didn’t save. Please try again.'; }
    };
    f.onsubmit = e => { e.preventDefault(); save(Object.fromEntries(ITEMS.map(([k]) => [k, f[k].checked]))); };
    f.querySelector('.follow-stop').onclick = () => { ITEMS.forEach(([k]) => f[k].checked = false); save(Object.fromEntries(ITEMS.map(([k]) => [k, false]))); };
    b.append(f);
  }

  return { signUp, manage };
})();
