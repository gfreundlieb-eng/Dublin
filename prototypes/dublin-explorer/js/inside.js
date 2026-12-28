// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Going into houses: which door leads where, what the people in the rooms do, and the cards for everything one can
// read, say, order or join in there. While somebody is inside, the city outside waits (game.js). Rooms: rooms.js.
import { MrG } from './mrg.js';
import { buildRoom, isPub, PUBS, ROOM_IDS } from './rooms.js';
import { ROOMS, finds, mark, TUNE_NAMES } from './roomlore.js';
import { rng } from './math.js';
import { PubDog } from './pubdog.js';
import { Morning } from './morning.js';
import { Homely } from './homely.js';
import { Trips } from './trips.js';
import { Lounge } from './lounge.js';
import { Night } from './night.js';

const turn = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
export class Inside {
  /** ui: what the cards and the way in and out need from the game. */
  constructor(ui) { this.ui = ui; this.pup = new PubDog(); this.mrg = new MrG(ui, PUBS, this.pup); ui.inside = () => this; this.morning = this.mrg.morning = new Morning(ui, this.mrg); this.home = this.mrg.home = new Homely(ui, this.mrg); this.trips = new Trips(ui, this); this.lounge = this.home.lounge = new Lounge(ui, this); this.night = new Night(ui, this); this.room = null; this.kept = {}; this.doors = []; this.R = rng(1204); this.bubbles = []; this.party = 0; }
  /** Doors in the city: { id, pos: [x, z], yaw: the way one looks when coming out, own: has a sign of its own (not a pub) }. */
  setDoors(W, layout) {
    const g = W.grid, add = (id, x, z, yaw, own = true) => this.doors.push({ id, pos: [x, z], yaw, own });
    for (const q of W.pubs) add(q.id, q.pos[0], q.pos[2], q.yaw, false);
    for (const [id, room] of Object.entries(ROOMS)) { const st = W.stations.find(s => s.id === room.at); if (!st) continue; let dx = st.look[0] - st.pos[0], dz = st.look[1] - st.pos[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; // from the board towards the house, a little to the side, as far as one can walk
      let best = null; for (const side of [1.4, -1.4, 2.4, -2.4, 0]) { let p = null; for (let t = -1.5; t < Math.min(l, 16); t += 0.25) { const x = st.pos[0] + dx * t - dz * side, z = st.pos[1] + dz * t + dx * side; if (g.canStand(x, z, 0.4)) p = [x, z, t]; else if (p && t > 0) break; } if (p && (!best || p[2] > best[2] + 1)) best = p; } const [x, z] = best || g.nearestWalkable(...st.pos, 6); add(id, x, z, Math.atan2(-dx, -dz)); }
    add('hostel', ...g.nearestWalkable(...layout.HOSTEL.door, 8), Math.PI / 2); if (W.bewleys) add('bewleys', ...W.bewleys.pos, W.bewleys.yaw);
    for (const q of W.shopfronts) if (q.room) this.doors.push({ id: q.room, name: q.name, pos: q.pos, yaw: q.yaw, own: true });
  }
  /** Shops with several doors share a room; one comes out where one went in. */
  door(id) { while (ROOMS[id].inside) id = ROOMS[id].inside; return this.from?.id === id ? this.from : this.doors.find(d => d.id === id); }
  /** The nearest door within reach of a place in the city. */
  near(x, z, reach = 3) { let best = null, b = reach; for (const d of this.open ? this.room.doors : this.doors) { const q = Math.hypot(d.pos[0] - x, d.pos[1] - z); if (q < b) { b = q; best = d; } } return best; }
  get(id) { if (!this.kept[id]) { const keep = Object.keys(this.kept); if (keep.length > 2) { const old = this.kept[keep[0]]; this.ui.drop(old.spare?.() || old.meshes); delete this.kept[keep[0]]; } this.kept[id] = buildRoom(id, this.ui.ctx()); } return this.kept[id]; } // three rooms stay ready, older ones are given back
  enter(id, from = null) { if (from && !ROOMS[id].inside) this.from = from; const m = this.room = this.get(id); this.id = id; this.bubbles = []; this.t = 0; this.tune = m.music?.tune || null; this.party = 0; const S = this.ui.S(); (S.rooms = S.rooms || {})[id] = S.rooms[id] || {}; this.home.enter(m); this.trips.harbour.enter(m); this.trips.journey.enter(m); this.trips.comfort.enter(m); this.trips.side.enter(m); this.trips.west.enter(m); this.lounge.enter(m); this.night.enter(m); return m; }
  /** In a house on a day trip: outside is not Dublin. */
  get away() { return !!ROOMS[ROOMS[this.id]?.inside]?.trip; }
  /** Out in the open air, on a day trip? */
  get open() { return !!this.room?.open; }
  leave() { this.home.still(); this.room = null; this.id = null; this.bubbles = []; this.party = 0; }
  has(id, k) { return !!this.ui.S().rooms?.[id]?.[k]; }
  count(id) { return finds(id).filter(k => this.has(id, k)).length; }
  done(id) { return this.count(id) === finds(id).length; }
  pubName(d) { return d.name || ROOMS[d.id].title; }
  title(d = this.from) { const id = this.id; return d?.id === id && d.name || ROOMS[id].title; }
  label() { const all = finds(this.id).length; return `${ROOMS[this.id].icon} ${this.title()} · ${this.count(this.id)}/${all} found`; }
  blocked(x, z, ox, oz) { return this.room.people.some(p => { if (!this.room.open && p.pos[1] > 1.5) return false; const d = Math.hypot(p.pos[0] - x, p.pos[2] - z); return d < 0.42 && d < Math.hypot(p.pos[0] - ox, p.pos[2] - oz); }); }
  /** How far the camera may go from tgt along dir without leaving the room or standing in something tall. */
  sight(tgt, dir, want) {
    if (this.open) return this.room.sight(tgt, dir, want); const m = this.room, ex = m.w / 2 - 0.3, ez = m.d / 2 - 0.3; for (let s = 0.5; s < want; s += 0.15) { const x = tgt[0] + dir[0] * s, y = tgt[1] + dir[1] * s, z = tgt[2] + dir[2] * s, top = (m.top ? Math.min(m.top(x), m.h + 1) : m.h) - 0.3; if (m.round ? Math.hypot(x, z) > m.round - 0.3 : Math.abs(x) > ex || Math.abs(z) > ez) return Math.max(0.5, s - 0.15); if (y > top || m.grid.tallAt(x, z) > y - 0.1) return Math.max(0.5, s - 0.3); } return want;
  }
  update(dt, player) {
    const m = this.room, p = player.pos; this.t += dt; for (const f of m.fires) m.lights[f[0]][3] = f[1] * (0.85 + 0.12 * Math.sin(this.t * 9) + 0.1 * Math.sin(this.t * 23.7)); if (this.party > 0) this.party -= dt;
    if (m.open) m.update(dt, p, (...a) => this.ui.sound.play(...a)); else { this.pup.update(dt, m, p, (c, t) => this.tell(c, t)); this.morning.update(dt, m, p, (c, t) => this.tell(c, t)); this.home.update(dt, m, p, (c, t) => this.tell(c, t)); } this.trips.harbour.update(dt, m); this.trips.journey.update(dt, m); this.trips.comfort.update(dt, m); this.trips.side.update(dt, m); this.trips.west.update(dt, m); this.lounge.update(dt, m, p); this.night.update(dt, m, p);
    for (const c of m.people) {
      c.far = Math.hypot(c.pos[0] - p[0], c.pos[2] - p[2]) + Math.abs(c.pos[1] - p[1]) * 0.5; if (c.bronze) { c.speedMul = 0; if (!c.set) { c.set = true; c.update(0.01); } continue; }
      if (c.cheer > 0) { c.cheer -= dt; if (c.cheer <= 0) c.play(c.clip, 0.3); }
      const near = c.far < 2.6 && !m.dancers.includes(c) && !m.players?.includes(c); if (near || c.look2at) { const t = near ? player.pos : c.look2at.pos; c.gaze = turn(Math.atan2(t[0] - c.pos[0], t[2] - c.pos[2]), c.yaw); if (Math.abs(c.gaze) > 1.7) c.gaze = null; } else c.gaze = null;
      if (c.far > 24) { c.acc = (c.acc || 0) + dt; if (c.acc < 0.08) continue; c.update(c.acc); c.acc = 0; } else c.update(dt);
    }
    // dancers go round in a ring, first one way, then the other
    if (m.ring) { const s = Math.sin(this.t * 0.25) > 0 ? 1 : -1, slow = this.tune === 'molly' ? 0.45 : 0.8; m.spin = (m.spin || 0) + (s * slow - (m.spin || 0)) * Math.min(1, dt); for (const c of m.dancers) { c.turn += m.spin * dt; const x = m.ring.x + Math.sin(c.turn) * m.ring.r, z = m.ring.z + Math.cos(c.turn) * m.ring.r; if (Math.hypot(x - p[0], z - p[2]) > 0.8) { c.pos[0] = x; c.pos[2] = z; c.yaw = c.turn + Math.PI - m.spin * 0.6; } } }
    // table talk: one speaks, the others listen; sometimes somebody waves or cheers
    for (const g of m.groups) { g.t -= dt; if (g.t > 0) continue; g.t = 2.5 + this.R() * 4; const all = g.members, sp = all[g.who = Math.floor(this.R() * all.length)]; for (const c of all) { const sits = c.clip === 'sit', next = c === sp ? (sits ? 'sitTalk' : 'talk') : c.clip; if (!(c.cheer > 0) && !c.look.prop) c.play(next, 0.35); c.look2at = c === sp ? all[(all.indexOf(c) + 1) % all.length] : sp; } if (g.lines?.length && sp.far < 7 && this.R() < 0.55 && this.bubbles.length < 3) this.tell(sp, g.lines[Math.floor(this.R() * g.lines.length)]); }
    for (const c of m.people) if (c.lines && c.far < 4) { c.wait = (c.wait || 0) - dt; if (c.wait <= 0) { c.wait = 7 + this.R() * 4; this.tell(c, c.lines[c.line = ((c.line ?? -1) + 1) % c.lines.length]); } }
    for (const b of this.bubbles) b.t -= dt; this.bubbles = this.bubbles.filter(b => b.t > 0);
  }
  tell(ch, text) { this.bubbles = this.bubbles.filter(b => b.ch !== ch); this.bubbles.push({ ch, text, t: 3.4 }); }
  /** Everybody claps and shouts for a moment. */
  applause() { const m = this.room; this.ui.sound.play('cheer', 0.5, { rate: 1.05 }); let n = 0; for (const c of m.people) if (c.far < 9 && c.clip === 'idle' && !c.look.prop && !c.bronze && !m.choir?.includes(c) && n++ < 6) { c.play('wave', 0.2); c.cheer = 2.2 + this.R(); } const near = m.people.filter(c => c.far < 8 && c.clip === 'sit' && !c.bronze).slice(0, 2); near.forEach((c, i) => this.tell(c, ['Bravo!', 'Well done!', 'Yeah!', 'Fantastic!'][(i + Math.floor(this.t)) % 4])); }
  /** The thing one can do where the player stands. */
  spot(p) { if (this.open) { let best = null, b = 2.6; for (const s of this.room.spots) { const d = Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]) + (s.id === 'cat' ? 0.7 : 0); if (d < b) { b = d; best = s; } } return best; } const a = this.morning.spot(this.room, p, true); if (a) return a; if (this.mrg.near(this.room, p)) return { id: 'mrg' }; let best = null, b = 2.1; for (const s of this.room.spots) { const d = Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]); if (d < b) { b = d; best = s; } } return this.trips.spot(this.room, p, b) || this.lounge.spot(this.room, p, b) || this.night.spot(this.room, p, b) || this.home.spot(this.room, p, b) || best || this.morning.spot(this.room, p); }
  what(id) { const a = this.trips.what(id) || this.lounge.what(id) || this.night.what(id) || this.morning.what(id) || this.home.what(id); if (a) return a; if (id === 'mrg') return this.mrg.met.length ? '🍺 Talk to Mr. G' : '🍺 Talk to the man at the bar'; const s = ROOMS[this.id].spots[id]; return s.kind === 'say' ? `🗣️ Talk to ${s.who}` : s.kind === 'read' ? `📖 Look: ${s.title}` : `${s.icon} ${s.title}`; }
  marks(p) { if (this.trips.comfort.seat && !this.trips.comfort.seat.ride) return []; const S = ROOMS[this.id].spots; if (this.open) return this.room.spots.map(s => { const o = S[s.id], got = this.has(this.id, s.id), d = Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]); return { key: 'r' + s.id, x: s.at[0], y: s.at[1] + 0.25, z: s.at[2], cls: got ? 'mk done' : 'mk', icon: got ? '✓' : o.icon, label: d < 14 ? o.kind === 'say' ? o.who : o.title : '', d }; }).filter(q => q.d < 75); return [...this.trips.marks(this.room, p), ...this.morning.marks(this.room, p), ...this.home.marks(this.room, p), ...this.lounge.marks(this.room, p), ...this.night.marks(this.room, p), ...this.room.spots.map(s => { const o = S[s.id], got = this.has(this.id, s.id); return { key: 'r' + s.id, x: s.at[0], y: s.at[1] + 0.25, z: s.at[2], cls: got ? 'mk done' : 'mk', icon: got ? '✓' : o.icon, label: '', d: Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]) }; })]; }
  find(id, k) { const S = this.ui.S(), old = this.has(id, k); (S.rooms = S.rooms || {})[id] = S.rooms[id] || {}; if (old) return ''; S.rooms[id][k] = 1; const pts = this.ui.tune.points_find; this.ui.addPoints(pts); const n = this.count(id), all = finds(id).length; this.ui.save(); return ` +${pts} points. ${n === all ? `You have found everything ${this.open ? ROOMS[id].place || 'in ' + ROOMS[id].title : 'in this room'}! 🎉` : `${n} of ${all} found ${this.open ? ROOMS[id].place || 'in ' + ROOMS[id].title : 'in this room'}.`}`; }
  /** Open the card for a spot, or do what it is for. */
  act(k, plain = false) {
    const id = this.id, m = this.room; if (k === 'ranger' && !plain && this.trips.comfort.what(k, id)) return this.trips.comfort.book(); if (k === 'tSeat') return this.trips.side.act() || this.trips.comfort.sitDown(); if (k === 'tPoster') return this.trips.poster(); if (k === 'tCard') return this.trips.harbour.showCard(); if (k === 'tHank') return this.trips.west.kept.card(); if (this.lounge.what(k)) return this.lounge.act(k); if (this.night.what(k)) return this.night.act(k); if (k === 'mrg') return this.mrg.talk(id, m); if (this.morning.what(k)) return this.morning.act(k); if (this.home.what(k)) return this.home.act(k); const s = ROOMS[id].spots[k], { openModal, closeModal, head, esc, gloss, answers, sayRow, bindSay, sound, voice, canSpeak, go } = this.ui; if (s.kind === 'stone') return this.trips.stones(); if (['petCat', 'knot', 'card', 'sleep'].includes(s.kind)) return this.trips.harbour.act(s.kind); if (['cocoa', 'socks', 'knit'].includes(s.kind)) return this.trips.comfort[s.kind](); if (['hum', 'food', 'flock', 'still', 'skim'].includes(s.kind)) return this.trips.journey.act(s.kind); if (['scope', 'kite', 'sunset', 'whistle', 'hank', 'spy', 'break', 'best', 'cow', 'pebble', 'along'].includes(s.kind)) return this.trips.west.act(s.kind); if (s.kind === 'lift') return go(s.to); if (s.kind === 'dance') return this.ui.dance(m); if (s.kind === 'order' && isPub(id) && this.has(id, k) && this.home.usual(id, this.title())) return; if (s.kind === 'order' && this.has(id, k) && this.ui.menu(id, isPub(id), this.title())) return; if (s.kind === 'game') return this.ui.play(s.id); if (s.kind === 'buy') return this.ui.shop(id);
    if (s.kind === 'choir') { this.applause(); return this.ui.toast('🎄 The choir sings “Deck the Halls”.', 3500); }
    if (s.kind === 'band') return openModal(`${head(s.icon, s.title, ROOMS[id].title)}<div class="body"><p>“Hello! Which tune would you like to hear?”</p><div class="btnrow" style="flex-direction:column;align-items:stretch">${TUNE_NAMES.map(([t, n]) => `<button class="btn ${this.tune === t ? '' : 'sec'}" data-tune="${t}">🎵 ${esc(n)}</button>`).join('')}<button class="btn" id="bDrum" style="background:#8a5a1c">🥁 Play along on the bodhrán</button></div><p class="small">Tip: say “Could you play … for us, please?”</p></div>`, c => { c.querySelector('#bDrum').onclick = () => this.ui.play('drum'); c.querySelectorAll('[data-tune]').forEach(b => b.onclick = () => { this.tune = b.dataset.tune; closeModal(); this.applause(); m.players?.[0] && this.tell(m.players[0], 'This one is for you!'); }); });
    const got = this.has(id, k), line = s.kind === 'order' ? `“${esc(s.ask)}”` : null, face = s.body === 'f' ? '👩' : '👨';
    const top = s.kind === 'read' ? `${sayRow()}<div class="txt">${s.text.map(t => `<p>${gloss(mark(t))}</p>`).join('')}</div>` : s.kind === 'say' ? `<div class="tour"><div class="av">${face}</div><div class="bubble"><span>${esc(s.phrase)}</span></div></div>${sayRow(true)}<div class="txt"><p>${gloss(mark(s.text))}</p></div><p class="small">🔤 ${esc(s.sound)}</p>` : `<div class="tour"><div class="av">${face}</div><div class="bubble"><span>${line}</span></div></div>${sayRow(true)}`;
    openModal(`${head(s.icon, s.title, s.who || ROOMS[id].title)}<div class="body">${got ? '<div class="stamp">✓ Found</div>' : ''}${top}<div class="q"><h3>${esc(s.kind === 'order' ? 'What do you say?' : s.q)}</h3><div class="ans">${answers(s.a, id + k)}</div><div class="fb" aria-live="polite"></div></div>${s.kind === 'order' && isPub(id) ? '<p class="small">🧃 Young people are welcome in many pubs during the day, for food, tea or juice. After 9 in the evening (in summer after 10) under-18s have to go home.</p>' : ''}<div class="btnrow"><button class="btn" data-close>Go on</button>${s.kind === 'order' && this.ui.sells(id, isPub(id)) ? '<button class="btn sec" id="iMenu">💶 What does it cost?</button>' : ''}</div></div>`, c => {
      c.querySelector('#iMenu')?.addEventListener('click', () => this.ui.menu(id, isPub(id), this.title())); bindSay(c, s.kind === 'read' ? '.txt p' : s.kind === 'say' ? '.bubble span, .txt p' : '.bubble span', s.body || 'f', s.by ? { who: s.by, only: !!s.only } : {}); const fb = c.querySelector('.fb'); let over = false; if (s.kind !== 'read' && canSpeak()) voice.say(s.kind === 'say' ? s.phrase : s.ask, { body: s.body, who: s.by, only: !!s.only });
      c.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over) return; if (+b.dataset.i) { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ ' + s.no; return; } over = true; b.classList.add('ok'); if (s.kind === 'order') this.ui.did('order'); const more = this.find(id, k); if (more) this.trips.found(id, k); sound.play(this.done(id) && more ? 'found' : 'right', 0.6); fb.textContent = `✓ ${s.kind === 'order' ? `“${s.then}”` : 'Correct!'}${more}`; if (s.kind === 'order') { if (canSpeak()) voice.say(s.then, { body: s.body, who: s.by, only: !!s.only }); this.ui.hold(s.hand || 'cup'); } });
    });
  }
  note() { const { esc } = this.ui, S = this.ui.S(), seen = ROOM_IDS.filter(i => S.rooms?.[i]), all = ROOM_IDS.length, said = seen.flatMap(i => Object.entries(ROOMS[i].spots).filter(([k, s]) => s.kind === 'say' && this.has(i, k)).map(([, s]) => s));
    return `<div class="note"><h3>🚪 Inside (${seen.length}/${all})</h3><p class="small" style="margin:0 0 8px">Look for “Go inside” at the doors of pubs, shops and famous houses.</p>${seen.length ? `<ul>${seen.map(i => `<li>${this.done(i) ? '✓ ' : ''}<b style="display:inline">${esc(ROOMS[i].title)}</b> – ${this.count(i)} of ${finds(i).length} found</li>`).join('')}</ul>` : ''}${said.length ? `<p style="margin:8px 0 4px"><b style="display:inline">Dublin English</b></p><ul>${said.map(s => `<li>${esc(s.phrase)} = ${esc(s.means)}</li>`).join('')}</ul>` : ''}</div>${this.mrg.note()}${this.home.note()}${this.lounge.note()}${this.night.note()}${this.trips.note()}`; }
}
