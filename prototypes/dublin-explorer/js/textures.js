// Procedural texture array (512x512 layers). Non-cutout layers: alpha 1 = keep colour, alpha 0.5 = tinted by vertex colour.
import { paintBoards } from './cars.js';
import { paintChalk } from './chalk.js';
import { rng } from './math.js';
import { paintPubs } from './pubsigns.js';
import { paintRooms } from './roomart.js';
import { paintLayer } from './scrawl.js';
import { paintShops } from './shopart.js';
import { paintBar } from './mats.js';
import { paintRide } from './rideart.js';
import { paintGlen } from './glenart.js';
import { paintSites } from './sitesart.js';
import { paintPlaces } from './placesart.js';
import { paintLiberties } from './libertiesart.js';
import { paintGaol } from './gaolart.js';
import { paintRiverside } from './riversideart.js';
import { paintGreenside } from './greensideart.js';
import { paintEastside } from './eastsideart.js';
import { paintTrail } from './trailart.js';
import { paintLast } from './lastart.js';
import { paintPhoenix } from './phoenixart.js';
import { paintMoher, paintTuft, paintStrata } from './moherart.js';
import { paintTrips, paintTaverns } from './tripart.js';
import { relief, rough, glow, grey } from './relief.js';
export const S = 512;
export const L = {
  white: 0, spare: 1, brickBay: 2, brickBay2: 3, renderBay: 4, shop: 5, door: 6, pub: 7, granite: 8, portland: 9, classicBay: 10,
  slate: 11, cobble: 12, paving: 13, asphalt: 14, grass: 15, brick: 16, gothic: 17, signs: 18, rubble: 19, copper: 20, wood: 21, gravel: 22, info: 23,
  leaves: 24, railing: 25, flowers: 26, bunting: 27, signs2: 28, autumn: 29, fallen: 30, fans: 31, croke: 32, sea: 33, town: 34, pubs: 35, pubart: 36, books: 37, decor: 38, vellum: 39, plank: 40, names: 41, goods: 42, chalk: 43, photo: 44, trips: 45, tuft: 46, heath: 47, taverns: 48, ride: 49, glen: 50, moher: 51, strata: 52, sites: 53, places: 54, phoenix: 55, liberty: 56, gaol: 57, riverside: 58, greenside: 59, eastside: 60, trail: 61, last: 62,
};
const N = 63;

function cv() { const c = document.createElement('canvas'); c.width = c.height = S; return c; }
function finish(colorC, maskC) { // mask: white where tinted
  const g = colorC.getContext('2d'); const id = g.getImageData(0, 0, S, S); const d = id.data;
  const m = maskC ? maskC.getContext('2d').getImageData(0, 0, S, S).data : null;
  for (let i = 0; i < d.length; i += 4) d[i + 3] = m && m[i] > 127 ? 128 : 255;
  g.putImageData(id, 0, 0); return colorC;
}
function noise(g, r, amt, n = 9000, size = 2) {
  for (let i = 0; i < n; i++) { const v = (r() - 0.5) * amt; g.fillStyle = v > 0 ? `rgba(255,255,255,${v})` : `rgba(0,0,0,${-v})`; const x = r() * S, y = r() * S; g.fillRect(x, y, size, size); if (g.hm) { g.hm.fillStyle = g.fillStyle; g.hm.fillRect(x, y, size, size); g.rm.fillStyle = g.fillStyle; g.rm.fillRect(x, y, size, size); } }
}
function bricks(g, r, x0, y0, w, h, base, opts = {}) {
  const bw = opts.bw || 32, bh = opts.bh || 11, mortar = opts.mortar || '#b9ad9c';
  g.fillStyle = mortar; g.fillRect(x0, y0, w, h); if (g.hm) { g.hm.fillStyle = grey(110); g.hm.fillRect(x0, y0, w, h); rough(g, 250, x0, y0, w, h); }
  for (let y = y0, row = 0; y < y0 + h; y += bh, row++) {
    for (let x = x0 - (row % 2 ? bw / 2 : 0); x < x0 + w; x += bw) {
      const v = (r() - 0.5) * 0.22; const c = base.map(c0 => Math.max(0, Math.min(255, c0 * (1 + v))));
      g.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
      g.fillRect(Math.max(x + 1, x0), y + 1, Math.min(bw - 2, x0 + w - x - 1), bh - 2);
      rough(g, 205 + v * 160, Math.max(x + 1, x0), y + 1, Math.min(bw - 2, x0 + w - x - 1), bh - 2);
      if (g.hm) { g.hm.fillStyle = grey(200 + v * 200); g.hm.fillRect(Math.max(x + 1, x0), y + 1, Math.min(bw - 2, x0 + w - x - 1), bh - 2); }
    }
  }
}
function sash(g, x, y, w, h, panesX = 3, panesY = 4, frame = '#f4f1ea', glass = ['#3d4b57', '#5f7383']) {
  g.fillStyle = frame; g.fillRect(x - 6, y - 6, w + 12, h + 12); const hm = g.hm;
  const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, glass[1]); gr.addColorStop(0.55, glass[0]); gr.addColorStop(1, glass[1]);
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(x, y + h * 0.7); g.lineTo(x + w * 0.6, y); g.lineTo(x + w * 0.8, y); g.lineTo(x, y + h * 0.95); g.fill();
  g.fillStyle = frame; const bw = 3;
  for (let i = 1; i < panesX; i++) g.fillRect(x + (w * i) / panesX - bw / 2, y, bw, h);
  for (let j = 1; j < panesY; j++) g.fillRect(x, y + (h * j) / panesY - bw / 2, w, bw);
  g.fillRect(x, y + h / 2 - 4, w, 8); // meeting rail
  rough(g, 95, x - 6, y - 6, w + 12, h + 12); rough(g, 18, x, y, w, h); // painted wood, smooth glass
  for (let i = 1; i < panesX; i++) rough(g, 95, x + (w * i) / panesX - bw / 2, y, bw, h);
  for (let j = 1; j < panesY; j++) rough(g, 95, x, y + (h * j) / panesY - bw / 2, w, bw);
  rough(g, 95, x, y + h / 2 - 4, w, 8);
  glow(g, 255, x, y, w, h); for (let i = 1; i < panesX; i++) glow(g, 0, x + (w * i) / panesX - bw / 2, y, bw, h);
  for (let j = 1; j < panesY; j++) glow(g, 0, x, y + (h * j) / panesY - bw / 2, w, bw); glow(g, 0, x, y + h / 2 - 4, w, 8);
  if (hm) { // the glass lies behind the frame and the bars
    hm.fillStyle = grey(235); hm.fillRect(x - 6, y - 6, w + 12, h + 12); hm.fillStyle = grey(120); hm.fillRect(x, y, w, h); hm.fillStyle = grey(190);
    for (let i = 1; i < panesX; i++) hm.fillRect(x + (w * i) / panesX - bw / 2, y, bw, h);
    for (let j = 1; j < panesY; j++) hm.fillRect(x, y + (h * j) / panesY - bw / 2, w, bw);
    hm.fillRect(x, y + h / 2 - 4, w, 8);
  }
}
function ashlar(g, r, base, bw = 96, bh = 40, joint = 'rgba(0,0,0,0.18)', varAmt = 0.08) {
  for (let y = 0, row = 0; y < S; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < S; x += bw) {
    const v = (r() - 0.5) * varAmt * 2; g.fillStyle = `rgb(${base.map(c => Math.min(255, c * (1 + v)) | 0).join(',')})`; g.fillRect(x, y, bw, bh);
    g.fillStyle = joint; g.fillRect(x, y, bw, 2); g.fillRect(x, y, 2, bh);
    if (g.rm) { const k = g.stone || 200; rough(g, k + v * 200, x, y, bw, bh); rough(g, 245, x, y, bw, 3); rough(g, 245, x, y, 3, bh); }
    if (g.hm) { g.hm.fillStyle = grey(200 + v * 150); g.hm.fillRect(x, y, bw, bh); g.hm.fillStyle = grey(110); g.hm.fillRect(x, y, bw, 3); g.hm.fillRect(x, y, 3, bh); }
  }
}

export function buildTextures() {
  const r = rng(1916); const layers = [];
  // 0 white (fully tinted)
  { const c = cv(), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); const m = cv(); const mg = m.getContext('2d'); mg.fillStyle = '#fff'; mg.fillRect(0, 0, S, S); layers[L.white] = finish(c, m); }
  // 1: not in use any more (the colours of model houses that grammar.js has replaced)
  { const c = cv(), g = c.getContext('2d'); g.fillStyle = '#ccc'; g.fillRect(0, 0, S, S); layers[L.spare] = finish(c); }
  // brick bays: tile = one bay (2.7m wide) x one floor (3.4m high)
  const brickBay = (base, mortar, arch) => {
    const c = cv(), g = c.getContext('2d'), hm = relief(c, 1, 5);
    bricks(g, r, 0, 0, S, S, base, { bw: 40, bh: 13, mortar });
    const ww = 200, wh = 330, wx = (S - ww) / 2, wy = 92;
    g.fillStyle = '#cfc6b6'; g.fillRect(wx - 16, wy + wh + 6, ww + 32, 18); hm.fillStyle = grey(255); hm.fillRect(wx - 16, wy + wh + 6, ww + 32, 18); // sill
    if (arch) { g.fillStyle = 'rgb(' + base.map(v => v * 0.8 | 0).join(',') + ')'; g.fillRect(wx - 10, wy - 26, ww + 20, 20); hm.fillStyle = grey(225); hm.fillRect(wx - 10, wy - 26, ww + 20, 20); }
    sash(g, wx, wy, ww, wh, 3, 4);
    noise(g, r, 0.06);
    const m = cv(), mg = m.getContext('2d'); mg.fillStyle = '#fff'; mg.fillRect(wx - 6, wy - 6, ww + 12, 6); mg.fillRect(wx - 6, wy + wh, ww + 12, 6); mg.fillRect(wx - 6, wy - 6, 6, wh + 12); mg.fillRect(wx + ww, wy - 6, 6, wh + 12);
    return finish(c, m);
  };
  layers[L.brickBay] = brickBay([150, 64, 44], '#b8ab98', false);
  layers[L.brickBay2] = brickBay([112, 70, 52], '#a99c8a', true);
  // painted render bay (wall tinted)
  {
    const c = cv(), g = c.getContext('2d'), hm = relief(c, 1, 5); g.fillStyle = '#efefef'; g.fillRect(0, 0, S, S); noise(g, r, 0.05, 12000, 3);
    const ww = 190, wh = 300, wx = (S - ww) / 2, wy = 110;
    g.fillStyle = '#ffffff'; g.fillRect(wx - 22, wy - 22, ww + 44, wh + 50); hm.fillStyle = grey(245); hm.fillRect(wx - 22, wy - 22, ww + 44, wh + 50); rough(g, 170, wx - 22, wy - 22, ww + 44, wh + 50);
    sash(g, wx, wy, ww, wh, 2, 3, '#fbfbf8');
    const m = cv(), mg = m.getContext('2d'); mg.fillStyle = '#fff'; mg.fillRect(0, 0, S, S); mg.fillStyle = '#000'; mg.fillRect(wx - 22, wy - 22, ww + 44, wh + 50);
    layers[L.renderBay] = finish(c, m);
  }
  // shopfront (tile = 5m wide x 4m ground floor): fascia + pilasters tinted
  {
    const c = cv(), g = c.getContext('2d'), hm = relief(c, 1, 5, 200, 100); g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, S, S);
    hm.fillStyle = grey(240); hm.fillRect(0, 40, S, 86); hm.fillStyle = grey(110); // name board in front, the glass set back
    for (const [x, y, w, h] of [[40, 150, 300, 330], [372, 150, 100, 362]]) { hm.fillRect(x, y, w, h); rough(g, 14, x, y, w, h); glow(g, 255, x, y, w, h); }
    g.fillStyle = '#ffffff'; g.fillRect(0, 40, S, 86); // fascia
    g.fillStyle = 'rgba(255,255,255,0.9)'; for (let i = 0; i < 9; i++) g.fillRect(70 + i * 42, 70, 26, 26); // sign letters placeholder (tinted lighter)
    const gl = g.createLinearGradient(0, 140, 0, S); gl.addColorStop(0, '#5b6f7c'); gl.addColorStop(1, '#2b3640');
    g.fillStyle = gl; g.fillRect(40, 150, 300, 330); g.fillRect(372, 150, 100, 362);
    g.fillStyle = 'rgba(255,240,200,0.25)'; for (let i = 0; i < 5; i++) g.fillRect(60 + i * 55, 300 + (i % 2) * 40, 34, 60);
    g.fillStyle = '#d9d9d9'; g.fillRect(40, 480, 300, 32);
    g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.moveTo(40, 400); g.lineTo(220, 150); g.lineTo(280, 150); g.lineTo(40, 470); g.fill();
    const m = cv(), mg = m.getContext('2d'); mg.fillStyle = '#fff'; mg.fillRect(0, 0, S, 150); mg.fillRect(0, 0, 40, S); mg.fillRect(340, 0, 32, S); mg.fillRect(472, 0, 40, S);
    layers[L.shop] = finish(c, m);
  }
  // Georgian door bay (brick, tinted door)
  {
    const c = cv(), g = c.getContext('2d'), hm = relief(c, 1, 5); bricks(g, r, 0, 0, S, S, [150, 64, 44], { bw: 40, bh: 13, mortar: '#b8ab98' });
    g.fillStyle = '#e9e4da'; g.fillRect(126, 70, 260, 442); // stone surround
    g.fillStyle = '#efeee9'; g.beginPath(); g.arc(256, 196, 112, Math.PI, 0); g.fill();
    g.fillStyle = '#3a4650'; g.beginPath(); g.arc(256, 196, 96, Math.PI, 0); g.fill(); // fanlight
    g.strokeStyle = '#efeee9'; g.lineWidth = 4; for (let a = 1; a < 6; a++) { const t = Math.PI + a * Math.PI / 6; g.beginPath(); g.moveTo(256, 196); g.lineTo(256 + Math.cos(t) * 96, 196 + Math.sin(t) * 96); g.stroke(); }
    g.fillStyle = '#ffffff'; g.fillRect(170, 200, 172, 300); // door (tinted)
    g.fillStyle = 'rgba(0,0,0,0.22)'; [[186, 216], [262, 216], [186, 330], [262, 330]].forEach(([x, y]) => { g.fillRect(x, y, 64, 96); });
    g.fillStyle = '#c9a43a'; g.beginPath(); g.arc(256, 360, 8, 0, 7); g.fill(); g.fillRect(246, 270, 20, 8);
    g.fillStyle = '#cbc4b6'; g.fillRect(110, 492, 292, 20);
    const m = cv(), mg = m.getContext('2d'); mg.fillStyle = '#fff'; mg.fillRect(170, 200, 172, 300);
    rough(g, 185, 126, 70, 260, 442); rough(g, 18, 160, 100, 192, 96); g.em.fillStyle = '#fff'; g.em.beginPath(); g.em.arc(256, 196, 92, Math.PI, 0); g.em.fill(); rough(g, 55, 170, 200, 172, 300); rough(g, 160, 110, 492, 292, 20); // stone, fanlight, gloss paint, worn step
    // heights: surround and step in front, fanlight and door set back, four sunk panels
    const box = (v, x, y, w, h) => { hm.fillStyle = grey(v); hm.fillRect(x, y, w, h); }, bow = (v, rad) => { hm.fillStyle = grey(v); hm.beginPath(); hm.arc(256, 196, rad, Math.PI, 0); hm.fill(); };
    box(235, 126, 70, 260, 442); bow(250, 112); bow(140, 96); box(175, 170, 200, 172, 300);
    [[186, 216], [262, 216], [186, 330], [262, 330]].forEach(([x, y]) => box(130, x, y, 64, 96)); box(255, 110, 492, 292, 20);
    layers[L.door] = finish(c, m);
  }
  // pub front (tile = 5m x 4m): painted wood (tinted), small-pane windows, gold band
  {
    const c = cv(), g = c.getContext('2d'), hm = relief(c, 1, 5, 200, 80); g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S); // glossy painted wood
    hm.fillStyle = grey(245); hm.fillRect(0, 36, S, 80); // name board
    g.fillStyle = '#1b1b1b'; g.fillRect(0, 36, S, 80); g.fillStyle = '#d8b04a'; g.fillRect(0, 36, S, 6); g.fillRect(0, 110, S, 6);
    for (let i = 0; i < 2; i++) { const x = 40 + i * 260; sash(g, x, 160, 180, 250, 4, 5, '#ffffff', ['#2a2f2b', '#4b5a4f']); g.fillStyle = 'rgba(255,200,120,0.35)'; g.fillRect(x, 160, 180, 250); }
    g.fillStyle = '#ffffff'; g.fillRect(0, 440, S, 72);
    const m = cv(), mg = m.getContext('2d'); mg.fillStyle = '#fff'; mg.fillRect(0, 0, S, 36); mg.fillRect(0, 116, S, 38); mg.fillRect(0, 416, S, 96); mg.fillRect(0, 116, 34, S); mg.fillRect(226, 116, 68, S); mg.fillRect(486, 116, 26, S);
    layers[L.pub] = finish(c, m);
  }
  // granite & portland ashlar
  { const c = cv(), g = c.getContext('2d'); relief(c, 1, 4); g.stone = 135; ashlar(g, r, [150, 150, 146], 128, 48); noise(g, r, 0.18, 30000, 2); layers[L.granite] = finish(c); }
  { const c = cv(), g = c.getContext('2d'); relief(c, 1, 4); ashlar(g, r, [222, 214, 196], 128, 52, 'rgba(0,0,0,0.12)', 0.04); noise(g, r, 0.08, 15000, 2); layers[L.portland] = finish(c); }
  // classical bay: portland stone with tall window and architrave (tile = 3.2m x 4.2m floor)
  {
    const c = cv(), g = c.getContext('2d'), hm = relief(c, 1, 5); ashlar(g, r, [214, 206, 188], 128, 52, 'rgba(0,0,0,0.12)', 0.04); noise(g, r, 0.07);
    const ww = 170, wh = 330, wx = (S - ww) / 2, wy = 110;
    g.fillStyle = '#e6decb'; g.fillRect(wx - 30, wy - 30, ww + 60, wh + 52); g.fillStyle = '#d4cab3'; g.beginPath(); g.moveTo(wx - 40, wy - 30); g.lineTo(256, wy - 78); g.lineTo(wx + ww + 40, wy - 30); g.fill();
    hm.fillStyle = grey(235); hm.fillRect(wx - 30, wy - 30, ww + 60, wh + 52); hm.fillStyle = grey(255); hm.beginPath(); hm.moveTo(wx - 40, wy - 30); hm.lineTo(256, wy - 78); hm.lineTo(wx + ww + 40, wy - 30); hm.fill();
    sash(g, wx, wy, ww, wh, 3, 4, '#f4f1ea');
    const m = cv(); layers[L.classicBay] = finish(c, null);
  }
  // slate
  {
    const c = cv(), g = c.getContext('2d'), hm = relief(c, 1, 5, 80, 235); for (let y = 0, row = 0; y < S; y += 32, row++) for (let x = -(row % 2) * 32; x < S; x += 64) {
      const v = 60 + r() * 22; g.fillStyle = `rgb(${v | 0},${v + 6 | 0},${v + 12 | 0})`; g.fillRect(x, y, 62, 30);
      const lap = hm.createLinearGradient(0, y, 0, y + 30); lap.addColorStop(0, grey(120)); lap.addColorStop(1, grey(150 + v)); hm.fillStyle = lap; hm.fillRect(x, y, 62, 30); rough(g, 60 + v, x, y, 62, 30); } // each slate lies on the one below
    noise(g, r, 0.1); layers[L.slate] = finish(c);
  }
  // cobblestones (tile = 2m)
  {
    const c = cv(), g = c.getContext('2d'); g.fillStyle = '#4a4744'; g.fillRect(0, 0, S, S); const hm = relief(c, 3, 16, 40, 250);
    for (let y = 0, row = 0; y < S; y += 30, row++) for (let x = -(row % 2) * 22; x < S; x += 44) {
      const v = 95 + r() * 50; const w = 38 + r() * 4, h = 25 + r() * 3;
      const gr = g.createRadialGradient(x + w / 2 - 6, y + h / 2 - 6, 2, x + w / 2, y + h / 2, w * 0.7);
      gr.addColorStop(0, `rgb(${v + 30 | 0},${v + 26 | 0},${v + 20 | 0})`); gr.addColorStop(1, `rgb(${v - 30 | 0},${v - 32 | 0},${v - 34 | 0})`);
      g.fillStyle = gr; g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, h - 4, 9); g.fill();
      hm.fillStyle = grey(130 + v * 0.7); hm.beginPath(); hm.roundRect(x + 2, y + 2, w - 4, h - 4, 9); hm.fill();
      const worn = g.rm.createRadialGradient(x + w / 2, y + h / 2, 2, x + w / 2, y + h / 2, w * 0.55); worn.addColorStop(0, grey(v + 5)); worn.addColorStop(1, grey(220)); // feet polish the tops
      g.rm.fillStyle = worn; g.rm.beginPath(); g.rm.roundRect(x + 2, y + 2, w - 4, h - 4, 9); g.rm.fill();
    }
    c.relief.deep = true; layers[L.cobble] = finish(c);
  }
  // paving slabs (tile = 3m)
  {
    const c = cv(), g = c.getContext('2d'), hm = relief(c, 1, 4, 200, 180); for (let y = 0; y < S; y += 128) for (let x = 0; x < S; x += 128) {
      const v = 168 + r() * 18; g.fillStyle = `rgb(${v | 0},${v | 0},${v - 4 | 0})`; g.fillRect(x, y, 128, 128); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, y, 128, 3); g.fillRect(x, y, 3, 128);
      hm.fillStyle = grey(v + 20); hm.fillRect(x, y, 128, 128); hm.fillStyle = grey(110); hm.fillRect(x, y, 128, 4); hm.fillRect(x, y, 4, 128); }
    noise(g, r, 0.12, 20000, 2); for (let i = 0; i < 25; i++) { g.fillStyle = 'rgba(40,40,40,0.08)'; g.beginPath(); g.arc(r() * S, r() * S, 4 + r() * 10, 0, 7); g.fill(); }
    layers[L.paving] = finish(c);
  }
  // asphalt (tile = 4m)
  { const c = cv(), g = c.getContext('2d'); g.fillStyle = '#4b4c4e'; g.fillRect(0, 0, S, S); relief(c, 1, 5, 128, 215); noise(g, r, 0.25, 60000, 2); noise(g, r, 0.1, 3000, 6); layers[L.asphalt] = finish(c); }
  // grass (tile = 4m)
  {
    const c = cv(), g = c.getContext('2d'); g.fillStyle = '#4f7a35'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 26000; i++) { const v = r(); g.fillStyle = v > 0.5 ? `rgba(120,170,70,${0.25 * r()})` : `rgba(30,60,20,${0.3 * r()})`; g.fillRect(r() * S, r() * S, 2, 4 + r() * 5); }
    layers[L.grass] = finish(c);
  }
  // plain brick (tile = 3m)
  { const c = cv(), g = c.getContext('2d'); relief(c, 1, 5); bricks(g, r, 0, 0, S, S, [140, 66, 46], { bw: 44, bh: 14, mortar: '#ada08e' }); noise(g, r, 0.06); layers[L.brick] = finish(c); }
  // gothic wall bay with lancet window (tile = 4m x 8m)
  {
    const c = cv(), g = c.getContext('2d'); relief(c, 1, 5); ashlar(g, r, [138, 134, 122], 70, 30, 'rgba(0,0,0,0.25)', 0.12); noise(g, r, 0.15, 30000, 2);
    g.fillStyle = '#a49f90'; g.beginPath(); g.moveTo(186, 470); g.lineTo(186, 170); g.quadraticCurveTo(186, 70, 256, 40); g.quadraticCurveTo(326, 70, 326, 170); g.lineTo(326, 470); g.fill();
    const gr = g.createLinearGradient(0, 60, 0, 460); gr.addColorStop(0, '#3a3f5c'); gr.addColorStop(0.5, '#5b2f38'); gr.addColorStop(1, '#2d4a52');
    g.fillStyle = gr; g.beginPath(); g.moveTo(200, 460); g.lineTo(200, 172); g.quadraticCurveTo(200, 86, 256, 58); g.quadraticCurveTo(312, 86, 312, 172); g.lineTo(312, 460); g.fill();
    g.strokeStyle = '#6d6a62'; g.lineWidth = 5; g.beginPath(); g.moveTo(256, 70); g.lineTo(256, 460); g.stroke();
    for (let y = 120; y < 460; y += 48) { g.beginPath(); g.moveTo(200, y); g.lineTo(312, y); g.stroke(); }
    layers[L.gothic] = finish(c);
  }
  // signs (rows of 64px): 0 THE TEMPLE BAR, 1 street sign Temple Bar, 2 O'Connell St, 3 Ha'penny, 4 GPO "GENERAL POST OFFICE", 5 TRINITY, 6 DUBLIN CASTLE, 7 ST PATRICK'S
  {
    const c = cv(), g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S);
    const row = (i, bg, fg, txt, font, sub) => {
      const y = i * 64; g.fillStyle = bg; g.fillRect(0, y, S, 64); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (sub) { g.font = '600 17px Georgia, serif'; g.fillText(sub, S / 2, y + 18); g.font = font; g.fillText(txt, S / 2, y + 44); }
      else { g.font = font; g.fillText(txt, S / 2, y + 34); }
      g.strokeStyle = fg; g.lineWidth = 3; g.strokeRect(5, y + 5, S - 10, 54);
    };
    row(0, '#0f1b14', '#e3bf58', 'THE TEMPLE BAR', 'bold 40px Georgia, serif');
    row(1, '#f4f4f0', '#1d6b3a', 'Temple Bar', 'bold 30px Arial, sans-serif', 'Barra an Teampaill');
    row(2, '#f4f4f0', '#1d6b3a', "O'Connell Street", 'bold 30px Arial, sans-serif', 'Sráid Uí Chonaill');
    row(3, '#f4f4f0', '#1d6b3a', "Ha'penny Bridge", 'bold 30px Arial, sans-serif', 'Droichead na Life');
    row(4, '#e9e3d3', '#3b372f', 'GENERAL POST OFFICE', 'bold 34px Georgia, serif');
    row(5, '#173a2a', '#f0e6c8', 'TRINITY COLLEGE DUBLIN', 'bold 32px Georgia, serif');
    row(6, '#2a2a2a', '#f0e6c8', 'DUBLIN CASTLE', 'bold 36px Georgia, serif');
    row(7, '#2a2a2a', '#f0e6c8', "ST PATRICK'S CATHEDRAL", 'bold 30px Georgia, serif');
    layers[L.signs] = finish(c);
  }
  // rubble stone (medieval)
  {
    const c = cv(), g = c.getContext('2d'); g.fillStyle = '#5b5850'; g.fillRect(0, 0, S, S); const hm = relief(c, 2, 8, 50);
    for (let i = 0; i < 520; i++) { const v = 90 + r() * 60; g.fillStyle = `rgb(${v | 0},${v - 3 | 0},${v - 10 | 0})`; g.beginPath(); const e = [r() * S, r() * S, 12 + r() * 22, 8 + r() * 12, r() * 3, 0, 7]; g.ellipse(...e); g.fill();
      hm.fillStyle = grey(v * 1.5); hm.beginPath(); hm.ellipse(...e); hm.fill(); }
    noise(g, r, 0.15, 20000, 2); layers[L.rubble] = finish(c);
  }
  // copper (green patina)
  { const c = cv(), g = c.getContext('2d'); g.fillStyle = '#5e9c88'; g.fillRect(0, 0, S, S); noise(g, r, 0.25, 30000, 3); for (let x = 0; x < S; x += 32) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(x, 0, 3, S); } layers[L.copper] = finish(c); }
  // wood
  { const c = cv(), g = c.getContext('2d'); g.fillStyle = '#7a5532'; g.fillRect(0, 0, S, S); for (let y = 0; y < S; y += 4) { g.fillStyle = `rgba(0,0,0,${0.05 + r() * 0.1})`; g.fillRect(0, y, S, 2); } for (let y = 0; y < S; y += 64) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, y, S, 4); } layers[L.wood] = finish(c); }
  // gravel
  { const c = cv(), g = c.getContext('2d'); g.fillStyle = '#9b9283'; g.fillRect(0, 0, S, S); relief(c, 1, 6, 128, 240); noise(g, r, 0.35, 70000, 3); layers[L.gravel] = finish(c); }
  // info board face (dark green with gold "i")
  {
    const c = cv(), g = c.getContext('2d'); g.fillStyle = '#123d2b'; g.fillRect(0, 0, S, S); g.strokeStyle = '#d6b453'; g.lineWidth = 14; g.strokeRect(14, 14, S - 28, S - 28);
    g.fillStyle = '#d6b453'; g.beginPath(); g.arc(256, 200, 120, 0, 7); g.fill(); g.fillStyle = '#123d2b'; g.font = 'bold 190px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('i', 256, 212);
    g.fillStyle = '#f2ead2'; g.font = 'bold 54px Arial, sans-serif'; g.fillText('VISITOR', 256, 380); g.fillText('INFORMATION', 256, 440);
    layers[L.info] = finish(c);
  }
  // CUTOUT layers ------------------------------------------------
  // leaves: a cluster of leaves on transparent
  {
    const c = cv(), g = c.getContext('2d');
    for (let i = 0; i < 1800; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 235; const x = 256 + Math.cos(a) * d, y = 256 + Math.sin(a) * d * 0.95;
      const v = r(); g.fillStyle = `rgb(${40 + v * 50 | 0},${80 + v * 70 | 0},${30 + v * 25 | 0})`;
      g.beginPath(); g.ellipse(x, y, 7 + r() * 6, 4 + r() * 3, r() * 3, 0, 7); g.fill();
    }
    g.strokeStyle = '#4a3a28'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(256, 470); g.lineTo(256 + (r() - 0.5) * 300, 200 + r() * 150); g.stroke(); }
    layers[L.leaves] = c;
  }
  // railing (tile = 2.4m x 1.2m): vertical bars with spear tops, rails
  {
    const c = cv(), g = c.getContext('2d'); g.fillStyle = '#ffffff';
    g.fillRect(0, 70, S, 14); g.fillRect(0, 440, S, 16);
    for (let x = 8; x < S; x += 32) { g.fillRect(x, 40, 7, 472); g.beginPath(); g.moveTo(x - 6, 46); g.lineTo(x + 3.5, 14); g.lineTo(x + 13, 46); g.fill(); }
    layers[L.railing] = c;
  }
  // flowers (hanging basket)
  {
    const c = cv(), g = c.getContext('2d');
    g.fillStyle = '#3c2a1e'; g.beginPath(); g.arc(256, 210, 150, 0, Math.PI); g.fill();
    for (let i = 0; i < 1500; i++) {
      const a = Math.PI * (0.95 + r() * 1.1), d = 80 + r() * 150; const x = 256 + Math.cos(a) * d, y = 250 + Math.sin(a) * d * 0.7 + r() * 160;
      if (y > 470) continue; const k = r(); g.fillStyle = k < 0.45 ? `hsl(${330 + r() * 40},80%,${50 + r() * 15}%)` : k < 0.6 ? '#f5f0e8' : k < 0.75 ? '#e85d1c' : `rgb(${50 + r() * 40 | 0},${110 + r() * 50 | 0},40)`;
      g.beginPath(); g.arc(x, y, 6 + r() * 6, 0, 7); g.fill();
    }
    layers[L.flowers] = c;
  }
  // bunting: string of triangles (tile = 6m x 1m)
  {
    const c = cv(), g = c.getContext('2d'); const cols = ['#d32f2f', '#fbc02d', '#1976d2', '#388e3c', '#f57c00', '#7b1fa2', '#ffffff'];
    g.strokeStyle = '#333'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 40); g.lineTo(S, 40); g.stroke();
    for (let i = 0; i < 8; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.moveTo(i * 64 + 4, 40); g.lineTo(i * 64 + 60, 40); g.lineTo(i * 64 + 32, 300); g.fill(); }
    layers[L.bunting] = c;
  }
  // more signs (fully opaque, so the cutout rule of layers >= 24 never removes anything): 0 GENERATOR, 1 GUINNESS STOREHOUSE, 2 street sign Smithfield
  {
    const c = cv(), g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S);
    const row = (i, bg, fg, txt, font, sub) => {
      const y = i * 64; g.fillStyle = bg; g.fillRect(0, y, S, 64); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (sub) { g.font = '600 17px Georgia, serif'; g.fillText(sub, S / 2, y + 18); g.font = font; g.fillText(txt, S / 2, y + 44); }
      else { g.font = font; g.fillText(txt, S / 2, y + 34); }
      g.strokeStyle = fg; g.lineWidth = 3; g.strokeRect(5, y + 5, S - 10, 54);
    };
    row(0, '#1b1b1b', '#ffffff', 'GENERATOR', '900 44px Arial, sans-serif');
    row(1, '#111111', '#e8d9a8', 'GUINNESS STOREHOUSE', 'bold 34px Georgia, serif');
    row(2, '#f4f4f0', '#1d6b3a', 'Smithfield', 'bold 30px Arial, sans-serif', 'Margadh na Feirme');
    paintBoards(g, S); paintBar(g); layers[L.signs2] = c; // canvas alpha is 1 everywhere
  }
  // autumn leaves: a cluster on a tree and single ones on the ground; own numbers, so that the layers above stay as they were
  const q = rng(1010), tone = () => { const v = q(); return v < 0.4 ? `rgb(${170 + q() * 50 | 0},${75 + q() * 35 | 0},25)` : v < 0.75 ? `rgb(${190 + q() * 40 | 0},${120 + q() * 40 | 0},35)` : `rgb(${120 + q() * 40 | 0},${45 + q() * 25 | 0},25)`; };
  { const c = cv(), g = c.getContext('2d'); for (let i = 0; i < 1500; i++) { const a = q() * 6.283, d = Math.sqrt(q()) * 235; g.fillStyle = tone(); g.beginPath(); g.ellipse(256 + Math.cos(a) * d, 256 + Math.sin(a) * d * 0.95, 7 + q() * 6, 4 + q() * 3, q() * 3, 0, 7); g.fill(); } layers[L.autumn] = c; }
  { const c = cv(), g = c.getContext('2d'); for (let i = 0; i < 34; i++) { const x = 40 + q() * 432, y = 40 + q() * 432, s = 13 + q() * 11, a = q() * 6.283; g.fillStyle = tone(); g.beginPath(); for (let k = 0; k < 10; k++) { const t = a + k * 0.6283, e = k % 2 ? s * 0.42 : s; g.lineTo(x + Math.cos(t) * e, y + Math.sin(t) * e); } g.fill(); } layers[L.fallen] = c; }
  // Croke Park: four rows of supporters (tile = 5 m x 1.25 m each), and signs: name, Hill 16, scoreboard, boards around the pitch
  { const c = cv(), g = c.getContext('2d'), q = rng(82300), of = a => a[Math.floor(q() * a.length)];
    for (let row = 0; row < 4; row++) for (let i = 0; i < 9; i++) { if (q() < 0.06) continue; const x = 28 + i * 57 + (q() - 0.5) * 16, y = row * 128 + 30 + q() * 14, k = q(), blue = k < 0.5, red = !blue && k < 0.8, shirt = blue ? of(['#6fb7e6', '#7fc3ee', '#1f3a6b']) : red ? of(['#7a1f35', '#8d2a42', '#efece4']) : of(['#2b2f38', '#4a3628', '#50555e', '#30483a']), skin = of(['#f0cbb0', '#e0b090', '#c98f68', '#8a5a3c']);
      g.fillStyle = shirt; g.beginPath(); g.moveTo(x - 10, y + 16); g.lineTo(x - 22, y + 24); g.lineTo(x - 23, row * 128 + 126); g.lineTo(x + 23, row * 128 + 126); g.lineTo(x + 22, y + 24); g.lineTo(x + 10, y + 16); g.fill();
      if (q() < 0.3) { g.strokeStyle = shirt; g.lineWidth = 9; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 18, y + 28); g.lineTo(x + s * 25, Math.max(row * 128 + 14, y - 6)); g.stroke(); g.fillStyle = skin; g.fillRect(x + s * 25 - 5, Math.max(row * 128 + 4, y - 18), 10, 12); } }
      g.fillStyle = skin; g.fillRect(x - 5, y + 8, 10, 10); g.beginPath(); g.ellipse(x, y, 10, 13, 0, 0, 7); g.fill(); g.fillStyle = q() < 0.3 ? (blue ? '#1f3a6b' : '#7a1f35') : of(['#1d1410', '#4a2f1d', '#6e3420', '#8c8880']); g.beginPath(); g.ellipse(x, y - 5, 11, 10, 0, Math.PI, 0); g.fill(); g.fillRect(x - 11, y - 6, 22, 3);
      if (blue || red) { g.fillStyle = blue ? '#1b2a55' : '#f2efe8'; g.fillRect(x - 14, y + 17, 28, 6); } }
    layers[L.fans] = c; }
  { const c = cv(), g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; const say = (t, x, y, font, col) => { g.font = font; g.fillStyle = col; g.fillText(t, x, y); };
    g.fillStyle = '#1b2a55'; g.fillRect(0, 0, S, 256); say('CROKE PARK', 256, 52, '900 70px Arial, sans-serif', '#ffffff'); say('Páirc an Chrócaigh', 256, 103, '600 30px Georgia, serif', '#d6b453'); say('HILL 16', 256, 194, '900 84px Arial, sans-serif', '#ffffff');
    g.fillStyle = '#10141c'; g.fillRect(0, 256, S, 128); say('HURLING', 256, 280, '800 24px Arial, sans-serif', '#d6b453'); say('DUBLIN', 128, 332, '900 50px Arial, sans-serif', '#8fd0f7'); say('GALWAY', 384, 332, '900 50px Arial, sans-serif', '#f08aa0'); say('v', 256, 332, '700 36px Arial, sans-serif', '#ffffff');
    g.fillStyle = '#6fb7e6'; g.fillRect(0, 384, 256, 128); g.fillStyle = '#7a1f35'; g.fillRect(256, 384, 256, 128); say('UP THE', 128, 424, '900 48px Arial, sans-serif', '#1b2a55'); say('DUBS!', 128, 474, '900 54px Arial, sans-serif', '#1b2a55'); say('GALWAY', 384, 424, '900 48px Arial, sans-serif', '#ffffff'); say('ABÚ!', 384, 474, '900 54px Arial, sans-serif', '#ffffff');
    layers[L.croke] = c; }
  // Forty Foot: name on the wall, DART, tea stall, tower
  { const c = cv(), g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; const say = (t, y, font, col) => { g.font = font; g.fillStyle = col; g.fillText(t, 256, y); };
    g.fillStyle = '#e9e6dc'; g.fillRect(0, 0, S, 128); say('FORTY FOOT', 48, '900 72px Arial, sans-serif', '#1d2a44'); say('BATHING PLACE', 102, '700 32px Arial, sans-serif', '#1d2a44');
    g.fillStyle = '#1e7a3c'; g.fillRect(0, 128, S, 128); say('DART', 194, '900 100px Arial, sans-serif', '#ffffff');
    g.fillStyle = '#b3262e'; g.fillRect(0, 256, S, 128); say('HOT TEA', 300, '900 62px Georgia, serif', '#fff4dc'); say('Nollaig shona! Happy Christmas!', 354, '700 28px Georgia, serif', '#fff4dc');
    g.fillStyle = '#2c3640'; g.fillRect(0, 384, S, 128); say('JAMES JOYCE TOWER', 432, '700 44px Georgia, serif', '#e8d9a8'); say('& MUSEUM', 482, '700 30px Georgia, serif', '#e8d9a8');
    layers[L.sea] = c; }
  // signs in the streets: chip shop, stalls, taxi, bus, post (places: SIGN in festive.js)
  { const c = cv(), g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; const say = (t, x, y, font, col) => { g.font = font; g.fillStyle = col; g.fillText(t, x, y); }, row = (y, h, bg, x = 0, w = S) => { g.fillStyle = bg; g.fillRect(x, y, w, h); };
    row(0, 96, '#173f2a'); say('FISH & CHIPS', 256, 52, '900 72px Georgia, serif', '#ffe9b0'); row(96, 64, '#1f4a30'); say('FLOWERS', 256, 130, '900 48px Georgia, serif', '#fff4dc'); row(160, 64, '#8e1f26'); say('MINCE PIES · HOT CHOCOLATE', 256, 194, '800 31px Georgia, serif', '#fff4dc'); row(224, 64, '#1f4a30'); say('CHRISTMAS GIFTS', 256, 258, '800 44px Georgia, serif', '#ffe9b0');
    row(288, 64, '#ffcf3a', 0, 256); say('TAXI', 128, 323, '900 58px Arial, sans-serif', '#15161a'); row(288, 64, '#101114', 256, 256); say('16 City Centre', 384, 322, '700 34px Arial, sans-serif', '#ffb52e'); row(352, 64, '#1e7a3c', 0, 256); say('POST', 128, 387, '900 56px Arial, sans-serif', '#ffffff');
    row(352, 64, '#4b4031', 256, 256); say('MOLLY MALONE', 384, 386, '700 32px Georgia, serif', '#e8d9a8'); row(416, 64, '#c4bfb2'); say("FUSILIERS' ARCH · 1907", 256, 450, '700 40px Georgia, serif', '#4d483e');
    row(480, 32, '#5a2d82', 0, 256); say('LUAS', 128, 498, '900 31px Arial, sans-serif', '#ffffff');
    layers[L.town] = c; }
  [layers[L.pubs], layers[L.pubart]] = paintPubs(cv, S, rng(1833)); // names and tiles of the pubs
  [layers[L.books], layers[L.decor], layers[L.vellum], layers[L.plank]] = paintRooms(cv, S, rng(1732)); // for the rooms inside houses
  [layers[L.names], layers[L.goods]] = paintShops(cv, S, rng(1978)); // shops
  layers[L.photo] = paintLayer(cv); // what hands have written and one photo (morning.js)
  layers[L.chalk] = paintChalk(cv, S, rng(1916)); // the bakery on the quays
  { const c = cv(), g = c.getContext('2d'), q = rng(1235); g.fillStyle = '#c9c9c4'; g.fillRect(0, 0, S, S); for (let i = 0; i < 24000; i++) { const v = q(); g.fillStyle = v > 0.5 ? `rgba(255,255,250,${0.3 * q()})` : `rgba(60,55,45,${0.24 * q()})`; g.fillRect(q() * S, q() * S, 1.5 + q() * 2, 2 + q() * 5); } const m = cv(), h = m.getContext('2d'); h.fillStyle = '#fff'; h.fillRect(0, 0, S, S); layers[L.heath] = finish(c, m); } // short grass, sand, earth: the colour comes from the Builder
  layers[L.glen] = paintGlen(cv); layers[L.moher] = paintMoher(cv); layers[L.phoenix] = paintPhoenix(cv); layers[L.sites] = paintSites(cv); layers[L.places] = paintPlaces(cv); layers[L.liberty] = paintLiberties(cv); layers[L.gaol] = paintGaol(cv); layers[L.riverside] = paintRiverside(cv); layers[L.greenside] = paintGreenside(cv); layers[L.eastside] = paintEastside(cv); layers[L.trail] = paintTrail(cv); layers[L.last] = paintLast(cv); layers[L.tuft] = paintTuft(cv); layers[L.strata] = finish(...paintStrata(cv)); layers[L.ride] = paintRide(cv); layers[L.taverns] = paintTaverns(cv); layers[L.trips] = paintTrips(cv); // the day trips
  if (layers.length !== N) console.warn('layers', layers.length);
  return layers;
}
