// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// The music of the game: "Molly Malone" is the theme of the city and comes back after every other tune; slow airs in between, a quiet
// piano version for the hostel, sets of reels and jigs for the pubs. All tunes are traditional (assets/provenance.yaml). There is
// silence between two pieces, and the theme gives way to people who speak, to buskers and to the band in a pub. Only one long piece is
// kept unpacked at a time, because a tablet has little memory.
import { fetchPacked } from './assets.js';

const CITY = 'music_city', AIRS = 'music_airs', IN = n => /^(molly|busk|set)_|^busk/.test(n) ? CITY : AIRS, KEEP = 2;
/** The other airs, for each place; between two of them there is always Molly Malone. */
const BETWEEN = { city: ['londonderry', 'aroon', 'fanny', 'mourne', 'pearl', 'parting'], howth: ['mourne', 'fanny'], glendalough: ['aroon', 'pearl'], moher: ['londonderry', 'parting'], phoenix: ['fanny', 'aroon'] };
/** The sets that play instead of the short calculated tunes. */
const SETS = { reel: 'set_maggie', jig: 'set_haste', molly: 'busk_molly', mcleod: 'set_maggie', garryowen: 'set_haste' };
/** What music belongs to a place: a key of BETWEEN, 'night', 'title' or null for none. w: see sound.js. */
export const mood = w => w.mode === 'creator' ? 'title' : !w.room ? w.dip ? null : 'city' : w.room.open ? BETWEEN[w.room.id] ? w.room.id : null : w.room.id === 'hostel' ? 'night' : null;
/** The piece number n for a mood. */
export const piece = (m, n) => m === 'night' ? 'molly_night' : m === 'title' || n % 2 === 0 ? 'molly_city' : BETWEEN[m][(n - 1) / 2 % BETWEEN[m].length];

export class Score {
  constructor(sound) { this.sound = sound; this.packs = {}; this.sets = {}; this.turn = {}; this.wait = 0; this.on = null; this.failed = false; }
  /** A file with several pieces, fetched once. */
  pack(f) { return this.packs[f] = this.packs[f] || (async () => { const info = {}, b = await fetchPacked(`./assets/${f}.bin.json`, null, info); return { b, list: info.list }; })().catch(() => { if (f === CITY) this.failed = true; return null; }); }
  /** Unpacks a piece; at 32 kHz it needs a third less memory than at the rate of the device. */
  async unpack(n) {
    const p = await this.pack(IN(n)), l = p?.list[n]; if (!l) return null; const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c = this.sound.ctx; try { c = new O(1, 1, 32000); } catch (e) { }
    const b = await new Promise((ok, no) => { c.decodeAudioData(p.b.slice(l[0], l[0] + l[1]), ok, no)?.catch?.(no); }).catch(() => null); return b && { b, from: l[2] || 0, len: l[3] || 0 };
  }
  /** The better version of a short tune, or its own name while there is none (no connection). */
  nice(n) { return this.failed || !SETS[n] ? n : SETS[n]; }
  /** Is this one of the sets? */
  has(n) { return /^(set|busk)_/.test(n); }
  /** A set that goes round, for sound.hold(); null until it is there. At most two are kept. */
  loop(n) {
    const q = this.sets[n]; if (q) { q.used = performance.now(); return q.clip || null; } const s = this.sets[n] = { used: performance.now() };
    this.unpack(n).then(c => { s.clip = c; const all = Object.keys(this.sets).filter(k => this.sets[k].clip).sort((a, b) => this.sets[a].used - this.sets[b].used); while (all.length > KEEP) delete this.sets[all.shift()]; }); return null;
  }
  /** Fades out and lets go of the piece. */
  stop(t = 0.5) { const o = this.on; this.on = null; if (!o?.s) return; const now = this.sound.ctx.currentTime; o.g.gain.setTargetAtTime(0, now, t); o.s.onended = () => o.g.disconnect(); try { o.s.stop(now + t * 5); } catch (e) { } }
  async start(m) {
    const n = this.turn[m] || 0, name = piece(m, n), o = this.on = { m, name }, q = await this.unpack(name); if (this.on !== o) return; if (!q) { this.on = null; this.wait = 60; return; } this.turn[m] = n + 1;
    const c = this.sound.ctx, s = o.s = c.createBufferSource(), g = o.g = c.createGain(); s.buffer = q.b; g.gain.value = 0; s.connect(g); g.connect(this.sound.out); s.start(); s.onended = () => { g.disconnect(); if (this.on === o) { this.on = null; this.wait = m === 'title' ? 3 : this.sound.tune.theme_pause; } };
  }
  /** Once per picture. loud = how loud other music is nearby, talks = somebody is speaking. */
  update(dt, w, loud, talks) {
    const T = this.sound.tune, m = this.sound.still ? null : mood(w); if (this.failed || !this.sound.ctx) return; this.quiet = !this.sound.music || !m || loud > 0.18 ? (this.quiet || 0) + dt : 0;
    if (this.on && (this.on.m !== m && this.quiet < 0.1 || this.quiet > T.theme_wait)) { this.stop(); this.wait = 1.5; }
    if (this.on?.g) this.on.g.gain.setTargetAtTime(this.quiet ? 0 : T.theme_volume * (m === 'night' ? 0.75 : m === 'title' ? 1.3 : 1) * (talks ? T.theme_duck : w.reading && m !== 'title' ? 0.6 : 1), this.sound.ctx.currentTime, talks || this.quiet ? 0.25 : 0.9);
    if (!this.on && !this.quiet) { this.wait -= dt; if (this.wait <= 0) this.start(m); }
  }
}
