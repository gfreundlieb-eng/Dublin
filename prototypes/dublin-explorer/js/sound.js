// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// What is heard where: rain, city, people, buskers, vehicles, stadium and sea around the player, louder when
// near and from the side they are on. It only watches the game (nothing in the game depends on it), uses its
// own seeded random numbers, and starts with the first tap, as browsers demand. The recorded sounds (assets/sounds.bin.json,
// made with ElevenLabs, see provenance.yaml) come after the start; until then, or without them, the calculated ones of synth.js play.
import { MAKE, LATE, RATE } from './synth.js';
import { rng } from './math.js';
import { fetchPacked } from './assets.js';
import { BAY, CROKE, GREEN, RIVER, P as PLACE } from './layout.js';
import { Score } from './music.js';

const KEY = 'dublinExplorer.sound', FIRST = ['tap', 'rain', 'hum', 'wet0', 'wet1', 'step0', 'step1', 'murmur', 'molly', 'land', 'found', 'right', 'wrong'];
const MUSIC = new Set(['hum_west', 'box', 'molly', 'garryowen', 'mcleod', 'deck', 'reel', 'jig']);
const isMusic = n => MUSIC.has(n) || /^(set|busk)_/.test(n);
/** Metres to the middle of the Liffey, and the nearest point there. */
const toRiver = (x, z) => { let best = [1e9, 0, 0]; const P = RIVER.pts; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], dx = P[i][0] - ax, dz = P[i][1] - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), d = Math.hypot(ax + dx * k - x, az + dz * k - z); if (d < best[0]) best = [d, ax + dx * k, az + dz * k]; } return best; };
const flat = (a, x, z) => Math.hypot(a[0] - x, a[2] - z), near = (d, ref, end) => d >= end ? 0 : (1 - d / end) / (1 + (d / ref) ** 2);

const CAFE = new Set(['bewleys', 'supermacs', 'chipper', 'hostel', 'trinity', 'gravity']); // houses with cups and plates
export class Sound {
  constructor(tune) {
    this.tune = tune; this.R = rng(1741); this.on = true; this.music = true; this.bufs = {}; this.jobs = []; this.loops = {}; this.ctx = null; this.walked = 0; this.foot = 0; this.gullT = 5; this.bellT = 12; this.ear = [0, 0, 0]; this.yaw = 0; this.engines = [null, null, null]; this.pack = null; this.real = {}; this.score = new Score(this);
    try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) { this.on = o.on !== false; this.music = o.music !== false; } } catch (e) { }
    const wake = () => this.wake(); for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, wake, true);
    addEventListener('click', e => { if (e.target.closest?.('button')) this.play('tap', 0.35); }, true);
    document.addEventListener('visibilitychange', () => { if (this.ctx) document.hidden ? this.ctx.suspend() : this.wake(); });
  }
  /** Start, or go on after a pause; browsers allow it only while somebody taps. */
  wake() {
    if (!this.on || document.hidden || this.resting) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    if (!this.ctx) { try { const c = this.ctx = new A(), lim = c.createDynamicsCompressor(); lim.threshold.value = -14; lim.ratio.value = 6; lim.attack.value = 0.004; lim.connect(c.destination); this.out = c.createGain(); this.out.gain.value = 0; this.out.connect(lim); this.limiter = lim; // everything; world = what is around the player, quieter while reading
      this.world = c.createGain(); this.world.connect(this.out); for (const n of [...FIRST, ...Object.keys(MAKE).filter(k => !FIRST.includes(k))]) this.jobs.push([n, MAKE[n]()]); this.load(); } catch (e) { this.ctx = null; return; } }
    if (this.ctx.state !== 'running') this.ctx.resume?.()?.catch?.(() => { });
  }
  /** The recorded sounds: fetched once, each one unpacked when it is heard for the first time. */
  async load() { const info = {}; try { const b = await fetchPacked('./assets/sounds.bin.json', null, info); this.pack = { b, list: info.list }; for (const n of ['rain', 'hum', 'murmur', 'step0', 'step1', 'step2', 'step3', 'wet0', 'wet1', 'wet2', 'wet3', 'door']) this.buf(n); } catch (e) { this.pack = null; } }
  /** What to play for a name: the recorded sound { b, from, len }, or the calculated one while there is no other. */
  buf(n) {
    if (this.score.has(n)) return this.score.loop(n);
    const r = this.real[n]; if (r?.b) return r; const l = this.pack?.list[n]; if (l && !r) { this.real[n] = {}; const done = b => { this.real[n] = { b, from: l[2] || 0, len: l[3] || 0 }; delete this.bufs[n]; this.jobs = this.jobs.filter(j => j[0] !== n); }; try { this.ctx.decodeAudioData(this.pack.b.slice(l[0], l[0] + l[1]), done, () => { })?.catch?.(() => { }); } catch (e) { } }
    return this.bufs[n] ? { b: this.bufs[n], from: 0, len: 0 } : null;
  }
  /** One of the four steps, never the same twice. */
  tread(kind, vol, rate) { const n = this.pack ? 4 : 2; this.foot = (this.foot + 1 + Math.floor(this.R() * (n - 1))) % n; if (!this.play(kind + this.foot, vol, { rate })) this.play(kind + this.foot % 2, vol, { rate }); }
  /** Quiet while the start page is open. */
  rest(on) { this.resting = on; if (on) this.ctx?.suspend(); else this.wake(); }
  /** The pocket alarm: two shrill notes in turn. */
  alarm(seconds = 2.4) { const c = this.ctx; if (!c || !this.on) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = 'square'; for (let i = 0; i < seconds / 0.12; i++) o.frequency.setValueAtTime(i % 2 ? 2350 : 2950, t + i * 0.12); g.gain.setValueAtTime(0.05, t); g.gain.setValueAtTime(0.05, t + seconds - 0.05); g.gain.linearRampToValueAtTime(0, t + seconds); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + seconds); }
  set(what, v) { this[what] = v; try { localStorage.setItem(KEY, JSON.stringify({ on: this.on, music: this.music })); } catch (e) { } if (this.on) this.wake(); }
  /** Calculate the sounds a little at a time. */
  work(ms) {
    const end = performance.now() + ms;
    while (this.jobs.length && performance.now() < end) { const [n, g] = this.jobs[0], s = g.next(); if (!s.done) continue; const b = this.ctx.createBuffer(1, s.value.length, RATE); b.getChannelData(0).set(s.value); this.bufs[n] = b; this.jobs.shift(); }
  }
  /** Tunes that take longer to calculate are only made when somebody is about to hear them. */
  need(n) { if (this.ctx && LATE[n] && !this.bufs[n] && !this.jobs.some(j => j[0] === n)) this.jobs.unshift([n, LATE[n]()]); }
  /** Left or right of the camera, -1 to 1. */
  side(x, z) { const dx = x - this.ear[0], dz = z - this.ear[2], d = Math.hypot(dx, dz); return d < 0.5 ? 0 : (dx * Math.cos(this.yaw) - dz * Math.sin(this.yaw)) / d * Math.min(0.85, d / 6); }
  pan(to) { const c = this.ctx; if (!c.createStereoPanner) return { node: to, set() { } }; const p = c.createStereoPanner(); p.connect(to); return { node: p, set: v => p.pan.setTargetAtTime(v, c.currentTime, 0.08) , p }; }
  /** A sound once; at = [x, z] places it in the city, end = metres to where it can no longer be heard. */
  play(name, vol = 1, { at = null, end = 60, rate = 1, ref = 7 } = {}) {
    const c = this.ctx; if (!this.on || !c || c.state !== 'running') return false; const b = this.buf(name)?.b; if (!b) return false; const k = at ? near(flat(this.ear, at[0], at[1]), ref, end) : 1; if (vol * k < 0.004) return false;
    const s = c.createBufferSource(), g = c.createGain(), p = this.pan(at ? this.world : this.out); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol * k; if (p.p && at) p.p.pan.value = this.side(at[0], at[1]); if (MUSIC.has(name)) (this.long = this.long || []).push({ name, s }); s.connect(g); g.connect(p.node); s.start(); s.onended = () => { g.disconnect(); p.p?.disconnect(); }; this.count = (this.count || 0) + 1; return true;
  }
  /** One stroke on the drum: low = in the middle of the skin. */
  beat(low) {
    const c = this.ctx; if (!this.on || !c || c.state !== 'running') return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(low ? 150 : 270, t); o.frequency.exponentialRampToValueAtTime(low ? 72 : 170, t + 0.07); g.gain.setValueAtTime(low ? 0.9 : 0.45, t); g.gain.exponentialRampToValueAtTime(0.001, t + (low ? 0.28 : 0.12)); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + 0.3); o.onended = () => g.disconnect();
  }
  /** One note of a tin whistle. */
  whistle(f, len = 0.42) {
    const c = this.ctx; if (!this.on || !c || c.state !== 'running') return; const t = c.currentTime + 0.01, g = c.createGain(), lfo = c.createOscillator(), deep = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2, t + 0.035); g.gain.setValueAtTime(0.17, t + len * 0.7); g.gain.exponentialRampToValueAtTime(0.0008, t + len); g.connect(this.world); lfo.frequency.value = 5.4; deep.gain.value = f * 0.006; lfo.connect(deep); lfo.start(t); lfo.stop(t + len);
    for (const [k, v] of [[1, 1], [2, 0.32], [3, 0.09]]) { const o = c.createOscillator(), a = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * k * 1.02, t); o.frequency.exponentialRampToValueAtTime(f * k, t + 0.04); deep.connect(o.frequency); a.gain.value = v; o.connect(a); a.connect(g); o.start(t); o.stop(t + len + 0.02); }
  }
  /** A cow: a long, deep note that rises a little and falls. */
  moo(len = 1.5) {
    const c = this.ctx; if (!this.on || !c || c.state !== 'running') return; const t = c.currentTime + 0.02, o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(96, t); o.frequency.linearRampToValueAtTime(148, t + len * 0.3); o.frequency.setValueAtTime(146, t + len * 0.6); o.frequency.linearRampToValueAtTime(104, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.5, t + 0.16); g.gain.setValueAtTime(0.46, t + len * 0.65); g.gain.exponentialRampToValueAtTime(0.001, t + len); g.connect(this.world); for (const [f, q, v] of [[260, 3, 1], [620, 5, 0.5], [2100, 4, 0.07]]) { const b = c.createBiquadFilter(), a = c.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f * 0.7, t); b.frequency.linearRampToValueAtTime(f * 1.15, t + len * 0.35); b.frequency.linearRampToValueAtTime(f * 0.85, t + len); a.gain.value = v; o.connect(b); b.connect(a); a.connect(g); } o.start(t); o.stop(t + len + 0.05); o.onended = () => g.disconnect();
  }
  /** A robin: n quick notes that slide up or down; at = [x, z]. */
  chirp(at, n = 3) {
    const c = this.ctx; if (!this.on || !c || c.state !== 'running') return; const k = near(flat(this.ear, at[0], at[1]), 7, 40); if (k < 0.02) return; let t = c.currentTime + 0.02;
    for (let i = 0; i < n; i++) { const o = c.createOscillator(), g = c.createGain(), f = 3100 + this.R() * 2400, d = 0.05 + this.R() * 0.11; o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * (0.72 + this.R() * 0.7), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07 * k, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(this.world); o.start(t); o.stop(t + d + 0.02); t += d + 0.02 + this.R() * 0.06; }
  }
  /** Stops a long sound that play() has started. */
  halt(name) { for (const s of this.long || []) if (s.name === name) { try { s.s.stop(); } catch (e) { } } this.long = []; }
  /** A sound that goes on while its loudness is above zero. */
  hold(id, name, vol, { x = null, z = 0, rate = 1, cut = 0 } = {}) {
    const c = this.ctx, was = this.loops[id]; if (vol < 0.003 && !was) return; const q = vol < 0.003 ? { b: was.s.buffer } : this.buf(name), b = q?.b; if (vol < 0.003) name = was.name; if (!b) return; if (isMusic(name)) vol *= this.music ? this.tune.music_volume * (this.score.has(name) ? this.tune.set_volume : 1) : 0; let l = this.loops[id];
    if (l && (l.name !== name || l.s.buffer !== b)) { this.end(l); delete this.loops[id]; l = null; }
    if (!l) { if (vol < 0.003) return; const s = c.createBufferSource(), g = c.createGain(), p = this.pan(this.world); s.buffer = b; s.loop = true; if (q.len) { s.loopStart = q.from; s.loopEnd = q.from + q.len; } g.gain.value = 0; if (cut) { const f = c.createBiquadFilter(); f.frequency.value = cut; s.connect(f); f.connect(g); } else s.connect(g); g.connect(p.node); s.start(0, isMusic(name) ? q.from : q.from + this.R() * (q.len || b.duration)); l = this.loops[id] = { name, s, g, p, off: 0 }; if (p.p) p.p.pan.value = x === null ? 0 : this.side(x, z); }
    l.vol = vol; l.g.gain.setTargetAtTime(vol, c.currentTime, 0.25); l.s.playbackRate.setTargetAtTime(rate, c.currentTime, 0.12); if (x !== null) l.p.set(this.side(x, z));
    l.off = vol < 0.003 ? l.off + this.dt : 0; if (l.off > 1.5) { this.end(l); delete this.loops[id]; }
  }
  end(l) { const t = this.ctx.currentTime; l.g.gain.setTargetAtTime(0, t, 0.08); l.s.stop(t + 0.5); l.s.onended = () => { l.g.disconnect(); l.p.p?.disconnect(); }; }

  /** Inside a house: guests, a fire, the band; the city is only a soft rain against the windows. */
  indoors(dt, w) {
    const m = w.room, p = w.player.pos, mine = ['band', 'guests', 'fire', 'rain', 'clock', ...(m.ride ? ['rail'] : [])]; if (m.ride?.road) { const v = m.ride.v, k = v / this.tune.bus_speed; this.hold('rail', 'engine', 0.1 + 0.1 * k, { rate: 0.5 + 0.35 * k, cut: 420 }); } else if (m.ride) { const v = m.ride.v, k = v / this.tune.ride_speed; this.hold('rail', 'tyres', 0.02 + 0.2 * k, { rate: 0.45 + 0.4 * k, cut: 620 }); this.joint = (this.joint || 0) + v * dt; if (this.joint > 17) { this.joint = 0; this.play('step0', 0.1, { rate: 0.6 }); setTimeout(() => this.play('step1', 0.08, { rate: 0.6 }), 130); } } for (const id of Object.keys(this.loops)) if (!mine.includes(id)) this.hold(id, this.loops[id].name, 0);
    const tune = w.tune === 'choir' ? 'deck' : this.score.nice(w.tune); if (tune) { this.need(tune); const b = m.music || { x: 0, z: 0 }, d = Math.hypot(p[0] - b.x, p[2] - b.z); this.hold('band', tune, (b.soft ? 0.28 : 0.75) / (1 + (d / 9) ** 2), { x: b.x, z: b.z }); if (!this.buf(tune) && this.loops.band) this.hold('band', this.loops.band.name, 0); } else if (this.loops.band) this.hold('band', this.loops.band.name, 0);
    const cafe = CAFE.has(m.id) && this.buf('cafe'); this.hold('guests', cafe ? 'cafe' : 'murmur', m.murmur * 0.75, { rate: m.quiet ? 0.9 : cafe ? 1 : 1.05, cut: m.quiet ? 500 : cafe ? 5000 : this.pack ? 2600 : 1700 }); this.hold('rain', 'rain', this.tune.evening > 0 ? Math.min(0.08, this.tune.rain * 0.03) : 0);
    this.hold('clock', 'a_room', m.id === 'hostel' ? this.tune.ambient * 0.3 : 0); // rain on the panes and the clock on the wall
    if (m.fires.length) { const l = m.lights[m.fires[0][0]], d = Math.hypot(p[0] - l[0], p[2] - l[2]); if (this.buf('fire')) this.hold('fire', 'fire', 1.1 / (1 + d * d * 0.05), { x: l[0], z: l[2] }); else { this.crack = (this.crack ?? 0.4) - dt; if (this.crack <= 0) { this.crack = 0.15 + this.R() * 0.9; this.play('clack', 0.09 / (1 + d * d * 0.12), { rate: 1.6 + this.R() * 1.4 }); } } }
    if (w.air && !this.air) this.play('step1', 0.35); if (!w.air && this.air) this.play('land', 0.45); this.air = w.air; const s = this.last ? Math.min(1, flat(this.last, p[0], p[2])) : 0; this.last = [p[0], 0, p[2]]; if (!w.air && s > 0) { this.walked += s; if (this.walked > (w.fast || 0.95)) { this.walked = 0; this.tread('step', 0.24, 0.86 + this.R() * 0.1); } }
  }
  /** A day by the sea: waves, gulls, voices at the harbour, steps on stone or gravel. */
  seaside(dt, w) {
    const m = w.room, p = w.player.pos, R = this.R, mine = ['sea', 'folk', 'tavern', 'fall', 'wind', 'birds', 'port'], A = this.tune.ambient, real = this.buf('a_wind') && this.buf('a_brook'), glen = m.lake; for (const id of Object.keys(this.loops)) if (!mine.includes(id)) this.hold(id, this.loops[id].name, 0);
    if (m.gust) { const g = m.gust(...p) * this.tune.wind; if (real) this.hold('wind', 'a_wind', A * (0.12 + g * 0.55), { rate: 0.94 + g * 0.1 }); else this.hold('wind', 'rain', 0.05 + g * 0.34, { rate: 0.34 + g * 0.16, cut: 420 + g * 620 }); }
    if (glen) { const F = m.fall, d = Math.hypot(F.x - p[0], F.z - p[2]); this.hold('fall', real ? 'a_brook' : 'rain', 0.75 / (1 + (d / 11) ** 2), { x: F.x, z: F.z, rate: real ? 1 : 0.62 }); this.hold('sea', 'rain', this.tune.sea_volume * 0.13, { rate: 0.4, cut: 700 }); } else this.hold('sea', 'sea', this.tune.sea_volume * (0.45 + 0.55 / (1 + Math.max(0, p[1]) * 0.05)) * (p[0] < 20 ? 0.6 : 1)); let folk = 0; for (const c of m.people) folk += 1 / (1 + (c.far / 5) ** 2); this.hold('folk', 'murmur', Math.min(0.16, folk * 0.03));
    this.hold('birds', 'a_birds', glen ? A * (m.id === 'phoenix' || !m.quiet ? 0.3 : 0.12) : 0); if (m.id === 'howth') this.hold('port', 'a_port', A * 0.5 / (1 + (Math.hypot(p[0] - m.start.pos[0], p[2] - m.start.pos[1]) / 40) ** 2)); // birds in the valley and the park, ropes and boats in the harbour
    { let v = 0, name = 'jig'; for (const d of m.doors) { const q = 1 / (1 + (Math.hypot(d.pos[0] - p[0], d.pos[1] - p[2]) / 6) ** 2); if (q > v) { v = q; name = this.score.nice(d.tune); } } if (v > 0.06) this.hold('tavern', name, v * 0.3); else if (this.loops.tavern) this.hold('tavern', this.loops.tavern.name, 0); } // music through the door of the pub
    this.gullT -= dt; if (this.gullT <= 0) { this.gullT = (glen ? 2 : 4) + R() * 9; const a = R() * 6.283, d = (glen ? 5 : 12) + R() * 24, at = [p[0] + Math.sin(a) * d, p[2] + Math.cos(a) * d]; if (glen) { !m.quiet && R() < 0.16 ? this.play('baa', 0.3, { at: [58, -10], end: 60, ref: 9, rate: 0.85 + R() * 0.3 }) : this.chirp(at, 2 + Math.floor(R() * 5)); } else this.play('gull', 0.42, { at: [p[0] + Math.sin(a) * d, p[2] + Math.cos(a) * d], end: 90, ref: 22, rate: 0.88 + R() * 0.26 }); }
    if (w.air && !this.air) this.play('step1', 0.4); if (!w.air && this.air) this.play('land', 0.55); this.air = w.air; const s = this.last ? Math.min(1, flat(this.last, p[0], p[2])) : 0; this.last = [p[0], 0, p[2]]; if (!w.air && s > 0) { this.walked += s; if (this.walked > (w.fast || 0.95)) { this.walked = 0; this.tread('step', w.fast ? 0.32 : 0.22, (p[0] > 24 ? 0.78 : 0.94) + R() * 0.12); } }
  }
  /** Once per picture. w: everything the game knows (see game.js). */
  update(dt, w) {
    const c = this.ctx; if (!c || c.state !== 'running') return; this.dt = dt; this.work(w.mode === 'game' && !w.reading ? 3 : 9);
    const T = this.tune, now = c.currentTime; this.out.gain.setTargetAtTime(this.on ? T.sound_volume : 0, now, 0.1); if (!this.on) { if (!this.offT) this.offT = now; if (now - this.offT > 0.6) c.suspend(); return; } this.offT = 0;
    const p = w.player.pos, x = p[0], z = p[2], bay = x > 330, R = this.R, creator = w.mode === 'creator'; this.ear = p; this.yaw = w.yaw; this.world.gain.setTargetAtTime(w.reading ? 0.3 : 1, now, 0.3);
    { let loud = 0; for (const id in this.loops) if (isMusic(this.loops[id].name) && id !== 'title') loud = Math.max(loud, this.loops[id].vol || 0); this.score.update(dt, w, loud, w.talks); }
    if (creator) { for (const id of Object.keys(this.loops)) if (id !== 'title') this.hold(id, this.loops[id].name, 0); this.hold('title', 'molly', this.score.failed ? 0.35 : 0); return; } if (this.loops.title) this.hold('title', 'molly', 0);
    if (w.room?.open) return this.seaside(dt, w); if (w.room) return this.indoors(dt, w); for (const id of ['band', 'guests', 'fire', 'clock', 'birds', 'port']) if (this.loops[id]) this.hold(id, this.loops[id].name, 0);
    // all around
    const rainy = T.evening > 0 ? T.rain : 0; this.hold('rain', 'rain', Math.min(0.4, rainy * 0.17)); const [gx0, gz0, gx1, gz1] = GREEN.park, park = x > gx0 && x < gx1 && z > gz0 && z < gz1; this.hold('hum', 'hum', bay ? 0.05 : park ? 0.1 : 0.22); this.hold('park', 'a_birds', park ? T.ambient * 0.42 : 0); { const [d, rx, rz] = toRiver(x, z); this.hold('quay', 'a_quay', bay ? 0 : near(Math.max(0, d - 10), 12, 45) * T.ambient * 0.55, { x: rx, z: rz }); } // birds on the Green, water at the quay walls
    let folk = 0, fx = 0, fz = 0; for (const q of w.crowd.near) { if (q.ride) continue; const k = 1 / (1 + (q.far / 5) ** 2); folk += k; fx += q.pos[0] * k; fz += q.pos[2] * k; } this.hold('folk', 'murmur', Math.min(0.24, folk * 0.032), folk > 0 ? { x: fx / folk, z: fz / folk } : {});
    { const d = Math.hypot(x - BAY.edge.x, z - Math.max(BAY.edge.z0 - 25, Math.min(BAY.edge.z1 + 25, z))); this.hold('sea', 'sea', near(d, 28, 120) * 0.8, { x: BAY.edge.x + 6, z }); }
    // places
    { const f = w.festival; this.hold('parade', this.score.nice('garryowen'), f?.near ? near(flat(p, f.head[0], f.head[1]), 14, 60) * 1.1 : 0, f?.head ? { x: f.head[0], z: f.head[1] } : {}); }
    w.crowd.groups.filter(g => g.type === 'busker').forEach((g, i) => this.hold('busker' + i, this.score.nice(g.tune), near(g.lead.far, 13, 52) * 0.9, { x: g.lead.pos[0], z: g.lead.pos[2] }));
    { const t = w.party, n = t && this.score.nice(t.name); if (n) { this.need(n); this.hold('party', n, 0.5, { x: t.x, z: t.z }); } else if (this.loops.party) this.hold('party', this.loops.party.name, 0); } // the last dance (js/photo.js)
    { const t = w.W.trees[1]; if (t) this.hold('deck', 'deck', near(flat(p, t[0], t[1]), 14, 70) * 0.5, { x: t[0], z: t[1] }); }
    { const [a, b] = [PLACE.templeBarPub, ...(w.W.pubs || []).map(q => [q.pos[0], q.pos[2]])].sort((m, n) => flat(p, m[0], m[1]) - flat(p, n[0], n[1]))[0]; this.hold('pub', 'murmur', near(flat(p, a, b), 15, 45) * 0.6, { x: a, z: b, rate: 1.06, cut: 900 }); }
    this.bellT -= dt; if (this.bellT <= 0) { this.bellT = 9 + (this.strokes = ((this.strokes ?? 0) + 1) % 4 ? 0 : 40) - 5.5; this.play('church', 0.8, { at: PLACE.patricks, end: 190, ref: 45 }); }
    this.gullT -= dt; if (this.gullT <= 0) { this.gullT = (bay || Math.abs(z - 55) < 60 ? 6 : 14) + R() * 12; const a = R() * 6.283, d = 12 + R() * 22; this.play('gull', 0.4, { at: [x + Math.sin(a) * d, z + Math.cos(a) * d], end: 90, ref: 22, rate: 0.88 + R() * 0.26 }); }
    if (w.ducks.near && w.ducks.quack) this.play('quack', 0.5, { at: w.ducks.quack, end: 30, rate: 0.9 + R() * 0.25 }); // ducks on the lake
    // the player's feet
    if (w.air && !this.air) this.play('step1', 0.4); if (!w.air && this.air) this.play('land', 0.55); this.air = w.air;
    const s = this.last ? Math.min(1, flat(this.last, x, z)) : 0; this.last = [x, 0, z]; if (!w.air && !w.dip && s > 0) { this.walked += s; if (this.walked > (w.fast || 0.95)) { this.walked = 0; const wet = rainy > 0 && T.wet_ground > 0; this.tread(wet ? 'wet' : 'step', w.fast ? 0.34 : 0.22, 0.94 + R() * 0.12); } }
    // vehicles: the three nearest
    const cars = [...w.traffic.cars.filter(q => !q.rider), ...(w.luas?.trams || [])].map(q => [flat(q.pos, x, z), q]).filter(q => q[0] < 55).sort((a, b) => a[0] - b[0]).slice(0, 3).map(q => q[1]);
    this.engines = this.engines.map(e => cars.includes(e) ? e : null); for (const q of cars) if (!this.engines.includes(q)) this.engines[this.engines.indexOf(null)] = q;
    this.engines.forEach((q, i) => { const id = 'engine' + i, at = q ? { x: q.pos[0], z: q.pos[2] } : {}, k = q ? near(flat(q.pos, x, z), 11, 60) : 0; if (!q) { if (this.loops[id]) this.hold(id, 'engine', 0); if (this.loops['t' + id]) this.hold('t' + id, 'tyres', 0); return; }
      this.hold(id, 'engine', k * 0.55, { ...at, rate: (q.kind === 'bus' ? 0.72 : q.kind === 'tram' ? 1.35 : 1) * (0.62 + q.v * 0.085) }); this.hold('t' + id, 'tyres', k * Math.min(1, q.v / 6) * (rainy > 0 ? 0.6 : 0.25), { ...at, rate: 0.8 + q.v * 0.04 }); });
    for (const q of w.luas?.trams || []) if (q.rang) { q.rang = false; { const o = { at: [q.pos[0], q.pos[2]], end: 60 }; if (!this.play('tram', 0.6, o)) this.play('bikebell', 0.6, { ...o, rate: 0.72 }); } }
    for (const q of w.traffic.cars) if (q.rider) { if (q.said > 8.5 && !q.rung) { q.rung = true; this.play('bikebell', 0.5, { at: [q.pos[0], q.pos[2]], end: 40 }); } else if (q.said < 1) q.rung = false; }
    // Croke Park
    const m = w.match, [cx, cz] = CROKE.c, d = flat(p, cx, cz); this.hold('stadium', 'stadium', m.near ? near(d, 55, 150) * 0.75 : 0, { x: cx, z: cz });
    if (m.near) { const by = m.ball.by, sum = m.goals[0] * 100 + m.goals[1] * 100 + m.points[0] + m.points[1], at = [cx, cz]; if (this.by && !by && m.wait <= 0) this.play('clack', 0.7, { at: [cx + m.ball.p[0], cz + m.ball.p[2]], end: 90, ref: 16 }); this.by = by;
      if (this.sum !== undefined && sum > this.sum) this.play('cheer', 0.95, { at, end: 170, ref: 60 }); else if (m.wait > 0 && !(this.wait > 0) && sum === this.sum) this.play('groan', 0.7, { at, end: 150, ref: 50 }); this.sum = sum; this.wait = m.wait; } else { this.sum = undefined; this.by = null; this.wait = 0; }
    // the Christmas swim
    for (const q of w.swim.splashes) if (!q.heard) { q.heard = true; this.play('splash', 0.85, { at: [q.x, q.z], end: 80, ref: 12, rate: 0.92 + R() * 0.16 }); }
    if (w.dip && !this.wasDip) this.play('cheer', 0.4, { at: [BAY.edge.x - 5, 316], end: 60, ref: 15, rate: 1.12 }); this.wasDip = w.dip;
  }
}
