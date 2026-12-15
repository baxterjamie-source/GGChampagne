/* Lesson scenes as SVG, viewBox 0 0 1000 625. Each tappable thing is a <g class="obj" data-id="…"> with no
   transform (the zoom uses getBBox). In the painted scenes the pictures sit OUTSIDE those groups; each .obj holds
   only an invisible hit shape and a soft spotlight (.hl) that pulses while it glows.
   Green-screen layers are keyed at lesson open (LESSON_SCENES.prepare) and swapped by pose (LESSON_SCENES.pose). */
'use strict';

/* sync_assets.ps1 copies every 'lessons/…' path in this file into assets/: keep one per line. */
const LESSON_ART = {
  terrasse: {
    bg: 'lessons/terrasse/terrace_bg.jpg',
    sj_table: 'lessons/terrasse/sj_table.jpg',
    sj_ordering: 'lessons/terrasse/sj_table_ordering.jpg',
    sj_cheers: 'lessons/terrasse/sj_table_cheers.jpg',
    w_tray: 'lessons/terrasse/serveur.jpg',
    w_bow: 'lessons/terrasse/serveur_bow.jpg',
  },
  restaurant: {
    bg: 'lessons/restaurant/restaurant_bg.jfif',
    sj_menus: 'lessons/restaurant/sj_menus.jfif',
    sj_asking: 'lessons/restaurant/sj_asking.jfif',
    sj_meal: 'lessons/restaurant/sj_meal.jfif',
    sj_bill: 'lessons/restaurant/sj_bill.jfif',
    w_bow: 'lessons/terrasse/serveur_bow.jpg',
    w_rose: 'lessons/restaurant/serveur_rose.jfif',
    w_machine: 'lessons/restaurant/serveur_machine.jfif',
  },
  marche: {
    bg: 'lessons/marche/marche_bg.jfif',
    sj_browsing: 'lessons/marche/sj_browsing.jfif',
    sj_asking: 'lessons/marche/sj_asking.jfif',
    sj_paying: 'lessons/marche/sj_paying.jfif',
    sj_tasting: 'lessons/marche/sj_tasting.jfif',
    m_rest: 'lessons/marche/marchande.jfif',
    m_hello: 'lessons/marche/marchande_hello.jfif',
    m_bag: 'lessons/marche/marchande_bag.jfif',
    m_clock: 'lessons/marche/marchande_clock.jfif',
  },
  aeroport: {
    bg: 'lessons/aeroport/aeroport_merged_fixed.jpg',
    sj_arriving: 'lessons/aeroport/sj_arriving.jfif',
    sj_passports: 'lessons/aeroport/sj_passports.jfif',
    sj_trolley: 'lessons/aeroport/sj_trolley.jfif',
    sj_arrived: 'lessons/aeroport/sj_arrived.jfif',
    a_hello: 'lessons/aeroport/agent.jfif',
    a_stamp: 'lessons/aeroport/agent_stamp.jfif',
    a_point: 'lessons/aeroport/agent_point.jfif',
  },
  gare: {
    bg: 'lessons/gare/gare_bg.jfif',
    sj_luggage: 'lessons/gare/sj_luggage.jfif',
    sj_asking: 'lessons/gare/sj_asking.jfif',
    sj_tickets: 'lessons/gare/sj_tickets.jfif',
    sj_hurry: 'lessons/gare/sj_hurry.jfif',
    g_hello: 'lessons/gare/guichetier.jfif',
    g_tickets: 'lessons/gare/guichetier_tickets.jfif',
    g_point: 'lessons/gare/guichetier_point.jfif',
  },
  chauffeur: {
    bg: 'lessons/chauffeur/chauffeur_bg.jfif',
    sj_trolley: 'lessons/aeroport/sj_trolley.jfif',
    sj_greeting: 'lessons/chauffeur/sj_greeting.jpg',
    sj_wow: 'lessons/chauffeur/sj_wow.jfif',
    c_card: 'lessons/chauffeur/chauffeur.jfif',
    c_suitcase: 'lessons/chauffeur/chauffeur_suitcase.jpg',
    c_door: 'lessons/chauffeur/chauffeur_door.jfif',
  },
  hotel: {
    bg: 'lessons/hotel/hotel_bg.jfif',
    sj_checkin: 'lessons/hotel/sj_checkin.jfif',
    sj_key: 'lessons/hotel/sj_key.jfif',
    sj_stairs: 'lessons/hotel/sj_stairs.jfif',
    r_hello: 'lessons/hotel/receptioniste.jfif',
    r_key: 'lessons/hotel/receptioniste_key.jfif',
    r_point: 'lessons/hotel/receptioniste_point.jfif',
  },
  chambre: {
    bg: 'lessons/chambre/chambre_bg.jfif',
    sj_robes: 'lessons/chambre/sj_robes.jfif',
    sj_asking: 'lessons/chambre/sj_robes_asking.jfif',
    sj_breakfast: 'lessons/chambre/sj_robes_breakfast.jfif',
    w_hello: 'lessons/chambre/serveuse.jfif',
    w_cloche: 'lessons/chambre/serveuse_cloche.jfif',
    w_towels: 'lessons/chambre/serveuse_towels.jfif',
  },
  cave: {
    bg: 'lessons/cave/cave_bg.jpg',
    sj_cave: 'lessons/cave/sj_cave.jpg',
    sj_asking: 'lessons/cave/sj_cave_asking.jpg',
    sj_tasting: 'lessons/cave/sj_cave_tasting.jpg',
    g_hello: 'lessons/cave/guide.jpg',
    g_bottle: 'lessons/cave/guide_bottle.jpg',
    g_pouring: 'lessons/cave/guide_pouring.jpg',
  },
  fromagerie: {
    bg: 'lessons/fromagerie/fromagerie_bg.jpg',
    sj_look: 'lessons/fromagerie/sj_fromagerie.jpg',
    sj_tasting: 'lessons/fromagerie/sj_fromagerie_tasting.jpg',
    sj_chatting: 'lessons/fromagerie/sj_fromagerie_chatting.jpg',
    f_hello: 'lessons/fromagerie/fromagere.jpg',
    f_taste: 'lessons/fromagerie/fromagere_taste.jpg',
    f_parcel: 'lessons/fromagerie/fromagere_parcel.jpg',
  },
  tourisme: {
    bg: 'lessons/tourisme/tourisme_bg.jpg',
    sj_asking: 'lessons/tourisme/sj_tourisme.jpg',
    sj_ecrire: 'lessons/tourisme/sj_tourisme_ecrire.jpg',
    sj_merci: 'lessons/tourisme/sj_tourisme_merci.jpg',
    c_hello: 'lessons/tourisme/conseiller.jpg',
    c_ecrire: 'lessons/tourisme/conseiller_ecrire.jpg',
    c_depliant: 'lessons/tourisme/conseiller_depliant.jpg',
  },
  campagne: {
    bg: 'lessons/campagne/campagne_bg.jpg',
    car_chat: 'SandJ/Cit-S-window-chat.jpg',   // the opening film's car, S leaning out of the window
    car_parked: 'lessons/campagne/cit_parked.jpg',
    sj_perdus: 'lessons/campagne/sj_perdus.jpg',
    sj_ecoute: 'lessons/campagne/sj_ecoute.jpg',
    sj_aurevoir: 'lessons/campagne/sj_aurevoir.jpg',
    v_rest: 'SandJ/local_woman_back.jfif',       // the opening film's local woman
    v_wave: 'SandJ/local_woman_back_wave.jfif',
    v_point: 'lessons/campagne/local_woman_point.jpg',
  },
  location: {
    bg: 'lessons/location/location_bg.jpg',
    car: 'lessons/campagne/cit_parked.jpg',
    sj_bonjour: 'lessons/campagne/sj_aurevoir.jpg',      // reused: their wave reads as hello on arrival
    sj_permis: 'lessons/tourisme/sj_tourisme_merci.jpg', // reused: S holds up a white card = the driving licence
    sj_ecoute: 'lessons/campagne/sj_ecoute.jpg',         // reused: J's hand behind his ear
    sj_cles: 'lessons/location/sj_cles.jpg',
    l_hello: 'lessons/location/loueuse.jpg',
    l_cles: 'lessons/location/loueuse_cles.jpg',
    l_point: 'lessons/location/loueuse_point.jpg',
  },
  boulangerie: {
    bg: 'lessons/boulangerie/boulangerie_bg.jpg',
    sj_choix: 'lessons/boulangerie/sj_boulangerie.jpg',
    sj_monnaie: 'lessons/boulangerie/sj_monnaie.jpg',
    sj_baguette: 'lessons/boulangerie/sj_baguette.jpg',
    b_hello: 'lessons/boulangerie/boulangere.jpg',
    b_baguette: 'lessons/boulangerie/boulangere_baguette.jpg',
    b_monnaie: 'lessons/boulangerie/boulangere_monnaie.jpg',
  },
  pharmacie: {
    bg: 'lessons/pharmacie/pharmacie_bg.jpg',
    sj_choix: 'lessons/boulangerie/sj_boulangerie.jpg',  // same morning, same outfit
    sj_mal: 'lessons/pharmacie/sj_mal.jpg',
    sj_monnaie: 'lessons/boulangerie/sj_monnaie.jpg',    // reused: J's hand behind his ear
    p_hello: 'lessons/pharmacie/pharmacien.jpg',
    p_boite: 'lessons/pharmacie/pharmacien_boite.jpg',
    p_ecrit: 'lessons/pharmacie/pharmacien_ecrit.jpg',
  },
  maison: {
    bg: 'lessons/maison/maison_bg.jpg',
    sj_arrivee: 'lessons/maison/sj_maison.jpg',
    sj_sante: 'lessons/maison/sj_maison_sante.jpg',
    sj_coffret: 'lessons/maison/sj_maison_coffret.jpg',
    s_hello: 'lessons/maison/sommeliere.jpg',
    s_verse: 'lessons/maison/sommeliere_verse.jpg',
    s_coffret: 'lessons/maison/sommeliere_coffret.jpg',
  },
  cafe: {
    bg: 'lessons/cafe/cafe_bg.jpg',
    sj_commande: 'lessons/cafe/sj_cafe.jpg',
    sj_cremes: 'lessons/cafe/sj_cafe_cremes.jpg',
    sj_ecoute: 'lessons/boulangerie/sj_monnaie.jpg',      // reused: J's hand behind his ear (same outfit)
    k_hello: 'lessons/cafe/barman.jpg',
    k_machine: 'lessons/cafe/barman_machine.jpg',
    k_cremes: 'lessons/cafe/barman_cremes.jpg',
  },
  bavarde: {
    bg: 'lessons/terrasse/terrace_bg.jpg',
    sj_table: 'lessons/terrasse/sj_table.jpg',
    sj_bavarde: 'lessons/terrasse/sj_table_bavarde.jpg',
    sj_cheers: 'lessons/terrasse/sj_table_cheers.jpg',
    // v1.139: the Cliquot rewrite: no Biscuit, their pink leash on the table (ART_PROMPTS_v2 § ZZ-B2; same framing)
    v_hello: 'lessons/terrasse/voisins_laisse.jpg',
    v_chat: 'lessons/terrasse/voisins_laisse_chat.jpg',
    v_noms: 'lessons/terrasse/voisins_laisse_noms.jpg',
  },
  concierge: {
    bg: 'lessons/concierge/concierge_bg.jpg',
    sj_demande: 'lessons/hotel/sj_checkin.jfif',          // reused: asking at the desk (same outfit)
    sj_merci: 'lessons/concierge/sj_concierge.jpg',
    j_hello: 'lessons/concierge/concierge.jpg',
    j_tel: 'lessons/concierge/concierge_telephone.jpg',
    j_carte: 'lessons/concierge/concierge_carte.jpg',
  },
  diner: {
    bg: 'lessons/diner/diner_bg.jpg',
    sj_diner: 'lessons/diner/sj_diner.jpg',
    sj_bougie: 'lessons/diner/sj_diner_bougie.jpg',
    sj_gateau: 'lessons/diner/sj_diner_gateau.jpg',   // v1.115: sj_diner with the cake left on the table (S's flute gone)
    m_hello: 'lessons/diner/maitre.jpg',
    m_gateau: 'lessons/diner/maitre_gateau.jpg',
    m_salut: 'lessons/diner/maitre_salut.jpg',
  },
  spa: {   // v1.141: Lesson 17 « Au spa » (ART_PROMPTS_v2 § SP)
    bg: 'lessons/spa/spa_bg.jpg',
    sj_arrivee: 'lessons/spa/sj_spa.jpg',
    sj_peignoirs: 'lessons/spa/sj_spa_peignoirs.jpg',
    sj_detente: 'lessons/spa/sj_spa_detente.jpg',
    h_hello: 'lessons/spa/hotesse.jpg',
    h_peignoirs: 'lessons/spa/hotesse_peignoirs.jpg',
    h_point: 'lessons/spa/hotesse_point.jpg',
  },
};

/* Touch-ups after keying, per picture: glass shapes (in the picture's pixels) where the green seen THROUGH the glass
   is turned into a pale glass tint instead of being keyed away. The restaurant's right-hand water tumbler stands
   above the table's back edge, so its top keyed out and looked broken (v1.08). A shape is a cylinder:
   { x0, x1, top, bottom }, with an elliptical rim at its top (4 px deep). */
const GLASS_FILL = {};
for (const k of ['sj_menus', 'sj_asking', 'sj_meal', 'sj_bill']) GLASS_FILL[`lessons/restaurant/${k}.jfif`] = [{ x0: 605, x1: 644, top: 413, bottom: 438 }];

function fillGlass(c, raw, shapes) {
  const g = c.getContext('2d');
  const src = document.createElement('canvas'); src.width = raw.width; src.height = raw.height;
  const sg = src.getContext('2d'); sg.drawImage(raw, 0, 0);
  for (const { x0, x1, top, bottom } of shapes) {
    const cx = (x0 + x1) / 2, rx = (x1 - x0) / 2, ry = 4, y0 = top - ry, w = x1 - x0 + 1, h = bottom - y0 + 1;
    const im = g.getImageData(x0, y0, w, h), d = im.data, s = sg.getImageData(x0, y0, w, h).data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const px = x0 + x, py = y0 + y;
      if (py < top && ((px - cx) / rx) ** 2 + ((py - top) / ry) ** 2 > 1) continue;   // outside the rim
      const i = (y * w + x) * 4, r = s[i], gr = s[i + 1], b = s[i + 2];
      const green = gr - Math.max(r, b);
      if (green < 25) continue;                                   // a painted line or highlight: keep it
      const k = Math.min(1, (green - 25) / 60);                   // how much of it was green
      const lum = (r + b) / 2;                                    // the shading without the green
      d[i] = 0.55 * lum + 0.45 * 226; d[i + 1] = 0.55 * lum + 0.45 * 234; d[i + 2] = 0.55 * lum + 0.45 * 240;
      d[i + 3] = Math.max(d[i + 3] * (1 - k), 150);
    }
    g.putImageData(im, x0, y0);
  }
}

/* Bonus words (v1.12): tap shapes for the VOCAB words (lesson_data.js), in viewBox units. Each item is
   [id, shapes, when?]; a shape is ['r', x, y, w, h], ['e', cx, cy, rx, ry] or ['p', 'M… Z'] (straight lines only).
   `when` ('sj:meal') keeps it tappable only while that pose shows. Shapes on S & J and the local character are
   placed for the scene's default pose. Each gets its own soft spotlight, lit for a moment when tapped. */
function extras(list) {
  const hit = 'fill="#000" fill-opacity="0"';
  const hl = (cx, cy, rx, ry) => `<ellipse class="hl" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${Math.max(14, rx).toFixed(1)}" ry="${Math.max(14, ry).toFixed(1)}"/>`;
  return list.map(([id, shapes, when]) => {
    const out = shapes.map(([k, ...a]) => {
      if (k === 'r') { const [x, y, w, h] = a; return hl(x + w / 2, y + h / 2, w * .62, h * .62) + `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${hit}/>`; }
      if (k === 'e') { const [cx, cy, rx, ry] = a; return hl(cx, cy, rx * 1.2, ry * 1.2) + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${hit}/>`; }
      const n = a[0].match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => !(i % 2)), ys = n.filter((_, i) => i % 2);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      return hl((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) * .55, (y1 - y0) * .55) + `<path d="${a[0]}" ${hit}/>`;
    }).join('');
    return `<g class="obj extra" data-id="${id}"${when ? ` data-when="${when}"` : ''}>${out}</g>`;
  }).join('\n');
}

/* v1.121: blockers, plain shapes over painted things that have no word of their own (a vase on a shelf, a crate on
   the floor…). A tap on one never falls through to the surface behind it (the wall, the floor: SURFACES in lessons.js);
   a real word under the same finger still answers. Same shape lists as extras: ['r', x, y, w, h] | ['e', cx, cy, rx, ry]. */
function blocks(list) {
  const hit = 'fill="#000" fill-opacity="0"';
  return `<g class="blk">${list.map(([k, ...a]) => k === 'r' ? `<rect x="${a[0]}" y="${a[1]}" width="${a[2]}" height="${a[3]}" ${hit}/>`
    : `<ellipse cx="${a[0]}" cy="${a[1]}" rx="${a[2]}" ry="${a[3]}" ${hit}/>`).join('')}</g>`;
}

/* v1.121: the painted things that still let a tap fall through to the wall or floor, found scene by scene with a
   "which spots answer a surface" map (build/snaps/surf_NN_scene.jpg, red = a surface answers). Where VOCAB has a
   word for the thing, it gets the word; otherwise a blocker. lessons.js adds these on top of the scene when it opens. */
const SCENE_TOUCHUPS = {
  terrasse: () => extras([['geraniums', [['e', 920, 380, 20, 28]]]]),
  aeroport: () => blocks([['r', 464, 58, 330, 137], ['r', 436, 357, 93, 107], ['r', 714, 357, 79, 107]]),   // the two boards, the queue posts
  chauffeur: () => extras([['banc', [['r', 905, 372, 90, 34]]]]),
  cave: () => extras([['casiers', [['r', 12, 262, 60, 218], ['r', 70, 300, 38, 100], ['r', 163, 300, 52, 100]]]]),
  hotel: () => blocks([['r', 705, 255, 48, 55]]),   // the palm behind J
  tourisme: () => blocks([['r', 775, 175, 62, 162], ['r', 962, 198, 38, 140]]),   // the cork board, the brochure shelf on the right
  bavarde: () => extras([['geraniums', [['e', 92, 378, 24, 22], ['e', 925, 375, 20, 25]]]]) + blocks([['r', 271, 229, 272, 128]]),   // the church and farm
  gare: () => extras([['departs', [['r', 457, 57, 340, 136]]], ['horloge', [['e', 702, 222, 34, 36]]]]),
  fromagerie: () => extras([['panier', [['r', 779, 139, 78, 47]]]]) + blocks([['r', 736, 196, 36, 86], ['r', 871, 139, 66, 47], ['r', 0, 68, 22, 60]]),
  chambre: () => extras([['lampe', [['e', 757, 322, 22, 42]]], ['chevet', [['r', 714, 368, 48, 34]]]]),
  location: () => extras([['banc', [['r', 950, 404, 50, 96]]]]),
};

const LESSON_SCENES = {
  _keyed: {},   // path -> blob URL of the keyed picture (kept for the session)
  _alpha: {},   // path -> the keyed canvas itself (v1.121, for opaqueAt)

  /* v1.121 (Batch 4: "block out the items so that they do not trigger a word behind"): is the screen point (cx, cy)
     on a painted pixel of one of the scene's visible cut-outs (people, counters, the 2CV…)? Their <image>s take no
     pointer events, so elementsFromPoint can't see them: this looks at the keyed pixels instead. */
  opaqueAt(svg, cx, cy) {
    for (const im of svg.querySelectorAll('image[data-key]')) {
      if (im.classList.contains('pose') && !im.classList.contains('on')) continue;
      const c = this._alpha[im.dataset.key]; if (!c) continue;
      const m = im.getScreenCTM(); if (!m) continue;
      const p = new DOMPoint(cx, cy).matrixTransform(m.inverse());
      const x = +im.getAttribute('x'), y = +im.getAttribute('y'), w = +im.getAttribute('width'), h = +im.getAttribute('height');
      const u = (p.x - x) / w, v = (p.y - y) / h;
      if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
      const ctx = c._ctx || (c._ctx = c.getContext('2d', { willReadFrequently: true }));
      if (ctx.getImageData(Math.floor(u * c.width), Math.floor(v * c.height), 1, 1).data[3] > 60) return true;
    }
    return false;
  },

  /* Key the green layers of a freshly built scene, then show them. */
  async prepare(svg) {
    const imgs = [...svg.querySelectorAll('image[data-key]')];
    await Promise.all(imgs.map(async im => {
      const path = im.dataset.key;
      if (!this._keyed[path]) {
        this._keyed[path] = (async () => {
          const raw = await loadImage(path);
          const c = keyGreen(raw, null, 4);
          if (GLASS_FILL[path]) fillGlass(c, raw, GLASS_FILL[path]);
          this._alpha[path] = c;   // v1.121: kept so a tap can tell a painted pixel from a keyed-out one (opaqueAt)
          const blob = await new Promise(r => c.toBlob(r, 'image/png'));
          return URL.createObjectURL(blob);
        })();
      }
      try { im.setAttribute('href', await this._keyed[path]); } catch (e) { console.warn(e); }
    }));
  },

  /* Show a pose per layer, e.g. { sj: 'ordering', serveur: 'bow' }. null = the scene's defaults (data-pose on the svg). */
  pose(svg, p) {
    if (!svg) return;
    // v1.126: Cliquot isn't a picture layer: { cliquot: 'stranger' | 'sj' } turns her (cliquot.js); the defaults = back to S & J
    if (typeof Cliquot !== 'undefined') Cliquot.face(svg, (p && p.cliquot) || (p ? null : 'sj'));
    p = p || JSON.parse(svg.dataset.pose || '{"sj":"table","serveur":"tray"}');
    for (const layer of Object.keys(p)) {
      svg.querySelectorAll(`.layer-${layer} .pose`).forEach(im => im.classList.toggle('on', im.dataset.pose === p[layer]));
    }
    // bonus words that belong to one pose (the flutes in a toast…) only answer while it shows
    svg.querySelectorAll('.obj[data-when]').forEach(g => {
      const [layer, want] = g.dataset.when.split(':'), on = svg.querySelector(`.layer-${layer} .pose.on`);
      g.classList.toggle('off', !on || on.dataset.pose !== want);
    });
  },

  terrasse() {
    const ART = LESSON_ART.terrasse, bg = assetUrl('images/' + ART.bg);
    // S & J at their table (1152x864), scaled to the waiter (v1.04: was 0.56), feet on the tiles at y 600,
    // between the church and the waiter. Their content spans x 165-990, feet at y 830 in the picture.
    // v1.05: 20% bigger again (0.41 -> 0.492) and shifted left to x 350 so J's chair clears the waiter
    // v1.06: 7% smaller (0.492 -> 0.4576), kept centred where they were (x 553) with feet on the same line
    const sj = { s: 0.4576 }; sj.x = 553 - (165 + 990) / 2 * sj.s; sj.y = 600 - 830 * sj.s;
    const sjImg = (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${sj.x}" y="${sj.y}" width="${1152 * sj.s}" height="${864 * sj.s}"/>`;
    // shapes over the S & J picture, given in that picture's pixels. Hit shapes are kept a little larger
    // than the things themselves so they are easy to tap on a phone.
    const P = (ix, iy) => [(sj.x + ix * sj.s).toFixed(1), (sj.y + iy * sj.s).toFixed(1)];
    const E = (ix, iy, rx, ry, a = '') => { const [cx, cy] = P(ix, iy); return `<ellipse ${a} cx="${cx}" cy="${cy}" rx="${(rx * sj.s).toFixed(1)}" ry="${(ry * sj.s).toFixed(1)}"/>`; };
    const R = (x0, y0, x1, y1, a = '') => { const [x, y] = P(x0, y0); return `<rect ${a} x="${x}" y="${y}" width="${((x1 - x0) * sj.s).toFixed(1)}" height="${((y1 - y0) * sj.s).toFixed(1)}"/>`; };
    // the waiter (832x1248) on the right. The tray picture faces right, so it is mirrored to face the table
    const wt = { x: 697, y: 126, s: 0.4 }, wb = { x: 696, y: 136, s: 0.4 };
    // the string of bulbs painted in the background (1280x800 -> x0.78125): a soft twinkle over each
    const BULBS = [[30, 207], [95, 212], [165, 208], [232, 195], [293, 175], [353, 148], [422, 165], [484, 184], [553, 196], [625, 203],
      [698, 198], [770, 188], [836, 172], [915, 147], [972, 175], [1037, 193], [1105, 208], [1177, 212], [1244, 207]]
      .map(([x, y]) => [+(x * .78125).toFixed(1), +(y * .78125).toFixed(1)]);
    const bulbs = BULBS.map(([x, y], i) => `<circle class="bulb" cx="${x}" cy="${y}" r="9" fill="url(#t-bulb)" style="animation-delay:${(i % 5) * .4}s"/>`).join('');
    const wire = 'M' + BULBS.map(([x, y]) => `${x} ${y - 6}`).join(' L');
    const hit = 'fill="#000" fill-opacity="0"';

    return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A café terrace among the vines at sunset">
<defs>
  <radialGradient id="t-bulb"><stop offset="0" stop-color="#FFF4C8" stop-opacity=".9"/><stop offset="1" stop-color="#FFD873" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="none"/>
${bulbs}

<g class="layer-sj">
  ${sjImg('sj_table', 'table', true)}${sjImg('sj_ordering', 'ordering')}${sjImg('sj_cheers', 'cheers')}
</g>
<g class="layer-serveur"><g class="waiter">
  <image class="pose on" data-pose="tray" data-key="${ART.w_tray}" x="0" y="0" width="832" height="1248" transform="translate(${wt.x + 832 * wt.s} ${wt.y}) scale(${-wt.s} ${wt.s})"/>
  <image class="pose" data-pose="bow" data-key="${ART.w_bow}" x="${wb.x}" y="${wb.y}" width="${832 * wb.s}" height="${1248 * wb.s}"/>
</g></g>

${extras([
  ['ciel', [['r', 0, 104, 1000, 160]]],
  ['vignes', [['r', 0, 262, 1000, 140]]],
  ['muret', [['r', 0, 400, 1000, 84]]],
  ['maison', [['r', 385, 300, 145, 45]]],
  ['geraniums', [['e', 115, 378, 42, 30], ['e', 345, 378, 26, 32]]],
  ['trench', [['r', 400, 345, 120, 150]]],
  ['robe', [['r', 440, 450, 85, 80]]],
  ['pull', [['r', 585, 325, 120, 120]]],
  ['pantalon', [['r', 570, 440, 135, 110]]],
])}

<g class="obj" data-id="terrasse">
  <ellipse class="hl" cx="170" cy="560" rx="190" ry="70"/><rect x="0" y="484" width="1000" height="141" ${hit}/>
</g>
<g class="obj extra" data-id="store">
  <ellipse class="hl" cx="500" cy="50" rx="560" ry="80"/><rect x="0" y="0" width="1000" height="104" ${hit}/>
</g>
<g class="obj" data-id="guirlande">
  ${BULBS.map(([x, y]) => `<circle class="hl" cx="${x}" cy="${y}" r="20"/>`).join('')}
  <path d="${wire}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="44" stroke-linejoin="round"/>
</g>
<g class="obj" data-id="eglise">
  <ellipse class="hl" cx="334" cy="285" rx="62" ry="66"/><rect x="288" y="220" width="94" height="116" ${hit}/>
</g>
<g class="obj" data-id="soleil">
  <circle class="hl" cx="219" cy="277" r="72"/><circle cx="219" cy="277" r="52" ${hit}/>
</g>
<g class="obj" data-id="lune">
  <circle class="hl" cx="750" cy="205" r="42"/><circle cx="750" cy="205" r="34" ${hit}/>
</g>
<g class="obj" data-id="serveur">
  <ellipse class="hl" cx="868" cy="385" rx="95" ry="230"/><rect x="775" y="160" width="215" height="440" ${hit}/>
</g>
<g class="obj" data-id="chaise">
  ${E(218, 570, 100, 260, 'class="hl"')}${R(150, 340, 275, 815, hit)}
</g>
<g class="obj" data-id="table">
  ${E(580, 440, 215, 75, 'class="hl"')}${E(580, 438, 185, 50, hit)}${R(480, 470, 680, 800, hit)}
</g>
<g class="obj" data-id="bouteille">
  ${E(584, 325, 70, 145, 'class="hl"')}${E(584, 330, 48, 120, hit)}
</g>
<g class="obj" data-id="verre">
  ${E(510, 370, 52, 100, 'class="hl"')}${E(650, 370, 52, 100, 'class="hl"')}
  ${E(512, 370, 34, 88, hit)}${E(648, 370, 34, 88, hit)}
</g>

${extras([
  ['cheveux', [['e', 455, 292, 48, 45]]],
  ['cheveux', [['e', 635, 272, 40, 20]]],
  ['echarpe', [['e', 465, 362, 20, 30]]],
  ['bottines', [['r', 455, 545, 105, 52]]],
  ['lunettes', [['r', 598, 282, 64, 24]]],
  ['montre', [['e', 625, 413, 11, 11]]],
  ['chaussures', [['r', 560, 548, 85, 52]]],
  ['tablier', [['r', 800, 372, 95, 140]]],
  ['serviette', [['r', 783, 330, 42, 75]]],
  ['noeud', [['e', 858, 257, 16, 9]]],
  ['moustache', [['e', 862, 221, 17, 7]]],
  ['chaussures', [['r', 805, 560, 105, 45]]],
  ['plateau', [['e', 943, 249, 46, 11]], 'serveur:tray'],
  ['flutes', [['e', 940, 220, 27, 30]], 'serveur:tray'],
])}
</svg>`;
  },

  /* Lesson 1: a cosy village restaurant at night. The background (1344x756) is 16:9, so it is scaled to the full
     height (x0.82672) and trimmed ~56 px at each side. In the viewBox: the till x 2-125, the wine rack x 230-473
     (y 103-316), the chalkboard x 508-686 (y 160-288), the toilet door x 755-887 (y 165-475, plaque at 817,234),
     the floor from y 475. S & J sit left of centre; the waiter stands close to their table, between the chalkboard
     and the toilet door (v1.08, the user's call), leaving the door's plaque clear. */
  restaurant() {
    const ART = LESSON_ART.restaurant, bg = assetUrl('images/' + ART.bg);
    // S & J (1152x864, the same framing in all four poses: content x 164-986, feet at y 826; the bucket stand in
    // sj_meal reaches y 858). Same size as on the terrace, centred on x 400 (v1.08: was 440, to make room for the
    // waiter), feet at y 605. Their content spans x 137-513.
    const sj = { s: 0.4576 }; sj.x = 400 - (164 + 986) / 2 * sj.s; sj.y = 605 - 826 * sj.s;
    const sjImg = (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${sj.x.toFixed(1)}" y="${sj.y.toFixed(1)}" width="${(1152 * sj.s).toFixed(1)}" height="${(864 * sj.s).toFixed(1)}"/>`;
    const P = (ix, iy) => [(sj.x + ix * sj.s).toFixed(1), (sj.y + iy * sj.s).toFixed(1)];
    const E = (ix, iy, rx, ry, a = '') => { const [cx, cy] = P(ix, iy); return `<ellipse ${a} cx="${cx}" cy="${cy}" rx="${(rx * sj.s).toFixed(1)}" ry="${(ry * sj.s).toFixed(1)}"/>`; };
    const R = (x0, y0, x1, y1, a = '') => { const [x, y] = P(x0, y0); return `<rect ${a} x="${x}" y="${y}" width="${((x1 - x0) * sj.s).toFixed(1)}" height="${((y1 - y0) * sj.s).toFixed(1)}"/>`; };
    // the waiter (832x1248, feet at y 1186, content right edge ~640): all three poses already face left, so none is
    // mirrored. Same size as on the terrace, feet on the same line as S & J. v1.08: his right edge at x 790 (was the
    // frame's edge), so he stands by the table, over the chalkboard's right end, and the door from x 790 stays clear.
    const w = { s: 0.4 }; w.x = 790 - 640 * w.s; w.y = 605 - 1186 * w.s;
    const wImg = (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${w.x}" y="${w.y.toFixed(1)}" width="${832 * w.s}" height="${1248 * w.s}"/>`;
    // a soft flicker over the two pendant lamps and the candle (the candle sits on the table in every pose)
    const [cx, cy] = P(563, 432);
    const glows = [[149, 157, 26], [645, 122, 26], [+cx, +cy, 10]]
      .map(([x, y, r], i) => `<circle class="bulb" cx="${x}" cy="${y}" r="${r}" fill="url(#r-lamp)" style="animation-delay:${i * .7}s"/>`).join('');
    const hit = 'fill="#000" fill-opacity="0"';

    // default pose: the meal (the bucket, the bowls, the candle and the carafe all show) with the waiter at rest
    return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A cosy village restaurant at night" data-pose='{"sj":"meal","serveur":"bow"}'>
<defs>
  <radialGradient id="r-lamp"><stop offset="0" stop-color="#FFF4C8" stop-opacity=".8"/><stop offset="1" stop-color="#FFD873" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="xMidYMid slice"/>

<g class="layer-sj">
  ${sjImg('sj_menus', 'menus')}${sjImg('sj_asking', 'asking')}${sjImg('sj_meal', 'meal', true)}${sjImg('sj_bill', 'bill')}
</g>
<g class="layer-serveur"><g class="waiter">
  ${wImg('w_bow', 'bow', true)}${wImg('w_rose', 'rose')}${wImg('w_machine', 'machine')}
</g></g>
${glows}

${extras([
  ['plafond', [['r', 0, 0, 1000, 82]]],
  ['poutres', [['p', 'M0 0 L40 0 L165 58 L165 80 L140 80 L0 25 Z'], ['p', 'M170 0 L215 0 L285 58 L285 80 L250 80 L170 22 Z'],
    ['p', 'M325 0 L365 0 L400 58 L400 80 L350 80 Z'], ['p', 'M480 0 L520 0 L520 80 L485 80 Z'], ['p', 'M640 0 L680 0 L635 80 L600 80 L600 58 Z'],
    ['p', 'M760 0 L800 0 L760 80 L715 80 L715 58 Z'], ['p', 'M890 0 L935 0 L880 80 L830 80 L830 58 Z'], ['p', 'M975 0 L1000 0 L1000 40 L975 80 L940 80 L940 58 Z']]],
  ['mur', [['r', 0, 82, 1000, 390]]],
  ['sol', [['r', 0, 472, 1000, 153]]],
  ['comptoir', [['p', 'M0 325 L225 325 L225 345 L210 600 L0 625 Z']]],
  ['etagere', [['r', 105, 246, 105, 34]]],
  ['lampe', [['e', 149, 150, 36, 26], ['r', 143, 20, 12, 105]]],
  ['lampe', [['e', 645, 113, 36, 26], ['r', 639, 20, 12, 72]]],
  ['porteverres', [['r', 0, 40, 100, 58]]],
  ['verres', [['r', 0, 95, 88, 72]]],
  ['trench', [['r', 250, 345, 65, 150]]],
  ['robe', [['r', 285, 470, 90, 75]]],
  ['pull', [['r', 450, 335, 115, 105]]],
  ['pantalon', [['r', 425, 470, 130, 90]]],
])}

<g class="obj" data-id="serveur">
  <ellipse class="hl" cx="702" cy="380" rx="90" ry="235"/><rect x="615" y="150" width="175" height="455" ${hit}/>
</g>
<g class="obj" data-id="porte">
  <ellipse class="hl" cx="840" cy="300" rx="62" ry="155"/><rect x="792" y="165" width="95" height="310" ${hit}/>
</g>
<g class="obj" data-id="caisse">
  <ellipse class="hl" cx="64" cy="285" rx="80" ry="72"/><rect x="0" y="212" width="135" height="140" ${hit}/>
</g>
<g class="obj" data-id="casier">
  <ellipse class="hl" cx="352" cy="205" rx="140" ry="118"/><rect x="230" y="103" width="243" height="150" ${hit}/>
</g>
<g class="obj" data-id="ardoise">
  <ellipse class="hl" cx="565" cy="215" rx="70" ry="65"/><rect x="508" y="160" width="110" height="80" ${hit}/>
</g>
<g class="obj" data-id="chaise">
  ${E(228, 600, 90, 220, 'class="hl"')}${R(165, 340, 290, 800, hit)}
</g>
<g class="obj" data-id="table">
  ${E(577, 500, 280, 80, 'class="hl"')}${R(318, 455, 835, 570, hit)}${R(360, 570, 800, 820, hit)}
</g>
<g class="obj" data-id="seau">
  ${E(705, 630, 85, 230, 'class="hl"')}${R(645, 420, 765, 860, hit)}
</g>
<g class="obj" data-id="plat">
  ${E(460, 425, 85, 45, 'class="hl"')}${E(702, 425, 80, 45, 'class="hl"')}
  ${E(460, 425, 75, 36, hit)}${E(702, 425, 70, 36, hit)}
</g>
<g class="obj" data-id="carafe">
  ${E(592, 395, 42, 75, 'class="hl"')}${E(592, 395, 30, 62, hit)}
</g>
<g class="obj" data-id="bougie">
  ${E(563, 438, 38, 40, 'class="hl"')}${E(563, 438, 26, 30, hit)}
</g>

${extras([
  ['plaque', [['e', 817, 234, 22, 11]]],
  ['cheveux', [['e', 300, 312, 42, 52]]],
  ['cheveux', [['e', 505, 278, 30, 14]]],
  ['echarpe', [['e', 310, 355, 20, 28]]],
  ['sac', [['r', 224, 440, 46, 52]]],
  ['bottines', [['r', 315, 535, 95, 65]]],
  ['lunettes', [['r', 474, 295, 46, 20]]],
  ['montre', [['e', 511, 435, 10, 10]]],
  ['chaussures', [['r', 410, 555, 80, 45]]],
  ['cuillere', [['e', 330, 439, 22, 7]]],
  ['verres', [['e', 368, 437, 10, 13], ['e', 423, 433, 10, 12]]],
  ['flutes', [['e', 385, 365, 15, 35], ['e', 415, 365, 15, 35]], 'sj:meal'],
  ['bouteille', [['e', 467, 440, 13, 25]], 'sj:meal'],
  ['tablier', [['r', 668, 380, 100, 140]]],
  ['noeud', [['e', 675, 258, 15, 8]]],
  ['moustache', [['e', 655, 241, 15, 6]]],
  ['plateau', [['e', 752, 355, 38, 50]], 'serveur:bow'],
  ['serviette', [['r', 626, 322, 34, 72]], 'serveur:bow'],
  ['chaussures', [['r', 650, 560, 90, 45]]],
])}
</svg>`;
  },

  /* Lesson 2: a Saturday-morning market on a village square. The background (1280x800) is exactly 16:10, so it maps
     onto the viewBox at x0.78125. In the viewBox: the notice board x 43-215 (its blank paper x 92-180, y 307-437,
     written on here), the town hall x 465-809 with its clock at (615.6, 114.8), the stall x 570-957 under its parasol
     (y 199-301). S & J stand left of centre; the stallholder stands in front of the left end of her stall, facing them. */
  marche(opts = {}) {
    const ART = LESSON_ART.marche, bg = assetUrl('images/' + ART.bg);
    // S & J standing (864x1152, the same framing in all four poses: content x 64-742 (to 828 when J holds out the
    // coins), feet at y 1078). Centred on x 285, feet at y 610.
    const sj = { s: 0.4 }; sj.x = 285 - (64 + 742) / 2 * sj.s; sj.y = 610 - 1078 * sj.s;
    const sjImg = (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${sj.x.toFixed(1)}" y="${sj.y.toFixed(1)}" width="${(864 * sj.s).toFixed(1)}" height="${(1152 * sj.s).toFixed(1)}"/>`;
    const P = (ix, iy) => [(sj.x + ix * sj.s).toFixed(1), (sj.y + iy * sj.s).toFixed(1)];
    const E = (ix, iy, rx, ry, a = '') => { const [cx, cy] = P(ix, iy); return `<ellipse ${a} cx="${cx}" cy="${cy}" rx="${(rx * sj.s).toFixed(1)}" ry="${(ry * sj.s).toFixed(1)}"/>`; };
    // the stallholder (832x1248, feet at y 1186, body centred on x ~445; all four poses face left, none mirrored),
    // a little smaller than J, feet on the same line, centred on x 540: her body spans x ~475-605
    const m = { s: 0.35 }; m.x = 540 - 445 * m.s; m.y = 610 - 1186 * m.s;
    const mImg = (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${m.x.toFixed(1)}" y="${m.y.toFixed(1)}" width="${(832 * m.s).toFixed(1)}" height="${(1248 * m.s).toFixed(1)}"/>`;
    // the clock: the painted hands (at one o'clock) are covered with a fresh face and new hands drawn at ten o'clock,
    // to match « Il est dix heures » in the dialogue
    const ck = { x: 615.6, y: 114.8 };
    const hand = (deg, len, w) => { const a = (deg - 90) * Math.PI / 180; return `<line x1="${ck.x}" y1="${ck.y}" x2="${(ck.x + len * Math.cos(a)).toFixed(2)}" y2="${(ck.y + len * Math.sin(a)).toFixed(2)}" stroke="#2B2520" stroke-width="${w}" stroke-linecap="round"/>`; };
    const clock = `<circle cx="${ck.x}" cy="${ck.y}" r="9.6" fill="#F1EADB"/>${hand(300, 6, 1.5)}${hand(0, 8.8, 1)}<circle cx="${ck.x}" cy="${ck.y}" r="1.1" fill="#2B2520"/>`;
    // the notice on the board, written here so Gemini never has to (no capitals on days in French)
    const T = (y, size, txt, extra = '') => `<text x="136" y="${y}" font-size="${size}" text-anchor="middle" ${extra}>${txt}</text>`;
    const notice = `<g font-family="'Playfair Display', Georgia, serif" fill="#4A2E1C">
      ${T(330, 14, 'MARCHÉ', 'font-weight="800" letter-spacing="1.5"')}
      <line x1="104" y1="338" x2="168" y2="338" stroke="#C0563F" stroke-width="1.2"/>
      ${T(357, 10.5, 'tous les', 'font-style="italic"')}
      ${T(372, 12.5, 'samedis', 'font-weight="700"')}
      ${T(392, 12, '8h – 13h', 'font-weight="700" fill="#C0563F"')}
      ${T(411, 8.5, 'et le mercredi', 'font-style="italic"')}
      ${T(423, 8.5, 'matin', 'font-style="italic"')}
    </g>`;
    // v1.23, Lesson 11 (opts.board = 'plan'): a little village map on the same paper instead, matching the
    // directions in the dialogue: you are here (the square, bottom) → straight on up the main street → the church at
    // the end; the town hall on the right with the bakery opposite; the pharmacy at the end of the SECOND street on
    // the left; the station off to the right, far away
    const road = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#B9A584" stroke-width="5.5" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#F4ECDC" stroke-width="3.6" stroke-linecap="round"/>`;
    const L = (x, y, txt, size = 5.2, anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" ${extra}>${txt}</text>`;
    const plan = `<g font-family="Lato, system-ui, sans-serif" fill="#4A2E1C">
      ${L(136, 317, 'Plan du village', 7, 'middle', `font-family="'Playfair Display', Georgia, serif" font-weight="700"`)}
      ${road(136, 427, 136, 337)}${road(136, 398, 98, 398)}${road(136, 368, 98, 368)}${road(136, 352, 177, 352)}
      <g stroke="#4A2E1C" stroke-width=".7" fill="#E8D9BC"><rect x="131" y="327" width="10" height="7"/><path d="M130 327 L136 322.5 L142 327 Z"/></g>
      <line x1="136" y1="319.5" x2="136" y2="322.5" stroke="#4A2E1C" stroke-width=".6"/><line x1="134.6" y1="320.6" x2="137.4" y2="320.6" stroke="#4A2E1C" stroke-width=".6"/>
      ${L(145, 332, 'Église', 5.2, 'start')}
      <rect x="140.5" y="404" width="28" height="11" rx="1" fill="#E3D3EE" stroke="#4A2E1C" stroke-width=".6"/>${L(154.5, 411.5, 'Mairie', 5)}
      <rect x="101" y="404" width="31" height="11" rx="1" fill="#F6D9A8" stroke="#4A2E1C" stroke-width=".6"/>${L(116.5, 411.3, 'Boulangerie', 4.5)}
      <g fill="#2E9B57"><rect x="100" y="364.3" width="7.4" height="2.4"/><rect x="102.5" y="361.8" width="2.4" height="7.4"/></g>
      ${L(100, 360, 'Pharmacie', 5, 'start')}
      ${L(176, 348, 'Gare →', 5.2, 'end')}${L(176, 360, '20 min', 4.4, 'end', 'font-style="italic"')}
      ${L(123, 395, '1<tspan font-size="3.4" dy="-1.6">re</tspan>', 4.2, 'middle', 'fill="#8C6E4E"')}
      ${L(123, 365, '2<tspan font-size="3.4" dy="-1.6">e</tspan>', 4.2, 'middle', 'fill="#8C6E4E"')}
      <circle cx="136" cy="424" r="2.8" fill="#D93B2B" stroke="#fff" stroke-width=".7"/>${L(141, 427, 'Vous êtes ici', 4.6, 'start', 'fill="#D93B2B" font-weight="700"')}
    </g>`;
    const hit = 'fill="#000" fill-opacity="0"';

    return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A Saturday-morning market on a village square" data-pose='{"sj":"browsing","marchande":"rest"}'>
<defs>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="none"/>
${clock}
${opts.board === 'plan' ? plan : notice}

<g class="layer-marchande"><g class="waiter">
  ${mImg('m_rest', 'rest', true)}${mImg('m_hello', 'hello')}${mImg('m_bag', 'bag')}${mImg('m_clock', 'clock')}
</g></g>
<g class="layer-sj">
  ${sjImg('sj_browsing', 'browsing', true)}${sjImg('sj_asking', 'asking')}${sjImg('sj_paying', 'paying')}${sjImg('sj_tasting', 'tasting')}
</g>

${extras([
  ['ciel', [['r', 0, 0, 1000, 150]]],
  ['maison', [['p', 'M0 50 L240 85 L310 185 L470 200 L470 400 L0 400 Z']]],
  ['maison', [['r', 855, 0, 145, 520]]],
  ['vignes', [['r', 270, 118, 200, 82]]],
  ['toit', [['p', 'M0 52 L245 88 L312 192 L0 168 Z']]],
  ['cheminee', [['r', 80, 42, 45, 58], ['r', 230, 88, 32, 45], ['r', 502, 102, 28, 40], ['r', 755, 77, 26, 68]]],
  ['fenetre', [['r', 5, 170, 45, 68], ['r', 95, 185, 32, 60], ['r', 190, 200, 38, 45], ['r', 52, 105, 35, 45], ['r', 222, 125, 25, 35], ['r', 950, 45, 50, 120], ['r', 950, 250, 50, 150]]],
  ['volets', [['r', 40, 175, 18, 62], ['r', 78, 185, 16, 62], ['r', 128, 188, 14, 58], ['r', 180, 200, 12, 48], ['r', 230, 203, 12, 46], ['r', 910, 50, 32, 122]]],
  ['porte', [['r', 0, 295, 35, 105]]],
  ['arbre', [['r', 790, 120, 70, 190]]],
  ['paves', [['r', 0, 400, 1000, 225]]],
  ['rue', [['p', 'M405 382 L470 372 L600 380 L600 405 L405 412 Z']]],   // v1.23: the street running back past the town hall
  ['etal', [['p', 'M590 432 L960 432 L960 600 L590 600 Z']]],
  ['cagette', [['r', 900, 515, 100, 85]]],
  ['trench', [['r', 185, 320, 120, 165]]],
  ['robe', [['r', 205, 430, 95, 115]]],
  ['pull', [['r', 290, 295, 125, 140]]],
  ['pantalon', [['r', 315, 435, 85, 135]]],
])}

<g class="obj" data-id="mairie">
  <ellipse class="hl" cx="637" cy="250" rx="185" ry="140"/><rect x="465" y="130" width="344" height="95" ${hit}/><rect x="610" y="225" width="199" height="80" ${hit}/>
</g>
<g class="obj" data-id="parasol">
  <ellipse class="hl" cx="780" cy="250" rx="195" ry="60"/><path d="M600 300 L700 215 L780 200 L880 215 L965 290 L965 305 L600 305 Z" ${hit}/>
</g>
<g class="obj" data-id="horloge">
  <circle class="hl" cx="${ck.x}" cy="${ck.y}" r="34"/><circle cx="${ck.x}" cy="${ck.y}" r="24" ${hit}/>
</g>
<g class="obj" data-id="affiche">
  <ellipse class="hl" cx="136" cy="372" rx="70" ry="88"/><rect x="86" y="298" width="100" height="146" ${hit}/>
</g>
<g class="obj" data-id="marchande">
  <ellipse class="hl" cx="540" cy="400" rx="80" ry="220"/><rect x="478" y="196" width="128" height="414" ${hit}/>
</g>
<g class="obj" data-id="fraises">
  <ellipse class="hl" cx="633" cy="408" rx="40" ry="38"/><rect x="606" y="378" width="56" height="58" ${hit}/>
</g>
<g class="obj" data-id="cerises">
  <ellipse class="hl" cx="702" cy="405" rx="50" ry="45"/><rect x="662" y="365" width="80" height="78" ${hit}/>
</g>
<g class="obj" data-id="fromage">
  <ellipse class="hl" cx="788" cy="440" rx="58" ry="32"/><rect x="744" y="420" width="96" height="44" ${hit}/>
</g>
<g class="obj" data-id="fleurs">
  <ellipse class="hl" cx="744" cy="380" rx="40" ry="48"/><ellipse class="hl" cx="834" cy="390" rx="42" ry="52"/>
  <rect x="716" y="340" width="57" height="78" ${hit}/><rect x="798" y="345" width="72" height="72" ${hit}/>
</g>
<g class="obj" data-id="balance">
  <ellipse class="hl" cx="891" cy="400" rx="55" ry="68"/><rect x="852" y="342" width="80" height="112" ${hit}/>
</g>
<g class="obj" data-id="panier">
  ${E(148, 760, 120, 110, 'class="hl"')}${E(148, 765, 95, 95, hit)}
</g>

${extras([
  ['drapeau', [['e', 585, 242, 15, 26]]],
  ['lanterne', [['e', 407, 270, 10, 14], ['e', 632, 312, 8, 12]]],
  ['seauzinc', [['e', 752, 410, 12, 12], ['e', 832, 414, 18, 15]]],
  ['cheveux', [['e', 245, 280, 45, 48]]],
  ['cheveux', [['e', 352, 230, 36, 18]]],
  ['cheveux', [['e', 537, 250, 36, 24]]],
  ['echarpe', [['e', 255, 345, 20, 35]]],
  ['sac', [['r', 195, 385, 42, 70]]],
  ['bottines', [['r', 220, 550, 60, 60]]],
  ['lunettes', [['r', 323, 250, 62, 20]]],
  ['montre', [['e', 398, 426, 10, 10]]],
  ['chaussures', [['r', 310, 570, 90, 45]]],
  ['tablier', [['r', 487, 315, 98, 185]]],
  ['chaussures', [['r', 490, 570, 90, 42]]],
])}
</svg>`;
  },

  /* Lesson 4: the arrivals hall, one room seen from the luggage carousel towards passport control (the user's merged
     background, 28 Nov, belts redrawn so the queue zig-zags properly). 1280x800, exactly 16:10 (x0.78125). In the
     viewBox: the windows and the plane x 0-330, the carousel bottom left (to x 330, y 395-555) with the two suitcases,
     the trolleys x 268-390 (y 350-428), the olive tree x 370-457, the painting x 463-559 (y 258-338), the arrivals board
     x 466-797 (y 60-195, written on here), the queue posts x 441-813 (y 355-488), the three booths x 584-955.
     S & J stand right of centre facing the officer, who stands behind her desk on the right: the luggage side of the
     room (carousel, suitcases, trolleys, plane) stays clear on the left. */
  aeroport() {
    const ART = LESSON_ART.aeroport, bg = assetUrl('images/' + ART.bg);
    // S & J (864x1152, the same framing in all four poses: content x 143-790 (89-823 with the trolley), feet at y 1087).
    // Their right edge (J's suitcase) at x 780, feet at y 615.
    const sj = { s: 0.4 }; sj.x = 780 - 790 * sj.s; sj.y = 615 - 1087 * sj.s;
    const sjImg = (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${sj.x.toFixed(1)}" y="${sj.y.toFixed(1)}" width="${(864 * sj.s).toFixed(1)}" height="${(1152 * sj.s).toFixed(1)}"/>`;
    // the officer and her desk in one cut-out (832x1248: content x 115-635, feet at y 1191; all three poses face left,
    // none mirrored). A little further back than S & J, so a touch smaller; her right edge at x 985, feet at y 592.
    const a = { s: 0.37 }; a.x = 985 - 635 * a.s; a.y = 592 - 1191 * a.s;
    const aImg = (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${a.x.toFixed(1)}" y="${a.y.toFixed(1)}" width="${(832 * a.s).toFixed(1)}" height="${(1248 * a.s).toFixed(1)}"/>`;
    // tap shapes given in a picture's own pixels (S & J's or the officer's), for extras([...])
    const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
    const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
    const rS = rIn(sj), eS = eIn(sj), rA = rIn(a), eA = eIn(a);
    // the arrivals board: two blank screens seen slightly from below and to the left, so their tops slope up to the
    // right. Each is written on in its own flat frame, sheared to follow the screen.
    const ROWS = [['07:40', '1182', 'Atterri', '#8BE28B'], ['07:55', '214', 'Atterri', '#8BE28B'], ['08:10', '637', "À l'heure", '#F5F0E0'],
      ['08:25', '905', "À l'heure", '#F5F0E0'], ['08:40', '318', "À l'heure", '#F5F0E0'], ['08:55', '772', 'Retardé', '#FF8A7A'],
      ['09:10', '1046', 'Prévu', '#FFC94A'], ['09:30', '459', 'Prévu', '#FFC94A'], ['09:45', '286', 'Prévu', '#FFC94A'], ['10:05', '811', 'Prévu', '#FFC94A']];
    const row = ([t, v, st, c], y) => `<text y="${y}" font-size="8.5"><tspan x="8">${t}</tspan><tspan x="50">${v}</tspan><tspan x="84" fill="${c}">${st}</tspan></text>`;
    const head = y => `<text y="${y}" font-size="6" fill="#B89A5A" letter-spacing=".6"><tspan x="8">HEURE</tspan><tspan x="50">VOL</tspan><tspan x="84">STATUT</tspan></text>`;
    const board = `<g font-family="'Courier New', monospace" font-weight="700" fill="#FFC94A">
      <g transform="matrix(1 -0.085 0 1 471 100)">
        <text x="70" y="17" font-size="12.5" text-anchor="middle" fill="#FFE08A" letter-spacing="2">ARRIVÉES</text>
        <line x1="8" y1="23" x2="132" y2="23" stroke="#FFC94A" stroke-opacity=".5" stroke-width=".8"/>
        ${head(33)}${ROWS.slice(0, 4).map((r, i) => row(r, 46 + i * 13)).join('')}
      </g>
      <g transform="matrix(1 -0.1 0 1 621 84)">
        ${head(15)}${ROWS.slice(4).map((r, i) => row(r, 28 + i * 13)).join('')}
      </g>
    </g>`;
    const hit = 'fill="#000" fill-opacity="0"';

    return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="An airport arrivals hall: the luggage carousel and passport control" data-pose='{"sj":"arriving","agente":"hello"}'>
<defs>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="none"/>
${board}

<g class="layer-agente"><g class="waiter">
  ${aImg('a_hello', 'hello', true)}${aImg('a_stamp', 'stamp')}${aImg('a_point', 'point')}
</g></g>
<g class="layer-sj">
  ${sjImg('sj_arriving', 'arriving', true)}${sjImg('sj_passports', 'passports')}${sjImg('sj_trolley', 'trolley')}${sjImg('sj_arrived', 'arrived')}
</g>

${extras([
  ['fenetre', [['r', 0, 0, 335, 400]]],
  ['ciel', [['r', 0, 20, 330, 205]]],
  ['passerelle', [['r', 225, 282, 88, 80]]],
  ['plafond', [['r', 330, 0, 670, 100]]],
  ['poutres', [['r', 350, 22, 650, 62]]],
  ['mur', [['r', 330, 100, 670, 330]]],
  ['sol', [['r', 0, 430, 1000, 195]]],
  ['guichet', [['r', 584, 248, 372, 178]]],
  ['tableau', [['r', 463, 258, 97, 80]]],
  ['olivier', [['r', 370, 262, 88, 145]]],
])}

<g class="obj" data-id="avion">
  <ellipse class="hl" cx="130" cy="300" rx="140" ry="75"/><rect x="0" y="232" width="262" height="136" ${hit}/>
</g>
<g class="obj" data-id="tapis">
  <ellipse class="hl" cx="150" cy="470" rx="190" ry="90"/><rect x="0" y="330" width="68" height="100" ${hit}/>
  <path d="M0 400 L230 398 L300 410 L330 440 L330 500 L300 530 L200 548 L0 556 Z" ${hit}/>
</g>
<g class="obj" data-id="valise">
  <ellipse class="hl" cx="220" cy="400" rx="70" ry="55"/><rect x="164" y="383" width="66" height="44" ${hit}/><rect x="228" y="354" width="48" height="88" ${hit}/>
</g>
<g class="obj" data-id="chariot">
  <ellipse class="hl" cx="329" cy="390" rx="75" ry="50"/><rect x="268" y="350" width="122" height="78" ${hit}/>
</g>
<g class="obj" data-id="panneau">
  <ellipse class="hl" cx="106" cy="131" rx="65" ry="42"/><ellipse class="hl" cx="412" cy="179" rx="55" ry="32"/>
  <rect x="55" y="100" width="102" height="62" ${hit}/><rect x="370" y="158" width="84" height="43" ${hit}/>
</g>
<g class="obj" data-id="arrivees">
  <ellipse class="hl" cx="632" cy="128" rx="190" ry="85"/><path d="M466 100 L797 60 L797 168 L466 198 Z" ${hit}/>
</g>
<g class="obj" data-id="file">
  <ellipse class="hl" cx="480" cy="415" rx="55" ry="70"/><rect x="438" y="352" width="85" height="125" ${hit}/>
</g>
<g class="obj" data-id="agente">
  <ellipse class="hl" cx="890" cy="395" rx="105" ry="210"/><rect x="790" y="185" width="197" height="408" ${hit}/>
</g>
<g class="obj" data-id="tampon">
  ${(([, cx, cy]) => `<circle class="hl" cx="${cx}" cy="${cy}" r="30"/><circle cx="${cx}" cy="${cy}" r="16" ${hit}/>`)(eA(242, 579, 0, 0))}
</g>
<g class="obj" data-id="passeport">
  ${(([, cx, cy]) => `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="55" ry="40"/><ellipse cx="${cx}" cy="${cy}" rx="42" ry="26" ${hit}/>`)(eS(397, 485, 0, 0))}
</g>

${extras([
  ['cheveux', [eS(300, 253, 138, 200)]],
  ['cheveux', [eS(502, 138, 69, 35)]],
  ['lunettes', [rS(415, 203, 530, 235)]],
  ['trench', [rS(161, 346, 415, 760)]],
  ['robe', [rS(173, 668, 415, 910)]],
  ['echarpe', [eS(300, 403, 46, 69)]],
  ['sac', [rS(150, 588, 253, 703)]],
  ['bottines', [rS(196, 956, 380, 1060)]],
  ['pull', [rS(415, 323, 691, 634)]],
  ['pantalon', [rS(438, 634, 611, 979)]],
  ['chaussures', [rS(403, 979, 611, 1065)]],
  ['montre', [eS(668, 611, 23, 23)]],
  ['roulettes', [rS(611, 657, 795, 1083)], 'sj:arriving'],
  ['cheveux', [eA(449, 175, 87, 75)]],
  ['uniforme', [rA(300, 275, 637, 587)]],
  ['bureau', [rA(112, 587, 537, 1186)]],
])}
</svg>`;
  },

  /* Lesson 4: the ticket hall of a small country station on a June morning. The background (1344x756) is 16:9, so it
     is scaled to the full height (x0.82672) and trimmed ~56 px each side, as in the restaurant. In the viewBox: the
     doorway to the platform x 130-259 (y 116-488) with the train (x 140-240, y 310-395) and the blank platform sign
     (x 151-231, y 213-253, written on here: « Voie 2 »), the yellow validator x 292-326 (y 358-405, its post to 478),
     the departures board as two screens x 463-794 (y 64-186, written on here), the clock at (700.3, 232.9) (hands
     drawn here), the bench x 546-742 (y 376-460), the ticket window x 792-932 (y 211-409), the floor from y 446.
     S & J stand left of centre; the clerk stands behind his counter in front of the ticket window. */
  gare() {
    const ART = LESSON_ART.gare, bg = assetUrl('images/' + ART.bg);
    // S & J (864x1152; luggage, asking and tickets share one framing: content x 40-821, suitcase wheels at y 1092).
    // Centred on x 480, wheels at y 612. The hurry picture is drawn smaller by Gemini (content x 25-842, y 218-988),
    // so it is scaled up to the same body height (J head to shoes: 938 px vs 743) and set a little nearer the doorway.
    const sj = { s: 0.4 }; sj.x = 480 - (40 + 821) / 2 * sj.s; sj.y = 612 - 1092 * sj.s;
    const sh = { s: 0.505 }; sh.x = 430 - (25 + 842) / 2 * sh.s; sh.y = 612 - 988 * sh.s;
    const img = (o, w, h) => (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${(w * o.s).toFixed(1)}" height="${(h * o.s).toFixed(1)}"/>`;
    const sjImg = img(sj, 864, 1152), shImg = img(sh, 864, 1152);
    // the clerk and his counter in one cut-out (832x1248: content x 115-635, feet at y 1193; all three poses face
    // left, none mirrored). The airport officer's size, centred on the ticket window (x 862), feet at y 597: his
    // counter top then lines up with the window's ledge.
    const g = { s: 0.37 }; g.x = 862 - 375 * g.s; g.y = 597 - 1193 * g.s;
    const gImg = img(g, 832, 1248);
    // tap shapes given in a picture's own pixels (S & J's or the clerk's), for extras([...]) and the objects
    const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
    const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
    const rS = rIn(sj), eS = eIn(sj), rG = rIn(g), eG = eIn(g);
    // the clock, painted with no hands: five past nine (« il est déjà neuf heures cinq »)
    const ck = { x: 700.3, y: 232.9 };
    const hand = (deg, len, w) => { const a = (deg - 90) * Math.PI / 180; return `<line x1="${ck.x}" y1="${ck.y}" x2="${(ck.x + len * Math.cos(a)).toFixed(2)}" y2="${(ck.y + len * Math.sin(a)).toFixed(2)}" stroke="#2B2520" stroke-width="${w}" stroke-linecap="round"/>`; };
    const clock = `${hand(272.5, 11, 2.4)}${hand(30, 17, 1.5)}<line x1="${ck.x}" y1="${ck.y}" x2="${ck.x}" y2="${ck.y - 18}" stroke="#C0392B" stroke-width=".7" transform="rotate(150 ${ck.x} ${ck.y})"/><circle cx="${ck.x}" cy="${ck.y}" r="1.6" fill="#2B2520"/>`;
    // the platform sign over the doorway, seen at an angle (its edges slope down to the right)
    const sign = `<g transform="matrix(1 0.155 0 1 151.1 213.6)" font-family="'Helvetica Neue', Arial, sans-serif" font-weight="700" fill="#F5F0E0" text-anchor="middle">
      <text x="40" y="18.5" font-size="14" letter-spacing=".5">Voie 2</text>
    </g>`;
    // the departures board: two blank screens seen slightly from below, their tops sloping up to the right. Each is
    // written on in its own flat frame, sheared to follow the screen. Their own train says « Surprise ! » so no city
    // of the trip is given away; the others are real towns elsewhere in France.
    const ROWS = [['08:52', 'Lyon', '1', 'Retardé', '#FF8A7A'], ['09:10', 'Surprise !', '2', "À l'heure", '#8BE28B', true], ['09:25', 'Strasbourg', '1', "À l'heure", '#F5F0E0'],
      ['09:40', 'Dijon', '3', 'Prévu', '#FFC94A'], ['09:55', 'Lille', '1', 'Prévu', '#FFC94A'], ['10:20', 'Nancy', '3', 'Prévu', '#FFC94A'], ['10:45', 'Metz', '2', 'Prévu', '#FFC94A']];
    const row = ([t, d, v, st, c, ours], y) => `<text y="${y}" font-size="8"${ours ? ' fill="#FFE08A"' : ''}><tspan x="5">${t}</tspan><tspan x="34">${d}</tspan><tspan x="88">${v}</tspan><tspan x="101" fill="${c}">${st}</tspan></text>`;
    const head = y => `<text y="${y}" font-size="5.5" fill="#B89A5A" letter-spacing=".3"><tspan x="5">HEURE</tspan><tspan x="34">DESTINATION</tspan><tspan x="83.5">VOIE</tspan><tspan x="101">ÉTAT</tspan></text>`;
    const board = `<g font-family="'Courier New', monospace" font-weight="700" fill="#FFC94A">
      <g transform="matrix(1 -0.127 0 1 465 106)">
        <text x="72" y="17" font-size="12.5" text-anchor="middle" fill="#FFE08A" letter-spacing="2">DÉPARTS</text>
        <line x1="5" y1="23" x2="140" y2="23" stroke="#FFC94A" stroke-opacity=".5" stroke-width=".8"/>
        ${head(33)}${ROWS.slice(0, 3).map((r, i) => row(r, 46 + i * 13)).join('')}
      </g>
      <g transform="matrix(1 -0.136 0 1 630 89)">
        ${head(16)}${ROWS.slice(3).map((r, i) => row(r, 31 + i * 15)).join('')}
      </g>
    </g>`;
    const hit = 'fill="#000" fill-opacity="0"';
    const obj = (id, [k, ...a], extra = '') => {
      if (k === 'e') { const [cx, cy, rx, ry] = a; return `<g class="obj" data-id="${id}"><ellipse class="hl" cx="${cx}" cy="${cy}" rx="${Math.max(16, rx * 1.3)}" ry="${Math.max(16, ry * 1.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(12, rx)}" ry="${Math.max(12, ry)}" ${hit}/>${extra}</g>`; }
      const [x, y, w, h] = a; return `<g class="obj" data-id="${id}"><ellipse class="hl" cx="${x + w / 2}" cy="${y + h / 2}" rx="${w * .62}" ry="${h * .62}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" ${hit}/>${extra}</g>`;
    };

    return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The ticket hall of a small country railway station" data-pose='{"sj":"luggage","guichetier":"hello"}'>
<defs>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="xMidYMid slice"/>
${board}
${clock}
${sign}

<g class="layer-guichetier"><g class="waiter">
  ${gImg('g_hello', 'hello', true)}${gImg('g_tickets', 'tickets')}${gImg('g_point', 'point')}
</g></g>
<g class="layer-sj">
  ${sjImg('sj_luggage', 'luggage', true)}${sjImg('sj_asking', 'asking')}${sjImg('sj_tickets', 'tickets')}${shImg('sj_hurry', 'hurry')}
</g>

${extras([
  ['mur', [['r', 0, 0, 1000, 446]]],
  ['sol', [['r', 0, 446, 1000, 179]]],
  ['plafond', [['p', 'M316 0 L978 0 L978 116 L700 60 L470 100 L316 116 Z']]],
  ['charpente', [['r', 330, 0, 640, 60], ['p', 'M64 0 L135 0 L135 91 L64 91 Z'], ['p', 'M370 70 L430 50 L430 120 L380 170 L370 170 Z']]],
  ['porte', [['r', 130, 116, 129, 372]]],
  ['ciel', [['r', 135, 132, 107, 78]]],
  ['vignes', [['r', 135, 262, 107, 46]]],
])}

${obj('quai', ['r', 132, 397, 106, 88])}
${obj('train', ['r', 140, 310, 100, 86])}
${obj('voie', ['r', 148, 208, 88, 50])}
${obj('composteur', ['r', 284, 352, 50, 128])}
<g class="obj" data-id="departs">
  <ellipse class="hl" cx="628" cy="125" rx="190" ry="80"/><path d="M460 102 L797 60 L797 164 L460 190 Z" ${hit}/>
</g>
${obj('horloge', ['e', ck.x, ck.y, 30, 30])}
${obj('banc', ['r', 640, 376, 105, 84])}
${obj('guichet', ['r', 840, 211, 95, 170])}
${obj('guichetier', rG(170, 85, 640, 600))}
${obj('billet', eG(332, 608, 45, 22))}

${extras([
  ['cheveux', [eS(251, 260, 112, 140)]],
  ['cheveux', [eS(487, 139, 75, 35)]],
  ['lunettes', [rS(446, 186, 576, 232)]],
  ['trench', [rS(121, 353, 372, 781)]],
  ['robe', [rS(214, 743, 372, 892)]],
  ['echarpe', [eS(288, 400, 45, 70)]],
  ['sac', [rS(112, 558, 232, 678)]],
  ['bottines', [rS(204, 948, 362, 1041)]],
  ['pull', [rS(390, 307, 660, 613)]],
  ['pantalon', [rS(428, 613, 595, 976)]],
  ['chaussures', [rS(390, 967, 595, 1041)]],
  ['montre', [eS(638, 598, 22, 22)]],
  ['roulettes', [rS(41, 669, 219, 1059), rS(567, 641, 809, 1069)], 'sj:luggage'],
  ['cheveux', [eG(453, 125, 75, 45)]],
  ['gilet', [rG(352, 302, 554, 584)]],
  ['comptoir', [rG(121, 640, 533, 1188)]],
  ['barbe', [eG(447, 252, 55, 30)]],
  ['cravate', [rG(410, 320, 445, 440)]],
  ['terminal', [eG(246, 588, 50, 25)]],
  ['montre', [eG(509, 578, 20, 20)]],
])}
</svg>`;
  },

  /* Lesson 5: just outside the airport's arrivals doors, the same morning: the chauffeur waits by the limousine.
     The background (1344x756) is 16:9, handled like the restaurant and the station (x0.82672, ~56 px trimmed each
     side). In the viewBox: the limousine x 0-436 (y 307-489) with its doors x 60-195, the glass canopy across the
     top, the arrivals doors x 420-684 (y 248-372) with a blank sign x 486-573 (y 205-230, written on here), the lavender
     planter from x 734, the bench x 841-994 (y 374-422), the pavement from y ~463. S & J stand just right of the car;
     the chauffeur stands on the right, facing them. */
  chauffeur() {
    const ART = LESSON_ART.chauffeur, bg = assetUrl('images/' + ART.bg);
    // S & J (864x1152, the airport's trolley framing in all three poses: content x 89-823, feet at y 1087). Their left
    // edge at x 415, just clear of the car's headlights; feet at y 612.
    const sj = { s: 0.4 }; sj.x = 415 - 89 * sj.s; sj.y = 612 - 1087 * sj.s;
    const img = (o, w, h) => (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${(w * o.s).toFixed(1)}" height="${(h * o.s).toFixed(1)}"/>`;
    const sjImg = img(sj, 864, 1152);
    // the chauffeur (832x1248, feet at y 1186, body centred on x ~420; all three poses face left, none mirrored),
    // standing a step further back than S & J, about J's height, centred on x 835
    const c = { s: 0.35 }; c.x = 835 - 420 * c.s; c.y = 600 - 1186 * c.s;
    const cImg = img(c, 832, 1248);
    const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
    const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
    const rS = rIn(sj), eS = eIn(sj), rC = rIn(c), eC = eIn(c);
    // the name card: painted blank, held at the same spot in the card and suitcase poses (picture x 198-396,
    // y 442-600, very slightly sloping down to the right). Written here; it shows with those two poses only.
    // No full surname: « M. et Mme B-W » (the tip in lesson_data.js explains the abbreviations).
    const [kx, ky] = [c.x + 295 * c.s, c.y + 521 * c.s];
    const cardText = pose => `<g class="pose${pose === 'card' ? ' on' : ''}" data-pose="${pose}" transform="translate(${kx.toFixed(1)} ${ky.toFixed(1)}) rotate(1.6)" text-anchor="middle" font-family="'Playfair Display', Georgia, serif">
      <text y="-1" font-size="6.2" font-weight="800" fill="#2B2520">M. et Mme B-W</text>
      <text y="9" font-size="5.6" font-style="italic" fill="#B5453A">Bienvenue !</text>
    </g>`;
    // the blank sign over the arrivals doors
    const sign = `<text x="529.3" y="222.5" font-size="12.5" font-weight="700" text-anchor="middle" fill="#F5F0E0" font-family="'Helvetica Neue', Arial, sans-serif" letter-spacing=".5">Arrivées</text>`;
    const hit = 'fill="#000" fill-opacity="0"';
    // a lesson object: hit shapes ('r' / 'e' get their own glow; 'p' paths don't) plus optional glow-only
    // ellipses `glow: [[cx, cy, rx, ry], …]` for the big painted things whose paths have no natural centre
    const obj = (id, shapes, glow = []) => `<g class="obj" data-id="${id}">${glow.map(([cx, cy, rx, ry]) => `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}${shapes.map(([k, ...a]) => {
      if (k === 'e') { const [cx, cy, rx, ry] = a; return `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${Math.max(16, rx * 1.3)}" ry="${Math.max(16, ry * 1.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(12, rx)}" ry="${Math.max(12, ry)}" ${hit}/>`; }
      if (k === 'p') return `<path d="${a[0]}" ${hit}/>`;
      const [x, y, w, h] = a; return `<ellipse class="hl" cx="${x + w / 2}" cy="${y + h / 2}" rx="${w * .62}" ry="${h * .62}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" ${hit}/>`;
    }).join('')}</g>`;

    return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Outside the airport: a chauffeur waits by a black limousine" data-pose='{"sj":"trolley","chauffeur":"card"}'>
<defs>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="xMidYMid slice"/>
${sign}

<g class="layer-chauffeur"><g class="waiter">
  ${cImg('c_card', 'card', true)}${cImg('c_suitcase', 'suitcase')}${cImg('c_door', 'door')}
  ${cardText('card')}${cardText('suitcase')}
</g></g>
<g class="layer-sj">
  ${sjImg('sj_trolley', 'trolley', true)}${sjImg('sj_greeting', 'greeting')}${sjImg('sj_wow', 'wow')}
</g>

${extras([
  ['ciel', [['p', 'M0 0 L230 0 L0 85 Z']]],
  ['mur', [['r', 684, 120, 316, 255]]],
  ['route', [['p', 'M0 455 L250 480 L500 482 L0 568 Z']]],
  ['olivier', [['r', 220, 260, 50, 50], ['r', 305, 245, 67, 80], ['r', 762, 205, 55, 95], ['r', 970, 230, 30, 80]]],
  ['banc', [['r', 900, 372, 100, 52]]],
])}

${obj('auvent', [['p', 'M235 140 L500 0 L1000 0 L1000 125 L700 170 L400 185 L235 150 Z']], [[650, 95, 300, 75]])}
${obj('trottoir', [['p', 'M0 570 L500 482 L1000 460 L1000 625 L0 625 Z']], [[640, 575, 330, 50]])}
${obj('lavande', [['r', 905, 300, 95, 55], ['r', 755, 305, 45, 45], ['r', 272, 308, 103, 32]])}
${obj('limousine', [['p', 'M0 330 L60 315 L200 305 L300 325 L400 355 L436 380 L436 440 L380 470 L230 490 L0 470 Z']], [[215, 400, 235, 100]])}
${obj('portiere', [['r', 60, 318, 135, 115]])}
${obj('chauffeur', [rC(182, 76, 631, 1186)])}
${obj('valises', [rS(520, 620, 790, 1010)])}
${obj('casquette', [rC(365, 78, 544, 178)])}
${obj('pancarte', [rC(198, 442, 396, 600)])}
${obj('gants', [eC(198, 524, 40, 40), eC(421, 535, 40, 40)])}

${extras([
  ['phares', [['e', 290, 403, 38, 14], ['e', 416, 396, 12, 10]]],
  ['immatriculation', [['r', 365, 424, 33, 23]]],
  ['roue', [['e', 222, 447, 32, 40], ['e', 7, 413, 20, 32]]],
  ['cheveux', [eS(260, 280, 120, 140)]],
  ['cheveux', [eS(500, 150, 80, 40)]],
  ['lunettes', [rS(410, 200, 570, 240)]],
  ['trench', [rS(110, 380, 380, 760)]],
  ['robe', [rS(90, 660, 370, 900)]],
  ['echarpe', [eS(300, 420, 40, 60)]],
  ['sac', [rS(100, 580, 210, 700)]],
  ['bottines', [rS(110, 920, 360, 1050)]],
  ['pull', [rS(370, 310, 620, 580)]],
  ['pantalon', [rS(360, 580, 490, 960)]],
  ['chaussures', [rS(350, 910, 540, 1040)]],
  ['montre', [eS(624, 564, 22, 22)]],
  ['chariot', [rS(460, 1010, 820, 1090), rS(460, 570, 520, 1010)], 'sj:trolley'],
  ['costume', [rC(321, 290, 622, 1100)]],
  ['cravate', [rC(400, 320, 442, 460)]],
  ['chaussures', [rC(299, 1103, 555, 1181)]],
])}
</svg>`;
  },

  /* Lesson 6: the reception hall of an elegant country-house hotel (generic on purpose: no name, crest or real
     features). The background (1280x800) is exactly 16:10 (x0.78125). In the viewBox: the windows x 0-109, the brass
     luggage trolley with their three suitcases x 70-254 (y 246-539), the staircase x 250-580, the chandelier x 437-562
     (y 0-168), the blank brass plaque x 480-539 (y 245-281, written on here: « Réception »), the side table with the
     bouquet and six flutes x 406-512 (y 285-434), the armchair and palm x 586-754 (behind S & J), the rug x 379-750
     (y 441-523), the wall of key pigeonholes x 816-965 (y 125-523, mostly behind the receptionist). */
  hotel() {
    const ART = LESSON_ART.hotel, bg = assetUrl('images/' + ART.bg);
    // S & J (864x1152; checkin and key share the chauffeur's sj_wow framing: content x 165-674, feet at y 1070).
    // Centred on x 640, feet at y 612: the flutes, the bouquet and the plaque stay clear on their left. The stairs
    // picture is drawn smaller by Gemini (content x 38-715, y 218-988; J head to shoes 748 px vs 938), so it's scaled
    // up to the same body height and set nearer the staircase.
    const sj = { s: 0.4 }; sj.x = 640 - (165 + 674) / 2 * sj.s; sj.y = 612 - 1070 * sj.s;
    const st = { s: 0.502 }; st.x = 470 - (38 + 715) / 2 * st.s; st.y = 612 - 988 * st.s;
    const img = (o, w, h) => (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${(w * o.s).toFixed(1)}" height="${(h * o.s).toFixed(1)}"/>`;
    const sjImg = img(sj, 864, 1152), stImg = img(st, 864, 1152);
    // the receptionist and her desk in one cut-out (832x1248: content x 115-625, feet at y 1193; all three poses face
    // left, none mirrored). The station clerk's size, her body (x ~237-570) centred on x 860, in front of the key wall
    const r = { s: 0.37 }; r.x = 860 - 400 * r.s; r.y = 597 - 1193 * r.s;
    const rImg = img(r, 832, 1248);
    const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
    const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
    const rS = rIn(sj), eS = eIn(sj), rR = rIn(r), eR = eIn(r);
    // the brass plaque, engraved here
    const plaque = `<text x="509.5" y="267" font-size="10.5" font-style="italic" font-weight="700" text-anchor="middle" fill="#5A3E12" fill-opacity=".85" font-family="'Playfair Display', Georgia, serif" letter-spacing=".4">Réception</text>`;
    // a soft sparkle over the chandelier's candles
    const sparkle = [[452, 108], [470, 96], [484, 88], [516, 88], [530, 96], [548, 108], [500, 78]]
      .map(([x, y], i) => `<circle class="bulb" cx="${x}" cy="${y}" r="9" fill="url(#h-candle)" style="animation-delay:${(i % 4) * .5}s"/>`).join('');
    const hit = 'fill="#000" fill-opacity="0"';
    const obj = (id, shapes, glow = []) => `<g class="obj" data-id="${id}">${glow.map(([cx, cy, rx, ry]) => `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}${shapes.map(([k, ...a]) => {
      if (k === 'e') { const [cx, cy, rx, ry] = a; return `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${Math.max(16, rx * 1.3)}" ry="${Math.max(16, ry * 1.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(12, rx)}" ry="${Math.max(12, ry)}" ${hit}/>`; }
      if (k === 'p') return `<path d="${a[0]}" ${hit}/>`;
      const [x, y, w, h] = a; return `<ellipse class="hl" cx="${x + w / 2}" cy="${y + h / 2}" rx="${w * .62}" ry="${h * .62}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" ${hit}/>`;
    }).join('')}</g>`;

    return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="The reception hall of an elegant country-house hotel" data-pose='{"sj":"checkin","receptionniste":"hello"}'>
<defs>
  <radialGradient id="h-candle"><stop offset="0" stop-color="#FFF4C8" stop-opacity=".8"/><stop offset="1" stop-color="#FFD873" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="none"/>
${plaque}
${sparkle}

<g class="layer-receptionniste"><g class="waiter">
  ${rImg('r_hello', 'hello', true)}${rImg('r_key', 'key')}${rImg('r_point', 'point')}
</g></g>
<g class="layer-sj">
  ${sjImg('sj_checkin', 'checkin', true)}${sjImg('sj_key', 'key')}${stImg('sj_stairs', 'stairs')}
</g>

${extras([
  ['plafond', [['r', 0, 0, 1000, 70]]],
  ['mur', [['r', 0, 70, 1000, 360]]],
  ['sol', [['r', 0, 430, 1000, 195]]],
  ['boiseries', [['r', 187, 78, 100, 150], ['r', 965, 70, 35, 450]]],
  ['fenetre', [['r', 23, 78, 86, 420]]],
  ['rideaux', [['r', 0, 31, 22, 508], ['r', 117, 70, 47, 200]]],
  ['casiercles', [['r', 923, 125, 42, 400], ['r', 816, 125, 149, 60]]],
  ['gueridon', [['r', 410, 359, 102, 75]]],
])}

${obj('tapis', [['p', 'M422 443 L707 443 L750 522 L379 522 Z']], [[565, 482, 190, 45]])}
${obj('escalier', [['r', 255, 225, 160, 280], ['p', 'M330 230 L460 120 L570 82 L578 110 L470 195 L420 300 Z']], [[370, 330, 110, 190]])}
${obj('chariot', [['r', 70, 246, 184, 293]])}
${obj('lustre', [['e', 500, 92, 62, 76]])}
${obj('reception', [['r', 476, 241, 67, 44]])}
${obj('bouquet', [['e', 443, 315, 36, 30]])}
${obj('flutes', [['e', 481, 351, 22, 14]])}
${obj('receptionniste', [rR(237, 94, 570, 600)])}
${obj('sonnette', [eR(215, 583, 30, 24)])}
${obj('registre', [eR(314, 604, 55, 20)])}

${extras([
  ['roulettes', [['r', 90, 363, 144, 129]]],
  ['cheveux', [eS(296, 259, 111, 136)]],
  ['cheveux', [eS(506, 148, 70, 35)]],
  ['lunettes', [rS(415, 198, 573, 240)]],
  ['trench', [rS(173, 346, 395, 741)]],
  ['robe', [rS(173, 741, 407, 914)]],
  ['echarpe', [eS(333, 395, 40, 70)]],
  ['sac', [rS(168, 593, 284, 704)]],
  ['bottines', [rS(185, 951, 395, 1062)]],
  ['pull', [rS(407, 309, 667, 642)]],
  ['pantalon', [rS(432, 642, 617, 988)]],
  ['chaussures', [rS(395, 988, 605, 1074)]],
  ['montre', [eS(637, 622, 22, 22)]],
  ['cheveux', [eR(448, 147, 60, 50)]],
  ['veste', [rR(247, 308, 649, 575)]],
  ['bureau', [rR(127, 625, 528, 1190)]],
  ['chemisier', [eR(448, 374, 30, 50)]],
  ['rose', [eR(167, 562, 18, 30)]],
])}
</svg>`;
  },

  /* Lesson 7: their room the next morning (generic on purpose: no name, monogram or real feature). The background
     (1344x756) is 16:9, handled like the station (x0.82672, ~56 px trimmed each side). In the viewBox: the French
     windows x 52-312 (y 62-455) with the vines, the church spire and the balcony railing (x 56-213, y 322-368), the
     round marble table and two green chairs x 0-234 (y 343-546), the bed x 316-722 (y 281-546) with its pillows
     x 498-701 (y 314-384), the left bedside lamp x 430-473 (y 285-364) and the small blank card beside it x 462-474
     (y 339-361, written on here: « Bienvenue »), the right bedside table x 715-800 (behind the waitress), the
     painting x 544-676 (y 151-263), the corridor x 841-908 and the open door x 908-982 (y 124-508), the rug
     x 159-789 (y 475-620), the parquet from y ~463. S & J stand left of centre, in front of the window's right-hand
     curtain; the waitress and her trolley on the right, just in from the door. */
  chambre() {
    const ART = LESSON_ART.chambre, bg = assetUrl('images/' + ART.bg);
    // S & J (864x1152, the same framing in all three poses: content x 100-683, slippers at y 1072, bodies centred on
    // x ~420). Centred on x 320, feet at y 612: the view through the window stays clear on their left, the bed and
    // its card on their right.
    const sj = { s: 0.4 }; sj.x = 320 - 420 * sj.s; sj.y = 612 - 1072 * sj.s;
    const img = (o, w, h) => (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${(w * o.s).toFixed(1)}" height="${(h * o.s).toFixed(1)}"/>`;
    const sjImg = img(sj, 864, 1152);
    // the waitress and her trolley in one cut-out (832x1248, the same framing in all three poses: content x 73-632,
    // wheels at y 1199; she faces left, none mirrored). A step further back than S & J, centred on x 800.
    const w = { s: 0.35 }; w.x = 800 - 352 * w.s; w.y = 600 - 1199 * w.s;
    const wImg = img(w, 832, 1248);
    const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
    const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
    const rS = rIn(sj), eS = eIn(sj), rW = rIn(w), eW = eIn(w);
    // the little card on the left bedside table, painted blank: a welcome note
    const card = `<g transform="translate(468.2 349)" text-anchor="middle" font-family="'Playfair Display', Georgia, serif" font-style="italic" fill="#8B4A3A">
      <text y="-1" font-size="2.6" font-weight="700">Bien-</text><text y="2.4" font-size="2.6" font-weight="700">venue</text>
      <path d="M-1.2 5 q1.2 -1.4 2.4 0" stroke="#C98A3A" stroke-width=".35" fill="none"/>
    </g>`;
    // a soft glow on the bedside lamps
    const glow = [[451, 300], [761, 300]].map(([x, y], i) => `<circle class="bulb" cx="${x}" cy="${y}" r="16" fill="url(#h-lamp)" style="animation-delay:${i * .9}s"/>`).join('');
    const hit = 'fill="#000" fill-opacity="0"';
    const obj = (id, shapes, glowAt = []) => `<g class="obj" data-id="${id}">${glowAt.map(([cx, cy, rx, ry]) => `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}${shapes.map(([k, ...a]) => {
      if (k === 'e') { const [cx, cy, rx, ry] = a; return `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${Math.max(16, rx * 1.3)}" ry="${Math.max(16, ry * 1.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(12, rx)}" ry="${Math.max(12, ry)}" ${hit}/>`; }
      if (k === 'p') return `<path d="${a[0]}" ${hit}/>`;
      const [x, y, ww, h] = a; return `<ellipse class="hl" cx="${x + ww / 2}" cy="${y + h / 2}" rx="${ww * .62}" ry="${h * .62}"/><rect x="${x}" y="${y}" width="${ww}" height="${h}" ${hit}/>`;
    }).join('')}</g>`;

    return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A sunny hotel bedroom in the morning, with a view over the vines" data-pose='{"sj":"robes","serveuse":"hello"}'>
<defs>
  <radialGradient id="h-lamp"><stop offset="0" stop-color="#FFF4C8" stop-opacity=".55"/><stop offset="1" stop-color="#FFD873" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="xMidYMid slice"/>
${card}
${glow}

<g class="layer-serveuse"><g class="waiter">
  ${wImg('w_hello', 'hello', true)}${wImg('w_cloche', 'cloche')}${wImg('w_towels', 'towels')}
</g></g>
<g class="layer-sj">
  ${sjImg('sj_robes', 'robes', true)}${sjImg('sj_asking', 'asking')}${sjImg('sj_breakfast', 'breakfast')}
</g>

${extras([
  ['plafond', [['r', 320, 0, 680, 50]]],
  ['mur', [['r', 0, 0, 1000, 463]]],
  ['parquet', [['r', 0, 463, 1000, 162]]],
  ['tapis', [['p', 'M160 525 L400 500 L790 495 L720 625 L250 625 Z']]],
  ['boiseries', [['r', 700, 80, 130, 200], ['r', 985, 70, 15, 420]]],
  ['fenetre', [['r', 52, 62, 260, 393]]],
  ['rideaux', [['r', 0, 12, 52, 492], ['r', 258, 95, 58, 300]]],
  ['porte', [['r', 908, 124, 74, 384]]],
  ['couloir', [['r', 870, 153, 38, 300]]],
  ['nappe', [rW(75, 720, 545, 1095)]],
])}

${obj('balcon', [['r', 56, 322, 157, 46]])}
${obj('lit', [['p', 'M316 300 L722 290 L722 546 L316 546 Z']], [[520, 420, 210, 120]])}
${obj('oreiller', [['r', 500, 314, 200, 70]])}
${obj('chevet', [['e', 459, 325, 16, 38]])}
${obj('serveuse', [rW(330, 78, 615, 600)])}
${obj('chariot', [rW(75, 715, 545, 1199)])}
${obj('cloche', [eW(222, 665, 80, 50)])}
${obj('croissants', [eW(290, 690, 55, 38)])}
${obj('peignoirs', [rS(185, 370, 420, 910), rS(410, 300, 675, 900)])}
${obj('chaussons', [rS(185, 990, 400, 1072), rS(398, 990, 610, 1072)])}

${extras([
  ['ciel', [['r', 110, 91, 99, 155]]],
  ['vignes', [['r', 56, 248, 153, 74]]],
  ['clocher', [['e', 180, 277, 14, 24]]],
  ['gueridon', [['r', 64, 380, 126, 149]]],
  ['chaises', [['r', 0, 364, 64, 182], ['r', 190, 343, 44, 161]]],
  ['tableau', [['r', 544, 151, 132, 112]]],
  ['couette', [['r', 560, 384, 150, 120]]],
  ['cartebienvenue', [['e', 468, 350, 10, 14]]],
  ['cheveux', [eS(305, 270, 115, 120)]],
  ['cheveux', [eS(505, 140, 85, 45)]],
  ['lunettes', [rS(410, 195, 565, 245)]],
  ['pyjama', [eS(330, 410, 25, 40), eS(505, 365, 35, 60)], 'sj:robes'],
  ['tasse', [eS(388, 509, 44, 33)], 'sj:breakfast'],
  ['jus', [rS(468, 447, 520, 527)], 'sj:breakfast'],
  ['cheveux', [eW(450, 150, 95, 75)]],
  ['boucles', [eW(385, 252, 12, 14), eW(500, 250, 12, 14)]],
  ['gilet', [rW(340, 300, 555, 595)]],
  ['tablier', [rW(545, 600, 612, 940)]],
  ['rose', [eW(300, 590, 30, 35)]],
  ['cafetiere', [eW(372, 645, 50, 55)]],
  ['confiture', [eW(335, 720, 18, 22)]],
  ['tasse', [eW(395, 712, 38, 25)]],
  ['jus', [rW(413, 655, 480, 718)]],
  ['roue', [eW(148, 1118, 25, 30), eW(395, 1170, 25, 30), eW(505, 1105, 22, 30)]],
  ['oeufs', [eW(192, 690, 50, 22)], 'serveuse:cloche'],
  ['serviettes', [rW(123, 363, 385, 544)], 'serveuse:towels'],
])}
</svg>`;
  },

  /* Lesson 8: the chalk cellars under a champagne house (generic on purpose: no house name, label or logo; every
     bottle is unlabelled). The background (1344x756) is 16:9, handled like the room (x0.82672, ~56 px trimmed each
     side). In the viewBox: the long tunnel of bottles x 0-305 (y 140-500, vanishing at x ~145, y ~330) with its
     little lanterns, the wall lantern x 15-70 (y 95-190), the vaulted ceiling across the top, the riddling racks
     x 355-710 (y 285-485), the blank slate plaque x 452-548 (y 188-262, written on here: « Crayère · 30 m »), the
     hanging lantern x 585-625 (y 55-155), a dark arch x 615-845 (y 150-410) with old barrels at its foot, the chalk
     pillar x 845-1000, the stone floor from y ~470. S & J stand left of centre, in front of the tunnel's right-hand
     bottles; the guide and his barrel on the right, in front of the arch. */
  cave() {
    const ART = LESSON_ART.cave, bg = assetUrl('images/' + ART.bg);
    // S & J (864x1152, the same framing in all three poses: content x 164-677, feet at y 1071, centred on x ~420).
    // Centred on x 320, feet at y 612: the tunnel stays clear on their left, the racks on their right.
    const sj = { s: 0.4 }; sj.x = 320 - 420 * sj.s; sj.y = 612 - 1071 * sj.s;
    const img = (o, w, h) => (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${(w * o.s).toFixed(1)}" height="${(h * o.s).toFixed(1)}"/>`;
    const sjImg = img(sj, 864, 1152);
    // the guide and his barrel in one cut-out (832x1248, the same framing in all three poses: content x 118-654,
    // feet at y 1176; he faces left, none mirrored). The waitress's size, centred on x 820, in front of the dark arch.
    const g = { s: 0.35 }; g.x = 820 - 376 * g.s; g.y = 600 - 1176 * g.s;
    const gImg = img(g, 832, 1248);
    const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
    const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
    const rS = rIn(sj), eS = eIn(sj), rG = rIn(g), eG = eIn(g);
    // the slate plaque above the racks, painted blank: chalked here
    const plaque = `<g text-anchor="middle" font-family="'Playfair Display', Georgia, serif" fill="#F4EFE2" fill-opacity=".88">
      <text x="500" y="226" font-size="15" font-style="italic" font-weight="700" letter-spacing=".5">Crayère</text>
      <line x1="478" y1="232" x2="522" y2="232" stroke="#F4EFE2" stroke-opacity=".6" stroke-width=".8"/>
      <text x="500" y="245" font-size="9.5" letter-spacing="1">— 30 m —</text>
    </g>`;
    // a soft flicker on the lanterns (the big two, then the little ones down the tunnel)
    const glow = [[47, 160, 26], [606, 130, 22], [155, 232, 10], [94, 260, 9], [142, 276, 7], [108, 290, 6]]
      .map(([x, y, r], i) => `<circle class="bulb" cx="${x}" cy="${y}" r="${r}" fill="url(#h-lantern)" style="animation-delay:${(i % 3) * .6}s"/>`).join('');
    const hit = 'fill="#000" fill-opacity="0"';
    const obj = (id, shapes, glowAt = []) => `<g class="obj" data-id="${id}">${glowAt.map(([cx, cy, rx, ry]) => `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}${shapes.map(([k, ...a]) => {
      if (k === 'e') { const [cx, cy, rx, ry] = a; return `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${Math.max(16, rx * 1.3)}" ry="${Math.max(16, ry * 1.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(12, rx)}" ry="${Math.max(12, ry)}" ${hit}/>`; }
      if (k === 'p') return `<path d="${a[0]}" ${hit}/>`;
      const [x, y, ww, h] = a; return `<ellipse class="hl" cx="${x + ww / 2}" cy="${y + h / 2}" rx="${ww * .62}" ry="${h * .62}"/><rect x="${x}" y="${y}" width="${ww}" height="${h}" ${hit}/>`;
    }).join('')}</g>`;

    return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Lantern-lit chalk cellars under a champagne house" data-pose='{"sj":"cave","guide":"hello"}'>
<defs>
  <radialGradient id="h-lantern"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".6"/><stop offset="1" stop-color="#FFC861" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="xMidYMid slice"/>
${plaque}
${glow}

<g class="layer-guide"><g class="waiter">
  ${gImg('g_hello', 'hello', true)}${gImg('g_bottle', 'bottle')}${gImg('g_pouring', 'pouring')}
</g></g>
<g class="layer-sj">
  ${sjImg('sj_cave', 'cave', true)}${sjImg('sj_asking', 'asking')}${sjImg('sj_tasting', 'tasting')}
</g>

${extras([
  ['sol', [['r', 0, 470, 1000, 155]]],
])}

${obj('voute', [['r', 80, 0, 770, 140]], [[470, 70, 330, 70]])}
${obj('craie', [['r', 912, 0, 88, 560], ['r', 395, 140, 57, 145]], [[950, 300, 50, 230]])}
${obj('galerie', [['r', 20, 170, 195, 300]])}
${obj('bouteilles', [['r', 8, 265, 60, 215], ['r', 75, 300, 30, 105]])}
${obj('pupitre', [['p', 'M436 485 L436 290 L710 290 L710 485 Z']], [[573, 390, 150, 105]])}
${obj('guide', [rG(330, 94, 634, 640)])}
${obj('tonneau', [rG(120, 650, 530, 1176)])}
${obj('lanterne', [['e', 606, 105, 22, 52], ['e', 47, 150, 26, 45], eG(215, 585, 42, 78)])}
${obj('seau', [eG(398, 635, 40, 38)])}
${obj('flutes', [rG(262, 555, 356, 675)])}

${extras([
  ['plaque', [['r', 452, 188, 96, 74]]],
  ['cheveux', [eS(300, 260, 115, 140)]],
  ['cheveux', [eS(505, 150, 75, 45)]],
  ['lunettes', [rS(410, 190, 560, 240)]],
  ['cardigan', [rS(190, 380, 430, 700)]],
  ['robe', [rS(165, 700, 430, 905)]],
  ['echarpe', [eS(335, 420, 40, 80)]],
  ['sac', [rS(165, 580, 280, 700)]],
  ['bottines', [rS(185, 950, 400, 1070)]],
  ['blouson', [rS(430, 300, 680, 650)]],
  ['pantalon', [rS(430, 650, 610, 1000)]],
  ['chaussures', [rS(395, 1000, 610, 1072)]],
  ['montre', [eS(592, 525, 20, 20)], 'sj:cave'],
  ['flute', [rS(368, 300, 412, 482), rS(438, 310, 482, 492)], 'sj:tasting'],
  ['cheveux', [eG(450, 140, 80, 50)]],
  ['barbe', [eG(450, 255, 50, 35)]],
  ['echarpe', [rG(405, 280, 505, 450)]],
  ['veste', [rG(520, 300, 634, 640)]],
  ['bouteille', [rG(372, 488, 425, 600)], 'guide:hello'],
  ['bouteille', [rG(120, 320, 300, 500)], 'guide:bottle'],
  ['bouteille', [rG(330, 440, 520, 510)], 'guide:pouring'],
  ['serviette', [eG(545, 530, 30, 40)], 'guide:pouring'],
  ['flute', [rG(145, 285, 205, 465)], 'guide:pouring'],
])}
</svg>`;
  },

  /* A village cheese shop (generic: no shop name or town). The background (1344x756) is 16:9, handled like the cellar
     (x0.82672, ~56 px trimmed each side). In the viewBox: the glazed door x 0-160 (y 0-555) with the brass bell at its
     top left, the shop window x 180-395 (y 70-390) onto a village street, its deep sill y 370-410, the beams across
     the top (y 0-95), the shelves of cheese x 410-955 (y 150-470) with baskets and jars, the blank blackboard
     x 622-732 (y 103-182, chalked here), dried flowers at x ~755, the ladder x 810-880 (y 230-500), the terracotta
     floor from y ~455. S & J stand in front of the window's right half; the cheesemonger and her counter in front of
     the right-hand shelves. */
  fromagerie() {
    const ART = LESSON_ART.fromagerie, bg = assetUrl('images/' + ART.bg);
    // S & J (864x1152; look and chatting share one framing: content x 164-678, feet at y 1071, centred on x ~420).
    // Centred on x 320, feet at y 612. The tasting picture came out ~3% bigger, J further right (content x 166-744,
    // J head to shoes 997 px vs 969, feet 1077): scaled down to the same height and centred on its own middle.
    const sj = { s: 0.4 }; sj.x = 320 - 420 * sj.s; sj.y = 612 - 1071 * sj.s;
    const tst = { s: 0.4 * 969 / 997 }; tst.x = 320 - 448 * tst.s; tst.y = 612 - 1077 * tst.s;
    const img = (o, w, h) => (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${(w * o.s).toFixed(1)}" height="${(h * o.s).toFixed(1)}"/>`;
    const sjImg = img(sj, 864, 1152), tstImg = img(tst, 864, 1152);
    // the cheesemonger and her counter in one cut-out (832x1248, the same framing in all three poses: content x 56-768,
    // the counter's feet at y 1205; she faces left, none mirrored). The counter centred on x 830.
    const f = { s: 0.35 }; f.x = 830 - 412 * f.s; f.y = 600 - 1205 * f.s;
    const fImg = img(f, 832, 1248);
    const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
    const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
    const rS = rIn(sj), eS = eIn(sj), rF = rIn(f), eF = eIn(f);
    // the blackboard above the shelves, painted blank: chalked here
    const board = `<g text-anchor="middle" font-family="'Playfair Display', Georgia, serif" fill="#F4EFE2" fill-opacity=".88">
      <text x="677" y="137" font-size="13" font-style="italic" font-weight="700">Fromages</text>
      <text x="677" y="150" font-size="8.5" letter-spacing=".4">de Champagne</text>
      <line x1="655" y1="156" x2="699" y2="156" stroke="#F4EFE2" stroke-opacity=".55" stroke-width=".7"/>
      <text x="677" y="167" font-size="6.6" font-style="italic">chaource · langres · brie</text>
    </g>`;
    const hit = 'fill="#000" fill-opacity="0"';
    const obj = (id, shapes, glowAt = []) => `<g class="obj" data-id="${id}">${glowAt.map(([cx, cy, rx, ry]) => `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('')}${shapes.map(([k, ...a]) => {
      if (k === 'e') { const [cx, cy, rx, ry] = a; return `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${Math.max(16, rx * 1.3)}" ry="${Math.max(16, ry * 1.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(12, rx)}" ry="${Math.max(12, ry)}" ${hit}/>`; }
      if (k === 'p') return `<path d="${a[0]}" ${hit}/>`;
      const [x, y, ww, h] = a; return `<ellipse class="hl" cx="${x + ww / 2}" cy="${y + h / 2}" rx="${ww * .62}" ry="${h * .62}"/><rect x="${x}" y="${y}" width="${ww}" height="${h}" ${hit}/>`;
    }).join('')}</g>`;

    return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A sunny village cheese shop" data-pose='{"sj":"look","fromagere":"hello"}'>
<defs>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="xMidYMid slice"/>
${board}

<g class="layer-fromagere"><g class="waiter">
  ${fImg('f_hello', 'hello', true)}${fImg('f_taste', 'taste')}${fImg('f_parcel', 'parcel')}
</g></g>
<g class="layer-sj">
  ${sjImg('sj_look', 'look', true)}${tstImg('sj_tasting', 'tasting')}${sjImg('sj_chatting', 'chatting')}
</g>

${extras([
  ['mur', [['r', 395, 95, 605, 360]]],
  ['sol', [['r', 0, 455, 1000, 170]]],
  ['poutres', [['r', 0, 0, 1000, 95]]],
  ['porte', [['r', 0, 0, 160, 555]]],
  ['fenetre', [['r', 180, 70, 215, 340]]],
  ['maison', [['r', 185, 170, 80, 170]]],
])}

${obj('fromages', [['r', 423, 220, 270, 250]], [[558, 340, 140, 125]])}
${obj('etagere', [['r', 410, 150, 285, 60]])}
${obj('ardoise', [['r', 622, 103, 110, 79]])}
${obj('panier', [['e', 475, 175, 28, 22], ['e', 710, 425, 26, 18]])}
${obj('rue', [['r', 22, 290, 128, 80]])}
${obj('fromagere', [rF(320, 70, 620, 650)])}
${obj('vitrine', [rF(125, 750, 610, 960)])}
${obj('meule', [eF(300, 640, 90, 45)])}
${obj('couteau', [rF(350, 650, 505, 695)])}
${obj('papier', [rF(545, 645, 670, 730)])}

${extras([
  ['comptoir', [rF(60, 960, 765, 1200)]],
  ['cheveux', [eS(300, 260, 115, 140)]],
  ['cheveux', [eS(510, 150, 75, 45)]],
  ['lunettes', [rS(420, 185, 565, 235)]],
  ['trench', [rS(180, 340, 430, 760)]],
  ['robe', [rS(170, 760, 430, 910)]],
  ['echarpe', [eS(330, 420, 40, 90)]],
  ['sac', [rS(165, 590, 285, 700)]],
  ['bottines', [rS(185, 950, 400, 1070)]],
  ['pull', [rS(430, 300, 670, 620)]],
  ['pantalon', [rS(430, 620, 610, 1000)]],
  ['chaussures', [rS(400, 990, 610, 1072)]],
  ['montre', [eS(636, 625, 18, 18)], 'sj:look'],
  ['paquet', [rS(485, 495, 570, 580)], 'sj:chatting'],
  ['cheveux', [eF(470, 150, 90, 75)]],
  ['foulard', [eF(470, 105, 95, 38)]],
  ['tablier', [rF(350, 340, 580, 650)]],
  ['chemisier', [eF(560, 420, 45, 70)]],
  ['couteau', [rF(60, 325, 230, 390)], 'fromagere:taste'],
  ['paquet', [rF(150, 450, 320, 535)], 'fromagere:parcel'],
])}
</svg>`;
  },

  /* Lesson 12 (v1.24): a small village tourist office (generic: no town, logo or real tour). The background
     (1344x756) is 16:9, handled like the cellar (x0.82672, ~56 px trimmed each side). Placed from a grid snapshot:
     see the comments on each piece. */
  tourisme() {
    const ART = LESSON_ART.tourisme, bg = assetUrl('images/' + ART.bg);
    // S & J (864x1152, all three poses share one framing: content x 164-678, feet at y 1071, centred on x ~420).
    // Centred on x 320, feet at y 612, like the cheese shop.
    const sj = { s: 0.4 }; sj.x = 320 - 420 * sj.s; sj.y = 612 - 1071 * sj.s;
    const img = (o, w, h) => (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${(w * o.s).toFixed(1)}" height="${(h * o.s).toFixed(1)}"/>`;
    const sjImg = img(sj, 864, 1152);
    // the adviser and his desk in one cut-out (832x1248, the same framing in all three poses: content x 56-768, the
    // desk's feet at y 1205; he faces left, none mirrored). The desk centred on x 865 (right of the cheese shop's 830,
    // so his waving hand leaves the noticeboard readable), feet at y 600.
    const c = { s: 0.35 }; c.x = 865 - 412 * c.s; c.y = 600 - 1205 * c.s;
    const cImg = img(c, 832, 1248);
    const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
    const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
    const rS = rIn(sj), eS = eIn(sj), rC = rIn(c), eC = eIn(c);
    const hit = 'fill="#000" fill-opacity="0"';
    const obj = (id, shapes) => `<g class="obj" data-id="${id}">${shapes.map(([k, ...a]) => {
      if (k === 'e') { const [cx, cy, rx, ry] = a; return `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${Math.max(16, rx * 1.3)}" ry="${Math.max(16, ry * 1.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(12, rx)}" ry="${Math.max(12, ry)}" ${hit}/>`; }
      const [x, y, ww, h] = a; return `<ellipse class="hl" cx="${x + ww / 2}" cy="${y + h / 2}" rx="${ww * .62}" ry="${h * .62}"/><rect x="${x}" y="${y}" width="${ww}" height="${h}" ${hit}/>`;
    }).join('')}</g>`;
    const painted = TOURISME_PAINT();

    return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A small, sunny village tourist office" data-pose='{"sj":"asking","conseiller":"hello"}'>
<defs>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="xMidYMid slice"/>
${painted}

<g class="layer-conseiller"><g class="waiter">
  ${cImg('c_hello', 'hello', true)}${cImg('c_ecrire', 'ecrire')}${cImg('c_depliant', 'depliant')}
</g></g>
<g class="layer-sj">
  ${sjImg('sj_asking', 'asking', true)}${sjImg('sj_ecrire', 'ecrire')}${sjImg('sj_merci', 'merci')}
</g>

${extras([
  ['mur', [['r', 400, 85, 600, 370]]],
  ['sol', [['r', 0, 455, 1000, 170]]],
  ['poutres', [['r', 0, 0, 1000, 85]]],
  ['fenetre', [['r', 255, 85, 140, 225]]],
  ['geraniums', [['e', 440, 222, 26, 24], ['e', 437, 293, 24, 22]]],
])}

${obj('porte', [['r', 0, 95, 165, 455]])}
${obj('horaires', [['r', 58, 252, 57, 46]])}
${obj('horloge', [['e', 707, 130, 27, 27]])}
${obj('tableau', [['r', 603, 178, 172, 155]])}
${obj('depliants', [['r', 480, 205, 100, 105], ['r', 452, 330, 135, 130]])}
${obj('conseiller', [rC(330, 100, 620, 690)])}
${obj('bureau', [rC(60, 735, 768, 1205)])}
${obj('ordinateur', [rC(100, 500, 310, 700)])}
${obj('stylo', [rC(500, 605, 580, 730)])}
${obj('telephone', [rC(585, 630, 735, 720)])}

${extras([
  ['cheveux', [eS(300, 260, 115, 140)]],
  ['cheveux', [eS(510, 150, 75, 45)]],
  ['lunettes', [rS(420, 185, 565, 235)]],
  ['trench', [rS(180, 340, 430, 760)]],
  ['robe', [rS(170, 760, 430, 910)]],
  ['echarpe', [eS(330, 420, 40, 90)]],
  ['sac', [rS(165, 590, 285, 700)]],
  ['bottines', [rS(185, 950, 400, 1070)]],
  ['pull', [rS(430, 300, 670, 620)]],
  ['pantalon', [rS(430, 620, 610, 1000)]],
  ['chaussures', [rS(400, 990, 610, 1072)]],
  ['depliants', [rS(370, 430, 525, 560)], 'sj:asking'],
  ['carnet', [rS(370, 470, 520, 560)], 'sj:ecrire'],
  ['cheveux', [eC(445, 150, 80, 55)]],
  ['lunettes', [rC(375, 195, 525, 250)]],
  ['gilet', [rC(345, 330, 565, 640)]],
  ['carte', [rC(560, 700, 650, 745)]],
])}
</svg>`;
  },
};

/* Lesson 13 (v1.25): a country lane among the vines, reusing the opening film's 2CV and local woman. */
LESSON_SCENES.campagne = function () {
  const ART = LESSON_ART.campagne, bg = assetUrl('images/' + ART.bg);
  // the car (1152x864; the film's chat picture and the new parked one share a framing: content x 36-1121, the wheels
  // at y 729). Parked on the lane at the left, a little further back than the people (smaller), wheels at y 487.
  const car = { s: 0.42 }; car.x = -30 - 36 * car.s; car.y = 487 - 729 * car.s;
  // S & J standing (864x1152, all three poses share one framing: content x 164-715, feet 1071), in front of the
  // car's bonnet, centred on x 420, feet at y 612
  const sj = { s: 0.4 }; sj.x = 420 - 440 * sj.s; sj.y = 612 - 1071 * sj.s;
  // the woman (832x1248, all three poses share one framing: body x 166-594, feet 1181), on the right, a little
  // shorter than J. Resting and waving she is MIRRORED, so she faces S & J; pointing she is not: she turns and
  // points down the lane to the right, the way to the village on the signpost
  const v = { s: 0.34, cx: 845 }; v.y = 606 - 1181 * v.s;
  const img = (o, w, h) => (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${(w * o.s).toFixed(1)}" height="${(h * o.s).toFixed(1)}"/>`;
  const carImg = img(car, 1152, 864), sjImg = img(sj, 864, 1152);
  const vImg = (key, pose, on, mirror) => {
    const w = 832 * v.s, h = 1248 * v.s, x = v.cx - 380 * v.s;   // body centre (px 380) on v.cx
    return mirror
      ? `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="0" y="0" width="832" height="1248" transform="translate(${(v.cx + 380 * v.s).toFixed(1)} ${v.y.toFixed(1)}) scale(${-v.s} ${v.s})"/>`
      : `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${x.toFixed(1)}" y="${v.y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`;
  };
  const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
  const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
  const rS = rIn(sj), eS = eIn(sj), rCar = rIn(car);
  const hit = 'fill="#000" fill-opacity="0"';
  const obj = (id, shapes) => `<g class="obj" data-id="${id}">${shapes.map(([k, ...a]) => {
    if (k === 'e') { const [cx, cy, rx, ry] = a; return `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${Math.max(16, rx * 1.3)}" ry="${Math.max(16, ry * 1.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(12, rx)}" ry="${Math.max(12, ry)}" ${hit}/>`; }
    if (k === 'p') { const n = a[0].match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => !(i % 2)), ys = n.filter((_, i) => i % 2); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); return `<ellipse class="hl" cx="${(x0 + x1) / 2}" cy="${(y0 + y1) / 2}" rx="${(x1 - x0) * .55}" ry="${(y1 - y0) * .55}"/><path d="${a[0]}" ${hit}/>`; }
    const [x, y, ww, h] = a; return `<ellipse class="hl" cx="${x + ww / 2}" cy="${y + h / 2}" rx="${ww * .62}" ry="${h * .62}"/><rect x="${x}" y="${y}" width="${ww}" height="${h}" ${hit}/>`;
  }).join('')}</g>`;
  this._campagne = { car, sj, v, rS, eS, rCar, obj, extras };   // for placing tap shapes (below, from the grid snapshot)

  return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A country lane among the vines" data-pose='{"car":"parked","sj":"perdus","vigneronne":"rest"}'>
<defs>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="xMidYMid slice"/>
${CAMPAGNE_PAINT()}

<g class="layer-car">${carImg('car_chat', 'chat')}${carImg('car_parked', 'parked', true)}</g>
<g class="layer-vigneronne"><g class="waiter">
  ${vImg('v_rest', 'rest', true, true)}${vImg('v_wave', 'wave', false, true)}${vImg('v_point', 'point', false, false)}
</g></g>
<g class="layer-sj">
  ${sjImg('sj_perdus', 'perdus', true)}${sjImg('sj_ecoute', 'ecoute')}${sjImg('sj_aurevoir', 'aurevoir')}
</g>
${CAMPAGNE_TAPS(this._campagne)}
</svg>`;
};
/* The signpost's three blank boards (viewBox units, from build/snaps/ca_grid.jpg): the top one points right (the way
   the woman points), the two below point left. Invented names, nothing real. */
function CAMPAGNE_PAINT() {
  const t = (x, y, txt, size, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" ${extra}>${txt}</text>`;
  return `<g font-family="Lato, system-ui, sans-serif" font-weight="700" fill="#3B2A1A" text-anchor="middle">
    ${t(689, 299.5, 'Saint-Aubin · 3 km', 5.6)}
    ${t(684, 321, 'Le Moulin · 2 km', 5.4)}
    ${t(680, 343.5, 'Chemin des vignes', 4.9, 'font-style="italic"')}
  </g>`;
}
/* Tap shapes, in viewBox units unless given in a picture's own pixels (rS: S & J's). */
function CAMPAGNE_TAPS({ rS, eS, obj, extras }) {
  return `${extras([
  ['ciel', [['r', 0, 0, 1000, 200]]],
  ['arbre', [['e', 220, 225, 32, 32], ['e', 902, 205, 32, 32]]],
])}
${obj('vignes', [['r', 0, 235, 1000, 222]])}
${obj('village', [['r', 575, 165, 255, 68]])}
${obj('croix', [['r', 143, 250, 26, 42]])}
${obj('chemin', [['p', 'M478 462 L565 462 L652 258 L618 258 Z']])}
${obj('panneau', [['r', 640, 280, 95, 158]])}
${obj('route', [['r', 0, 462, 1000, 82]])}
${obj('carrefour', [['e', 545, 478, 75, 20]])}
${obj('coquelicots', [['e', 30, 528, 24, 22], ['e', 88, 557, 20, 18], ['e', 940, 537, 22, 18], ['e', 916, 562, 18, 16]])}
${obj('voiture', [['r', 0, 288, 312, 198]])}
${obj('vigneronne', [['r', 772, 240, 128, 365]])}
${extras([
  ['portiere', [['r', 208, 300, 62, 150]], 'car:parked'],
  ['cheveux', [eS(300, 260, 115, 140)]],
  ['cheveux', [eS(510, 150, 75, 45)]],
  ['lunettes', [rS(420, 185, 565, 235)]],
  ['trench', [rS(180, 340, 360, 760)]],
  ['robe', [rS(170, 760, 430, 910)]],
  ['echarpe', [eS(330, 420, 40, 90)]],
  ['sac', [rS(165, 590, 285, 700)]],
  ['bottines', [rS(185, 950, 400, 1070)]],
  ['pull', [rS(430, 300, 670, 620)]],
  ['pantalon', [rS(430, 620, 610, 1000)]],
  ['chaussures', [rS(400, 990, 610, 1072)]],
  ['carte', [rS(265, 441, 527, 616)], 'sj:perdus'],
  ['chapeau', [['r', 782, 236, 98, 64]]],
  ['secateur', [['r', 808, 403, 26, 30]]],
  ['panier', [['r', 866, 448, 52, 70]]],
  ['bottes', [['r', 782, 532, 92, 75]]],
])}`;
}

/* Lesson 14 (v1.26): a village garage that rents out the 2CV. The background (1344x756) is 16:9 (x0.82672, ~56 px
   trimmed each side). Reuses the empty parked 2CV and three S & J poses (same clothes) from Lessons 12–13. */
LESSON_SCENES.location = function () {
  const ART = LESSON_ART.location, bg = assetUrl('images/' + ART.bg);
  // the 2CV (1152x864, content x 36-1121, wheels y 729), parked on the gravel at the left, wheels at y 520
  const car = { s: 0.42 }; car.x = -40 - 36 * car.s; car.y = 520 - 729 * car.s;
  // S & J (864x1152; all four pictures share one framing: content x 164-727, feet 1071), centred on x 385, feet 612
  const sj = { s: 0.4 }; sj.x = 385 - 440 * sj.s; sj.y = 612 - 1071 * sj.s;
  // the rental agent (832x1248, all three poses share one framing: body x ~268-588, feet 1185), centred on x 835, feet 604
  const l = { s: 0.36 }; l.x = 835 - 428 * l.s; l.y = 604 - 1185 * l.s;
  const img = (o, w, h) => (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${(w * o.s).toFixed(1)}" height="${(h * o.s).toFixed(1)}"/>`;
  const carImg = img(car, 1152, 864), sjImg = img(sj, 864, 1152), lImg = img(l, 832, 1248);
  const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
  const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
  const hit = 'fill="#000" fill-opacity="0"';
  const obj = (id, shapes) => `<g class="obj" data-id="${id}">${shapes.map(([k, ...a]) => {
    if (k === 'e') { const [cx, cy, rx, ry] = a; return `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${Math.max(16, rx * 1.3)}" ry="${Math.max(16, ry * 1.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(12, rx)}" ry="${Math.max(12, ry)}" ${hit}/>`; }
    const [x, y, ww, h] = a; return `<ellipse class="hl" cx="${x + ww / 2}" cy="${y + h / 2}" rx="${ww * .62}" ry="${h * .62}"/><rect x="${x}" y="${y}" width="${ww}" height="${h}" ${hit}/>`;
  }).join('')}</g>`;
  const ctx = { car, sj, l, rS: rIn(sj), eS: eIn(sj), rCar: rIn(car), rL: rIn(l), eL: eIn(l), obj, extras };

  return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A village garage that rents out classic cars" data-pose='{"sj":"bonjour","loueuse":"hello"}'>
<defs>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="xMidYMid slice"/>
${LOCATION_PAINT()}
<image data-key="${ART.car}" x="${car.x.toFixed(1)}" y="${car.y.toFixed(1)}" width="${(1152 * car.s).toFixed(1)}" height="${(864 * car.s).toFixed(1)}"/>
<g class="layer-loueuse"><g class="waiter">
  ${lImg('l_hello', 'hello', true)}${lImg('l_cles', 'cles')}${lImg('l_point', 'point')}
</g></g>
<g class="layer-sj">
  ${sjImg('sj_bonjour', 'bonjour', true)}${sjImg('sj_permis', 'permis')}${sjImg('sj_ecoute', 'ecoute')}${sjImg('sj_cles', 'cles')}
</g>
${LOCATION_TAPS(ctx)}
</svg>`;
};
/* The blank sign over the doors and the pump's round globe (515, 285): invented, generic.
   « Le Moulin » is the village on Lesson 13's signpost, so the two lessons join up.
   v1.121 (Batch 4: "the sign lettering is not aligned with the sign"): the board is seen at an angle, its inner panel
   x 625-874, top edge y 176 → 151, bottom 218 → 205 (build/snaps/sign_grid.jpg), so its centre line rises 4.4° to the
   right while its ends stay upright: the words are skewed (not rotated) about the panel's centre (749.5, 187.5). */
function LOCATION_PAINT() {
  return `<g text-anchor="middle" fill="#2F4A35">
    <g transform="translate(749.5 187.5) skewY(-4.4)">
      <text x="0" y="-1" font-size="17" font-family="'Playfair Display', Georgia, serif" font-weight="700" letter-spacing="1">Garage du Moulin</text>
      <text x="0" y="13" font-size="9" font-family="Lato, system-ui, sans-serif" font-style="italic" fill="#6B4A2E">Location de voitures anciennes</text>
    </g>
    <text x="515" y="288.5" font-size="6" font-family="Lato, system-ui, sans-serif" font-weight="700" fill="#B0302A">ESSENCE</text>
  </g>`;
}
/* Tap shapes, in viewBox units (from build/snaps/lo_grid.jpg) or a picture's own pixels (rS: S & J's, rL: hers). */
function LOCATION_TAPS({ rS, eS, rL, obj, extras }) {
  return `${extras([
  ['ciel', [['r', 0, 0, 560, 230]]],
  ['vignes', [['r', 0, 235, 280, 90]]],
  ['mur', [['r', 560, 230, 440, 230]]],
  ['gravier', [['r', 0, 500, 1000, 125]]],
  ['cheminee', [['r', 368, 72, 52, 72], ['r', 632, 0, 55, 55]]],
  ['fenetre', [['r', 412, 168, 32, 62], ['r', 722, 60, 58, 82]]],
  ['volets', [['r', 932, 235, 50, 140]]],
  ['geraniums', [['e', 590, 435, 32, 22], ['e', 908, 448, 30, 22]]],
  ['banc', [['r', 932, 405, 68, 110]]],
])}
${obj('garage', [['r', 575, 240, 180, 238]])}
${obj('outils', [['r', 690, 290, 60, 55]])}
${obj('panneau', [['r', 615, 143, 270, 70]])}
${obj('pompe', [['r', 482, 268, 70, 198]])}
${obj('voiture', [['r', 0, 330, 278, 188]])}
${obj('toit', [['r', 22, 318, 222, 22]])}
${obj('portiere', [['r', 200, 336, 64, 146]])}
${obj('volant', [['e', 236, 378, 15, 15]])}
${obj('roue', [['e', 38, 492, 30, 28]])}
${obj('loueuse', [rL(268, 90, 590, 1185)])}
${extras([
  ['cheveux', [eS(300, 260, 115, 140)]],
  ['cheveux', [eS(510, 150, 75, 45)]],
  ['lunettes', [rS(420, 185, 565, 235)]],
  ['trench', [rS(180, 340, 360, 760)]],
  ['robe', [rS(170, 760, 430, 910)]],
  ['echarpe', [eS(330, 420, 40, 90)]],
  ['sac', [rS(165, 590, 285, 700)]],
  ['bottines', [rS(185, 950, 400, 1070)]],
  ['pull', [rS(430, 300, 670, 620)]],
  ['pantalon', [rS(430, 620, 610, 1000)]],
  ['chaussures', [rS(400, 990, 610, 1072)]],
  ['cles', [rS(610, 280, 700, 400)], 'sj:cles'],
  ['cles', [rL(100, 300, 235, 520)], 'loueuse:cles'],
  ['bandana', [rL(380, 90, 520, 175)]],
  ['bleu', [rL(300, 330, 590, 1100)]],
  ['bottes', [rL(300, 1100, 600, 1185)]],
])}`;
}

/* Lesson 15 (v1.27): the village bakery, early morning. The background (1344x756) is 16:9 (x0.82672, ~56 px trimmed each
   side). S & J in their NEW summer outfit (Breton top / linen shirt): these three poses don't mix with the trench-coat
   ones. The baker + counter has the cheese shop's framing, so the same placement. */
LESSON_SCENES.boulangerie = function () {
  const ART = LESSON_ART.boulangerie, bg = assetUrl('images/' + ART.bg);
  // S & J (864x1152, content x 166-674, feet 1071; sj_baguette feet 1077, close enough): centred x 320, feet 612
  const sj = { s: 0.4 }; sj.x = 320 - 420 * sj.s; sj.y = 612 - 1071 * sj.s;
  // the baker and her counter (832x1248, content x 56-768, counter feet 1205): the counter centred on x 830, feet 600
  const b = { s: 0.35 }; b.x = 830 - 412 * b.s; b.y = 600 - 1205 * b.s;
  const img = (o, w, h) => (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${(w * o.s).toFixed(1)}" height="${(h * o.s).toFixed(1)}"/>`;
  const sjImg = img(sj, 864, 1152), bImg = img(b, 832, 1248);
  const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
  const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
  const hit = 'fill="#000" fill-opacity="0"';
  const obj = (id, shapes) => `<g class="obj" data-id="${id}">${shapes.map(([k, ...a]) => {
    if (k === 'e') { const [cx, cy, rx, ry] = a; return `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${Math.max(16, rx * 1.3)}" ry="${Math.max(16, ry * 1.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(12, rx)}" ry="${Math.max(12, ry)}" ${hit}/>`; }
    const [x, y, ww, h] = a; return `<ellipse class="hl" cx="${x + ww / 2}" cy="${y + h / 2}" rx="${ww * .62}" ry="${h * .62}"/><rect x="${x}" y="${y}" width="${ww}" height="${h}" ${hit}/>`;
  }).join('')}</g>`;
  const ctx = { sj, b, rS: rIn(sj), eS: eIn(sj), rB: rIn(b), eB: eIn(b), obj, extras };

  return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A village bakery early in the morning" data-pose='{"sj":"choix","boulangere":"hello"}'>
<defs>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="xMidYMid slice"/>
${BOULANGERIE_PAINT()}
<g class="layer-boulangere"><g class="waiter">
  ${bImg('b_hello', 'hello', true)}${bImg('b_baguette', 'baguette')}${bImg('b_monnaie', 'monnaie')}
</g></g>
<g class="layer-sj">
  ${sjImg('sj_choix', 'choix', true)}${sjImg('sj_monnaie', 'monnaie')}${sjImg('sj_baguette', 'baguette')}
</g>
${BOULANGERIE_TAPS(ctx)}
</svg>`;
};
/* The blank chalkboard (black x 632-722, y 117-172, from build/snaps/bo_grid.jpg): the shop's name (that's how S & J know
   to say « Madame Roux ») and the day's prices, matching the dialogue (a tradition 1,40 €, croissants 1,30 €, pains au
   chocolat 1,50 € → 7 €). */
function BOULANGERIE_PAINT() {
  const row = (y, what, price) => `<text x="638" y="${y}" font-size="6.4">${what}</text><text x="716" y="${y}" font-size="6.4" text-anchor="end">${price}</text>`;
  return `<g font-family="'Playfair Display', Georgia, serif" fill="#F4EFE2" fill-opacity=".9">
    <text x="677" y="128" font-size="8.6" text-anchor="middle" font-weight="700" font-style="italic">Boulangerie Roux</text>
    <line x1="648" y1="131.5" x2="706" y2="131.5" stroke="#F4EFE2" stroke-opacity=".5" stroke-width=".6"/>
    ${row(140, 'Baguette', '1,20 €')}${row(148.5, 'Tradition', '1,40 €')}${row(157, 'Croissant', '1,30 €')}${row(165.5, 'Pain au chocolat', '1,50 €')}
  </g>`;
}
/* Tap shapes, in viewBox units (from bo_grid.jpg, the default poses) or the baker's own pixels (rB). */
function BOULANGERIE_TAPS({ rB, obj, extras }) {
  return `${extras([
  ['poutres', [['r', 0, 0, 1000, 88]]],
  ['mur', [['r', 400, 88, 600, 250]]],
  ['carrelage', [['r', 0, 470, 1000, 155]]],
  ['fenetre', [['r', 180, 60, 170, 330]]],
])}
${obj('porte', [['r', 15, 118, 150, 430]])}
${obj('clochette', [['r', 0, 66, 30, 62]])}
${obj('pains', [['r', 595, 218, 155, 98]])}
${obj('paniers', [['r', 420, 395, 155, 70]])}
${obj('baguettes', [['r', 418, 160, 145, 62], ['r', 415, 335, 160, 60]])}
${obj('ardoise', [['r', 625, 108, 105, 72]])}
${obj('boulangere', [rB(336, 89, 620, 700)])}
${extras([
  // v1.121: the glass case and what's in it besides the croissants (build/snaps/bo_case.jpg)
  ['comptoir', [['r', 706, 415, 250, 150]]],
  ['vitrine', [['r', 724, 440, 177, 75]]],
  ['painschocolat', [['e', 794, 482, 22, 15]]],
  ['tartelettes', [['r', 800, 471, 59, 35]]],
  ['eclairs', [['r', 859, 476, 43, 37]]],
])}
${obj('croissants', [['r', 733, 455, 60, 40]])}
${obj('sacs', [['r', 778, 404, 42, 30]])}
${obj('caisse', [['r', 866, 366, 78, 70]])}
${extras([
  ['cheveux', [['e', 272, 292, 46, 50]]],
  ['cheveux', [['e', 352, 250, 32, 18]]],
  ['lunettes', [['r', 318, 262, 58, 22]]],
  ['mariniere', [['r', 225, 330, 92, 92]]],
  ['sac', [['r', 216, 413, 48, 52]]],
  ['pantalon', [['r', 232, 430, 80, 140]]],
  ['ballerines', [['r', 226, 572, 82, 38]]],
  ['chemise', [['r', 318, 300, 100, 150]]],
  ['short', [['r', 322, 440, 80, 60]]],
  ['mocassins', [['r', 312, 572, 92, 42]]],
  ['montre', [['e', 405, 433, 10, 10]], 'sj:choix'],
  ['tablier', [rB(380, 300, 600, 700)]],
])}`;
}

/* Lessons 16-17 (v1.29): a shop with someone behind a counter, the bakery's framing exactly (S & J 864x1152 centred
   x 320, feet 612; the person + counter 832x1248, counter centred x 830, feet 600). `who` is the layer name the
   dialogue poses use; `poses` = [[layer, artKey, pose, on?]…]. v1.110: `sjX` / `pX` move S & J or the person (the
   centres, default 320 / 830) when the background has something to keep clear. */
function counterScene({ art, label, who, start, poses, paint, taps, sjX = 320, pX = 830 }) {
  const ART = LESSON_ART[art], bg = assetUrl('images/' + ART.bg);
  const sj = { s: 0.4 }; sj.x = sjX - 420 * sj.s; sj.y = 612 - 1071 * sj.s;
  const p = { s: 0.35 }; p.x = pX - 412 * p.s; p.y = 600 - 1205 * p.s;
  const img = (o, w, h) => (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${(w * o.s).toFixed(1)}" height="${(h * o.s).toFixed(1)}"/>`;
  const sjImg = img(sj, 864, 1152), pImg = img(p, 832, 1248);
  const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
  const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
  const hit = 'fill="#000" fill-opacity="0"';
  const obj = (id, shapes) => `<g class="obj" data-id="${id}">${shapes.map(([k, ...a]) => {
    if (k === 'e') { const [cx, cy, rx, ry] = a; return `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${Math.max(16, rx * 1.3)}" ry="${Math.max(16, ry * 1.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(12, rx)}" ry="${Math.max(12, ry)}" ${hit}/>`; }
    const [x, y, ww, h] = a; return `<ellipse class="hl" cx="${x + ww / 2}" cy="${y + h / 2}" rx="${ww * .62}" ry="${h * .62}"/><rect x="${x}" y="${y}" width="${ww}" height="${h}" ${hit}/>`;
  }).join('')}</g>`;
  const ctx = { sj, p, rS: rIn(sj), eS: eIn(sj), rP: rIn(p), eP: eIn(p), obj, extras };
  const layer = name => poses.filter(q => q[0] === name).map(([, key, pose, on]) => (name === 'sj' ? sjImg : pImg)(key, pose, on)).join('');
  return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" data-pose='${JSON.stringify(start)}'>
<defs>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="xMidYMid slice"/>
${paint()}
<g class="layer-${who}"><g class="waiter">${layer(who)}</g></g>
<g class="layer-sj">${layer('sj')}</g>
${taps(ctx)}
</svg>`;
}

/* Lesson 16: the village pharmacy, the same morning as the bakery (same outfit). The pharmacist is « Monsieur Haddad »:
   his badge would say Dr (pharmacists are doctors of pharmacy) but customers say « Monsieur ». */
LESSON_SCENES.pharmacie = () => counterScene({
  art: 'pharmacie', label: 'A village pharmacy in the morning', who: 'pharmacien',
  start: { sj: 'choix', pharmacien: 'hello' },
  poses: [['pharmacien', 'p_hello', 'hello', true], ['pharmacien', 'p_boite', 'boite'], ['pharmacien', 'p_ecrit', 'ecrit'],
    ['sj', 'sj_choix', 'choix', true], ['sj', 'sj_mal', 'mal'], ['sj', 'sj_monnaie', 'monnaie']],
  paint: PHARMACIE_PAINT, taps: PHARMACIE_TAPS,
});
/* The blank framed poster (inside x 632-722, y 174-312, from the grid of pharmacie_bg): France's emergency numbers.
   15 SAMU (medical), 17 police, 18 pompiers (fire), 112 (all of Europe), and 114, by text, chat or video, for deaf
   and hard-of-hearing people (it really works that way: SMS to 114, or the 114 app / site). */
function PHARMACIE_PAINT() {
  const sans = 'font-family="Lato, system-ui, sans-serif"';
  const row = (y, num, what, col) => `<text x="642" y="${y}" font-size="13" font-weight="700" fill="${col}">${num}</text><text x="676" y="${y - 1}" font-size="6.6">${what}</text>`;
  return `<g ${sans} fill="#2E2A26">
    <rect x="631" y="173" width="92" height="140" fill="#FBF8F1"/>
    <rect x="631" y="173" width="92" height="22" fill="#C0392B"/>
    <text x="677" y="188" font-size="8.6" font-weight="700" text-anchor="middle" fill="#fff">EN CAS D'URGENCE</text>
    ${row(214, '15', 'SAMU · santé', '#C0392B')}
    ${row(236, '17', 'Police', '#1F4E8C')}
    ${row(258, '18', 'Pompiers', '#C0392B')}
    ${row(280, '112', 'Europe', '#2E2A26')}
    <rect x="636" y="287" width="82" height="22" rx="3" fill="#E8F3EA"/>
    <text x="641" y="303" font-size="13" font-weight="700" fill="#2F7D46">114</text>
    <text x="668" y="296" font-size="5.6">SMS · tchat · visio</text>
    <text x="668" y="304" font-size="5.2" font-style="italic">sourds, malentendants</text>
  </g>`;
}
/* Tap shapes, in viewBox units (from the grid of pharmacie_bg) or the pharmacist's own pixels (rP). */
function PHARMACIE_TAPS({ rP, eP, obj, extras }) {
  return `${extras([
  ['poutres', [['r', 0, 0, 1000, 95]]],
  ['mur', [['r', 735, 95, 265, 240]]],
  ['boiseries', [['r', 735, 338, 240, 122]]],
  ['sol', [['r', 0, 470, 1000, 155]]],
  ['fenetre', [['r', 180, 60, 175, 340]]],
  ['rue', [['r', 20, 280, 140, 120]]],
])}
${obj('porte', [['r', 5, 100, 150, 450]])}
${obj('croix', [['r', 272, 128, 66, 74]])}
${obj('medicaments', [['r', 420, 175, 78, 270]])}
${obj('bocaux', [['r', 503, 175, 75, 270]])}
${obj('affiche', [['r', 622, 165, 110, 155]])}
${obj('comptoir', [rP(60, 740, 770, 1200)])}
${obj('pharmacien', [rP(250, 90, 650, 640)])}
${obj('boite', [rP(105, 600, 345, 705)])}
${obj('terminal', [rP(470, 665, 580, 735)])}
${extras([
  ['stylo', [rP(585, 600, 640, 730)]],
  ['lunettes', [rP(370, 185, 495, 225)]],
  ['barbe', [eP(445, 270, 45, 30)]],
  ['blouse', [rP(250, 300, 360, 640), rP(530, 300, 650, 640)]],
  ['cheveux', [['e', 272, 292, 46, 50]]],
  ['cheveux', [['e', 352, 250, 32, 18]]],
  ['lunettes', [['r', 318, 262, 58, 22]]],
  ['mariniere', [['r', 225, 330, 92, 92]]],
  ['sac', [['r', 216, 413, 48, 52]]],
  ['pantalon', [['r', 232, 430, 80, 140]]],
  ['ballerines', [['r', 226, 572, 82, 38]]],
  ['chemise', [['r', 318, 300, 100, 150]]],
  ['short', [['r', 322, 440, 80, 60]]],
  ['mocassins', [['r', 312, 572, 92, 42]]],
])}`;
}

/* Lesson 17 « Au spa » (v1.141, the user, 15 Dec): the hotel spa's desk, the indoor pool and the vines behind (art §
   SP, 1280×800 = 16:10, so the whole picture shows). Generic on purpose: no spa name, and nothing about a treatment
   (week 22's secret). The hostess is « Luana » (the user's pick), pushed right (pX 870) so the tea table by the
   loungers stays in view. */
LESSON_SCENES.spa = () => counterScene({
  art: 'spa', label: 'A hotel spa: the welcome desk, with the pool and the vines beyond', who: 'hotesse',
  start: { sj: 'arrivee', hotesse: 'hello' },
  poses: [['hotesse', 'h_hello', 'hello', true], ['hotesse', 'h_peignoirs', 'peignoirs'], ['hotesse', 'h_point', 'point'],
    ['sj', 'sj_arrivee', 'arrivee', true], ['sj', 'sj_peignoirs', 'peignoirs'], ['sj', 'sj_detente', 'detente']],
  paint: SPA_PAINT, taps: SPA_TAPS, pX: 870,
});
/* The blank plaques: « Vestiaires » over the frosted door (x 279-356, y 158-182), and the two little plaques by the
   sauna and steam-room doors across the pool. */
function SPA_PAINT() {
  const serif = `font-family="'Playfair Display', Georgia, serif"`;
  return `<g ${serif} fill="#4A3622" text-anchor="middle" font-style="italic">
    <text x="317.5" y="174" font-size="11.5" font-weight="700">Vestiaires</text>
  </g>`;
}
/* Tap shapes, in viewBox units (from the contact sheet of spa_bg: ×1000/1280) or the hostess's own pixels (rP). */
function SPA_TAPS({ rP, obj, extras }) {
  return `${extras([
  ['plafond', [['r', 0, 0, 1000, 95]]],
  ['sol', [['r', 0, 520, 195, 105], ['r', 430, 520, 140, 105]]],
])}
${obj('orchidee', [['r', 17, 108, 112, 105]])}
${obj('vestiaires', [['r', 248, 150, 140, 70]])}
${obj('piscine', [['r', 483, 340, 250, 47]])}
${obj('transats', [['r', 556, 388, 108, 78]])}
${obj('tisane', [['r', 666, 390, 62, 70]])}
${obj('sauna', [['r', 650, 238, 38, 112]])}
${obj('hammam', [['r', 716, 176, 64, 140]])}
${obj('accueil', [rP(61, 640, 770, 1191)])}
${obj('hotesse', [rP(330, 80, 560, 560)])}
${obj('galets', [rP(310, 640, 425, 710)])}`;
}

/* Lesson 17: a champagne house's tasting room. FICTIONAL on purpose: the house visit is an unrevealed surprise
   (REVEAL_SCHEDULE.md), so no name, no labels, no house colours anywhere. S & J in a new, dressier outfit. The
   sommelière is « Camille »: hosts give their first name. */
LESSON_SCENES.maison = () => counterScene({
  art: 'maison', label: 'The tasting room of a champagne house', who: 'sommeliere',
  start: { sj: 'arrivee', sommeliere: 'hello' },
  poses: [['sommeliere', 's_hello', 'hello', true], ['sommeliere', 's_verse', 'verse'], ['sommeliere', 's_coffret', 'coffret'],
    ['sj', 'sj_arrivee', 'arrivee', true], ['sj', 'sj_sante', 'sante'], ['sj', 'sj_coffret', 'coffret']],
  paint: MAISON_PAINT, taps: MAISON_TAPS,
});
/* The blank gilded board (inside x 563-713, y 203-298): today's tasting, matching the dialogue. No house name. */
function MAISON_PAINT() {
  const serif = `font-family="'Playfair Display', Georgia, serif"`;
  const row = (y, what, note) => `<text x="578" y="${y}" font-size="8.4">${what}</text><text x="700" y="${y}" font-size="6.4" text-anchor="end" font-style="italic" fill="#7A5A2E">${note}</text>`;
  return `<g ${serif} fill="#3B2A1A">
    <rect x="562" y="202" width="152" height="97" fill="#F7F0DE" fill-opacity=".55"/>
    <text x="638" y="219" font-size="11.5" text-anchor="middle" font-weight="700" font-style="italic">Dégustation</text>
    <line x1="600" y1="224" x2="676" y2="224" stroke="#B08A3E" stroke-width=".8"/>
    ${row(237, 'Brut', 'sans année')}${row(249, 'Extra-brut', 'très sec')}${row(261, 'Blanc de blancs', 'chardonnay')}${row(273, 'Rosé', 'pinot noir')}${row(285, 'Millésime', '2018')}
  </g>`;
}
function MAISON_TAPS({ rP, eP, obj, extras }) {
  return `${extras([
  ['poutres', [['r', 210, 0, 720, 30], ['r', 390, 95, 535, 25]]],
  ['mur', [['r', 725, 120, 195, 330]]],
  ['parquet', [['r', 0, 470, 1000, 155]]],
  ['arche', [['r', 925, 80, 75, 410]]],
])}
${obj('fenetres', [['r', 10, 35, 205, 220], ['r', 250, 115, 120, 150]])}
${obj('vignes', [['r', 10, 260, 115, 150]])}
${obj('lustre', [['r', 540, 0, 130, 172]])}
${obj('casiers', [['r', 378, 190, 125, 165], ['r', 378, 360, 240, 105]])}
${obj('magnums', [['r', 505, 282, 66, 76]])}
${obj('tableau', [['r', 547, 185, 175, 130]])}
${obj('comptoir', [rP(60, 740, 770, 1200)])}
${obj('sommeliere', [rP(270, 90, 600, 640)])}
${obj('seau', [rP(135, 460, 265, 690)])}
${obj('flutes', [rP(268, 560, 372, 705)])}
${extras([
  ['serviette', [rP(362, 675, 470, 728)]],
  ['gilet', [rP(310, 330, 560, 560)]],
  ['tablier', [rP(320, 560, 560, 650)]],
  ['boucles', [eP(395, 215, 14, 16), eP(495, 215, 14, 16)]],
  ['cheveux', [['e', 272, 292, 46, 50]]],
  ['robe', [['r', 222, 330, 96, 250]]],
  ['ceinture', [['r', 228, 395, 80, 14]]],
  ['collier', [['e', 283, 343, 14, 8]]],
  ['pochette', [['r', 215, 418, 48, 48]]],
  ['sandales', [['r', 226, 572, 82, 38]]],
  ['lunettes', [['r', 318, 262, 58, 22]]],
  ['veste', [['r', 318, 300, 100, 150]]],
  ['pantalon', [['r', 322, 450, 80, 120]]],
  ['chaussures', [['r', 312, 572, 92, 42]]],
])}`;
}

/* Lesson 18 (v1.110): a village café-bar in the morning, S & J in the bakery outfit. The slate board is on the right
   of the background (x 808-948), so Karim and his zinc counter stand at x 590, between S & J and the board, and the
   prices stay readable. « Monsieur »: café staff don't give their name. */
LESSON_SCENES.cafe = () => counterScene({
  art: 'cafe', label: 'A village café-bar in the morning', who: 'barman', pX: 590,
  start: { sj: 'commande', barman: 'hello' },
  poses: [['barman', 'k_hello', 'hello', true], ['barman', 'k_machine', 'machine'], ['barman', 'k_cremes', 'cremes'],
    ['sj', 'sj_commande', 'commande', true], ['sj', 'sj_ecoute', 'ecoute'], ['sj', 'sj_cremes', 'cremes']],
  paint: CAFE_PAINT, taps: CAFE_TAPS,
});
/* The blank slate (inside x 815-942, y 140-318, from the grid of cafe_bg): counter and terrace prices side by side,
   as the law asks (arrêté of 27 March 1987). The dialogue's bill is at the counter: grand crème 3,40 + crème 2,60
   + 2 croissants 3,40 = 9,40 €. */
function CAFE_PAINT() {
  const serif = `font-family="'Playfair Display', Georgia, serif"`;
  const row = (y, what, c, t) => `<text x="822" y="${y}" font-size="9">${what}</text><text x="895" y="${y}" font-size="9" text-anchor="end">${c}</text><text x="936" y="${y}" font-size="9" text-anchor="end">${t}</text>`;
  return `<g ${serif} fill="#F4EFE2" fill-opacity=".9">
    <text x="878" y="165" font-size="13" text-anchor="middle" font-weight="700" font-style="italic">Les prix</text>
    <line x1="840" y1="171" x2="916" y2="171" stroke="#F4EFE2" stroke-opacity=".5" stroke-width=".7"/>
    <text x="895" y="188" font-size="6.4" text-anchor="end" font-style="italic">comptoir</text><text x="936" y="188" font-size="6.4" text-anchor="end" font-style="italic">terrasse</text>
    ${row(207, 'Café', '1,30', '2,50')}${row(228, 'Crème', '2,60', '3,80')}${row(249, 'Grand crème', '3,40', '4,60')}${row(270, 'Chocolat', '3,20', '4,40')}${row(291, 'Croissant', '1,70', '1,70')}
    <text x="878" y="310" font-size="6.4" text-anchor="middle" font-style="italic">prix en euros, service compris</text>
  </g>`;
}
function CAFE_TAPS({ rP, eP, obj, extras }) {
  return `${extras([
  ['plafond', [['r', 0, 0, 1000, 60]]],
  ['ventilateur', [['r', 515, 18, 220, 105]]],
  ['boiseries', [['r', 720, 340, 280, 115]]],
  ['carrelage', [['r', 0, 455, 1000, 170]]],
  ['fenetre', [['r', 180, 60, 170, 260]]],
  ['porte', [['r', 15, 110, 140, 430]]],
  ['portemanteau', [['r', 725, 195, 65, 285]]],
  ['etagere', [['r', 423, 160, 80, 95]]],
])}
${obj('terrasse', [['r', 20, 318, 330, 92]])}
${obj('ardoise', [['r', 806, 130, 146, 196]])}
${obj('journal', [['r', 667, 203, 56, 114]])}
${obj('comptoir', [rP(50, 700, 775, 1200)])}
${obj('barman', [rP(160, 95, 640, 640)])}
${obj('machine', [rP(90, 495, 300, 695)])}
${obj('tasse', [rP(285, 612, 385, 705)])}
${obj('sucre', [rP(540, 675, 620, 732)])}
${obj('croissant', [rP(580, 560, 740, 715)])}
${extras([
  ['tablier', [rP(340, 540, 560, 660)]],
  ['serviette', [rP(455, 300, 570, 470)]],
  ['gilet', [rP(330, 330, 460, 540)]],
  ['cheveux', [['e', 272, 292, 46, 50]]],
  ['cheveux', [['e', 352, 250, 32, 18]]],
  ['lunettes', [['r', 318, 262, 58, 22]]],
  ['mariniere', [['r', 225, 330, 92, 92]]],
  ['sac', [['r', 216, 413, 48, 52]]],
  ['pantalon', [['r', 232, 430, 80, 140]]],
  ['ballerines', [['r', 226, 572, 82, 38]]],
  ['chemise', [['r', 318, 300, 100, 150]]],
  ['short', [['r', 322, 440, 80, 60]]],
  ['mocassins', [['r', 312, 572, 92, 42]]],
])}`;
}

/* Lesson 20 (v1.110): the concierge's corner of an elegant, generic hotel lobby (no real hotel: no name or crest).
   S & J in the hotel-arrival outfit, moved right to x 480 so the brochure rack (x 265-383) and the taxi through the
   door stay in view; the map (x 390-580, y 168-315) shows above their heads. Julien gives his first name. */
LESSON_SCENES.concierge = () => counterScene({
  art: 'concierge', label: 'The concierge desk in an elegant hotel lobby', who: 'concierge', sjX: 480,
  start: { sj: 'demande', concierge: 'hello' },
  poses: [['concierge', 'j_hello', 'hello', true], ['concierge', 'j_tel', 'tel'], ['concierge', 'j_carte', 'carte'],
    ['sj', 'sj_demande', 'demande', true], ['sj', 'sj_merci', 'merci']],
  paint: () => '', taps: CONCIERGE_TAPS,
});
function CONCIERGE_TAPS({ rP, eP, rS, eS, obj, extras }) {
  return `${extras([
  ['plafond', [['r', 0, 0, 1000, 60]]],
  ['tapis', [['r', 115, 490, 515, 85]]],
  ['sol', [['r', 0, 575, 1000, 50]]],
  ['lampe', [['r', 268, 195, 58, 62], ['r', 728, 195, 58, 62]]],
  ['fleurs', [['r', 400, 280, 110, 115]]],
  ['porte', [['r', 145, 165, 100, 320]]],
])}
${obj('taxi', [['r', 18, 312, 108, 62]])}
${obj('depliants', [['r', 265, 290, 118, 185]])}
${obj('plan', [['r', 390, 168, 190, 147]])}
${obj('horloge', [['r', 593, 160, 77, 315]])}
${obj('concierge', [rP(180, 105, 650, 640)])}
${obj('clesor', [eP(380, 375, 34, 26), eP(498, 378, 34, 26)])}
${obj('agenda', [rP(210, 645, 440, 712)])}
${obj('sonnette', [rP(498, 668, 568, 728)])}
${obj('telephone', [rP(588, 630, 732, 712)])}
${extras([
  ['bureau', [rP(55, 740, 770, 1200)]],
  ['carte', [rP(565, 702, 652, 748)]],
  ['stylo', [rP(420, 678, 497, 717)]],
  ['costume', [rP(230, 330, 650, 640)]],
  ['cravate', [rP(405, 330, 455, 500)]],
  ['barbe', [eP(445, 270, 45, 30)]],
  ['cheveux', [eS(300, 280, 120, 135)]],
  ['trench', [rS(180, 400, 300, 760)]],
  ['robe', [rS(225, 600, 425, 900)]],
  ['bottines', [rS(185, 950, 395, 1070)]],
  ['lunettes', [rS(425, 205, 570, 268)]],
  ['pull', [rS(410, 320, 670, 630)]],
  ['pantalon', [rS(425, 640, 605, 990)]],
  ['chaussures', [rS(400, 985, 605, 1070)]],
])}`;
}

/* Lesson 19 (v1.110): small talk on Lesson 0's terrace at sunset. S & J at their table on the left (the evening
   outfit), Monique and Bernard at the next table on the right, facing them; both cut-outs at 0.44, feet on y 600.
   S & J: 1152x864, content x 163-988, feet 832, centred x 260. The neighbours: 1152x864, content x 76-988, feet 830,
   centred x 745. No waiter here. */
LESSON_SCENES.bavarde = function () {
  const ART = LESSON_ART.bavarde, bg = assetUrl('images/' + ART.bg);
  const sj = { s: 0.44 }; sj.x = 260 - 575.5 * sj.s; sj.y = 600 - 832 * sj.s;
  const v = { s: 0.44 }; v.x = 745 - 532 * v.s; v.y = 600 - 830 * v.s;
  const img = o => (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${o.x.toFixed(1)}" y="${o.y.toFixed(1)}" width="${(1152 * o.s).toFixed(1)}" height="${(864 * o.s).toFixed(1)}"/>`;
  const sjImg = img(sj), vImg = img(v);
  const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
  const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
  const rS = rIn(sj), eS = eIn(sj), rV = rIn(v), eV = eIn(v);
  const hit = 'fill="#000" fill-opacity="0"';
  const obj = (id, shapes) => `<g class="obj" data-id="${id}">${shapes.map(([k, ...a]) => {
    if (k === 'e') { const [cx, cy, rx, ry] = a; return `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${Math.max(16, rx * 1.3)}" ry="${Math.max(16, ry * 1.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(12, rx)}" ry="${Math.max(12, ry)}" ${hit}/>`; }
    const [x, y, ww, h] = a; return `<ellipse class="hl" cx="${x + ww / 2}" cy="${y + h / 2}" rx="${ww * .62}" ry="${h * .62}"/><rect x="${x}" y="${y}" width="${ww}" height="${h}" ${hit}/>`;
  }).join('')}</g>`;
  // the string of bulbs painted in the background (as in Lesson 0's terrace)
  const BULBS = [[30, 207], [95, 212], [165, 208], [232, 195], [293, 175], [353, 148], [422, 165], [484, 184], [553, 196], [625, 203],
    [698, 198], [770, 188], [836, 172], [915, 147], [972, 175], [1037, 193], [1105, 208], [1177, 212], [1244, 207]]
    .map(([x, y]) => [+(x * .78125).toFixed(1), +(y * .78125).toFixed(1)]);
  const bulbs = BULBS.map(([x, y], i) => `<circle class="bulb" cx="${x}" cy="${y}" r="9" fill="url(#t-bulb)" style="animation-delay:${(i % 5) * .4}s"/>`).join('');
  const wire = 'M' + BULBS.map(([x, y]) => `${x} ${y - 6}`).join(' L');

  return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A café terrace among the vines at sunset, with a friendly older couple at the next table" data-pose='{"sj":"table","voisins":"chat"}'>
<defs>
  <radialGradient id="t-bulb"><stop offset="0" stop-color="#FFF4C8" stop-opacity=".9"/><stop offset="1" stop-color="#FFD873" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="none"/>
${bulbs}
<!-- v1.144 (the user, 15 Dec): Monique's arms are up ('hello') only for the return of Cliquot; the scene rests on 'chat' -->
<g class="layer-voisins">${vImg('v_hello', 'hello')}${vImg('v_chat', 'chat', true)}${vImg('v_noms', 'noms')}</g>
<g class="layer-sj">${sjImg('sj_table', 'table', true)}${sjImg('sj_bavarde', 'bavarde')}${sjImg('sj_cheers', 'cheers')}</g>
${extras([
  ['ciel', [['r', 0, 104, 1000, 150]]],
  ['vignes', [['r', 0, 262, 1000, 130]]],
  ['muret', [['r', 0, 400, 80, 84], ['r', 950, 400, 50, 84]]],
  ['maison', [['r', 385, 300, 145, 45]]],
  ['store', [['r', 0, 0, 1000, 104]]],
  ['lune', [['e', 750, 205, 34, 34]]],
])}
<g class="obj" data-id="guirlande">
  ${BULBS.map(([x, y]) => `<circle class="hl" cx="${x}" cy="${y}" r="20"/>`).join('')}
  <path d="${wire}" fill="none" stroke="#000" stroke-opacity="0" stroke-width="44" stroke-linejoin="round"/>
</g>
${obj('voisins', [rV(195, 80, 520, 560), rV(620, 90, 910, 560)])}
${obj('veste', [rV(195, 232, 335, 520), rV(418, 238, 520, 420)])}
${obj('tablevoisine', [rV(440, 450, 740, 760)])}
${obj('verres', [eV(525, 392, 26, 50), eV(640, 392, 26, 50)])}
${obj('olives', [rV(552, 392, 618, 438)])}
${obj('casquette', [rV(312, 78, 468, 162)])}
${obj('laisse', [rV(540, 438, 670, 555)])}
${extras([
  ['moustache', [eV(380, 212, 40, 14)]],
  ['collier', [eV(787, 283, 44, 32)]],
  ['lunettes', [rV(695, 160, 810, 200)]],
  ['cheveux', [eS(361, 157, 105, 98)]],
  ['lunettes', [rS(606, 114, 742, 166)]],
  ['trench', [rS(243, 273, 505, 600)]],
  ['pull', [rS(646, 229, 908, 491)]],
])}
</svg>`;
};

/* Lesson 13 (v1.112): the birthday dinner in a grand dining room (ART_PROMPTS_v2 § AB; the room is "inspired by",
   never named: secrecy). The background is 1280x800 (16:10, x0.78125). In the viewBox: the chandelier x 455-597
   (y 0-196), the portrait x 475-570 (y 207-320), the flowers on the console x 455-585 (y 309-406), the French windows
   on the left, the set tables on the right. S & J at their table (1152x864, content x 161-990, feet 825) at 0.44,
   centred x 300, feet on y 600; Mathieu (832x1248, content right edge ~650, feet 1187) at 0.4, centred x 800, facing
   left. A copper glow over each candle flame: the compliment depends on it (the painted flames are small). */
LESSON_SCENES.diner = function () {
  const ART = LESSON_ART.diner, bg = assetUrl('images/' + ART.bg);
  const sj = { s: 0.44 }; sj.x = 300 - 575.5 * sj.s; sj.y = 600 - 825 * sj.s;
  // v1.121 (Batch 4: "the waiter is too big, reduce his size by 30 percent or so to match S and J"): 0.45 → 0.315
  const m = { s: 0.315 }; m.x = 690 - 390 * m.s; m.y = 608 - 1187 * m.s;
  const sjImg = (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${sj.x.toFixed(1)}" y="${sj.y.toFixed(1)}" width="${(1152 * sj.s).toFixed(1)}" height="${(864 * sj.s).toFixed(1)}"/>`;
  const mImg = (key, pose, on) => `<image class="pose${on ? ' on' : ''}" data-pose="${pose}" data-key="${ART[key]}" x="${m.x.toFixed(1)}" y="${m.y.toFixed(1)}" width="${(832 * m.s).toFixed(1)}" height="${(1248 * m.s).toFixed(1)}"/>`;
  const rIn = o => (x0, y0, x1, y1) => ['r', +(o.x + x0 * o.s).toFixed(1), +(o.y + y0 * o.s).toFixed(1), +((x1 - x0) * o.s).toFixed(1), +((y1 - y0) * o.s).toFixed(1)];
  const eIn = o => (cx, cy, rx, ry) => ['e', +(o.x + cx * o.s).toFixed(1), +(o.y + cy * o.s).toFixed(1), +(rx * o.s).toFixed(1), +(ry * o.s).toFixed(1)];
  const rS = rIn(sj), eS = eIn(sj), rM = rIn(m), eM = eIn(m);
  const hit = 'fill="#000" fill-opacity="0"';
  const obj = (id, shapes) => `<g class="obj" data-id="${id}">${shapes.map(([k, ...a]) => {
    if (k === 'e') { const [cx, cy, rx, ry] = a; return `<ellipse class="hl" cx="${cx}" cy="${cy}" rx="${Math.max(16, rx * 1.3)}" ry="${Math.max(16, ry * 1.3)}"/><ellipse cx="${cx}" cy="${cy}" rx="${Math.max(12, rx)}" ry="${Math.max(12, ry)}" ${hit}/>`; }
    const [x, y, ww, h] = a; return `<ellipse class="hl" cx="${x + ww / 2}" cy="${y + h / 2}" rx="${ww * .62}" ry="${h * .62}"/><rect x="${x}" y="${y}" width="${ww}" height="${h}" ${hit}/>`;
  }).join('')}</g>`;
  const at = (o, ix, iy) => [+(o.x + ix * o.s).toFixed(1), +(o.y + iy * o.s).toFixed(1)];
  const flame = ([x, y], r, d = 0) => `<circle class="bulb" cx="${x}" cy="${y}" r="${r}" fill="url(#d-flame)" style="animation-delay:${d}s"/>`;
  // the chandelier's and the sconces' soft twinkle (viewBox units)
  const lights = [[526, 100, 30], [485, 88, 18], [567, 88, 18], [409, 298, 16], [631, 298, 16], [824, 292, 16]]
    .map(([x, y, r], i) => `<circle class="bulb" cx="${x}" cy="${y}" r="${r}" fill="url(#d-lamp)" style="animation-delay:${(i % 3) * .5}s"/>`).join('');

  return `<svg class="art" viewBox="0 0 1000 625" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A grand candlelit dining room, with a birthday cake on its way" data-pose='{"sj":"diner","maitre":"gateau"}'>
<defs>
  <radialGradient id="d-lamp"><stop offset="0" stop-color="#FFF4C8" stop-opacity=".75"/><stop offset="1" stop-color="#FFD873" stop-opacity="0"/></radialGradient>
  <radialGradient id="d-flame"><stop offset="0" stop-color="#FFE2B0" stop-opacity=".95"/><stop offset=".35" stop-color="#E8873A" stop-opacity=".7"/><stop offset="1" stop-color="#B8562A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-gold"><stop offset="0" stop-color="#FFF0C4" stop-opacity=".85"/><stop offset=".6" stop-color="#F2C14E" stop-opacity=".5"/><stop offset="1" stop-color="#F2A900" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-green"><stop offset="0" stop-color="#B8F5C0" stop-opacity=".8"/><stop offset="1" stop-color="#7CDB8A" stop-opacity="0"/></radialGradient>
  <radialGradient id="hl-red"><stop offset="0" stop-color="#FFB3B3" stop-opacity=".8"/><stop offset="1" stop-color="#FF6B6B" stop-opacity="0"/></radialGradient>
</defs>
<image href="${bg}" x="0" y="0" width="1000" height="625" preserveAspectRatio="none"/>
${lights}
<g class="layer-maitre">${mImg('m_hello', 'hello')}${mImg('m_gateau', 'gateau', true)}${mImg('m_salut', 'salut')}
  <g class="pose on" data-pose="gateau">${flame(at(m, 471, 412), 16)}</g></g>
<g class="layer-sj">${sjImg('sj_diner', 'diner', true)}${sjImg('sj_bougie', 'bougie')}${sjImg('sj_gateau', 'gateau')}
  <g class="pose" data-pose="bougie">${flame(at(sj, 482, 328), 20)}</g>
  ${flame(at(sj, 617, 433), 9, .6)}</g>
${extras([
  ['plafond', [['r', 0, 0, 440, 45], ['r', 620, 0, 380, 45]]],
  ['rideaux', [['r', 58, 40, 45, 330]]],
  ['fenetre', [['r', 0, 60, 58, 420]]],
  ['portefenetre', [['r', 178, 180, 85, 300]]],
  ['porte', [['r', 265, 200, 120, 70]]],
  ['boiseries', [['r', 392, 130, 38, 200]]],
  ['lampe', [['e', 410, 300, 16, 22]]],
  ['tapis', [['r', 430, 545, 150, 75]]],
  ['chaises', [['r', 910, 420, 90, 180]]],
  ['flute', [eS(515, 395, 22, 60), eS(640, 379, 22, 60)]],
])}
${obj('lustre', [['e', 526, 95, 72, 95]])}
${obj('portrait', [['e', 522, 262, 44, 55]])}
${obj('fleurs', [['r', 488, 315, 97, 85]])}
${obj('console', [['r', 448, 404, 146, 84]])}
${obj('nappe', [rS(352, 440, 800, 611)])}
${obj('maitre', [rM(150, 98, 650, 1187)])}
${obj('gateau', [eM(482, 480, 85, 45)])}
${obj('bougie', [eM(471, 405, 18, 36)])}
${extras([
  ['cheveux', [eS(312, 205, 95, 115)]],
  ['collier', [eS(368, 300, 32, 22)]],
  ['robe', [rS(290, 470, 372, 720)]],
  ['lunettes', [rS(735, 158, 835, 195)]],
  ['montre', [eS(781, 427, 15, 15)]],
  ['costume', [rS(805, 250, 905, 560)]],
  ['chaussures', [rS(420, 715, 520, 790), rS(640, 725, 770, 795)]],
  ['noeud', [eM(430, 258, 30, 15)]],
])}
</svg>`;
};

/* What the code writes into the tourist office, all of it matching Lesson 12's dialogue (viewBox units, from the grid
   snapshot build/snaps/to_grid.jpg). The tours are invented and generic (checked against REVEAL_SCHEDULE.md: no
   activity reveals). The phone number is in 03 53 01 xx xx, a block France reserves for fiction (north-east), so it
   can never be someone's real number. */
function TOURISME_PAINT() {
  const serif = `font-family="'Playfair Display', Georgia, serif"`, sans = 'font-family="Lato, system-ui, sans-serif"';
  // the cork noticeboard (x 600-818, y 175-335): one big programme sheet over the painted scraps, and a booking card
  const row = (y, what, when, price) => `<text x="620" y="${y}" font-size="7.6" font-weight="700">${what}</text>
    <text x="620" y="${y + 9.5}" font-size="6.6">${when}</text><text x="765" y="${y + 9.5}" font-size="7.6" font-weight="700" text-anchor="end" fill="#B0412E">${price}</text>`;
  const board = `<g ${sans} fill="#3E2A1C">
    <rect x="611" y="185" width="162" height="141" fill="#F6F0E2" stroke="#CDBFA3" stroke-width=".8"/>
    <circle cx="692" cy="189" r="2.2" fill="#C0392B"/>
    <text x="692" y="203" font-size="11" text-anchor="middle" ${serif} font-weight="700">Visites guidées</text>
    <line x1="640" y1="208" x2="744" y2="208" stroke="#C0563F" stroke-width=".8"/>
    ${row(222, 'Le village', 'mar. et jeu. 10 h · sam. 15 h', '8 €')}
    ${row(250, 'Les vignes à pied', 'sam. 9 h 30', '12 €')}
    ${row(278, 'Le marché du terroir', 'mer. et sam. matin', 'gratuit')}
    <text x="692" y="313" font-size="6.4" text-anchor="middle" font-style="italic">Réservations : 03 53 01 42 17</text>
  </g>`;
  // the wall clock (centre 707,130): a fresh face over the painted one, at a quarter to four (« quatre heures moins le quart »)
  const ck = { x: 707, y: 130, r: 24 };
  const hand = (deg, len, w) => { const a = (deg - 90) * Math.PI / 180; return `<line x1="${ck.x}" y1="${ck.y}" x2="${(ck.x + len * Math.cos(a)).toFixed(2)}" y2="${(ck.y + len * Math.sin(a)).toFixed(2)}" stroke="#2B2520" stroke-width="${w}" stroke-linecap="round"/>`; };
  const ticks = Array.from({ length: 12 }, (_, i) => { const a = i * 30 * Math.PI / 180, r1 = ck.r - (i % 3 ? 3 : 5), r2 = ck.r - 1; return `<line x1="${(ck.x + r1 * Math.sin(a)).toFixed(2)}" y1="${(ck.y - r1 * Math.cos(a)).toFixed(2)}" x2="${(ck.x + r2 * Math.sin(a)).toFixed(2)}" y2="${(ck.y - r2 * Math.cos(a)).toFixed(2)}" stroke="#2B2520" stroke-width="${i % 3 ? .8 : 1.4}"/>`; }).join('');
  const clock = `<circle cx="${ck.x}" cy="${ck.y}" r="${ck.r}" fill="#F3ECDD"/>${ticks}${hand(112.5, 13, 2.4)}${hand(270, 19, 1.5)}<circle cx="${ck.x}" cy="${ck.y}" r="1.6" fill="#2B2520"/>`;
  // the little sign hanging on the door's glass (x 60-112, y 255-295): the opening hours
  const sign = `<g ${sans} fill="#3E2A1C" text-anchor="middle">
    <text x="86" y="265" font-size="6.2" font-weight="700" ${serif}>Horaires</text>
    <text x="86" y="274" font-size="4.6">du mardi au samedi</text>
    <text x="86" y="282" font-size="5.2" font-weight="700">9 h 30 – 18 h</text>
    <text x="86" y="290" font-size="4.2" font-style="italic" fill="#B0412E">fermé dim. et lun.</text>
  </g>`;
  return board + clock + sign;
}
