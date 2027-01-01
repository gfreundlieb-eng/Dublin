// Living city: people walking on the pavements (with a connected path network), pairs,
// people chatting, buskers with an audience, tour groups and people on benches.
// Only people near the player are animated and drawn; far-away walkers are moved closer
// (out of sight) so the streets around the player always feel busy.
import { Character } from './character.js';
import { offset } from './world.js';
import { dress, GARDA, BUSKER } from './outfits.js';
import { rng } from './math.js';

const HELLO = ['Hi there!', 'Hello!', "How's it going?", 'Welcome to Dublin!', 'Enjoy your day!', "Lovely day, isn't it?", 'Hiya!', 'Have a nice day!', 'Howya!', "What's the craic?", "It's grand soft weather!", 'Mind yourself now!'];
const SORRY = ['Sorry!', 'Excuse me!', 'Oops, sorry!'];
const CLIP_SPEED = { walk: 1.75, walkFormal: 1.6, jog: 4.6 };
// walkers per 100 m of pavement
const DENSITY = { henry: 10, earl: 9, grafton: 10, templebar: 10, oconnell: 6, westmoreland: 6, college: 5, fleet: 6, merchants: 4, templeLane: 3,
  merrion: 6, green: 4, merrionRow: 8, greenRound: 3, greenArch: 7, greenBridge: 6, jones: 6, sandycove: 6, dame: 4, abbey: 3, liffeySt: 3, capel: 3, dolier: 3, parliament: 3, castleSt: 3, werburgh: 2, bride: 1, patrickSt: 2, quayN: 3, quayS: 3,
  b_hapenny: 12, b_oconnellBridge: 6, b_millennium: 6, b_grattan: 3,
  smithfieldSq: 4, smithLink: 5, churchSt: 2, queenSt: 2, bridgeSt: 2, bridgefoot: 2, highSt: 3, thomasSt: 5, jamesSt: 4, craneSt: 3, marketSt: 6, winetavern: 4, moore: 9, b_beckett: 5, b_fatherMathew: 4, b_mellows: 4 };
const NEAR = 70;       // people within this distance avoid each other and greet
const ANIM_FAR = 80;   // animate people within this distance
const KEEP = 118;      // walkers further away are moved closer to the player
const DRAW_FAR = 75;

class Path {
  constructor(pts, halfW, out, density, id) {
    this.pts = pts; this.halfW = Math.max(0.3, halfW); this.out = out; this.density = density; this.id = id;
    this.cum = [0]; for (let i = 1; i < pts.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    this.len = this.cum[this.cum.length - 1]; this.links = [[], []];
  }
  at(s, o) {
    const c = this.cum; let i = Math.min(Math.max(o.seg || 1, 1), c.length - 1);
    while (i > 1 && s < c[i - 1]) i--; while (i < c.length - 1 && s > c[i]) i++;
    o.seg = i; const a = this.pts[i - 1], b = this.pts[i]; const l = c[i] - c[i - 1] || 1; const t = Math.max(0, Math.min(1, (s - c[i - 1]) / l));
    o.x = a[0] + (b[0] - a[0]) * t; o.z = a[1] + (b[1] - a[1]) * t; o.dx = (b[0] - a[0]) / l; o.dz = (b[1] - a[1]) / l; return o;
  }
  // nearest point: arc length and signed lateral distance (positive = left of the path direction)
  project(x, z) {
    let best = { d: 1e9, s: 0, lat: 0 };
    for (let i = 1; i < this.pts.length; i++) {
      const a = this.pts[i - 1], b = this.pts[i]; const vx = b[0] - a[0], vz = b[1] - a[1]; const l2 = vx * vx + vz * vz || 1;
      const t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (z - a[1]) * vz) / l2)); const px = a[0] + vx * t, pz = a[1] + vz * t;
      const d = Math.hypot(x - px, z - pz);
      if (d < best.d) { const l = Math.sqrt(l2); best = { d, s: this.cum[i - 1] + t * l, lat: ((x - px) * vz / l) + ((z - pz) * -vx / l) }; }
    }
    return best;
  }
}

export class Crowd {
  constructor({ W, grid, models, randomLook, R }) {
    this.W = W; this.grid = grid; this.models = models; this.randomLook = randomLook; this.R = R; this.R2 = rng(1759); // its own numbers for clothes
    this.paths = []; this.movers = []; this.statics = []; this.groups = []; this.all = [];
    this.near = []; this.drawList = []; this.bubbles = []; this.greetCool = 3; this.maxDraw = 40; this.lodDist = 15; this.tiny = 34;
    this.tmp = {};
  }
  person(body, extra, style = 'walk') {
    const R = this.R; body = body || (R() < 0.5 ? 'm' : 'f');
    const ch = new Character(this.models[body], { ...this.randomLook(R, body), ...dress(this.R2, body, style), ...(extra || {}) });
    ch.uid = this.all.length + 1; ch.greetT = 0; ch.far = 1e9; ch.animAcc = 0; this.all.push(ch); return ch;
  }
  build() {
    this.makePaths(); this.linkPaths(); this.makeSlots(); this.spawnMovers(); this.spawnStatics();
    return this;
  }

  // ------------------------------------------------------------------ paths
  // follow the real pavement: resample every 2 m and shift each point sideways (max 2.5 m) onto free pavement
  fit(pts, pave, maxShift = 2.5) {
    const g = this.grid; const P = new Path(pts, 1, 0, 1, ''); const n = Math.max(2, Math.ceil(P.len / 2)); const o = {}; const base = [], offs = [];
    for (let k = 0; k <= n; k++) {
      P.at(P.len * k / n, o); const nx = o.dz, nz = -o.dx; let best = 0, bs = 1e9;
      for (let d = -maxShift; d <= maxShift + 1e-6; d += 0.25) {
        const x = o.x + nx * d, z = o.z + nz * d; const st = g.canStand(x, z, 0.35); const pv = !pave || g.ground(x, z) >= 0.08;
        const sc = Math.abs(d) + (st ? 0 : 20) + (pv ? 0 : 4); if (sc < bs) { bs = sc; best = d; }
      }
      base.push([o.x, o.z, nx, nz]); offs.push(best);
    }
    const sm = offs.map((_, i) => { let a = 0, c = 0; for (let j = i - 2; j <= i + 2; j++) if (j >= 0 && j < offs.length) { a += offs[j]; c++; } return a / c; });
    return base.map((q, i) => [q[0] + q[2] * sm[i], q[1] + q[3] * sm[i]]);
  }
  makePaths() {
    const { W } = this;
    for (const s of W.streets) {
      const dens = DENSITY[s.id] ?? 2;
      if (!s.pwL && !s.pwR) { this.paths.push(new Path(this.fit(s.pts, false, 1.5), s.cw / 2 - 1.0, 0, dens * 1.3, s.id)); continue; }
      for (const side of [1, -1]) {
        const pw = side > 0 ? s.pwL : s.pwR; if (!pw) continue; if (s.southNone && side < 0) continue;
        this.paths.push(new Path(this.fit(offset(s.pts, side * (s.cw / 2 + pw / 2)), true), pw / 2 - 0.3, side, dens, s.id));
      }
    }
    for (const br of W.bridges) {
      const dens = DENSITY['b_' + br.id] ?? 3; const a = [br.c[0] + br.n[0] * (br.len + 1), br.c[1] + br.n[1] * (br.len + 1)], b = [br.c[0] - br.n[0] * (br.len + 1), br.c[1] - br.n[1] * (br.len + 1)];
      if (br.w > 5) for (const side of [1, -1]) { const o = side * (br.w - 1.5); this.paths.push(new Path([[a[0] + br.t[0] * o, a[1] + br.t[1] * o], [b[0] + br.t[0] * o, b[1] + br.t[1] * o]], 1.0, side, dens, 'b_' + br.id)); }
      else this.paths.push(new Path([a, b], br.w - 0.65, 0, dens, 'b_' + br.id));
    }
  }
  // connect path ends to nearby paths so walkers can turn into other streets or cross bridges
  linkPaths() {
    for (const p of this.paths) for (const end of [0, 1]) {
      const e = end ? p.pts[p.pts.length - 1] : p.pts[0];
      for (const q of this.paths) { if (q === p) continue; const pr = q.project(e[0], e[1]); if (pr.d > 11) continue; const t = q.at(pr.s, {}); if (!this.clearLine(e[0], e[1], t.x, t.z)) continue; p.links[end].push({ q, s: pr.s }); }
    }
  }
  makeSlots() { // points every 8 m along all paths, for quick respawning
    this.slots = []; for (const p of this.paths) for (let s = 2; s < p.len - 2; s += 8) { const o = p.at(s, {}); if (!this.grid.canStand(o.x, o.z, 0.35)) continue; this.slots.push({ p, s, x: o.x, z: o.z, w: p.density }); }
  }
  pickSlot(px, pz, d0, d1) {
    const c = this.ring ||= [], a = this.ringAt ||= { d0: -1, tot: 0 }; // the places at this distance are looked up once for everybody who asks from about the same spot
    if (a.d0 !== d0 || a.d1 !== d1 || Math.abs(a.x - px) > 1 || Math.abs(a.z - pz) > 1) { Object.assign(a, { x: px, z: pz, d0, d1, tot: 0 }); c.length = 0; for (const q of this.slots) { const dx = q.x - px, dz = q.z - pz; if (Math.abs(dx) > d1 || Math.abs(dz) > d1) continue; const d = Math.hypot(dx, dz); if (d >= d0 && d <= d1) { c.push(q); a.tot += q.w; } } }
    let r = this.R() * a.tot; for (const q of c) { r -= q.w; if (r <= 0) return q; } return c[c.length - 1] || null;
  }
  clearLine(x0, z0, x1, z1) { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.5); for (let k = 0; k <= n; k++) { const t = k / Math.max(1, n); if (!this.grid.walkable(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t)) return false; } return true; }
  pickPath() { // weighted by length x density
    let tot = 0; for (const p of this.paths) tot += p.len * p.density; let r = this.R() * tot;
    for (const p of this.paths) { r -= p.len * p.density; if (r <= 0) return p; } return this.paths[0];
  }

  // ------------------------------------------------------------------ walkers
  spawnMovers() {
    const R = this.R; let total = 0; for (const p of this.paths) total += p.len * p.density / 100;
    const n = Math.min(125, Math.round(total * 0.7));
    for (let k = 0; k < n; k++) {
      const p = this.pickPath(); const kind = R();
      const style = p.id === 'quayN' && kind < 0.18 ? 'jog' : kind < 0.2 ? 'walkFormal' : 'walk';
      if (style === 'walkFormal') R(); // was the colour of the suit; keeps the order of the numbers
      const extra = style === 'jog' ? { top: 'tee', bottom: 'shorts', pattern: 0 } : null;
      const ch = this.person(null, extra, style);
      ch.kind = 'walker'; ch.style = style; ch.path = p; ch.s = R() * p.len; ch.dir = R() < 0.5 ? 1 : -1; ch.o = {};
      ch.base = style === 'jog' ? 2.9 + R() * 0.6 : style === 'walkFormal' ? 1.35 + R() * 0.2 : 1.05 + R() * 0.4; ch.speed = ch.base; ch.vNow = ch.base;
      ch.lane = this.laneFor(p); ch.lat = ch.dir * ch.lane; ch.dodge = 0; ch.dodgeT = 0; ch.stuck = 0;
      ch.pause = 0; ch.nextPause = 8 + R() * 40; ch.yawT = 0;
      this.placeWalker(ch, true); this.movers.push(ch);
      // some walk in pairs (friends, couples, parent with teen)
      if (style === 'walk' && p.halfW >= 0.9 && R() < 0.28) {
        const m = this.person(null, { prop: null }); if (this.R2() < 0.3) { m.scale = 0.7 + this.R2() * 0.12; m.look.hat = this.R2() < 0.4 ? 'beanie' : 'none'; m.look.beard = false; m.look.top = 'hoodie'; m.look.topCol = this.R2() < 0.5 ? '#5b3a8c' : '#28345c'; m.applyLook(); } m.kind = 'mate'; m.leader = ch; ch.mate = m; m.vNow = ch.vNow; this.placeMate(m, 1); this.movers.push(m);
      }
    }
  }
  // distance from the path centre: narrow pavements keep left/right by direction, wide pedestrian streets use their whole width
  laneFor(p) { const R = this.R; return p.halfW > 2.5 ? 0.3 + R() * (p.halfW * 0.9 - 0.3) : Math.min(p.halfW * 0.6, 0.3 + R() * 0.45); }
  placeWalker(ch, snap) {
    const o = ch.path.at(ch.s, ch.o); const nx = o.dz, nz = -o.dx; // left normal of path direction
    const x = o.x + nx * ch.lat, z = o.z + nz * ch.lat;
    const px = ch.pos[0], pz = ch.pos[2]; ch.pos[0] = x; ch.pos[2] = z;
    const gy = this.grid.smooth(x, z); ch.pos[1] = snap ? gy : ch.pos[1] + (gy - ch.pos[1]) * 0.25;
    if (snap) ch.yaw = Math.atan2(o.dx * ch.dir, o.dz * ch.dir);
    else { const mx = x - px, mz = z - pz; if (mx * mx + mz * mz > 1e-6) ch.yawT = Math.atan2(mx, mz); }
  }
  placeMate(m, dt) {
    const L = m.leader; const o = L.o; const fx = o.dx * L.dir, fz = o.dz * L.dir; const lx = fz, lz = -fx; // left of walking direction
    let side = (L.lat * L.dir > 0) ? -1 : 1; // walk on the street side of the leader
    let x = L.pos[0] + lx * 0.62 * side - fx * 0.12, z = L.pos[2] + lz * 0.62 * side - fz * 0.12;
    if (!this.grid.canStand(x, z, 0.22)) { side = -side; x = L.pos[0] + lx * 0.62 * side - fx * 0.12; z = L.pos[2] + lz * 0.62 * side - fz * 0.12; }
    if (!this.grid.canStand(x, z, 0.22)) { x = L.pos[0] - fx * 0.9; z = L.pos[2] - fz * 0.9; }
    const k = Math.min(1, dt * 6); m.pos[0] += (x - m.pos[0]) * k; m.pos[2] += (z - m.pos[2]) * k;
    const gy = this.grid.smooth(m.pos[0], m.pos[2]); m.pos[1] += (gy - m.pos[1]) * Math.min(1, dt * 10);
  }
  inWall([x, , z]) { const g = this.grid, k = g.idx(x, z); return !!g.occ[k] && g.tall[k] > 2; }
  // put a walker somewhere 78–125 m from the player (people are not drawn beyond 75 m, so nobody pops up in view)
  respawn(ch, px, pz, d0 = 78, d1 = 112) {
    let q = null;
    for (let k = 0; k < 6 && !q; k++) { const c = this.pickSlot(px, pz, d0, d1); if (!c) return false;
      if (!this.movers.some(m => m !== ch && m !== ch.mate && Math.abs(m.pos[0] - c.x) < 3.5 && Math.abs(m.pos[2] - c.z) < 3.5)) q = c; }
    if (!q) return false; const p = q.p; ch.task = null;
    ch.path = p; ch.s = q.s + (this.R() - 0.5) * 6; ch.s = Math.max(0.5, Math.min(p.len - 0.5, ch.s)); ch.o = {}; ch.dir = this.R() < 0.5 ? 1 : -1;
    ch.lane = this.laneFor(p); ch.lat = ch.dir * ch.lane; ch.dodge = 0; ch.pause = 0; ch.stuck = 0;
    this.placeWalker(ch, true); for (let k = 0; k < 24 && this.inWall(ch.pos); k++) { ch.s = Math.max(0.5, Math.min(p.len - 0.5, ch.s + (k % 2 ? 1 : -1) * (k + 1) * 1.5)); this.placeWalker(ch, true); } // some ways touch the corner of a house: begin beside it
    if (ch.mate) { ch.mate.pos = [...ch.pos]; this.placeMate(ch.mate, 1); }
    return true;
  }
  // at the end of a path: turn into a connected path (no sharp U-turns) or walk back
  pathEnd(ch, end) {
    const o = ch.o; const hx = o.dx * ch.dir, hz = o.dz * ch.dir; const opts = [];
    for (const lk of ch.path.links[end]) for (const d of [1, -1]) {
      if ((d > 0 && lk.s > lk.q.len - 3) || (d < 0 && lk.s < 3)) continue;
      const q = lk.q.at(lk.s, {}); const dot = q.dx * d * hx + q.dz * d * hz; if (dot > -0.35) opts.push({ q: lk.q, s: lk.s, d });
    }
    if (opts.length) {
      const c = opts[Math.floor(this.R() * opts.length)]; const pr = c.q.project(ch.pos[0], ch.pos[2]);
      ch.path = c.q; ch.s = pr.s; ch.dir = c.d; ch.o = {}; ch.lat = Math.max(-12, Math.min(12, pr.lat)); ch.dodge = 0; ch.lane = this.laneFor(c.q);
    } else { ch.dir = -ch.dir; ch.s = end ? ch.path.len : 0; }
  }
  updateWalker(ch, dt, player) {
    const p = ch.path, o = ch.o, g = this.grid;
    if (ch.pause > 0) {
      ch.pause -= dt; ch.vNow = 0;
      if (ch.pause <= 0) { ch.nextPause = 15 + this.R() * 45; }
      return;
    }
    ch.nextPause -= dt;
    if (ch.nextPause <= 0 && ch.far < NEAR && ch.style !== 'jog') { // stop: look into a shop window, at the river, or chat
      ch.pause = 3 + this.R() * 7; const out = p.out || (this.R() < 0.5 ? 1 : -1);
      const lx = o.dz * out, lz = -o.dx * out; ch.yawT = Math.atan2(lx, lz);
      if (ch.mate) ch.yawT = Math.atan2(ch.mate.pos[0] - ch.pos[0], ch.mate.pos[2] - ch.pos[2]);
      return;
    }
    let want = ch.base;
    const fx = o.dx * ch.dir, fz = o.dz * ch.dir; // walking direction
    if (ch.far < NEAR) {
      // nearest person ahead in my lane
      let block = null, bf = 1.8, bl = 0;
      const test = (q, rad) => {
        if (q === ch || q === ch.mate || q === ch.leader) return;
        const rx = q.pos[0] - ch.pos[0], rz = q.pos[2] - ch.pos[2]; const f = rx * fx + rz * fz; if (f <= 0.05 || f > bf) return;
        const l = rx * fz + rz * -fx; if (Math.abs(l) > rad) return; block = q; bf = f; bl = l;
      };
      for (const q of this.near) test(q, 0.62);
      test(player, 0.7);
      if (block) {
        const isPlayer = block === player; const sameWay = !isPlayer && block.kind === 'walker' && block.pause <= 0 && (block.o.dx * block.dir * fx + block.o.dz * block.dir * fz) > 0.6;
        if (sameWay && block.vNow < want && bf > 0.9) want = Math.min(want, block.vNow + 0.05);
        // step aside (to the side away from the other person)
        const side = bl > 0 ? -1 : 1; const step = 0.85 * side; // in walking-left units
        const nd = ch.dodge + step * ch.dir; const nl = ch.dir * ch.lane + nd;
        if (Math.abs(nl) <= p.halfW + 0.2 && this.free(ch, fx, fz, step)) { ch.dodge = nd; ch.dodgeT = 1.4; ch.wait = 0; }
        else if (bf < 1.0) { want = 0; if (bf < 0.8) ch.vNow = 0; ch.wait = (ch.wait || 0) + dt;
          if (ch.wait > (isPlayer ? 3.5 : 2)) { ch.dir = -ch.dir; ch.dodge = 0; ch.wait = 0; } } // give way: turn back
        if (isPlayer && bf < 1.4 && ch.greetT <= 0 && this.R() < 0.02) this.say(ch, SORRY);
      }
    }
    // obstacles (lamps, trees, benches): look 1 m ahead
    const tl = ch.dir * ch.lane + ch.dodge;
    const ax = ch.pos[0] + fx * 1.0 + o.dz * (tl - ch.lat) * 0.6, az = ch.pos[2] + fz * 1.0 - o.dx * (tl - ch.lat) * 0.6;
    if (!g.canStand(ax, az, 0.25)) {
      let ok = false;
      for (const c of [0.7, -0.7, 1.3, -1.3]) { const nd = ch.dodge + c; if (Math.abs(ch.dir * ch.lane + nd) > p.halfW + 0.6) continue;
        if (this.free(ch, fx, fz, c * ch.dir)) { ch.dodge = nd; ch.dodgeT = 1.6; ok = true; break; } }
      if (!ok) want = Math.min(want, 0.3);
    }
    if (this.solid && ch.far < NEAR && this.solid(ch.pos[0] + fx * 0.9, ch.pos[2] + fz * 0.9)) want = 0; // let a car or a bicycle pass
    if (ch.dodgeT > 0) ch.dodgeT -= dt; else ch.dodge *= Math.max(0, 1 - dt * 0.8);
    // speed and lateral motion
    ch.vNow += (want - ch.vNow) * Math.min(1, dt * 3);
    const tgt = Math.max(-p.halfW - 0.4, Math.min(p.halfW + 0.4, ch.dir * ch.lane + ch.dodge));
    const dl = tgt - ch.lat; ch.lat += Math.max(-dt * 1.1, Math.min(dt * 1.1, dl));
    const s0 = ch.s, lat0 = ch.lat; ch.s += ch.dir * ch.vNow * dt;
    const x0 = ch.pos[0], z0 = ch.pos[2];
    if (ch.s < 0 || ch.s > p.len) {
      const end = ch.s > p.len ? 1 : 0; ch.s = Math.max(0, Math.min(p.len, ch.s));
      if (ch.far > 55 && this.respawn(ch, player.pos[0], player.pos[2])) return;
      this.pathEnd(ch, end);
    }
    if (ch.far < NEAR) for (const q of this.near) { if (q === ch || q === ch.mate || q.leader === ch) continue; const rx = ch.pos[0] - q.pos[0], rz = ch.pos[2] - q.pos[2], d = Math.hypot(rx, rz); if (d < 0.55) ch.lat += Math.sign(rx * o.dz - rz * o.dx || 1) * (0.55 - d) * dt * 4; } // shoulders do not pass through each other
    this.placeWalker(ch, false);
    if (!g.canStand(ch.pos[0], ch.pos[2], 0.2) && g.canStand(x0, z0, 0.2)) { // blocked: stay, and turn back if stuck for long
      ch.pos[0] = x0; ch.pos[2] = z0; ch.s = s0; ch.lat = lat0; ch.vNow *= 0.5; ch.stuck += dt;
      if (ch.stuck > 2.5) { ch.dir = -ch.dir; ch.dodge = 0; ch.stuck = 0; }
    } else ch.stuck = Math.max(0, ch.stuck - dt);
    if (this.inWall(ch.pos)) { // the way touches the corner of a house: far away begin somewhere else, near by walk out of the wall
      if (ch.far > 30 && this.respawn(ch, player.pos[0], player.pos[2])) return; const w = g.nearestWalkable(ch.pos[0], ch.pos[2], 4); if (w) { const dx = w[0] - x0, dz = w[1] - z0, d = Math.hypot(dx, dz) || 1, q = ch.far > 30 ? d : Math.min(d, dt * 2.5); ch.pos[0] = x0 + dx / d * q; ch.pos[2] = z0 + dz / d * q; } }
  }
  /** Whoever comes close is looked at for a moment. */
  glance(c, dt, px, pz) {
    if (c.far > 6) { c.seenT = 0; c.gaze = null; return; }
    let a = Math.atan2(px - c.pos[0], pz - c.pos[2]) - c.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (c.far < 4 && Math.abs(a) < 1.6) c.seenT = (c.seenT || 0) + dt; c.gaze = c.far < 4.5 && Math.abs(a) < 1.6 && c.seenT < 2.6 ? a : null;
  }
  // is there room beside me (side = metres to my left, negative = right)?
  free(ch, fx, fz, side) {
    const lx = fz, lz = -fx; const x = ch.pos[0] + lx * side + fx * 0.6, z = ch.pos[2] + lz * side + fz * 0.6;
    if (!this.grid.canStand(x, z, 0.25)) return false;
    for (const q of this.near) { if (q === ch || q === ch.mate) continue; if (Math.abs(q.pos[0] - x) < 0.55 && Math.abs(q.pos[2] - z) < 0.55) return false; }
    const pl = this.player; if (pl && Math.abs(pl.pos[0] - x) < 0.6 && Math.abs(pl.pos[2] - z) < 0.6) return false;
    return true;
  }

  // ------------------------------------------------------------------ people who stay in one place
  spot(x, z, r = 6) { const [a, b] = this.grid.nearestWalkable(x, z, r); return [a, b]; }
  standing(x, z, yaw, clip, body, extra) {
    const ch = this.person(body, extra, 'stand'); const [a, b] = this.spot(x, z, 3);
    ch.pos = [a, this.grid.ground(a, b), b]; ch.yaw = yaw; ch.play(clip, 0.01); ch.kind = 'static';
    this.statics.push(ch); return ch;
  }
  chatGroup(x, z, n) {
    const [cx, cz] = this.spot(x, z); const members = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + this.R() * 0.4; const rr = n === 2 ? 0.55 : 0.8;
      const px = cx + Math.sin(a) * rr, pz = cz + Math.cos(a) * rr;
      members.push(this.standing(px, pz, Math.atan2(cx - px, cz - pz), 'idle'));
    }
    this.groups.push({ type: 'chat', members, speaker: 0, t: 2 + this.R() * 3 });
  }
  audience(c, dirYaw, n, dist, spread) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = dirYaw + (n === 1 ? 0 : (i / (n - 1) - 0.5) * spread) + (this.R() - 0.5) * 0.12; const d = dist + (this.R() - 0.5) * 0.8;
      const px = c[0] + Math.sin(a) * d, pz = c[1] + Math.cos(a) * d;
      if (!this.grid.canStand(px, pz, 0.3)) continue;
      out.push(this.standing(px, pz, Math.atan2(c[0] - px, c[1] - pz), 'idle'));
    }
    return out;
  }
  busker(x, z, yaw, n) {
    const [bx, bz] = this.spot(x, z); const b = this.standing(bx, bz, yaw, 'idle', 'm', BUSKER); b.say = ['Thanks for listening!', 'Have a great day in Dublin!', 'Cheers!'];
    const aud = this.audience([bx, bz], yaw, n, 3.4, 1.7);
    this.groups.push({ type: 'busker', lead: b, members: aud, t: 4 });
  }
  tour(x, z, groupYaw, n, lines) {
    const [gx, gz] = this.spot(x, z);
    const guide = this.standing(gx, gz, groupYaw, 'talk', null, { top: 'hoodie', topCol: '#f9a825', prop: 'umbrella', pattern: 0 });
    guide.say = lines; guide.lineI = 0;
    const members = this.audience([gx, gz], groupYaw, n, 2.6, 1.5);
    this.groups.push({ type: 'tour', lead: guide, members, t: 3 });
  }
  bench(x, z, yaw) {
    const R = this.R; const c = Math.cos(yaw), s = Math.sin(yaw); const two = R() < 0.55;
    const slots = two ? [-0.45, 0.45] : [(R() - 0.5) * 0.8];
    const people = slots.map(lx => {
      const ch = this.person(null, null, 'sit'); ch.pos = [x + lx * c + s * 0.28, 0.05, z - lx * s + c * 0.28]; ch.pos[1] = this.grid.ground(x, z) + 0.05;
      ch.yaw = yaw; ch.kind = 'sitter'; ch.play(two ? 'sitTalk' : 'sit', 0.01); this.statics.push(ch); return ch;
    });
    if (two) this.groups.push({ type: 'bench', members: people, speaker: 0, t: 3 });
  }
  spawnStatics() {
    const { W } = this;
    // buskers: Grafton Street is famous for them; Temple Bar Square
    this.busker(-25.5, 300, -Math.PI / 2, 5);
    this.busker(-150, 132, 0.3, 4);
    // tour groups with a guide (lines from the checked facts)
    this.tour(66, 190, -Math.PI / 2, 7, ['Welcome to Trinity College, everyone!', "Trinity College is Ireland's oldest university.", 'Queen Elizabeth I founded it in 1592.', 'The Book of Kells has been here since 1661.']);
    this.tour(-346, 290, Math.PI / 2, 6, ['This is Dublin Castle.', 'King John of England ordered the castle in 1204.', 'The name Dublin comes from “Dubh Linn” – black pool.', 'The castle was handed over to Michael Collins in 1922.']);
    this.tour(-770, -104, 0, 6, ['Welcome to Smithfield, everyone!', 'In Irish it is called Margadh na Feirme – the farm market.', 'It was a market place from the 17th century.', 'The twelve light masts are 26.5 metres tall.']);
    // a queue at the entrance of the Guinness Storehouse
    for (let k = 0; k < 6; k++) this.standing(-1104.5 + k * 0.85, 356.2, -Math.PI / 2, 'idle');
    // people chatting
    for (const [x, z, n] of [[-766, -20, 3], [-764, -150, 2], [-760, 292, 2], [-930, 292, 2], [-1062, 346, 3], [-664, 120, 2], [-45, 184, 3], [-118, -190, 2], [-150, 214, 2], [-55, 174, 2], [30, 178, 3], [-485, 480, 3], [-315, 300, 2], [-190, 136, 2], [-28, 250, 3], [-200, -192, 2], [90, -188, 2], [-120, 82, 2]]) this.chatGroup(x, z, n);
    // people looking at the river from the bridges and quays
    const hb = W.bridges.find(b => b.id === 'hapenny');
    if (hb) for (const k of [-1, 1]) { const x = hb.c[0] + hb.t[0] * 1.45 * k + hb.n[0] * 4 * k, z = hb.c[1] + hb.t[1] * 1.45 * k + hb.n[1] * 4 * k;
      if (this.grid.canStand(x, z, 0.25)) this.standing(x, z, Math.atan2(hb.t[0] * k, hb.t[1] * k), 'idle'); }
    // a Garda (police officer) at busy places, people with phones around the busker, and couples admiring the doors of Merrion Square
    for (const [x, z, yaw] of [[-772, -22, 2.4], [-172, 124, 0.4], [-26, -60, 1.2], [6, 172, -1.5]]) this.standing(x, z, yaw, 'idle', 'm', GARDA);
    this.standing(200, 300, Math.PI / 2, 'idle', 'f', { prop: 'umbrella', top: 'jacket', topCol: '#4d3275' }); this.standing(200.2, 301, Math.PI / 2, 'talk', 'm', { top: 'jacket', topCol: '#1f2b48', prop: null }); this.standing(190, 340, -Math.PI / 2, 'idle', 'm', { prop: 'phone' });
    for (const gr of this.groups) if (gr.type === 'busker') gr.members.slice(0, 2).forEach(m => { m.look.prop = 'phone'; m.applyLook(); });
    this.busker(-47, 206, 2.2, 5); // sings about Molly Malone next to her statue
    this.groups.filter(g => g.type === 'busker').forEach((g, i) => { g.tune = ['mcleod', 'garryowen', 'molly'][i]; });
    // benches
    for (const [x, z, yaw, empty] of W.benches) if (!empty) this.bench(x, z, yaw);
  }
  updateGroups(dt, player) {
    for (const gr of this.groups) {
      const lead = gr.lead; if ((lead || gr.members[0])?.far > ANIM_FAR) continue;
      gr.t -= dt;
      if (gr.type === 'chat' || gr.type === 'bench') {
        if (gr.t <= 0) { gr.speaker = (gr.speaker + 1 + Math.floor(this.R() * (gr.members.length - 1))) % gr.members.length; gr.t = 3 + this.R() * 4; }
        gr.members.forEach((m, i) => m.play(gr.type === 'bench' ? (i === gr.speaker ? 'sitTalk' : 'sit') : (i === gr.speaker ? 'talk' : 'idle'), 0.5));
      } else if (lead && lead.say && lead.far < 10 && gr.t <= 0) {
        gr.t = 4.5; if (gr.type === 'tour') { this.sayText(lead, lead.say[lead.lineI % lead.say.length], 4.2); lead.lineI++; }
        else if (lead.far < 6) { this.say(lead, lead.say); gr.t = 9; }
      }
    }
  }

  // ------------------------------------------------------------------ speech bubbles
  say(ch, list) { const r = this.R(), l = ch.far < 7 && this.voice?.fits(list, ch.m?.sex), of = l?.length ? l : list; this.sayText(ch, of[Math.floor(r * of.length)], 2.4); ch.greetT = 40; }
  sayText(ch, text, t) { this.voice?.street(text, { body: ch.m?.sex || 'm', at: [ch.pos[0], ch.pos[2]], far: ch.far }); const b = this.bubbles.find(q => q.ch === ch); if (b) { b.text = text; b.t = t; } else this.bubbles.push({ ch, text, t }); }

  // ------------------------------------------------------------------ per frame
  // move walkers that start far away close to the player (before the first frame)
  prime(px, pz) { for (const c of this.movers) if (c.kind === 'walker') this.respawn(c, px, pz, 4, KEEP - 8); for (const c of this.movers) c.far = Math.hypot(c.pos[0] - px, c.pos[2] - pz); this.life?.prime(); }
  // people near a point (for the player's collision)
  blocking(x, z, cx, cz, r = 0.5) {
    for (const q of this.near) { const d = Math.hypot(q.pos[0] - x, q.pos[2] - z); if (d < r && d < Math.hypot(q.pos[0] - cx, q.pos[2] - cz)) return true; }
    return false;
  }
  update(dt, player, extra, frustum) {
    this.player = player; const px = player.pos[0], pz = player.pos[2];
    for (const c of this.all) c.far = Math.hypot(c.pos[0] - px, c.pos[2] - pz);
    this.near.length = 0; for (const c of this.all) if (c.far < NEAR) this.near.push(c);
    for (const c of extra) if (c.far < NEAR) this.near.push(c);
    // walkers
    for (const c of this.movers) {
      if (c.kind === 'walker') { if (c.task) this.life.step(c, dt); else this.updateWalker(c, dt, player); }
    }
    for (const c of this.movers) {
      if (c.kind === 'mate') { const L = c.leader; this.placeMate(c, dt); c.vNow = L.vNow; c.pause = L.pause;
        if (L.pause > 0) c.yawT = Math.atan2(L.pos[0] - c.pos[0], L.pos[2] - c.pos[2]); else c.yawT = L.yawT; }
      // turn smoothly
      let d = c.yawT - c.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; const turn = d * Math.min(1, dt * 7); c.yaw += turn;
      if (c.far < 25) { const t = c.tilt ||= [0, 0], k = Math.min(1, dt * 5); t[1] += (Math.max(-0.07, Math.min(0.07, -turn / Math.max(dt, 0.008) * c.vNow * 0.02)) * this.lean - t[1]) * k; }
      // animation
      if (c.vNow < 0.15) {
        const talking = c.pause > 0 && (c.mate || c.leader);
        c.play(talking ? (c.kind === 'walker' ? 'talk' : 'idle') : 'idle', 0.35); c.speedMul = 1;
      } else { if (c.style === 'jog') c.run(c.vNow, 0.3); else { c.play(c.style || 'walk', 0.3); c.speedMul = c.vNow / CLIP_SPEED[c.style || 'walk']; } }
    }
    // keep the streets near the player busy
    for (let k = 0, M = this.movers; k < M.length; k++) { const c = M[this.next = ((this.next || 0) + 1) % M.length]; if (c.kind !== 'walker' || c.task || (c.far < KEEP && this.grid.walkable(c.pos[0], c.pos[2]))) continue; this.respawn(c, px, pz); break; } // also those who got inside a house; one in each picture, so that none takes long
    this.updateGroups(dt, player);
    // greetings when the player walks past
    this.greetCool -= dt;
    for (const c of this.near) {
      if (c.greetT > 0) c.greetT -= dt;
      if (this.greetCool > 0 || c.greetT > 0 || c.far > 2.3) continue;
      if (c.kind !== 'walker' && c.kind !== 'mate' && c.kind !== 'sitter') continue; // groups are busy, tourists have their own dialogue
      if (this.R() < 0.6) this.say(c, HELLO); else c.greetT = 30;
      this.greetCool = 7;
    }
    for (const b of this.bubbles) b.t -= dt; this.bubbles = this.bubbles.filter(b => b.t > 0 && b.ch.far < 30);
    // animate: every picture near, every second or so further away, half of them in this picture and half in the next. Whom nobody sees moves on, but takes up the pose only now and then
    const beat = this.beat = (this.beat || 0) + 1, every = Math.max(1, Math.ceil(0.05 / Math.max(dt, 0.004)));
    for (const c of this.all) {
      c.footing = c.far < 14 && c.kind !== 'sitter' ? this.grid : null; this.glance(c, dt, px, pz);
      if (c.far > (c.seen || ANIM_FAR)) continue;
      const was = c.sight; c.sight = !frustum || frustum(c); c.animAcc += dt;
      if (c.sight ? was && c.far > 30 && (beat + c.uid) % every : c.far > 6 && c.animAcc < 0.5 + c.uid % 8 * 0.05) continue;
      c.update(c.animAcc); c.animAcc = 0;
    }
    // what to draw: nearest people in view
    const list = this.drawList; list.length = 0;
    for (const c of this.all) { if (c.far > (c.seen || DRAW_FAR) || !c.sight) continue; list.push(c); }
    list.sort((a, b) => a.far - b.far); if (list.length > this.maxDraw) list.length = this.maxDraw;
    for (const c of list) c.lod = c.far > this.lodDist ? (c.far > this.tiny ? 3 : c.far > 19 ? 2 : 1) : false;
  }
}
