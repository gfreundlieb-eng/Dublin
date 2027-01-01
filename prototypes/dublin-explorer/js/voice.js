// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Reads English texts aloud. The people of the city have recorded voices of their own (assets/voices*.json, made with
// ElevenLabs, see provenance.yaml), fetched person by person. Everything else is read with the voices that are already on
// the tablet, an Irish one if there is one; voices that would send the text to a server are not used.
import { sentences } from './reading.js';
import { fetchPacked } from './assets.js';
const key = t => t.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
const clean = t => t.replace(/\[\[|\]\]/g, '').replace(/[“”]/g, '"').replace(/€(\d+)\.(\d+)/g, '$1 euro $2').replace(/[^\p{L}\p{N}\p{P}\s€]/gu, '');
const WOMEN = /moira|samantha|kate|serena|martha|karen|tessa|fiona|hazel|susan|zira|emily|female|sonia|libby/i, MEN = /daniel|arthur|oliver|george|david|male|gordon|aaron|rishi|connor|ryan|thomas/i;

/** The same voice, only slower: short overlapping pieces, each taken from where it fits best to the one before. */
export function stretch(x, rate, k) {
  const n = Math.round(rate * 0.03) & ~1, h = n / 2, reach = Math.round(rate * 0.009), out = new Float32Array(Math.ceil(x.length / k) + n), win = new Float32Array(n); for (let i = 0; i < n; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n);
  let from = 0; for (let o = 0; o + n < out.length; o += h) {
    let a = Math.round(o * k); if (o) { const want = from + h; let best = -Infinity, at = a; for (let c = Math.max(0, a - reach); c <= a + reach; c += 3) { let s = 0, e = 1e-6; for (let i = 0; i < h; i += 5) { const v = x[c + i] || 0; s += v * (x[want + i] || 0); e += v * v; } s /= Math.sqrt(e); if (s > best) { best = s; at = c; } } a = at; }
    for (let i = 0; i < n; i++) out[o + i] += (x[a + i] || 0) * win[i]; from = a;
  }
  return out;
}

export class Voice {
  constructor(sound, tune) { this.sound = sound; this.tune = tune; this.packs = {}; this.index = null; this.S = window.speechSynthesis; this.all = []; const read = () => { try { this.all = this.S.getVoices().filter(v => v.localService && /^en/i.test(v.lang)); } catch (e) { this.all = []; } }; if (this.S) { read(); this.S.addEventListener?.('voiceschanged', read); } }
  /** The list of what has been recorded: lines = { text: [[pack, voice, body, offset, bytes, seconds, [where each sentence begins]], ...] }. */
  async load(wait = 1) { // without this list nobody in the city has a voice, so it is asked for until it is there
    try { const r = await fetch('./assets/voices.json'), o = r.ok && await r.json(); if (o?.lines) { this.has = new Set(Object.values(o.lines).flatMap(l => l.map(e => e[0]))); this.index = o; return; } } catch (e) { } setTimeout(() => this.load(Math.min(15, wait * 2)), wait * 1000); }
  /** Is there an English voice on this device? */
  get device() { return this.all.length > 0; }
  /** Can the people of the city be heard? */
  get ready() { return !!this.index; }
  /** Fetches the recordings of one person or place before they are needed. */
  warm(pack) { if (!this.has?.has(pack)) return null; const had = this.packs[pack]; delete this.packs[pack]; const all = Object.keys(this.packs); if (all.length >= this.tune.voice_packs) delete this.packs[all.find(p => p !== 'street')]; // those who pass by have no time to wait for theirs
    const get = n => fetchPacked(`./assets/voices_${pack}.bin.json`).catch(e => { if (!n) throw e; return new Promise(ok => setTimeout(ok, 700)).then(() => get(n - 1)); }); return this.packs[pack] = had || get(3).catch(() => { delete this.packs[pack]; return null; }); }
  /** The recordings for these sentences, in as few pieces of the same voice as possible: [[recording, first sentence, sentences], ...], or null. */
  find(parts, body, who) {
    if (!this.index) return null; const one = (a, b) => { const l = this.index.lines[key(parts.slice(a, b).join(''))]; return l && [...l].sort((p, q) => fit(q) - fit(p))[0]; }, V = this.index.voices, fit = e => (who && V[e[1]] === who ? 4 : 0) + (e[2] === body ? 2 : 0);
    const n = parts.length, from = (i, v, mixed) => { for (let k = n; k > i; k--) { const a = one(i, k); if (!a || (!mixed && v >= 0 && a[1] !== v)) continue; if (k === n) return [[a, i, k - i]]; const b = from(k, a[1], mixed); if (b) return [[a, i, k - i], ...b]; } return null; }; return from(0, -1) || from(0, -1, true); // better two people of the city than the voice of the tablet
  }
  /** Has this text (a list of paragraphs) been recorded? */
  knows(text) { return !!this.find(text.flatMap(t => sentences(t.replace(/\[\[|\]\]/g, ''))), 'm'); }
  /** Fetches what is needed to read these paragraphs aloud. */
  ahead(text) { const l = this.sound.on && this.find(text.flatMap(t => sentences(t.replace(/\[\[|\]\]/g, ''))), 'm'); for (const p of new Set((l || []).map(q => q[0][0]))) this.warm(p); }
  /** What of a text on the screen is somebody's speech that has been recorded: all of it, or the parts in quotation marks. */
  heard(text) { const t = text.replace(/\s+/g, ' ').trim(); if (!t || !this.index) return []; if (this.knows([t])) return [t]; return [...t.matchAll(/“([^“”]+)”/g)].map(m => m[1]).filter(q => /\s/.test(q.trim()) && this.knows([q])); }
  /** Several people one after the other: [[text, options], ...]. */
  row(list) { const [a, ...more] = list; if (a) this.say(a, { only: true, end: () => this.row(more) }); }
  /** Something said in passing: placed in the city, one at a time, never over somebody who is speaking to the player. True if there is a recording that fits. */
  street(text, { body, at, far }) {
    const T = this.tune, c = this.sound.ctx, now = performance.now() / 1000, k = key(text), l = this.index?.lines[k]; if (!l || !c || c.state !== 'running' || !this.sound.on || far > T.street_far || this.run || this.by || now < (this.free || 0) || now < ((this.past = this.past || {})[k] ?? -1e9)) return false;
    const e = l.find(q => q[2] === body && !q[0].startsWith('sight_')); if (!e) return false; const by = this.by = {}, over = () => { if (this.by === by) this.by = null; };
    setTimeout(async () => { const p = this.run ? null : await this.warm(e[0]), b = p && await new Promise((ok, no) => { c.decodeAudioData(p.slice(e[3], e[3] + e[4]), ok, no)?.catch?.(no); }).catch(() => null); if (!b || this.run || this.by !== by || performance.now() / 1000 - now > 1.8) return over(); // too late: the bubble is almost gone
      const g = by.g = c.createGain(), s = by.s = c.createBufferSource(), q = this.sound.pan(this.sound.world); g.gain.value = T.street_voice / (1 + (far / 4) ** 2); if (q.p) q.p.pan.value = this.sound.side(at[0], at[1]); s.buffer = b; s.connect(g); g.connect(q.node); s.start(); this.passed = (this.passed || 0) + 1; this.free = now + T.street_gap + b.duration; this.past[k] = now + T.street_again; s.onended = () => { g.disconnect(); q.p?.disconnect(); over(); }; }, 80); return true;
  }
  /** Lines of a list that somebody with this voice has recorded. */
  fits(list, body) { return list.filter(t => this.index?.lines[key(t)]?.some(e => e[2] === body && !e[0].startsWith('sight_'))); }
  /** Plays recordings one after the other; false if that is not possible. */
  async play(run, list, parts, { slow, at, end }) {
    const c = this.sound.ctx, k = slow ? this.tune.voice_slow : 1, bufs = []; for (const [e] of list) { const p = await this.warm(e[0]); if (!p) return false; const b = await new Promise((ok, no) => { const q = c.decodeAudioData(p.slice(e[3], e[3] + e[4]), ok, no); q?.catch?.(no); }).catch(() => null); if (!b) return false; if (!slow) { bufs.push(b); continue; } const s = stretch(b.getChannelData(0), b.sampleRate, k), d = c.createBuffer(1, s.length, b.sampleRate); d.getChannelData(0).set(s); bufs.push(d); await new Promise(ok => setTimeout(ok)); }
    if (this.run !== run || run.late) return true; run.started = true; if (run.waits) this.slow?.(null); const g = run.gain = c.createGain(); g.gain.value = this.tune.voice_volume; g.connect(this.sound.out); let t = c.currentTime + 0.03, last; const marks = []; run.src = [];
    list.forEach(([e, first, n], j) => { const s = c.createBufferSource(); s.buffer = bufs[j]; s.connect(g); s.start(t); run.src.push(s); last = s; const size = parts.slice(first, first + n).map(p => p.length), sum = size.reduce((a, b) => a + b, 0); let gone = 0; for (let i = 0; i < n; i++) { marks.push([t + (e[6].length === n ? e[6][i] : gone / sum * e[5]) / k, first + i]); gone += size[i]; } t += bufs[j].duration + (e[0].startsWith('sight_') ? 0.4 : 0.12); }); // the narrator takes a breath between two paragraphs
    if (at) { const tick = () => { if (this.run !== run) return; let now = -1; for (const [m, i] of marks) if (c.currentTime >= m) now = i; if (now !== run.now) { run.now = now; if (now >= 0) at(run.no[now]); } run.timer = setTimeout(tick, 60); }; tick(); }
    last.onended = () => { if (this.run === run) { this.quiet(run); this.run = null; at?.(-1); end?.(); } }; return true;
  }
  quiet(run) { clearTimeout(run?.timer); for (const s of run?.src || []) try { s.stop(); } catch (e) { } run?.gain?.disconnect(); }
  /** body 'f' or 'm': Irish before British before other English, a fitting name before others. */
  pick(body) { const score = v => (/en[-_]IE/i.test(v.lang) ? 40 : /en[-_]GB/i.test(v.lang) ? 20 : 0) + (WOMEN.test(v.name) === (body === 'f') ? 30 : 0) + ((MEN.test(v.name) && !WOMEN.test(v.name)) === (body === 'm') ? 30 : 0) + (/enhanced|premium|natural/i.test(v.name) ? 3 : 0); return [...this.all].sort((a, b) => score(b) - score(a))[0]; }
  /** text = one text or a list of sentences; at(i) is called when sentence i begins, and with -1 at the end. who = whose voice, if several
   *  people say the same; only = never with the voice of the device, rather later or not at all; own = the player speaks, so never with the voice of somebody else. */
  say(text, o = {}) {
    const { body = 'f', at = null, who = '', own = false, only = false } = o; this.stop(); if (this.by) { try { this.by.s?.stop(); } catch (e) { } this.by = null; } const parts = (Array.isArray(text) ? text : sentences(text)).map((p, i) => [clean(p).trim(), i, p]).filter(([p]) => p), raw = parts.map(p => p[2]); if (!own && !this.sound?.ctx) this.sound?.wake?.(); const c = this.sound?.ctx, list = !own && c && c.state !== 'closed' && this.sound.on ? this.find(raw, body, who) : null;
    if (!list) return !only && (own || !!this.index) && this.speak(parts, o); const run = this.run = { at, no: parts.map(p => p[1]) }, other = () => { if (this.run !== run || run.started || run.late) return; run.late = true; this.run = null; at?.(-1); this.slow?.(false); }; // somebody with a voice of their own never speaks with that of the tablet
    if (c.state !== 'running') c.resume?.()?.catch?.(() => { }); this.play(run, list, raw, o).then(ok => { if (!ok) other(); }, other); setTimeout(() => { if (this.run === run && !run.started && !run.late) { run.waits = true; this.slow?.(true); } }, this.tune.voice_wait * 1000); return true; // a slow connection: it is said as soon as it is there
  }
  /** With a voice of the device. */
  speak(parts, { body = 'f', slow = false, end = null, at = null } = {}) {
    if (!this.device) return false; const v = this.pick(body), pitch = (WOMEN.test(v.name) && body === 'm') ? 0.7 : (MEN.test(v.name) && !WOMEN.test(v.name) && body === 'f') ? 1.35 : 1; const run = this.run = { at };
    parts.forEach(([p, no], i, a) => { const u = new SpeechSynthesisUtterance(p); u.voice = v; u.lang = v.lang; u.rate = slow ? 0.62 : 0.92; u.pitch = pitch; if (at) u.onstart = () => { if (this.run === run) at(no); }; if (i === a.length - 1) u.onend = () => { if (this.run === run) { this.run = null; at?.(-1); end?.(); } }; (this.keep = this.keep || []).push(u); this.S.speak(u); }); return true;
  }
  stop() { this.quiet(this.run); this.run?.at?.(-1); this.run = null; this.keep = []; try { this.S?.cancel(); } catch (e) { } }
}
