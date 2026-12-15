/* French lessons engine: scene → dialogue → cards → quiz → "À dire" (talk-back list).
   Framework and rules: reveal_app/FRENCH_LESSONS.md. Content: lesson_data.js. Scenes: lesson_scenes.js. */
'use strict';

const Lessons = (() => {
  const q = s => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const nb = s => s.replace(/ ([!?:;»])/g, ' $1').replace(/« /g, '« ');   // French spacing, never wrapped
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const db = {
    get(k, d) { try { const v = localStorage.getItem('fr.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('fr.' + k, JSON.stringify(v)); } catch { } },
  };
  const params = new URLSearchParams(location.search);
  const preview = params.has('preview') || params.has('lesson');

  const STEPS = ['La scène', 'Le dialogue', 'Les cartes', 'Le quiz', 'À dire'];
  const STEPS_EN = ['the scene', 'the conversation', 'flash cards', 'quiz', 'to say aloud'];
  // v1.27 (the user, 30 Nov): every character has a name, used the way it would really be used (lesson_data.js
  // explains the custom in tips): officials by surname only, shopkeepers and the waiter as madame / monsieur until they
  // offer a first name, guides, drivers and hotel staff by first name. The waiter is the same Henri in Lessons 0, 1, 10;
  // Josiane runs the market stall in Lessons 2 and 11.
  const WHO = { serveur: 'Henri · le serveur', marchande: 'Josiane · la marchande', agente: "Mme Diallo · l'agente", guichetier: 'M. Benali · le guichetier', chauffeur: 'Thomas · le chauffeur', receptionniste: 'Priya · la réceptionniste', serveuse: 'Maryse · la serveuse', guide: 'Élie · le guide', fromagere: 'Ana · la fromagère', conseiller: 'Lucas · le conseiller', vigneronne: 'Mme Lefèvre · la vigneronne', loueuse: 'Awa · la loueuse', boulangere: 'Mme Roux · la boulangère', pharmacien: 'M. Haddad · le pharmacien', sommeliere: 'Camille · la sommelière', barman: 'Monsieur · le barman', monique: 'Monique · la voisine', bernard: 'Bernard · le voisin', concierge: 'Julien · le concierge', maitre: "Mathieu · le maître d'hôtel", hotesse: "Luana · l'hôtesse", vous: 'Vous' };
  const FULL = { x: 0, y: 0, w: 1000, h: 625 };
  const root = q('#lesson'), sceneBox = q('#lesson-scene'), panel = q('#lesson-panel'), foot = q('#lesson-foot');
  let L = null, step = 0, svg = null, onObj = null;

  /* ---------- Voice (browser French voice; silent when ?mute) ---------- */
  const Voice = {
    v: null,
    ok: 'speechSynthesis' in window,
    pick() {
      const vs = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang));
      const score = v => (/fr[-_]FR/i.test(v.lang) ? 10 : 0) + (/premium|enhanced|natural|neural/i.test(v.name) ? 8 : 0)
        + (/google|amélie|amelie|audrey|aurélie|thomas|marie|denise/i.test(v.name) ? 4 : 0);
      this.v = vs.sort((a, b) => score(b) - score(a))[0] || null;
    },
    say(text, btn, rate = 0.85) {
      if (btn) { btn.classList.remove('pulse'); void btn.offsetWidth; btn.classList.add('pulse'); }
      if (SFX.muted || !this.ok) return;
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/…/g, ''));
      if (!this.v) this.pick();
      if (this.v) u.voice = this.v;
      u.lang = 'fr-FR'; u.rate = rate;
      u.onstart = () => Music.duck(true);
      u.onend = u.onerror = () => Music.duck(false);
      speechSynthesis.speak(u);
    },
  };
  if (Voice.ok) { Voice.pick(); speechSynthesis.onvoiceschanged = () => Voice.pick(); }

  /* ---------- Background music: very quiet, gapless loop, ducks under the voice, can be switched off ---------- */
  const Music = {
    RMS: 0.0085,           // target loudness: a whisper under everything else (was 0.012; user asked for a little quieter)
    XFADE: 0.7,            // seconds each pass overlaps the next (the track opens with a soft swell)
    buf: {}, srcs: [], gain: null, level: 0, want: null, m: null, timer: 0,
    get src() { return this.gain; },
    on: () => db.get('music', true),
    async load(name) {
      if (this.buf[name]) return this.buf[name];
      const r = await fetch(assetUrl(`sounds/${name}.mp3`));
      const b = await SFX.ctx.decodeAudioData(await r.arrayBuffer());
      // trim the encoder silence at both ends (so the loop has no gap) and measure loudness
      let first = b.length, last = 0, sum = 0;
      for (let c = 0; c < b.numberOfChannels; c++) {
        const d = b.getChannelData(c);
        for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); sum += d[i] * d[i]; if (a > 0.002) { if (i < first) first = i; if (i > last) last = i; } }
      }
      const rms = Math.sqrt(sum / (b.length * b.numberOfChannels)) || 1;
      return (this.buf[name] = { b, start: first / b.sampleRate, end: (last + 1) / b.sampleRate, gain: Math.min(1, this.RMS / rms) });
    },
    async play(name) {
      this.want = name;
      if (!name || SFX.muted || !this.on()) return;
      SFX.init();
      if (!SFX.ctx || this.src) return;
      const m = await this.load(name).catch(() => null);
      if (!m || this.want !== name || this.src || !this.on()) return;
      const g = SFX.ctx.createGain();
      g.gain.setValueAtTime(0.0001, SFX.t);
      g.gain.exponentialRampToValueAtTime(m.gain, SFX.t + 2.5);      // gentle fade in
      g.connect(SFX.master);
      this.gain = g; this.level = m.gain; this.m = m;
      this.pass(SFX.t + 0.05);
    },
    // one pass of the track; the next is scheduled to start XFADE before this one ends, then they crossfade
    pass(when) {
      const m = this.m, X = this.XFADE, len = m.end - m.start;
      const s = SFX.ctx.createBufferSource(), e = SFX.ctx.createGain();
      s.buffer = m.b; s.connect(e); e.connect(this.gain);
      e.gain.setValueAtTime(1, when);
      e.gain.setValueAtTime(1, when + len - 0.15);     // outgoing pass stays full while the next one swells in,
      e.gain.linearRampToValueAtTime(0, when + len);   // then a tiny fade so the hard end doesn't click
      s.start(when, m.start, len);
      this.srcs.push(s);
      s.onended = () => { this.srcs = this.srcs.filter(x => x !== s); };
      const next = when + len - X;
      this.timer = setTimeout(() => { if (this.gain) this.pass(next); }, Math.max(0, (next - SFX.t - 3) * 1000));
    },
    stop() {
      this.want = null;
      clearTimeout(this.timer);
      if (!this.gain) return;
      this.gain.gain.setTargetAtTime(0.0001, SFX.t, 0.3);
      this.srcs.forEach(s => { try { s.stop(SFX.t + 1.5); } catch { } });
      this.srcs = []; this.gain = null;
    },
    duck(on) { if (this.gain) this.gain.gain.setTargetAtTime(on ? this.level * 0.3 : this.level, SFX.t, on ? 0.08 : 0.5); },
  };
  const musicBtn = q('#lesson-music');
  const showMusic = () => { musicBtn.classList.toggle('off', !Music.on()); musicBtn.setAttribute('aria-pressed', Music.on()); };
  musicBtn.onclick = () => {
    db.set('music', !Music.on()); showMusic();
    if (Music.on()) Music.play(L && L.music); else Music.stop();
  };
  // a lesson opened without a tap (dev link) can only start sound after the first touch
  root.addEventListener('pointerdown', () => { if (L && L.music && !Music.src) Music.play(L.music); });
  // 🔊 at the normal teaching speed, and beside it 🐢 slowly (v1.08, the user's request)
  const SLOW = 0.5;
  function sayBtn(text, label = '🔊') {
    const wrap = el('span', 'say-pair');
    const b = el('button', 'say', label);
    b.setAttribute('aria-label', 'Écouter'); b.title = 'Écouter · listen';
    b.onclick = e => { e.stopPropagation(); Voice.say(text, b); };
    const t = el('button', 'say slow', '🐢');
    t.setAttribute('aria-label', 'Écouter lentement'); t.title = 'Lentement · listen slowly';
    t.onclick = e => { e.stopPropagation(); Voice.say(text, t, SLOW); };
    wrap.append(b, t);
    return wrap;
  }

  /* ---------- Scene: glow + zoom ---------- */
  let vb = { ...FULL }, vbRaf = 0;
  function setVB() { svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`); }
  function zoomTo(t, dur = 700) {
    const from = { ...vb }, t0 = performance.now();
    cancelAnimationFrame(vbRaf);
    const tick = now => {
      // v1.129: clamped at 0 too: at page load the first frame's timestamp can be older than t0, and a negative k
      // gave one frame a negative viewBox (a console error when a lesson opened straight on the dialogue)
      const k = Math.max(0, Math.min(1, (now - t0) / dur)), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      for (const p of ['x', 'y', 'w', 'h']) vb[p] = from[p] + (t[p] - from[p]) * e;
      setVB();
      if (k < 1) vbRaf = requestAnimationFrame(tick);
    };
    vbRaf = requestAnimationFrame(tick);
    // if the pane is hidden rAF pauses: make sure we land anyway
    setTimeout(() => { if (vb.w !== t.w || vb.x !== t.x) { vb = { ...t }; setVB(); } }, dur + 200);
  }
  function boxFor(g) {
    const b = g.getBBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    const w = Math.min(1000, Math.max(b.width * 2.2, b.height * 2.2 * 1.6, 280)), h = w / 1.6;
    return { x: Math.max(0, Math.min(1000 - w, cx - w / 2)), y: Math.max(0, Math.min(625 - h, cy - h / 2)), w, h };
  }
  const obj = id => svg.querySelector(`.obj[data-id="${id}"]`);
  function glow(id, on) { const g = obj(id); if (g) g.classList.toggle('glow', on); }
  function clearMarks() { svg.querySelectorAll('.obj').forEach(g => g.classList.remove('glow', 'talking', 'right', 'wrong', 'peek')); hideChip(); }

  /* ---------- Bonus words (v1.12): every tappable thing under the finger, topmost first ---------- */
  const isMain = id => L.objects.some(o => o.id === id);
  // a lesson's own words, then the bonus words, then (v1.23) the words of other lessons in the same scene, so a reused
  // scene's things still answer a tap (Lesson 10's wine rack, Lesson 11's strawberries)
  const wordFor = id => L.objects.find(o => o.id === id) || (VOCAB[id] ? { id, ...VOCAB[id] } : null)
    || LESSONS.filter(l => l !== L && l.scene === L.scene).flatMap(l => l.objects).find(o => o.id === id) || null;
  /* v1.121 (Batch 4: "le carrelage gets triggered when I click the tarts"): the big backdrops only answer a tap on
     bare surface. If anything else is under the finger (another word, a painted pixel of a cut-out, a blocker over a
     painted thing with no word: lesson_scenes.js blocks()), they stay quiet. */
  const SURFACES = new Set(['mur', 'sol', 'plafond', 'ciel', 'carrelage', 'parquet', 'paves', 'gravier', 'poutres', 'charpente',
    'boiseries', 'muret', 'rue', 'route', 'trottoir', 'chemin', 'vignes', 'voute', 'galerie', 'craie', 'fenetre',
    'fenetres', 'porte', 'portefenetre', 'store', 'maison', 'arche', 'couloir', 'terrasse', 'village', 'quai']);
  function hitsAt(e) {
    const out = [];
    let solid = false;
    for (const node of document.elementsFromPoint(e.clientX, e.clientY)) {
      if (!node.closest || !svg.contains(node)) continue;
      if (node.closest('.blk')) { solid = true; continue; }
      const g = node.closest('.obj');
      if (g && !g.classList.contains('off') && !out.some(h => h.g === g) && wordFor(g.dataset.id)) out.push({ id: g.dataset.id, g });
    }
    if (out.some(h => !SURFACES.has(h.id)) || solid || LESSON_SCENES.opaqueAt(svg, e.clientX, e.clientY)) return out.filter(h => !SURFACES.has(h.id));
    return out;
  }
  // tapping the same spot again goes one layer deeper (the waiter, then his apron; the table, then the spoon…)
  // (only within 4 s: a tap there later starts from the top again)
  let cyc = { key: '', order: [], n: 0, t: 0 };
  function pickHit(hits, first) {
    if (!hits.length) return null;
    const key = hits.map(h => h.id).join('|'), t = performance.now();
    if (first) { cyc = { key, order: [first, ...hits.filter(h => h !== first)], n: 0, t }; return first; }
    cyc = key === cyc.key && t - cyc.t < 4000 ? { ...cyc, n: (cyc.n + 1) % hits.length, t } : { key, order: hits, n: 0, t };
    return cyc.order[cyc.n];
  }
  function peek(g) {
    svg.querySelectorAll('.obj.peek').forEach(x => x.classList.remove('peek'));
    g.classList.add('peek');
    clearTimeout(peek.t); peek.t = setTimeout(() => g.classList.remove('peek'), 1600);
  }
  // outside the scene step: a little label over the picture, with the voice
  let chip = null;
  function hideChip() { if (chip) { chip.remove(); chip = null; } clearTimeout(hideChip.t); }
  function bonusChip(hits) {
    const h = pickHit(hits);
    hideChip();
    if (!h) return;
    const o = wordFor(h.id);
    const m = o.fr.match(/^(les|le|la|l'|un|une)\s?(.*)$/i), art = m ? m[1] : '', noun = m ? m[2] : o.fr;
    const gender = o.g || (/^(la|une)$/i.test(art) ? 'f' : 'm');
    chip = el('div', 'word-chip', `<span class="fr ${gender}"><span class="art-w">${art}</span> ${noun}</span><span class="en">${o.en}</span>`);
    chip.append(sayBtn(o.fr));
    chip.onclick = e => e.stopPropagation();
    sceneBox.append(chip);
    peek(h.g);
    Voice.say(o.fr);
    hideChip.t = setTimeout(hideChip, 6000);
  }

  /* ---------- Shell ---------- */
  function open(lesson, opts = {}) {
    L = lesson;
    root.classList.add('active');
    requestAnimationFrame(() => root.classList.add('shown'));
    q('#lesson-title').innerHTML = `Leçon ${L.week} · <i>${nb(L.titleFr)}</i>`;
    sceneBox.innerHTML = LESSON_SCENES[L.scene](L.sceneOpts || {});   // sceneOpts: a lesson's own touches (Lesson 11's map)
    svg = sceneBox.querySelector('svg');
    if (SCENE_TOUCHUPS[L.scene]) svg.insertAdjacentHTML('beforeend', SCENE_TOUCHUPS[L.scene]());   // v1.121: words + blockers on top
    LESSON_SCENES.prepare(svg);   // keys the green-screen layers, then shows them
    if (L.cliquot && typeof Cliquot !== 'undefined') Cliquot.scene(svg, L.cliquot);   // v1.126: the lost poodle (cliquot.js)
    svg.addEventListener('click', e => {
      const hits = hitsAt(e);
      if (onObj) onObj(hits); else bonusChip(hits);
    });
    vb = { ...FULL }; setVB();
    showMusic(); musicBtn.hidden = !L.music;
    Music.play(L.music);
    tab(opts.tab || 'lesson');
  }
  function close() {
    if (Voice.ok) speechSynthesis.cancel();
    Music.stop();
    root.classList.remove('shown');
    setTimeout(() => root.classList.remove('active'), 400);
    document.dispatchEvent(new Event('lessonclosed'));
  }
  q('#lesson-close').onclick = close;
  q('#lesson-tabs').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) tab(b.dataset.tab); };

  function tab(name) {
    if (name === 'mots') return openWords(L ? L.week : null);   // the word page sits on top; the lesson stays as it was
    q('#lesson-tabs').querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === name));
    updateTabCount();
    if (name === 'sayit') { q('#lesson-steps').hidden = true; renderSayIt(); updateNav(); }
    else { q('#lesson-steps').hidden = false; goStep(db.get('at.' + L.week, 0)); }
  }
  function updateTabCount() { const n = pending().length; q('#sayit-count').textContent = n ? n : ''; }

  /* ---------- Navigation: ⏮ ‹ steps › ⏭ (and the step bars themselves can be tapped) ---------- */
  const isOpen = l => preview || new Date(l.unlock) <= new Date();
  const idx = () => LESSONS.indexOf(L);
  const prevLesson = () => LESSONS[idx() - 1] || null;
  const nextLesson = () => { const n = LESSONS[idx() + 1]; return n && isOpen(n) ? n : null; };
  let finished = false;   // the "Leçon terminée" screen is showing
  function updateNav() {
    const inSay = inSayTab();
    q('#nav-prev-lesson').disabled = !prevLesson();
    q('#nav-next-lesson').disabled = !nextLesson();
    q('#nav-next').disabled = !inSay && finished && !nextLesson();
    q('#lesson-step-name').innerHTML = inSay ? '' : finished ? 'Leçon terminée · <i>lesson complete</i>'
      : `${step + 1}/${STEPS.length} · ${STEPS[step]} · <i>${STEPS_EN[step]}</i>`;
  }
  const inSayTab = () => q('#lesson-tabs [data-tab="sayit"]').classList.contains('on');
  // ‹ › move ONE item at a time: each thing in the scene, each line of the dialogue, flip / unflip / next card,
  // each quiz question. Each step sets stepNav = { next(), prev() }, returning false at its ends; then ‹ › cross
  // into the neighbouring step (going back lands on that step's last item).
  let stepNav = null;
  q('#nav-prev').onclick = () => {
    if (inSayTab()) return tab('lesson');
    if (finished) return goStep(STEPS.length - 1, true);
    if (stepNav && stepNav.prev()) return;
    if (step > 0) goStep(step - 1, true);
  };
  q('#nav-next').onclick = () => {
    if (inSayTab()) return tab('lesson');
    if (finished) { const n = nextLesson(); if (n) open(n); return; }
    if (stepNav && stepNav.next()) return;
    if (step < STEPS.length - 1) goStep(step + 1); else celebrate();
  };
  q('#nav-prev-lesson').onclick = () => { const p = prevLesson(); if (p) open(p); };
  q('#nav-next-lesson').onclick = () => { const n = nextLesson(); if (n) open(n); };
  q('#lesson-steps').onclick = e => { const s = e.target.closest('[data-step]'); if (s) goStep(+s.dataset.step); };

  function goStep(n, atEnd = false) {
    step = n; finished = false; stepNav = null; db.set('at.' + L.week, n); progress(0);
    q('#lesson-steps').innerHTML = STEPS.map((s, i) => `<span data-step="${i}" class="${i < n ? 'done' : i === n ? 'now' : ''}" title="${s} · ${STEPS_EN[i]}"></span>`).join('');
    updateNav();
    panel.innerHTML = ''; foot.innerHTML = ''; onObj = null; clearMarks(); LESSON_SCENES.pose(svg, null); panel.scrollTop = 0;
    [stepScene, stepDialogue, stepCards, stepQuiz, stepSayIt][n](atEnd);
  }
  /* v1.121 (Batch 4: "a progress meter (line with percent) for each row … lessons will get interrupted"): the furthest
     point reached in each lesson, 0–100, kept in db 'pct' by week. The five steps count equally; f = how far into the
     current step (things found, lines heard, cards passed, questions answered). It only ever goes up. */
  function progress(f) {
    if (!L) return;
    const p = db.get('pct', {}), v = Math.round(Math.min(1, (step + Math.min(1, f)) / STEPS.length) * 100);
    if (v > (p[L.week] || 0)) { p[L.week] = v; db.set('pct', p); }
  }
  function next(label = 'Continuer ›', fn = () => goStep(step + 1), enabled = true) {
    const b = el('button', 'btn', label);
    b.disabled = !enabled; b.onclick = () => fn();
    foot.append(b);
    return b;
  }
  function heading(fr, en) { panel.append(el('p', 'lead', nb(fr))); if (en) panel.append(el('p', 'en', en)); }

  /* ---------- 1. La scène: tap the glowing things ---------- */
  /* v1.144 (the user, 15 Dec, Lesson 18: the return of Cliquot "should happen before the find-it sequence"): a lesson
     with `prologue: { lines: N, then: {pose} }` plays its first N dialogue lines here first, on the dialogue framing;
     then the scene takes the `then` pose and the find-it words start. The dialogue step shows those N lines as already
     said and carries on from line N. Coming back to this step from the dialogue (atEnd) skips the prologue. */
  function stepScene(atEnd) {
    if (!L.prologue || atEnd) return stepFindIt(atEnd);
    const D = L.dialogue, P = L.prologue.lines;
    zoomTo(L.dialogueView || FULL);
    panel.append(el('p', 'en small', 'Tap a line to see the English.'));
    const list = el('div', 'chat'); panel.append(list);
    let i = 0;
    const done = () => {
      panel.innerHTML = ''; foot.innerHTML = '';
      LESSON_SCENES.pose(svg, null);
      for (let k = 0; k < P; k++) if (D[k].pose) LESSON_SCENES.pose(svg, D[k].pose);
      if (L.prologue.then) LESSON_SCENES.pose(svg, L.prologue.then);
      stepFindIt(false);
    };
    const btn = next('Suivant ›', () => { if (i < P) add(); else done(); });
    const add = () => {
      const d = D[i++];
      list.append(bubbleFor(d));
      if (d.pose) LESSON_SCENES.pose(svg, d.pose);
      svg.querySelectorAll('.obj.talking').forEach(g => g.classList.remove('talking'));
      const speaker = d.who !== 'vous' ? obj(d.who) : null;
      if (speaker) { void speaker.getBBox(); speaker.classList.add('talking'); }
      btn.innerHTML = i >= P ? 'Les objets ›' : 'Suivant ›';
      list.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'end' });
      Voice.say(d.fr);
    };
    stepNav = {
      next: () => { if (i < P) add(); else done(); return true; },
      prev: () => { if (i <= 1) return false; list.lastElementChild.remove(); i--; LESSON_SCENES.pose(svg, null); for (let k = 0; k < i; k++) if (D[k].pose) LESSON_SCENES.pose(svg, D[k].pose); btn.innerHTML = 'Suivant ›'; return true; },
    };
    add();
  }
  function bubbleFor(d) {
    const b = el('div', `bubble ${d.who}`, `<span class="who">${WHO[d.who] || d.who}</span><span class="fr">${nb(d.fr)}</span><span class="en">${d.en}</span>${d.tip ? `<span class="tip">💡 ${d.tip}</span>` : ''}`);
    b.querySelector('.who').append(sayBtn(d.fr));
    b.onclick = () => b.classList.toggle('show-en');
    return b;
  }
  function stepFindIt(atEnd) {
    zoomTo(FULL);
    const seen = new Set(), objs = L.objects;
    let cur = -1, popped = false;   // cur: the thing shown, -1 = the whole scene
    // the yellow glow strengthens as fewer things are left, so the last ones she missed stand out (v1.09)
    const glowLevel = () => {
      const f = seen.size / Math.max(1, objs.length - 1);   // 0 at the start → 1 with one thing left
      svg.style.setProperty('--glow-lo', (0.15 + 0.6 * Math.min(1, f)).toFixed(2));
      svg.style.setProperty('--glow-hi', (0.75 + 0.25 * Math.min(1, f)).toFixed(2));
    };
    objs.forEach(o => glow(o.id, true));
    glowLevel();
    const btn = next('Continuer ›', undefined, false);
    const intro = () => {
      cur = -1; zoomTo(FULL); panel.innerHTML = '';
      heading('Touchez les objets qui brillent ✨', `Tap the glowing things to learn their names, or use › to go through them one by one · <b>${seen.size}/${objs.length}</b>`);
    };
    const showObj = (i, quiet) => {
      cur = i;
      const o = objs[i], g = obj(o.id);
      seen.add(o.id); glowLevel(); progress(seen.size / objs.length);
      if (g) { g.classList.remove('glow'); g.classList.add('seen'); zoomTo(boxFor(g)); }
      panel.innerHTML = '';
      panel.append(wordCard(o));
      const back = el('button', 'link-btn', `← Toute la scène · ${seen.size}/${objs.length}`);
      back.onclick = intro;
      panel.append(back);
      if (!quiet) Voice.say(o.fr);
      if (seen.size === objs.length) { btn.disabled = false; if (!popped && !quiet) sceneBox.classList.add('popped'); popped = true; }
    };
    // a glowing thing not yet found always wins the tap; otherwise the topmost thing, one layer deeper on each
    // tap at the same spot. Bonus words show their card but don't count.
    const showBonus = h => {
      const o = wordFor(h.id);
      panel.innerHTML = '';
      panel.append(wordCard(o));
      panel.append(el('p', 'bonus-note', `✨ Mot bonus · <i>a bonus word: tap anything in the picture to learn its name</i>`));
      const back = el('button', 'link-btn', `← Toute la scène · ${seen.size}/${objs.length}`);
      back.onclick = intro;
      panel.append(back);
      peek(h.g);
      const b = h.g.getBBox();
      zoomTo(b.width > 600 || b.height > 380 ? FULL : boxFor(h.g));
      Voice.say(o.fr);
    };
    onObj = hits => {
      const h = pickHit(hits, hits.find(h => isMain(h.id) && !seen.has(h.id)));
      if (!h) return intro();
      if (isMain(h.id)) showObj(objs.findIndex(o => o.id === h.id)); else showBonus(h);
    };
    stepNav = {
      next: () => { if (cur >= objs.length - 1) return false; showObj(cur + 1); return true; },
      prev: () => { if (cur > 0) { showObj(cur - 1); return true; } if (cur === 0) { intro(); return true; } return false; },
    };
    if (atEnd) { objs.forEach(o => { seen.add(o.id); glow(o.id, false); }); showObj(objs.length - 1, true); } else intro();
  }
  function wordCard(o) {
    const m = o.fr.match(/^(les|le|la|l'|un|une)\s?(.*)$/i);
    const art = m ? m[1] : '', noun = m ? m[2] : o.fr, gender = o.g || (/^(la|une)$/i.test(art) ? 'f' : 'm');
    const c = el('div', `word ${gender}`);
    c.innerHTML = `<div class="fr"><span class="art">${art}</span> ${noun}</div><div class="hint">${o.hint}</div><div class="en">${o.en}</div>`;
    c.querySelector('.fr').append(sayBtn(o.fr));
    if (o.tip) c.append(el('div', 'tip', '💡 ' + o.tip));
    if (o.link) {
      const l = el('div', 'linked', `<span class="fr">${nb(o.link.fr)}</span><span class="en">${o.link.en}</span>`);
      l.prepend(sayBtn(o.link.fr));
      c.append(l);
    }
    return c;
  }

  /* ---------- 2. Le dialogue ---------- */
  function stepDialogue(atEnd) {
    zoomTo(L.dialogueView || FULL);
    panel.append(el('p', 'en small', 'Tap a line to see the English.'));
    const list = el('div', 'chat'); panel.append(list);
    const D = L.dialogue;
    let i = 0;   // lines shown
    const btn = next('Suivant ›', () => { if (i < D.length) addLine(); else goStep(step + 1); });
    // the scene as it should look after line i: poses replayed from the start, and whoever spoke last (the waiter,
    // the stallholder…: the .obj with the speaker's id) nods
    function sync(animate) {
      LESSON_SCENES.pose(svg, null);
      for (let k = 0; k < i; k++) if (D[k].pose) LESSON_SCENES.pose(svg, D[k].pose);
      svg.querySelectorAll('.obj.talking').forEach(g => g.classList.remove('talking'));
      const who = D[i - 1] && D[i - 1].who, speaker = who && who !== 'vous' ? obj(who) : null;
      if (speaker && animate) { void speaker.getBBox(); speaker.classList.add('talking'); }
      btn.textContent = i >= D.length ? 'Continuer ›' : 'Suivant ›';
      if (list.lastElementChild) list.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
    function addLine(quiet) {
      const d = D[i++];
      progress(i / D.length);
      list.append(bubbleFor(d));
      if (!quiet) { sync(true); Voice.say(d.fr); }
    }
    const P = L.prologue ? L.prologue.lines : 0;   // v1.144: lines already played on the scene step, shown as said
    stepNav = {
      next: () => { if (i >= D.length) return false; addLine(); return true; },
      prev: () => { if (i <= P + 1) return false; list.lastElementChild.remove(); i--; sync(false); return true; },
    };
    if (atEnd) { while (i < D.length) addLine(true); sync(false); } else { while (i < P) addLine(true); addLine(); }
  }

  /* v1.121: the typed-answer check for the cards (the user chose "forgiving"). Three levels:
     - letters, accents and words all right (capitals and punctuation never count) → « Parfait ! »
     - only accents off → right, with the accented letters she missed highlighted
     - a few typos: up to one wrong letter in six (at least one) → right, « Presque ! », the words to check highlighted
     - else « Pas tout à fait » with the answer, counted as missed (she can overrule it). */
  const escH = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const keepAccents = s => s.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/[’‘`´]/g, "'")
    .replace(/[^a-zà-ÿ0-9']+/g, ' ').replace(/\s*'\s*/g, "'").trim();
  const bare = s => keepAccents(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
  function editDistance(a, b) {
    const d = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      let prev = d[0]; d[0] = i;
      for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; }
    }
    return d[b.length];
  }
  function checkTyped(typed, fr) {
    const answer = `<span class="typed-answer">${escH(fr)}</span>`;
    if (keepAccents(typed) === keepAccents(fr)) return { ok: true, html: `<b>Parfait !</b> ✓ ${answer}` };
    const a = bare(typed), b = bare(fr);
    // the right answer with its accented letters marked (accents-only slip)
    const markAccents = () => escH(fr).replace(/[À-ÿœŒ]/g, ch => `<mark>${ch}</mark>`);
    if (a === b) return { ok: true, html: `<b>Presque parfait !</b> Just the accents: <span class="typed-answer">${markAccents()}</span>` };
    const tol = Math.max(1, Math.floor(b.length / 6));
    // the words of the answer she didn't type (ignoring accents), highlighted
    // (same number of words: compared in order, so « Daux … deux » still marks the first one; else: any word she typed)
    // a shown word's parts: « jambon-beurre » → jambon, beurre; « l'heure » → l'heure
    const parts = w => bare(w).split(' ').filter(Boolean);
    const herWords = a.split(' '), hers = new Set(a.split(/[\s']+/));
    const inOrder = herWords.length === b.split(' ').length;
    const markWords = () => {
      let k = 0;
      return fr.split(/(\s+)/).map(w => {
        const p = parts(w); if (!p.length) return escH(w);
        const bad = inOrder ? p.some((x, n) => x !== herWords[k + n]) : !p.every(x => x.split("'").every(y => !y || hers.has(y)));
        k += p.length;
        return bad ? `<mark>${escH(w)}</mark>` : escH(w);
      }).join('');
    };
    if (editDistance(a, b) <= tol) return { ok: true, html: `<b>Presque ! · close enough</b> ✓ Check the spelling: <span class="typed-answer">${markWords()}</span>` };
    return { ok: false, html: `<b>Pas tout à fait · not quite.</b> You typed « ${escH(typed)} ». The answer: <span class="typed-answer">${markWords()}</span>` };
  }

  /* v1.121 (the user: "give us 3 tries with encouragement … on third try reveal the answer whether it is correct or
     not … when it is not close enough and it is still the first or second try do not reveal the answer"): the hint
     after a wrong try 1 or 2. It never shows the answer, only how near she is (by letters: warm = within about a third
     of the answer, or twice the close-enough allowance), whether this try is nearer than the last, how many of the
     words are already right, and how many tries are left. prev = the last try's distance, or null. */
  function nudgeTyped(typed, fr, prev, left) {
    const a = bare(typed), b = bare(fr);
    const dist = editDistance(a, b), tol = Math.max(1, Math.floor(b.length / 6));
    const warm = dist <= Math.max(2 * tol, Math.round(b.length / 3));
    const want = b.split(' '), hers = a.split(' ');
    const right = want.length === hers.length ? want.filter((w, k) => w === hers[k]).length
      : want.filter(w => hers.includes(w)).length;
    const lines = [];
    if (prev != null && dist < prev) lines.push(warm ? '<b>Ça se rapproche ! · getting closer!</b> Not close enough yet, though.' : '<b>Ça se rapproche ! · getting closer</b>, but still a way off.');
    else if (prev != null) lines.push(warm ? '<b>Tu chauffes · you’re warm</b>, but no closer than last time.' : '<b>Pas plus près · no closer than last time.</b> Try another way of saying it?');
    else lines.push(warm ? '<b>Tu chauffes ! · you’re getting warm</b>, but not close enough yet.' : '<b>Pas vraiment… · not really close yet.</b> Have another go!');
    if (want.length > 1 && right > 0 && right < want.length) lines.push(`${right} of the ${want.length} words ${right > 1 ? 'are' : 'is'} right already.`);
    lines.push(left > 1 ? `<span class="tries">Encore ${left} essais · ${left} tries left</span>` : '<span class="tries">Dernier essai ! · last try</span>');
    return { dist, html: lines.join(' ') };
  }

  /* ---------- 3. Les cartes (Leitner box per card) ---------- */
  function stepCards(atEnd) {
    zoomTo(FULL);
    const queue = L.cards.map((c, i) => ({ c, id: `${L.week}:${i}` }));
    const hist = [];   // cards already passed, for ‹
    const box = db.get('box', {});
    if (atEnd) while (queue.length > 1) hist.push(queue.shift());
    let card = null, flip = null, unflip = null;
    const show = () => {
      panel.innerHTML = ''; foot.innerHTML = ''; card = null;
      progress(hist.length / Math.max(1, L.cards.length));
      if (!queue.length) { heading('Bravo ! 🥂', 'All the cards are done.'); next(); return; }
      const { c, id } = queue[0];
      const again = queue.filter(q => q.missed).length;
      panel.append(el('p', 'en small', `${queue.length} card${queue.length > 1 ? 's' : ''} to go${again ? ` · ${again} to try again` : ''}`));
      if (queue[0].missed) panel.append(el('p', 'en small', '🔁 Encore une fois · one more try'));
      card = el('div', 'flip');
      card.innerHTML = `<div class="face front"><span class="emoji">${c.emoji || ''}</span><span class="en">${c.en}</span><span class="tapme">Touchez pour retourner · tap to flip</span></div>
        <div class="face back"><span class="fr">${nb(c.fr)}</span><span class="hint">${c.hint}</span>${c.tip ? `<span class="tip">💡 ${c.tip}</span>` : ''}</div>`;
      card.querySelector('.back').prepend(sayBtn(c.fr, '🔊 Écouter'));
      panel.append(card);
      // "I missed it" sends the card to the back of the pile, and it keeps coming back until she gets it;
      // "I got it" moves it up a Leitner box (only if it was right first time) and takes it off the pile
      const missed = () => { box[id] = 1; db.set('box', box); const q = queue.shift(); q.missed = true; queue.push(q); show(); };
      const gotIt = () => { if (!queue[0].missed) { box[id] = Math.min(5, (box[id] || 1) + 1); db.set('box', box); } hist.push(queue.shift()); show(); };
      /* v1.121 (Batch 4: "type an answer and have it checked … then the continuer and missed it would be more or less
         automatic"): a box under the card. The check forgives capitals, punctuation, accents and small typos
         (checkTyped); the verdict picks Je l'ai / Raté by itself, and one « Continuer » goes on. Three tries, with
         hints (nudgeTyped) and no answer shown until the third; no overruling a wrong verdict. « Je ne sais pas »
         = missed. Tapping the card without typing still flips it with the old Raté / Je l'ai buttons. */
      const form = el('form', 'type-ans', `<input type="text" lang="fr" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="Votre réponse en français · your answer in French" placeholder="En français… · type it in French"><button class="btn" type="submit">Vérifier</button>`);
      const dunno = el('button', 'link-btn', 'Je ne sais pas · <i>show me</i>');
      // « Je ne sais pas » shows the answer and counts as missed (no « Je l'ai ! » after saying she didn't know)
      dunno.onclick = () => { if (hint) hint.remove(); flip(false, { ok: false, html: '<b>Pas de souci · no problem</b>, here it is. This card will come back for another go.' }); };
      const input = form.querySelector('input');
      // three tries: a right answer (by the same close-enough rule) flips at once; a wrong one on try 1 or 2 gets a
      // hint (nudgeTyped) and the card stays on the English; the third try flips whatever it is
      const TRIES = 3; let tries = 0, lastDist = null, hint = null, practice = null;
      form.onsubmit = e => {
        e.preventDefault();
        const v = input.value.trim(); if (!v) { input.focus(); return; }
        const verdict = checkTyped(v, c.fr);
        /* v1.122 (the user: "leave the text entry field and Verifier button active after an incorrect answer after 3
           tries - if the user is keen they can type it out for practice and be rewarded with the correct screen"):
           once the card is answered and missed, typing is practice only: a right one shows the « Parfait » screen,
           but the card still counts as missed and comes back (Continuer is unchanged). Tapping the card turns it
           back to the English, to try it from memory. */
        if (card.dataset.answered) {
          if (!practice) { practice = el('div', 'feedback typed-verdict', ''); practice.setAttribute('role', 'status'); (panel.querySelector('.typed-verdict') || form).after(practice); }
          practice.className = `feedback ${verdict.ok ? 'ok' : 'no'} typed-verdict typed-practice`;
          practice.innerHTML = verdict.ok
            ? `${verdict.html} <span class="tries">Bien joué ! · well done. It still comes back once more, to make it stick.</span>`
            : '<b>Pas encore · not yet.</b> Have another look at the card and try again.';
          practice.classList.remove('pop'); void practice.offsetWidth; practice.classList.add('pop');
          if (verdict.ok) { input.value = ''; foot.querySelector('.btn')?.focus(); } else input.select();
          return;
        }
        tries++;
        if (verdict.ok || tries >= TRIES) { if (hint) hint.remove(); flip(false, verdict); return; }
        const n = nudgeTyped(v, c.fr, lastDist, TRIES - tries); lastDist = n.dist;
        if (!hint) { hint = el('div', 'feedback typed-hint', ''); hint.setAttribute('role', 'status'); form.after(hint); }
        hint.innerHTML = n.html;
        hint.classList.remove('pop'); void hint.offsetWidth; hint.classList.add('pop');
        input.select();
      };
      panel.append(form, dunno);
      flip = (quiet, verdict) => {
        if (card.classList.contains('flipped')) return;
        card.classList.add('flipped'); if (quiet !== true) Voice.say(c.fr);
        if (card.dataset.answered) return;   // flipped back to the English and over again: the buttons are already there
        card.dataset.answered = '1';
        dunno.remove();
        // a miss (third try, or « Je ne sais pas ») leaves the box open for practice; otherwise it's closed
        if (verdict && !verdict.ok) { input.value = ''; input.placeholder = 'Entraînez-vous · type it out for practice'; }
        else { input.disabled = true; form.querySelector('button').disabled = true; }
        if (verdict) {
          const fb = el('div', `feedback ${verdict.ok ? 'ok' : 'no'} typed-verdict`, verdict.html);
          form.after(fb);
          const go = el('button', 'btn', 'Continuer ›');
          // (no « count it as right » override: the user, 14 Dec: "I dont think you should let us count it as right if it was not")
          go.onclick = verdict.ok ? gotIt : missed;
          foot.append(go);
          go.focus();
          return;
        }
        const miss = el('button', 'btn ghost', '✗ Raté ! · <small>I missed it</small>'), got = el('button', 'btn', '✓ Je l’ai ! · <small>I got it!</small>');
        miss.onclick = missed; got.onclick = gotIt;
        foot.append(miss, got);
      };
      unflip = () => { card.classList.remove('flipped'); foot.innerHTML = ''; delete card.dataset.answered; };
      // v1.09: tapping a flipped card turns it back to the English (and again to the French) as often as she likes;
      // the Raté / Je l'ai buttons stay put
      card.onclick = () => { if (card.classList.contains('flipped')) card.classList.remove('flipped'); else flip(); };
    };
    stepNav = {
      next: () => {
        if (!card) return false;
        if (!card.classList.contains('flipped')) flip(); else { hist.push(queue.shift()); show(); }
        return true;
      },
      prev: () => {
        if (card && card.classList.contains('flipped')) { unflip(); return true; }
        if (hist.length) { queue.unshift(hist.pop()); show(); flip(true); return true; }   // back to the last card as she left it: flipped
        return false;
      },
    };
    show();
  }

  /* ---------- 4. Le quiz (with review of earlier weeks, weakest cards first) ---------- */
  function reviewQuestions(n = 2) {
    const box = db.get('box', {}), done = db.get('done', {});
    const old = LESSONS.filter(l => l.week < L.week && done[l.week] != null)
      .flatMap(l => l.cards.map((c, i) => ({ c, id: `${l.week}:${i}` })));
    if (old.length < 3) return [];
    const weakest = shuffle(old).sort((a, b) => (box[a.id] || 1) - (box[b.id] || 1)).slice(0, n);
    return weakest.map(({ c, id }) => ({
      type: 'choice', card: id, prompt: `How do you say “${c.en}”?`, en: 'Révision · from an earlier lesson',
      options: shuffle([c.fr, ...reviewDistractors(c, old)]), answer: c.fr,
    }));
  }
  /* v1.119 (the user, 10 Dec; FRENCH_LESSONS.md « no giveaways »): wrong answers for a review question must not give the right one away (a name, a number or a word from
     the English prompt that only the right answer has: « My name is Stephanie » with two random phrases).
     1. Hand-written near-misses: a card's alts ({ t, why }), shared by every card with the same French.
     2. Otherwise the earlier phrases MOST LIKE the answer (shared words, similar length), never one that means the
        same (same French, same English, or one phrase inside the other: « Pourriez-vous répéter… »). */
  const words = s => new Set(s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).filter(w => w.length > 2));
  function reviewDistractors(c, old) {
    const alts = (LESSONS.flatMap(l => l.cards).find(x => x.fr === c.fr && x.alts) || {}).alts;
    if (alts && alts.length >= 2) return shuffle(alts).slice(0, 2);
    const mine = words(c.fr), norm = s => s.toLowerCase().replace(/[^a-zà-ÿ0-9]+/g, ' ').trim();
    const seen = new Set([norm(c.fr)]);
    const pool = old.map(o => o.c).filter(o => {
      const f = norm(o.fr);
      if (seen.has(f) || o.en === c.en || f.includes(norm(c.fr)) || norm(c.fr).includes(f)) return false;
      seen.add(f); return true;
    }).map(o => {
      const shared = [...words(o.fr)].filter(w => mine.has(w)).length;
      const len = Math.abs(o.fr.length - c.fr.length) / Math.max(o.fr.length, c.fr.length);
      return { t: o.fr, score: shared * 2 - len * 3 + Math.random() };   // a little chance, so it isn't always the same two
    }).sort((a, b) => b.score - a.score);
    return pool.slice(0, 2).map(o => o.t);
  }
  function stepQuiz(atEnd) {
    const review = reviewQuestions(), qs = [...L.quiz];
    review.forEach((r, i) => qs.splice(1 + i * 2, 0, r));   // interleave the review questions
    // qi: the question showing (qs.length = the results). res[i]: true = right first time, false = needed more tries
    let qi = atEnd ? qs.length - 1 : 0;
    const res = [];
    const box = db.get('box', {});
    const score = () => res.filter(Boolean).length;
    const flutes = () => qs.map((_, i) => `<span class="${res[i] ? 'full' : res[i] === false ? '' : 'todo'}">🥂</span>`).join('');
    stepNav = {
      next: () => { if (qi >= qs.length) return false; qi++; ask(); return true; },
      prev: () => { if (qi <= 0) return false; qi--; ask(); return true; },
    };
    const ask = () => {
      onObj = null; clearMarks(); zoomTo(FULL); panel.innerHTML = ''; foot.innerHTML = ''; panel.scrollTop = 0;
      progress(qi / qs.length);
      if (qi >= qs.length) return finish();
      const Q = qs[qi];
      panel.append(el('p', 'qnum', `Question ${qi + 1}/${qs.length}`));
      heading(Q.prompt, Q.en);
      // Every question can be retried: a wrong try never shows the answer, it explains what she DID pick.
      // Only a right first try scores. Once it's right, she can still tap the other options to read about them.
      let tries = 0, solved = false, listenTail = null;
      if (Q.type === 'tap') {
        const note = el('div', 'feedback no'); note.hidden = true; panel.append(note);
        onObj = hits => {
          if (!hits.length || solved) return;
          tries++;
          const ok = hits.find(h => h.id === Q.answer);
          if (ok) { onObj = null; note.remove(); ok.g.classList.add('right'); return solve(Q, wordFor(Q.answer).fr); }   // v1.116: may be a word found in an earlier lesson
          // not it: name the lesson word under the finger if there is one, else the bonus word
          const { id, g } = hits.find(h => isMain(h.id)) || hits[0];
          svg.querySelectorAll('.obj.wrong').forEach(x => x.classList.remove('wrong'));
          g.classList.add('wrong');
          const o = wordFor(id) || { fr: '…', en: '' };
          note.hidden = false;
          note.innerHTML = `Pas tout à fait · not quite. That's <b>${nb(o.fr)}</b>, ${o.en}. Try again!`;
          note.prepend(sayBtn(o.fr));
          Voice.say(o.fr);
        };
      }
      // v1.23 listening: { type: 'listen', who, line, lineEn, prompt, en, reply?, options, answer }. The line is only
      // heard (🔊 / 🐢, as often as she likes, free); its words appear once she has the right answer. Options are
      // English (what did they mean?) or, with reply: true, French (what do you answer?). « Lire » shows the words
      // early, for when hearing it isn't working, but then it no longer counts as right first time.
      if (Q.type === 'listen') {
        const speaker = Q.who && obj(Q.who);
        const play = (rate, b) => {
          Voice.say(Q.line, b, rate);
          if (speaker) { speaker.classList.remove('talking'); void speaker.getBBox(); speaker.classList.add('talking'); }
        };
        const box = el('div', 'listen-box');
        const hear = el('button', 'listen-btn', '🔊 Écouter <small>· listen</small>'), slow = el('button', 'listen-btn', '🐢 Lentement <small>· slowly</small>');
        hear.onclick = () => play(undefined, hear); slow.onclick = () => play(SLOW, slow);
        box.append(hear, slow);
        panel.append(box);
        if (SFX.muted) panel.append(el('p', 'en small', '🔇 Sound is off in this test link (?mute): use « Lire » to see the words.'));
        const reveal = el('div', 'listen-reveal'); reveal.hidden = true;
        const showWords = () => {
          if (!reveal.hidden) return;
          reveal.innerHTML = `<span class="who">${WHO[Q.who] || ''}</span><span class="fr">${nb(Q.line)}</span><span class="en">${Q.lineEn || ''}</span>`;
          reveal.querySelector('.fr').append(sayBtn(Q.line));
          reveal.hidden = false; peekBtn.remove();
        };
        const peekBtn = el('button', 'link-btn', '👀 Lire · <i>show me the words</i>');
        peekBtn.onclick = () => { if (!solved) tries = Math.max(tries, 1) + 1; showWords(); };
        Q._reveal = showWords;
        setTimeout(() => { if (qs[qi] === Q) play(undefined, hear); }, 400);   // heard once as the question opens
        listenTail = [reveal, peekBtn];
      }
      if (Q.type === 'choice' || Q.type === 'listen') {
        const opts = el('div', 'options');
        const english = Q.type === 'listen' && !Q.reply;   // English options: not read aloud by the French voice
        shuffle(Q.options.map(o => typeof o === 'string' ? { t: o } : o)).forEach(o => {
          const wrap = el('div', 'opt-wrap'), b = el('button', 'opt', nb(o.t)), why = el('div', 'opt-why');
          why.hidden = true;
          b.onclick = () => {
            const ok = o.t === Q.answer;
            if (!solved) tries++;
            b.classList.add(ok ? 'right' : 'wrong');
            why.hidden = false;
            why.innerHTML = (ok ? '✓ ' : '✗ ') + nb(o.why || explainPhrase(o.t));
            if (!english) { why.prepend(sayBtn(o.t)); Voice.say(o.t); }
            if (ok && !solved) { if (Q._reveal) Q._reveal(); solve(Q, Q.type === 'listen' ? Q.line : Q.answer, true); }
          };
          wrap.append(b, why); opts.append(wrap);
        });
        panel.append(opts);
        if (listenTail) panel.append(...listenTail);
        panel.append(el('p', 'en small', 'Tap any answer to see why it is or isn\'t right.'));
      } else if (Q.type === 'order') {
        // N slots; tapping a pool word fills the first empty slot. Vérifier marks each slot green or red.
        // Green words stay put; tapping a red (or unchecked) word sends it back to the pool.
        // The tiles carry no punctuation and no capital (both would give words away): the commas and the final
        // « ? » or « . » sit fixed between the slots, and whichever word lands in the first slot gets the capital.
        const parts = Q.words.map(w => { const m = w.match(/^(.*?)\s*([,.;:!?…]+)?$/); return { w: m[1], p: m[2] || '' }; });
        const first = parts[0].w;
        const cap = s => s.charAt(0).toUpperCase() + s.slice(1), low = s => s.charAt(0).toLowerCase() + s.slice(1);
        const label = (w, k) => k === 0 ? cap(w) : w === first ? low(w) : w;
        const ans = el('div', 'tiles answer slots'), pool = el('div', 'tiles');
        const slots = parts.map(({ p }) => { const s = el('span', 'slot'); ans.append(s); if (p) ans.append(el('span', 'punct', p)); return s; });
        const refresh = () => {
          slots.forEach((s, k) => { if (s.firstChild) s.firstChild.textContent = label(s.firstChild.dataset.w, k); });
          check.disabled = solved || slots.some(s => !s.firstChild);
        };
        shuffle(parts).forEach(({ w }) => {
          const b = el('button', 'tile', label(w, -1));
          b.dataset.w = w;
          b.onclick = () => {
            if (b.classList.contains('right') || solved) return;
            if (b.parentNode === pool) { const s = slots.find(s => !s.firstChild); if (s) s.append(b); }
            else { b.classList.remove('wrong'); b.textContent = label(w, -1); pool.append(b); }
            refresh();
          };
          pool.append(b);
        });
        panel.append(ans, pool);
        // v1.09: after a wrong try, a grammar hint about the words that are out of place (Q.hints: { about: [words], t }),
        // one new hint per try, the most relevant first; the hints so far stay listed
        const key = w => w.replace(/\s*[,.;:!?…]+$/, '').toLowerCase();   // compare words without their punctuation
        const shown = new Set();
        const hintList = el('div', 'grammar-hints');
        const pickHint = wrongWords => {
          const hs = Q.hints || [];
          const fresh = hs.filter(h => !shown.has(h));
          return fresh.find(h => h.about.some(a => wrongWords.has(key(a)))) || fresh[0] || null;
        };
        const check = next('Vérifier · check', () => {
          tries++;
          let all = true;
          const wrongWords = new Set();
          slots.forEach((s, i) => {
            // v1.144: case-blind, since « La … la » / « Deux … deux » tiles look identical (Lessons 10, 20: swapping them was marked wrong)
            const b = s.firstChild, ok = b.dataset.w.toLowerCase() === parts[i].w.toLowerCase();
            b.classList.toggle('right', ok); b.classList.toggle('wrong', !ok); all = all && ok;
            if (!ok) { wrongWords.add(key(b.dataset.w)); wrongWords.add(key(parts[i].w)); }
          });
          if (all) { foot.innerHTML = ''; pool.remove(); hint.hidden = true; return solve(Q, Q.words.join(' ')); }
          hint.hidden = false;
          const h = pickHint(wrongWords);
          if (h) {
            shown.add(h);
            const p = el('p', 'grammar-hint', `💡 <b>Indice · hint:</b> ${nb(h.t)}`);
            hintList.append(p);
            p.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          refresh();
        }, false);
        const hint = el('p', 'en small', 'Green words are in the right place. Tap a red word to take it back, then try a new spot.');
        hint.hidden = true; panel.append(hint, hintList);
      }
      function solve(Q, right, quiet) {
        solved = true;
        const ok = tries === 1;
        if (res[qi] === undefined) {   // only the first time through counts
          res[qi] = ok;
          if (Q.card) { box[Q.card] = ok ? Math.min(5, (box[Q.card] || 1) + 1) : 1; db.set('box', box); }
        }
        const fb = el('div', 'feedback ok', ok ? '🥂 <b>Exact !</b> Spot on, first time.' : '🥂 <b>Voilà !</b> You got there.');
        fb.append(sayBtn(right));
        if (Q.why && Q.type !== 'choice' && Q.type !== 'listen') fb.append(el('div', 'why', nb(Q.why)));
        panel.append(fb);
        fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        if (!quiet) Voice.say(right);
        next(qi < qs.length - 1 ? 'Suivant · next ›' : 'Résultat · results ›', () => { qi++; ask(); });
      }
    };
    // English for a phrase from any lesson's cards (review questions have plain string options)
    const explainPhrase = t => {
      for (const l of LESSONS) for (const c of l.cards) if (c.fr === t) return `« ${c.fr} » means “${c.en}”.`;
      return '';
    };
    const finish = () => {
      const s = score(), done = db.get('done', {}); done[L.week] = Math.max(done[L.week] || 0, s); db.set('done', done);
      heading(s === qs.length ? 'Parfait ! 🍾' : s >= qs.length - 2 ? 'Très bien !' : 'Pas mal du tout !',
        `${s} out of ${qs.length} right first time. Anything you missed will come back in a later quiz.`);
      panel.append(el('div', 'flutes', flutes()));
      next();
    };
    ask();
  }

  /* ---------- 5. À dire: queue phrases for when she can speak ---------- */
  const pending = () => db.get('sayit', []).filter(x => !x.said);
  function stepSayIt() {
    zoomTo(FULL);
    const list = db.get('sayit', []);
    for (const s of L.sayIt) if (!list.some(x => x.fr === s.fr)) list.push({ ...s, week: L.week, said: false });
    db.set('sayit', list); updateTabCount();
    heading('À dire 🗣️', 'These phrases are now in your <b>À dire</b> list. When you\'re somewhere you can speak, open it and say them out loud. Saying them is what makes them stick.');
    const ul = el('div', 'say-preview');
    L.sayIt.forEach(s => ul.append(el('div', '', `<span class="fr">${nb(s.fr)}</span> <span class="en">${s.en}</span>`)));
    panel.append(ul);
    const later = el('button', 'btn ghost', 'Plus tard'), now = el('button', 'btn', '🗣️ Maintenant');
    later.onclick = () => celebrate(); now.onclick = () => { db.set('at.' + L.week, 0); tab('sayit'); };
    foot.append(later, now);
  }
  function celebrate() {
    db.set('at.' + L.week, 0);
    panel.innerHTML = ''; foot.innerHTML = ''; onObj = null; clearMarks(); zoomTo(FULL);
    finished = true;
    q('#lesson-steps').innerHTML = STEPS.map((s, i) => `<span data-step="${i}" class="done" title="${s} · ${STEPS_EN[i]}"></span>`).join('');
    updateNav();
    const n = nextLesson();
    heading('Leçon terminée ! 🎉', n ? 'Lesson complete! The next lesson is ready when you are. Your phrases are kept in the phrasebook for the trip.'
      : `Lesson complete! See you next week for Lesson ${L.week + 1}. Your phrases are kept in the phrasebook for the trip.`);
    const fizz = el('div', 'fizz-burst'); for (let i = 0; i < 24; i++) { const s = el('span'); s.style.left = Math.random() * 100 + '%'; s.style.animationDelay = Math.random() * 1.2 + 's'; s.style.width = s.style.height = 4 + Math.random() * 10 + 'px'; fizz.append(s); }
    panel.append(fizz);
    if (n) { const m = el('button', 'btn ghost', '⌂ Menu'); m.onclick = close; foot.append(m); next(`Leçon ${n.week} · next lesson ⏭`, () => open(n)); }
    else next('⌂ Retour au menu · back to the menu', close);
  }

  /* ---------- The À dire list (its own tab) ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  // what each button in the À dire list does (the ? beside the heading)
  const SAYIT_HELP = `<p><b>How it works:</b> phrases from each lesson wait here until you're somewhere you can speak aloud. Say each one a few times, then tick it off.</p>
    <dl>
      <dt>🔊 Écouter</dt><dd><i>listen</i>: hear the phrase at teaching speed.</dd>
      <dt>🐢</dt><dd><i>slowly</i>: hear it at half speed, syllable by syllable.</dd>
      <dt>🎙 M'enregistrer</dt><dd><i>record me</i>: records you for up to 6 seconds (tap ⏹ Stop to finish sooner). The first time, your phone asks to use the microphone: say Allow.</dd>
      <dt>▶ Moi</dt><dd><i>play me back</i>: appears after a recording. Compare yourself with 🔊.</dd>
      <dt>👂 Vérifier</dt><dd><i>check me</i>: say the phrase and the phone tells you what it heard. 🥂 Parfait ! means it understood you. (Only on phones and browsers that can recognise speech, such as Chrome.)</dd>
      <dt>✓ Dit !</dt><dd><i>said it</i>: takes the phrase off the list. It moves to <i>Déjà dit</i> at the bottom, where ↺ puts it back.</dd>
    </dl>
    <p>No sound? Check the phone isn't on silent, and turn the volume up.</p>`;
  function renderSayIt() {
    onObj = null; clearMarks(); zoomTo(FULL);
    panel.innerHTML = ''; foot.innerHTML = '';
    const list = db.get('sayit', []);
    // v1.08: the open lesson's phrases are here straight away (before, they only arrived at the end of the lesson,
    // so the tab looked empty and broken)
    if (L) for (const s of L.sayIt) if (!list.some(x => x.fr === s.fr)) list.push({ ...s, week: L.week, said: false });
    const head = el('p', 'lead', 'À dire 🗣️ ');
    const help = el('button', 'help-btn', '?'); help.setAttribute('aria-label', 'Aide · how this works'); help.title = 'Aide · how this works';
    const helpBox = el('div', 'help-box', SAYIT_HELP); helpBox.hidden = true;
    const showHelp = on => { helpBox.hidden = !on; help.classList.toggle('on', on); };
    help.onclick = () => showHelp(helpBox.hidden);
    // v1.10: a ✕ at the top of the box closes it too
    const x = el('button', 'help-close', '✕'); x.setAttribute('aria-label', 'Fermer · close'); x.title = 'Fermer · close';
    x.onclick = () => showHelp(false);
    helpBox.prepend(x);
    head.append(help);
    panel.append(head, el('p', 'en', 'To say aloud, when you can: listen, say it, record yourself if you like, then tick it off. Tap <b>?</b> for what each button does.'), helpBox);
    if (SFX.muted) panel.append(el('p', 'en small', '🔇 Sound is off in this test link (?mute), so nothing will play.'));
    if (!list.length) panel.append(el('p', 'en', 'Nothing here yet. Phrases arrive with each lesson.'));
    const save = () => { db.set('sayit', list); updateTabCount(); };
    save();
    list.filter(x => !x.said).forEach(item => {
      const row = el('div', 'say-row', `<span class="fr">${nb(item.fr)}</span><span class="hint">${item.hint || ''}</span><span class="en">${item.en}</span><div class="ctrls"></div><div class="heard"></div>`);
      const ctrls = row.querySelector('.ctrls'), heard = row.querySelector('.heard');
      const play = el('button', 'chip', '▶ Moi <small>· play me</small>'); play.hidden = true;
      const recBtn = el('button', 'chip', '🎙 M\'enregistrer <small>· record me</small>');
      recBtn.onclick = () => toggleRec(recBtn, play, heard);
      ctrls.append(sayBtn(item.fr, '🔊 Écouter'), recBtn, play);
      if (SR) { const c = el('button', 'chip', '👂 Vérifier <small>· check me</small>'); c.onclick = () => checkSpeech(item.fr, c, heard); ctrls.append(c); }
      const said = el('button', 'chip gold', '✓ Dit ! <small>· said it</small>');
      said.onclick = () => { item.said = true; save(); row.classList.add('gone'); setTimeout(renderSayIt, 350); };
      ctrls.append(said);
      panel.append(row);
    });
    const done = list.filter(x => x.said);
    if (done.length) {
      const d = el('details', 'said-list', `<summary>Déjà dit · already said (${done.length})</summary>`);
      done.forEach(item => {
        const r = el('div', 'said-item', `<span class="fr">${nb(item.fr)}</span>`);
        const again = el('button', 'chip', '↺'); again.title = 'Put back in the list';
        again.onclick = () => { item.said = false; save(); renderSayIt(); };
        r.append(sayBtn(item.fr), again); d.append(r);
      });
      panel.append(d);
    }
    if (L) next('← Leçon', () => tab('lesson'));
  }
  async function toggleRec(btn, play, out) {
    if (rec && rec.state === 'recording') { rec.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [], r = new MediaRecorder(stream);
      rec = r;
      r.ondataavailable = e => chunks.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const url = URL.createObjectURL(new Blob(chunks, { type: r.mimeType }));
        play.hidden = false;
        play.onclick = () => { const a = new Audio(url); a.muted = SFX.muted; a.play().catch(() => { }); };
        btn.innerHTML = '🎙 Encore <small>· again</small>'; btn.classList.remove('rec');
        if (out) out.textContent = 'Recorded! Tap ▶ Moi to hear yourself.';
      };
      r.start(); btn.innerHTML = '⏹ Stop'; btn.classList.add('rec');
      if (out) out.textContent = 'Recording… say the phrase now.';
      setTimeout(() => { if (r.state === 'recording') r.stop(); }, 6000);
    } catch (e) {
      // say WHY, so it can be fixed (usually the microphone permission)
      if (out) out.textContent = e && e.name === 'NotAllowedError'
        ? 'The microphone is blocked. Allow it for this site in the browser settings (the 🔒 or ⓘ beside the address), then try again.'
        : 'No microphone available here.';
    }
  }
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
  function similarity(target, heard) { const t = norm(target), h = new Set(norm(heard)); return t.filter(w => h.has(w)).length / t.length; }
  function checkSpeech(target, btn, out) {
    const r = new SR(); r.lang = 'fr-FR'; r.maxAlternatives = 3; r.interimResults = false;
    btn.textContent = '👂 J\'écoute…'; out.textContent = '';
    r.onresult = e => {
      const alts = [...e.results[0]].map(a => a.transcript), best = Math.max(...alts.map(a => similarity(target, a)));
      out.innerHTML = best >= .75 ? '🥂 <b>Parfait !</b>' : best >= .4 ? `Presque ! I heard “${alts[0]}”. Encore une fois ?` : `I heard “${alts[0]}”. Try once more, a little slower?`;
    };
    r.onerror = e => {
      out.textContent = e.error === 'not-allowed' || e.error === 'service-not-allowed'
        ? 'The microphone is blocked. Allow it for this site in the browser settings, then try again.'
        : e.error === 'no-speech' ? 'I didn\'t hear anything. Tap 👂 and speak straight away.' : 'Didn\'t catch that. Try again?';
    };
    r.onend = () => { btn.innerHTML = '👂 Vérifier <small>· check me</small>'; };
    try { r.start(); } catch { out.textContent = 'Speech checking isn\'t available here.'; btn.innerHTML = '👂 Vérifier <small>· check me</small>'; }
  }

  /* ---------- Mes mots (v1.22): every word of the open lessons, by category (?lesson=mots or ?lesson=99) ---------- */
  // only lessons already unlocked, so no word gives away a locked lesson. v1.120: ?preview no longer shows every lesson's
  // words: from inside a lesson the list stops at that lesson's week; opened alone (?lesson=mots&preview) it follows
  // ?asof=YYYY-MM-DD if given, else shows all (dev)
  const sceneIds = {};
  const PREVIEW_ASOF = preview && params.get('asof') ? new Date(params.get('asof') + 'T23:59:00') : null;
  // upTo: a week number (the open lesson's), or { asOf: ms } (the « Leçon de français » table's preview date)
  function wordsOpen(l, upTo) {
    if (!preview) return new Date(l.unlock) <= new Date();
    if (typeof upTo === 'number') return l.week <= upTo;
    if (upTo && upTo.asOf) return new Date(l.unlock) <= upTo.asOf;
    return PREVIEW_ASOF ? new Date(l.unlock) <= PREVIEW_ASOF : true;
  }
  function collectWords(upTo) {
    const words = new Map();   // the French -> { id, o, weeks }
    const add = (id, o, week) => {
      if (!words.has(o.fr)) words.set(o.fr, { id, o, weeks: new Set() });
      words.get(o.fr).weeks.add(week);
    };
    for (const l of LESSONS.filter(l => wordsOpen(l, upTo))) {
      for (const o of l.objects) add(o.id, o, l.week);
      if (!sceneIds[l.scene]) sceneIds[l.scene] = [...LESSON_SCENES[l.scene]().matchAll(/class="obj extra" data-id="([^"]+)"/g)].map(m => m[1]);
      for (const id of sceneIds[l.scene]) if (VOCAB[id] && !l.objects.some(o => o.id === id)) add(id, VOCAB[id], l.week);
    }
    const catOf = w => WORD_CATS.byFr[w.o.fr] || (WORD_CATS.cats.find(c => c.ids.includes(w.id)) || WORD_CATS.other).id;
    const split = fr => { const m = fr.match(/^(les|le|la|l'|un|une)\s?(.*)$/i); return m ? [m[1], m[2]] : ['', fr]; };
    const flat = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    return [...WORD_CATS.cats, WORD_CATS.other].map(c => ({
      ...c,
      words: [...words.values()].filter(w => catOf(w) === c.id)
        .map(w => ({ ...w, parts: split(w.o.fr) }))
        .sort((a, b) => flat(a.parts[1]).localeCompare(flat(b.parts[1]), 'fr')),
    })).filter(c => c.words.length);
  }
  function openWords(upTo = null) {
    if (Voice.ok) speechSynthesis.cancel();
    let page = q('#words');
    if (!page) { page = el('section', 'screen words'); page.id = 'words'; page.setAttribute('aria-label', 'Mes mots'); document.body.append(page); }
    const cats = collectWords(upTo), total = cats.reduce((n, c) => n + c.words.length, 0);
    page.innerHTML = `<header class="lesson-head"><button class="round home" aria-label="Fermer" title="Fermer · close">⌂</button>
      <span class="lesson-title">Mes mots · <i>all my words</i></span></header>
      <div class="words-tools"><input type="search" placeholder="Chercher · search (français or English)" aria-label="Chercher"><span class="words-count"></span></div>
      <nav class="words-cats"></nav>
      <div class="words-list"><p class="en small">${total} words from your lessons so far. <span class="art-m">le</span> = masculine, <span class="art-f">la</span> = feminine. Tap a word for a tip.</p></div>`;
    const list = page.querySelector('.words-list'), nav = page.querySelector('.words-cats'), count = page.querySelector('.words-count');
    for (const c of cats) {
      const sec = el('section', 'words-cat');
      sec.innerHTML = `<h2>${c.fr} <small>· ${c.en} (${c.words.length})</small></h2>`;
      const grid = el('div', 'words-grid');
      for (const { o, parts: [art, noun], weeks } of c.words) {
        const g = o.g || (/^(la|une)$/i.test(art) ? 'f' : 'm');
        const row = el('div', `wrow ${g}`, `<span class="fr"><span class="art">${art}</span>${/'$/.test(art) ? '' : ' '}${noun}</span><span class="en">${o.en}</span><span class="hint">${o.hint || ''}</span>
          <span class="wk">Leçon ${[...weeks].sort((a, b) => a - b).join(' · ')}</span>
          ${o.tip ? `<span class="tip">💡 ${nb(o.tip)}</span>` : ''}`);
        row.querySelector('.fr').append(sayBtn(o.fr));
        row.dataset.find = `${o.fr} ${o.en}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        row.onclick = () => { row.classList.toggle('open'); Voice.say(o.fr); };
        grid.append(row);
      }
      sec.append(grid); list.append(sec);
      const chip = el('button', 'chip', `${c.fr} <small>${c.words.length}</small>`);
      chip.onclick = () => sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      nav.append(chip);
    }
    const search = page.querySelector('input');
    const filter = () => {
      const t = search.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      let n = 0;
      page.querySelectorAll('.words-cat').forEach(sec => {
        let k = 0;
        sec.querySelectorAll('.wrow').forEach(r => { const on = !t || r.dataset.find.includes(t); r.hidden = !on; if (on) k++; });
        sec.hidden = !k; n += k;
      });
      count.textContent = t ? `${n} / ${total}` : '';
    };
    search.oninput = filter;
    page.querySelector('.home').onclick = () => {
      if (Voice.ok) speechSynthesis.cancel();
      page.classList.remove('shown');
      setTimeout(() => page.classList.remove('active'), 400);
      if (!root.classList.contains('active')) document.dispatchEvent(new Event('lessonclosed'));
    };
    page.classList.add('active');
    requestAnimationFrame(() => page.classList.add('shown'));
  }

  /* ---------- Mes phrases (v1.120): every À dire phrase of the open lessons, by situation (PHRASE_CATS) ---------- */
  function openPhrases(upTo = null) {
    if (Voice.ok) speechSynthesis.cancel();
    const flat = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const phrases = new Map();   // the French -> { s, weeks }
    for (const l of LESSONS.filter(l => wordsOpen(l, upTo))) for (const s of l.sayIt) {
      if (!phrases.has(s.fr)) phrases.set(s.fr, { s, weeks: new Set() });
      phrases.get(s.fr).weeks.add(l.week);
    }
    const catOf = fr => (PHRASE_CATS.cats.find(c => c.list.includes(fr)) || PHRASE_CATS.other).id;
    const firstWeek = p => Math.min(...p.weeks);
    const cats = [...PHRASE_CATS.cats, PHRASE_CATS.other].map(c => ({ ...c,
      items: [...phrases.values()].filter(p => catOf(p.s.fr) === c.id).sort((a, b) => firstWeek(a) - firstWeek(b)) }))
      .filter(c => c.items.length);
    const total = phrases.size;
    let page = q('#phrases');
    if (!page) { page = el('section', 'screen words phrases'); page.id = 'phrases'; page.setAttribute('aria-label', 'Mes phrases'); document.body.append(page); }
    page.innerHTML = `<header class="lesson-head"><button class="round home" aria-label="Fermer" title="Fermer · close">⌂</button>
      <span class="lesson-title">Mes phrases · <i>all my phrases</i></span></header>
      <div class="words-tools"><input type="search" placeholder="Chercher · search (français or English)" aria-label="Chercher"><span class="words-count"></span></div>
      <nav class="words-cats"></nav>
      <div class="words-list"><p class="en small">${total ? `${total} phrases from your lessons so far, by situation. Tap one to hear it.` : 'Nothing here yet. Phrases arrive with each lesson.'}</p></div>`;
    const list = page.querySelector('.words-list'), nav = page.querySelector('.words-cats'), count = page.querySelector('.words-count');
    for (const c of cats) {
      const sec = el('section', 'words-cat');
      sec.innerHTML = `<h2>${c.fr} <small>· ${c.en} (${c.items.length})</small></h2>`;
      const grid = el('div', 'words-grid');
      for (const { s, weeks } of c.items) {
        const row = el('div', 'wrow prow', `<span class="fr">${nb(s.fr)}</span><span class="en">${s.en}</span><span class="hint">${s.hint || ''}</span>
          <span class="wk">Leçon ${[...weeks].sort((a, b) => a - b).join(' · ')}</span>`);
        row.querySelector('.fr').append(sayBtn(s.fr));
        row.dataset.find = flat(`${s.fr} ${s.en}`);
        row.onclick = () => Voice.say(s.fr);
        grid.append(row);
      }
      sec.append(grid); list.append(sec);
      const chip = el('button', 'chip', `${c.fr} <small>${c.items.length}</small>`);
      chip.onclick = () => sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      nav.append(chip);
    }
    const search = page.querySelector('input');
    search.oninput = () => {
      const t = flat(search.value.trim());
      let n = 0;
      page.querySelectorAll('.words-cat').forEach(sec => {
        let k = 0;
        sec.querySelectorAll('.wrow').forEach(r => { const on = !t || r.dataset.find.includes(t); r.hidden = !on; if (on) k++; });
        sec.hidden = !k; n += k;
      });
      count.textContent = t ? `${n} / ${total}` : '';
    };
    page.querySelector('.home').onclick = () => {
      if (Voice.ok) speechSynthesis.cancel();
      page.classList.remove('shown');
      setTimeout(() => page.classList.remove('active'), 400);
      if (!root.classList.contains('active')) document.dispatchEvent(new Event('lessonclosed'));
    };
    page.classList.add('active');
    requestAnimationFrame(() => page.classList.add('shown'));
  }

  /* ---------- Menu hooks ---------- */
  function current() {
    const now = new Date();
    const open = LESSONS.filter(l => preview || new Date(l.unlock) <= now);
    return open[open.length - 1] || null;
  }
  function openFromMenu() { const l = current(); if (!l) return false; open(l); return true; }
  function menuLabel() {
    // v1.149 (the user: "why does lecon de francaise have lecon 22 underneath?, change to a brief tag line"):
    // was « Leçon N · n à dire » (the latest unlocked lesson, so 22 under ?preview)
    if (!current()) return 'First lesson on Christmas Day';
    return 'Ready to chat like a local in June';   // (« week by week » is already on two other cards)
  }

  // finished = the quiz was done (it leads straight into À dire, the last step); used by the « Leçon de français » list
  const isDone = n => db.get('done', {})[n] != null;
  // v1.121: 0–100 for the progress meters (a lesson started before v1.121 has only its step: 20 % per step)
  const progressOf = n => {
    if (isDone(n)) return 100;
    const p = db.get('pct', {})[n];
    return p != null ? p : Math.round(db.get('at.' + n, 0) / STEPS.length * 100);
  };
  return { open, close, openFromMenu, menuLabel, openWords, openPhrases, isDone, progressOf, byWeek: w => LESSONS.find(l => l.week === w), _music: Music,
    say: (text, rate) => Voice.say(text, null, rate) };   // the French voice, also used by the opening film
})();
