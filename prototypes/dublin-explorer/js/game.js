// Dublin Explorer – main game
import { shell } from './shell.js';
import { Renderer } from './gl.js';
import { Hurling } from './hurling.js';
import { Swim } from './swim.js';
import { Traffic } from './traffic.js';
import { Luas, STOPS, PATHS } from './luas.js';
import { DuckTruce, LINES as TRUCE_LINES } from './ducktruce.js';
import { Reporter, LINES as PAPER_LINES } from './reporter.js';
import { ZOO } from './deadzoo.js';
import { LiffeyBoat, STAGES, TALKS as BOAT_TALKS } from './liffeyboat.js';
import { StreetLife } from './streetlife.js';
import { Routes } from './routes.js';
import { Sound } from './sound.js';
import { Ducks } from './ducks.js';
import { m4, frustumPlanes, boxVisible, clamp, rng } from './math.js';
import { buildTextures } from './textures.js';
import { buildNormals } from './relief.js';
import { AO_FAR } from './occlusion.js';
import { mixLight } from './evening.js';
import { dress, GARDA } from './outfits.js';
import { buildWorld, offset } from './world.js';
import { CharModel, Character, HAIRS } from './character.js';
import { HEROES } from './figures.js';
import { Crowd } from './crowd.js';
import { Multi } from './multi.js';
import { gradeFor } from './grade.js';
import { Blades } from './blades.js';
import { Flames } from './flames.js';
import { Panes } from './panes.js';
import { Bikes } from './bikes.js';
import { Pony, LINES as PONY_LINES } from './pony.js';
import { QuayLife } from './quays.js';
import { Purse, menuOf } from './purse.js';
import { Hidden } from './hidden.js';
import { closeYards, openGaps, openUp } from './solid.js';
import { GAPS } from './gaps.js';
import { Voice } from './voice.js';
import { isPub } from './rooms.js';
import { LORE, PubLore } from './publore.js';
import { SMALL, SMALL_IDS, SmallPlaces } from './small.js';
import { Pilgrim, NEED } from './pilgrim.js';
import { dress as aid, bindAids, split, mark } from './reading.js';
import { BREDA } from './visits.js';
import { Rescue, gauge } from './rescue.js';
import { Inside } from './inside.js';
import { ROOMS } from './roomlore.js';
import { MISSION, DUBLIN } from './story.js';
import { CityMap, MiniMap, GROUPS } from './map.js';
import { Words } from './words.js';
import { Passport, RANKS } from './passport.js';
import { Clovers, FACTS } from './clovers.js';
import { Wardrobe } from './wardrobe.js';
import { Safari, HUNT } from './safari.js';
import { Games } from './games.js';
import { Letters, LETTERS, NORA } from './letters.js';
import { Case } from './case.js';
import { Friends, FRIENDS, Lane } from './friends.js';
import { Animals } from './animals.js';
import { Chats, CHATS } from './chats.js';
import { OPEN, LEVELS, levelOf, read, hidden } from './levels.js';
import * as LAY from './layout.js';
import { SIGHTS, GLOSSARY, TOURISTS, QUIZ, POSTCARD } from './content.js';

import { Thread } from './thread.js';
import { OldPhoto } from './photo.js';
import { CURIOUS } from './curious.js';
import { TRIPQUIZ } from './triplore.js';
import { Hunt } from './hunt.js';
import { Learn } from './learn.js';
import { Weather } from './weather.js';
import { Late } from './late.js';
import { Pad, PAD_HELP } from './pad.js';
import { bindFull, canFull, full, isFull, NO } from './full.js';
import { MATS } from './mats.js';
import { Festivals, FESTS } from './festivals.js';
/** openModal for a module; its questions count for this skill (js/learn.js). */
const as = k => (h, f) => { openModal(h, f); learn.now = k; };
const weather = new Weather({ S: () => S, save: () => save(), toast: t => toast(t), easy: () => level() === 'easy', plan: () => purse.plan(), lights: () => tune.lights_minutes, get tune() { return tune; }, base: k => window.CONFIG[k].value });
const tune = new Proxy({}, { get: (_, k) => weather.value(k) ?? window.CONFIG[k].value }); // live values from config.js
const sound = new Sound(tune), voice = new Voice(sound, tune); voice.load(); voice.slow = on => { const b = document.querySelector('#modal:not(.hide) [data-say="1"]'); if (!b) return; b.dataset.was ||= b.textContent; b.textContent = on ? '⏳ Loading …' : on === false ? '🔊 Try again' : b.dataset.was; };
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SAVE_KEY = 'dublinExplorer.v1';
const ORDER = ['hapenny', 'templebar', 'trinity', 'kells', 'oconnell', 'gpo', 'spire', 'castle', 'patricks', 'guinness', 'croke', 'fortyfoot', 'molly', 'green', 'famine', 'fourcourts', 'centre', 'christ', 'wilde', 'custom', 'beckett', 'barracks', 'joyce', 'garden', 'emmet', 'camino', 'kilmainham'];

// ---------------------------------------------------------------- look options
const SKINS = ['#f3d1b8', '#e8b896', '#d49a6a', '#b07447', '#8d5a3b', '#5a3825'];
const HAIRCOLS = ['#1d1410', '#4a2f1d', '#7a4a26', '#b0442a', '#d9b26a', '#efe0b0', '#8a8a8a', '#2f6bd8', '#d81b60'];
const TOPCOLS = ['#0b5d3b', '#c62828', '#1565c0', '#f9a825', '#6a1b9a', '#ef6c00', '#f2f2f2', '#263238', '#00897b', '#ec407a', '#2f5a3a', '#e0a01e'];
const BOTCOLS = ['#2f4a7a', '#1f2a44', '#263238', '#6d4c41', '#9e9e9e', '#558b2f', '#e0d6c0', '#000000', '#4a6a94', '#263252'];
const SHOECOLS = ['#f2f2f2', '#212121', '#c62828', '#1565c0', '#8d6e63', '#f9a825'];
const HAIRNAMES = { parted: 'Side parting', buzz: 'Short', long: 'Long', buns: 'Buns', buzzf: 'Very short', none: 'No hair', ponytail: 'Ponytail', curls: 'Curls', waves: 'Long waves', topknots: 'Loose knots' };
const PACKS = [null, 'clover', 'gull', 'plain'], SHIRTCOLS = ['#efe4cf', '#2a3a5e', '#f2f2f2', '#b3262e', '#263238', '#5aa7dc'], heroOf = L => Object.keys(HEROES).find(k => ['body', 'hair', 'top', 'topCol', 'pack'].every(q => HEROES[k].look[q] === L[q]));
const TOPKINDS = ['tee', 'long', 'jacket', 'hoodie', 'coat', 'parka'], HATS = ['none', 'cap', 'beanie', 'santa', 'tophat'], PROPS = [null, 'tricolor', 'hurley', 'umbrella', 'bag', 'fiddle', 'guitar'];
const TALLS = [1, 0.9, 0.95, 1.05, 1.1], GIRTHS = ['', 'slim', 'strong', 'round']; // the first is what players with an older version have
const PATTERNS = ['Plain', 'Stripes', 'Ireland', 'Zip'];
// compact look for the shared world (indices into the option lists; unknown values fall back to the first option)
const ix = (arr, v) => Math.max(0, arr.indexOf(v));
function encodeLook(L) { const b = L.body === 'm' ? 'm' : 'f'; return [b === 'm' ? 0 : 1, ix(SKINS, L.skin), ix(HAIRS[b], L.hair), ix(HAIRCOLS, L.hairCol), L.beard ? 1 : 0, ix(TOPKINDS, L.top), ix(TOPCOLS, L.topCol), L.pattern | 0, L.bottom === 'shorts' ? 1 : 0, ix(BOTCOLS, L.bottomCol), ix(SHOECOLS, L.shoeCol), ix(HATS, L.hat), ix(PROPS, L.prop || null), (L.wear?.scarf ? 1 : 0) + (L.wear?.glasses ? 2 : 0), ix(PACKS, L.pack || null), ix(SHIRTCOLS, L.shirt), (L.cuffs ? 1 : 0) + (L.freckles ? 2 : 0) + (L.rings ? 4 : 0), ix(TALLS, L.tall), ix(GIRTHS, L.girth)]; }
function decodeLook(k) {
  const at = (i, arr) => { const v = k[i]; return Number.isInteger(v) && v >= 0 && v < arr.length ? arr[v] : arr[0]; };
  const body = k[0] === 0 ? 'm' : 'f'; const pattern = Number.isInteger(k[7]) && k[7] >= 0 && k[7] <= 6 ? k[7] : 0;
  const wear = Number.isInteger(k[13]) ? { scarf: k[13] & 1 ? '#1f8a4c' : null, glasses: !!(k[13] & 2) } : {};
  const more = Number.isInteger(k[16]) ? k[16] : 0;
  return { tall: at(17, TALLS), girth: at(18, GIRTHS), pack: at(14, PACKS), shirt: at(15, SHIRTCOLS), cuffs: !!(more & 1), freckles: !!(more & 2), rings: !!(more & 4), prop: at(12, PROPS), propCol: k[12] === 3 ? '#b3262e' : '#1f8a4c', wear, body, skin: at(1, SKINS), hair: at(2, HAIRS[body]), hairCol: at(3, HAIRCOLS), beard: body === 'm' && k[4] === 1, top: k[5] === 0 ? 'tee' : k[5] >= 2 ? at(5, TOPKINDS) : 'long', hat: at(11, HATS), topCol: pattern > 3 ? ['#5aa7dc', '#e9e1cc', '#0f7a43'][pattern - 4] : at(6, TOPCOLS), pattern, patCol: pattern === 3 ? '#f2f2f2' : '#ffffff', bottom: k[8] === 1 ? 'shorts' : 'trousers', bottomCol: at(9, BOTCOLS), shoeCol: at(10, SHOECOLS) };
}
const DEFAULT_LOOK = { tall: 1, girth: '', hat: 'none', body: 'f', skin: SKINS[1], hair: 'long', hairCol: HAIRCOLS[1], beard: false, top: 'long', topCol: TOPCOLS[0], pattern: 0, patCol: '#ffffff', bottom: 'trousers', bottomCol: BOTCOLS[0], shoeCol: SHOECOLS[0] };

// ---------------------------------------------------------------- state
let S = { v: 1, name: '', look: { ...DEFAULT_LOOK }, started: false, visited: {}, checks: {}, helped: {}, points: 0, quiz: null, postcard: '', finished: false, target: null, pos: null, yaw: null };
const photos = [];
function loadSaved() { try { const t = localStorage.getItem(SAVE_KEY); if (t) { const o = JSON.parse(t); if (o && o.v === 1) { S = { ...S, ...o, look: { ...DEFAULT_LOOK, ...o.look } }; if (GFX[S.gfx]) setGraphics(S.gfx); } } } catch (e) { } }
let saveT = 0, gone = false; // gone: the saved game was deleted on the start page
function save() { clearTimeout(saveT); if (gone || late.on) return; saveT = setTimeout(() => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } }, 300); }
function boot(start) { const h = window.claude?.hot; if (h?.ready) h.ready(d => start(d)); else start(h?.data ?? {}); }

// ---------------------------------------------------------------- renderer & world
const cv = $('view');
let clovers;
let r, W, models = {}, player, crowd, multi, match, swim, traffic, luas, ducks, dip = null, animals, festival, life, tourists = [], cast = [], talkers = [], statues = [], mapImg = null, grid;
const move = { x: 0, z: 0, pitch: 0, roll: 0 }; // speed of the player over the ground, and how far the body leans
const jump = { vy: 0, air: false, landT: 0, t: 0 };
let quality = { scale: Math.min(window.devicePixelRatio || 1, 1.5), shadows: true, far: 380, rich: 2 }; // rich: 2 = all effects, 1 = without dark corners, light shafts and mirrors
const proj = m4.create(), viewM = m4.create();
const cam = { yaw: Math.PI, pitch: 0.28, dist: 5.6, pos: [0, 5, 10], tgt: [0, 1.5, 0], creator: false };
let mode = 'load', dayEnv = null;

async function main(hot) {
  loadSaved(); if (hot && hot.S) S = { ...S, ...hot.S };
  try { r = new Renderer(cv, { shadowSize: 2048 }); }
  catch (e) { $('loadMsg').innerHTML = '<b>Sorry – this device cannot show 3D graphics (WebGL 2 is missing).</b><br>Please try a newer browser or another tablet. The guided routes work without 3D.<br><br><button class="home3" style="float:none">Guided routes</button>'; $('loadMsg').querySelector('button').onclick = () => shell.show('routes'); return; }
  resize(); addEventListener('resize', resize);
  let got = 0; const total = 3.42e6; const onBytes = n => { got += n; $('loadBar').style.width = Math.min(92, got / total * 92) + '%'; };
  try {
    $('loadMsg').textContent = 'Loading people and buildings…';
    const [mM, mF] = await Promise.all([CharModel.load(r, 'assets', 'm', onBytes), CharModel.load(r, 'assets', 'f', onBytes)]);
    models = { m: mM, f: mF }; mM.sex = 'm'; mF.sex = 'f';
    $('loadMsg').textContent = 'Painting the houses…'; await frameYield();
    const layers = buildTextures(); r.textureArray(layers, 512);
    const nrm = buildNormals(layers, 512); r.normalArray(nrm.maps, nrm.index, 512);
    $('loadMsg').textContent = 'Building Dublin…'; await frameYield();
    W = buildWorld(r); grid = W.grid;
    r.env.fog = [130, quality.far]; dayEnv = r.env;
    $('loadBar').style.width = '100%';
  } catch (e) { console.error(e); $('loadMsg').textContent = 'Loading failed: ' + e.message + ' – please reload the page.'; return; }
  r.photo.load('assets/skies.bin.json').catch(e => console.warn('Painted sky:', e.message)); // the game does not wait for it
  makePeople(); buildMapImage(); W.opened = openUp(grid, LAY.OLD_EAST); openGaps(grid, GAPS); W.yards = closeYards(grid, [[-767, -30], W.stations.find(s => s.id === 'fortyfoot').pos]); inside.setDoors(W, LAY);
  player = new Character(models[S.look.body], S.look); player.play('idle', 0.01);
  if (!S.placed) { if (S.pos && S.rooms && Object.keys(S.rooms).length && Math.hypot(S.pos[0], S.pos[2]) < 130) S.pos = null; S.placed = 1; } // once: older versions took a place in a room for one near O'Connell Bridge
  if (S.pos && grid.canStand(S.pos[0], S.pos[2])) { player.pos = [...S.pos]; player.yaw = S.yaw ?? 0; }
  else { player.pos = [LAY.START.pos[0], 0, LAY.START.pos[1]]; player.yaw = LAY.START.yaw; }
  player.pos[1] = grid.ground(player.pos[0], player.pos[2]);
  crowd.prime(player.pos[0], player.pos[2]);
  cam.yaw = player.yaw + Math.PI;
  // shared world: lights up only where the live room is available
  multi = new Multi({ models, encodeLook, decodeLook, bounds: LAY.BOUNDS });
  multi.onChange(n => { $('onl').hidden = n < 2; $('sOnl').textContent = n; });
  multi.start().catch(() => {});
  setupInput(); setupHUD();
  $('load').classList.add('hide');
  rescue.begin(cv); if (S.started) { startGame(); rescue.offer(); } else openCreator();
  window.claude?.hot?.snapshot?.(() => ({ S: late.on ? JSON.parse(late.kept) : S }));
  requestAnimationFrame(frame);
}
const frameYield = () => new Promise(res => requestAnimationFrame(() => setTimeout(res, 0)));
/** Only in the test version: what does each part of the picture cost on this device? */
let testing = false, frames = 0, still = false; // pictures since the last look; still = do not draw
function speedTest() {
  if (testing) return; testing = true; const own = [['program: moving', parts[0]], ['program: drawing', parts[1]], ['program: all', busy]], rate = speed;
  openModal(`${head('⏱️', 'Speed test')}<div class="body"><p id="gSay">Please wait …</p></div>`, async c => {
    const say = t => { const e = c.querySelector('#gSay'); if (e) e.textContent = `Please wait: ${t}`; }, was = quality.scale, size = () => { quality.scale = was * 0.707; resize(); return () => { quality.scale = was; resize(); }; };
    let l = []; try { l = await gauge({ r, render, say, size, live: async ms => { frames = 0; const t = performance.now(); await new Promise(f => setTimeout(f, ms)); return (performance.now() - t) / Math.max(1, frames); }, idle: on => { still = on; }, hud: $('hud'), modal: $('modal') }); } catch (e) { l = [[String(e.message || e).slice(0, 120), NaN]]; } testing = false; wait = 1; fpsAcc = fpsN = fpsCheck = 0; const box = c.querySelector('.body'); if (!box) return;
    box.innerHTML = `<p class="small">${esc(S.gfx || 'auto')} · ${cv.width} × ${cv.height} · ${esc(weather.label)} · ${inside.room ? esc(inside.id) : 'city'} ${player.pos.map(v => Math.round(v)).join('/')} · ${Math.round(rate)} per second<br>Milliseconds that each part costs:</p><div style="columns:2;font-size:15px;line-height:1.45">${[...l, ...own].map(([n, t]) => `<div>${esc(n)}: <b>${Number.isFinite(t) ? t.toFixed(1) : '–'}</b></div>`).join('')}</div>`;
  });
}
function resize() {
  const s = Math.min(quality.scale, window.devicePixelRatio || 1, 2); const w = Math.round(innerWidth * s), h = Math.round(innerHeight * s); if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h; // the same size again would only cost memory
}

// ---------------------------------------------------------------- people
function randomLook(R, body) {
  const pick = a => a[Math.floor(R() * a.length)];
  const hairs = HAIRS[body].slice(0, 6).filter(h => h !== 'none' || R() < 0.3);
  return { body, skin: pick(SKINS), hair: pick(hairs), hairCol: pick(HAIRCOLS.slice(0, 7)), beard: body === 'm' && R() < 0.3, top: R() < 0.5 ? 'tee' : 'long', topCol: pick(TOPCOLS), pattern: R() < 0.2 ? 1 : 0, patCol: '#ffffff', bottom: R() < 0.85 ? 'trousers' : 'shorts', bottomCol: pick(BOTCOLS), shoeCol: pick(SHOECOLS) };
}
function makePeople() {
  const R = rng(2027);
  W.steam.push(...W.stalls.filter((s, i) => i % 2 === 0).map(s => [s.seller[0] + Math.sin(s.yaw) * 0.7, 1.25, s.seller[2] + Math.cos(s.yaw) * 0.7])); if (W.chips) { const p = W.chips.P(-1, 0, 0.7); W.steam.push([p[0], 1.35, p[2]]); }
  // statues
  for (const st of W.statues) {
    if (st.look) { const ch = new Character(models[st.kind], st.look); Object.assign(ch, { pos: [...st.pos], yaw: st.yaw, scale: st.scale }); ch.play(st.clip, 0.01); ch.a = ch.b || ch.a; ch.b = null; ch.a.t = st.t; ch.speedMul = 0; ch.tilt = st.tilt; ch.grip = st.grip; ch.update(0); ch.static = true; statues.push(ch); continue; } // a statue in colour
    const c = st.col || (st.mat === 'bronze' ? '#636849' : '#d6d0c1');
    const ch = new Character(models[st.kind], { body: st.kind, skin: c, hair: st.kind === 'm' ? 'parted' : 'long', prop: st.prop || null, hairCol: c, top: 'long', topCol: c, pattern: 0, bottom: 'trousers', bottomCol: c, shoeCol: c, fine: true });
    ch.pos = [...st.pos]; ch.yaw = st.yaw; ch.scale = st.scale; ch.play(st.clip, 0.01); ch.a = ch.b || ch.a; ch.b = null; ch.a.t = st.t; ch.speedMul = 0; ch.update(0); ch.static = true;
    statues.push(ch);
  }
  // tourists near the sights; brighter jackets than the locals wear, so that they are easy to find
  const R3 = rng(1882), BRIGHT = ['#c62828', '#1565c0', '#f9a825', '#00897b', '#ef6c00'];
  for (const t of TOURISTS) {
    const st = t.at ? W.stations.find(s => s.id === t.at) : { pos: t.pos, yaw: 0 }; const ang = st.yaw + 1.9;
    let [x, z] = t.pos ? grid.nearestWalkable(t.pos[0], t.pos[1], 8) : grid.nearestWalkable(st.pos[0] + Math.sin(ang) * 3.6, st.pos[1] + Math.cos(ang) * 3.6, 12);
    const ch = new Character(models[t.look], { ...randomLook(R, t.look), hair: t.look === 'f' ? (R() < 0.6 ? 'long' : 'buns') : (R() < 0.6 ? 'parted' : 'buzz'), ...dress(R3, t.look, 'stand'), top: R() < 0.5 ? 'jacket' : 'hoodie', topCol: BRIGHT[Math.floor(R3() * BRIGHT.length)] });
    ch.pos = [x, grid.ground(x, z), z]; ch.yaw = t.pos ? Math.atan2(LAY.START.pos[0] - x, LAY.START.pos[1] - z) : Math.atan2(st.pos[0] - x, st.pos[1] - z); ch.baseYaw = ch.yaw; ch.tour = t; ch.play('idle', 0.01);
    tourists.push(ch);
  }
  // the people of the mission
  const R6 = rng(1601); MISSION.steps.forEach((s, i) => { let [x, z] = s.pos === 'chips' ? (([a, , c]) => [a, c])(W.chips.P(3.8, 0, 2)) : s.pos; [x, z] = grid.nearestWalkable(x, z, 10); const look = s.look === 'garda' ? { ...dress(R6, 'm', 'stand'), ...GARDA } : { ...dress(R6, s.body, 'stand'), hat: 'none', prop: null, ...(MISSION.steps[s.look] || s).look };
    const ch = new Character(models[s.body], { body: s.body, skin: '#e8b896', beard: false, pattern: 0, patCol: '#ffffff', bottom: 'trousers', ...look }); ch.pos = [x, grid.ground(x, z), z]; ch.yaw = s.yaw ?? (s.pos === 'chips' ? W.chips.yaw : i ? 0.4 : Math.atan2(LAY.START.pos[0] - x, LAY.START.pos[1] - z)); ch.step = i; ch.play('idle', 0.01); cast.push(ch); });
  // everybody else: walkers, groups, buskers, tour groups, people on benches
  crowd = new Crowd({ W, grid, models, randomLook, R: rng(4242) }).build(); setCrowdQuality(); crowd.voice = voice;
  match = new Hurling({ r, crowd, models, grid, tune }); swim = new Swim({ r, crowd, models, grid }); traffic = new Traffic({ r, crowd, models, grid, W, tune }); traffic.onLook = (right, oneWay) => toast(right ? `👉 LOOK RIGHT! ${oneWay ? 'This is a one-way street.' : 'In Ireland, cars drive on the left.'}` : '👈 LOOK LEFT! The cars come from this side now.', 4200); luas = new Luas({ r, crowd, grid, W, tune, traffic }); life = new StreetLife({ r, crowd, grid, W, tune, luas }); ducks = new Ducks({ r, crowd, models, grid });
  const lanes = [...new Set(traffic.cars.map(c => c.way.pts)), ...PATHS.map(q => q.pts)]; bikes = new Bikes({ r, W, grid, crowd, ways: lanes }); bikes.load(S.souvenirs);
  animals = new Animals({ r, grid, sound });
  quay = new QuayLife({ r, W, grid, crowd, gulls: animals, ways: lanes, hostel: LAY.HOSTEL }); quay.ui = { S: () => S, photo: () => photo, save: () => save(), toast: (m, t) => toast(m, t), addPoints: n => addPoints(n), tune, sound, did: (...a) => pass.did(...a), openModal: as('talk'), closeModal: () => closeModal(), head, esc, easy: () => level() === 'easy', quiz: (q, f) => purse.quiz(q, f), menu: (id, t) => purse.menu(id, false, t), canSpeak: () => canSpeak(), say: (t, o) => voice.say(t, o), left: () => purse.day.left, pay: i => purse.pay(i), stage: () => stage(), rain: () => tune.evening > 0 ? tune.rain : 0, riding: () => !!(bikes.on || luas.rider || dip), warm: k => { if (sound.on) voice.warm(k); }, hands: () => { if (!held && !bikes.on && !dip && !inside.room) applyPlayerLook(); }, knit: () => inside.home.order(), music: (c, more) => { if (!sound.ctx) return; if (more) sound.need('reel'); sound.hold('arch', more ? 'reel' : 'mcleod', c ? Math.max(0, 1 - Math.max(0, c.far - 9) / 45) ** 2 * 0.9 : 0, c ? { x: c.pos[0], z: c.pos[2] } : {}); }, meals: () => purse.meals().length, evening: () => purse.dark, put: p => put(p) };
  truce = new DuckTruce(); truce.ui = { S: () => S, save: () => save(), toast: (m, t) => toast(m, t), addPoints: n => addPoints(n), tune, sound, openModal: as('talk'), closeModal: () => closeModal(), head, esc, quiz: (q, f) => purse.quiz(q, f), feast: () => { ducks.feast = tune.duck_feast; }, seen: t => t.startsWith('small:') ? little.found(t.slice(6)) : !!S.visited[t], lead: t => { S.target = t; save(); closeModal(); toast(`Follow the arrow to ${nameOf(t)}!`); } };
  paper = new Reporter(); paper.ui = { S: () => S, save: () => save(), toast: (m, t) => toast(m, t), addPoints: n => addPoints(n), tune, sound, openModal: as('talk'), closeModal: () => closeModal(), head, esc, quiz: (q, f) => purse.quiz(q, f), fresh: () => { const o = inside.kept.deadzoo; if (o && inside.room !== o) { inside.ui.drop(o.spare?.() || o.meshes); delete inside.kept.deadzoo; } }, seen: t => t.startsWith('small:') ? little.found(t.slice(6)) : !!S.visited[t], lead: t => { S.target = t; save(); closeModal(); toast(`Follow the arrow to ${nameOf(t)}!`); } }; ZOO.back = () => !!S.paper?.end;
  pony = new Pony({ r, grid }); bikes.pony = pony; pony.ui = { S: () => S, save: () => save(), toast: (m, t) => toast(m, t), addPoints: n => addPoints(n), tune, sound, openModal: as('talk'), closeModal: () => closeModal(), head, esc, quiz: (q, f) => purse.quiz(q, f), seen: t => little.found(t.slice(6)), lead: t => { S.target = t; save(); closeModal(); toast(`Follow the arrow to ${nameOf(t)}!`); } };
  boat = new LiffeyBoat({ r, W, tune, models, Character, luas }); boat.ui = { S: () => S, save: () => save(), toast: (m, t) => toast(m, t), addPoints: n => addPoints(n), tune, sound, openModal: as('talk'), closeModal: () => closeModal(), head, esc, quiz: (q, f) => purse.quiz(q, f), go: (a, b) => sail(a, b), lead: t => { S.target = t; save(); closeModal(); toast(`Follow the arrow to ${nameOf(t)}!`); } };
  pilgrim = new Pilgrim({ W }); pilgrim.ui = { S: () => S, save: () => save(), toast: (m, t) => toast(m, t), addPoints: n => addPoints(n), tune, sound, openModal: as('talk'), closeModal: () => closeModal(), head, esc, quiz: (q, f) => purse.quiz(q, f), seen: id => !!S.visited[id], lead: t => { S.target = t; save(); closeModal(); } };
  animals.ui = { S: () => S, player: () => player, save: () => save(), toast: t => toast(t), did: k => pass.did(k), esc, head, openModal, closeModal: () => closeModal(), easy: () => level() === 'easy', canSpeak: () => canRead(), say: (t, o) => voice.say(t, o), lostAt: () => friends.lost().find(f => f.item.dog)?.item.at || [0, 60] };
  clovers = new Clovers({ r, grid, W, sound }); clovers.bind({ warm: p => sound.on && voice.warm(p), S: () => S, tune, esc, head, sayRow, bindSay, openModal, addPoints, pos: () => player.pos, busy: () => !$('modal').classList.contains('hide') || mode !== 'game' || !!luas.rider || !!dip }); pass.ui.clovers = clovers;
  festival = new Festivals({ r, crowd, models, grid }); festival.ui = { hearIt: t => hearIt(t), S: () => S, weather: k => { weather.force = k; }, addPoints: n => addPoints(n), tune, save: () => save(), sound, openModal, head, esc, cheer: (...a) => pass.cheer(...a), canSpeak: () => canSpeak(), warm: p => sound.on && voice.warm(p), say: (t, o) => voice.say(t, o), did: k => pass.did(k), lead: t => { S.target = t; save(); closeModal(); } }; festival.start(); weather.start();
  // the people for the everyday conversations
  photo.garda.look = { ...cast[3].look }; const R7 = rng(1922); NORA.open = () => photo.nora() || letters.open(); NORA.isDone = () => letters.finished; NORA.info = 'Six letters to deliver';
  for (const t of [...CHATS, NORA, ...caseFile.cast(), ...friends.cast(), ...quay.cast(), ...pilgrim.cast(), ...boat.cast(), ...truce.cast(), ...paper.cast(), ...pony.cast(), ...photo.cast(), ...letters.cast()]) { const s = t.stall === undefined ? null : traffic.free(t.stall), [x, z] = s ? [s.seller[0], s.seller[2]] : t.exact ? t.exact : grid.nearestWalkable(t.pos[0], t.pos[1], 6);
    const ch = new Character(models[t.body], { ...dress(R7, t.body, 'stand'), body: t.body, beard: false, prop: null, pattern: 0, patCol: '#ffffff', bottom: 'trousers', ...t.look }); ch.pos = [x, grid.ground(x, z), z]; ch.yaw = ch.baseYaw = s ? s.yaw : t.exact ? t.exact[2] : -2.2; ch.chat = t; ch.goal = s ? [s.front[1][0], s.front[1][2]] : t.goal || [x, z]; ch.home = [...ch.pos]; ch.play('idle', 0.01); talkers.push(ch); }
  { const l = MISSION.steps[0].look, c = new Character(models.f, { ...dress(rng(77), 'f', 'stand'), body: 'f', beard: false, pattern: 0, patCol: '#ffffff', bottom: 'trousers', ...l, top: 'long', topCol: '#c26a3a', hat: 'none', prop: null }); quay.meet(talkers, c); }
  { const c = new Character(models.f, { ...dress(rng(78), 'f', 'stand'), beard: false, pattern: 0, patCol: '#ffffff', skin: '#efcdb6', ...BREDA }); Object.assign(c, { uid: 12900, greetT: 0, far: 1e9, animAcc: 0, kind: 'static', yaw: 0 }); quay.nook.tuesday.meet(c); crowd.all.push(c); }
  stage();
}

// ---------------------------------------------------------------- input
const keys = {}; const joy = { x: 0, y: 0, id: null }; let running = false; let drag = null; const pointers = new Map(); let pinch0 = 0, dist0 = 0;
function setupInput() {
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return; keys[e.code] = true;
    if (mode === 'game' && $('modal').classList.contains('hide')) { if (e.code === 'KeyE' || e.code === 'Enter') doAction(); if (e.code === 'KeyF') $('goIn').click(); if (e.code === 'Space') { e.preventDefault(); if (games.shots.on) games.shots.tap(); else tryJump(); } if (late.on) return; if (e.code === 'KeyM') openMap(); if (e.code === 'KeyN') openNotebook(); }
    if (e.code === 'Escape') closeModal(); });
  addEventListener('keyup', e => { keys[e.code] = false; });
  const J = $('joy'), K = $('knob');
  const setJ = (e) => { const b = J.getBoundingClientRect(); let dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2); const m = Math.hypot(dx, dy), max = b.width / 2 - 10;
    if (m > max) { dx *= max / m; dy *= max / m; } joy.x = dx / max; joy.y = dy / max; K.style.transform = `translate(${dx}px,${dy}px)`; };
  J.addEventListener('pointerdown', e => { joy.id = e.pointerId; J.setPointerCapture(e.pointerId); setJ(e); e.preventDefault(); });
  J.addEventListener('pointermove', e => { if (e.pointerId === joy.id) setJ(e); });
  const endJ = e => { if (e.pointerId !== joy.id) return; joy.id = null; joy.x = joy.y = 0; K.style.transform = ''; };
  J.addEventListener('pointerup', endJ); J.addEventListener('pointercancel', endJ);
  $('run').addEventListener('click', () => { running = !running; $('run').setAttribute('aria-pressed', running); });
  cv.addEventListener('pointerdown', e => { pointers.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId);
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); dist0 = cam.dist; drag = null; } else drag = { x: e.clientX, y: e.clientY }; });
  cv.addEventListener('pointermove', e => { if (!pointers.has(e.pointerId)) return; pointers.set(e.pointerId, [e.clientX, e.clientY]);
    if (pointers.size === 2) { const [a, b] = [...pointers.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch0 > 0) cam.dist = clamp(dist0 * pinch0 / d, 2.5, 11); return; }
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag = { x: e.clientX, y: e.clientY }; if (mode === 'creator') { player.yaw += dx * 0.012; return; } cam.yaw -= dx * 0.008; cam.pitch = clamp(cam.pitch + dy * 0.005, -0.05, 1.25); } });
  const endP = e => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch0 = 0; if (!pointers.size) drag = null; };
  cv.addEventListener('pointerup', endP); cv.addEventListener('pointercancel', endP);
  cv.addEventListener('wheel', e => { cam.dist = clamp(cam.dist + e.deltaY * 0.01, 2.5, 11); e.preventDefault(); }, { passive: false });
  $('act').addEventListener('click', doAction); $('goIn').addEventListener('click', () => { if (nearDoor) goIn(nearDoor.id, nearDoor); else if (inside.room) goOut(); });
  $('offBike').onclick = () => bikes.on ? getOffBike() : bikes.near(player.pos)?.bike && !dip && !luas.rider && getOnBike(); $('bPurse').onclick = () => { if (mode === 'game') purse.open(); };
  $('jump').addEventListener('pointerdown', e => { e.preventDefault(); tryJump(); });
}

// ---------------------------------------------------------------- creator
const level = () => levelOf(S);
function openCreator() {
  mode = 'creator'; cam.creator = true; cam.face = player.yaw + 0.35; $('creator').classList.remove('hide'); $('rotBtns').classList.remove('hide'); $('hud').classList.add('hide');
  $('nameIn').value = S.name || ''; S.level = level(); renderOpts();
  $('rotL').onclick = () => { player.yaw += 0.6; }; $('rotR').onclick = () => { player.yaw -= 0.6; }; $('rotZ').onclick = () => { cam.zoom = !cam.zoom; $('rotZ').setAttribute('aria-pressed', cam.zoom); };
  $('toHome').onclick = () => shell.show('home');
  $('startBtn').onclick = () => { S.name = ($('nameIn').value || '').trim().slice(0, 20) || 'Explorer'; S.started = true; save(); startGame(true); };
}
function renderOpts() {
  const L = S.look; const o = $('opts');
  const chips = (key, vals, names) => `<div class="chips">${vals.map((v, i) => `<button class="chip" data-k="${key}" data-v="${esc(v)}" aria-pressed="${L[key] === v}">${esc(names ? names[i] : v)}</button>`).join('')}</div>`;
  const sw = (key, vals) => `<div class="chips">${vals.map(v => `<button class="sw" data-k="${key}" data-v="${v}" style="background:${v}" aria-label="${v}" aria-pressed="${L[key] === v}"></button>`).join('')}</div>`;
  o.innerHTML = `
    <div class="row lvl"><b>Level (you can change it later)</b><div class="chips">${Object.entries(LEVELS).map(([k, l]) => `<button class="chip" data-l="${k}" aria-pressed="${S.level === k}">${l.icon} ${l.name}<small>${l.about}</small></button>`).join('')}</div></div>
    <div class="row"><b>Start with a finished character</b><div class="chips">${Object.entries(HEROES).map(([k, h]) => `<button class="chip" data-hero="${k}" aria-pressed="${heroOf(L) === k}">${h.icon} ${h.name}</button>`).join('')}</div></div>
    <div class="row"><b>Body</b>${chips('body', ['f', 'm'], ['Body A', 'Body B'])}</div>
    <div class="row"><b>Height</b>${chips('tall', [0.9, 0.95, 1, 1.05, 1.1], ['Very short', 'Short', 'Medium', 'Tall', 'Very tall'])}</div>
    <div class="row"><b>Build</b>${chips('girth', ['slim', '', 'strong', 'round'], ['Slim', 'Medium', 'Strong', 'Round'])}</div>
    <div class="row"><b>Skin colour</b>${sw('skin', SKINS)}</div>
    <div class="row"><b>Hair</b>${chips('hair', HAIRS[L.body], HAIRS[L.body].map(h => HAIRNAMES[h]))}</div>
    <div class="row"><b>Hair colour</b>${sw('hairCol', HAIRCOLS)}</div>
    ${L.body === 'm' ? `<div class="row"><b>Beard</b>${chips('beard', ['no', 'yes'], ['No beard', 'Beard'])}</div>` : ''}
    <div class="row"><b>Top</b>${chips('top', TOPKINDS, ['T-shirt', 'Long sleeves', 'Jacket', 'Hoodie', 'Coat', 'Open parka'])}</div>
    <div class="row"><b>Hat</b>${chips('hat', HATS.slice(0, 4), ['No hat', 'Flat cap', 'Beanie', 'Santa hat'])}</div>
    <div class="row"><b>Top colour</b>${sw('topCol', TOPCOLS)}</div>
    ${L.top === 'parka' ? `<div class="row"><b>Shirt under the parka</b>${sw('shirt', SHIRTCOLS)}</div>` : ''}
    <div class="row"><b>Backpack</b>${chips('pack', ['', 'clover', 'gull', 'plain'], ['No backpack', '☘️ Orange', '🕊️ Blue', 'Brown'])}</div>
    <div class="row"><b>Small things</b><div class="chips">${[['freckles', 'Freckles'], ['rings', 'Earrings'], ['cuffs', 'Rolled-up trousers']].map(([k, n]) => `<button class="chip" data-on="${k}" aria-pressed="${!!L[k]}">${n}</button>`).join('')}</div></div>
    <div class="row"><b>Pattern</b>${chips('pattern', ['0', '1', '2', '3'], PATTERNS)}</div>
    <div class="row"><b>Trousers</b>${chips('bottom', ['trousers', 'shorts'], ['Long trousers', 'Shorts'])}</div>
    <div class="row"><b>Trousers colour</b>${sw('bottomCol', BOTCOLS)}</div>
    <div class="row"><b>Shoes</b>${sw('shoeCol', SHOECOLS)}</div>${shop.chips()}`;
  o.querySelectorAll('[data-own]').forEach(b => b.onclick = () => { shop.toggle(b.dataset.own); renderOpts(); });
  o.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { S.level = b.dataset.l; renderOpts(); save(); });
  // pressed state for non-string values
  o.querySelectorAll('[data-hero]').forEach(b => b.onclick = () => { const wear = S.look.wear; S.look = { ...DEFAULT_LOOK, ...HEROES[b.dataset.hero].look, wear }; applyPlayerLook(); renderOpts(); save(); });
  o.querySelectorAll('[data-on]').forEach(b => b.onclick = () => { S.look[b.dataset.on] = !S.look[b.dataset.on]; applyPlayerLook(); renderOpts(); save(); });
  o.querySelectorAll('[data-k=pack]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === (L.pack || '')));
  o.querySelectorAll('[data-k=beard]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === 'yes') === !!L.beard));
  o.querySelectorAll('[data-k=pattern]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === (L.pattern | 0)));
  o.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    const k = b.dataset.k; let v = b.dataset.v;
    if (k === 'beard') v = v === 'yes'; if (k === 'pattern' || k === 'tall') v = +v; if (k === 'pack') v = v || null;
    if (k === 'prop') S.packed = v ? null : S.look.prop || S.packed || null; S.look[k] = v;
    if (k === 'body') { if (!HAIRS[v].includes(S.look.hair)) S.look.hair = HAIRS[v][0]; if (v === 'f') S.look.beard = false; }
    if (k === 'pattern') S.look.patCol = v === 3 ? '#f2f2f2' : '#ffffff';
    applyPlayerLook(); renderOpts(); save();
  });
}
const CARRY = { tricolor: ['🇮🇪', 'flag'], hurley: ['🏑', 'hurley'], umbrella: ['☂️', 'umbrella'], bag: ['🛍️', 'bag'], fiddle: ['🎻', 'fiddle'], guitar: ['🎸', 'guitar'] };
/** What one carries goes into the backpack or comes out again (S.packed), and it stays there. */
function pack() { const p = S.look.prop; if (!p && !S.packed) return; if (p) { S.packed = p; S.look.prop = null; } else { S.look.prop = S.packed; S.packed = null; } held = null; if (!bikes.on) applyPlayerLook(); save(); updateStats(); const [icon, name] = CARRY[p || S.look.prop] || ['🎒', 'thing']; toast(p ? `🎒 The ${name} is in your backpack now.` : `${icon} You are carrying the ${name}.`); }
function applyPlayerLook() {
  const L = S.look;
  if (player.m !== models[L.body]) { const np = new Character(models[L.body], L); np.pos = player.pos; np.yaw = player.yaw; np.play('idle', 0.01); player = np; }
  else player.look = { ...L };
  Object.assign(player.look = { ...player.look }, quay?.cosy.hand, quay && inside.lounge.feet(player.look)); player.applyLook();
}
function startGame(first) {
  mode = 'game'; cam.creator = false; player.gaze = null; $('creator').classList.add('hide'); $('rotBtns').classList.add('hide'); $('hud').classList.remove('hide');
  cam.yaw = player.yaw + Math.PI; cam.dist = 5.6; cam.pitch = 0.28; updateStats();
  if (first) { if (!S.target && !stepNow()) S.target = photo.S.rain ? 'mission' : 'chat:photo-rose'; setTimeout(openWelcome, 300); }
}

// ---------------------------------------------------------------- HUD
function setupHUD() {
  $('bMap').onclick = openMap; $('bNote').onclick = openNotebook; $('bPhoto').onclick = takePhoto; $('bQuiz').onclick = openFinal; $('bMenu').onclick = () => openMenu(); $('ridePr').onclick = () => words.start(); $('stats').onclick = () => pass.open(); $('emo').onclick = () => { const p = S.look.prop || S.packed, [icon, name] = CARRY[p] || [], b = $('ePack'); if (S.own?.alarm && !$('eAlarm')) { const q = document.createElement('button'); q.id = 'eAlarm'; q.textContent = '🚨 Pocket alarm'; $('emos').append(q); q.onclick = e => { e.stopPropagation(); $('emos').classList.add('hide'); sound.alarm(); const near = (inside.room ? inside.room.people : crowd.all).filter(c => c.far < 12 && !c.bronze && !c.static).slice(0, 2); near.forEach((c, i) => inside.room ? inside.tell(c, ['Are you all right?', 'What was that?'][i]) : crowd.sayText(c, ['Are you all right?', 'What was that?'][i], 3)); toast('🚨 BEEEEP! Everybody looks at you. “Sorry, I was only trying it out!”', 3600); }; } b.classList.toggle('hide', !p); if (p) b.textContent = S.look.prop ? `🎒 Put the ${name} away` : `${icon} Take out the ${name}`; $('emos').classList.toggle('hide'); }; $('ePack').onclick = () => { $('emos').classList.add('hide'); pack(); }; $('emos').querySelectorAll('[data-e]').forEach(b => b.onclick = () => { $('emos').classList.add('hide'); doEmote(b.dataset.e); });
  const showSound = () => { $('bSound').textContent = sound.on ? '🔊' : '🔇'; $('bSound').setAttribute('aria-pressed', sound.on); }; $('bSound').onclick = () => { sound.set('on', !sound.on); showSound(); toast(sound.on ? 'Sound on' : 'Sound off', 1400); }; showSound();
  $('tX').onclick = () => { if (inside.room || late.on) return; if (routes.ready() && !S.target) return routes.list(); if (!S.target) return thread.skip(); if (S.target === 'mission') S.rest = 1; S.target = null; thread.look(); save(); }; $('tTxt').onclick = $('tArr').onclick = () => { if (inside.room || late.on || S.target) return; if (routes.ready()) routes.quiz(); else thread.take(); };
  $('modal').addEventListener('pointerdown', e => { if (e.target.id === 'modal') closeModal(); });
}
function updateStats() { purse.shown();
  const v = ORDER.filter(k => S.visited[k]).length, t = Object.keys(S.helped).filter(k => S.helped[k]).length;
  $('sSights').textContent = v + '/' + ORDER.length; $('sTour').textContent = t + '/' + TOURISTS.length; $('sPts').textContent = S.points;
  $('bQuiz').classList.toggle('hide', v < tune.final_tasks_sights); $('emo').classList.toggle('hide', pass.rank < 1 && !S.look.prop && !S.packed);
}
addEventListener('tune', updateStats); // the tweak panel moved a value
let toastT = 0;
function toast(msg, ms = 2600) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); if (mode === 'game' && canSpeak() && /“/.test(msg)) setTimeout(() => { if (!voice.run && t.textContent === msg) voice.row(voice.heard(msg)); }, 60); }
function addPoints(n) { S.points += n; updateStats(); save(); }

// ---------------------------------------------------------------- loop
let stepOut = null, nearDoor = null, held = null, boogie = 0;
let last = performance.now(), fpsAcc = 0, fpsN = 0, fpsCheck = 0, nearAct = null, capture = false, emote = 'dance', elapsed = 0, speed = 0, busy = 0, parts = [0, 0]; // parts of it: moving everything, giving the orders to draw; busy = milliseconds the program itself needs for a picture, without the graphics chip
function frame(now) {
  requestAnimationFrame(frame); if (rescue.lost) return; if (shell.open) { last = now; return; }
  const real = Math.min(1, (now - last) / 1000), dt = Math.min(0.05, real); last = now; elapsed += dt; r.time = elapsed; const began = performance.now();
  if (mode === 'game' && !late.on) { late.watch(real); routes.tick(real); thread.tick(real); pass.tick(real, $('cheer')); }
  if (mode === 'game' || mode === 'creator') {
    if (mode === 'game' && $('modal').classList.contains('hide')) updatePlayer(dt);
    else { player.play(quay?.nook.seated || (inside.room ? inside.trips.comfort : inside.night).seat ? 'sit' : 'idle'); if (jump.air || jump.landT > 0) { jump.air = false; jump.landT = 0; player.pos[1] = grid.ground(player.pos[0], player.pos[2]); } }
    player.update(dt);
    friends.gig.update(dt, player); { const open = !$('modal').classList.contains('hide'); if (!open) lane.calm(); if (photo.party.on) { if (inside.room || luas.rider || late.on) photo.party.over(); else photo.party.update(dt, player, open); } if (!open && !late.on && !luas.rider) photo.chase(Math.min(dt, 0.1), player, inside.room ? inside.id : null); lane.update(dt, player, !open && !inside.room && !late.on && !luas.rider && !dip && purse.free && purse.hour >= 18 && !$('fade').classList.contains('on')); } if (inside.room) { inside.update(dt, player); clockwork(dt); if (late.on) multi.publish(dt, false, ...late.ghost); else { hunt.update(dt); multi.publish(dt, false, S.name, S.look, { ...player, pos: outsidePos() }); } }
    else {
    for (const c of tourists) { const d = Math.hypot(c.pos[0] - player.pos[0], c.pos[2] - player.pos[2]); c.far = d; if (d < 14 && !S.helped[c.tour.id] && sound.on) voice.warm('tourists');
      if (d < 7) { c.play(S.helped[c.tour.id] ? 'idle' : 'talk'); const ty = Math.atan2(player.pos[0] - c.pos[0], player.pos[2] - c.pos[2]); c.yaw += angDiff(ty, c.yaw) * Math.min(1, dt * 4); } else c.play('idle');
      if (d < 90) c.update(dt); }
    for (const c of [...cast, ...talkers]) { c.far = Math.hypot(c.pos[0] - player.pos[0], c.pos[2] - player.pos[2]); if (c.far > 90 || !onStage(c)) continue; if (c.far < 16 && !c.away && sound.on) { voice.warm(packOf(c.chat)); if (c.chat?.quay === 'cart') voice.warm('ciara'); } c.play(c.walks ? 'walk' : c.seated ? 'sit' : c.far < 7 ? 'talk' : 'idle'); if (c.far < 7 && !c.chat?.still && !c.walks) c.yaw += angDiff(Math.atan2(player.pos[0] - c.pos[0], player.pos[2] - c.pos[2]), c.yaw) * Math.min(1, dt * 4); if (c.look.manner) friends.live(c, !$('modal').classList.contains('hide')); c.update(dt); }
    for (const c of statues) c.far = Math.hypot(c.pos[0] - player.pos[0], c.pos[2] - player.pos[2]);
    if (late.on) multi.publish(dt, false, ...late.ghost); else { hunt.update(dt); multi.star = pass.rank >= 5; multi.publish(dt, mode === 'game', S.name, S.look, player); } multi.update(dt, player.pos[0], player.pos[2]);
    pilgrim.update(player, !$('modal').classList.contains('hide') || !!luas.rider || late.on); quay.update(dt, player, false, !$('modal').classList.contains('hide')); pony.update(dt, player.pos); match.update(dt, player); swim.update(dt, player); traffic.update(dt, player); if ($('modal').classList.contains('hide') || !luas.rider) luas.update(dt, player); boat.update(dt, player, !$('modal').classList.contains('hide') && !!luas.rider); ducks.update(dt, player); festival.update(dt, player); clockwork(dt); animals.update(dt, player, false, !!luas.rider || !!dip); life.update(dt, player); if (!late.on) { clovers.update(dt, player.pos); letters.update(); } crowd.lean = tune.body_lean; crowd.update(dt, player, multi.remote.size ? [...tourists, ...multi.chars] : tourists, inView);
    }
    if (late.on) late.update(dt, !$('modal').classList.contains('hide'));
    inside.lounge.tick(dt); if (!inside.room && quay && !late.on) inside.night.outside($('modal').classList.contains('hide') ? dt : 0, player); r.meteor = inside.room ? null : inside.night.meteor; r.trail = inside.night.trail; updateCamera(dt); r.bits.update(dt, { chimneys: tune.chimney_smoke, amount: quality.shadows ? tune.particles : inside.lounge.burst > 0 ? 0.001 : 0, room: inside.open ? null : inside.room, grid, cam: cam.pos, look: cam.yaw, player, people: inside.open ? [player, ...inside.room.people] : [player, ...tourists, ...cast.filter(onStage), ...talkers, ...crowd.drawList], cold: inside.open || tune.evening > 0, rain: tune.evening > 0 ? tune.rain * (inside.open ? tune.sea_drizzle : 1) : 0, wet: tune.evening > 0 && tune.wet_ground > 0 && !(inside.open && !room0(player.pos)), speed: Math.hypot(move.x, move.z), air: jump.air, smoke: (inside.open ? inside.room : W).smoke, steam: (inside.open ? inside.room : W).steam, glows: inside.open ? inside.room.glows : quay?.nook.glows, park: inside.open ? () => false : inPark, soil, env: r.env });
    r.lastDt = dt; sound.update(dt, { party: photo.party.tune || friends.song, room: inside.room, tune: inside.home.hush ? null : inside.tune, mode, player, crowd, traffic, luas, match, swim, ducks, festival, W, yaw: cam.yaw, dip: !!dip, air: jump.air, fast: player.cur.clip === 'jog' ? player.runAt / player.speedMul * 14 / 30 : 0, reading: !$('modal').classList.contains('hide'), talks: !!voice.run });
    const t1 = performance.now(); if (!still) render(); const t2 = performance.now(); parts[0] += (t1 - began - parts[0]) * 0.05; parts[1] += (t2 - t1 - parts[1]) * 0.05;
    if (capture) { const f = capture; capture = false; if (typeof f === 'function') f(groupPhoto()); else finishPhoto(); }
    if (mode === 'game') { rescue.settle(!$('modal').classList.contains('hide')); rescue.tick(real); }
    if (mode === 'game') { updateMarkers(); updateAction(); aim = null; updateTarget(); updateMini(now); }
    // adaptive quality
    busy += (performance.now() - began - busy) * 0.05;
    frames++; fpsAcc += real; fpsN++; fpsCheck += real;
    if (fpsCheck > 4) { const fps = speed = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; fpsCheck = 0;
      if (!testing) adapt(fps); }
    if (mode === 'game' && !dip && !luas.rider && !inside.room && (Math.round(elapsed * 2) % 10 === 0)) { S.pos = [...player.pos]; S.yaw = player.yaw; }
  }
}
let good = 0, tried = false;
/** What one can choose in the menu. A choice stays as it is; only 'auto' changes the effects by itself. */
const GFX = { auto: 'automatic', beautiful: 'beautiful', medium: 'medium', fast: 'fast' };
function setGraphics(kind) {
  S.gfx = kind; tried = false; good = 0; const most = devicePixelRatio || 1;
  quality.shadows = kind !== 'fast'; quality.rich = kind === 'medium' ? 1 : 2; quality.scale = Math.min(most, kind === 'fast' ? 1.2 : 1.5); if (kind === 'beautiful' || kind === 'medium') quality.scale = Math.min(quality.scale, Math.max(1, Math.sqrt(tune.most_points * 1e6 / (innerWidth * innerHeight)))); cap = quality.scale; trial = null; kept = idle = fails = 0; wait = 1;
}
let cap = 1.5, wait = 1; // never sharper than at the start; how many measurements to leave out (loading, new size)
let trial = null, kept = 0, idle = 0, fails = 0; // the last change of sharpness, to be judged by the next measurement; kept = so many measurements without a new try, as a softer picture is no faster here; how often that was so; how often sharper was too slow
/**
 * The sharpness that suits this speed. Every change is a trial: softer only stays if it really makes the game faster (often it
 * is not the number of points that costs), sharper only if it stays smooth. So a stutter while loading does not blur the picture for good.
 */
function sharper(fps, now, least, most) {
  const was = trial; trial = null; if (kept > 0) kept--;
  if (was && now < was.from) { if (fps < was.fps * 1.08) { kept = ++idle < 3 ? 15 : Infinity; return was.from; } }
  else if (was && now > was.from && (fps < 27 || fps < 40 && fps < was.fps * 0.85)) { fails++; good = 0; return was.from; }
  good = fps >= 28 ? good + 1 : 0; let to = now;
  if (fps < 27 && !kept) to = Math.max(least, now * Math.max(0.6, Math.sqrt(fps / 32)));
  else if (good >= 2 && fails < 3) { to = Math.min(most, now * 1.25); good = 0; }
  if (Math.abs(to - now) < 0.02) return now; trial = { from: now, fps }; return to;
}
/** Too slow: first the costly effects go, then a little sharpness, then the shadows; the picture never gets coarser than the screen's own size. Very fast: full sharpness. */
function adapt(fps) {
  const most = Math.min(devicePixelRatio || 1, 2);
  if (S.gfx && S.gfx !== 'auto') { // chosen by hand: all effects stay; only the sharpness follows the speed, so that it runs smoothly
    if (wait > 0) { wait--; return; } const s = sharper(fps, quality.scale, Math.min(tune.least_sharp, most), Math.min(cap, most)); if (s === quality.scale) return; quality.scale = s; wait = 1; resize(); return;
  }
  if (fps < 13 && quality.shadows && quality.rich > 1) { quality.rich = 1; quality.scale = Math.min(quality.scale, 1.2); resize(); return; } // much too slow: two steps at once
  good = fps > 55 ? good + 1 : 0;
  if (fps < 24 && quality.scale > 1.5) { quality.scale = 1.5; tried = true; }
  else if (fps < 24 && quality.shadows && quality.rich > 1) quality.rich = 1;
  else if (fps < 22 && quality.scale > 1.2) quality.scale = 1.2;
  else if (fps < 22 && quality.shadows) quality.shadows = false;
  else if (fps < 20 && quality.scale > 1) quality.scale = 1;
  else if (good >= 3 && !tried && quality.shadows && quality.rich > 1 && quality.scale < most) { tried = true; quality.scale = most; }
  else return;
  resize(); setCrowdQuality();
}
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
function tryJump() {
  if (bikes.on && mode === 'game' && $('modal').classList.contains('hide')) return ring();
  if (dip || luas.rider || (inside.room ? inside.trips.comfort : inside.night).seat || games.shots.on || mode !== 'game' || !$('modal').classList.contains('hide') || jump.air || jump.landT > 0.12 || late.on && (late.chase.car || late.seat || late.fight || late.busy)) return;
  jump.air = true; jump.vy = tune.jump_speed * (pass.rank >= 4 ? tune.rank_jump : 1); pass.did('jump'); jump.t = 0; jump.landT = 0;
  player.play('jumpStart', 0.06, true); player.speedMul = 1.2;
}
let jam = 0; // for how long somebody has been in the way without a gap beside: after a moment they let the player through
const inTheWay = () => [...crowd.near, ...tourists, ...talkers].some(c => Math.hypot(c.pos[0] - player.pos[0], c.pos[2] - player.pos[2]) < 0.75);
const jammed = (wants, way, dt) => { if (wants && way < 0.3 * dt) { if (inTheWay()) jam += dt; } else if (jam > 0 && !inTheWay()) jam = 0; };
const peopleBlock = (nx, nz) => inside.room ? inside.blocked(nx, nz, player.pos[0], player.pos[2]) : jam > tune.let_through ? false : crowd.blocking(nx, nz, player.pos[0], player.pos[2], 0.5) || [...tourists, ...cast.filter(onStage), ...talkers].some(t => { const d = Math.hypot(t.pos[0] - nx, t.pos[2] - nz); return d < 0.5 && d < t.far; });
/** Go into a house: a short dark moment, then the room; the city stands still until one comes out again. */
const outsidePos = () => { const d = inside.door(inside.id); return [d.pos[0], W.grid.ground(d.pos[0], d.pos[1]), d.pos[1]]; };
function place(x, y, z, yaw) { getOffBike(); player.pos[0] = x; player.pos[1] = y; player.pos[2] = z; player.yaw = yaw; player.tilt = null; cam.yaw = yaw + Math.PI; cam.pitch = 0.22; cam.ty = null; cam.curDist = 0; move.x = move.z = 0; jump.air = false; jump.landT = 0; boogie = 0; player.play('idle', 0.01); player.speedMul = 1; }
function dark(fn) { const f = $('fade'); f.classList.add('on'); setTimeout(() => { fn(); setTimeout(() => f.classList.remove('on'), 90); }, 60); }
function goIn(id, from) { if (late.on && (late.chase.car || late.busy || late.fight) || dip || luas.rider || mode !== 'game' || $('fade').classList.contains('on')) return; getOffBike(); dark(() => enter(id, from)); }
(function soon() { if (!sound.on || !voice.has || mode !== 'game') return setTimeout(soon, 500); voice.warm('mission')?.then(() => voice.warm('street')); })(); // the first people one meets
setTimeout(function early() { sound.on && voice.has && mode === 'game' ? voice.warm('mrg') : setTimeout(early, 5000); }, 15000); // before anybody can walk to a pub
function enter(id, from) { closeModal(); if (inside.room && held === 'cup') put(null); // the cup stays where one drank it
  if (sound.on && ROOMS[id]) { voice.warm(m0(id)); if (isPub(id)) voice.warm('pubs'); if (isPub(id) || id === 'hostel') { voice.warm('mrg'); voice.warm('home'); if (id === 'hostel') { voice.warm('lounge'); voice.warm('night'); } } } const first = !S.rooms?.[id], m = inside.enter(id, from); if (ROOMS[id].shop || id === 'bewleys') sound.play('door', 0.4, { rate: 0.72 }); grid = m.grid; { const at = stepOut && m.doors?.find(q => q.id === stepOut) || m.start, [x, z] = grid.nearestWalkable(at.pos[0], at.pos[1], 4); place(x, m.open ? grid.ground(x, z) : 0, z, at.yaw); } S.pos = outsidePos(); S.yaw = inside.door(id).yaw; pass.did('enter', id); save(); sound.last = null; toast(first ? `${ROOMS[id].icon} ${inside.title()}. Look around!` : `${ROOMS[id].icon} ${inside.title()}`, 2600); if (m.docks) bikes.into(m); if (m.open && !stepOut) inside.trips.arrived(id); stepOut = null; }
/** Is the ground paved and wet here, on a day trip? */
const room0 = p => inside.room.wet ? inside.room.wet(p[0], p[2]) : p[0] <= 24;
const m0 = id => ROOMS[id].pack ? ROOMS[id].pack : ROOMS[ROOMS[id].inside]?.trip ? ROOMS[id].inside : isPub(id) ? 'pubs' : ROOMS[id].trip ? id : 'shops';
function goOut() { if (!inside.room || late.on && (inside.id === 'cell' || late.busy || late.fight) || $('fade').classList.contains('on')) return; if (inside.id === 'gravity') return goIn('guinness'); if (ROOMS[inside.id].inside === 'gaol') { stepOut = inside.id; return goIn('gaol'); } if (inside.id === 'phoenix') { getOffBike(); return dark(leave); } if (inside.away) { stepOut = inside.id; return goIn(ROOMS[inside.id].inside); } if ((inside.id === 'bus' || inside.id === 'coach') && !inside.trips.journey.home) return goIn(inside.id === 'bus' ? 'glendalough' : 'moher'); if (inside.open && !late.on) { inside.trips.journey.home = true; if (inside.id === 'howth') sound.play('train', 0.7); return goIn({ howth: 'dart', moher: 'coach' }[inside.id] || 'bus'); } if (inside.open || ['dart', 'bus', 'coach'].includes(inside.id)) return goIn('hostel'); dark(leave); }
function leave() { if (!inside.room) return; const d = inside.door(inside.id), p = outsidePos(); inside.leave(); bikes.home(); grid = W.grid; put(null); place(...p, d.yaw); crowd.prime(p[0], p[2]); S.pos = [...p]; S.yaw = d.yaw; save(); sound.last = null; for (const [k, el] of markEls) { el.remove(); markEls.delete(k); } }
/** Something in the player's hand while in a house; null = nothing. */
function put(prop) { if (!prop && !held) return; held = prop; player.look = { ...player.look, prop: prop || S.look.prop || null, propCol: prop === 'bag' ? '#1f8a4c' : S.look.propCol, ...(prop ? null : quay?.cosy.hand) }; player.applyLook(); }
function joinDance(m) { boogie = 9; emote = 'dance'; pass.did('dance'); put(null); const r = m.ring, a = Math.atan2(player.pos[0] - r.x, player.pos[2] - r.z); player.yaw = a + Math.PI; inside.applause(); if (!S.danced) { S.danced = true; addPoints(tune.points_find); toast(`💃 You are dancing! +${tune.points_find} points`, 3200); } else toast('💃 You are dancing!', 2200); }
/** Wave or dance in the street; people close by answer. */
function doEmote(clip) {
  if (dip || luas.rider || jump.air || mode !== 'game') return; getOffBike(); boogie = clip === 'dance' ? 8 : 2.2; emote = clip; pass.did(clip); const near = (inside.room ? inside.room.people : crowd.all).filter(c => c.far < 7 && !c.bronze && !c.static).sort((a, b) => a.far - b.far).slice(0, 2), say = clip === 'dance' ? ['Fair play to you!', 'Look at those moves!', 'Go on, you legend!'] : ['Howya!', 'Hiya!', 'Hello there!', 'How\'s it going?'];
  near.forEach((c, i) => setTimeout(() => { if (inside.room) inside.tell(c, say[(c.uid || i) % say.length]); else crowd.say(c, say); }, 500 + i * 900));
}
/** Take the DART to the other stop. */
function ride(from) {
  const to = W.dart.find(s => s.id !== from), [x, z] = grid.nearestWalkable(to.pos[0] + Math.sin(to.yaw) * 1.6, to.pos[1] + Math.cos(to.yaw) * 1.6, 12); Object.assign(player, { pos: [x, grid.ground(x, z), z] }); player.yaw = to.yaw; cam.yaw = player.yaw + Math.PI; cam.ty = null; cam.curDist = 0;
  crowd.prime(x, z); S.pos = [...player.pos]; save(); pass.did('dart'); sound.play('train', 0.8); toast(`🚆 You took the DART to ${to.name}.`, 3200);
}
/** The Luas: choose where to go, ride along, get off. */
function openLuas(from) {
  const here = STOPS[from]; openModal(`${head('🚊', 'The Luas', here.name + (here.irish ? ` · ${here.irish}` : ''))}<div class="body"><p>${gloss('The [[Luas]] is the [[tram]] in Dublin. Its name is the Irish word for “speed”. Get on the green line!')}</p><p><b>Where would you like to go?</b></p><div class="btnrow" style="flex-direction:column;align-items:stretch">${STOPS.map((s, i) => i === from ? '' : `<button class="btn" data-to="${i}">🚊 ${esc(s.name)}</button>`).join('')}</div></div>`, c => {
    c.querySelectorAll('.gl[data-w]').forEach(b => b.onclick = () => showTip(b)); c.querySelectorAll('[data-to]').forEach(b => b.onclick = () => { const to = +b.dataset.to; closeModal(); luas.board(from, to, player); document.body.classList.add('ride'); jump.air = false; player.play('idle'); cam.yaw = luas.rider.tram.yaw + Math.PI - 0.7; cam.pitch = 0.3; cam.ty = null; luas.stop = null; toast(`🚊 All aboard! Next stop: ${nextStop()}`, 4000); }); });
}
const nextStop = () => { const s = STOPS[luas.rider.tram.next === luas.rider.from ? luas.rider.from + Math.sign(luas.rider.to - luas.rider.from) : luas.rider.tram.next]; return s.name + (s.irish ? ` · ${s.irish}` : ''); };
function sail(from, to) { getOffBike(); put(null); emote = null; boogie = 0; closeModal(); boat.board(from, to, player); document.body.classList.add('ride'); jump.air = false; move.x = move.z = 0; stage(); cam.boatYaw = null; cam.yaw = boat.yaw + Math.PI - 0.6; cam.pitch = 0.3; cam.curDist = 0; sound.play('splash', 0.7); toast(`⛴️ Welcome on board! Next stop: ${STAGES[to].name}`, 4000); }
function getOff() {
  if (luas.rider.boat) {
    const q = boat.leave(), [x, z] = grid.nearestWalkable(q.pos[0], q.pos[1], 8); player.pos[0] = x; player.pos[2] = z; player.pos[1] = grid.ground(x, z); player.yaw = q.yaw; player.play('idle', 0.1); cam.yaw = q.yaw + Math.PI; cam.pitch = 0.2; cam.ty = null; cam.curDist = 0; cam.boatYaw = null; document.body.classList.remove('ride'); stage(); crowd.prime(x, z); S.pos = [...player.pos]; const first = !boat.S.rode; boat.S.rode = 1; if (first) addPoints(tune.points_tram); save(); return toast(`⛴️ ${q.name}. Mind the gap!${first ? ` +${tune.points_tram} points` : ''}`, 3600);
  }
  const s = luas.leave(W), [x, z] = grid.nearestWalkable(s.pos[0] + Math.sin(s.yaw) * -1.2, s.pos[1] - Math.cos(s.yaw) * 1.2, 10); player.pos[0] = x; player.pos[2] = z; player.pos[1] = grid.ground(x, z); player.yaw = Math.atan2(Math.cos(s.yaw), -Math.sin(s.yaw)); cam.yaw = player.yaw + Math.PI; cam.pitch = 0.2; cam.ty = null; cam.curDist = 0; document.body.classList.remove('ride'); crowd.prime(x, z); S.pos = [...player.pos]; save();
  photo.spotted('luas'); pass.did('luas'); if (!S.tram) { S.tram = true; addPoints(tune.points_tram); toast(`🚊 ${STOPS[s.stop].name}. Mind the step! +${tune.points_tram} points`, 4000); } else toast(`🚊 ${STOPS[s.stop].name}. Mind the step!`, 3000);
}
/** The player joins the Christmas swim, in a swimsuit and a Santa hat. */
function takeDip() {
  if (dip) return; dip = { look: player.look }; player.look = { ...player.look, top: 'tee', topCol: '#b3262e', pattern: 0, bottom: 'shorts', bottomCol: '#1f3a6b', shoeCol: player.look.skin, hat: 'santa', pack: null, cuffs: false }; player.applyLook(); player.far = 0; player.uid = 1; $('act').classList.add('hide');
  player.st = { phase: 'run', z: clamp(player.pos[2], LAY.BAY.edge.z0 + 2, LAY.BAY.edge.z1 - 3) }; swim.cheer = 5;
}
function endDip() { player.look = dip.look; player.applyLook(); player.speedMul = 1; player.play('idle'); swim.wet.delete(player); dip = null; pass.did('swim');
  if (!S.swam) { S.swam = true; addPoints(tune.points_swim); sound.play('found', 0.6); toast(`🎅 Brrr! You did the Christmas swim! +${tune.points_swim} points`, 4200); } else toast('🎅 Brrr! Now you need a hot tea.', 3200); }
/** On the rented bike: it rolls where it points, needs room for curves and goes on rolling. */
function updateBike(dt, ix, iy, m, run) {
  const steed = !!bikes.steed, legs = steed || late.on ? 2 : purse.legs, SLOW = steed ? tune.pony_speed : tune.bike_speed * Math.min(1, legs), FAST = steed ? tune.pony_fast : legs < 2 ? SLOW : tune.bike_fast, nose = steed ? 1.1 : 0.75, p = player.pos, yaw0 = player.yaw, v0 = move.v || 0; let want = 0;
  if (m > 0.12) { const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), off = angDiff(Math.atan2(fx * -iy - fz * ix, fz * -iy + fx * ix), player.yaw), side = Math.abs(off), rate = tune.bike_turn * (1.35 - 0.5 * Math.min(1, v0 / FAST)); player.yaw += Math.max(-rate * dt, Math.min(rate * dt, off)); want = (run ? FAST : SLOW) * Math.min(1, m * 1.15) * Math.max(0.2, 1 - Math.max(0, side - 0.15) * 0.75); }
  let v = v0 + (want - v0) * Math.min(1, dt * (want > v0 ? tune.bike_push : m > 0.12 ? 2.4 : 1.6)); if (!want && v < 0.25) v = 0;
  const stuck = !grid.canStand(p[0], p[2]), front = (x, z) => grid.walkable(x + Math.sin(player.yaw) * nose, z + Math.cos(player.yaw) * nose), tight = v < 2.5 || !front(p[0], p[2]), parts = Math.max(1, Math.ceil(v * dt / 0.2)), d = v * dt / parts, x0 = p[0], z0 = p[2]; let free = true;
  for (let i = 0; i < parts && v > 0; i++) { free = false; for (const a of [0, 0.3, -0.3, 0.6, -0.6, 0.95, -0.95, 1.3, -1.3]) { const x = p[0] + Math.sin(player.yaw + a) * d * Math.cos(a), z = p[2] + Math.cos(player.yaw + a) * d * Math.cos(a); if ((!stuck && !grid.canStand(x, z)) || (!tight && !front(x, z)) || peopleBlock(x, z)) continue; p[0] = x; p[2] = z; if (a) player.yaw += a * 0.12; free = true; break; } if (!free) break; }
  if (!free) v *= 0.3; move.v = v; move.x = Math.sin(player.yaw) * v; move.z = Math.cos(player.yaw) * v; const way = Math.hypot(p[0] - x0, p[2] - z0); jammed(m > 0.12, way, dt); bikes.roll(way, v, sound); if (!steed) S.biked = (S.biked || 0) + way / LAY.SCALE;
  const k = Math.min(1, dt * 6), lean = Math.max(-0.3, Math.min(0.3, -angDiff(player.yaw, yaw0) / Math.max(dt, 0.008) * v * (steed ? 0.005 : 0.016))); move.roll += (lean - move.roll) * k; const [y, sink] = steed ? [grid.smooth(p[0], p[2]), 0] : bikes.stand(p[0], p[2], player.yaw); move.nose = (move.nose || 0) + (sink - (move.nose || 0)) * Math.min(1, dt * 22); player.tilt = [steed ? 0 : move.nose, move.roll]; player.footing = null; player.play('sit', 0.15); player.speedMul = 1; p[1] += (y - p[1]) * Math.min(1, dt * (steed ? 14 : 22));
}
function getOnBike(i = -1) { put(null); emote = null; boogie = 0; jump.air = false; jump.landT = 0; move.x = move.z = move.v = move.roll = 0; player.look = { ...player.look, prop: null }; player.applyLook(); bikes.mount(player, i); if (i >= 0) { photo.spotted('bike'); cam.yaw = player.yaw + Math.PI; cam.curDist = 0; } bikeButtons(); pass.did('bike'); sound.play('bikebell', 0.5); if (!S.onBike) { S.onBike = 1; save(); toast('🚲 Ride like you walk. RUN = faster, 🔔 = ring the bell. Keep left!', 5000); } }
/** Onto the back of Duchess; on the way home the arrow then points to Jodie. */
function getOnPony() { put(null); emote = null; boogie = 0; jump.air = false; jump.landT = 0; move.x = move.z = move.v = move.roll = 0; player.look = { ...player.look, prop: null }; player.applyLook(); bikes.saddle(player, pony); bikeButtons(); photo.spotted('pony'); sound.play('neigh', 0.5); if (S.target === 'steed:0') S.target = S.pony.end ? null : 'chat:pony-jodie'; if (!S.onPony) { S.onPony = 1; toast('🐴 Ride like you walk. RUN = gallop! Tap 🐴 and she answers.', 5000); } save(); }
function getOffBike() { if (!bikes?.on) return; bikes.leave(player); move.x = move.z = move.v = move.roll = 0; applyPlayerLook(); bikeButtons(); if (!inside.room) S.pos = [...player.pos]; save(); }
function bikeButtons() { const on = bikes.on; $('offBike').classList.toggle('hide', !on); $('offBike').textContent = on ? `${bikes.steed ? '🐴' : '🚲'} Get off` : '🚲 Get on'; $('jump').classList.toggle('bell', on); $('jump').textContent = bikes.steed ? '🐴' : on ? '🔔' : 'JUMP'; $('jump').setAttribute('aria-label', bikes.steed ? 'Let her neigh' : on ? 'Ring the bell' : 'Jump'); }
let rung = 0;
function ring() { if (Date.now() - rung < 700) return; rung = Date.now(); sound.play(bikes.steed ? 'neigh' : 'bikebell', 0.7); const c = crowd.near.filter(q => q.far < 7 && !q.ride).sort((a, b) => a.far - b.far)[0]; if (c) crowd.say(c, bikes.steed ? ['Is that a pony?!', 'Ah, look at her!', 'Lovely pony!'] : ['Mind yourself!', 'Lovely bell!', 'Howya!']); }
function updatePlayer(dt) {
  if (dip) { if (player.st.phase === 'air' || player.st.phase === 'under') { const k = Math.min(1, dt * 2.6); let a = 2.05 - cam.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); cam.yaw += a * k; cam.pitch += (0.22 - cam.pitch) * k; } // swing round to the sea, so the rocks and the people are in view
    if (swim.dip(player, Math.min(dt, 0.05))) endDip(); return; }
  if (luas.rider) { if ((luas.rider.boat ? boat : luas).carry(player)) getOff(); return; } if (games.shots.on) return games.shots.update(dt);
  let ix = joy.x, iy = joy.y;
  if (keys.KeyW || keys.ArrowUp) iy -= 1; if (keys.KeyS || keys.ArrowDown) iy += 1; if (keys.KeyA || keys.ArrowLeft) ix -= 1; if (keys.KeyD || keys.ArrowRight) ix += 1;
  let m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; m = 1; }
  if (late.on) { const fast = running || pad.run || keys.ShiftLeft || keys.ShiftRight || (joy.id !== null && m > 0.97); if (late.steer(dt, ix, iy, m, fast)) { move.x = move.z = 0; jump.air = false; jump.landT = 0; return; } const a = late.sway, c = Math.cos(a), s = Math.sin(a); [ix, iy] = [ix * c - iy * s, ix * s + iy * c]; }
  if (bikes.on) return updateBike(dt, ix, iy, m, running || pad.run || keys.ShiftLeft || keys.ShiftRight || (joy.id !== null && m > 0.97));
  { const c = inside.room ? inside.trips.comfort : inside.night; if (c.seat) { boogie = 0; if (m > 0.3) c.rise(player); else { player.pos.splice(0, 3, ...c.seat.pos); player.yaw = c.seat.yaw; player.tilt = null; player.footing = null; move.x = move.z = 0; player.play('sit', 0.2); return; } } }
  if (boogie > 0) { boogie -= dt; if (m > 0.12 || boogie <= 0) { boogie = 0; player.play('idle', 0.25); } else { player.play(emote, 0.25); player.speedMul = 1; if (emote === 'dance') player.yaw += dt * 0.5; player.pos[1] += (grid.smooth(player.pos[0], player.pos[2]) - player.pos[1]) * Math.min(1, dt * 12); return; } }
  const run = running || pad.run || keys.ShiftLeft || keys.ShiftRight || (joy.id !== null && m > 0.97);
  const moving = m > 0.12;
  let wx = 0, wz = 0, yaw0 = player.yaw; const v0 = Math.hypot(move.x, move.z);
  if (moving) {
    const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw); const rx = -fz, rz = fx;
    const mx = fx * -iy + rx * ix, mz = fz * -iy + rz * ix; const ml = Math.hypot(mx, mz) || 1;
    const ty = Math.atan2(mx, mz), hurry = Math.max(0, Math.min(1, (v0 - 4) / 4)), off = angDiff(ty, player.yaw), back = Math.abs(off) > 2 && v0 > 4; // back: a runner who wants the other way brakes first
    // from a run into a sprint: the longer one runs on, the faster, up to sprint_speed; sharp turns cost speed
    const legs = late.on ? 2 : purse.legs, top = inside.room && !inside.open ? Math.min(tune.room_speed, tune.run_speed) : tune.run_speed * Math.min(1, legs), best = inside.room && !inside.open || legs < 2 ? top : Math.max(top, tune.sprint_speed) * (pass.rank >= 3 ? tune.rank_sprint : 1);
    move.top = run ? Math.min(best, Math.max(top, Math.min(move.top || 0, v0 + 1.5)) + (v0 > top * 0.85 && m > 0.9 ? tune.sprint_build * dt : 0)) - Math.max(0, Math.abs(off) - 0.5) * hurry * 6 * dt : 0;
    const speed = (run ? Math.max(top, move.top) : tune.walk_speed) * Math.min(1, m * 1.2) * (jump.landT > 0.25 ? 0.5 : 1) * (back ? 0.25 : 1);
    player.yaw += off * Math.min(1, dt * (jump.air ? 4 : 10 + (tune.run_turn - 10) * hurry));
    const go = hurry > 0 ? ty - off * (1 - Math.min(1, dt * tune.run_turn)) * hurry : ty; wx = Math.sin(go) * speed; wz = Math.cos(go) * speed; // at speed one runs where the body points: a curve instead of a corner
  }
  // weight: speed builds up and runs out, much less so in the air
  const grip = Math.min(1, dt * (jump.air ? tune.air_grip : (moving ? tune.start_grip : tune.stop_grip) * (1 - 0.5 * Math.max(0, Math.min(1, (v0 - 4) / 4))))); move.x += (wx - move.x) * grip; move.z += (wz - move.z) * grip;
  const v = Math.hypot(move.x, move.z), was = [player.pos[0], player.pos[2]];
  if (v > 0.08) { // against a wall or a person: slide along it, slower the more directly one runs into it
    const ok = (x, z) => grid.canStand(x, z) && !peopleBlock(x, z); let free = false;
    const parts = Math.max(1, Math.ceil(v * dt / 0.2)), dT = dt / parts; // fast runners in small steps, so that nobody gets through a thin wall
    for (let part = 0; part < parts; part++) { free = false; for (const a of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.35, -1.35]) { const c = Math.cos(a), e = Math.sin(a), k = Math.abs(a) > 0.1 ? c * 0.95 : 1, dx = (move.x * c + move.z * e) * k, dz = (move.z * c - move.x * e) * k; if (!ok(player.pos[0] + dx * dT, player.pos[2] + dz * dT)) continue; player.pos[0] += dx * dT; player.pos[2] += dz * dT; if (a) { move.x = dx; move.z = dz; } free = true; break; } if (!free) break; }
    if (!free) { move.x *= 0.2; move.z *= 0.2; }
  } else move.x = move.z = 0;
  if (!inside.room) jammed(m > 0.12, Math.hypot(player.pos[0] - was[0], player.pos[2] - was[1]), dt);
  const going = Math.hypot(move.x, move.z); if (going > 4) pass.did('run', null, going * dt / LAY.SCALE);
  if (!jump.air && jump.landT <= 0.2) {
    if (going > 0.35 && (moving || going > 0.9)) { const fade = jump.landT > 0 ? 0.15 : 0.25; if (going > (player.cur.clip === 'jog' ? 2.6 : 3)) player.run(going, fade); else { player.play('walk', fade); player.speedMul = Math.max(0.45, going / 1.75 / player.scale); } }
    else if (jump.landT <= 0) { player.play('idle', 0.22); player.speedMul = 1; }
  }
  { const lean = Math.max(-0.1, Math.min(0.13, (going - v0) / Math.max(dt, 0.008) * 0.02)), turn = Math.max(-0.16, Math.min(0.16, -angDiff(player.yaw, yaw0) / Math.max(dt, 0.008) * going * 0.012)), k = Math.min(1, dt * 7); move.pitch += (lean * tune.body_lean - move.pitch) * k; move.roll += (turn * tune.body_lean - move.roll) * k; player.tilt = [move.pitch, move.roll]; }
  // vertical: jumping and following the ground
  const gy = grid.smooth(player.pos[0], player.pos[2]); player.footing = jump.air || jump.landT > 0 ? null : grid;
  if (jump.air) {
    jump.t += dt; jump.vy -= tune.gravity * dt; player.pos[1] += jump.vy * dt;
    if (jump.t > 0.3) { player.play('jumpLoop', 0.22); player.speedMul = 1; }
    if (jump.vy < 0 && player.pos[1] <= gy) {
      player.pos[1] = gy; jump.air = false; jump.landT = moving ? 0.3 : 0.6;
      player.play('jumpLand', 0.07, true, 0.08); player.speedMul = 1.5; if (!inside.room || inside.open) inside.lounge.land(player.pos, !inside.open || room0(player.pos));
    }
  } else {
    if (jump.landT > 0) { jump.landT -= dt; if (jump.landT <= 0 && !moving) { player.play('idle', 0.3); player.speedMul = 1; } }
    player.pos[1] += (gy - player.pos[1]) * Math.min(1, dt * 12);
  }
}
function updateCamera(dt) {
  const p = player.pos; if (luas?.rider?.boat && !cam.creator) return boat.camera(cam, player, angDiff);
  if (cam.creator) {
    { const o = angDiff((cam.face ?? player.yaw + 0.35), player.yaw); player.gaze = Math.abs(o) < 1.25 ? o : null; } // looks at you
    const pr = $('creator').getBoundingClientRect(); const bottomPanel = pr.top > 20;
    const near = cam.close = (cam.close || 0) + ((cam.zoom ? 1 : 0) - (cam.close || 0)) * Math.min(1, dt * 8 || 1), d = (bottomPanel ? 4.4 : (innerWidth < innerHeight ? 4.6 : 3.6)) * (1 - 0.72 * near), tall = (player.m.kind === 'm' ? 1.68 : 1.635) * player.scale; const yaw = cam.face ??= player.yaw + 0.35;
    const pos = [p[0] + Math.sin(yaw) * d, p[1] + 1.3 + (tall + 0.06 - 1.3) * near, p[2] + Math.cos(yaw) * d]; const fx = p[0] - pos[0], fz = p[2] - pos[2], fl = Math.hypot(fx, fz) || 1; const rx = -fz / fl, rz = fx / fl;
    const k = 2 * d * Math.tan(0.475) / innerHeight; // world units per CSS pixel at the character
    const sx = bottomPanel ? 0 : ((pr.right + innerWidth) / 2 - innerWidth / 2) * k;
    const sy = bottomPanel ? (innerHeight / 2 - pr.top / 2) * k : 0;
    cam.pos = pos; cam.tgt = [p[0] - rx * sx, p[1] + 0.95 + (tall - 0.95) * near - sy, p[2] - rz * sx]; return; }
  const eye = dip ? Math.max(p[1], -2.9) : p[1]; cam.ty = cam.ty == null ? eye : cam.ty + (eye - cam.ty) * Math.min(1, dt * 6);
  const tgt = [p[0], cam.ty + 1.55 * player.scale, p[2]];
  const cp = Math.cos(cam.pitch), dir = [Math.sin(cam.yaw) * cp, Math.sin(cam.pitch), Math.cos(cam.yaw) * cp];
  // a sprinter: the camera falls back a little, sees wider, moves with the steps and swings behind the runner
  const fast = dip || luas?.rider || inside.room && !inside.open || jump.air ? 0 : Math.max(0, Math.min(1, (Math.hypot(move.x, move.z) - 5) / 4)) * tune.run_camera; cam.fast = (cam.fast || 0) + ((jump.air ? Math.min(cam.fast || 0, 1) : fast) - (cam.fast || 0)) * Math.min(1, dt * 2.5);
  if (late.on && late.chase.car && drag == null && !pad.looking && Math.abs(late.chase.v) > 1) { const o = angDiff(late.chase.car.yaw + (late.chase.v < 0 ? cam.yaw - late.chase.car.yaw : Math.PI), cam.yaw); cam.yaw += o * Math.min(1, dt * 1.8); }
  if (fast > 0 && drag == null && !pad.looking) { const o = angDiff(player.yaw + Math.PI, cam.yaw), side = Math.abs(o); if (side < 2.2) cam.yaw += o * Math.min(1, dt * 1.1 * fast); }
  let d = luas?.rider ? tune.tram_camera : cam.dist * (1 + 0.04 * cam.fast) * (late.on && late.chase.car ? late.chase.car.kind === 'bus' ? 2.3 : 1.5 : 1); if (luas?.rider) { const t = luas.rider.tram; cam.yaw += angDiff(t.yaw, cam.tramYaw ?? t.yaw); cam.tramYaw = t.yaw; } else cam.tramYaw = null;
  if (inside.room) d = inside.sight(tgt, dir, inside.open ? cam.dist * (1 + 0.04 * cam.fast) : Math.min(cam.dist, tune.room_camera * cam.dist / 5.6)); else if (!dip) for (let s = 0.6; s < d; s += 0.35) { const x = tgt[0] + dir[0] * s, y = tgt[1] + dir[1] * s, z = tgt[2] + dir[2] * s; if (grid.tallAt(x, z) > y - 0.2 || (!grid.walkable(x, z) && y < 2.2 && grid.ground(x, z) > -1)) { d = Math.max(1.2, s - 0.4); break; } }
  cam.curDist = cam.curDist ? cam.curDist + (d - cam.curDist) * Math.min(1, dt * (d < cam.curDist ? 14 : 3)) : d;
  const cd = cam.curDist, up = inside.room ? 0 : inside.night.gaze; cam.tgt = up > 0 ? [tgt[0], tgt[1] + Math.tan(up) * cd, tgt[2]] : tgt; cam.pos = [tgt[0] + dir[0] * cd, Math.max(tgt[1] - 1.2, tgt[1] + dir[1] * cd), tgt[2] + dir[2] * cd];
}
let planes = null;
const inView = (c) => { if (!planes) return true; const s = c.scale || 1; return boxVisible(planes, [c.pos[0] - s, c.pos[1], c.pos[2] - s], [c.pos[0] + s, c.pos[1] + 2 * s, c.pos[2] + s]); };
function setCrowdQuality() { crowd.maxDraw = quality.shadows ? 40 : 22; crowd.lodDist = 12; }
const soil = (x, z) => { const m = inside.open && inside.room; if (m) return !m.sward ? null : m.sward(x, z) ? 'grass' : m.ground(x, z) > 0.6 ? 'path' : null; if (inside.room) return null; const h = grid.h[grid.idx(x, z)]; return onLawn(x, z) ? 'grass' : h === 9 && !(tune.evening > 0) ? 'path' : null; }; // what the shoes throw up
const LAWN = [104, 134, 66], onLawn = (x, z) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([a, b]) => { const i = grid.idx(x + a, z + b); return i >= 0 && grid.h[i] === 7; }) /* a slope is as high as a lawn only for a hand's breadth */, citySward = (x, z) => { const i = grid.idx(x, z); return i < 0 || !grid.walk[i] || grid.tall[i] || !onLawn(x, z) ? null : [inPark(x, z) ? 0.06 : 0.07, LAWN, 0.13]; }; // the lawns of the city are cut
const inPark = (x, z) => { const [x0, z0, x1, z1] = LAY.GREEN.park; return x > x0 && x < x1 && z > z0 && z < z1; };
/** The height of the water that can be seen from here, or null: the lake in the park, else the river and the bay. Looked up a few times a second. */
const water = { t: -1, y: null };
function waterNear(p) {
  if (r.time >= water.t && r.time - water.t < 0.3) return water.y; water.t = r.time; water.y = null; const g = W.grid, fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), [lx, lz, rx, rz] = LAY.GREEN.lake;
  if (Math.abs(p[0] - lx) < rx + 30 && Math.abs(p[2] - lz) < rz + 34) return water.y = 0.13; if (p[0] > LAY.OLD_EAST - 60) return water.y = -2.4;
  for (let a = -5; a <= 5 && water.y === null; a++) { const c = Math.cos(a * 0.16), s = Math.sin(a * 0.16), dx = fx * c - fz * s, dz = fz * c + fx * s; for (let d = 1; d < 56; d += 2.5) { const k = g.idx(p[0] + dx * d, p[2] + dz * d); if (k >= 0 && g.h[k] <= -200) { water.y = -2.4; break; } } }
  return water.y;
}
let truce = null; // the street players on St Stephen's Green
let pony = null; // Duchess, who runs away (pony.js)
let paper = null; // the small newspaper in Abbey Street
let boat = null; // the boat on the Liffey and its passengers
let pilgrim = null; // the stamps along Thomas Street and James's Street
let quay = null; // small meetings on the way along the river
let bikes = null; // the bikes to rent
/** On the way to or from a trip? */
const riding = () => !!inside.room && ['bus', 'dart', 'coach'].includes(inside.id);
/** The hours go by in the street, in houses and on trips, but not while one reads, sits on a tram or travels to a trip. */
function clockwork(dt) { const quiet = $('modal').classList.contains('hide') && !luas.rider && !dip && !games.shots.on && !late.on && !riding(); weather.update(dt, quiet && !$('fade').classList.contains('on')); if (quiet) purse.tick(dt, inside.open ? 'trip' : inside.room ? 'room' : 'city', Math.hypot(move.x, move.z), !bikes.on ? '' : bikes.steed ? 'pony' : 'bike'); }
const turning = {}; let drawn = 0, hide = null; // pictures so far; what the houses hide
function render() {
  hide ||= new Hidden(r);
  const w = cv.width, h = cv.height;
  m4.perspective(proj, cam.lens || 0.95 * (1 + 0.13 * (mode === 'game' ? cam.fast || 0 : 0)), w / h, 0.2, quality.far + 120); r.metre = proj[5] * h / 2; m4.lookAt(viewM, cam.pos, cam.tgt, [0, 1, 0]);
  m4.mul(r.vp, proj, viewM); m4.invert(r.invVP, r.vp); r.cam = cam.pos;
  const pl = frustumPlanes(r.vp); planes = pl;
  const p = player.pos; const lodD = crowd.lodDist, room = inside.room, open = inside.open, walls = room && !open, meshes = room ? room.meshes : W.meshes, solid = room ? room.solid : W.meshes;
  for (const m of meshes) m.off = Math.hypot(Math.max(m.min[0] - cam.pos[0], 0, cam.pos[0] - m.max[0]), Math.max(m.min[2] - cam.pos[2], 0, cam.pos[2] - m.max[2])); hide.on = !room && tune.hide > 0; if (!room) hide.begin(meshes, pl, cam.pos); r.nearTo = tune.detail_far; r.simple = false; const near = [...meshes].sort((a, b) => a.off - b.off); // the nearest first: what they hide costs almost nothing
  const fixed = room ? room.people.filter(c => c.far <= 75 && inView(c)) : [...tourists, ...cast.filter(onStage), ...talkers, ...quay.figures(), ...lane.figures(), ...photo.party.figures(), ...boat.figures(), ...statues, ...multi.chars, ...(late.on ? late.chase.guards : [])].filter(c => c.far <= 75 && inView(c)); for (const c of fixed) c.lod = c.far > lodD ? (c.far > crowd.tiny ? 3 : c.far > 19 ? 2 : 1) : false;
  const shut = room ? [] : meshes.filter(m => m.hid), behind = c => shut.some(m => c.pos[0] > m.min[0] && c.pos[0] < m.max[0] && c.pos[2] > m.min[2] && c.pos[2] < m.max[2] && c.pos[1] + 2.6 < m.max[1]); // who stands in a piece of the city that the houses hide is hidden, too
  const chars = [...(luas.rider && !luas.rider.boat || late.on && late.chase.car ? [] : [player]), ...fixed, ...(room ? [] : crowd.drawList)]; player.lod = false; for (const c of chars) c.gone = c !== player && shut.length > 0 && behind(c);
  Character.ink = tune.ink_line; Character.eyes = tune.eye_size; Character.sway = tune.swing; { const g = room?.gust ? room.gust(...player.pos) * tune.wind : 0; Character.breeze = g ? [room.wind[0] * g, room.wind[1] * g, room.t] : null; r.wind = Character.breeze; } Character.loose = [tune.loose_walk, tune.loose_stand];
  r.shadowOn = quality.shadows ? 1 : 0; r.relief = quality.shadows ? tune.relief_strength : 0; r.recess = quality.shadows ? tune.window_depth : 0; r.gloss = quality.shadows ? tune.gloss_strength : 0; r.shadowSoft = quality.shadows ? tune.shadow_softness : 0; const rich = quality.shadows && quality.rich > 1; r.pbr = rich && tune.real_materials > 0; r.folds = quality.shadows ? tune.cloth_folds : 0; r.cobbles = rich ? tune.cobble_depth : 0; r.evening.spark = quality.shadows ? tune.rain_sparkle : 0; r.fogAmount = tune.volume_mist; r.fogFloor = Math.max(0, p[1]); r.aoStrength = rich ? tune.occlusion_strength : 0; r.haze = rich ? tune.light_shafts : 0; r.film = [quality.shadows ? tune.film_look : 0, tune.film_exposure, quality.shadows ? tune.photo_look : 0]; r.dirt = quality.shadows ? (inside.room ? [tune.wear * 0.35, 0] : [tune.wear, 1]) : [0, 0];
  const eve = r.evening, amt = tune.evening, dusk = amt > 0, sky = weather.photo; r.env = window.CONFIG.evening.value > 0 ? weather.env : dayEnv; eve.mood = tune.mist_mood;
  eve.bounce = [walls ? [0.42, 0.4, 0.36] : open || inPark(cam.pos[0], cam.pos[2]) ? [0.42, 0.52, 0.24] : [0.5, 0.47, 0.46]][0].map(v => v * tune.bounce_light); eve.home = weather.home; eve.set = dusk ? [amt, tune.wet_ground, tune.ps2_look, 0] : [0, 0, 0, 0]; eve.glow = dusk ? tune.lamp_glow : 0; eve.most = tune.lamp_most * (walls ? 1.3 : 1 / Math.max(0.1, amt)); eve.mirrorOn = dusk && rich && tune.wet_ground > 0 && tune.street_mirror > 0;
  Character.rain = dusk && tune.rain > 0 && !room; if (open) eve.mirrorOn &&= !room.lake && (room.wet ? room.wet(cam.pos[0], cam.pos[2]) : cam.pos[2] < 30 && cam.pos[0] < 32); // the harbour is wet, the cliffs are not
  r.openSea = open ? room.lake ? 2 : 1 : 0; if (open) { r.env = amt >= 1 ? room.env : dusk ? mixLight(room.day, room.env, amt, turning) : room.day; sky.sun = (sky.dusk ? room.env : room.day).sun; r.env.fog[1] = quality.far > 300 ? 640 : quality.far + 60; if (r.foam && room.foam) r.foam.set(room.foam); r.haze *= 0.35; if (dusk) { r.film[1] *= 1 + 0.25 * amt; eve.pick(room.lights, cam.pos[0] - Math.sin(cam.yaw) * 9, cam.pos[2] - Math.cos(cam.yaw) * 9); } } else
  if (room) { r.env = room.env; eve.home = 0.4; eve.set = [1, 0, tune.ps2_look, 0]; eve.glow = room.glow * tune.room_light; eve.mirrorOn = false; r.film[1] *= 1.2; r.haze = 0; eve.pick(room.lights, p[0] - Math.sin(cam.yaw) * 3, p[2] - Math.cos(cam.yaw) * 3); } else
  if (dusk) { r.film[1] *= 1 + 0.25 * amt; r.haze *= 1 - 0.6 * amt; eve.pick(W.lights, cam.pos[0] - Math.sin(cam.yaw) * 9, cam.pos[2] - Math.cos(cam.yaw) * 9); }
  r.photo.set(quality.shadows && !walls ? sky.on : 0, sky.dusk, sky.sun); r.stars = open && room.night || 0; if (r.stars && r.photo.now) r.photo.now.bright *= 1 - 0.93 * r.stars; r.noise = quality.shadows && !walls ? tune.noise_detail * (open ? 0.3 : 1) : 0; r.deep = quality.shadows ? tune.skin_depth : 0;
  r.grade = gradeFor(open ? amt > 0.5 ? 'evening' : 'sea' : room ? 'room' : cam.pos[0] > 330 ? 'sea' : inPark(cam.pos[0], cam.pos[2]) ? 'park' : amt > 0.5 ? 'evening' : 'day', quality.shadows ? tune.colour_grade : 0, r.lastDt || 0.03);
  if (quality.shadows) {
    r.updateShadow([p[0], p[1], p[2]], walls ? 14 : 45);
    r.simple = true; r.beginShadow(); r.useStatic(true); const lit = frustumPlanes(r.lightVP); // only what can throw a shadow into the map
    for (const m of solid) if (Math.abs((m.min[0] + m.max[0]) / 2 - p[0]) < 110 && Math.abs((m.min[2] + m.max[2]) / 2 - p[2]) < 110 && boxVisible(lit, m.min, m.max)) r.drawMesh(m);
    if (walls) { inside.pup.draw(r, room); inside.morning.draw(r, room); inside.home.draw(r, room); inside.lounge.draw(r, room); inside.night.draw(r, room); inside.trips.draw(r, room); }
    if (!room) { traffic.draw(r, p, 60); bikes.draw(p, 40, multi.chars); quay.draw(p, 40); luas.draw(r, p, 60); boat.draw(p, 60); } else if (room.docks) bikes.draw(p, 40, room.riders);
    r.drawCut(); let n = 0; for (const c of chars) if (c === player || (c.far < 32 && n++ < 14)) c.draw(r, true, c === player || c.far < 8 ? 1 : c.far < 16 ? 2 : 3);
    r.endShadow(); r.simple = false;
  }
  if (r.aoStrength > 0 || r.haze > 0) {
    r.nearTo = tune.detail_far * 0.4; r.beginOcclusion(w, h); r.useStatic(true);
    for (const m of near) if (m.off < AO_FAR && !(m.hid && !room) && boxVisible(pl, m.min, m.max)) r.drawMesh(m);
    if (!room) { traffic.draw(r, cam.pos, AO_FAR); bikes.draw(cam.pos, AO_FAR, multi.chars); quay.draw(cam.pos, AO_FAR); luas.draw(r, cam.pos, AO_FAR); boat.draw(cam.pos, AO_FAR); } else if (room.docks) bikes.draw(cam.pos, AO_FAR, room.riders);
    r.drawCut(); for (const c of chars) if (c === player || c.far < AO_FAR && !c.gone) c.draw(r, true, c === player || c.far < 7 ? 1 : c.far < 18 ? 2 : 3);
    r.nearTo = tune.detail_far; if (r.aoStrength > 0) { const l = eve.lamps, d = walls && l[3] > 0 ? [l[0] - p[0], l[1] - p[1] - 0.4, l[2] - p[2]] : r.env.sun, q = Math.hypot(...d); r.ao.end(proj, tune.occlusion_radius, [d[0] / q, d[1] / q, d[2] / q, tune.contact_shadows]); }
    if (r.haze > 0) r.shafts.run(proj, quality.far + 120);
  }
  drawn++; if (eve.mirrorOn && eve.due(0, drawn, cam.pos)) eve.mirror(w, h, seen => { r.simple = true; r.useStatic(false);
    for (const m of near) if (Math.hypot(Math.max(m.min[0] - cam.pos[0], 0, cam.pos[0] - m.max[0]), Math.max(m.min[2] - cam.pos[2], 0, cam.pos[2] - m.max[2])) < 65 && boxVisible(seen, m.min, m.max)) r.drawMesh(m);
    if (open) room.draw(r, cam.pos, null, true); else { traffic.draw(r, cam.pos, 65); bikes.draw(cam.pos, 30, multi.chars); luas.draw(r, cam.pos, 65); boat.draw(cam.pos, 65); }
    r.drawCut(); for (const c of chars) if (c === player || c.far < 14) c.draw(r, false, c === player || c.far < 6 ? 1 : 2); });
  eve.waterOn = 0; if (rich && !walls && tune.water_mirror > 0) { const y = open ? room.level : waterNear(cam.pos); if (y !== null) { eve.waterOn = tune.water_mirror; eve.waterY = y; const reach = y < 0 ? 170 : 110;
    if (eve.due(1, drawn, cam.pos)) eve.mirror(w, h, seen => { r.simple = true; r.useStatic(false); // the river, the bay and the lake show what stands around them
      for (const m of near) if (Math.hypot(Math.max(m.min[0] - cam.pos[0], 0, cam.pos[0] - m.max[0]), Math.max(m.min[2] - cam.pos[2], 0, cam.pos[2] - m.max[2])) < reach && m.max[1] > y && boxVisible(seen, m.min, m.max)) r.drawMesh(m);
      if (open) room.draw(r, cam.pos, null, true); else { traffic.draw(r, cam.pos, 60); quay.draw(cam.pos, 40); luas.draw(r, cam.pos, 90); boat.draw(cam.pos, 90); ducks.draw(r); animals.draw(r, cam.pos); festival.draw(r, cam.pos); } r.drawCut(); for (const c of chars) if (c === player || c.far < 26) c.draw(r, false, c === player || c.far < 6 ? 1 : c.far < 16 ? 2 : 3); }, true); } }
  r.simple = false; eve.sort(pl); r.beginMain(w, h); r.useStatic(false);
  const far = quality.far + 70;
  for (const m of near) { if (m.hid && !room) continue; const cx = (m.min[0] + m.max[0]) / 2, cz = (m.min[2] + m.max[2]) / 2; if (Math.hypot(cx - cam.pos[0], cz - cam.pos[2]) > far + 45) continue; if (boxVisible(pl, m.min, m.max)) r.drawMesh(m); }
  if (!room) { traffic.draw(r, cam.pos); bikes.draw(cam.pos, 90, multi.chars); quay.draw(cam.pos); luas.draw(r, cam.pos); boat.draw(cam.pos); life.draw(cam.pos); match.draw(r); swim.draw(r); ducks.draw(r); animals.draw(r, cam.pos); festival.draw(r, cam.pos); clovers.draw(r, cam.pos); photo.party.draw(r, clovers.lit); r.drawWalls(); hide.ask(near); } else if (open) { room.draw(r, cam.pos, animals); photo.draw(r, room); if (room.docks) bikes.draw(cam.pos, 90, room.riders); } else { inside.pup.draw(r, room); inside.morning.draw(r, room); inside.home.draw(r, room); inside.lounge.draw(r, room); inside.night.draw(r, room); inside.trips.draw(r, room); } r.drawCut(); if (!walls) r.drawWater(open ? room.water : W.water);
  for (const c of chars) if (!c.gone) c.draw(r, false, c.lod);
  if (rich && !walls && tune.grass_blades > 0) { const g = r.wind, l = g && Math.hypot(g[0], g[1]), tall = tune.grass_height, sw = open ? room.sward : citySward; r.blades ||= new Blades(r); r.blades.draw(cam.pos, p, { density: tune.grass_blades, tall, sward: sw, key: open ? room.id : 'city', feet: [player, ...chars.filter(c => c !== player && c.far < 9)].map(c => [...c.pos, 0.55]), wind: l > 0 ? [g[0] / l, g[1] / l, 0.35 + Math.min(1, l) * 0.6] : [0.8, 0.5, 0.3], dt: r.lastDt || 0 }); }
  if (walls && room.hearths?.length) { r.flames ||= new Flames(r); r.flames.draw(room.hearths, r.lastDt || 0, Math.round(tune.fire_steps * (rich ? 1 : 0.5))); }
  if (!room || room.sky) r.drawSky();
  if (dusk && tune.rain > 0 && !walls) eve.drawRain(tune.rain * (quality.shadows ? 1 : 0.5) * (open ? tune.sea_drizzle * (1 - (r.stars || 0)) : 1));
  if (walls && room.panes && rich) { r.panes ||= new Panes(r); r.panes.draw(room.panes, w, h, tune.window_drops, Math.abs(room.ride?.v || 0), r.time); } else if (r.panes?.pic) r.panes.drop();
  const calm = rich && !late.on && inside.night.seat && !walls ? 1 : 0; r.calm = (r.calm || 0) + (calm - (r.calm || 0)) * Math.min(1, (r.lastDt || 0.03) * 0.8); // sitting on a bench the city behind gets soft
  const focus = !rich || tune.lens_blur <= 0 ? null : r.focus ? [...r.focus, proj] : r.calm > 0.02 && calm ? [Math.hypot(cam.pos[0] - p[0], cam.pos[1] - p[1] - 1, cam.pos[2] - p[2]), 0.011 * tune.lens_blur * r.calm, 5, proj] : null;
  r.crisp = rich && quality.scale < Math.min(1.45, devicePixelRatio || 1) ? tune.sharpen : 0; r.bits.draw(); const smear = rich && r.smear.aim(proj, tune.motion_blur * (room ? 0.6 : 1), p, r.lastDt || 0);
  r.finish.draw(w, h, smear, rich && dusk && (tune.soft_glow > 0 || tune.dark_edges > 0) ? [tune.soft_glow * (walls ? 0.35 : open ? 0.6 : 0.8), tune.dark_edges * 0.6, room ? 0 : tune.mist_mood] : null, focus);
}

// ---------------------------------------------------------------- markers, actions, target
const markEls = new Map();
function project(x, y, z) { const v = r.vp; const cw = v[3] * x + v[7] * y + v[11] * z + v[15]; if (cw <= 0.1) return null;
  const nx = (v[0] * x + v[4] * y + v[8] * z + v[12]) / cw, ny = (v[1] * x + v[5] * y + v[9] * z + v[13]) / cw; if (Math.abs(nx) > 1.15 || Math.abs(ny) > 1.2) return null;
  return [(nx * 0.5 + 0.5) * innerWidth, (1 - (ny * 0.5 + 0.5)) * innerHeight]; }
/** Signs in the street only come up close by; further away a place stands on the small map. The destination and the mission show from afar. */
function signNear(w) { if (w.cls.includes('go') || lastAim && Math.hypot(w.x - lastAim[0], w.z - lastAim[1]) < 4) return w.d < tune.sign_goal; const on = markEls.has(w.key); if (w.d > tune.sign_near * 0.6) w.label = ''; return w.d < tune.sign_near * (on ? 1.15 : 1); }
let aim = null, lastAim = null, mini = null, miniAt = 0, miniList = [], miniNew = 0; // aim: where the arrow points to
function updateMini(now) {
  lastAim = aim; const el = $('mini'), off = !!inside.room || late.on || !tune.minimap; if (el._off !== off) el.classList.toggle('hide', el._off = off); if (off || now - miniAt < 60) return; miniAt = now;
  if (!mini) { mini = new MiniMap(el.firstElementChild, { image: mapImg, reach: () => tune.minimap }); el.onclick = openMap; }
  if (now > miniNew) { miniNew = now + 2000; miniList = mapItems(); miniList.stamp = now; }
  mini.draw({ x: player.pos[0], z: player.pos[2], yaw: player.yaw }, cam.yaw, miniList, aim);
}
function updateMarkers() {
  const box = $('marks'); const want = [];
  if (late.on) { want.push(...late.marks()); for (const b of inside.room ? [] : crowd.bubbles) want.push({ key: 'b' + b.ch.uid, x: b.ch.pos[0], y: b.ch.pos[1] + 2.05 * (b.ch.scale || 1), z: b.ch.pos[2], cls: 'bub', text: b.text, d: b.ch.far }); }
  if (inside.room || late.on) { if (!late.on) want.push(...inside.marks(player.pos)); { const o = letters.door(inside.id) && inside.room.spots.find(q => q.id === 'order'); if (o) want.push({ key: 'letter', x: o.at[0], y: o.at[1] + 0.8, z: o.at[2], cls: 'mk q go', icon: '✉️', label: 'Your letter', d: 1 }); } if (inside.room?.docks && !bikes.on) { for (const q of bikes.docks) { const d = Math.hypot(q.x - player.pos[0], q.z - player.pos[2]); if (d < 60) want.push({ key: 'kpark', x: q.x, y: q.y + 3.3, z: q.z, cls: 'mk', icon: '🚲', label: d < 22 ? 'Bikes' : '', d }); } const q = bikes.parked?.pos, d = q && Math.hypot(q[0] - player.pos[0], q[2] - player.pos[2]); if (q && d < 60 && d > 2) want.push({ key: 'kp', x: q[0], y: q[1] + 1.6, z: q[2], cls: 'mk', icon: '🚲', label: 'Your bike', d }); } if (inside.open && !inside.trips.comfort.seat) for (const d of inside.room.doors) { const q = Math.hypot(d.pos[0] - player.pos[0], d.pos[1] - player.pos[2]); if (q < 36) want.push({ key: 'd' + d.id, x: d.pos[0], y: 2.7, z: d.pos[1], cls: S.rooms?.[d.id] && inside.done(d.id) ? 'mk done' : 'mk', icon: '🚪', label: q < 18 ? ROOMS[d.id].title : '', d: q }); } for (const b of inside.bubbles) want.push({ key: 'b' + b.ch.uid, x: b.ch.pos[0], y: b.ch.pos[1] + (b.ch.low || (b.ch.clip === 'sit' ? 1.5 : 2.05)), z: b.ch.pos[2], cls: 'bub', text: b.text, d: b.ch.far }); } else {
  for (const d of inside.doors) if (d.own) { const q = Math.hypot(d.pos[0] - player.pos[0], d.pos[1] - player.pos[2]); if (q < 36) want.push({ key: 'd' + d.id + (d.name || '') + Math.round(d.pos[1]), x: d.pos[0], y: W.grid.ground(d.pos[0], d.pos[1]) + 2.4, z: d.pos[1], cls: S.rooms?.[d.id] && inside.done(d.id) ? 'mk done' : 'mk', icon: '🚪', label: q < 18 ? d.name || ROOMS[d.id].title : '', d: q }); }
  for (const st of W.stations) { const d = Math.hypot(st.pos[0] - player.pos[0], st.pos[1] - player.pos[2]); if (d > 220) continue;
    want.push({ key: 's' + st.id, x: st.pos[0], y: 3.4, z: st.pos[1], cls: S.visited[st.id] ? 'mk done' : 'mk', icon: S.visited[st.id] ? '✓' : 'i', label: d < 60 ? SIGHTS[st.id].title : '', d }); }
  for (const t of tourists) { const more = photo.tourist(t.tour.id); if (S.helped[t.tour.id] && !more || t.far > 45) continue; want.push({ key: 't' + t.tour.id, x: t.pos[0], y: t.pos[1] + 2.25, z: t.pos[2], cls: 'mk q', icon: more ? more.icon : '?', label: t.far < 14 ? t.tour.name : '', d: t.far }); }
  for (const c of cast) if (c.step === stepNow() && c.far < 160) want.push({ key: 'm' + c.step, x: c.pos[0], y: c.pos[1] + 2.25, z: c.pos[2], cls: 'mk q go', icon: '!', label: c.far < 60 ? MISSION.steps[c.step].who : '', d: c.far });
  for (const c of talkers) if (!talkDone(c.chat) && c.far < 60) want.push({ key: 'c' + c.chat.id, x: c.pos[0], y: c.pos[1] + 2.25, z: c.pos[2], cls: 'mk q', icon: c.chat.open ? c.chat.icon : '💬', label: c.far < 25 ? c.chat.who : '', d: c.far });
  for (const q of W.pubs) { const d = Math.hypot(q.pos[0] - player.pos[0], q.pos[2] - player.pos[2]); if (d < 32) want.push({ key: 'u' + q.id, x: q.pos[0], y: q.pos[1] + 2.5, z: q.pos[2], cls: lore.found(q.id) ? 'mk done' : 'mk', icon: '🍀', label: d < 16 ? LORE[q.id].title : '', d }); }
  for (const q of W.small) { const d = Math.hypot(q.pos[0] - player.pos[0], q.pos[2] - player.pos[2]); if (d < 32) want.push({ key: 'p' + q.id, x: q.pos[0], y: q.pos[1] + 2.4, z: q.pos[2], cls: little.found(q.id) ? 'mk done' : 'mk', icon: SMALL[q.id].icon, label: d < 16 ? SMALL[q.id].title : '', d }); }
  { const q = quay.bay, d = Math.hypot(q.x - player.pos[0], q.z - player.pos[2]); if (d < 60 && (quay.evening || !quay.st.done.cat && d < 25)) want.push({ key: 'bay', x: q.x - 0.6, y: q.y + 3, z: q.z, cls: quay.evening ? 'mk q' : 'mk', icon: quay.evening ? '💬' : '🐈', label: d < 25 ? quay.evening ? 'Sophie' : 'Pangur' : '', d }); }
  for (const [o, key, icon, label, y, done] of quay.cosy.marks()) { const d = Math.hypot(o.x - player.pos[0], o.z - player.pos[2]); if (d < 45) want.push({ key, x: o.x, y: o.y + y, z: o.z, cls: done ? 'mk done' : 'mk', icon, label: d < 20 ? label : '', d }); }
  if (tune.evening > 0 && !inside.night.seat) for (const b of W.benches) { const d = Math.hypot(b[0] - player.pos[0], b[1] - player.pos[2]); if (d < 13 && inside.night.free(b) !== null) want.push({ key: 'b' + b[0] + b[1], x: b[0], y: grid.ground(b[0], b[1]) + 1.7, z: b[1], cls: S.night?.wish ? 'mk done' : 'mk', icon: '🌠', label: '', d }); }
  for (const [i, q] of bikes.docks.entries()) { const d = Math.hypot(q.x - player.pos[0], q.z - player.pos[2]); if (d < 60 && !bikes.on) want.push({ key: 'k' + i, x: q.x, y: q.y + 3.3, z: q.z, cls: 'mk', icon: '🚲', label: d < 22 ? 'Bikes' : '', d }); }
  if (bikes.parked) { const q = bikes.parked.pos, d = Math.hypot(q[0] - player.pos[0], q[2] - player.pos[2]); if (d < 40 && d > 2) want.push({ key: 'kp', x: q[0], y: q[1] + 1.6, z: q[2], cls: 'mk', icon: '🚲', label: 'Your bike', d }); }
  for (const m of multi.tags()) if (m.ch.far < 45) want.push({ key: 'p' + m.peer, x: m.ch.pos[0], y: m.ch.pos[1] + 2.0 * m.ch.scale, z: m.ch.pos[2], cls: 'mp', text: m.name, d: m.ch.far });
  { const d = Math.hypot(HURL[0] - player.pos[0], HURL[1] - player.pos[2]); if (d < 60 && !games.shots.on) want.push({ key: 'hurl', x: HURL[0], y: 2.3, z: HURL[1], cls: games.best('hurl') ? 'mk done' : 'mk q', icon: '🏑', label: d < 30 ? 'Free shots' : '', d }); }
  for (const o of festival.left(player.pos).slice(0, 2)) if (o.d < 45) want.push({ key: 'fe' + o.i, x: o.q[0], y: o.q[1] + (festival.now === 'patrick' ? 3 : 1.4), z: o.q[2], cls: 'mk q', icon: FESTS[festival.now].mark, label: '', d: o.d });
  for (const f of friends.lost()) { const [x, z] = f.item.at, d = Math.hypot(x - player.pos[0], z - player.pos[2]); if (d < 40) want.push({ key: 'it' + f.id, x, y: grid.ground(x, z) + 1.3, z, cls: 'mk q', icon: f.item.icon, label: d < 25 ? f.item.name : '', d }); }
  if (match.near) want.push({ key: 'score', x: W.score[0], y: W.score[1], z: W.score[2], cls: 'mp', text: match.text, d: 60 });
  for (const b of photo.party.on ? photo.party.bubbles() : crowd.bubbles) want.push({ key: 'b' + b.ch.uid, x: b.ch.pos[0], y: b.ch.pos[1] + 2.05 * (b.ch.scale || 1), z: b.ch.pos[2], cls: 'bub', text: b.text, d: b.ch.far });
  }
  const seen = new Set(), city = !inside.room && !late.on; let free = tune.sign_most; if (city) want.sort((a, b) => a.d - b.d);
  for (const w of want) { if (city && w.icon && !signNear(w) || city && w.icon && !w.cls.includes('go') && free-- <= 0) continue; const pt = project(w.x, w.y, w.z); if (!pt) continue; seen.add(w.key);
    let el = markEls.get(w.key); if (!el) { el = document.createElement('div'); box.appendChild(el); markEls.set(w.key, el); }
    const html = w.cls === 'bub' || w.cls === 'mp' ? esc(w.text) : `<b><em>${w.icon}</em></b>${esc(w.label)}`; if (el._h !== html) { el.innerHTML = html; el._h = html; } if (el._c !== w.cls) el.className = el._c = w.cls;
    const to = `translate(${Math.round(pt[0] * 2) / 2}px,${Math.round(pt[1] * 2) / 2}px) translate(-50%,-100%)`, far = w.d > 150 ? 0.6 : 1, z = Math.round(1000 - w.d); // only moved, so that the browser need not lay out and paint the signs anew for every picture
    if (el._t !== to) el.style.transform = el._t = to; if (el._o !== far) el.style.opacity = el._o = far; if (el._z !== z) el.style.zIndex = el._z = z; }
  for (const [k, el] of markEls) if (!seen.has(k)) { el.remove(); markEls.delete(k); }
}
const HURL = [138, -388]; // where one asks for free shots, at the edge of the pitch
function updateAction() {
  let best = null, bd = 1e9; const door = $('goIn'); nearDoor = inside.room && !inside.open || luas.rider || dip ? null : inside.near(player.pos[0], player.pos[2]); door.classList.toggle('hide', !inside.room && !nearDoor);
  if (inside.room || nearDoor) { const t = nearDoor ? `${nearDoor.id === 'phoenix' ? '🌳 Go into' : '🚪 Go inside'}${letters.door(nearDoor.id) || (nearDoor.own ? `: ${nearDoor.name || ROOMS[nearDoor.id].title}` : '')}` : inside.id === 'gravity' ? '🛗 Go down again' : ROOMS[inside.id]?.inside === 'gaol' ? '🚪 Back to the big hall' : inside.id === 'phoenix' ? '🌳 Back to the city' : inside.open ? `${inside.id === 'howth' ? '🚆' : '🚌'} Back to Dublin` : inside.id === 'dart' ? '🚉 Get off in Dublin' : inside.id === 'bus' || inside.id === 'coach' ? `🚏 Get off in ${inside.trips.journey.home ? 'Dublin' : inside.id === 'bus' ? 'Glendalough' : 'Doolin'}` : '🚪 Go outside'; if (door.textContent !== t) door.textContent = t; }
  if (late.on) return lateButtons(door);
  if (inside.room) { const bar = isPub(inside.id) && letters.bar(inside.id), at = bar && inside.room.spots.find(q => q.id === 'order'); if (at && Math.hypot(at.pos[0] - player.pos[0], at.pos[1] - player.pos[2]) < 2.4) { nearAct = { kind: 'letter' }; $('ridePr').classList.add('hide'); const a = $('act'); a.classList.remove('hide'); if (a.textContent !== bar) a.textContent = bar; return; } const s = boogie > 0 ? null : inside.spot(player.pos); const q = !s && inside.room.docks && bikes.near(player.pos); nearAct = s ? { kind: 'spot', id: s.id } : q ? { kind: 'bike', ...q } : null; if (q) thread.tip('bike'); if (inside.room.docks && !bikes.on) $('offBike').classList.toggle('hide', !(s && bikes.parked && bikes.near(player.pos)?.bike)); if (menuOf(inside.id, isPub(inside.id))) thread.tip('money'); const a = $('act'); a.classList.toggle('hide', !nearAct); $('ridePr').classList.add('hide'); if (nearAct) { const t = s ? inside.what(s.id) : q.bike ? '🚲 Get on your bike' : purse.bike ? '🚲 Take a bike' : '🚲 Rent a bike'; if (a.textContent !== t) a.textContent = t; } return; }
  for (const st of W.stations) { const d = Math.hypot(st.pos[0] - player.pos[0], st.pos[1] - player.pos[2]); if (d < 4 && d < bd) { bd = d; best = { kind: 'sight', id: st.id }; } }
  for (const t of tourists) { if (t.far < 3.4 && t.far < bd && (!S.helped[t.tour.id] || photo.tourist(t.tour.id))) { bd = t.far; best = { kind: 'tourist', t }; } }
  for (const c of cast) if (c.step === stepNow() && c.far < 3.6) { bd = 0; best = { kind: 'talk', c }; }
  for (const c of talkers) { if (c.chat.mate) continue; const d = Math.min(c.far, Math.hypot(c.goal[0] - player.pos[0], c.goal[1] - player.pos[2]) + 1); if (d < 3.4 && d < bd) { bd = d; best = { kind: 'chat', c }; } }
  for (const q of W.pubs) { const d = Math.hypot(q.pos[0] - player.pos[0], q.pos[2] - player.pos[2]) + 0.6; if (d < 3.4 && d < bd) { bd = d; best = { kind: 'pub', id: q.id }; } }
  if (!best) { const id = little.near(player.pos); if (id) best = { kind: 'small', id }; }
  for (const s of W.luas) { const d = Math.hypot(s.pos[0] - player.pos[0], s.pos[1] - player.pos[2]); if (d < 3 && d < bd) { bd = d; best = { kind: 'luas', s }; } }
  for (const s of W.stages) { const d = Math.hypot(s.pos[0] - player.pos[0], s.pos[1] - player.pos[2]); if (d < 3 && d < bd) { bd = d; best = { kind: 'boat', s }; } }
  if (Math.hypot(player.pos[0] - HURL[0], player.pos[2] - HURL[1]) < 3.4) best = { kind: 'hurl' }; if (games.shots.on) best = null;
  for (const f of friends.lost()) if (Math.hypot(player.pos[0] - f.item.at[0], player.pos[2] - f.item.at[1]) < 3.6) best = { kind: 'item', f }; if (!best && animals.near(player.pos)) best = { kind: 'dog' };
  { const i = festival.close(player.pos); if (i >= 0 && best?.kind !== 'chat' && best?.kind !== 'talk') best = { kind: 'fest', i }; }
  { const i = hunt.near(player.pos); if (i >= 0) best = { kind: 'hunt', i }; }
  if (luas.rider) best = { kind: 'off' };
  for (const s of luas.rider ? [] : W.dart) { const d = Math.hypot(s.pos[0] - player.pos[0], s.pos[1] - player.pos[2]); if (d < 3.2 && d < bd) { bd = d; best = { kind: 'dart', s }; } }
  { const e = LAY.BAY.edge; if (!best && player.pos[0] > e.x - 3.2 && player.pos[2] > e.z0 && player.pos[2] < e.z1) best = { kind: 'swim' }; if (dip) best = null; }
  if (!best && !luas.rider && !dip && !games.shots.on) { const k = quay.cosy.near(player.pos); if (k) best = { kind: 'cosy', id: k }; else if (quay.near(player.pos)) best = { kind: 'bay', chat: quay.evening }; const q = !best && bikes.near(player.pos); if (q) best = { kind: 'bike', ...q }; }
  if (!luas.rider && !dip && !games.shots.on && !bikes.on && best?.kind !== 'talk' && pony.ready(player.pos)) best = { kind: 'pony' };
  if (best?.kind === 'chat' && !luas.rider && quay.nook.near(player.pos) === 'sock') best = { kind: 'cosy', id: 'sock' };
  if (!bikes.on) $('offBike').classList.toggle('hide', !(best && best.kind !== 'bike' && bikes.parked && bikes.near(player.pos)?.bike)); // beside a sight its own button comes first
  if (inside.night.seat) best = { kind: 'bench' }; else if (!best && !luas.rider && !dip && !games.shots.on && !bikes.on && inside.night.bench(player.pos)) best = { kind: 'bench' };
  nearAct = best; const a = $('act'); if (best) thread.tip(best.kind); else if (nearDoor) thread.tip('door');
  if (!best) { a.classList.add('hide'); $('ridePr').classList.add('hide'); return; }
  a.classList.remove('hide');
  const txt = best.kind === 'bench' ? inside.night.label() : best.kind === 'cosy' ? quay.cosy.label(best.id) : best.kind === 'bay' ? best.chat ? '💬 Tell Sophie about your day' : '🐈 Stroke the cat' : best.kind === 'chat' && best.c.chat.id === 'quay-cart' ? '☕ Buy something warm' : best.kind === 'bike' ? best.bike ? '🚲 Get on your bike' : purse.bike ? '🚲 Take a bike' : '🚲 Rent a bike' : best.kind === 'pony' ? '🐴 Ride Duchess' : best.kind === 'hunt' ? '🔎 This is it!' : best.kind === 'fest' ? `${FESTS[festival.now].mark} Look at it` : best.kind === 'dog' ? '🐕 Biscuit' : best.kind === 'item' ? (best.f.item.dog ? '🐕 Come here, Biscuit!' : `${best.f.item.icon} Take it`) : best.kind === 'hurl' ? '🏑 Take five free shots' : best.kind === 'small' ? `🔵 Read: ${SMALL[best.id].title}` : best.kind === 'pub' ? `🍀 Read: ${LORE[best.id].title}` : best.kind === 'boat' ? '⛴️ Take the boat' : best.kind === 'luas' ? '🚊 Take the Luas' : best.kind === 'off' ? `⏭ Go straight to ${(luas.rider.boat ? STAGES : STOPS)[luas.rider.to].name}` : best.kind === 'chat' ? best.c.chat.letter && !talkDone(best.c.chat) ? '✉️ Give the letter' : `${best.c.chat.icon} Talk to ${best.c.chat.who.replace(/^An /, 'an ')}` : best.kind === 'talk' ? `💬 Talk to ${MISSION.steps[best.c.step].who}` : best.kind === 'dart' ? `🚆 Take the DART to ${W.dart.find(s => s !== best.s).name}` : best.kind === 'swim' ? '🎅 Jump into the sea!' : best.kind === 'sight' ? `📖 Read: ${SIGHTS[best.id].title}` : `💬 Talk to ${best.t.tour.name}`;
  if (a.textContent !== txt) a.textContent = txt; $('ridePr').classList.toggle('hide', best.kind !== 'off' || !words.met().length);
}
/** After closing time the big button does other things (late.js). */
function lateButtons(door) { const [a, b] = late.acts(), el = $('act'), x = late.second; if (inside.id === 'cell' || late.chase.car || late.busy || late.seat) door.classList.add('hide'); nearAct = a && { kind: 'late', do: a[1] }; late.other = b?.[1]; for (const [e, q] of [[el, a], [x, b]]) { e.classList.toggle('hide', !q); if (q && e.textContent !== q[0]) e.textContent = q[0]; } $('offBike').classList.add('hide'); }
function doAction() { if (!nearAct) return; if (nearAct.kind === 'late') return nearAct.do(); getOffBike(); if (nearAct.kind === 'pony') return getOnPony(); if (nearAct.kind === 'bike') { const n = nearAct; if (n.bike) return getOnBike(); return purse.rent(n.dock.name, () => getOnBike(n.i)); } if (nearAct.kind === 'bench') return inside.night.sit(); if (nearAct.kind === 'cosy') return quay.cosy.act(nearAct.id); if (nearAct.kind === 'bay') return quay.evening ? purse.evening() : quay.stroke(); if (nearAct.kind === 'letter') return letters.ask(inside.id); if (nearAct.kind === 'spot') { if (inside.room) inside.act(nearAct.id); } else if (nearAct.kind === 'hunt') hunt.ask(nearAct.i); else if (nearAct.kind === 'fest') festival.take(nearAct.i); else if (nearAct.kind === 'dog') animals.open(); else if (nearAct.kind === 'item') friends.pick(nearAct.f); else if (nearAct.kind === 'hurl') games.open('hurl'); else if (nearAct.kind === 'pub') lore.open(nearAct.id); else if (nearAct.kind === 'small') little.open(nearAct.id); else if (nearAct.kind === 'boat') boat.menu(nearAct.s.i); else if (nearAct.kind === 'luas') openLuas(nearAct.s.stop); else if (nearAct.kind === 'off') getOff(); else if (nearAct.kind === 'chat' && nearAct.c.chat.open) nearAct.c.chat.open(); else if (nearAct.kind === 'chat') chats.start(nearAct.c.chat); else if (nearAct.kind === 'talk') openTalk(nearAct.c.step); else if (nearAct.kind === 'dart') ride(nearAct.s.id); else if (nearAct.kind === 'swim') takeDip(); else if (nearAct.kind === 'sight') openSight(nearAct.id); else openTourist(nearAct.t); }
/** The mission comes first: after a small thing on the way the arrow goes back to it, until the player takes it away with ✕ (S.rest). */
function backToMission() { if (S.target === 'mission') { if (S.rest) S.rest = 0; return; } if (S.target || S.rest || inside.room || late.on || stepNow() >= MISSION.steps.length || S.post?.on || routes.ready()) return; S.target = 'mission'; save(); }
function updateTarget() {
  backToMission();
  const el = $('target'), idea = !S.target && !inside.room && !late.on && !routes.ready() ? thread.hint() : null; el.classList.toggle('next', !!idea); el.classList.toggle('room', !!inside.room); if (late.on) { const g = inside.room ? null : late.goal(), t = g ? `🍺 ${inside.pubName(g.d)} · ${Math.round(g.far / LAY.SCALE)} m` : inside.room ? `${ROOMS[inside.id].icon} ${inside.title()}` : ''; el.classList.toggle('hide', !t); if (g) $('tArr').style.transform = `rotate(${(-(Math.atan2(g.d.pos[0] - player.pos[0], g.d.pos[1] - player.pos[2]) - cam.yaw - Math.PI) * 180 / Math.PI).toFixed(0)}deg)`; if ($('tTxt').textContent !== t) $('tTxt').textContent = t; return; } if (inside.room) { el.classList.remove('hide'); const t = inside.label(); if ($('tTxt').textContent !== t) $('tTxt').textContent = t; return; }
  if (routes.ready() && !S.target) { el.classList.remove('hide'); $('tArr').style.transform = ''; const t = '⭐ All five places done – tap here to finish the route'; if ($('tTxt').textContent !== t) $('tTxt').textContent = t; return; }
  if (idea) { el.classList.remove('hide'); $('tArr').style.transform = ''; const t = `Next: ${idea.text}${idea.far === undefined ? '' : ` · ${Math.round(idea.far)} m`}`; if ($('tTxt').textContent !== t) $('tTxt').textContent = t; if ($('tArr').textContent !== '💡') $('tArr').textContent = '💡'; return; } if ($('tArr').textContent !== '↑') $('tArr').textContent = '↑'; if (!S.target) { el.classList.add('hide'); return; }
  const goal = S.target === 'mission' ? missionGoal() : S.target.includes(':') ? chatGoal(S.target) : W.stations.find(s => s.id === S.target); if (!goal) { el.classList.add('hide'); if (/^(tour|clover):/.test(S.target)) S.target = null; return; }
  const bay = x => x > LAY.OLD_EAST, train = bay(goal.pos[0]) !== bay(player.pos[0]), st = train ? W.dart.find(s => bay(s.pos[0]) === bay(player.pos[0])) : goal; // the way to the other side is by DART
  el.classList.remove('hide');
  aim = st.pos; const dx = st.pos[0] - player.pos[0], dz = st.pos[1] - player.pos[2]; const d = Math.hypot(dx, dz);
  const ang = Math.atan2(dx, dz) - (cam.yaw + Math.PI); $('tArr').style.transform = `rotate(${(-ang * 180 / Math.PI).toFixed(0)}deg)`;
  const txt = `${routes.count(S.target)}${train ? `🚆 DART to ${goalName(goal)}` : goalName(st)} · ${Math.round(d / LAY.SCALE)} m`; if ($('tTxt').textContent !== txt) $('tTxt').textContent = txt;
  if (!train && d < 6 && /^(home|shop|bike|park):/.test(S.target)) { S.target = null; save(); toast(`You have arrived: ${goalName(goal)}`); return; }
  if (!train && d < 6 && S.target !== 'mission' && !S.target.includes(':') && S.target !== routes.next()) { S.target = null; save(); toast(`You have arrived at ${SIGHTS[st.id].title}!`); }
}

// ---------------------------------------------------------------- modals
function openModal(html, onOpen) { voice.stop(); learn.now = 'read'; $('card').innerHTML = html; $('modal').classList.remove('hide'); $('card').scrollTop = 0; joy.x = joy.y = 0; $('knob').style.transform = '';
  $('card').querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal); S.read = S.read || {}; aid($('card'), S.read); bindAids($('card'), S.read, () => save()); onOpen && onOpen($('card')); listen($('card')); setTimeout(() => { if (!$('card').contains(document.activeElement)) ($('card').querySelector('.x') || $('card').querySelector('button,input,textarea'))?.focus({ preventScroll: true }); }, 50); } // never away from a field somebody already uses
/** Everybody on a card who has a recorded voice speaks when it opens; 🔊 next to a text reads that text. */
function listen(c) {
  c.querySelectorAll('[data-hear]').forEach(b => b.onclick = e => { e.stopPropagation(); voice.say(b.dataset.hear, { body: 'm', only: true }); }); if (!canSpeak()) return;
  const t = [...c.querySelectorAll('.txt p:not(.look)')].map(p => p.textContent); if (t.length) voice.ahead(t); if (!voice.run) voice.row([...c.querySelectorAll('.bubble:not(.veil) span')].flatMap(s => voice.heard(s.textContent)));
}
/** The button for listen(), if somebody has read this text for the game. */
const hearIt = t => canSpeak() && voice.knows([t]) ? `<button class="hear" data-hear="${esc(t)}" aria-label="Listen">🔊</button>` : '';
function closeModal() { if ($('modal').classList.contains('hide')) return; $('modal').classList.add('hide'); $('card').innerHTML = ''; hideTip(); voice.stop(); }
const head = (icon, title, sub) => `<header><div class="ic">${icon}</div><div><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}</div><button class="aa" data-aa aria-label="Reading aids" aria-expanded="false">Aa</button><button class="x" data-close aria-label="Close">✕</button></header>`;
function gloss(p) { return esc(p).replace(/\[\[(.+?)\]\]/g, (m, w) => `<button class="gl" data-w="${w}">${w}</button>`); }
let tipEl = null;
function showTip(btn) { hideTip(); const w = btn.dataset.w; const de = GLOSSARY[w] || GLOSSARY[w.toLowerCase()] || DUBLIN[w]; if (!de) return; tipEl = document.createElement('div'); tipEl.className = 'tip'; tipEl.textContent = `${w} = ${de}`; document.body.appendChild(tipEl);
  const b = btn.getBoundingClientRect(); tipEl.style.left = Math.min(innerWidth - 270, Math.max(8, b.left)) + 'px'; tipEl.style.top = (b.top - 44) + 'px'; setTimeout(hideTip, 3500); }
function hideTip() { if (tipEl) { tipEl.remove(); tipEl = null; } }

/** Answers in another order for each player (same order each time they look), as buttons that keep the number they have in content.js. */
function answers(list, key, skip = []) {
  let h = 2166136261; for (const c of key + '|' + (S.name || '')) h = Math.imul(h ^ c.codePointAt(0), 16777619); const R = rng((h ^ h >>> 15) >>> 0), o = list.map((a, i) => i); for (let i = 0; i < 4; i++) R();
  for (let i = o.length - 1; i > 0; i--) { const k = Math.floor(R() * (i + 1)); [o[i], o[k]] = [o[k], o[i]]; }
  return o.filter(i => !skip.includes(i)).map(i => `<button data-i="${i}">${esc(list[i])}</button>`).join('');
}
function openSight(id) {
  const easy = level() === 'easy', s = { ...SIGHTS[id], ...read(id, level()) }, op = OPEN[id], told = voice.knows(s.text); const first = !S.visited[id]; if (told && sound.on) voice.warm('sight_' + id);
  pass.did('sight', id); if (first) { sound.play('found', 0.6); S.visited[id] = true; addPoints(tune.points_sight); if (S.target === id && routes.next() !== id) S.target = null; save(); { const n = inside.trips.news(ORDER.filter(k => S.visited[k]).length); if (n) pass.cheer('🎒', `A day trip to ${n}!`, 'Look at the poster in the lounge of the hostel.', 6); } }
  const ch = s.check; const done = S.checks[id], next = S.route || stepNow() < MISSION.steps.length ? null : thread.ui.sights().filter(q => !q.done && q.id !== id).sort((a, b) => a.far - b.far)[0]; // one answer, one new question
  openModal(`${head(s.icon, s.title, s.irish ? 'Irish: ' + s.irish : '')}<div class="body">
    ${first ? `<div class="stamp">✓ New sight discovered! +${tune.points_sight} points</div>` : ''}
    ${sayRow(told)}<div class="txt">${s.text.map(p => `<p>${gloss(p)}</p>`).join('')}</div>
    ${easy ? `<div class="facts help"><b>🔤 Words</b><ul>${wordsIn(s.text).map(w => `<li>${esc(w)} = ${esc(german(w))}</li>`).join('')}</ul></div>` : '<p class="small">Tip: tap the <span class="gl" style="pointer-events:none">green words</span> to see the German meaning. You can practise them in your notebook.</p>'}
    <div class="facts"><b>📒 Saved in your notebook</b><ul>${s.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>
    <div class="q"><h3>Quick check: ${esc(ch.q)}</h3><div class="ans">${answers(ch.a, ch.q)}</div><div class="fb" aria-live="polite"></div></div>
    ${easy ? '' : `<div class="q" id="open"><h3>💭 Your answer: ${esc(op.ask)}</h3><div class="phr">${op.start.map(p => `<button>${esc(p)}</button>`).join('')}</div><textarea id="oT" maxlength="600" aria-label="Your answer" placeholder="One or two sentences …">${esc(S.open?.[id] || '')}</textarea><button class="btn sec" id="oGo">Save my answer</button><div class="fb" id="oF" aria-live="polite"></div></div>`}
    ${next ? `<div class="note"><h3>❓ ${esc(CURIOUS[next.id])} ${hearIt(CURIOUS[next.id])}</h3><button class="btn sec" id="sNext">Find out ➜ ${Math.round(next.far)} m</button></div>` : ''}
    <div class="btnrow"><button class="btn" id="sGo" data-close>Continue exploring</button></div></div>`, c => {
    c.querySelector('#sNext')?.addEventListener('click', () => pass.ui.lead(next.id));
    bindSay(c, '.txt p:not(.look)', told ? 'm' : 'f'); c.querySelectorAll('.gl[data-w]').forEach(b => b.onclick = () => showTip(b));
    const fb = c.querySelector('.fb'); let tries = 0;
    if (done) { c.querySelector(`.ans button[data-i="${ch.correct}"]`).classList.add('ok'); fb.textContent = '✓ You already answered this correctly.'; routes.check(id, 0); routes.button(c.querySelector('#sGo'), id); }
    c.querySelectorAll('.ans button').forEach(b => b.onclick = () => {
      if (S.checks[id]) return; const i = +b.dataset.i; tries++;
      if (i === ch.correct) { sound.play('right', 0.6); b.classList.add('ok'); S.checks[id] = true; const pts = tries === 1 ? tune.points_check_first : tune.points_check_later; addPoints(pts); fb.textContent = `✓ Correct! +${pts} points`; save(); routes.check(id, tries); routes.button(c.querySelector('#sGo'), id); }
      else { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = easy ? '✗ Not quite. The answer is in the yellow part of the text. Try once more.' : '✗ Not quite – read the text again and try once more.'; if (easy) c.querySelectorAll('.txt p')[s.hint].classList.add('look'); }
    });
    if (!easy) bindOpen(c, id);
  });
  updateStats();
}
/** The green words of a text, each once. */
const wordsIn = text => [...new Set(text.join(' ').match(/\[\[.+?\]\]/g))].map(w => w.slice(2, -2)), german = w => GLOSSARY[w] || GLOSSARY[w.toLowerCase()] || DUBLIN[w] || '';
/** The open question: an answer is kept for the notebook, and an example is there to compare. The game does not judge it. */
function bindOpen(c, id) {
  const op = OPEN[id], ta = c.querySelector('#oT'), f = c.querySelector('#oF'), example = () => { f.innerHTML = `✓ Saved in your notebook. Compare it with this example:<br><span style="font-weight:600">“${esc(op.ex)}”</span>`; };
  c.querySelectorAll('#open .phr button').forEach(b => b.onclick = () => { ta.value += (ta.value && !/\s$/.test(ta.value) ? ' ' : '') + b.textContent.replace(/\s*…\s*$/, ' '); ta.focus(); });
  if (S.open?.[id]) example();
  c.querySelector('#oGo').onclick = () => { const n = (ta.value.match(/[A-Za-zÀ-ÿ'’]+/g) || []).length; if (n < tune.open_words) { f.textContent = `Write a little more: at least ${tune.open_words} words (now ${n}).`; return; }
    const first = !S.open?.[id]; (S.open = S.open || {})[id] = ta.value.trim(); if (first) { addPoints(tune.points_open); sound.play('right', 0.6); toast(`💭 +${tune.points_open} points for your own answer`); } save(); example(); };
}
/** Puts the player a few steps in front of an info board, looking at it. */
function goTo(id) {
  if (luas.rider) getOff(); leave(); const st = W.stations.find(s => s.id === id), dx = st.pos[0] - st.look[0], dz = st.pos[1] - st.look[1], l = Math.hypot(dx, dz) || 1, [x, z] = [4.5, 3.5, 2.5].map(k => grid.nearestWalkable(st.pos[0] + dx / l * k, st.pos[1] + dz / l * k, 6)).find(p => !(grid.ground(st.pos[0], st.pos[1]) >= 0.08 && grid.ground(p[0], p[1]) < 0.08) && crowd.clearLine(p[0], p[1], st.pos[0] + (p[0] - st.pos[0]) * 0.35, st.pos[1] + (p[1] - st.pos[1]) * 0.35)) || grid.nearestWalkable(st.pos[0] + dx / l * 3, st.pos[1] + dz / l * 3, 6);
  player.pos[0] = x; player.pos[2] = z; player.pos[1] = grid.ground(x, z); player.yaw = Math.atan2(st.pos[0] - x, st.pos[1] - z); cam.yaw = player.yaw + Math.PI; cam.ty = null; cam.curDist = 0; crowd.prime(x, z); S.pos = [...player.pos];
}
const shop = new Wardrobe({ warm: p => sound.on && voice.warm(p), S: () => S, tune, sound, openModal: as('talk'), head: (...a) => head(...a), esc: t => esc(t), answers: (l, k) => answers(l, k), save: () => save(), canSpeak: () => canSpeak(), say: (t, o) => voice.say(t, o), did: k => pass.did(k), dress: () => { held = null; applyPlayerLook(); } });
const safari = new Safari({ hearIt: t => hearIt(t), S: () => S, tune, sound, openModal: (h, f) => openModal(h, f), head: (...a) => head(...a), esc: t => esc(t), addPoints: n => addPoints(n), save: () => save(), easy: () => level() === 'easy', cheer: (...a) => pass.cheer(...a),
  world: () => ({ animals, traffic, luas, ducks, crowd, cast: [...cast.filter(onStage), ...talkers.filter(c => c.chat.id === 'photo-byrne' && !c.away)], pos: player.pos, project, room: inside.room ? inside.id : null, ship: LAY.FAMINE.ship, sight: id => { const s = W.stations.find(q => q.id === id); return [[s.look[0], id === 'spire' ? 4 : 2, s.look[1]]]; }, spot: id => { const s = inside.room?.spots.find(q => q.id === id); return s ? [s.at] : []; },
    free: (p, d) => { if (inside.room) return true; const e = cam.pos, n = Math.ceil(d / 0.5); for (let i = 3; i < n - 6; i++) { const t = i / n, x = e[0] + (p[0] - e[0]) * t, z = e[2] + (p[2] - e[2]) * t; if (W.grid.tallAt(x, z) > e[1] + (p[1] - e[1]) * t + 1) return false; } return true; } }) });
const games = new Games({ warm: p => sound.on && voice.warm(p), S: () => S, tune, sound, openModal: as('listen'), closeModal: () => closeModal(), head: (...a) => head(...a), esc: t => esc(t), addPoints: n => addPoints(n), save: () => save(), hear: () => canSpeak(), canSpeak: () => canRead(), say: (t, o) => voice.say(t, o), easy: () => level() === 'easy', did: (k, w) => pass.did(k, w), hud: $('hud'), project,
  shoot: s => { crowd.prime(LAY.CROKE.c[0], LAY.CROKE.c[1]); s.start(player, match, cam); }, band: on => { if (!inside.room) return; if (on) inside.tune = games.was; else { if (inside.tune) games.was = inside.tune; inside.tune = null; } } });
/** Pocket money; food = the nearest houses where one can buy a meal. */
const eats = () => { const p = inside.room ? outsidePos() : player.pos; return [...W.shopfronts.map((q, i) => ({ go: 'shop:' + i, name: q.name, room: q.room, pos: q.pos })), ...W.pubs.filter(q => ROOMS[q.id]).map(q => ({ go: 'pub:' + q.id, name: LORE[q.id].title, room: q.id, pos: [q.pos[0], q.pos[2]] }))].filter(q => menuOf(q.room, isPub(q.room))?.some(i => i.kind === 'meal')).map(q => ({ ...q, m: Math.round(Math.hypot(q.pos[0] - p[0], q.pos[1] - p[2]) / LAY.SCALE) })).sort((a, b) => a.m - b.m).filter((q, i, l) => l.findIndex(o => o.name === q.name) === i).slice(0, 4); };
const purse = new Purse({ rank: () => S.rank || 0, warm: p => sound.on && voice.warm(p), S: () => S, tune, sound, openModal: as('talk'), closeModal: () => closeModal(), head: (...a) => head(...a), esc: t => esc(t), answers: (l, k) => answers(l, k), save: () => save(), addPoints: n => addPoints(n), canSpeak: () => canSpeak(), say: (t, o) => voice.say(t, o), did: k => pass.did(k), easy: () => level() === 'easy', hold: p => { if (inside.room) put(p); }, mission: () => stepNow(), stage: () => stage(), sky: () => weather.start(!inside.room), indoors: () => inside.id === 'hostel' && !!inside.room, settled: () => mode === 'game' && !photo.party.on && !friends.gig.on && !late.on && !S.route && !hunt.on && !luas.rider && !dip && !games.shots.on && !lane.step && !$('fade').classList.contains('on') && !riding(), from: () => !inside.room ? '' : inside.open ? inside.id : ROOMS[inside.id].inside || '', fetch: () => { inside.night.rise(player); S.target = null; inside.trips.journey.home = false; goIn('hostel'); }, toast: (m, t) => toast(m, t), far: () => farOf(...LAY.HOSTEL.door), taxi: () => { if (!inside.room) thread.ui.ride(false); }, rose: () => photo.left(), news: () => photo.news(true), sleep: () => { const f = $('fade'); if (inside.room?.id !== 'hostel' && inside.id !== 'hostel') { if (inside.room) leave(); enter('hostel'); } weather.start(); f.style.transition = 'none'; f.classList.add('on'); setTimeout(() => { f.style.transition = 'opacity 1.2s'; f.classList.remove('on'); setTimeout(() => f.style.transition = '', 1300); }, 500); }, story: () => ({ q: photo.question(), l: thread.options().filter(o => !/^(bed|eat)/.test(o.key)).slice(0, 3), take: o => thread.take(o) }), show: (t, day) => { $('sEur').textContent = !day ? t : innerWidth < 600 ? day.time : `${day.time} · ${t}`; const b = $('bPurse'), i = b.firstChild; if (i.nodeType === 3) i.data = day ? day.icon : '💶'; let v = b.querySelector('i'); if (!v) { v = document.createElement('i'); v.style.cssText = 'position:absolute;left:8px;bottom:4px;height:4px;border-radius:2px;transition:width .6s'; b.style.position = 'relative'; b.append(v); } v.style.width = day ? `calc((100% - 16px) * ${(day.vim / 100).toFixed(2)})` : 0; v.style.background = day?.low ? '#ff6b57' : '#ffc53d'; b.setAttribute('aria-label', day ? `My day: ${day.time}, energy ${Math.round(day.vim)} per cent` : 'My pocket money'); }, book: { get done() { return inside.home.written; }, open: () => inside.home.book() }, paid: i => { if (inside.room && isPub(inside.id)) inside.home.bought(inside.id, i); if (i.kind === 'gift') { S.souvenirs = [...(S.souvenirs || []), i.id].slice(-12); bikes.load(S.souvenirs); } if (i.id === 'scone' || i.id === 'bscone') quay.nook.scone(); if (menuOf('cart').some(q => q.id === i.id)) { quay.finish('cart'); if (i.kind === 'cup') quay.cup(); } }, home: () => inside.room ? inside.id === 'hostel' : Math.hypot(player.pos[0] - LAY.HOSTEL.door[0], player.pos[2] - LAY.HOSTEL.door[1]) < 45, food: eats, lead: t => { S.target = t; save(); closeModal(); toast(`Follow the arrow to ${nameOf(t)}!`); } });
const inside = new Inside({ photo: () => photo, lead: t => { S.target = t; save(); closeModal(); toast(`Follow the arrow to ${nameOf(t)}!`); }, purse: () => purse, easy: () => level() === 'easy', warm: p => { if (sound.on) voice.warm(p); }, portrait: (m, c) => portrait(m, c), late: () => late, at: () => player.pos, me: () => player, sells: (id, pub) => !!menuOf(id, pub), menu: (id, pub, t) => { if (!menuOf(id, pub)) return false; purse.menu(id, pub, t); return true; },  play: n => games.open(n), shop: id => shop.open(id), did: k => pass.did(k), S: () => S, tune, sound, voice, openModal: as('talk'), closeModal: () => closeModal(), head: (...a) => head(...a), esc: t => esc(t), answers: (l, k) => answers(l, k), sayRow: k => sayRow(k), bindSay: (...a) => bindSay(...a), canSpeak: () => canSpeak(), addPoints: n => addPoints(n), save: () => save(), toast: (m, t) => toast(m, t), go: id => goIn(id), sights: () => [ORDER.filter(k => S.visited[k]).length + photo.traced, ORDER.length], cheer: (...a) => pass.cheer(...a), numbers: () => pass.ui.numbers(), thread: () => thread, cert: () => openCert(), trip: () => thread.open(), hold: p => put(p), dance: m => joinDance(m), dress: () => { held = null; applyPlayerLook(); }, feet: () => applyPlayerLook(), rich: () => quality.shadows, evening: () => !!quay?.evening, sky: () => weather.now, clear: () => { if (weather.mode !== 'auto' || weather.force) return false; weather.to('night'); return true; }, benches: () => W.benches, ground: (x, z) => grid.ground(x, z), tall: (x, z) => grid.tallAt(x, z), view: () => cam, crowd: () => crowd, bits: () => r.bits, storm: () => { if (weather.mode === 'auto' && !weather.force) weather.to('storm'); }, look: (yaw, pitch, k = 1) => { if (yaw !== null) cam.yaw = yaw; if (drag == null) cam.pitch += (pitch - cam.pitch) * Math.min(1, k); }, drop: m => r.drop(m), gloss: t => gloss(t), ctx: () => ({ r, models, randomLook, tune }) });
const words = new Words({ mark: ok => learn.mark('words', ok), did: k => pass.did(k), S: () => S, tune, sound, openModal: as('words'), head: (...a) => head(...a), esc: t => esc(t), answers: (l, k) => answers(l, k), addPoints: n => addPoints(n), save: () => save(), toast: (m, t) => toast(m, t), canSpeak: () => canRead(), say: t => voice.say(t, { own: true }) });
const routes = new Routes({ practise: l => words.start(l), S: () => S, tune, sound, openModal: as('read'), closeModal: () => closeModal(), head: (...a) => head(...a), esc: t => esc(t), answers: (l, k, s) => answers(l, k, s), addPoints: n => addPoints(n), save: () => save(), toast: (m, t) => toast(m, t), go: id => goTo(id) });
const talkDone = c => c.isDone ? c.isDone() : chats.done(c.id);
/** People who are only there for a part of a story: the others wait far outside the city. */
function stage() {
  for (const t of talkers) { const c = t.chat; if (!c.shown) continue; t.away = !c.shown(); let p = t.home; if (c.place) { const q = grid.nearestWalkable(...c.place(), 6); p = [q[0], grid.ground(...q), q[1]]; }
    if (!t.away && c.dress) { const d = c.dress(); if (d.body !== c.body) { const n = new Character(models[d.body], { ...d.look, body: d.body }); Object.assign(n, { chat: c, home: t.home, yaw: t.yaw, baseYaw: t.baseYaw }); c.body = d.body; n.play('idle', 0.01); talkers[talkers.indexOf(t)] = n; n.away = false; n.pos = [...p]; n.goal = [p[0], p[2]]; continue; } t.look = { ...d.look, body: d.body }; t.applyLook(); }
    t.pos = t.away ? [9e3, 0, 9e3] : [...p]; t.goal = [t.pos[0], t.pos[2]]; }
}
const lane = new Lane({ S: () => S, save: () => save(), tune, sound, toast: (m, t) => toast(m, t), openModal: as('talk'), closeModal: () => closeModal(), head: (...a) => head(...a), answers: (l, k) => answers(l, k), quiz: (q, f) => purse.quiz(q, f), addPoints: n => addPoints(n), cheer: (...a) => pass.cheer(...a), photo: () => photo, reading: () => !$('modal').classList.contains('hide'), make: look => { const c = new Character(models[look.body], look); c.uid = 13999; c.far = 9; return c; }, ground: (x, z) => grid.ground(x, z) });
const friends = new Friends({ pos: () => player.pos, calm: () => thread.ui.calm(), dark: () => purse.dark, day: () => purse.day.n, until: h => purse.until(h), photo: () => photo, quiz: (q, f) => purse.quiz(q, f), closeModal: () => closeModal(), toast: (m, t) => toast(m, t), far: p => farOf(p[0], p[1]), pub: id => { const q = W.pubs.find(q => q.id === id); return q && W.grid.nearestWalkable(q.pos[0] + 3.4 * Math.cos(q.yaw) + 0.8 * Math.sin(q.yaw), q.pos[2] - 3.4 * Math.sin(q.yaw) + 0.8 * Math.cos(q.yaw), 3); }, place: (x, z, yaw) => { place(x, 0, z, yaw); cam.yaw = yaw + Math.PI; }, enter: id => dark(() => { enter(id); friends.gig.begin(inside); }), carry: on => { if (on) S.look.prop = null; closeModal(); if (on) pack(); else { updateStats(); toast('🎒 It is in your backpack. Tap 😀 to take it out.', 4200); } }, S: () => S, chats: { start: c => chats.start(c) }, stage, dress: () => { held = null; applyPlayerLook(); }, lead: t => { S.target = t; save(); closeModal(); toast(`Follow the arrow to ${chatGoal(t).name}!`); }, openModal: as('talk'), head: (...a) => head(...a), esc: t => esc(t), addPoints: n => addPoints(n), tune, save: () => save(), sound, did: k => pass.did(k), cheer: (...a) => pass.cheer(...a), canSpeak: () => canSpeak(), say: (t, o) => o.el ? readOut([o.el], o) : voice.say(t, o) });
const caseFile = new Case({ S: () => S, stage, easy: () => level() === 'easy', openModal: as('listen'), closeModal: () => closeModal(), head: (...a) => head(...a), esc: t => esc(t), answers: (l, k) => answers(l, k), addPoints: n => addPoints(n), tune, save: () => save(), sound, did: k => pass.did(k), cheer: (...a) => pass.cheer(...a), canSpeak: () => canSpeak(), say: (t, o) => o.el ? readOut([o.el], o) : voice.say(t, o), toast: t => toast(t) });
const learn = new Learn({ S: () => S, save: () => save(), openModal: (h, f) => openModal(h, f), head: (...a) => head(...a), esc: t => esc(t), get words() { return words; }, level: () => LEVELS[level()].name, box: $('modal'), stats: () => [[`${Object.keys(S.visited).length}/${ORDER.length}`, 'Sights'], [`${Object.keys(S.helped).length}/${TOURISTS.length}`, 'Tourists helped'], [S.points, 'Points']] });
const hunt = new Hunt({ S: () => S, el: $('hunt'), multi: () => multi, tune, save: () => save(), openModal: (h, f) => openModal(h, f), closeModal: () => closeModal(), head: (...a) => head(...a), esc: t => esc(t), answers: (l, k) => answers(l, k), easy: () => level() === 'easy', sound, toast: (t, ms) => toast(t, ms), addPoints: n => addPoints(n), did: k => pass.did(k), cheer: (...a) => pass.cheer(...a), place: id => W.stations.find(s => s.id === id)?.pos, title: id => SIGHTS[id].title, check: id => ({ ...SIGHTS[id], ...read(id, level()) }).check, bubble: (ch, t) => crowd.sayText(ch, t, 4) });
const letters = new Letters({ mark: ok => learn.mark('way', ok), S: () => S, stage, pos: () => inside.room ? outsidePos() : player.pos, el: $('post'), easy: () => level() === 'easy', openModal: as('way'), closeModal: () => closeModal(), head: (...a) => head(...a), esc: t => esc(t), addPoints: n => addPoints(n), tune, save: () => save(), sound, did: k => pass.did(k), cheer: (...a) => pass.cheer(...a), canSpeak: () => canSpeak(), say: (t, o) => voice.say(t, o), toast: t => toast(t) });
/** The class trip in chapters, with one suggestion at a time. */
const farOf = (x, z) => { const p = inside.room ? outsidePos() : player.pos; return Math.hypot(x - p[0], z - p[2]) / LAY.SCALE + (x > LAY.OLD_EAST !== p[0] > LAY.OLD_EAST ? 900 : 0); };
/** The old photo in the backpack: the question that runs through all chapters. */
const photo = new OldPhoto(); photo.ui = { test: () => startQuiz(true), luck: () => ({ n: clovers?.count() || 0 }), dark: f => dark(f), ground: (x, z) => grid.ground(x, z), make: look => new Character(models[look.body] || models.m, { skin: '#e8b896', beard: false, pattern: 0, patCol: '#ffffff', bottom: 'trousers', bottomCol: '#33323a', shoeCol: '#2a2422', topCol: '#4b4238', hairCol: '#4a3424', hatCol: '#33323a', hat: 'none', ...look }), cast: id => { const c = id === 'sophie' ? cast[0] : id === 'emily' ? tourists.find(t => t.tour.id === 't16') : talkers.find(t => t.chat.id === ({ saoirse: 'friend-saoirse', tadhg: 'friend-tadhg', zuzia: 'friend-zuzia', nora: 'nora' }[id] || 'photo-' + id)); return { ...c.look, body: c.m.sex }; }, helped: () => tourists.filter(t => S.helped[t.tour.id] && t.tour.id !== 't16' && Math.hypot(t.pos[0] - LAY.P.spire[0], t.pos[2] - LAY.P.spire[1]) > 30).map(t => ({ look: { ...t.look, body: t.m.sex } })), say: (t, o) => voice.say(t, o), talking: () => !!voice.run, dance: () => { boogie = 8; emote = 'dance'; pass.did('dance'); toast('💃 You are dancing with Rose and Jack!', 3600); }, snap: f => { sound.play('shutter', 0.6); capture = f; }, place: (x, z, yaw, photo) => { place(x, grid.ground(x, z), z, yaw); if (photo) photo1(); }, front: () => photo1(), away: () => TRIPS.includes(inside.id) || !!inside.away, door: id => inside.doors.find(d => d.id === id), who: id => talkers.find(c => c.chat.id === 'photo-' + id), S: () => S, save: () => save(), tune, sound, stage: () => stage(), toast: (m, t) => toast(m, t), cheer: (...a) => pass.cheer(...a), addPoints: n => addPoints(n), openModal: as('talk'), closeModal: () => closeModal(), head: (...a) => head(...a), esc: t => esc(t), quiz: (q, f) => purse.quiz(q, f), numbers: () => ({ S, mission: stepNow() >= MISSION.steps.length, went: id => inside.trips.went(id) }), trips: () => inside.trips.list(), far: t => { const g = chatGoal(t); return g ? farOf(g.pos[0], g.pos[1]) : 0; }, lift: p => thread.lift(p.trip ? thread.ui.trips().find(t => t.id === p.trip).name : '', !p.trip), lead: t => pass.ui.lead(t), day: () => purse.day.n, evening: () => purse.until(19.5), thread: () => thread.take({ key: 'bye', go: 'home:0' }) };
const thread = new Thread({ body: () => purse.wish(), gig: () => friends.gig.option(), evening: () => purse.until(19.5), ride: (poster = true) => { if (luas.rider) getOff(); getOffBike(); S.target = null; enter('hostel'); if (poster) setTimeout(() => { if (inside.id === 'hostel') inside.trips.poster(); }, 1500); }, photo: () => photo, at: () => inside.room ? null : [player.pos[0], player.pos[2]], S: () => S, tune, sound, openModal: (h, f) => openModal(h, f), closeModal: () => closeModal(), head: (...a) => head(...a), esc: t => esc(t), save: () => save(), numbers: () => pass.ui.numbers(), cheer: (...a) => pass.cheer(...a), lead: t => pass.ui.lead(t), final: () => openFinal(),
  free: () => mode === 'game' && !photo.party.on && !late.on && !S.route && !hunt.on, ready: () => !late.on && (stepNow() > 0 || !!S.route), calm: () => mode === 'game' && !photo.party.on && !late.on && !S.route && !hunt.on && $('modal').classList.contains('hide') && !$('fade').classList.contains('on') && !luas.rider && !dip && !games.shots.on && !inside.night.seat && (!inside.room || inside.id === 'hostel'),
  mission: () => { const c = cast[stepNow()], s = MISSION.steps[stepNow()]; return c && { step: stepNow(), who: `${s.who} ${s.sub}`.replace(' from your class', ''), far: farOf(c.pos[0], c.pos[2]) }; }, home: () => farOf(LAY.HOSTEL.door[0], LAY.HOSTEL.door[1]),
  sights: () => W.stations.map(s => ({ id: s.id, name: SIGHTS[s.id].title.replace(' (General Post Office)', ''), done: !!S.visited[s.id], far: farOf(s.pos[0], s.pos[1]) })), tourists: () => tourists.filter(c => !S.helped[c.tour.id]).map(c => ({ id: c.tour.id, name: c.tour.name, ready: !!S.visited[c.tour.about], far: farOf(c.pos[0], c.pos[2]) })), trips: () => inside.trips.list(),
  ends: () => { const n = pass.ui.numbers(), pub = W.pubs.filter(q => !lore.found(q.id)).sort((a, b) => farOf(a.pos[0], a.pos[2]) - farOf(b.pos[0], b.pos[2]))[0], spot = W.small.filter(q => !little.found(q.id)).sort((a, b) => farOf(a.pos[0], a.pos[2]) - farOf(b.pos[0], b.pos[2]))[0], one = l => l.filter(t => !t.done).sort((a, b) => a.far - b.far)[0], chat = talkers.filter(t => !t.away && CHATS.includes(t.chat) && !talkDone(t.chat)).sort((a, b) => a.far - b.far)[0], pal = FRIENDS.find(f => (S.friends?.[f.id]?.n || 0) < 3), s = one(thread.ui.sights()), q = one(thread.ui.tourists()), T = inside.trips.list();
    return [['🏛️', 'Sights', n.sights, n.allSights, s?.id], ['❓', 'Tourists', n.tourists, n.allTourists, q && 'tour:' + q.id], ['🎒', 'Day trips', n.trips, 3, T.some(t => t.open && !t.went) && 'home:0'], ['📸', 'Rose and Jack', photo.count(), photo.all, photo.goal()], ['💛', "Friends' stories", n.friends, 3, pal && 'friend:' + pal.id], ['🌳', 'Phoenix Park', ...inside.trips.park.score(), 'park:0'], ['🔎', 'The stolen book', Math.min(1, n.cases), 1, caseFile.next() || 'case:chief'], ['✉️', "Nora's letters", n.letters, 6, 'chat:' + NORA.id], ['💬', 'Everyday talks', n.chats, CHATS.length, chat && 'chat:' + chat.chat.id], ['🍀', 'Famous pubs', n.pubs, W.pubs.length, pub && 'pub:' + pub.id], ['🐚', 'The pilgrim way', n.way, NEED, pilgrim.goal()], ['⛴️', 'Guide on the Liffey', n.boat, BOAT_TALKS.length, boat.goal()], ['🦆', 'The duck truce', n.truce, TRUCE_LINES.length, truce.goal()], ['📰', 'The front page', n.paper, PAPER_LINES.length, paper.goal()], ['🐴', 'The runaway pony', n.pony, PONY_LINES.length, pony.goal()], ['🗝️', 'Cards without names', inside.gaol.count(), inside.gaol.all, inside.gaol.goal()], ['🔵', 'Little places', n.small, SMALL_IDS.length, spot && 'small:' + spot.id], ['🌟', 'Golden shamrocks', n.clovers, clovers.total, pass.rank >= 2 && clovers.nearest() && 'clover:' + clovers.nearest().i], ['📸', 'Photo riddles', n.safari, HUNT.length], ['🏅', 'Badges', Object.keys(S.badges || {}).length, pass.count]].map(([icon, name, have, all, go]) => ({ icon, name, have, all, go: go || null })); } });
const chats = new Chats({ busy: () => stepNow() < MISSION.steps.length, did: k => pass.did(k), S: () => S, tune, sound, openModal: as('talk'), head: (...a) => head(...a), esc: t => esc(t), answers: (l, k) => answers(l, k), addPoints: n => addPoints(n), save: () => save(), canSpeak: () => canSpeak(), say: (t, o) => o.el ? readOut([o.el], o) : voice.say(t, o), lead: t => { S.target = t; save(); closeModal(); toast(`Follow the arrow to ${nameOf(t)}!`); } });
/** Badges, ranks and the tasks of the day. */
const pass = new Passport({ S: () => S, tune, sound, sights: ORDER, openModal: (h, f) => openModal(h, f), head: (...a) => head(...a), esc: t => esc(t), addPoints: n => addPoints(n), save: () => save(), busy: () => !$('modal').classList.contains('hide'), rankIcon: i => { if ($('sRank').textContent !== i) { $('sRank').textContent = i; updateStats(); } },
  lead: t => { S.target = t; save(); closeModal(); toast(`Follow the arrow to ${nameOf(t)}!`); },
  numbers: () => ({ S, photo: photo.count(), final: tune.final_tasks_sights, trips: inside.trips.been(), far: inside.trips.full(), farewell: !!S.bye, park: inside.trips.park.score(), sights: ORDER.filter(k => S.visited[k]).length, allSights: ORDER.length, mission: stepNow() >= MISSION.steps.length, tourists: Object.keys(S.helped).length, allTourists: TOURISTS.length, chats: Object.keys(S.chats || {}).length, pubs: lore.count(), small: little.count(), allSmall: SMALL_IDS.length, way: pilgrim ? pilgrim.count() : 0, boat: boat ? boat.count() : 0, truce: truce ? truce.count() : 0, paper: paper ? paper.count() : 0, pony: pony ? pony.count() : 0, gaol: !!S.gaol?.end, houses: Object.keys(S.rooms || {}).filter(i => ROOMS.propertyIsEnumerable(i) && inside.done(i)).length, words: Object.values(S.vocab?.box || {}).filter(b => b[0] >= 3).length, clovers: clovers.count(), quiz: S.quiz ? S.quiz.part ?? S.quiz.score / QUIZ.length : 0, safari: safari.count(), own: shop.count(), games: games.count(), letters: S.post?.done || 0, cases: S.case?.n || 0, friends: friends.full(), quay: Object.keys(S.quay?.done || {}).filter(k => ['angler', 'law', 'boy', 'way', 'cart'].includes(k)).length, bloom: S.quay?.bloom || 0, socks: S.quay?.socks || 0, nook: S.quay?.done || {}, replies: S.quay?.replies || 0, books: S.quay?.books?.length || 0, puns: S.quay?.puns?.length || 0, fish: S.quay?.fish?.length || 0, days: S.days || 0, biked: S.biked || 0, fest: festival?.words() || 0, hunt: S.hunts?.won || 0, kind: Object.keys(S.kind || {}).length, cafe: games.best('cafe') }) });
pass.extra.push(['lane', '🚨', 'Street smart', 'Know what to do when something feels wrong', n => n.S.lane], ['pillar', '📸', 'At the Pillar', 'Find out what happened to Rose and Jack', n => n.photo >= photo.all], ['park', '🌳', 'Friend of the deer', 'Find everything in the Phoenix Park, count the deer and light the lamps', n => n.park[0] === n.park[1]], ['howth', '🌊', 'Sea air', 'Find everything in Howth', n => n.far.howth], ['glen', '⛰️', 'Valley walker', 'Find everything in Glendalough', n => n.far.glendalough], ['moher', '🌅', 'Edge of Europe', 'Find everything at the Cliffs of Moher', n => n.far.moher], ['bye', '🦆', 'The yellow duck', 'Say goodbye to Sophie on the last evening', n => n.farewell], ['quays', '🌉', 'Friend of the quays', 'Meet the five people along the river', n => n.quay >= 5], ['bloom', '🌺', 'Green fingers', "Water Mrs Kinsella's flowers until all of them are out", n => n.bloom >= 3], ['socks', '🧦', 'Sock detective', 'Find all three socks for Nuala', n => n.socks >= 3], ['candle', '🕯️', 'First light', 'Light the candle on the quays', n => n.nook.candle], ['robin', '🐦', 'Friend of the robin', 'Stand still with the crumbs of a scone', n => n.nook.robin], ['pen', '💌', 'Pen friend', 'Get an answer to a postcard', n => n.replies >= 1], ['tea', '🫖', 'Tea time', 'Have tea with Mrs Kinsella', n => n.nook.tea], ['books', '📚', 'Bookworm', 'Open all six books on the quays', n => n.books >= 6], ['puns', '🥐', 'Good crumb', 'Understand three jokes on the baker\'s board', n => n.puns >= 3], ['fish', '🎣', 'Patient angler', 'Catch four different things with Mick', n => n.fish >= 4], ['bike', '🚲', 'Dublin cyclist', 'Ride 3 kilometres on a rented bike', n => n.biked >= 3000], ['budget', '💶', 'Budget master', 'Get through a day with your pocket money', n => n.days >= 1], ['photo', '📸', 'Photographer', `Solve all ${HUNT.length} photo riddles`, n => n.safari >= HUNT.length], ['hunt', '🔎', 'Scavenger', 'Win a team scavenger hunt', n => n.hunt >= 1], ['fest', '🎉', 'Party animal', 'Find the Irish words of all three festivals', n => n.fest >= 3], ['friends', '💛', 'Friends for life', 'Finish the stories of all three friends', n => n.friends >= 3], ['case', '🔎', 'Detective', 'Bring the Book of Kells back', n => n.cases >= 1], ['post', '✉️', 'Helping the post', 'Deliver all six letters', n => n.letters >= 6], ['kind', '💛', 'Friendly words', 'Be friendly in all three new talks', n => n.kind >= 3], ['games', '🎮', 'Player', 'Play all three small games', n => n.games >= 3], ['cafe', '☕', 'Best waiter in town', "Get 18 points at Bewley's", n => n.cafe >= 18], ['style', '🛍️', 'Dublin style', 'Buy 3 things in the shops', n => n.own >= 3]);
/** The mission: which step is next, who is there, where to go. */
const stepNow = () => S.mission || 0, onStage = c => c.chat ? true : c.step < 3 && MISSION.steps[c.step].who === 'Sophie' ? stepNow() < 4 : c.step === 4 ? stepNow() >= 4 : c.step === 3 ? stepNow() < MISSION.steps.length : true;
/** The name of a destination, whatever kind it is. */
const nameOf = t => { const g = SIGHTS[t] ? { id: t } : t === 'mission' ? missionGoal() : chatGoal(t); return g ? goalName(g) : 'your next stop'; };
const missionGoal = () => { const c = cast[stepNow()]; return c && { id: 'mission', pos: [c.pos[0], c.pos[2]] }; }, chatGoal = t => { if (t.startsWith('tour:')) { const c = tourists.find(q => q.tour.id === t.slice(5)); return c && !S.helped[c.tour.id] ? { id: t, pos: [c.pos[0], c.pos[2]], name: `❓ ${c.tour.name}` } : null; } if (t.startsWith('clover:')) { const i = +t.slice(7), a = clovers.at[i]; return a && !clovers.has(i) ? { id: t, pos: [a[0], a[2]], name: '🍀 Golden shamrock' } : null; } if (t === 'fest:0') { const o = festival.left(player.pos)[0]; return o ? { id: t, pos: [o.q[0], o.q[2]], name: `${FESTS[festival.now].icon} ${FESTS[festival.now].thing}` } : null; } if (t.startsWith('item:')) { const f = friends.lost().find(q => q.id === t.slice(5)); return f ? { id: t, pos: f.item.at, name: `${f.item.icon} ${f.item.name}` } : null; } if (t.startsWith('friend:')) { const c = talkers.find(q => q.chat.id === 'friend-' + t.slice(7)); return c ? { id: t, pos: [c.pos[0], c.pos[2]], name: `💛 ${c.chat.who}` } : null; } if (t.startsWith('case:')) { const c = talkers.find(q => q.chat.id === 'case-' + t.slice(5)); return c && !c.away ? { id: t, pos: [c.pos[0], c.pos[2]], name: '🔎 ' + c.chat.who } : null; } if (t === 'post:0') { const f = letters.from(); return { id: t, pos: f, name: '✉️ The start of the way' }; } if (t === 'post:1') { const L = letters.carries && LETTERS[letters.st.n]; return L && { id: t, pos: L.at, name: `✉️ ${L.who}` }; } if (t.startsWith('trace:')) { const q = photo.paths.find(q => 'trace:' + q.id === t), d = q && (q.id === 'card' ? { pos: [quay.nook.post.x, quay.nook.post.z + 1.3] } : q.tour ? { pos: (c => [c.pos[0], c.pos[2]])(tourists.find(c => c.tour.id === q.tour)) } : q.at && inside.doors.find(d => d.id === q.at[0])); return d ? { id: t, pos: d.pos, name: `${q.icon} ${q.name}` } : null; } if (t === 'photo:0') return photo.goal() === t ? { id: t, pos: W.stations.find(s => s.id === 'spire').pos, name: '📸 The Pillar' } : null; if (t === 'park:0') return W.parkgate && { id: t, pos: W.parkgate.pos, name: '🌳 Phoenix Park' }; if (t === 'hurl:1') return { id: t, pos: HURL, name: '🏑 Free shots' }; { const k = W.small.find(q => 'small:' + q.id === t); if (k) return { id: t, pos: [k.pos[0], k.pos[2]], name: `${SMALL[k.id].icon} ${SMALL[k.id].title}` }; } const u = W.pubs.find(q => 'pub:' + q.id === t); if (u) return { id: t, pos: [u.pos[0], u.pos[2]], pub: LORE[u.id] }; if (t === 'steed:0') { const q = pony.place(); return q && { id: t, pos: q.pos, name: '🐴 Duchess' }; } if (t === 'home:0') return { id: t, pos: LAY.HOSTEL.door, name: '🏠 Generator Hostel' }; if (t.startsWith('shop:')) { const q = W.shopfronts[+t.slice(5)]; return q ? { id: t, pos: q.pos, name: '🛍️ ' + q.name } : null; } if (t.startsWith('bike:')) { const q = bikes.city[+t.slice(5)]; return q ? { id: t, pos: q.front, name: '🚲 ' + q.name } : null; } const c = talkers.find(c => 'chat:' + c.chat.id === t); return c && { id: t, pos: c.goal, chat: c.chat }; }, goalName = g => g.name ? g.name : g.pub ? `🍀 ${g.pub.title}` : g.chat ? `${g.chat.icon} ${g.chat.who}` : g.id === 'mission' ? `${MISSION.icon} ${MISSION.steps[stepNow()].who}` : SIGHTS[g.id].title;
/** After closing time (late.js): only for those who have done everything there is. */
const late = new Late({ voice, answers: (l, k) => answers(l, k), all: () => ORDER.every(k => S.visited[k]) && TOURISTS.every(t => S.helped[t.id]) && stepNow() >= MISSION.steps.length && (S.mrg || []).length >= Object.keys(MATS).length && Object.keys(MATS).every(k => S.mats?.[k]) && clovers.count() >= clovers.total,
  S: () => S, setS: o => { clearTimeout(saveT); S = o; }, save: () => save(), store: t => { if (!gone) try { localStorage.setItem(SAVE_KEY, t); } catch (e) { } }, tune, sound, inside, canvas: cv, hud: $('hud'), cam, toast: (m, t) => toast(m, t), head: (...a) => head(...a), esc: t => esc(t), openModal: (h, f) => openModal(h, f), closeModal: () => closeModal(), dark: f => dark(f), enter: (id, from) => enter(id, from), leaveRoom: () => leave(), place, drop: m => r.drop(m), refresh: () => updateStats(),
  player: () => player, crowd: () => crowd, traffic: () => traffic, models: () => models, grid: () => grid, city: () => W.grid, station: [30, 176], quiet: () => $('modal').classList.contains('hide'), still: () => { move.x = move.z = 0; jump.air = false; jump.landT = 0; },
  calm: () => { closeModal(); getOffBike(); put(null); boogie = 0; }, wear: () => { const np = new Character(models[S.look.body], S.look); np.pos = player.pos; np.yaw = player.yaw; np.far = 0; np.play('idle', 0.01); player = np; applyPlayerLook(); },
  driving: (on, c) => { move.x = move.z = 0; player.tilt = null; player.footing = null; cam.curDist = 0; cam.ty = null; if (on) { cam.yaw = c.yaw + Math.PI; cam.pitch = Math.max(cam.pitch, 0.3); } } });
const lore = new PubLore({ S: () => S, tune, sound, openModal: as('read'), head: (...a) => head(...a), esc: t => esc(t), answers: (l, k) => answers(l, k), addPoints: n => addPoints(n), save: () => save(), sayRow: k => sayRow(k), bindSay: (...a) => bindSay(...a), lead: t => { S.target = t; save(); closeModal(); toast(`Follow the arrow to ${nameOf(t)}!`); } });
const little = new SmallPlaces(lore.ui, () => W.small);
/** The file with the recorded voice of a person: friends and people for everyday talks have their own. */
const packOf = c => !c ? 'mission' : c.quay ? c.pack || 'quays' : c.id.startsWith('case-') ? 'case' : c.post ? 'post' : c.who.split(' ').pop().toLowerCase();
const canSpeak = () => voice.ready && sound.on;
/** The same for texts that nobody has recorded: they need a voice on the device. */
const canRead = () => voice.device && sound.on;
/** Buttons that read a text aloud. */
const sayRow = known => (known ? canSpeak() : canRead()) ? '<div class="say"><button data-say="1">🔊 Listen</button><button data-say="0">🐢 Slowly</button></div>' : '';
/** Reads what stands in these elements and marks the sentence that is being read. */
const readOut = (els, o) => { const s = split([...els]); return voice.say(s.map(x => x.textContent), { ...o, at: i => mark(s, i) }); };
const bindSay = (c, els, body, more) => c.querySelectorAll('[data-say]').forEach(b => b.onclick = () => readOut(c.querySelectorAll(els), { ...more, body, slow: b.dataset.say === '0' }));
function openTalk(i, k = 0) {
  const s = MISSION.steps[i], t = s.talk[k], listen = canSpeak() && !t.mute, veil = listen && level() !== 'easy';
  openModal(`${head('💬', s.who, `${MISSION.title} · ${s.sub}`)}<div class="body"><div class="prog"><i style="width:${k / s.talk.length * 100}%"></i></div>
    <div class="tour"><div class="av">${s.body === 'f' ? '👩' : '👮'}</div><div class="bubble ${veil ? 'veil' : ''}"><span>“${gloss(t.say)}”</span></div></div>
    ${listen ? `<div class="say"><button data-say="1">🔊 Listen again</button><button data-say="0">🐢 Slowly</button>${veil ? '<button id="show">👁 Show the text</button>' : ''}</div>` : `<p class="small">${t.mute ? 'Read carefully. You may need this later.' : sound.on ? 'There is no English voice on this device, so please read.' : 'The sound is off, so please read. Switch it on with 🔇 if you want to listen.'}</p>`}
    <div class="q"><h3>${esc(t.ask)}</h3><div class="ans">${answers(t.a, t.say)}</div><div class="fb" aria-live="polite"></div></div>
    <div class="btnrow"><button class="btn hide" id="next">${k + 1 < s.talk.length ? 'Go on ➜' : i + 1 < MISSION.steps.length ? 'Go to the next place ➜' : 'Finish ➜'}</button><button class="btn sec" data-close>Later</button></div></div>`, c => {
    learn.now = veil ? 'listen' : 'talk'; const show = () => c.querySelector('.bubble').classList.remove('veil'), fb = c.querySelector('.fb'); let tries = 0, right = false;
    if (listen) readOut(c.querySelectorAll('.bubble span'), { body: s.body }); bindSay(c, '.bubble span', s.body); c.querySelector('#show')?.addEventListener('click', show);
    c.querySelectorAll('.gl[data-w]').forEach(b => b.onclick = () => { if (!c.querySelector('.veil')) showTip(b); });
    c.querySelectorAll('.ans button').forEach(b => b.onclick = () => {
      if (right) return; tries++;
      if (+b.dataset.i !== t.c) { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ ' + t.no; return; }
      right = true; show(); sound.play('right', 0.6); b.classList.add('ok'); const pts = tries === 1 ? tune.points_talk_first : tune.points_talk_later, last = k + 1 === s.talk.length; if (!S.said?.[i + '-' + k]) { (S.said = S.said || {})[i + '-' + k] = 1; addPoints(pts); }
      fb.innerHTML = `✓ Correct! +${pts} points${last ? `<br>${esc(s.who)}: “${gloss(s.then)}”<br><span style="font-weight:600">❓ ${esc(s.hook)}</span>` : ''}`; fb.querySelectorAll('.gl[data-w]').forEach(g => g.onclick = () => showTip(g)); if (last && canSpeak()) voice.say(s.then, { body: s.body }); c.querySelector('#next').classList.remove('hide'); c.querySelector('#next').focus();
    });
    c.querySelector('#next').onclick = () => { if (k + 1 < s.talk.length) return openTalk(i, k + 1); S.mission = i + 1; s.words.forEach(w => (S.words = S.words || {})[w] = 1);
      stage(); if (i + 1 < MISSION.steps.length) { S.target = 'mission'; closeModal(); toast(`${MISSION.icon} ${MISSION.steps[i + 1].goal}`, 5000); } else { if (S.target === 'mission') S.target = null; addPoints(tune.points_mission); sound.play('found', 0.6); missionDone(); } save(); updateStats(); };
  });
}
function missionDone() {
  openModal(`${head(MISSION.icon, 'Mission complete!', MISSION.title)}<div class="body"><div class="stamp">🎉 +${tune.points_mission} points</div><p>Sophie has got her backpack back. You ordered food, asked for help, understood directions and talked to the police – all in English!</p><p>🕰️ <b>It's late, and you must be hungry.</b> The clock at the top is running now: eat something, and go to bed at the hostel when you are tired.</p><div class="facts"><b>🍀 Your Dublin English</b><ul>${wordList()}</ul></div><div class="btnrow"><button class="btn" data-close>Go on ➜</button><button class="btn sec" id="dPr">🔤 Practise these words</button></div></div>`, c => c.querySelector('#dPr').onclick = () => words.start(Object.keys(DUBLIN)));
}
const wordList = () => Object.keys(DUBLIN).filter(w => S.words?.[w]).map(w => `<li><b style="display:inline;color:inherit;font-size:inherit">${esc(w)}</b> = ${esc(DUBLIN[w])}</li>`).join('');
const missionNote = () => { const i = stepNow(), done = i >= MISSION.steps.length, words = wordList(); return `<div class="note"><h3>${MISSION.icon} Mission: ${MISSION.title} ${done ? '✓' : `(${i}/${MISSION.steps.length})`}</h3><p class="small" style="margin:0 0 8px">${done ? "Sophie has got her backpack back. Well done!" : esc(MISSION.steps[i].goal)}</p>${done ? '' : '<button class="btn sec" id="mGo">Show me the way</button>'}</div>${words ? `<div class="note"><h3>🍀 Dublin English</h3><ul>${words}</ul></div>` : ''}`; };
function openTourist(ch) {
  const t = ch.tour; const s = SIGHTS[t.about], more = photo.tourist(t.id); if (more && S.helped[t.id]) return photo.follow(more);
  openModal(`${head('🧳', `${t.name} from ${t.from}`, 'A tourist needs your help')}<div class="body">
    <div class="tour"><div class="av">${t.look === 'f' ? '👩' : '👨'}</div><div class="bubble"><span>“${esc(t.q)}”</span></div></div>${sayRow(true)}
    <div class="q"><h3>Choose the best answer:</h3><div class="ans">${answers(t.a, t.q)}</div><div class="fb" aria-live="polite"></div></div>
    ${!S.visited[t.about] ? `<p class="small">Not sure? The answer is at <b>${esc(s.title)}</b>. You can visit it first and come back.</p>` : ''}
    <div class="btnrow"><button class="btn sec" data-close>Close</button>${!S.visited[t.about] ? `<button class="btn" id="goThere">Show me the way to ${esc(s.title)}</button>` : ''}</div></div>`, c => {
    bindSay(c, '.bubble span', t.look); const fb = c.querySelector('.fb'); let tries = 0;
    c.querySelector('#goThere')?.addEventListener('click', () => { S.target = t.about; save(); closeModal(); });
    c.querySelectorAll('.ans button').forEach(b => b.onclick = () => {
      if (S.helped[t.id]) return; const i = +b.dataset.i; tries++;
      if (i === t.correct) { sound.play('right', 0.6); b.classList.add('ok'); S.helped[t.id] = true; const pts = tries === 1 ? tune.points_tourist_first : tune.points_tourist_later; addPoints(pts); fb.innerHTML = `✓ ${esc(t.name)}: “${esc(t.thanks)}” <br>+${pts} points`; save(); if (more) { const b = document.createElement('button'); b.className = 'btn'; b.textContent = '💬 She wants to tell you something'; b.onclick = () => photo.follow(more); c.querySelector('.btnrow').prepend(b); }
        const left = TOURISTS.filter(x => !S.helped[x.id]).length; setTimeout(() => toast(left ? `${left} tourist${left > 1 ? 's' : ''} still need${left > 1 ? '' : 's'} help.` : 'You helped all the tourists! 🎉'), 600); }
      else { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = `✗ ${t.name} looks confused. Try another answer.`; }
    });
  });
}
/** Everything with a sign on the map. go = what "Show me the way" sets as the destination. */
function mapItems() {
  const l = [], T = S.target, add = o => l.push({ ...o, target: !!o.go && T === o.go });
  add({ id: 'hostel', group: 'sights', first: true, x: LAY.HOSTEL.door[0], z: LAY.HOSTEL.door[1], name: 'Generator Hostel', info: 'Your hostel', col: '#5e35b1', sign: 'H', size: 9 });
  { const m = missionGoal(); if (m) add({ id: 'mission', group: 'sights', first: true, x: m.pos[0], z: m.pos[1], name: MISSION.steps[stepNow()].who, info: 'Your mission', col: '#c62828', sign: '!', size: 9, go: 'mission' }); }
  for (const st of W.stations) { const v = !!S.visited[st.id]; add({ id: st.id, group: 'sights', x: st.pos[0], z: st.pos[1], name: SIGHTS[st.id].title.replace(' (General Post Office)', ''), info: v ? 'Sight, visited ✓' : 'Sight to discover', done: v, col: v ? '#2e9d62' : '#e3b23c', ink: v ? '#fff' : '#2a2005', sign: v ? '✓' : 'i', size: 11, go: st.id }); }
  for (const q of W.pubs) { const v = lore.found(q.id); add({ id: 'pub:' + q.id, group: 'pubs', x: q.pos[0], z: q.pos[2], name: LORE[q.id].title, info: v ? 'Pub, spotted ✓' : 'Famous pub', done: v, col: v ? '#2e9d62' : '#0f6b3f', sign: v ? '✓' : '☘', size: 9, go: 'pub:' + q.id }); }
  for (const q of W.small) { const v = little.found(q.id); add({ id: 'small:' + q.id, group: 'places', x: q.pos[0], z: q.pos[2], name: SMALL[q.id].title, info: v ? 'Little place, found ✓' : 'Little place', done: v, col: v ? '#2e9d62' : '#15478f', sign: v ? '✓' : '•', size: 8, go: 'small:' + q.id }); }
  for (const [i, q] of W.shopfronts.entries()) add({ id: 'shop' + i, group: 'shops', x: q.pos[0], z: q.pos[1], name: q.name, info: q.room ? 'Shop, you can go inside' : 'Shop', col: '#b0482c', sign: '€', size: 8, go: 'shop:' + i });
  for (const [i, q] of bikes.city.entries()) add({ id: 'bike' + i, group: 'transport', x: q.x, z: q.z, name: 'Bikes: ' + q.name, info: 'Rent a bike for the day', col: '#1c7f78', sign: 'B', size: 8, go: 'bike:' + i });
  for (const t of talkers) { if (t.away || t.chat.mate || t.chat.letter) continue; const v = talkDone(t.chat); add({ id: 'chat:' + t.chat.id, group: 'people', x: t.pos[0], z: t.pos[2], name: t.chat.who, info: (t.chat.info || 'Everyday talk') + (v ? ', done ✓' : ''), done: v, col: v ? '#2e9d62' : '#1e6fb8', sign: v ? '✓' : '…', size: 8, go: 'chat:' + t.chat.id }); }
  for (const t of tourists) if (!S.helped[t.tour.id]) add({ id: 't' + t.tour.id, group: 'tourists', x: t.pos[0], z: t.pos[2], name: t.tour.name, info: S.visited[t.tour.about] ? 'Tourist: you know the answer!' : 'Tourist with a question', col: S.visited[t.tour.about] ? '#c2571a' : '#8a5a2b', sign: '?', size: 8, dx: 12, dy: -12, go: 'tour:' + t.tour.id }); // beside the sign of the sight, not under it
  if (W.parkgate) { const [a, b] = inside.trips.park.score(), v = a === b; add({ id: 'park', group: 'sights', first: true, x: W.parkgate.pos[0], z: W.parkgate.pos[1], name: 'Phoenix Park', info: v ? 'You have found everything ✓' : a ? `The big park: ${a} of ${b} found` : 'The big park with the deer: go in!', done: v, col: v ? '#2e9d62' : '#3d7a2f', sign: v ? '✓' : '♣', size: 11, go: 'park:0' }); }
  add({ id: 'hurl', group: 'people', x: HURL[0], z: HURL[1], name: 'Free shots', info: 'A small game at Croke Park', col: '#1e6fb8', sign: '●', size: 8, go: 'hurl:1' });
  for (const [i, q] of STOPS.entries()) if (i % 3 === 0) add({ id: 'luas' + i, group: 'transport', x: q.at[0], z: q.at[1], name: 'Luas', info: 'Tram stop', col: '#6a3d94', sign: 'L', size: 8 }); else add({ id: 'luas' + i, group: 'transport', x: q.at[0], z: q.at[1], name: 'Luas', info: 'Tram stop', col: '#6a3d94', sign: 'L', size: 7 });
  for (const q of W.stages) add({ id: 'boat' + q.i, group: 'transport', x: q.pos[0], z: q.pos[1], name: `Boat: ${q.name}`, info: 'The Liffey boat stops here', col: '#12487a', sign: '⛴', size: 9 });
  for (const q of W.dart) add({ id: 'dart' + q.pos[0], group: 'transport', x: q.pos[0], z: q.pos[1], name: 'DART', info: 'Train station', col: '#1e7a3c', sign: 'D', size: 9 });
  return l;
}
/** What a new map shows; the rest is only one tap away. */
const MAPSTART = { people: false, places: false, pubs: false, shops: false };
function openMap() {
  const show = S.map = S.map || { ...MAPSTART }, at = inside.room ? outsidePos() : player.pos; // inside a house the map shows its door
  openModal(`${head('🗺️', 'Map of Dublin', 'Tap a sign to see what it is')}<div class="body mapb">
    <div class="mchips" role="group" aria-label="Show on the map">${GROUPS.map(([k, t]) => `<button data-g="${k}" aria-pressed="${show[k] !== false}">${t}</button>`).join('')}</div>
    <div id="mapWrap"><canvas id="mapCv" tabindex="0" role="img" aria-label="Map of Dublin. Use plus and minus to zoom and the arrow keys to move. All sights are in the list below."></canvas>
      <div class="mz"><button data-z="in" aria-label="Zoom in">+</button><button data-z="out" aria-label="Zoom out">−</button><button data-z="me" aria-label="Show where I am">📍</button><button data-z="all" aria-label="Show the whole city">🌍</button></div>
      <div class="mi hide" aria-live="polite"></div></div>
    <div class="slist">${ORDER.map(id => `<button data-s="${id}" class="${S.visited[id] ? 'v' : ''} ${S.target === id ? 'sel' : ''}">${SIGHTS[id].icon} ${esc(SIGHTS[id].title)}${S.visited[id] ? ' ✓' : ''}</button>`).join('')}</div>
    <p class="small">Tap the buttons above the map to see people, pubs and shops, too. The map is not to scale: in the game, distances are shorter than in the real city.</p></div>`, c => {
    const info = c.querySelector('.mi'), pick = id => { S.target = S.target === id ? null : id; save(); closeModal(); if (S.target) toast(`Destination: ${goalName(SIGHTS[id] ? { id } : id === 'mission' ? missionGoal() : chatGoal(id))}. Follow the arrow!`); };
    const map = cityMap = new CityMap(c.querySelector('#mapCv'), { image: mapImg, streets: mapStreets(), tram: PATHS[0].pts.filter((p, i) => i % 6 === 0), dart: W.dart.map(s => s.pos), me: { x: at[0], z: at[2], yaw: inside.room ? S.yaw : player.yaw }, items: mapItems(), show, max: tune.map_zoom_max, blocked: (() => { const m = c.querySelector('#mapWrap').getBoundingClientRect(), z = c.querySelector('.mz').getBoundingClientRect(); return [[z.left - m.left - 4, 0, z.width + 12, z.height + 14]]; })(),
      onSelect: i => { info.classList.toggle('hide', !i); info.innerHTML = i ? `<div><b>${esc(i.name)}</b><span>${esc(i.info)}</span></div>${i.go ? `<button class="btn">${i.target ? 'Stop the arrow' : 'Show me the way'}</button>` : ''}` : ''; const b = info.querySelector('button'); if (b) b.onclick = () => pick(i.go); } });
    const start = Math.max(tune.map_zoom_start, Math.min(map.full, 3)); if (start > 1) map.show(at[0], at[2], start); map.draw();
    const act = { in: () => map.zoom(1.6), out: () => map.zoom(1 / 1.6), me: () => map.show(at[0], at[2], Math.max(map.k, 4)), all: () => map.whole() };
    c.querySelectorAll('[data-z]').forEach(b => b.onclick = () => act[b.dataset.z]());
    c.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const k = b.dataset.g; if (show[k] === false) delete show[k]; else show[k] = false; b.setAttribute('aria-pressed', show[k] !== false); save(); if (map.sel && !map.seen().includes(map.sel)) map.select(null); map.later(); });
    c.querySelectorAll('[data-s]').forEach(b => b.onclick = () => pick(b.dataset.s));
  });
}
let cityMap = null;
const mapStreets = () => [...LAY.STREETS.filter(s => s.id !== 'college'), LAY.MERRION, LAY.JONES, LAY.GREENST, LAY.DAWSON, ...LAY.LANES].filter(s => s.pts.length && s.id !== 'smithLink' && s.id !== 'merchants').map(s => ({ name: s.name, pts: s.pts }));
function buildMapImage() {
  const g = grid; const step = 2; const nx = Math.floor(g.nx / step * 0.5) * 2, nz = Math.floor(g.nz / step * 0.5) * 2;
  const c = document.createElement('canvas'); c.width = nx; c.height = nz; const ctx = c.getContext('2d'); const img = ctx.createImageData(nx, nz); const d = img.data;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const k = (j * step) * g.nx + i * step; let col;
    if (g.h[k] <= -200) col = [92, 140, 170]; else if (g.h[k] === -101 || g.h[k] === 7) col = [140, 190, 110]; else if (g.walk[k]) col = g.h[k] === 1 ? [238, 233, 220] : [255, 253, 247]; else if (g.occ[k]) col = [205, 192, 168]; else col = [217, 207, 187];
    const o = (j * nx + i) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); mapImg = { c, x0: g.x0, z0: g.z0, sx: 0.5 * step, nx, nz };
}
function openNotebook() {
  const v = ORDER.filter(k => S.visited[k]).length, sec = (icon, t, body, open) => body ? `<details class="sec"${open ? ' open' : ''}><summary>${icon} ${t}</summary>${body}</details>` : '', left = ORDER.filter(k => !S.visited[k]);
  openModal(`${head('📒', `${S.name || 'Explorer'}'s notebook`, `${v} of ${ORDER.length} sights discovered`)}<div class="body">
    <div class="prog"><i style="width:${v / ORDER.length * 100}%"></i></div>
    <button class="btn sec" id="nTrip" style="width:100%;margin-bottom:12px">🧳 My trip: what can I do next?</button>
    ${sec('🏛️', `Sights (${v}/${ORDER.length})`, `${ORDER.filter(k => S.visited[k]).map(id => { const s = SIGHTS[id]; return `<div class="note"><h3>${s.icon} ${esc(s.title)}</h3><ul>${read(id, level()).facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>${S.open?.[id] ? `<p class="mine"><b>💭 ${esc(OPEN[id].ask)}</b><br>${esc(S.open[id])}</p>` : ''}</div>`; }).join('')}${left.length ? `<div class="note lock"><h3>🔒 Still to find</h3><p class="small" style="margin:0">${left.map(id => esc(SIGHTS[id].title)).join(' · ')}</p></div>` : ''}`, true)}
    ${sec('🔤', 'Words and learning', words.note() + learn.note(), true)}
    ${sec('💬', 'People and their stories', missionNote() + photo.note() + friends.note() + caseFile.note() + chats.note())}
    ${sec('🚪', 'Houses, pubs and day trips', boat.note() + pilgrim.note() + truce.note() + paper.note() + pony.note() + inside.gaol.note() + little.note() + lore.note() + inside.note())}
    ${sec('✍️', 'My travel diary', purse.note())}
    <div class="btnrow"><button class="btn" data-close>Close</button></div></div>`, c => { learn.bind(c); words.bind(c); chats.bind(c); caseFile.bind(c); friends.bind(c); lore.bind(c); little.bind(c); pilgrim.bind(c); boat.bind(c); truce.bind(c); paper.bind(c); pony.bind(c); photo.bind(c); c.querySelector('#nTrip').onclick = () => thread.open(); c.querySelector('#mGo')?.addEventListener('click', () => { S.target = 'mission'; save(); closeModal(); }); });
}
const CONTROLS = () => pad.on ? PAD_HELP : '<ul><li>Move: joystick bottom left (or W A S D / arrow keys)</li><li>Look around: drag on the screen · zoom with two fingers</li><li>RUN button (or Shift): run · keep running and you sprint</li><li>JUMP button (or space bar): jump</li></ul>';
/** The first card of a new game: one task, and how to move. */
function openWelcome() {
  openModal(`${head('🧭', `Welcome to Dublin, ${S.name}!`, 'You are here with your class')}<div class="body">
    <p>🌧️ It's eight o'clock in the evening, and it's raining. An old woman with a <b>red scarf</b> is standing in front of your hostel, all alone. She looks sad.</p><p>🧣 <b>Go to her and ask if she is all right.</b></p>
    <div class="facts"><b>How to move</b>${CONTROLS()}</div>
    <p>💡 The sign at the top always shows you what comes next.</p>
    <div class="btnrow"><button class="btn" data-close>Let's go!</button><button class="btn sec" id="hRoute">🧭 Only one lesson? Take a route</button></div></div>`, c => c.querySelector('#hRoute').onclick = () => routes.list(true));
}
function openHelp() {
  const sec = (t, l, open) => `<details class="sec"${open ? ' open' : ''}><summary>${t}</summary>${l.map(p => p[0] === '<' ? p : `<p>${p}</p>`).join('')}</details>`;
  openModal(`${head('❓', 'How to play')}<div class="body">
    <p>Read the <b>green boards</b> at the sights. Then use what you know: help the <b>tourists</b>, do the <b>quiz</b> and write a <b>postcard</b>. After that Sophie takes you on <b>day trips</b>.</p>
    <p>💡 Not sure what to do? Look at the sign at the top, or tap <b>☰ → What can I do next?</b></p>
    ${sec('🕹️ Controls', [CONTROLS(), '🗺️ Map: tap the small round map, choose a place, and an arrow shows you the way. 📷 Take photos for your postcard. ☰ In the menu you find your notebook, the map and the sound.'], true)}
    ${sec('🎮 With a controller', ['Connect an Xbox or PlayStation controller to your tablet or computer by Bluetooth or cable, then press any button.', '<span id="padNow" role="status"></span>', PAD_HELP, 'You still write names and texts on the tablet or keyboard. Touch the screen and the finger buttons come back.'])}
    ${sec('📖 Learning', [`<b>Sights:</b> There are ${ORDER.length} sights with a green info board. Read the text and answer the quick check.`, '<b>Tourists</b> with a white <b>?</b> ask about something that is written on a board.', `<b>Quiz and postcard:</b> They open when you have found ${tune.final_tasks_sights} sights. The quiz only asks about places where you have been.`, '<b>Words:</b> The green words go into your word list. Practise them in your 📒 notes or on the Luas.', `<b>Level:</b> You are playing <b>${LEVELS[level()].icon} ${LEVELS[level()].name}</b> (${LEVELS[level()].about.toLowerCase()}). You can change it in the ☰ menu.`, '<b>Aa:</b> Tap <b>Aa</b> at the top of a card for larger letters or more space.', '<b>Routes:</b> Is there only one lesson? Take a route with five places, a short quiz and a text (☰ menu).'])}
    ${sec('🚲 Getting around', ['<b>Bikes:</b> Rent one at a station with a green sign. You can get off anywhere.', "<b>Luas:</b> The tram goes from O'Connell Street to St Stephen's Green. Look for the purple signs.", '<b>DART:</b> The green train takes you to the sea.', `<b>Day trips:</b> The poster in the lounge of the hostel shows you where you can go. Howth opens when you have found ${inside.trips.needs('howth')} sights.`, '<b>Phoenix Park:</b> Its gate is at the west end of the north quays, across from Heuston Station. You can always go in, and there are bikes inside, too.'])}
    ${sec('💶 Money and houses', [`<b>Your day:</b> When you have found the backpack, the clock at the top starts. Walking makes you hungry and tired, and cycling even more: food gives you new energy. In the evening go back to the hostel, tell Sophie about your day and go to bed. At ten o'clock the day is over: then Sophie sends a taxi for you. Nothing can go wrong: if you are exhausted, Sophie picks you up, and the soup at the hostel is free.', '<b>Pocket money:</b> You get €${tune.pocket_money} a day for lunch and dinner. Breakfast is free.`, '<b>Go inside:</b> Walk to the door of a pub, a shop or a famous house. Find the signs, order something, or dance!', '<b>Shopping:</b> In the gift shop, the corner shop and the bookshop you pay with points. Your rank stays the same.'])}
    ${sec('🎮 People, stories and games', ['<b>Friends:</b> Saoirse, Tadhg and Zuzia each have a story.', '<b>Detective:</b> Inspector Moore is waiting at the library of Trinity College.', "<b>Letters:</b> Nora in O'Connell Street has six letters, and there is no arrow!", "<b>Small games:</b> Croke Park 🏑, Bewley's ☕ and the bodhrán in a pub 🥁.", '<b>More in the menu:</b> photo safari, team scavenger hunt and festivals.', '<b>Passport:</b> Tap your points at the top for your rank, your badges and the tasks of the day.'])}
    <div class="btnrow"><button class="btn" data-close>OK</button></div></div>`);
}
function openMenu(sec) {
  openModal(`${head('☰', 'Menu')}<div class="body"><div class="quick"><button id="mNote"><b>📒</b>Notebook</button><button id="mMap"><b>🗺️</b>Map</button><button id="mSound" aria-pressed="${sound.on}"><b>${sound.on ? '🔊' : '🔇'}</b>Sound ${sound.on ? 'on' : 'off'}</button></div><div class="btnrow" style="flex-direction:column;align-items:stretch">
    ${$('bQuiz').classList.contains('hide') ? '' : '<button class="btn" id="mQuiz" style="background:var(--gold);color:#143e36">⭐ Final tasks: quiz and postcard</button>'}
    <button class="btn" id="mTrip">💡 What can I do next?</button>
    <button class="btn" id="mPass">🛂 My passport: rank, badges, tasks of the day</button>
    <button class="btn" id="mLearn">📈 What I have learnt</button>
    <button class="btn" id="mRoute">🧭 Routes for one lesson</button>
    <details class="sec"${sec === 'more' ? ' open' : ''}><summary>🎮 More to do</summary><div class="btnrow">
      <button class="btn" id="mSaf">📸 Photo safari: ${HUNT.length} riddles</button>
      <button class="btn" id="mHunt">🔎 Team scavenger hunt</button>
      <button class="btn" id="mFest">🎉 Festival: ${festival.label} · ${festival.show()} (tap to switch)</button></div></details>
    <details class="sec"${sec === 'set' ? ' open' : ''}><summary>⚙️ Settings</summary><div class="btnrow">
      <button class="btn sec" id="mLevel">${LEVELS[level()].icon} Level: ${LEVELS[level()].name} – ${LEVELS[level()].about.toLowerCase()} (tap to switch)</button>
      <button class="btn sec" id="mGfx">🖥️ Graphics: ${GFX[S.gfx] || GFX.auto}${(S.gfx || 'auto') === 'auto' ? ` – now ${!quality.shadows ? 'fast' : quality.rich > 1 ? 'beautiful' : 'medium'}` : ''} (tap to switch)</button>
      ${canFull() ? `<button class="btn sec" id="mFull">⛶ Full screen: ${isFull() ? 'on' : 'off'} (tap to switch)</button>` : ''}
      <button class="btn sec" id="mSky">🌦️ Weather and time: ${weather.label} (tap to switch)</button>
      <button class="btn sec" id="mMusic">🎵 Music: ${sound.music ? 'on' : 'off'} (tap to switch)</button>
      <button class="btn sec" id="mReset">↺ Start again (delete progress)</button></div></details>
    <button class="btn sec" id="mLook">👕 Change my character</button>
    <button class="btn sec" id="mSave">💾 Save code: keep your game safe</button>
    <button class="btn sec" id="mHelp">❓ How to play</button>
    <button class="btn sec" id="mStart">🏠 Start page, routes without 3D and stamp map</button>
    <button class="btn sec" id="mCredits">ℹ️ About this game</button>
    ${tune.speed_test ? '<button class="btn sec" id="mGauge">⏱️ Speed test (half a minute)</button>' : ''}
    <button class="btn sec" data-close>Back to the game</button></div><p class="small" id="mSpeed">Speed: ${speed ? `${Math.round(speed)} pictures per second · program ${Math.round(busy)} ms · picture ${cv.width} × ${cv.height}` : 'play for a few seconds, then look again'}</p></div>`, c => {
    c.querySelector('#mQuiz')?.addEventListener('click', openFinal); c.querySelector('#mNote').onclick = openNotebook; c.querySelector('#mMap').onclick = openMap; c.querySelector('#mSound').onclick = () => { $('bSound').click(); openMenu(sec); };
    c.querySelector('#mRoute').onclick = () => { if (dip) { closeModal(); toast('Get out of the water first!'); } else routes.list(); };
    c.querySelector('#mHunt').onclick = () => hunt.open(); c.querySelector('#mLearn').onclick = () => learn.open(); c.querySelector('#mSky').onclick = () => { weather.step(); openMenu('set'); }; c.querySelector('#mFest').onclick = () => { festival.step(); openMenu('more'); };
    c.querySelector('#mSaf').onclick = () => safari.open();
    c.querySelector('#mGauge')?.addEventListener('click', speedTest);
    c.querySelector('#mPass').onclick = () => pass.open(); c.querySelector('#mTrip').onclick = () => thread.open();
    c.querySelector('#mHelp').onclick = () => openHelp(); c.querySelector('#mSave').onclick = () => rescue.code();
    c.querySelector('#mLook').onclick = () => { closeModal(); leave(); $('hud').classList.add('hide'); openCreator(); };
    c.querySelector('#mLevel').onclick = () => { S.level = level() === 'easy' ? 'challenge' : 'easy'; save(); openMenu('set'); };
    c.querySelector('#mGfx').onclick = () => { const all = Object.keys(GFX); setGraphics(all[(all.indexOf(S.gfx || 'auto') + 1) % all.length]); fpsAcc = fpsN = fpsCheck = 0; speed = 0; save(); resize(); setCrowdQuality(); openMenu('set'); };
    c.querySelector('#mFull')?.addEventListener('click', async () => { if (await full()) closeModal(); else toast(NO, 5000); });
    c.querySelector('#mMusic').onclick = () => { sound.set('music', !sound.music); openMenu('set'); };
    c.querySelector('#mStart').onclick = () => shell.show('home'); c.querySelector('#mCredits').onclick = openCredits;
    c.querySelector('#mReset').onclick = () => openModal(`${head('↺', 'Start again?')}<div class="body"><p>All your sights, points, quiz answers and your postcard will be deleted.</p><div class="btnrow"><button class="btn sec" data-close>No, keep my progress</button><button class="btn" id="yes" style="background:#c62828">Yes, delete everything</button></div></div>`, c2 => {
      c2.querySelector('#yes').onclick = () => { leave(); const name = S.name, look = S.look, lv = level(), read = S.read; S = { v: 1, name, look, read, level: lv, gfx: S.gfx, placed: 1, started: true, visited: {}, checks: {}, helped: {}, points: 0, quiz: null, postcard: '', finished: false, target: 'mission', pos: null, yaw: null }; bikes.load(); getOffBike(); bikes.parked = null;
        player.pos = [LAY.START.pos[0], 0, LAY.START.pos[1]]; player.yaw = LAY.START.yaw; cam.yaw = player.yaw + Math.PI; stage(); save(); updateStats(); thread.skipped.clear(); openWelcome(); }; });
  });
}
function openCredits() {
  openModal(`${head('ℹ️', 'About Dublin Explorer')}<div class="body">
    <p>A learning game about the centre of Dublin, Ireland. The map is based on real coordinates, but distances are about 60% of the real ones so that you don't have to walk so long. The buildings are simplified.</p>
    <p><b>3D models (CC0, free to use):</b> characters and animations by Quaternius (quaternius.com) – Universal Base Characters and Universal Animation Library. Everything else, including the landmarks, textures and the music, was made in code for this game.</p>
    <p><b>Sounds:</b> rain, steps, bells, voices in the street and animals were made with ElevenLabs (elevenlabs.io), an AI tool.</p>
    <p><b>Voices:</b> the people you talk to, the people in the street and the narrator have AI voices from ElevenLabs; no real person recorded them for this game. Words in the trainer and your own sentences are read by the voice of your device.</p>
    <p><b>Music:</b> traditional tunes, arranged for this game: “Molly Malone”, the “Londonderry Air”, “Eileen Aroon”, “Fanny Power”, “The Parting Glass”, “The Mourne Shore”, “The Snowy-Breasted Pearl”, “Drowsy Maggie”, “Miss McLeod's Reel”, “Haste to the Wedding”, “Garryowen”, “The Boys of Bluehill”, “The Rakes of Mallow”, “St Patrick's Day” (from O'Neill's Music of Ireland, 1903, and Petrie, 1855) and the carol “Deck the Halls”. Instruments: FluidR3 GM by Frank Wen (MIT licence).</p>
    <p><b>Inside the houses:</b> the rooms are simplified and partly invented. Shops and pubs are shown because one finds them in Dublin; the game has nothing to do with these companies. The pictures, the coloured glass and the pages of the Book of Kells are free drawings, not copies.</p>
    <p>Facts were checked with Trinity College Dublin, Dublin Castle, the Irish government (gov.ie), Visit Dublin, Discover Ireland and Wikipedia (December 2026).</p>
    <div class="btnrow"><button class="btn" data-close>Close</button></div></div>`);
}

// ---------------------------------------------------------------- photos
/** From the front: everybody looks into the camera, and the Spire is behind them. */
function photo1() { cam.yaw = 0; cam.pitch = 0.14; }
/** The picture on the screen, small enough for the saved game; null if the browser does not allow it. */
function groupPhoto() { const f = $('flash'); f.style.transition = 'none'; f.style.opacity = 0.85; requestAnimationFrame(() => { f.style.transition = 'opacity .45s'; f.style.opacity = 0; }); try { const c = document.createElement('canvas'), w = cv.width, h = cv.height, b = Math.min(w, h * 1.5) * 0.82, a = b / 1.5; c.width = 420; c.height = 280; c.getContext('2d').drawImage(cv, (w - b) / 2, (h - a) * 0.45, b, a, 0, 0, 420, 280); return c.toDataURL('image/jpeg', 0.72); } catch { return null; } }
function takePhoto() { sound.play('shutter', 0.6); capture = true; }
function finishPhoto() {
  try { const solved = safari.look(), small = document.createElement('canvas'); small.width = 288; small.height = Math.round(288 * cv.height / cv.width); small.getContext('2d').drawImage(cv, 0, 0, small.width, small.height); safari.take(solved, small); if (inside.open) inside.trips.snap(inside.room, player.pos, (x, y, z) => { const q = project(x, y, z); return !!q && q[0] > innerWidth * 0.04 && q[0] < innerWidth * 0.96 && q[1] > 0 && q[1] < innerHeight; }, small);
    const src = cv.toDataURL('image/jpeg', 0.85); const img = new Image();
    img.onload = () => { const w = 900, h = Math.round(w * cv.height / cv.width); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
      photos.push(c.toDataURL('image/jpeg', 0.8)); if (photos.length > 8) photos.shift(); const at = W.stations.map(s => [Math.hypot(s.pos[0] - player.pos[0], s.pos[1] - player.pos[2]), s.id]).sort((a, b) => a[0] - b[0])[0]; if (!inside.room && at[0] < 45) pass.did('photo', at[1]); toast(`📷 Photo saved (${photos.length}). You can use it for your postcard!`); };
    img.src = src;
    const f = $('flash'); f.style.transition = 'none'; f.style.opacity = 0.85; requestAnimationFrame(() => { f.style.transition = 'opacity .45s'; f.style.opacity = 0; });
  } catch (e) { toast('Sorry, the photo did not work on this device.'); }
}

/** The barman's camera: the player beside Mr. G, both look into it. Everything is back in its place before the next picture. Returns a small JPEG. */
function portrait(room, man) {
  const q = room.snap, keep = { cam: { ...cam }, me: [...player.pos], yaw: player.yaw, tilt: player.tilt, pos: man.pos, myaw: man.yaw, bar: man.bar, far: man.far, gaze: man.gaze, people: room.people, held, sip: { ...man.sip } }; let out = null;
  try {
    const at = (x, z) => Math.atan2(q.cam[0] - x, q.cam[2] - z), y = at(...man.seat) + 0.12, d = Math.hypot(man.pos[0] - man.seat[0], man.pos[2] - man.seat[1]), c = Math.cos(y), s = Math.sin(y); man.yaw = y; man.pos = [man.seat[0] + s * d, man.pos[1], man.seat[1] + c * d]; man.bar = [man.pos[0] - 0.2 * c + 0.3 * s, 1.12, man.pos[2] + 0.2 * s + 0.3 * c]; man.far = 1; man.gaze = null; man.sip = { ...man.sip, t: 7.98, met: 1 }; man.update(0.001);
    player.pos = [q.me[0], 0, q.me[1]]; player.yaw = at(...q.me); player.tilt = null; put('cup'); player.play('idle', 0.01); player.update(0.02); for (let i = 0; i < 20; i++) player.update(0.03); player.tilt = [0, 0.09]; player.update(0.001); if (player.own) player.own.mood = [1.9, 0.7];
    room.people = room.people.filter(p => p === man || Math.hypot(p.pos[0] - q.cam[0], p.pos[2] - q.cam[2]) > 1.3 && Math.hypot(p.pos[0] - q.me[0], p.pos[2] - q.me[1]) > 0.55 && (p.pos[0] - q.cam[0]) * (q.tgt[0] - q.cam[0]) + (p.pos[2] - q.cam[2]) * (q.tgt[2] - q.cam[2]) > 0 && Math.hypot(p.pos[0] - q.cam[0], p.pos[2] - q.cam[2]) > 1.75 || room.staff.includes(p));
    const w = cv.width, h = cv.height, side = Math.min(w, h); cam.pos = q.cam; cam.tgt = q.tgt; cam.yaw = Math.atan2(q.cam[0] - q.tgt[0], q.cam[2] - q.tgt[2]); cam.fast = 0; cam.lens = 2 * Math.atan(Math.tan(0.36) * h / side); r.focus = [Math.hypot(q.cam[0] - q.me[0], q.cam[2] - q.me[1]), 0.012 * tune.lens_blur, 0.7]; render(); render(); r.focus = null;
    const c2 = document.createElement('canvas'); c2.width = 342; c2.height = 300; const g2 = c2.getContext('2d'); g2.filter = 'brightness(0.93) contrast(0.92)'; g2.drawImage(cv, (w - side) / 2, (h - side * 0.877) / 2, side, side * 0.877, 0, 0, 342, 300); out = c2.toDataURL('image/jpeg', 0.84); if (out.length < 3000) out = null;
    const f = $('flash'); f.style.transition = 'none'; f.style.opacity = 0.9; requestAnimationFrame(() => { f.style.transition = 'opacity .5s'; f.style.opacity = 0; });
  } catch (e) { console.warn('Photo:', e); } r.focus = null;
  Object.assign(cam, keep.cam); cam.lens = 0; player.pos = keep.me; player.yaw = keep.yaw; player.tilt = keep.tilt; player.play('idle', 0.01); put(keep.held); man.pos = keep.pos; man.yaw = keep.myaw; man.bar = keep.bar; man.far = keep.far; man.gaze = keep.gaze; man.sip = keep.sip; room.people = keep.people; return out;
}
// ---------------------------------------------------------------- final tasks
function openFinal() {
  const v = ORDER.filter(k => S.visited[k]).length, t = Object.keys(S.helped).length;
  openModal(`${head('⭐', 'Final tasks', 'Show what you know')}<div class="body">
    <div class="note"><h3>1 · Help the tourists (${t}/${TOURISTS.length})</h3><p class="small" style="margin:0">Find the tourists with a white ? in the city and answer their questions.</p></div>
    <div class="note"><h3>2 · Dublin quiz ${S.quiz ? `– ${S.quiz.score}/${quizOf()} ✓` : ''}</h3><p class="small" style="margin:0 0 8px">${quizList().length} questions about places where you have been.${v < ORDER.length ? ' When you find more sights, there are more questions and more points.' : ''}</p>${photo.fire && photo.has('rose') ? '<p class="small" style="margin:0 0 8px">🧣 Or sit down with Rose by the fire: she would love to hear about her city.</p>' : ''}<button class="btn" id="fQuiz">${S.quiz ? 'Do the quiz again' : 'Start the quiz'}</button></div>
    <div class="note ${S.quiz ? '' : 'lock'}"><h3>3 · Write a postcard ${S.finished ? '✓' : ''}</h3><p class="small" style="margin:0 0 8px">${S.quiz ? 'Write to a friend about your day in Dublin.' : 'Do the quiz first.'}</p>${S.quiz ? '<button class="btn" id="fPost">Write the postcard</button>' : ''}</div>
    ${S.finished ? '<button class="btn" id="fCert" style="margin-top:6px">🏅 Show my certificate</button>' : ''}
    <div class="btnrow"><button class="btn sec" data-close>Back to the city</button></div></div>`, c => {
    c.querySelector('#fQuiz').onclick = () => startQuiz();
    c.querySelector('#fPost')?.addEventListener('click', openPostcard);
    c.querySelector('#fCert')?.addEventListener('click', openCert);
  });
}
/** The questions for the big quiz: only about what one has seen. After a day trip there are more. */
const quizList = () => { const l = QUIZ.filter(q => S.visited[q.s]); return [...(l.length < 5 ? QUIZ : l), ...TRIPQUIZ.filter(q => inside.has(q.room, q.spot)), ...photo.more]; }, quizOf = () => S.quiz?.of || QUIZ.length;
/** With Rose somebody listens who wants to know it (js/photo.js). */
function startQuiz(rose = false) {
  const LIST = quizList(); let i = 0, score = 0; S.tries = (S.tries || 0) + 1; save();
  const show = () => {
    const q = LIST[i];
    openModal(`${head(rose ? '👵' : '❓', rose ? `Rose asks: ${i + 1} of ${LIST.length}` : `Question ${i + 1} of ${LIST.length}`, `Score: ${score}`)}<div class="body"><div class="prog"><i style="width:${i / LIST.length * 100}%"></i></div>
      <div class="q"><h3 style="font-size:21px">${esc(q.q)} ${hearIt(q.q)}</h3><div class="ans">${answers(q.a, q.q + S.tries, hidden(q, level()))}</div><div class="fb" aria-live="polite"></div></div>
      <div class="btnrow"><button class="btn hide" id="next">${i + 1 < LIST.length ? 'Next question ➜' : 'See my result'}</button></div></div>`, c => {
      let answered = false;
      c.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (answered) return; answered = true; const k = +b.dataset.i;
        if (k === q.c) { sound.play('right', 0.6); b.classList.add('ok'); score++; c.querySelector('.fb').textContent = '✓ Correct!'; } else { sound.play('wrong', 0.6); b.classList.add('no'); c.querySelector(`.ans button[data-i="${q.c}"]`).classList.add('ok'); c.querySelector('.fb').textContent = `✗ The right answer is: ${q.a[q.c]}`; }
        c.querySelector('#next').classList.remove('hide'); c.querySelector('#next').focus(); });
      c.querySelector('#next').onclick = () => { i++; if (i < LIST.length) show(); else done(); };
    });
  };
  const done = () => {
    const before = S.quiz?.score || 0; const gain = Math.max(0, score - before) * tune.points_quiz; if (gain) addPoints(gain);
    S.quiz = score >= before ? { score, of: LIST.length, part: Math.max(score / LIST.length, S.quiz?.part || 0) } : { ...S.quiz, part: Math.max(score / LIST.length, S.quiz.part ?? before / QUIZ.length) }; save(); updateStats();
    openModal(`${head('🏆', 'Quiz finished!')}<div class="body" style="text-align:center"><p style="font-size:22px;max-width:none">You got <b>${score} of ${LIST.length}</b> questions right.</p>
      ${rose ? `<div class="tour" style="text-align:left"><div class="av">👵</div><div class="bubble"><span>“${esc(photo.verdict(score / LIST.length))}”</span></div></div>` : `<p style="max-width:none">${score >= LIST.length * 0.8 ? 'Excellent – you really know Dublin! 🌟' : score >= LIST.length * 0.55 ? 'Well done! 👍' : 'Good try! Read your notebook and try again.'}</p>`}
      ${gain ? `<div class="stamp">+${gain} points</div>` : ''}<div class="btnrow" style="justify-content:center"><button class="btn" id="toPost">${S.finished ? 'Look at your postcard ✉️' : 'Now write your postcard ✉️'}</button><button class="btn sec" data-close>Back to the city</button></div></div>`, c => c.querySelector('#toPost').onclick = openPostcard);
  };
  show();
}
function openPostcard() {
  let sel = photos.length - 1; const least = level() === 'easy' ? tune.postcard_words_easy : tune.postcard_words;
  openModal(`${head('✉️', 'Your postcard from Dublin')}<div class="body"><p>${esc(POSTCARD.task)} Write at least ${least} words.</p>
    <div class="pc"><div><div class="pcFront" id="pcF"><span>Greetings from Dublin!</span></div>
      ${photos.length ? `<div class="thumbs">${photos.map((p, k) => `<button data-k="${k}" style="background-image:url(${p})" aria-label="Photo ${k + 1}" aria-pressed="${k === sel}"></button>`).join('')}</div>` : '<p class="small">📷 Take photos in the city with the camera button – they appear here.</p>'}
      <ul class="chk" id="chk"></ul></div>
      <div><textarea id="pcT" placeholder="Hi …! Greetings from Dublin! Today I visited …">${esc(S.postcard || '')}</textarea>
      <div class="small" id="wc"></div><b class="small">Useful phrases (tap to add):</b><div class="phr">${[...POSTCARD.phrases, ...(photo.has('end') ? ['I helped Rose to find Jack!'] : photo.has('rose') ? ['I met a woman called Rose, and …'] : [])].map(p => `<button>${esc(p)}</button>`).join('')}</div></div></div>
    <div class="btnrow"><button class="btn sec" id="cp">📋 Copy text</button><button class="btn" id="fin">I'm finished ✓</button><button class="btn sec" data-close>Close</button></div></div>`, c => {
    const ta = c.querySelector('#pcT'); const F = c.querySelector('#pcF');
    const setF = () => { F.style.backgroundImage = photos[sel] ? `url(${photos[sel]})` : 'linear-gradient(135deg,#0b5d3b,#169b62 50%,#e3b23c)'; }; setF();
    c.querySelectorAll('.thumbs button').forEach(b => b.onclick = () => { sel = +b.dataset.k; c.querySelectorAll('.thumbs button').forEach(x => x.setAttribute('aria-pressed', x === b)); setF(); });
    const check = () => { const t = ta.value; S.postcard = t; save();
      const words = (t.match(/[A-Za-zÀ-ÿ'’]+/g) || []).length; const low = t.toLowerCase();
      const places = ORDER.filter(id => { const ti = SIGHTS[id].title.toLowerCase().replace(/^the /, '').split(' (')[0]; return low.includes(ti) || (id === 'kells' && low.includes('kells')) || (id === 'gpo' && (low.includes('gpo') || low.includes('post office'))) || (id === 'hapenny' && /ha.?penny/.test(low)) || (id === 'patricks' && /patrick/.test(low)) || (id === 'castle' && low.includes('castle')) || (id === 'trinity' && low.includes('trinity')) || (id === 'spire' && low.includes('spire')) || (id === 'oconnell' && low.includes('connell')) || (id === 'templebar' && low.includes('temple bar')) || (id === 'guinness' && (low.includes('guinness') || low.includes('storehouse'))); }).length + ['howth', 'glendalough', 'moher'].filter(t => low.includes(t)).length;
      const past = POSTCARD.pastVerbs.filter(v => new RegExp('\\b' + v + '\\b', 'i').test(t)).length;
      const items = [[words >= least, `At least ${least} words (${words})`], [/^\s*(hi|hello|dear|hey)\b/i.test(t), 'Greeting (Hi … / Dear …)'], [places >= 3, `At least 3 places (${places})`], [past >= 3, `Past simple verbs (${past})`], [/because|favourite|favorite|amazing|interesting|liked|loved|best/i.test(t), 'Your opinion'], [/(see you|love|best wishes|bye|wish you were here|cheers)/i.test(t), 'Ending (See you soon, …)']];
      c.querySelector('#chk').innerHTML = items.map(([ok, l]) => `<li class="${ok ? 'y' : ''}">${ok ? '✓' : '○'} ${esc(l)}</li>`).join('');
      c.querySelector('#wc').textContent = `${words} words`; return items.every(x => x[0]); };
    ta.addEventListener('input', check); check();
    c.querySelectorAll('.phr button').forEach(b => b.onclick = () => { const p = b.textContent.replace(/…/g, ''); const s = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, s) + (s && !/\s$/.test(ta.value.slice(0, s)) ? ' ' : '') + p + ta.value.slice(ta.selectionEnd ?? s); ta.focus(); check(); });
    c.querySelector('#cp').onclick = async () => { try { await navigator.clipboard.writeText(ta.value); toast('Text copied!'); } catch (e) { ta.select(); toast('Select the text and copy it.'); } };
    c.querySelector('#fin').onclick = () => { const ok = check(); if (!ok && !c.querySelector('#fin')._warned) { c.querySelector('#fin')._warned = true; c.querySelector('#wc').textContent = 'Some points on the checklist are still missing. Tap “I\'m finished” again if you want to finish anyway.'; return; }
      if (!S.finished) addPoints(tune.points_postcard); S.finished = true; save(); openCert(sel); };
  });
}
function openCert(photoIdx) {
  const v = ORDER.filter(k => S.visited[k]).length, t = Object.keys(S.helped).length, q = S.quiz?.score ?? 0; const words = (S.postcard.match(/[A-Za-zÀ-ÿ'’]+/g) || []).length;
  const ph = photos[photoIdx ?? photos.length - 1];
  openModal(`${head('🏅', 'Certificate', 'Show this to your teacher')}<div class="body cert">
    <p class="small" style="max-width:none">This is to certify that</p><div class="big2">${esc(S.name || 'Explorer')}</div><h3>is a Dublin Explorer!</h3>
    <div class="grid3"><div><b>${v}/${ORDER.length}</b>sights</div><div><b>${t}/${TOURISTS.length}</b>tourists helped</div><div><b>${q}/${quizOf()}</b>quiz</div>${inside.trips.been() ? `<div><b>${inside.trips.been()}/3</b>day trips</div>` : ''}<div><b>${S.points}</b>points</div></div>${S.bye ? '<p>🦆 with the yellow duck of friendship</p>' : ''}
    ${ph ? `<div class="pcFront" style="background-image:url(${ph});max-width:420px;margin:0 auto 12px"><span>Greetings from Dublin!</span></div>` : ''}
    <div class="facts" style="text-align:left"><b>My postcard (${words} words)</b><p style="white-space:pre-wrap;margin:0">${esc(S.postcard || '–')}</p></div>
    <div class="btnrow" style="justify-content:center"><button class="btn" data-close>${thread.at < 5 ? 'Go on ➜' : 'Back to the city'}</button><button class="btn sec" id="ceN">🧳 What can I do next?</button></div></div>`, c => c.querySelector('#ceN').onclick = () => thread.open());
}

addEventListener('pagehide', () => { if (gone || mode === 'load' || late.on) return; if (player && mode === 'game' && !inside.room) { S.pos = [...player.pos]; S.yaw = player.yaw; } try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } });
const TRIPS = ['phoenix', 'howth', 'glendalough', 'moher', 'bus', 'coach', 'dart'];
const rescue = new Rescue({ S: () => S, save, tune, openModal, closeModal, head, esc, name: id => ROOMS[id] && (TRIPS.includes(id) || ROOMS[ROOMS[id].inside]?.trip) ? ROOMS[id].title : '', reload: () => location.reload(), toast: (m, t) => toast(m, t), load: o => { clearTimeout(saveT); try { localStorage.setItem(SAVE_KEY, JSON.stringify(o)); } catch (e) { return toast('This browser does not let the game save.'); } gone = true; location.reload(); },
  flush: () => { clearTimeout(saveT); if (!gone && !late.on) try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { } },
  where: () => mode === 'game' && !late.on && inside.room && (TRIPS.includes(inside.id) || inside.away) ? { id: inside.id, pos: inside.trips.comfort.seat ? [...inside.trips.comfort.seat.from] : [...player.pos], yaw: player.yaw, home: !!inside.trips.journey.home } : null,
  info: () => `${inside.id} ${player.pos.map(v => Math.round(v)).join('/')}, ${S.gfx || 'auto'}, ${cv.width} × ${cv.height}, ${Math.round(speed)} pictures per second, program ${Math.round(busy)} ms, ${Math.round(elapsed / 60)} min`,
  graphics: kind => { if (kind) { setGraphics(kind); resize(); setCrowdQuality(); save(); } return S.gfx || 'auto'; },
  back: at => dark(() => { inside.trips.journey.home = !!at.home; enter(at.id); if (grid.canStand(at.pos[0], at.pos[2])) place(at.pos[0], inside.open ? grid.ground(at.pos[0], at.pos[2]) : 0, at.pos[2], at.yaw); rescue.t = 0; }) });
bindFull($('bFull'), t => toast(t, 5000));
/** A game controller: pad.js. It is an extra way to play; without one nothing changes. */
const pad = new Pad({ tune, joy, cam, sound, toast, shell, mode: () => mode, late: () => late, inside: () => inside, shots: () => games.shots, map: () => cityMap?.cv.isConnected ? cityMap : null, jump: tryJump, close: closeModal, turn: a => { player.yaw += a; } });
window.__dbg = { pad, voice, sound, photo, CURIOUS, get r() { return r; }, get thread() { return thread; }, quizList, get rescue() { return rescue; },  get late() { return late; }, frameActs: () => { updateMarkers(); updateAction(); updateTarget(); }, get quay() { return quay; }, peopleBlock, get bikes() { return bikes; }, purse, eats, getOnBike, getOffBike, get pilgrim() { return pilgrim; }, get boat() { return boat; }, get truce() { return truce; }, get paper() { return paper; }, get pony() { return pony; }, get ducks() { return ducks; }, sail, mapItems, hunt, learn, weather, get festival() { return festival; }, friends, get animals() { return animals; }, caseFile, stage, letters, games, pass, shop, safari, HUNT, takePhoto, world: () => safari.ui.world(), grid: () => grid, get clovers() { return clovers; }, doEmote, get boogie() { return [boogie, emote]; }, inside, enter, leave, ROOMS, get mode() { return mode; }, get map() { return cityMap; }, lore, LORE, words, chats, CHATS, talkers, get LEARN() { return words.all; }, get level() { return level(); }, get player() { return player; }, get S() { return S; }, get W() { return W; }, openSight, openTourist, openMap, openNotebook, openFinal, startQuiz, openPostcard, tourists: () => tourists, quality, cam, get multi() { return multi; }, get crowd() { return crowd; }, get match() { return match; }, get swim() { return swim; }, get traffic() { return traffic; }, get life() { return life; }, get routes() { return routes; }, ride, takeDip, get dip() { return dip; }, sound, get ducks() { return ducks; }, get luas() { return luas; }, openLuas, voice, openTalk, cast, jump, tryJump, get mode() { return mode; } };
boot(hot => { // the city is built when somebody opens it; after an update of the page the game goes on where it was
  let begun = false; sound.rest(true);
  shell.link({
    start() { sound.rest(false); if (begun) { last = performance.now(); return; } begun = true; main(hot); },
    pause() { for (const k in keys) keys[k] = false; closeModal(); if (player && mode === 'game' && !inside.room) { S.pos = [...player.pos]; S.yaw = player.yaw; } if (begun) save(); sound.rest(true); },
    forget() { gone = true; clearTimeout(saveT); return begun; },
  });
  if (hot?.S && shell.open) shell.hide();
});
