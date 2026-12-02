// « Suivez-nous » : the weekly emails (v1.33). Run by .github/workflows/weekly-email.yml (GitHub Actions).
// No secrets in this file: they come from the repo's Actions secrets.
//   GMAIL_USER, GMAIL_APP_PASSWORD   Jamie's Gmail + an app password (Google account → Security → App passwords)
//   FIREBASE_SA                      a service-account key (JSON) for the GG Mini project, so the job can read the
//                                    private subscriptions (the public rules never let anyone list them)
//   OWNERS                           JSON: [{"name":"Stephanie","email":"…"},{"name":"Jamie","email":"…"}]
// Schedule (America/Toronto): Stephanie & Jamie at 7 am, family & friends at 8 am.
//   Tuesday  → history (the week's « La Champagne » chapter) + itinerary (places newly revealed on the map)
//   Thursday → french (the week's lesson)
//   Friday   → reveals (family & friends only: "this week's secret is out", never the secret itself)
// Usage:  node send.mjs                    (the scheduled run: works out the day and hour itself)
//         node send.mjs --dry --date=2026-12-29 --hour=7   (no Firebase, no sending: writes previews to ./out)
//         node send.mjs --test=you@example.com             (sends this hour's emails to one address only)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = process.env.APP_URL || 'https://baxterjamie-source.github.io/GGChampagne/';
const arg = k => { const a = process.argv.find(x => x === `--${k}` || x.startsWith(`--${k}=`)); return a ? (a.includes('=') ? a.split('=').slice(1).join('=') : true) : null; };
const DRY = !!arg('dry'), TEST = arg('test');
const START = '2026-12-25', END = '2027-06-23';   // nothing before Christmas (the gift!), nothing after the trip

/* ---------- when are we? (Toronto time) ---------- */
function torontoNow(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false, weekday: 'short' }).formatToParts(d).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: +p.hour % 24, weekday: p.weekday };
}
let now = torontoNow();
if (arg('date')) { const d = new Date(arg('date') + 'T12:00:00'); now = { date: arg('date'), hour: +(arg('hour') ?? 7), weekday: d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }) }; }
const audience = now.hour === 7 ? 'owners' : now.hour === 8 ? 'family' : null;
console.log(`Toronto ${now.date} ${now.weekday} ${now.hour}:00 → ${audience || 'not a sending hour'}`);
if (!audience && !TEST) process.exit(0);
if (!TEST && (now.date < START || now.date > END)) { console.log('outside the season'); process.exit(0); }   // a test may run any day

/* ---------- the app's own data (the same files the app loads) ---------- */
function load(file, names) {
  const ctx = { console };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(HERE, '..', 'js', file), 'utf8') + `\n;globalThis.__out = { ${names.map(n => `${n}: typeof ${n} !== 'undefined' ? ${n} : null`).join(', ')} };`, ctx);
  return ctx.__out;
}
const { HISTORY } = load('history_data.js', ['HISTORY']);
const { LESSONS } = load('lesson_data.js', ['LESSONS']);
const day = s => new Date(s + 'T00:00:00Z').getTime(), DAY = 864e5;
const today = day(now.date);

/* ---------- what's in this week's emails ---------- */
async function sections(db) {
  const out = [];
  if (now.weekday === 'Tue') {
    const ch = HISTORY.filter(c => day(c.feature) <= today && day(c.feature) > today - 7 * DAY).pop();
    if (ch) out.push({ item: 'history', icon: '🍇', title: `La Champagne · ${ch.en.title}`, fr: ch.fr.title, text: `${ch.en.sub}. This week's little bite of the region, in English with a FR switch on every page.`, link: `${APP}?history=${ch.id}`, cta: 'Lire · read it' });
    const fresh = db ? await newPins(db) : (arg('pins') ? String(arg('pins')).split(',') : []);
    if (fresh.length) out.push({ item: 'itinerary', icon: '🗺️', title: 'New on the map', fr: 'Nouveau sur la carte', text: `Just revealed: ${fresh.join(', ')}. Tap the pins to see how we'll get there.`, link: `${APP}?map`, cta: 'Voir la carte · see the map' });
  }
  if (now.weekday === 'Thu') {
    const soon = today + 1.5 * DAY;   // lessons unlock on Fridays for now (placeholder): Thursday's email announces tomorrow's
    const L = LESSONS.filter(l => new Date(l.unlock + 'Z').getTime() <= soon && new Date(l.unlock + 'Z').getTime() > today - 6 * DAY).pop();
    if (L) {
      const tomorrow = new Date(L.unlock + 'Z').getTime() > today + DAY;
      out.push({ item: 'french', icon: '🇫🇷', title: `Leçon ${L.week} · ${L.titleFr}`, fr: L.titleEn, text: tomorrow ? 'Your next French lesson arrives tomorrow morning. À vos marques !' : "This week's French lesson is ready. Bon courage !", link: APP, cta: "Ouvrir l'app · open the app" });
    }
  }
  if (now.weekday === 'Fri' && audience === 'family') {
    const first = day('2027-01-01');   // CONFIG.firstReveal in js/main.js (the reveal day isn't fixed yet)
    if (today >= first && today <= day('2027-06-18')) out.push({ item: 'reveals', icon: '🍾', title: "This week's secret is out!", fr: 'Le secret de la semaine', text: "Steph has just uncorked this week's surprise. Ask her what it is… we won't spoil it here! 🤫", link: APP, cta: "Ouvrir l'app · open the app" });
  }
  return out;
}
async function newPins(db) {   // map pins whose unlock date fell in the last 7 days (already revealed, so safe to name)
  const s = await db.collection('champagneTrip_pins').where('unlock', '>', new Date(today - 7 * DAY)).where('unlock', '<=', new Date()).get();
  return s.docs.map(d => d.data().name);
}

/* ---------- the email ---------- */
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function html(name, secs, token) {
  const manage = `${APP}?abonnements=${token}`;
  return `<!doctype html><html><body style="margin:0;background:#f7efdc;font-family:Georgia,serif;color:#2a2118">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fffaf0;border:1px solid #c9a13b;border-radius:14px">
<tr><td style="background:#121212;border-radius:14px 14px 0 0;padding:18px 22px;color:#e8c872;font-size:22px">Steph's Champagne Birthday 🥂</td></tr>
<tr><td style="padding:20px 22px 6px;font-size:16px">Bonjour ${esc(name)},</td></tr>
${secs.map(s => `<tr><td style="padding:10px 22px">
  <div style="font-size:19px;color:#1e3b2c"><b>${s.icon} ${esc(s.title)}</b></div>
  <div style="font-style:italic;color:#a0522d;margin:2px 0 8px">${esc(s.fr)}</div>
  <div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">${esc(s.text)}</div>
  <div style="margin:12px 0 6px"><a href="${s.link}" style="background:#f2a900;color:#121212;text-decoration:none;padding:10px 16px;border-radius:999px;font-family:Arial,sans-serif;font-weight:bold;font-size:14px">${esc(s.cta)}</a></div>
</td></tr>`).join('')}
<tr><td style="padding:16px 22px 20px;font-family:Arial,sans-serif;font-size:12px;color:#6b5a48;border-top:1px solid #eadcbc">
  À bientôt ! · <a href="${manage}" style="color:#a0522d">Change what you receive, or unsubscribe</a><br>
  <span style="font-size:11px;font-style:italic">* Not all items here are in the final itinerary, please consult your trip coordinator for details.</span>
</td></tr></table></td></tr></table></body></html>`;
}
const text = (name, secs, token) => `Bonjour ${name},\n\n${secs.map(s => `${s.icon} ${s.title} (${s.fr})\n${s.text}\n${s.link}`).join('\n\n')}\n\nChange or stop these emails: ${APP}?abonnements=${token}\n`;
const subject = secs => secs.length === 1 ? `${secs[0].icon} ${secs[0].title}` : `🥂 ${secs.map(s => s.title.split(' · ')[0]).join(' + ')}`;

/* ---------- who gets what ---------- */
const ownerToken = (email, salt) => 'own' + crypto.createHash('sha256').update(`${salt}:${email.toLowerCase()}`).digest('hex').slice(0, 25);
async function recipients(db) {
  const owners = JSON.parse(process.env.OWNERS || '[]');
  const salt = JSON.parse(process.env.FIREBASE_SA || '{}').private_key_id || 'dev';
  if (audience === 'owners' || DRY) {   // Stephanie & Jamie: kept as subscriptions too, so their email link works the same way
    const list = [];
    for (const o of owners.length ? owners : [{ name: 'Stephanie', email: 'stephanie@example.com' }]) {
      const t = ownerToken(o.email, salt);
      let items = { history: true, itinerary: true, french: true, reveals: false };
      if (db) {
        const ref = db.collection('champagneTrip_subs').doc(t), s = await ref.get();
        if (!s.exists) await ref.set({ name: o.name, email: o.email.toLowerCase(), items, consent: true, owner: true, created: new Date() });
        else { const d = s.data(); if (d.unsubscribed) continue; items = d.items; }
      }
      list.push({ ...o, token: t, items });
    }
    if (audience === 'owners' || !DRY) return list;
  }
  if (!db) return [{ name: 'Aunt Sample', email: 'family@example.com', token: 'sample-token', items: { history: true, itinerary: true, french: true, reveals: true } }];
  const s = await db.collection('champagneTrip_subs').get();
  return s.docs.map(d => ({ ...d.data(), token: d.id })).filter(r => !r.owner && !r.unsubscribed && r.consent);
}

/* ---------- go ---------- */
let db = null;
if (!DRY) {
  const { initializeApp, cert } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');
  db = getFirestore(initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SA)) }));
}
let secs = await sections(db);
if (TEST && !secs.length) {   // a test on a quiet day: show a sample of each kind, so the look can be checked
  const ch = HISTORY[0], L = LESSONS.find(l => new Date(l.unlock + 'Z') >= new Date()) || LESSONS[LESSONS.length - 1];
  secs = [
    { item: 'history', icon: '🍇', title: `La Champagne · ${ch.en.title}`, fr: ch.fr.title, text: `${ch.en.sub}. (A test of the Tuesday email.)`, link: `${APP}?history=${ch.id}`, cta: 'Lire · read it' },
    { item: 'french', icon: '🇫🇷', title: `Leçon ${L.week} · ${L.titleFr}`, fr: L.titleEn, text: '(A test of the Thursday email.)', link: APP, cta: "Ouvrir l'app · open the app" },
  ];
}
if (!secs.length) { console.log('nothing new this time'); process.exit(0); }
const logId = `${now.date}_${audience}`;
if (db && !TEST) {   // never send the same morning twice (GitHub may run a schedule late or twice)
  const ref = db.collection('champagneTrip_sendlog').doc(logId);
  if ((await ref.get()).exists) { console.log('already sent', logId); process.exit(0); }
  await ref.set({ at: new Date(), sections: secs.map(s => s.item) });
}
let people = await recipients(db);
if (TEST) people = [{ name: 'Test', email: TEST, token: 'test', items: { history: true, itinerary: true, french: true, reveals: true } }];
let mailer = null;
if (!DRY) {
  const nodemailer = (await import('nodemailer')).default;
  mailer = nodemailer.createTransport({ service: 'gmail', auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD } });
}
let sent = 0;
for (const p of people) {
  const mine = secs.filter(s => p.items?.[s.item]);
  if (!mine.length) continue;
  const msg = { from: `"Steph's Champagne Birthday" <${process.env.GMAIL_USER || 'jamie@example.com'}>`, to: `"${p.name}" <${p.email}>`, subject: subject(mine), html: html(p.name, mine, p.token), text: text(p.name, mine, p.token),
    headers: { 'List-Unsubscribe': `<${APP}?abonnements=${p.token}>` } };
  if (DRY) {
    fs.mkdirSync(path.join(HERE, 'out'), { recursive: true });
    const f = path.join(HERE, 'out', `${now.date}_${audience}_${p.name.replace(/\W+/g, '_')}.html`);
    fs.writeFileSync(f, `<!-- To: ${p.email} · Subject: ${msg.subject} -->\n` + msg.html);
    console.log('preview', path.basename(f), '·', msg.subject);
  } else { await mailer.sendMail(msg); sent++; await new Promise(r => setTimeout(r, 1200)); }
}
console.log(DRY ? 'dry run done' : `sent ${sent}`);
