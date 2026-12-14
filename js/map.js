/* « La carte » : the trip map (v1.32). Plan: reveal_app/MENU_IDEAS.md §3 and STATUS.md (trip map, 30 Nov + 1 Dec).
   Decisions:
   - a painted base map true to the real geography (an OpenStreetMap trace repainted by Gemini; until then the base
     below is drawn in code from real coordinates, same projection, so pins don't move when the painting arrives)
   - pins open a card: a few lines, getting there (distance + time from our hotel, ALWAYS shown; ≤ ~2 km = we walk,
     drawn as S & J walking; more = the little blue 2CV with its driver), « Ouvrir dans Google Maps »,
     and our 🍾 average from « Notez-le ! »
   - SECRECY: pins live in Firestore (champagneTrip_pins) with an `unlock` date, and a Firestore rule refuses to send a
     pin before its date; a separate open list of teasers (champagneTrip_teasers: a rounded position + date, no name)
     draws gold « ? » pins where something is still to come
   - a second view « De Paris à Reims »: Paris-CDG → Reims by car with a driver (the user, 1 Dec)
   - town plans, the fly-overs (Earth Studio, played on the weekly reveal) and the painted base come later */
'use strict';

const TripMap = (() => {
  const FB = {
    apiKey: 'AIzaSyDPRO3fS8hrhU2Mbe17U9TEgx1IR3ig3T0', authDomain: 'gg-mini-crossword.firebaseapp.com',
    projectId: 'gg-mini-crossword', storageBucket: 'gg-mini-crossword.firebasestorage.app',
    messagingSenderId: '1059859771208', appId: '1:1059859771208:web:43d0f51b589e903a9dcd7d',
  };
  const SDK = 'https://www.gstatic.com/firebasejs/10.13.2/';
  const q = s => document.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const NS = 'http://www.w3.org/2000/svg';

  /* ---------- the two views: bounds in lat/lng, drawn into a viewBox with true proportions ---------- */
  const COS = Math.cos(49.1 * Math.PI / 180);
  const VIEWS = {
    region: { s: 48.915, n: 49.305, w: 3.70, e: 4.30, W: 1000 },     // Reims → Épernay → the Côte des Blancs
    paris: { s: 48.72, n: 49.40, w: 2.20, e: 4.45, W: 1000 },        // Paris-CDG → Reims (room east of Reims for its label)
  };
  for (const v of Object.values(VIEWS)) v.H = Math.round(v.W * (v.n - v.s) / ((v.e - v.w) * COS));
  const P = (v, lat, lng) => [(lng - v.w) / (v.e - v.w) * v.W, (v.n - lat) / (v.n - v.s) * v.H];
  const path = (v, pts) => pts.map(([la, ln], i) => { const [x, y] = P(v, la, ln); return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; }).join('');
  const smooth = (v, pts) => {   // a soft curve through the points (Catmull-Rom → Bézier)
    const p = pts.map(([la, ln]) => P(v, la, ln));
    let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d;
  };

  /* ---------- base images, in EXACTLY the VIEWS projection (reveal_app/tools/map_trace.js draws the trace from
     OpenStreetMap; v1.39: Gemini repainted it as a vintage watercolour map, ART_PROMPTS EE). Map data © OpenStreetMap contributors (ODbL). ---------- */
  const BASE = { region: 'map/region_painted_v2.jpg' };   // v1.121: v2 = the Montagne de Reims wedge filled with forest (tools/map_fill_wedge.ps1)
  // v1.44 (the user chose "hybrid"): a Gemini watercolour wash under each town plan (roofs, parks, water, trees, vines;
  // ART_PROMPTS GG, traced by reveal_app/tools/town_trace.js in exactly the town box); the app inks the real streets on top
  const TOWN_PAINT = { reims: 'map/town_reims_painted.jpg' };
  // v1.45 (the user: "3D painterly would give much more sense of the place, the height, the greenery, the streetscape"):
  // zooming into a town (or showing a route inside it) cross-fades into a painted 3D view from the south. Earth Studio
  // rendered it from a known camera (reveal_app/tools/town_view_esp.js → js/town_views.json), Gemini painted it
  // (ART_PROMPTS GG2), and pins and routes are projected onto it with that same camera.
  // v1.49: v2, tighter (the town fills the frame, no sky); its camera is in js/town_views.json. v1 was reims_view_painted.jpg
  // v1.53: Reims v3, framed on every Reims route (v2: reims_view2_painted.jpg).
  // v1.57 (3 Dec): the Épernay side, three paintings (ART_PROMPTS HH). A route opens in the FIRST view it wholly fits, so
  // the tight ones come first: epernay_town (the centre and the Avenue de Champagne), then epernay (Épernay, Aÿ,
  // Hautvillers and the slope up to Royal Champagne), then cote_blancs (Cramant, Avize, Oger, Le Mesnil: no routes fit it,
  // it's the zoom view). Their cameras AND ground-height grids are in js/town_views.json (tools/town_view_dem.js).
  const TOWN3D = {
    reims: 'map/reims_view3_painted.jpg',
    epernay_town: 'map/epernay_town_view1_painted.jpg',
    epernay: 'map/epernay_view2_painted.jpg',   // v1.59: v2, reframed so Royal Champagne isn't at the top edge (v1: epernay_view1_painted.jpg)
    cote_blancs: 'map/cote_blancs_view1_painted.jpg',
  };
  // zooming in by hand over this ground opens the view (Reims and Épernay use their town-plan boxes instead)
  const ZOOM3D = { cote_blancs: { s: 48.935, n: 48.995, w: 3.975, e: 4.035 } };
  let views3d = null, in3d = null;   // in3d: the town whose 3D view is showing
  // v1.46: « Vol en 3D », Earth Studio fly-overs between two pins (reveal_app/tools/flyover_esp.js → cloud render →
  // reveal_app/video, copied by sync_assets.ps1 from the 'video/…' paths here; loaded only when played). Keyed by the two
  // pin ids, so the button shows only once Firestore has unlocked BOTH ends (a hotel stays hidden until its reveal).
  const PREVIEW = new URLSearchParams(location.search).has('preview');
  const FLIGHTS = [
    { from: 'p11', to: 'p01', video: 'video/fly_01.mp4' },   // the château in its park → orbit round → the cathedral's west front
    // v1.55: one per route from the hotel of the day (reveal_app/tools/flyovers_all.js, 960×540)
    { from: 'p11', to: 'p02', video: 'video/fly_02.mp4' },   // v1.56: on the cathedral model (tools/flyovers_reims.js): Saint-Remi's west front, 18.5 s
    { from: 'p11', to: 'p14', video: 'video/fly_03.mp4' },   // v1.56: the Veuve Clicquot house, 17.5 s
    { from: 'p11', to: 'p15', video: 'video/fly_04.mp4' },   // v1.56: Maison Ruinart's courtyard, 17.5 s
    { from: 'p11', to: 'p16', video: 'video/fly_05.mp4' },   // v1.56: Pommery's entrance, the two blue-roofed towers, 17.5 s
    // v1.70 Moët (p17): fly_06a = the painted hotel opening, the apex turn, then forward ("even": the heading turns at
    // a steady 20°/s at most, mostly in the last 9 s) down onto the Avenue de Champagne, ~15 m above the north pavement
    // looking ESE like the user's photo; it cross-fades into the photo, painted (ART_PROMPTS_v2 II7), which eases in on
    // the Moët gate. 20.9 s.
    { from: 'p13', to: 'p17', video: 'video/fly_06a.mp4',
      ends: { start: 'map/fly_07b_start_photo_painted.jpg', startFrom: [0.2725, 0.4288, 0.5713, 0.5712], startTo: [0.2725, 0.05, 0.5713, 0.5712],
        end: 'map/fly_06a_end_painted.jpg', endFrom: [0, 0, 1, 1], endTo: [0.42, 0.38, 0.58, 0.58], endXfade: 1300, xfade: 1400, riseMs: 2600 } },
    // v1.63 (the user's idea, 3 Dec): painted ends. The flight starts on a tall 3:4 painting of the hotel, the 16:9
    // window slides UP it (a camera rising) and cross-fades into the video's first frame; the video's last frame
    // cross-fades into the TOP of a second painting and the window drifts DOWN to rest (`rest`: 'middle'). Never the
    // whole painting. reveal_app/tools/flyover_paint.js (cameras), ART_PROMPTS_v2.md § II (paintings). 15.5 s video.
    // v1.66 fly_07c (tools/flyover_paint.js v4): a steady rise from frame 0, turning 45° left out over the Marne vista,
    // then across to Hautvillers and back round onto the same end frame; xfade = the cross-fade during the rise (ms)
    { from: 'p13', to: 'p04', video: 'video/fly_07c.mp4',
      // v1.64 (the user: "slide up that image, then transition to google earth view"): the start is their eye-level
      // photo of the hotel above the trees, painted (ART_PROMPTS_v2.md II3; 1024×576). The window opens on the
      // treetops with the hotel's lower edge at the top (their royalchampagneonhillside_start.jpg) and rises to the
      // hotel, forest and sky (their …_riseupthis.jpg) at the SAME zoom, a straight pan up, then cross-fades into the video.
      ends: { start: 'map/fly_07b_start_photo_painted.jpg', startFrom: [0.2725, 0.4288, 0.5713, 0.5712], startTo: [0.2725, 0.05, 0.5713, 0.5712],   // the user: "not zoom out, pan up!"
        end: 'map/fly_07b_end_painted.jpg', rest: 'middle', xfade: 1400 } },
    // v1.68 fly_08h (flyover_paint.js '08h'; v1.67 was fly_08n): the same painted hotel opening, rising twice as fast
    // (the video's rise 1.6 s, the painting's pan 2.6 s; the user: "the rise is still too slow - double that speed that way
    // the crossfade will not be as obvious"), out over the vista, then down onto the knoll in the vines NW of Aÿ (the
    // user's arrow) for a low, oblique look across the village to the Marne; the painting settles only 0.3 of the way
    // down ("camera angle settles on the village with the river"). 14.1 s.
    // v1.69: re-shot as fly_08s with one slow left turn the whole way, the end frame unchanged (the user: "slow down the turn
    // please, it is a bit nauseating" … "the turn should be 1/4 the speed - it can still be moving horizontally while turning";
    // 84°/s at its fastest before, now under 19°/s)
    // v1.70 (the user: "turning while going sideways is a definite recipe for nausea, so at the apex, a slow stationary turn
    // - much more dramatic anyway then the travel across the landscape is forward"): fly_08a = rise, hover and turn left
    // (20°/s at most, 10 s), then forward along a gentle curve onto the same end frame. 24.3 s.
    { from: 'p13', to: 'p05', video: 'video/fly_08a.mp4',
      ends: { start: 'map/fly_07b_start_photo_painted.jpg', startFrom: [0.2725, 0.4288, 0.5713, 0.5712], startTo: [0.2725, 0.05, 0.5713, 0.5712],
        end: 'map/fly_08h_end_painted.jpg', rest: 0.3, xfade: 1400, riseMs: 2600 } },
    // v1.69 fly_09b (flyover_paint.js '09b'): the same painted hotel opening and fast rise, then down to Cramant from the
    // NW, low over the road into the village; the end painting (ART_PROMPTS_v2.md II6) adds the giant bottle monument,
    // which isn't in Google's mesh (the user: "land on the giant bottle"), and settles with the bottle framed. 17.1 s.
    // fly_09s = fly_09b with the same one slow left turn (16.6°/s at its fastest).
    // v1.70: fly_09a, the same apex turn (8.6 s), then forward to the bottle. 24.7 s.
    { from: 'p13', to: 'p06', video: 'video/fly_09a.mp4',
      ends: { start: 'map/fly_07b_start_photo_painted.jpg', startFrom: [0.2725, 0.4288, 0.5713, 0.5712], startTo: [0.2725, 0.05, 0.5713, 0.5712],
        end: 'map/fly_09b_end_painted.jpg', rest: 0.27, xfade: 1400, riseMs: 2600 } },
    // v1.72 Le Mesnil (p07): fly_10a = the painted hotel opening, the apex turn, then forward down the west side of the
    // côte and round in one long left hook (over the hills on the terrain floor) to ~20 m over Rue de l'Église, looking a
    // little up at the sky above the church; it cross-fades into the TOP of the church photo (Wikimedia Commons, public
    // domain), painted (ART_PROMPTS_v2 II9, 3:4), and the window pans down the tower to the portal and the wall. 28.8 s.
    { from: 'p13', to: 'p07', video: 'video/fly_10a.mp4',
      ends: { start: 'map/fly_07b_start_photo_painted.jpg', startFrom: [0.2725, 0.4288, 0.5713, 0.5712], startTo: [0.2725, 0.05, 0.5713, 0.5712],
        end: 'map/fly_10a_end_painted.jpg', endFrom: [0, 0, 1, 0.42], endTo: [0, 0.36, 1, 0.42], endXfade: 1300, xfade: 1400, riseMs: 2600 } },
    // v1.71 Les Avisés (p18): fly_11a = the painted hotel opening, the apex turn (5.4 s), then forward ("even", the bend
    // in the last 13 s) down to ~15 m over the garden SW of the house, looking NE over its roofs; it cross-fades into the
    // TOP of the user's photo, painted (ART_PROMPTS_v2 II8), and the window pans straight down onto the house and lawn. 26.5 s.
    { from: 'p13', to: 'p18', video: 'video/fly_11a.mp4',
      ends: { start: 'map/fly_07b_start_photo_painted.jpg', startFrom: [0.2725, 0.4288, 0.5713, 0.5712], startTo: [0.2725, 0.05, 0.5713, 0.5712],
        end: 'map/fly_11a_end_painted.jpg', endFrom: [0.25, 0, 0.6, 0.6], endTo: [0.25, 0.4, 0.6, 0.6], endXfade: 1300, xfade: 1400, riseMs: 2600 } },
  ];
  const rad = d => d * Math.PI / 180;
  function project3d(c, lat, lng, alt) {   // → [x, y, depth in m] in the c.W × c.H picture (same maths as the tool)
    const M = 111200, mLon = M * Math.cos(rad(c.cam.lat));
    // v1.54: points sit on the street level (c.ground, in Earth Studio's altitude units), not on the aim point's height
    // v1.57: on hilly views, the real ground height of that spot (c.dem grid, bilinear)
    const d = [(lng - c.cam.lon) * mLon, (lat - c.cam.lat) * M, (alt ?? demAt(c.dem, lat, lng) ?? c.ground ?? c.target.alt) - c.cam.alt];
    const t = [(c.target.lon - c.cam.lon) * mLon, (c.target.lat - c.cam.lat) * M, c.target.alt - c.cam.alt];
    const tl = Math.hypot(...t), f = t.map(x => x / tl);
    let r = [f[1], -f[0], 0]; const rl = Math.hypot(...r); r = r.map(x => x / rl);
    const up = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], z = dot(d, f);
    const fpx = (c.H / 2) / Math.tan(rad(c.fovV / 2));
    return [c.W / 2 + fpx * dot(d, r) / z, c.H / 2 - fpx * dot(d, up) / z, z];
  }
  // ground height (Earth Studio altitude) from a view's DEM grid: { s, w, dlat, dlng, nx, ny, h[] row by row from the SW }
  function demAt(g, lat, lng) {
    if (!g) return null;
    const fx = (lng - g.w) / g.dlng, fy = (lat - g.s) / g.dlat;
    if (fx < 0 || fy < 0 || fx > g.nx - 1 || fy > g.ny - 1) return null;
    const i = Math.min(g.nx - 2, Math.floor(fx)), j = Math.min(g.ny - 2, Math.floor(fy)), u = fx - i, t = fy - j;
    const h = (a, b) => g.h[b * g.nx + a];
    return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - t) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * t;
  }
  // v1.53: a route point is drawable on a 3D view if it's in front of the camera and inside the picture (12 px margin)
  const inPic3d = (c, la, ln) => { const [x, y, z] = project3d(c, la, ln); return z > 0 && x > 12 && x < c.W - 12 && y > 12 && y < c.H - 12; };
  const on3d = (c, lat, lng) => { const [x, y, z] = project3d(c, lat, lng); return z > 0 && x > 20 && x < c.W - 20 && y > c.H * 0.12 && y < c.H - 10 ? [x, y, z] : null; };

  /* ---------- geography (approximate real coordinates; public knowledge, nothing secret) ---------- */
  const GEO = {
    marne: [[49.085, 3.70], [49.075, 3.78], [49.068, 3.86], [49.078, 3.92], [49.058, 3.945], [49.046, 3.962], [49.052, 3.99], [49.050, 4.02], [49.040, 4.06], [49.025, 4.10], [49.010, 4.16], [48.995, 4.22], [48.975, 4.30]],
    vesle: [[49.170, 4.30], [49.195, 4.20], [49.220, 4.10], [49.238, 4.060], [49.255, 4.025], [49.270, 3.990], [49.285, 3.930], [49.300, 3.85]],
    forest: [[49.165, 3.86], [49.180, 3.92], [49.185, 3.98], [49.180, 4.05], [49.170, 4.12], [49.150, 4.17], [49.120, 4.17], [49.105, 4.12], [49.100, 4.05], [49.105, 3.98], [49.115, 3.90], [49.135, 3.85]],
    vinesNorth: [[49.205, 3.88], [49.215, 3.98], [49.200, 4.10], [49.185, 4.16], [49.170, 4.14], [49.185, 4.06], [49.190, 3.97], [49.185, 3.89]],
    vinesSouth: [[49.100, 3.86], [49.098, 3.95], [49.095, 4.05], [49.090, 4.12], [49.070, 4.13], [49.065, 4.05], [49.068, 3.97], [49.080, 3.88]],
    vinesMarne: [[49.090, 3.72], [49.092, 3.80], [49.088, 3.86], [49.078, 3.86], [49.075, 3.78], [49.078, 3.72]],
    vinesBlancs: [[49.030, 3.96], [49.010, 3.985], [48.975, 4.005], [48.945, 4.025], [48.925, 4.04], [48.920, 4.015], [48.950, 3.99], [48.985, 3.97], [49.020, 3.945]],
    road: [[49.245, 4.030], [49.215, 4.010], [49.180, 3.995], [49.140, 3.985], [49.105, 3.980], [49.080, 3.978], [49.060, 3.965], [49.046, 3.958]],
    roadBlancs: [[49.040, 3.955], [49.010, 3.985], [48.985, 4.000], [48.970, 4.012], [48.945, 4.025]],
    towns: [
      { n: 'Reims', lat: 49.2583, lng: 4.0317, big: true }, { n: 'Épernay', lat: 49.0400, lng: 3.9590, big: true },
      { n: 'Hautvillers', lat: 49.0800, lng: 3.9440 }, { n: 'Aÿ', lat: 49.0550, lng: 4.0040 }, { n: 'Champillon', lat: 49.0850, lng: 3.9800 },
      { n: 'Verzenay', lat: 49.1580, lng: 4.1470 }, { n: 'Bouzy', lat: 49.0780, lng: 4.1450 }, { n: 'Cramant', lat: 48.9860, lng: 3.9990 },
      { n: 'Avize', lat: 48.9730, lng: 4.0110 }, { n: 'Le Mesnil-sur-Oger', lat: 48.9460, lng: 4.0220 }, { n: 'Rilly-la-Montagne', lat: 49.1660, lng: 4.0450 },
    ],
    paris: [{ n: 'Paris', lat: 48.8566, lng: 2.3522, big: true }, { n: 'Reims', lat: 49.2583, lng: 4.0317, big: true }, { n: 'Château-Thierry', lat: 49.0460, lng: 3.4030 }, { n: 'Épernay', lat: 49.0400, lng: 3.9590 }],
    marneParis: [[48.82, 2.42], [48.86, 2.60], [48.95, 2.85], [48.96, 3.05], [49.02, 3.25], [49.045, 3.40], [49.07, 3.60], [49.075, 3.80], [49.046, 3.962], [49.03, 4.10], [48.98, 4.25]],
    a4: [[49.0097, 2.5479], [48.97, 2.68], [48.94, 2.85], [48.98, 3.10], [49.03, 3.35], [49.06, 3.55], [49.13, 3.75], [49.20, 3.92], [49.235, 4.00], [49.241, 4.047]],
  };

  /* ---------- distances: straight line × a road factor (≈), walking under ~2 km (the user's rule) ---------- */
  const km = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dLa = r(b.lat - a.lat), dLn = r(b.lng - a.lng); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  // v1.50: real street routes (OpenStreetMap routing, seeded by reveal_app/tools/seed_map_pins.js into the pins, each in
  // whichever of its two pins unlocks later): pin.routeC from the town centre, pin.routes[otherId] between a hotel and a pin.
  // { mode, km, min, path } with path an encoded polyline → [[lat, lng], …]
  function decodePath(s) {
    const pts = []; let i = 0, lat = 0, lng = 0;
    while (i < s.length) {
      for (const k of [0, 1]) { let b, sh = 0, r = 0; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32);
        const d = r & 1 ? ~(r >> 1) : r >> 1; if (k) lng += d; else lat += d; }
      pts.push([lat / 1e5, lng / 1e5]);
    }
    return pts;
  }
  function routeOf(from, p) {
    const r = from.id?.startsWith('town-') ? p.routeC : (p.routes?.[from.id] || pins.find(x => x.id === from.id)?.routes?.[p.id]);
    return r?.path ? { mode: r.mode, km: r.km, min: r.min, path: decodePath(r.path), from: r.from, alt: r.alt } : null;
  }
  // the nearest town on the map, for readable Google Maps names ("Le Parc, Reims")
  const townOf = p => GEO.towns.slice().sort((a, b) => km(a, p) - km(b, p))[0]?.n || '';
  // v1.55: pins carry the exact address Google resolves (gq; "Veuve Clicquot, Reims" alone found no place on the phone)
  const gmPlace = x => x.gq ? x.gq : x.id?.startsWith('town-') ? `${x.town}, France` : x.name === townOf(x) ? `${x.name}, France` : `${x.name}, ${townOf(x)}, France`;
  function leg(from, to) {
    const r = routeOf(from, to); if (r) return r;
    const road = km(from, to) * 1.3;
    if (road <= 2.2) return { mode: 'walk', km: road, min: Math.max(3, Math.round(road / 4.5 * 60)) };
    return { mode: 'car', km: road, min: Math.max(5, Math.round(road / 45 * 60 + 3)) };
  }
  const fmtKm = d => d < 1 ? `${Math.round(d * 1000 / 50) * 50} m` : `${d < 10 ? d.toFixed(1).replace('.', ',') : Math.round(d)} km`;
  const fmtMin = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;

  /* ---------- Firebase: pins (date-locked by the rule) + teasers (open, no names) ---------- */
  let fs = null, db = null, pins = [], teasers = [], err = '';
  async function initDb() {   // v1.65: shared with « Cette semaine » (js/week.js)
    if (!db) {
      const [app, f] = await Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore.js')]);
      fs = f;
      const fbApp = app.getApps().find(a => a.name === 'ggchampagne') || app.initializeApp(FB, 'ggchampagne');
      try { db = f.initializeFirestore(fbApp, { localCache: f.persistentLocalCache({ tabManager: f.persistentMultipleTabManager() }) }); }
      catch { db = f.getFirestore(fbApp); }
    }
    return { fs, db };
  }
  async function load() {
    await initDb();
    const now = fs.Timestamp.fromMillis(Date.now() - 120000);   // a little behind the server clock, so the rule accepts the query
    const [ps, ts] = await Promise.allSettled([
      fs.getDocs(fs.query(fs.collection(db, 'champagneTrip_pins'), fs.where('unlock', '<=', now))),
      fs.getDocs(fs.collection(db, 'champagneTrip_teasers')),
    ]);
    pins = ps.status === 'fulfilled' ? ps.value.docs.map(d => ({ id: d.id, ...d.data() })) : [];
    teasers = ts.status === 'fulfilled' ? ts.value.docs.map(d => ({ id: d.id, ...d.data() })) : [];
    err = ps.status === 'rejected' ? (ps.reason.code === 'permission-denied' ? 'rules' : 'offline') : '';
    // v1.51 preview: every pin from the secret preview copy, then shown by the chosen date (applyDate)
    allPins = null; pkeyErr = '';
    if (PREVIEW && pkey) {
      try { allPins = (await fs.getDocs(fs.collection(db, 'champagneTrip_preview', pkey, 'pins'))).docs.map(d => ({ id: d.id, ...d.data() })); if (!allPins.length) pkeyErr = 'empty'; }
      catch (e) { pkeyErr = e.code === 'permission-denied' ? 'key' : 'offline'; }
      applyDate();
    }
  }
  /* ---------- v1.51: the preview date picker (the user: "a by-date system for debugging… so we can both be confident
     things will reveal as planned"). With ?preview, the map loads every pin (secret preview copy) and shows only those
     unlocked by the chosen date; the rest become « ? » teasers, as Steph will see them. Steph's map is unchanged: Firebase
     itself still refuses a pin before its date. ---------- */
  let allPins = null, pkeyErr = '', asOf = Date.now(), pkey = '';
  try { pkey = localStorage.getItem('map.pkey') || ''; } catch {}
  const ms = t => t?.toMillis ? t.toMillis() : +new Date(t);
  const dayOf = t => new Date(t).toISOString().slice(0, 10);
  function applyDate() {
    if (!allPins) return;
    const r = x => Math.round(x / 0.02) * 0.02;   // like the seeded teasers: ~2 km, no name
    pins = allPins.filter(p => ms(p.unlock) <= asOf);
    teasers = allPins.filter(p => ms(p.unlock) > asOf).map(p => ({ id: p.id, lat: r(p.lat), lng: r(p.lng), view: p.view || 'region' }));
  }
  function dateBar() {
    if (!PREVIEW) return null;
    const bar = el('div', 'map-asof');
    if (!pkey || pkeyErr === 'key') {
      bar.innerHTML = `<span>👁 Aperçu · ${pkeyErr === 'key' ? 'wrong key, try again' : 'preview key'}:</span><input type="password" autocomplete="off" aria-label="Preview key"><button class="btn">OK</button>`;
      const inp = bar.querySelector('input');
      const go = async () => { pkey = inp.value.trim(); try { localStorage.setItem('map.pkey', pkey); } catch {} try { await load(); } catch {} draw(); };
      bar.querySelector('button').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
      return bar;
    }
    if (!allPins) { bar.textContent = pkeyErr === 'empty' ? '👁 Preview copy is empty (run the seed script)' : '👁 Preview: loading…'; return bar; }
    const fmt = t => new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    const today = new Date(); today.setHours(23, 59, 0, 0);
    const opts = [{ t: today.getTime(), label: `Aujourd'hui · today (${fmt(today)})` }];
    const byDay = {};
    for (const p of allPins) { const d = dayOf(ms(p.unlock) + 3600000); if (ms(p.unlock) > today.getTime()) (byDay[d] ||= []).push(p.name); }
    for (const d of Object.keys(byDay).sort()) opts.push({ t: +new Date(d + 'T23:59:00+01:00'), label: `${fmt(d + 'T12:00')} · + ${byDay[d].join(', ')}` });
    for (const [d, what] of [['2027-06-18', 'arrivée · trip day 1'], ['2027-06-21', 'Épernay · day 4'], ['2027-06-23', 'tout ouvert · last day']])
      if (!opts.some(o => dayOf(o.t) === d)) opts.push({ t: +new Date(d + 'T23:59:00+02:00'), label: `${fmt(d + 'T12:00')} · ${what}` });
    opts.sort((a, b) => a.t - b.t);
    const near = opts.reduce((best, o) => Math.abs(o.t - asOf) < Math.abs(best.t - asOf) ? o : best, opts[0]);
    bar.innerHTML = `<label>👁 Aperçu au · preview as of <select aria-label="Preview date">${opts.map(o => `<option value="${o.t}"${o === near ? ' selected' : ''}>${esc(o.label)}</option>`).join('')}</select></label>
      <span class="map-asof-n">${pins.length} open · ${allPins.length - pins.length} locked</span>`;
    bar.querySelector('select').onchange = e => { asOf = +e.target.value; applyDate(); sel = null; box = null; in3d = null; draw(); };
    return bar;
  }

  /* ---------- screen ---------- */
  let page = null, view = 'region', sel = null, birdsWas = 0, anim = 0, box = null;   // box: the zoomed viewBox (null = whole map)
  function ensure() { if (page) return; page = el('section', 'screen tripmap'); page.id = 'tripmap'; page.setAttribute('aria-label', 'La carte'); document.body.append(page); }
  async function open(which) {
    ensure();
    if (!page.classList.contains('active') && SFX.birdsGap) { birdsWas = SFX.birdsGap; SFX.birds(false); }
    page.classList.add('active'); requestAnimationFrame(() => page.classList.add('shown'));
    if (which) view = which;
    draw();
    loadTowns();
    try { await load(); } catch { err = 'offline'; }
    draw();
  }
  function close() {
    cancelAnimationFrame(anim);
    document.querySelector('.map-fly .map-fly-x')?.click();   // leaving the map also closes a fly-over
    if (birdsWas) { SFX.birds(true, birdsWas); birdsWas = 0; }
    page.classList.remove('shown'); setTimeout(() => page.classList.remove('active'), 400);
    document.dispatchEvent(new Event('lessonclosed'));
  }
  // our base for "getting there": the hotel we're in on that day (or, before the trip, the first one unlocked)
  // a pin's day on the trip: its own `day`, else from its itemId (d1… = Fri 18 June, d5 = Tue 22 June)
  const tripDay = p => { const dn = /^d(\d)-/.exec(p?.itemId || '')?.[1]; return p?.day || (dn ? `2027-06-${17 + +dn}` : ''); };
  const GROWERS_DAY = '2027-06-22';   // the 2CV with a driver (My Vintage Tour)
  function hub(forPin) {
    const hotels = pins.filter(p => p.kind === 'hotel').sort((a, b) => (a.from || '').localeCompare(b.from || ''));
    if (!hotels.length) {   // before the hotels are revealed: the nearer town centre, so a distance always shows
      if (!forPin) return null;
      const towns = GEO.towns.filter(t => t.big).map(t => ({ id: 'town-' + t.n, town: t.n, name: `the centre of ${t.n}`, lat: t.lat, lng: t.lng }));
      return towns.sort((a, b) => km(a, forPin) - km(b, forPin))[0];
    }
    // the pin's own trip day (its itemId starts d1… = Fri 18 June), else the preview date / today
    const day = tripDay(forPin) || dayOf(asOf);
    return hotels.filter(h => !h.from || h.from <= day).pop() || hotels[0];
  }

  function draw() {
    if (!page) return;
    cancelAnimationFrame(anim);
    const v = VIEWS[view];
    page.innerHTML = '';
    const h = el('header', 'lesson-head', `<button class="round home" aria-label="Menu" title="Menu · back">⌂</button>
      <span class="lesson-title">La carte · <i>${view === 'region' ? 'la Champagne' : 'de Paris à Reims'}</i></span>
      <nav class="lesson-tabs map-tabs"><button data-v="region" class="${view === 'region' ? 'on' : ''}">La région</button><button data-v="paris" class="${view === 'paris' ? 'on' : ''}">✈️ Paris → Reims</button></nav>`);
    h.querySelector('.home').onclick = close;
    h.querySelector('.map-tabs').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { view = b.dataset.v; sel = null; box = null; in3d = null; draw(); } };
    page.append(h);
    const asof = dateBar(); if (asof) page.append(asof);
    const body = el('div', 'map-body');
    const wrap = el('div', 'map-wrap');
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'map-svg');
    setBox(svg, v, box || full(v));
    svg.innerHTML = base(v) + overlays(v);
    const frame = el('div', 'map-frame');   // hugs the map (its exact proportions), so the zoom buttons sit on it
    frame.style.setProperty('--ar', (v.W / v.H).toFixed(4));
    let svg3 = null;
    if (view === 'region' && in3d && views3d?.[in3d]) {   // the painted 3D town view instead of the flat map
      const c = views3d[in3d];
      frame.style.setProperty('--ar', (c.W / c.H).toFixed(4));
      svg3 = document.createElementNS(NS, 'svg');
      svg3.setAttribute('class', 'map-svg map-3d'); svg3.setAttribute('viewBox', `0 0 ${c.W} ${c.H}`);
      svg3.style.setProperty('--k', (1000 / c.W).toFixed(4));   // pins the same size on screen as on the flat map
      svg3.style.setProperty('--pz', pz.toFixed(2));
      svg3.innerHTML = `<image href="${assetUrl('images/' + TOWN3D[in3d])}" width="${c.W}" height="${c.H}" preserveAspectRatio="none"/>
        <text x="${c.W - 14}" y="${c.H - 14}" class="map-credit">Painted from Google Earth · © Google</text>` + overlays(v, c);
      frame.append(svg3);
      const z = el('div', 'map-zoom zoomed', `<button data-z="all" class="all" aria-label="Toute la carte · whole map" title="Toute la carte · whole map">⤢</button>`);
      z.onclick = () => leave3d();
      frame.append(z);
      svg3.addEventListener('click', e => { const g = e.target.closest('[data-pin]'); if (g) { sel = g.dataset.pin; draw(); } });
      svg3.addEventListener('pointerover', e => { const g = e.target.closest('.map-pin'); if (g) fitLabel(svg3, g); });
    } else frame.append(svg);
    wrap.append(frame);
    if (err === 'rules') wrap.append(el('p', 'map-note', '⚙️ The Firestore rule for the map pins hasn\'t been added yet (reveal_app/FIRESTORE_RULES_ratings.md, part 2).'));
    else if (err) wrap.append(el('p', 'map-note', '📶 Offline: showing the map without pins.'));
    if (note3d) { wrap.append(el('p', 'map-note', note3d)); note3d = ''; }
    body.append(wrap);
    const side = el('div', 'map-side');
    body.append(side);
    page.append(body);
    svg.addEventListener('click', e => { if (dragged) { dragged = false; return; } const g = e.target.closest('[data-pin]'); if (g) { sel = g.dataset.pin; draw(); } });
    svg.addEventListener('pointerover', e => { const g = e.target.closest('.map-pin'); if (g) fitLabel(svg, g); });
    if (view === 'region' && !svg3) controls(frame, svg, v);
    card(side, v, svg3 || svg);
  }
  /* ---------- zoom (v1.34, the user: "when I click Saint-Remi the map should zoom into a map of Reims and show the
     route from our hotel"). The viewBox glides to a box around the route; a crisp vector town plan (js/map_towns.json,
     cut from OpenStreetMap by reveal_app/tools/map_towns.js) fades in over the region picture as we zoom;
     pins, labels and lines keep their screen size through the CSS variable --k (the zoom factor). ---------- */
  const full = v => ({ x: 0, y: 0, w: v.W, h: v.H });
  function setBox(svg, v, b) {
    svg.setAttribute('viewBox', `${b.x.toFixed(1)} ${b.y.toFixed(1)} ${b.w.toFixed(1)} ${b.h.toFixed(1)}`);
    const k = v.W / b.w;
    svg.style.setProperty('--k', k.toFixed(3));
    svg.classList.toggle('zoomed', k > 1.6);
    svg.style.setProperty('--town', Math.max(0, Math.min(1, (k - 1.3) / 1.7)).toFixed(2));   // the town plan fades in
  }
  // a box around two places, at least ~2 km across, with the map's own proportions, kept inside the map
  function boxFor(v, a, b) {
    const [x1, y1] = P(v, a.lat, a.lng), [x2, y2] = P(v, b.lat, b.lng);
    const unitsPerKm = v.W / ((v.e - v.w) * 111.32 * COS);
    let w = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1) * v.W / v.H) * 1.6 + unitsPerKm * 0.6;
    w = Math.min(v.W, Math.max(w, unitsPerKm * 2.2));
    const h = w * v.H / v.W, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
    return { x: Math.min(v.W - w, Math.max(0, cx - w / 2)), y: Math.min(v.H - h, Math.max(0, cy - h / 2)), w, h };
  }
  function glide(svg, v, to, then) {
    const from = box || full(v), t0 = performance.now(), D = 1100;
    cancelAnimationFrame(anim);
    const step = t => {
      const k = Math.min(1, (t - t0) / D), e = k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
      const b = { x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e, w: from.w + (to.w - from.w) * e, h: from.h + (to.h - from.h) * e };
      setBox(svg, v, b);
      if (k < 1) anim = requestAnimationFrame(step); else { box = to.w >= v.W - 1 ? null : to; syncControls(svg, v); then && then(); }
    };
    anim = requestAnimationFrame(step);
  }
  /* ---------- zoom by hand (v1.36, the user: "add zoom out once zoomed in"): ＋ － ⤢ on the map, drag to pan,
     pinch on the phone, the wheel on the computer ---------- */
  let dragged = false;
  const MIN_KM = 0.8;   // the closest we go: about 800 m across
  function clampBox(v, b) {
    const unitsPerKm = v.W / ((v.e - v.w) * 111.32 * COS);
    const w = Math.min(v.W, Math.max(b.w, unitsPerKm * MIN_KM)), h = w * v.H / v.W;
    return { x: Math.min(v.W - w, Math.max(0, b.x + (b.w - w) / 2)), y: Math.min(v.H - h, Math.max(0, b.y + (b.h - h) / 2)), w, h };
  }
  // zoom by factor f around a point (in map units); f > 1 zooms in
  function zoomAt(svg, v, f, px, py, smooth) {
    const b = box || full(v), w = b.w / f, h = b.h / f;
    let to = clampBox(v, { x: px - (px - b.x) / f, y: py - (py - b.y) / f, w, h });
    if (to.w >= v.W - 1) to = full(v);
    ensureTown(svg, v, to.w >= v.W - 1 ? null : to);
    const n3 = want3d(v, to, px, py);
    if (n3) { if (smooth) glide(svg, v, to, () => enter3d(n3)); else { setBox(svg, v, to); box = to; enter3d(n3); } return; }
    if (smooth) glide(svg, v, to, () => syncControls(svg, v));
    else { setBox(svg, v, to); box = to.w >= v.W - 1 ? null : to; syncControls(svg, v); }
  }
  // re-fan the pins for the new zoom (v1.46): they spread out when zoomed out and settle back on their spots when zoomed in
  let pz = window.innerWidth < 900 ? 1.5 : 1;   // pin size factor: bigger pins on a small map, so a finger can hit them
  function refreshPins(svg, v) {
    if (in3d || view !== 'region' || !svg.isConnected) return;
    const fw = svg.getBoundingClientRect().width;
    if (fw) { pz = Math.max(1, Math.min(1.8, 480 / fw)); svg.style.setProperty('--pz', pz.toFixed(2)); }
    svg.querySelectorAll('.map-pin').forEach(x => x.remove());
    const t = document.createElementNS(NS, 'g'); t.innerHTML = overlays(v);
    const before = svg.querySelector('.map-mover');
    for (const n of [...t.childNodes]) svg.insertBefore(n, before);
  }
  // v1.61 (the user: "Hautvillers cut off when showing the route to Aÿ"): a pin's name is nudged so it stays well inside
  // the map frame (sideways; under the pin instead of above it at the top edge). Measured on screen, so it works at any zoom.
  function fitLabel(svg, pin) {
    const t = pin.querySelector('text.pin-label'); if (!t) return;
    t.setAttribute('x', 0); t.setAttribute('y', -46);
    const box = (svg.closest('.map-frame') || svg).getBoundingClientRect(), pad = 10;
    let r = t.getBoundingClientRect(); const bw = t.getBBox().width; if (!r.width || !bw) return;
    const s = r.width / bw;   // screen px per label unit
    if (r.top < box.top + pad) { t.setAttribute('y', 14); r = t.getBoundingClientRect(); }
    const dx = r.left < box.left + pad ? box.left + pad - r.left : r.right > box.right - pad ? box.right - pad - r.right : 0;
    if (dx) t.setAttribute('x', (dx / s).toFixed(1));
  }
  const fitLabels = svg => svg.querySelectorAll('.map-pin.on').forEach(g => fitLabel(svg, g));
  function syncControls(svg, v) {
    refreshPins(svg, v);
    fitLabels(svg);
    const c = svg.parentNode?.querySelector('.map-zoom');
    if (c) c.classList.toggle('zoomed', !!box);
    svg.style.touchAction = box ? 'none' : 'pan-y';   // zoomed: our fingers pan the map; whole map: the page scrolls
  }
  function controls(wrap, svg, v) {
    const c = el('div', 'map-zoom', `<button data-z="in" aria-label="Zoom avant · zoom in" title="Zoom avant · zoom in">＋</button>
      <button data-z="out" aria-label="Zoom arrière · zoom out" title="Zoom arrière · zoom out">－</button>
      <button data-z="all" class="all" aria-label="Toute la carte · whole map" title="Toute la carte · whole map">⤢</button>`);
    c.onclick = e => {
      const z = e.target.closest('[data-z]')?.dataset.z; if (!z) return;
      const b = box || full(v), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      svg.querySelectorAll('.map-leg-path, .map-mover').forEach(x => z === 'all' && x.remove());
      if (z === 'in') zoomAt(svg, v, 2, cx, cy, true);
      else if (z === 'out') zoomAt(svg, v, 0.5, cx, cy, true);
      else { ensureTown(svg, v, null); glide(svg, v, full(v), () => syncControls(svg, v)); }
    };
    wrap.append(c);
    syncControls(svg, v);
    // map units under a screen point
    const at = (cx, cy) => { const r = svg.getBoundingClientRect(), b = box || full(v); return [b.x + (cx - r.left) / r.width * b.w, b.y + (cy - r.top) / r.height * b.h]; };
    svg.addEventListener('wheel', e => { e.preventDefault(); const [x, y] = at(e.clientX, e.clientY); zoomAt(svg, v, e.deltaY < 0 ? 1.25 : 0.8, x, y, false); }, { passive: false });
    const pts = new Map(); let start = null;
    svg.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); start = null; dragged = false; });
    svg.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      const r = svg.getBoundingClientRect();
      if (pts.size === 2) {   // pinch
        const [a, b2] = [...pts.values()], d = Math.hypot(a[0] - b2[0], a[1] - b2[1]);
        if (start) { const [x, y] = at((a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2); zoomAt(svg, v, d / start, x, y, false); dragged = true; }
        start = d;
      } else if (pts.size === 1 && box) {   // pan while zoomed
        const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
        if (Math.abs(dx) + Math.abs(dy) > 0) {
          if (Math.abs(dx) + Math.abs(dy) > 2) dragged = true;
          const b = box, k = b.w / r.width;
          box = clampBox(v, { x: b.x - dx * k, y: b.y - dy * k, w: b.w, h: b.h });
          setBox(svg, v, box); ensureTown(svg, v, box);
        }
      }
    });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) start = null; };
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up); svg.addEventListener('pointerleave', up);
  }

  let towns = null;
  async function loadTowns() {
    if (!views3d) try { views3d = await (await fetch('js/town_views.json?v=1.60')).json(); } catch { views3d = {}; }
    for (const n of Object.keys(TOWN3D)) if (views3d[n]) paint3d(n);   // v1.60: fetch the paintings now, so they're ready
    if (towns) return;
    try { towns = await (await fetch('js/map_towns.json')).json(); if (page?.classList.contains('active') && box) draw(); } catch { towns = {}; }
  }
  // v1.45: into / out of a town's painted 3D view (a cross-fade, see .map-3d in style.css)
  // v1.60 (the user: the flat map flashed before the painting): each painting is loaded and decoded before we switch,
  // and a painting that can't load gives a short message and the flat map (failed3d), never a half-drawn view
  const loaded3d = {}, failed3d = new Set();
  let note3d = '';
  function paint3d(name) {
    if (!loaded3d[name]) { const i = new Image(); i.src = assetUrl('images/' + TOWN3D[name]); loaded3d[name] = i.decode().then(() => true, () => false); }
    return loaded3d[name];
  }
  async function enter3d(name) {
    if (!views3d?.[name]) return;
    const forSel = sel, ok = await paint3d(name);
    if (sel !== forSel) return;   // she tapped something else while it loaded
    if (!ok) {
      failed3d.add(name);
      note3d = '⚠️ La vue 3D n\'a pas pu se charger · the 3D view didn\'t load, so here is the flat map.';
      draw(); return;
    }
    in3d = name; draw();
  }
  function leave3d() {
    const name = in3d; in3d = null; draw();
    const svg = page.querySelector('.map-svg'), v = VIEWS[view];
    if (!svg || !box) return;
    ensureTown(svg, v, null); glide(svg, v, full(v), () => syncControls(svg, v));
  }
  // zooming in by hand far enough over a town with a 3D view switches to it
  // (the town under the frame's centre, or under the point she's zooming towards)
  const want3d = (v, b, px, py) => {
    if (!b || b.w > v.W / 2.4) return null;
    const pt = px != null ? { x: px, y: py, w: 0, h: 0 } : null;
    // v1.57: plain ground boxes too (the Côte des Blancs has no town plan); the point she zooms towards wins over the
    // frame's centre (zooming onto Cramant left the centre still inside Épernay's box)
    const inZ = q => q && Object.keys(ZOOM3D).find(k => { const z = ZOOM3D[k], [x1, y1] = P(v, z.n, z.w), [x2, y2] = P(v, z.s, z.e), cx = q.x + q.w / 2, cy = q.y + q.h / 2; return cx >= x1 && cx <= x2 && cy >= y1 && cy <= y2; });
    const n = (pt && (inZ(pt) || townAt(v, pt))) || inZ(b) || townAt(v, b);
    return n && TOWN3D[n] && views3d?.[n] && !failed3d.has(n) ? n : null;
  };
  // only the town we're zooming into is drawn, and only while zoomed (thousands of streets: kept off the whole-map view
  // so phones stay smooth)
  function townAt(v, b) {
    if (!towns || !b) return null;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    return Object.keys(towns).find(n => { const t = towns[n].box, [x1, y1] = P(v, t.n, t.w), [x2, y2] = P(v, t.s, t.e); return cx >= x1 && cx <= x2 && cy >= y1 && cy <= y2; }) || null;
  }
  function townLayer(v, name) {
    const t = name && towns?.[name];
    if (!t) return '';
    const d = pts => pts.map(([la, ln], i) => { const [x, y] = P(v, la, ln); return `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`; }).join('');
    const ORDER = [['built', 'fill'], ['park', 'fill'], ['wood', 'fill'], ['vine', 'fill'], ['water', 'fill'], ['canal', 'line'], ['river', 'line'], ['rail', 'line'],
      ['street', 'line'], ['pedestrian', 'line'], ['tertiary', 'line'], ['secondary', 'line'], ['primary', 'line'], ['motorway', 'line']];
    const [bx1, by1] = P(v, t.box.n, t.box.w), [bx2, by2] = P(v, t.box.s, t.box.e);
    const paint = TOWN_PAINT[name];
    let s = `<g class="map-townplan${paint ? ' painted' : ''}" data-town="${name}"><rect x="${bx1}" y="${by1}" width="${bx2 - bx1}" height="${by2 - by1}" class="tp-paper"/>`;
    if (paint) s += `<image href="${assetUrl('images/' + paint)}" x="${bx1}" y="${by1}" width="${bx2 - bx1}" height="${by2 - by1}" preserveAspectRatio="none"/>`;
    // one combined path per kind (≈14 per town instead of thousands): far lighter to redraw while gliding.
    // Painted towns: the wash already has the land and water, so only the streets are drawn, each with a brown ink edge
    const PAINTED = new Set(['built', 'park', 'wood', 'vine', 'water', 'canal', 'river', 'rail']);
    const kinds = ORDER.filter(([k]) => !(paint && PAINTED.has(k)));
    const all = k => (t.layers[k] || []).map(g => d(g) + (ORDER.find(o => o[0] === k)[1] === 'fill' ? 'Z' : '')).join('');
    if (paint) for (const [k] of kinds) { const a = all(k); if (a) s += `<path d="${a}" class="tp-ink tp-ink-${k}"/>`; }
    for (const [k] of kinds) { const a = all(k); if (a) s += `<path d="${a}" class="tp-${k}"/>`; }
    return s + '</g>';
  }
  function ensureTown(svg, v, b) {   // before gliding in: put that town's plan just above the region picture
    const name = townAt(v, b);
    svg.querySelectorAll('.map-townplan').forEach(g => { if (g.dataset.town !== name) g.remove(); });
    if (!name || svg.querySelector(`.map-townplan[data-town="${name}"]`)) return;
    const img = svg.querySelector('image');
    if (img) img.insertAdjacentHTML('afterend', townLayer(v, name));
  }

  function base(v) {
    const r = view === 'region';
    const towns = r ? GEO.towns : GEO.paris;
    return `<defs>
        <pattern id="vines" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width="9" height="9" fill="#cfe0a6"/><line x1="0" y1="0" x2="0" y2="9" stroke="#8fae5c" stroke-width="3"/></pattern>
        <radialGradient id="paper" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="#f7efdc"/><stop offset="1" stop-color="#e6d6b0"/></radialGradient>
        <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>
      </defs>
      <rect width="${v.W}" height="${v.H}" fill="url(#paper)"/>
      ${r ? `<image href="${assetUrl('images/' + BASE.region)}" width="${v.W}" height="${v.H}" preserveAspectRatio="none"/>
        ${box ? townLayer(v, townAt(v, box)) : ''}
        <text x="${v.W - 8}" y="${v.H - 8}" class="map-credit">© OpenStreetMap contributors</text>
        <text ${xy(v, 49.062, 3.80)} class="map-rlabel">la Marne</text><text ${xy(v, 49.140, 3.96)} class="map-flabel">Montagne de Reims</text><text ${xy(v, 48.955, 3.955)} class="map-flabel" transform="rotate(-62 ${P(v, 48.955, 3.955).join(' ')})">Côte des Blancs</text>`
        : `<path d="${smooth(v, GEO.marneParis)}" class="map-river"/><path d="${smooth(v, GEO.a4)}" class="map-road wide"/>
        <text ${xy(v, 48.93, 3.02)} class="map-rlabel">la Marne</text><text ${xy(v, 49.12, 3.38)} class="map-flabel">A4 · l'autoroute de l'Est</text>`}
      ${towns.map(t => { const [x, y] = P(v, t.lat, t.lng); return `<g class="map-town${t.big ? ' big' : ''}"><circle cx="${x}" cy="${y}" r="${t.big ? 12 : 7}"/><text x="${x + (t.big ? 18 : 12)}" y="${y + (t.big ? 15 : 9)}">${t.n}</text></g>`; }).join('')}
      <g class="map-rose" transform="translate(${v.W - 80} ${v.H - 100}) scale(1.6)"><circle r="26"/><path d="M0,-24 L6,0 L0,24 L-6,0Z"/><text y="-30">N</text></g>
      ${scaleBar(v)}`;
  }
  const xy = (v, la, ln) => { const [x, y] = P(v, la, ln); return `x="${x.toFixed(0)}" y="${y.toFixed(0)}"`; };
  function scaleBar(v) {
    const kmPer = (v.e - v.w) * 111.32 * COS / v.W, len = view === 'region' ? 5 : 20, px = len / kmPer;
    return `<g class="map-scale" transform="translate(30 ${v.H - 30})"><line x2="${px}"/><line y1="-5" y2="5"/><line x1="${px}" x2="${px}" y1="-5" y2="5"/><text x="${px / 2}" y="-9">${len} km</text></g>`;
  }
  // c: a 3D town camera (v1.45): pins go where that camera sees them, and only those in its picture
  function overlays(v, c) {
    const r = view === 'region', have = new Set(pins.map(p => p.id));
    const inView = p => p.lat >= v.s && p.lat <= v.n && p.lng >= v.w && p.lng <= v.e && (r ? p.view !== 'paris' : p.view === 'paris')
      && (!c || on3d(c, p.lat, p.lng));
    const at = p => c ? project3d(c, p.lat, p.lng) : P(v, p.lat, p.lng);
    let s = '';
    if (!r) {   // the drive from CDG
      const cdg = pins.find(p => p.kind === 'airport');   // (v1.51: the CDG pin is p10, kind 'airport')
      // v1.78 (the user, ROLLOUT_PLAN week 0): the route shows from the start; only the car (it drives along
      // #route-paris when the ✈ pin is tapped) waits for the CDG pin to uncork
      s += cdg ? `<path d="${smooth(v, GEO.a4)}" class="map-route" id="route-paris"/>` : `<path d="${smooth(v, GEO.a4)}" class="map-route paris-road"/>`;
    }
    const items = [], spots = new Set();   // teasers are rounded to ~2 km, so several share a spot: one « ? » each
    for (const t of teasers) {
      if (have.has(t.id) || !inView({ ...t, view: t.view })) continue;
      const [x, y] = at(t), key = `${Math.round(x)},${Math.round(y)}`;
      if (spots.has(key)) continue; spots.add(key);
      items.push({ x, y, tease: true });
    }
    for (const p of pins.filter(inView)) { const [x, y] = at(p); items.push({ x, y, p }); }
    // v1.46 (the user: "separate the pins a bit more so each is clickable on its own"): pins that would overlap at this
    // zoom fan out to free spots nearby, with a thin line and a dot back to their true place. Offsets are in the pin's
    // own units (scaled with it), so the fan keeps its size on screen; it's worked out again at every redraw.
    const kk = c ? 1000 / c.W : v.W / (box || full(v)).w, unit = 2.2 * pz / kk;   // map units per pin unit
    const FAN = [[0, 0], [28, -4], [-28, -4], [28, 30], [-28, 30], [0, 40], [14, -38], [-14, -38], [52, 14], [-52, 14], [50, -24], [-50, -24], [0, -54], [56, 44], [-56, 44]];
    const placed = [], fb = c ? { x: 0, y: 0, w: c.W, h: c.H } : (box || full(v));
    const inside = (x, y) => x - 12 >= fb.x / unit && x + 12 <= (fb.x + fb.w) / unit && y - 38 >= fb.y / unit && y + 2 <= (fb.y + fb.h) / unit;
    items.sort((a, b) => (a.tease - b.tease) || (a.p?.id === sel ? -1 : b.p?.id === sel ? 1 : 0) || (c ? a.y - b.y : 0));
    for (const it of items) {
      const lx = it.x / unit, ly = it.y / unit;   // in pin units
      const free = ([dx, dy]) => placed.every(([qx, qy]) => Math.hypot(lx + dx - qx, ly + dy - qy) >= 26);
      it.off = FAN.find(o => free(o) && inside(lx + o[0], ly + o[1])) || FAN.find(free) || FAN[0];
      placed.push([lx + it.off[0], ly + it.off[1]]);
    }
    const PIN = 'M0,0 C-9,-14 -11,-20 -11,-25 A11,11 0 1 1 11,-25 C11,-20 9,-14 0,0Z';
    // far pins first in 3D (nearer ones, lower in the picture, sit on top); the chosen pin always on top
    items.sort((a, b) => (c ? a.y - b.y : 0) || ((a.p?.id === sel) - (b.p?.id === sel)));
    for (const it of items) {
      const [dx, dy] = it.off, moved = dx || dy;
      const lead = moved ? `<line x2="${dx}" y2="${dy}" class="lead"/><circle r="2.2" class="spot"/>` : '';
      const inner = (body) => `<g>${lead}<g transform="translate(${dx} ${dy})">${body}</g></g>`;
      // v1.53 (the user: "each pin should indicate the item on hover"): a name label shows on hover (+ a <title> tooltip)
      const label = t => `<title>${esc(t)}</title><text class="pin-label" y="-46">${esc(t)}</text>`;
      // v1.78 (the user, ROLLOUT_PLAN week 0): a place still to be revealed is a corked bottle (Bottle.corked's picture),
      // not a « ? »: "Pins uncorked soon!"
      if (it.tease) { s += `<g class="map-pin tease" transform="translate(${it.x} ${it.y})">${inner(`<ellipse class="tease-shadow" rx="8" ry="2"/><image href="${assetUrl('images/props/bottle_corked.png')}" x="-6" y="-37" width="12" height="37"/>${label('Pins uncorked soon! · bientôt débouché')}`)}</g>`; continue; }
      const p = it.p, avg = window.Ratings && p.itemId ? Ratings.average(p.itemId) : 0;
      s += `<g class="map-pin ${p.kind}${sel === p.id ? ' on' : ''}" data-pin="${esc(p.id)}" transform="translate(${it.x} ${it.y})">${inner(`<path d="${PIN}"/><text y="-20">${ICON[p.kind] || '•'}</text>${avg ? `<text class="avg" y="-42">🍾${(Math.round(avg * 2) / 2).toString().replace('.', ',')}</text>` : ''}${label(p.name)}<circle r="14" cy="-20" class="hit"/>`)}</g>`;
    }
    return s;
  }
  const ICON = { hotel: '🏰', house: '🍾', restaurant: '🍽', sight: '⛪', airport: '✈', village: '🍇', activity: '✨' };

  function card(side, v, svg) {
    const p = pins.find(x => x.id === sel);
    if (!p) {
      side.append(el('div', 'map-intro', view === 'region'
        ? `<h2>La Champagne</h2><p>Tap a pin to see what it is and how we get there. Each <b>corked bottle</b> is a place still to be revealed: pins uncorked soon! 🍾</p>`
        : `<h2>De Paris à Reims</h2><p>${pins.find(x => x.kind === 'airport') ? 'Tap the ✈ to see the drive from the airport.' : 'From the airport to Reims along the A4. How we get there uncorks soon… 🍾'}</p>`));
      side.append(finePrint());
      return;
    }
    const c = el('div', 'map-card');
    c.append(el('h2', '', `${ICON[p.kind] || ''} ${esc(p.name)}`));
    if (p.blurb) c.append(el('p', 'map-blurb', esc(p.blurb)));
    if (p.fr) c.append(el('p', 'map-fr', `« ${esc(p.fr)} »`));
    let lg = null, from = null;
    // v1.62 (the user, 3 Dec): a little picture spans the two lines: S & J in the 2CV = a drive, S & J walking = a walk
    // (the cathedral shows both). "Our 2CV and its driver" only on the growers' Tuesday (22 June); other drives are
    // just "by car" (mostly a taxi).
    const PIC = { car: 'map/leg_car.png', walk: 'map/leg_walk.png' };
    const legBox = (modes, html) => el('div', 'map-leg', `<span class="leg-pics">${modes.map(m => `<img src="${assetUrl('images/' + PIC[m])}" alt="${m === 'walk' ? 'on foot' : 'by car'}" class="leg-${m}">`).join('')}</span><span class="leg-txt">${html}</span>`);
    if (p.kind === 'airport') {
      lg = { mode: 'driver', km: p.km || 145, min: p.min || 90 };
      c.append(legBox(['car'], `<b>Paris-CDG → Reims</b><br>≈ ${fmtKm(lg.km)} · ≈ ${fmtMin(lg.min)} by car, with our driver`));
    } else if ((from = hub(p)) && from.id !== p.id) {
      lg = leg(from, p);
      const byCar = tripDay(p) === GROWERS_DAY ? 'by car (our 2CV and its driver)' : 'by car';
      const how = l => `${fmtMin(l.min)} ${l.mode === 'walk' ? 'on foot' : byCar}`;
      const walkFirst = [lg, lg.alt].filter(Boolean).sort((a, b) => (b.mode === 'walk') - (a.mode === 'walk'));
      c.append(legBox(walkFirst.map(l => l.mode === 'walk' ? 'walk' : 'car'),
        `<b>From ${esc(from.name)}</b><br>≈ ${fmtKm(walkFirst[0].km)} · ≈ ${walkFirst.map(how).join('<br>or ')}`));
    }
    const avg = window.Ratings && p.itemId ? Ratings.average(p.itemId) : 0;
    if (avg) c.append(el('p', 'map-avg', `Our rating: 🍾 ${(Math.round(avg * 2) / 2).toString().replace('.', ',')} / 5`));
    const btns = el('div', 'map-btns');
    // v1.57: no « Montrer le chemin » button: the route draws itself when the card opens (the user: redundant clutter)
    // v1.55: the flight that matches this card's route (from the hotel of the day to this place)
    const fl = FLIGHTS.find(f => f.to === p.id && f.from === from?.id && pins.some(x => x.id === f.from) && pins.some(x => x.id === f.to));
    if (fl) { const b = el('button', 'btn fly', '🎥 Vol en 3D · fly there'); b.onclick = () => fly(fl); btns.append(b); }
    const gm = el('a', 'btn ghost', '📍 Ouvrir dans Google Maps');
    gm.href = from && p.kind !== 'airport'
      // v1.50: names, not bare coordinates, so Google shows "Domaine Les Crayères → Reims Cathedral" (the coordinate
      // origin read as "rue Robespierre"); from the hotel of that day once it's unlocked, else the town centre
      ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(gmPlace(from))}&destination=${encodeURIComponent(gmPlace(p))}&travelmode=${lg?.mode === 'walk' ? 'walking' : 'driving'}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(gmPlace(p))}`;
    gm.target = '_blank'; gm.rel = 'noopener';
    btns.append(gm);
    const back = el('button', 'link-btn', '← Toute la carte · whole map');
    back.onclick = () => { svg.querySelectorAll('.map-leg-path, .map-mover').forEach(x => x.remove()); sel = null; if (in3d) leave3d(); else glide(svg, v, full(v), draw); };
    c.append(btns, back);
    side.append(c, finePrint());
    if (!lg) return;
    // v1.53: a route goes on the 3D view only if ALL of it stays inside the picture (else it would be cut off: the user)
    const inPic = inPic3d;
    const fits = c => on3d(c, p.lat, p.lng) && on3d(c, from.lat, from.lng) && (!lg.path || lg.path.every(([la, ln]) => inPic(c, la, ln)));
    // v1.70 (the user: "clicking cramant does not zoom into the closer map, it is the old animation of the blue car on the
    // regional map"): a route that fits NO 3D view (the hotel → the Côte des Blancs) opens the view its destination is in,
    // and the route is drawn from where the road comes into the picture (showRoute)
    const views = () => views3d ? Object.keys(TOWN3D).filter(n => views3d[n] && !failed3d.has(n)) : [];
    const noFit = () => !!from && !views().some(n => fits(views3d[n]));
    if (in3d) { if (views3d[in3d] && (fits(views3d[in3d]) || (noFit() && on3d(views3d[in3d], p.lat, p.lng)))) showRoute(svg, v, p, from, lg);
      else { in3d = null; draw(); } return; }
    // v1.45: a trip inside a town with a 3D view (both ends in its picture): cross-fade into it and drive it there
    const t3 = view === 'region' && views3d && ((lg.km < 15 && views().find(n => fits(views3d[n])))
      || (noFit() && views().find(n => on3d(views3d[n], p.lat, p.lng))));
    // v1.60: straight into the painting (no flat zoom first: the user saw the old map flash). box is set without a glide,
    // so « Toute la carte » still glides out from around the route
    if (t3) { box = boxFor(v, from, p); enter3d(t3); return; }
    // zoom in on short trips (anything within a town or two), then draw the route at that scale
    if (view === 'region' && lg.km < 15) { const to = boxFor(v, from, p); ensureTown(svg, v, to); glide(svg, v, to, () => showRoute(svg, v, p, from, lg)); }
    else if (box && view === 'region') glide(svg, v, full(v), () => showRoute(svg, v, p, from, lg));
    else showRoute(svg, v, p, from, lg);
  }
  // the fly-over plays over the map: tap to pause, ✕ / Esc to close, ↻ at the end (silent; Earth Studio's credit is in the picture)
  function fly(fl) {
    const a = pins.find(x => x.id === fl.from), b = pins.find(x => x.id === fl.to);
    document.querySelector('.map-fly')?.remove();   // on <body>, so a redraw of the map can't wipe it
    const o = el('div', 'map-fly', `<div class="map-fly-box"><video playsinline muted preload="auto"></video>
      <button class="round map-fly-x" aria-label="Fermer · close" title="Fermer · close">✕</button>
      <button class="btn map-fly-again" hidden>↻ Revoir · replay</button></div>
      <p class="map-fly-cap">🎥 ${esc(a?.name || '…')} → ${esc(b?.name || '…')}</p>`);
    document.body.append(o); requestAnimationFrame(() => o.classList.add('shown'));
    const vid = o.querySelector('video'), again = o.querySelector('.map-fly-again');
    vid.muted = true; vid.setAttribute('playsinline', ''); vid.src = assetUrl(fl.video);
    let dead = false, run = 0;
    vid.onclick = () => vid.paused ? vid.play().catch(() => {}) : vid.pause();
    if (!fl.ends) {
      const go = () => { again.hidden = true; vid.currentTime = 0; vid.play().catch(() => {}); };
      vid.addEventListener('canplay', () => vid.play().catch(() => {}), { once: true });
      vid.onended = () => { again.hidden = false; };
      again.onclick = go;
    } else {
      // v1.63 painted ends. A 3:4 painting in a 16:9 box is 2.37× as tall: its top window is translateY 0, its bottom
      // window −57.8 % (of its own height), the middle −28.9 %. The video holds 1 s at the start and 1.5 s at the end,
      // so both cross-fades happen over still frames.
      const H = 1 - (9 / 16) / (4 / 3), Y = { top: 0, middle: -H / 2 * 100, bottom: -H * 100 };
      const box = o.querySelector('.map-fly-box');
      const pic = src => { const i = el('img', 'map-fly-paint'); i.alt = ''; i.src = assetUrl('images/' + src); box.insertBefore(i, vid.nextSibling); return i; };
      const p0 = pic(fl.ends.start), p1 = pic(fl.ends.end);
      const at = (i, y) => { i.style.transform = `translateY(${y}%)`; };
      // v1.64: a start given as two 16:9 rectangles [x, y, w, h] (fractions of the picture) pans and zooms from one to
      // the other (the user's eye-level photo, painted: from the treetops up to the hotel); else the 3:4 slide above
      const S0 = fl.ends.startFrom, S1 = fl.ends.startTo;
      const rect = r => `scale(${(1 / r[2]).toFixed(4)}) translate(${(-r[0] * 100).toFixed(2)}%, ${(-r[1] * 100).toFixed(2)}%)`;
      if (S0) p0.style.transformOrigin = '0 0';
      // v1.70: a 16:9 END painting given as two rectangles (endFrom → endTo) pushes in after the cross-fade (Moët: the
      // user's aerial photo of the Avenue de Champagne, painted, easing in towards the gate) instead of the 3:4 settle
      const E0 = fl.ends.endFrom, E1 = fl.ends.endTo;
      if (E0) p1.style.transformOrigin = '0 0';
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const anim = (i, kf, ms, ease = 'ease-in-out') => i.animate(kf, { duration: ms, easing: ease, fill: 'forwards' }).finished.catch(() => {});
      const ready = new Promise(r => vid.readyState >= 3 ? r() : vid.addEventListener('canplay', r, { once: true }));
      async function go() {
        const me = ++run, live = () => !dead && me === run;
        again.hidden = true; vid.pause(); vid.currentTime = 0;
        p0.getAnimations().forEach(a => a.cancel()); p1.getAnimations().forEach(a => a.cancel());
        if (S0) p0.style.transform = rect(S0); else at(p0, Y.bottom);
        p0.style.opacity = 1; if (E0) p1.style.transform = rect(E0); else at(p1, Y.top); p1.style.opacity = 0;
        await Promise.all([p0.decode().catch(() => {}), p1.decode().catch(() => {})]); if (!live()) return;
        await wait(900); if (!live()) return;
        const rise = S0 ? [{ transform: rect(S0) }, { transform: rect(S1) }] : [{ transform: `translateY(${Y.bottom}%)` }, { transform: `translateY(${Y.top}%)` }];
        const XF = fl.ends.xfade;
        if (XF) {
          // v1.66 (the user: "a crossfade while the camera is still moving upwards, so the viewer gets the feeling of going
          // up at all times"): the painting rises at full speed at its end (ease-in), and the video, which rises from its
          // first frame (no hold), starts XF/2 before the painting stops and cross-fades in over XF while both still rise
          // v1.68: ends.riseMs per flight (the user, on fly_08n: "the rise is still too slow - double that speed")
          const RM = fl.ends.riseMs || 5200;
          anim(p0, rise, RM, 'cubic-bezier(.42,0,1,1)');
          await wait(RM - XF / 2); await ready; if (!live()) return;
          vid.play().catch(() => {});
          await anim(p0, [{ opacity: 1 }, { opacity: 0 }], XF, 'linear'); if (!live()) return;
        } else {
          await anim(p0, rise, 5200); if (!live()) return;
          await ready; if (!live()) return;
          vid.play().catch(() => {});
          await anim(p0, [{ opacity: 1 }, { opacity: 0 }], 800, 'linear'); if (!live()) return;
        }
        // the landing: watch for the last 1.3 s of the video (its end hold)
        await new Promise(r => { const t = () => { if (!live() || vid.ended || vid.currentTime >= vid.duration - 1.3) { vid.removeEventListener('timeupdate', t); r(); } }; vid.addEventListener('timeupdate', t); t(); });
        if (!live()) return;
        // (v1.70 endXfade: longer where the painting is the user's photo and only roughly matches the last frame)
        await anim(p1, [{ opacity: 0 }, { opacity: 1 }], fl.ends.endXfade || 800, 'linear'); if (!live()) return;
        vid.pause();
        // v1.68: rest may be a number, the fraction of the way from the top window to the bottom one (0.3 = a gentle settle)
        const R = fl.ends.rest ?? 'middle', yRest = typeof R === 'number' ? -H * R * 100 : Y[R];
        if (E0) await anim(p1, [{ transform: rect(E0) }, { transform: rect(E1) }], 7000, 'cubic-bezier(.45,0,.25,1)');
        else await anim(p1, [{ transform: `translateY(${Y.top}%)` }, { transform: `translateY(${yRest}%)` }], 6000, 'cubic-bezier(.45,0,.25,1)');
        if (live()) again.hidden = false;
      }
      again.onclick = go; go();
    }
    const shut = () => { dead = true; vid.pause(); document.removeEventListener('keydown', esc_); o.classList.remove('shown'); setTimeout(() => o.remove(), 300); };
    const esc_ = e => { if (e.key === 'Escape') shut(); };
    o.querySelector('.map-fly-x').onclick = shut;
    o.onclick = e => { if (e.target === o) shut(); };
    document.addEventListener('keydown', esc_);
  }
  const finePrint = () => el('p', 'fine-print', '* Not all items here are in the final itinerary, please consult your trip coordinator for details.');

  // a dotted gold line that draws itself, with S & J walking or the 2CV driving along it
  function showRoute(svg, v, p, from, lg) {
    cancelAnimationFrame(anim);
    svg.querySelectorAll('.map-leg-path, .map-mover').forEach(x => x.remove());
    let line, depth = null;   // (depth: left from v1.45; the 3D view no longer has a mover)
    const c3 = in3d && views3d?.[in3d];
    if (p.kind === 'airport') line = svg.querySelector('#route-paris');
    else if (c3) {   // v1.45: the same gentle bend, laid on the ground and seen through the 3D camera
      const mLon = 111200 * Math.cos(rad(from.lat)), M = 111200;
      const a = [from.lng * mLon, from.lat * M], b = [p.lng * mLon, p.lat * M];
      const m = [(a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.15, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.15];
      let ll = [];
      if (lg.path) ll = lg.path;   // v1.50: the real streets
      else for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t;
        const e = u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], n = u * u * a[1] + 2 * u * t * m[1] + t * t * b[1];
        ll.push([n / M, e / mLon]); }
      // v1.70 (the user: "go to the zoomed map and draw the route from the edge of the map where we would be coming from
      // when driving from the hotel"): a route that starts outside the picture is drawn from where the road comes into
      // it (the last stretch that stays inside, from a point on the picture's edge found by halving the segment)
      if (!ll.every(([la, ln]) => inPic3d(c3, la, ln))) {
        let k = ll.length - 1; while (k > 0 && inPic3d(c3, ...ll[k - 1])) k--;
        if (k > 0) { let o = ll[k - 1], i = ll[k];
          for (let n = 0; n < 20; n++) { const h = [(o[0] + i[0]) / 2, (o[1] + i[1]) / 2]; if (inPic3d(c3, ...h)) i = h; else o = h; }
          ll = [i, ...ll.slice(k)]; }
      }
      const pts = ll.map(([la, ln]) => project3d(c3, la, ln));
      depth = { pts, ref: (pts[0][2] + pts[pts.length - 1][2]) / 2 };   // the car shrinks a little as it drives away
      line = document.createElementNS(NS, 'path');
      line.setAttribute('d', pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(''));
      line.setAttribute('class', 'map-leg-path in3d');
      // v1.48 (the user: "remove the walking people images and draw a solid line from origin to destination on the 3D
      // painterly map"): no figures in 3D, just a bold gold line on a dark edge so it reads over the rooftops
      const edge = line.cloneNode(); edge.setAttribute('class', 'map-leg-path map-leg-edge');
      svg.insertBefore(edge, svg.querySelector('.map-pin')); svg.insertBefore(line, svg.querySelector('.map-pin'));
    } else {
      const [x1, y1] = P(v, from.lat, from.lng), [x2, y2] = P(v, p.lat, p.lng);
      const mx = (x1 + x2) / 2 + (y2 - y1) * 0.15, my = (y1 + y2) / 2 - (x2 - x1) * 0.15;   // a gentle bend, like a road
      line = document.createElementNS(NS, 'path');
      line.setAttribute('d', lg.path ? path(v, lg.path) : `M${x1},${y1} Q${mx},${my} ${x2},${y2}`); line.setAttribute('class', 'map-leg-path');
      svg.insertBefore(line, svg.querySelector('.map-pin'));
    }
    if (!line) return;
    const L = line.getTotalLength(), edge = svg.querySelector('.map-leg-edge');
    for (const l of [line, edge]) if (l) { l.style.strokeDasharray = `${L}`; l.style.strokeDashoffset = `${L}`; }
    if (c3) {   // 3D: glide gently in on the route (v1.49, ≤ 1.8×: the painting is only ~1344 px wide), then draw the line
      const xs = depth.pts.map(q => q[0]), ys = depth.pts.map(q => q[1]), ar = c3.W / c3.H;
      let w = Math.max((Math.max(...xs) - Math.min(...xs)) * 1.6, (Math.max(...ys) - Math.min(...ys) + 160) * 1.6 * ar, c3.W / 1.8);
      w = Math.min(c3.W, w); const h = w / ar;
      const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2 - 40;   // a little room above for the pins
      const to = { x: Math.max(0, Math.min(c3.W - w, cx - w / 2)), y: Math.max(0, Math.min(c3.H - h, cy - h / 2)), w, h };
      const vb = svg.viewBox.baseVal, from = { x: vb.x, y: vb.y, w: vb.width, h: vb.height };
      const set = b => { svg.setAttribute('viewBox', `${b.x.toFixed(1)} ${b.y.toFixed(1)} ${b.w.toFixed(1)} ${b.h.toFixed(1)}`); svg.style.setProperty('--k', (1000 / b.w).toFixed(4)); };
      // v1.51: a third of the old speed; v1.60 (the user): a 2 s pause on the painting, then a third slower again
      const t0 = performance.now(), zoomD = 1000, wait = 2000, dur = 16200;
      let fitted = false;
      const step = t => {
        const kz = Math.min(1, (t - t0) / zoomD), ez = kz < .5 ? 4 * kz ** 3 : 1 - (-2 * kz + 2) ** 3 / 2;
        set({ x: from.x + (to.x - from.x) * ez, y: from.y + (to.y - from.y) * ez, w: from.w + (to.w - from.w) * ez, h: from.h + (to.h - from.h) * ez });
        const k = Math.max(0, Math.min(1, (t - t0 - wait) / dur)), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;   // starts slowly
        for (const l of [line, edge]) if (l) l.style.strokeDashoffset = `${L * (1 - e)}`;
        if (kz >= 1 && !fitted) { fitted = true; fitLabels(svg); }
        if (k < 1) anim = requestAnimationFrame(step); };
      anim = requestAnimationFrame(step);
      return;
    }
    const mover = document.createElementNS(NS, 'g'); mover.setAttribute('class', 'map-mover');
    mover.innerHTML = lg.mode === 'walk' ? '<text>🚶‍♀️🚶</text>'
      : lg.mode === 'driver' ? '<g class="limo"><rect x="-16" y="-9" width="32" height="10" rx="4"/><rect x="-9" y="-15" width="17" height="8" rx="3"/><circle cx="-9" cy="2" r="3.2"/><circle cx="9" cy="2" r="3.2"/></g>'
      : '<g class="deuche"><path d="M-15,1 C-15,-9 -9,-15 0,-15 C9,-15 14,-8 15,-2 L15,1Z"/><rect x="-9" y="-12" width="15" height="5" rx="2" class="roof"/><circle cx="-8" cy="2" r="3.4"/><circle cx="9" cy="2" r="3.4"/></g>';
    svg.append(mover);
    const zk0 = c3 ? 1000 / c3.W : v.W / (box || full(v)).w;
    const dur = 3 * Math.min(6500, 2200 + L * zk0 * 8), t0 = performance.now();   // v1.51: a third of the old speed (the user)
    const step = t => {
      const zk = v.W / (svg.viewBox.baseVal.width || v.W);   // zoom factor now (she may zoom while it drives): keep its size
      const k = Math.min(1, (t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      line.style.strokeDashoffset = `${L * (1 - e)}`;
      const pt = line.getPointAtLength(L * e), pt2 = line.getPointAtLength(Math.min(L, L * e + 0.2));
      const flip = pt2.x < pt.x ? -1 : 1;
      let s = 1.6 / zk;
      if (depth) { const i = Math.min(depth.pts.length - 1, Math.round(e * (depth.pts.length - 1))); s *= Math.max(0.7, Math.min(1.4, depth.ref / depth.pts[i][2])); }
      mover.setAttribute('transform', `translate(${pt.x} ${pt.y - 4 * s}) scale(${flip * s} ${s})`);
      if (k < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }

  return {
    open, openFromMenu: () => { open(); return true; },
    // v1.65: « Cette semaine » links straight to a pin (its card opens once Firestore has it)
    async openPin(id) {
      await open();
      const p = pins.find(x => x.id === id);
      if (p) { view = p.view || 'region'; sel = id; box = null; in3d = null; draw(); }
    },
    initDb, previewKey: () => pkey,
    menuLabel: () => 'Map & directions',
    _geo: GEO, _views: VIEWS, _P: P,   // for the base-map trace tool
    _fly: i => fly(FLIGHTS[i]),        // dev: play a fly-over before its pins unlock (testing only)
  };
})();
