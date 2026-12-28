// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Every sound of the game, calculated from noise and waves: no recordings, no files, no network. Each entry
// of MAKE is a generator that yields now and then (so the picture never stops) and returns the samples.
// Melodies: "Sweet Molly Malone" (no. 483), "Garryowen" (no. 971) and "Miss McLeod's Reel" (no. 1418) as printed in O'Neill's Music of
// Ireland, 1903; "Deck the Halls", traditional.
import { rng } from './math.js';

export const RATE = 22050;
const TAU = Math.PI * 2, len = s => Math.round(s * RATE), buf = s => new Float32Array(len(s));
const noise = (s, R) => buf(s).map(() => R() * 2 - 1);
/** One-pole low pass, and what it takes away: a high pass. */
const low = (x, f) => { const k = 1 - Math.exp(-TAU * f / RATE); let y = 0; return x.map(v => y += (v - y) * k); };
const high = (x, f) => { const l = low(x, f); return x.map((v, i) => v - l[i]); };
/** A resonance; its frequency can be moved while it runs. */
class Reson { constructor() { this.a = this.b = 0; } set(f, w) { const r = Math.exp(-Math.PI * w / RATE); this.p = 2 * r * Math.cos(TAU * f / RATE); this.q = -r * r; this.g = (1 - r * r) * Math.sin(TAU * f / RATE); } run(x) { const y = this.g * x + this.p * this.a + this.q * this.b; this.b = this.a; this.a = y; return y; } }
const add = (out, x, at, g = 1) => { const o = len(at); for (let i = 0; i < x.length && o + i < out.length; i++) out[o + i] += x[i] * g; return out; };
const peak = (x, top = 0.9) => { let m = 1e-9; for (const v of x) m = Math.max(m, Math.abs(v)); const k = top / m; return x.map(v => v * k); };
/** Louder without getting harsh: the highest peaks are rounded off. */
const firm = x => peak(x).map(v => Math.tanh(v * 3) * 0.85);
/** Make the end run into the beginning, for sounds that repeat. */
const loop = (x, fade = 0.5) => { const f = len(fade), n = x.length - f, y = x.slice(0, n); for (let i = 0; i < f; i++) { const t = i / f; y[i] = x[i] * Math.sqrt(t) + x[n + i] * Math.sqrt(1 - t); } return y; };
const tone = (out, at, f, t60, g, attack = 0.002) => { const o = len(at), n = Math.min(out.length - o, len(t60)); for (let i = 0; i < n; i++) { const t = i / RATE; out[o + i] += Math.sin(TAU * f * t) * g * Math.exp(-6.9 * t / t60) * Math.min(1, t / attack); } };

// ------------------------------------------------------------------ voices without words
const VOWELS = [[700, 1200], [500, 1800], [350, 2100], [450, 850], [600, 1050], [400, 1600]];
function* babble(sec, people, R) {
  const out = buf(sec), n = out.length;
  for (let p = 0; p < people; p++) {
    const f0 = (R() < 0.5 ? 95 : 175) * (0.9 + R() * 0.35), A = new Reson(), B = new Reson(), g = 0.35 + R() * 0.65; let ph = R(), left = 0, env = 0, want = 0, f = f0, goal = f0;
    for (let i = 0; i < n; i++) {
      if (--left <= 0) { const rest = R() < 0.28, v = VOWELS[Math.floor(R() * VOWELS.length)]; left = len(rest ? 0.25 + R() * 0.9 : 0.09 + R() * 0.16); want = rest ? 0 : 0.5 + R() * 0.5; goal = f0 * (0.85 + R() * 0.4); A.set(v[0], 90); B.set(v[1], 140); }
      env += (want - env) * 0.0022; f += (goal - f) * 0.0006; ph += f / RATE; if (ph >= 1) ph -= 1; const s = (ph < 0.12 ? 1 : -0.136) * env; out[i] += (A.run(s) + B.run(s) * 0.5) * g;
    }
    yield;
  }
  return low(out, 2400);
}
/** Many people shouting for joy at once. */
function* cheering(sec, people, R, up) {
  const out = buf(sec), n = out.length, hiss = noise(sec, R), H = new Reson(), K = new Reson(); H.set(900, 700); K.set(1700, 900);
  const shape = t => Math.min(1, t / 0.35) * (t < sec * 0.35 ? 1 : Math.max(0, 1 - (t - sec * 0.35) / (sec * 0.65)) ** 1.6);
  for (let i = 0; i < n; i++) out[i] = (H.run(hiss[i]) + K.run(hiss[i]) * 0.6) * shape(i / RATE) * 0.5; yield;
  for (let p = 0; p < people; p++) {
    const A = new Reson(), B = new Reson(), f0 = 190 + R() * 260, t0 = R() * 0.5, d = 0.7 + R() * (sec - 1.6), w = R() * 6; A.set(560 + R() * 160, 110); B.set(1050 + R() * 500, 160); let ph = 0;
    for (let i = len(t0); i < Math.min(n, len(t0 + d)); i++) { const t = i / RATE - t0, e = Math.min(1, t / 0.12) * Math.min(1, (d - t) / 0.3); ph += f0 * (1 + up * Math.min(1, t * 2) + Math.sin(t * 30 + w) * 0.012) / RATE; if (ph >= 1) ph -= 1; const s = (ph < 0.15 ? 1 : -0.176) * e; out[i] += (A.run(s) + B.run(s) * 0.6) * 0.16; }
    if (p % 3 === 0) yield;
  }
  return out;
}

// ------------------------------------------------------------------ music
const STEP = { C: 0, D: 2, E: 4, F: 6, G: 7, A: 9, B: 11 }; // G major: F is F sharp
/** Read a melody in ABC letters: [start, length, tone above C4], in eighths. */
export function melody(abc) {
  const out = []; let at = 0;
  for (const m of abc.matchAll(/(\^?)([A-Ga-gz])([,']?)(\d*)(\/?)/g)) { const l = (m[4] ? +m[4] : 1) * (m[5] ? 0.5 : 1); if (m[2] !== 'z') out.push([at, l, STEP[m[2].toUpperCase()] + (m[2] > 'Z' ? 12 : 0) - (m[3] === ',' ? 12 : m[3] ? -12 : 0) + (m[1] ? 1 : 0)]); at += l; }
  out.end = at; return out;
}
const HZ = n => 261.626 * 2 ** (n / 12);
/** A plucked string (Karplus and Strong, 1983). */
function pluck(out, at, f, sec, g, R, bright = 0.5) {
  const n = Math.max(2, Math.floor(RATE / f - 0.5)), frac = RATE / f - 0.5 - n, line = new Float32Array(n + 1); let l = 0; for (let i = 0; i <= n; i++) { l += ((R() * 2 - 1) - l) * bright; line[i] = l; }
  const o = len(at), m = Math.min(out.length - o, len(sec)), keep = Math.exp(-6.9 / (f * (1.6 + 120 / f))); let k = 0, z = 0;
  for (let i = 0; i < m; i++) { const a = line[k], b = line[(k + 1) % (n + 1)], v = a + (b - a) * (1 - frac), y = (v + z) * 0.5 * keep; z = v; line[k] = y; k = (k + 1) % (n + 1); out[o + i] += v * g * Math.min(1, (m - i) / 900); }
}
const CHORD = { G: [-17, -10, -5, -1], C: [-12, -8, -5, 0], D: [-10, -3, 2, 6], Em: [-20, -13, -8, -5], Am: [-15, -8, -3, 0] };
export const TUNES = {
  // eighths per bar, seconds per eighth, letters, one chord per bar, eighths before the first bar
  molly: { bar: 6, beat: 0.3, up: 2, abc: 'D2|G2G2G2|GB3G2|A2A2A2|Ac3c2|B2d2d2|d2B2G2|F2A2A2|A4D2|G3GG2|GB3G2|A2A2A2|Ac3A2|Bd3G2|Bd3F2|A3GG2|G4z2', chords: 'G Em Am D G G D D G Em Am D G D D G' },
  garryowen: { bar: 6, beat: 0.17, up: 1, abc: 'g/f/|edcBAG|BzcBgf|edcBAG|ABAAgf|edcBAG|BzcBzB/c/|defgdB|AzBAzg/f/|edcBAG|BzcBgf|edcBAG|ABAAgf|edcBAG|BzcBzB/c/|defgdB|AzBAzB/c/|d2Bd2B|deBdgf|e2ce2c|efde2f|g2ab2a|gfeedB|defgdB|AzBAzB/c/|d2Bd2B|deBdgf|e2ce2c|efde2f|g2ab2a|gfeedB|defgdB|A2AG2z', chords: 'C G C D C G G D C G C D C G G D G G C D G Em G D G G C D G Em G G' },
  mcleod: { bar: 8, beat: 0.15, up: 2, abc: "BA|G2BGDGBG|B2BABcBA|G2BGDGBG|A2AGAcBA|G2BGDGBG|B2BAB2d2|e3fedef|gedBAcBA|G2gfedeg|B2BABcBA|G2gfedeg|a2agac'ba|g2gfedeg|BcBAB2d2|efedcdef|gedBA2BA|G2BGDGBG|B2BABcBA|G2BGDGBG|A2AGAcBA|G2BGDGBG|B2BAB2d2|e3fedef|gedBG4", chords: 'G G G D G G C G G G Em D G G C G G G G D G G C G' },
  deck: { bar: 8, beat: 0.21, up: 0, abc: 'd3cB2A2|G2A2B2G2|ABcAB3A|G2F2G4|d3cB2A2|G2A2B2G2|ABcAB3A|G2F2G4|A3Bc2A2|B3cd2A2|B^cd2efg2|f2e2d4|d3cB2A2|G2A2B2G2|e2e2d3c|B2A2G4', chords: 'G G D G G G D G D G G D G G C G' },
};
function* guitar(name, R) {
  const T = TUNES[name], notes = melody(T.abc), out = buf(notes.end * T.beat + 7), chords = T.chords.split(' '), jig = T.beat < 0.25;
  for (const [at, l, n] of notes) { pluck(out, 0.05 + at * T.beat + R() * 0.008, HZ(n), Math.max(0.5, l * T.beat * 1.8), 0.85, R, 0.6); if (at % 3 === 0) yield; }
  for (let b = 0; b < chords.length; b++) { const c = CHORD[chords[b]], t0 = 0.05 + (T.up + b * T.bar) * T.beat, hits = jig ? (T.bar === 8 ? [[0, 0, 0], [2, 1, 3], [4, 0, 0], [6, 1, 3]] : [[0, 0, 3], [3, 1, 3]]) : [[0, 0, 0], [1, 1, 1], [2, 2, 2], [3, 3, 3], [4, 2, 2], [5, 1, 1]];
    for (const [q, i0, i1] of hits) for (let i = i0; i <= i1; i++) pluck(out, t0 + q * T.beat + (i - i0) * 0.012, HZ(c[i]), jig ? 0.45 : 1.3, i ? 0.3 : 0.5, R, 0.3); yield; }
  yield; const A = new Reson(); A.set(110, 60); const full = out.map(v => v + A.run(v) * 0.7); yield; const done = high(full, 60); yield; return done; // the body of the guitar
}
function* bells(name) {
  const T = TUNES[name], out = buf(T.bar * T.beat * T.chords.split(' ').length + 6), ring = (t, n, g) => { const f = HZ(n + 12); tone(out, t, f, 1.7, g); tone(out, t, f * 2.76, 0.7, g * 0.35); tone(out, t, f * 5.4, 0.25, g * 0.16); };
  for (const [at, , n] of melody(T.abc)) { ring(0.05 + at * T.beat, n, 0.5); yield; }
  for (const [b, c] of T.chords.split(' ').entries()) for (const [q, i] of [[0, 0], [4, 2]]) { ring(0.05 + (b * T.bar + q) * T.beat, CHORD[c][i] + (i ? 0 : 12), 0.22); yield; }
  return out;
}

// ------------------------------------------------------------------ all sounds
const step = (R, f, wet) => { const x = noise(0.16, R), a = low(x, f), h = high(x, 2600); return peak(a.map((v, i) => { const t = i / RATE; return v * Math.exp(-t * 55) * 2.2 + h[i] * (Math.exp(-t * 120) * 0.25 + wet * Math.min(1, t * 60) * Math.exp(-t * 32) * 0.35); }), 0.8); };
const S = 1916;
export const MAKE = {
  * rain() { const R = rng(S + 1), n = noise(6.5, R), x = high(low(n, 5200), 900), slow = low(noise(6.5, R), 0.6); yield; const y = x.map((v, i) => v * (0.5 + slow[i] * 9)); for (let k = 0; k < 420; k++) tone(y, R() * 6.4, 1300 + R() ** 2 * 4200, 0.02 + R() * 0.05, 0.05 + R() ** 3 * 0.4, 0.001); return peak(loop(y), 0.8); },
  * hum() { const R = rng(S + 2), x = low(low(noise(6.5, R), 260), 420), slow = low(noise(6.5, R), 0.4); yield; return peak(loop(x.map((v, i) => v * (1 + slow[i] * 14))), 0.8); },
  * murmur() { return peak(loop(yield* babble(9.5, 13, rng(S + 3)))); },
  * stadium() { const R = rng(S + 4), v = yield* babble(9.5, 16, R), h = noise(9.5, R), A = new Reson(), slow = low(noise(9.5, R), 0.5); A.set(650, 600); return peak(loop(peak(v).map((q, i) => q * 0.5 + A.run(h[i]) * (0.5 + slow[i] * 10)))); },
  * cheer() { return peak(yield* cheering(4.6, 34, rng(S + 5), 0.18)); },
  * groan() { return peak(yield* cheering(2.6, 24, rng(S + 6), -0.3)); },
  * sea() { const R = rng(S + 7), sec = 13, x = noise(sec, R), a = low(x, 300), b = high(low(x, 3000), 500), swell = (t, c, w) => { const q = (t - c) / w; return q < 0 ? Math.exp(-q * q * 4) : Math.exp(-q * 1.7); }; yield; return peak(loop(x.map((_, i) => { const t = i / RATE, e = swell(t, 3, 1.6) + swell(t, 7.2, 1.3) * 0.7 + swell(t, 10.6, 1.5) * 0.85; return a[i] * (0.6 + e * 0.9) + b[i] * (0.05 + e * 0.5); }), 1)); },
  * engine() { const R = rng(S + 8), out = buf(2), P = 48; for (let h = 1; h < 26; h++) { const g = (h % 2 ? 1 : 0.7) / h ** 0.9 * (0.6 + R() * 0.4), p = R() * TAU; for (let i = 0; i < out.length; i++) out[i] += Math.sin(TAU * P * h * i / RATE + p) * g; if (h % 6 === 0) yield; } const n = loop(low(noise(2.5, R), 900)); return peak(low(out, 420).map((v, i) => v + n[i] * 0.5)); },
  * tyres() { const R = rng(S + 9), x = high(low(noise(3.5, R), 3600), 700), slow = low(noise(3.5, R), 5); yield; return peak(loop(x.map((v, i) => v * (0.7 + slow[i] * 3))), 0.7); },
  * gull() { const out = buf(2.6), R = rng(S + 10); let t = 0.02; for (let k = 0; k < 5; k++) { const d = 0.2 + R() * 0.16 + (k === 0 ? 0.25 : 0), top = 1250 + R() * 300; let ph = 0; for (let i = 0; i < len(d); i++) { const q = i / len(d), f = top * (0.72 + 0.4 * Math.sin(Math.min(1, q * 1.5) * Math.PI * 0.62) - q * 0.28); ph += TAU * f / RATE; out[len(t) + i] += (Math.sin(ph) + Math.sin(ph * 2) * 0.55 + Math.sin(ph * 3) * 0.3 + (R() - 0.5) * 0.25) * Math.sin(Math.PI * q) ** 0.6 * (1 - k * 0.12); } t += d + 0.07 + R() * 0.09; yield; } return peak(high(out, 700)); },
  * step0() { return step(rng(S + 11), 520, 0); }, * step1() { return step(rng(S + 12), 640, 0); },
  * wet0() { return step(rng(S + 13), 520, 1); }, * wet1() { return step(rng(S + 14), 600, 1); },
  * land() { return peak(low(step(rng(S + 15), 260, 0.6), 1500)); },
  * splash() { const R = rng(S + 16), x = noise(1.9, R), a = low(x, 700), b = high(low(x, 5200), 900), out = x.map((_, i) => { const t = i / RATE; return a[i] * Math.min(1, t * 90) * Math.exp(-t * 7) * 3.2 + b[i] * Math.min(1, t * 25) * Math.exp(-t * 3.4) * 0.8; }); yield; for (let k = 0; k < 46; k++) tone(out, 0.2 + R() * 1.3, 380 + R() * 1100, 0.05 + R() * 0.06, 0.05 + R() * 0.12, 0.004); return peak(out); },
  * bikebell() { const out = buf(1.5); for (const t of [0.01, 0.17]) for (const [f, d, g] of [[2350, 1.2, 0.5], [3120, 0.9, 0.35], [4900, 0.5, 0.2]]) { tone(out, t, f, d, g); tone(out, t, f * 1.006, d, g * 0.6); } return peak(out, 0.8); },
  * church() { const out = buf(6.5); for (const [m, d, g] of [[0.5, 6.4, 0.45], [1, 4.6, 0.6], [1.19, 3.6, 0.4], [1.5, 2.8, 0.3], [2, 2.4, 0.45], [2.66, 1.4, 0.2], [3.01, 1, 0.16]]) { tone(out, 0, 233 * m, d, g, 0.004); tone(out, 0, 233.6 * m, d, g * 0.5, 0.004); } return peak(out); },
  * clack() { const out = buf(0.22), R = rng(S + 17), n = noise(0.22, R); for (const [f, d, g] of [[1150, 0.07, 1], [1840, 0.05, 0.6], [620, 0.1, 0.6]]) tone(out, 0, f, d, g, 0.0008); return peak(out.map((v, i) => v + n[i] * Math.exp(-i / RATE * 260) * 0.7)); },
  * train() { const R = rng(S + 18), sec = 5, x = noise(sec, R), a = low(x, 240), b = high(low(x, 2500), 500), out = x.map((_, i) => { const t = i / RATE, e = Math.min(1, t / 0.8) * Math.min(1, (sec - t) / 1.8); return (a[i] * 2.6 + b[i] * 0.25) * e; }); yield; for (let t = 0.9; t < 4.4; t += 0.62) for (const d of [0, 0.13]) add(out, step(R, 420, 0), t + d, 0.5 * Math.min(1, (sec - t) / 2)); for (const [t, d, f] of [[0.1, 0.42, 370], [0.58, 0.6, 311]]) for (const m of [1, 1.26, 2]) for (let i = 0; i < len(d); i++) { const q = i / RATE; out[len(t) + i] += Math.sin(TAU * f * m * q) * 0.13 * Math.min(1, q * 30) * Math.min(1, (d - q) * 12); } return peak(out); },
  * meow() { const sec = 0.75, out = buf(sec), A = new Reson(), B = new Reson(), R = rng(S + 43); let ph = 0; for (let i = 0; i < out.length; i++) { const q = i / out.length, f = 520 + 330 * Math.sin(Math.min(1, q * 1.9) * Math.PI * 0.55) - 260 * Math.max(0, q - 0.55) / 0.45, open = Math.sin(Math.PI * Math.min(1, q * 1.25) ** 0.8); ph = (ph + f / RATE) % 1; if (i % 32 === 0) { A.set(620 + 750 * open, 190); B.set(1900 + 700 * open, 380); } const s = (ph < 0.35 ? 1 : -0.54) + (R() - 0.5) * 0.12; out[i] = (A.run(s) + B.run(s) * 0.5 + s * 0.12) * Math.min(1, q * 9) * Math.min(1, (1 - q) * 4); } return peak(low(out, 5200), 0.6); },
  * baa() { const sec = 0.95, out = buf(sec), A = new Reson(), B = new Reson(), R = rng(S + 50); A.set(760, 150); B.set(1500, 260); let ph = 0; for (let i = 0; i < out.length; i++) { const t = i / RATE, q = t / sec, shake = Math.sin(TAU * 8.5 * t), f = (225 - q * 40) * (1 + shake * 0.045); ph = (ph + f / RATE) % 1; const s = ((ph < 0.22 ? 1 : -0.28) + (R() - 0.5) * 0.3) * (0.72 + shake * 0.28); out[i] = (A.run(s) + B.run(s) * 0.7) * Math.min(1, q * 14) * Math.min(1, (1 - q) * 4); } return peak(low(out, 4200), 0.65); },
  * neigh() { const sec = 1.5, out = buf(sec), A = new Reson(), B = new Reson(), R = rng(S + 61); A.set(1150, 320); B.set(2300, 480); let ph = 0; for (let i = 0; i < out.length; i++) { const t = i / RATE, q = t / sec, shake = Math.sin(TAU * (13 - q * 5) * t), f = (q < 0.12 ? 620 + q * 3400 : 1030 - (q - 0.12) * 720) * (1 + shake * 0.075 * Math.min(1, q * 4)); ph = (ph + f / RATE) % 1; const s = ((ph < 0.3 ? 1 : -0.42) + (R() - 0.5) * (0.35 + q * 0.7)) * (0.7 + shake * 0.3); out[i] = (A.run(s) + B.run(s) * 0.55) * Math.min(1, q * 16) * Math.min(1, (1 - q) * 2.4); } return peak(low(out, 4600), 0.6); },
  * purr() { const sec = 3.2, R = rng(S + 41), x = low(noise(sec, R), 420), out = buf(sec); for (let i = 0; i < out.length; i++) { const t = i / RATE, breath = Math.sin(t * Math.PI / 0.8) > 0 ? 1 : 0.7, p = (t * (breath > 0.9 ? 25 : 22)) % 1, e = Math.min(1, t * 6, (sec - t) * 3); out[i] = (x[i] * 2.2 + Math.sin(t * TAU * 62) * 0.35) * Math.exp(-p * 5) * e * breath; } return peak(low(out, 700), 0.7); },
  * tap() { const out = buf(0.09); tone(out, 0, 620, 0.06, 0.5); tone(out, 0, 1240, 0.03, 0.2); return out; },
  * right() { const out = buf(1.1); [[0, 7], [0.11, 11], [0.22, 14]].forEach(([t, n]) => { tone(out, t, HZ(n + 12), 0.8, 0.4); tone(out, t, HZ(n + 24), 0.4, 0.12); }); return peak(out, 0.7); },
  * wrong() { const out = buf(0.7); [[0, 4], [0.17, 1]].forEach(([t, n]) => { tone(out, t, HZ(n), 0.45, 0.5, 0.012); tone(out, t, HZ(n) * 2, 0.25, 0.1, 0.012); }); return peak(out, 0.6); },
  * found() { const out = buf(2.2); [[0, 7], [0.12, 11], [0.24, 14], [0.4, 19], [0.4, 11]].forEach(([t, n]) => { tone(out, t, HZ(n + 12), 1.6, 0.35); tone(out, t, HZ(n + 12) * 2.76, 0.5, 0.08); }); return peak(out, 0.75); },
  * shutter() { const R = rng(S + 19), n = noise(0.24, R); return peak(high(n, 1200).map((v, i) => { const t = i / RATE; return v * (Math.exp(-t * 190) + (t > 0.09 ? Math.exp(-(t - 0.09) * 150) * 0.8 : 0)); }), 0.6); },
  * molly() { return firm(yield* guitar('molly', rng(S + 20))); },
  * garryowen() { return firm(yield* guitar('garryowen', rng(S + 21))); },
  * mcleod() { return firm(yield* guitar('mcleod', rng(S + 22))); },
  * bark() { const R = rng(S + 30), out = buf(0.5), A = new Reson(), B = new Reson(); A.set(720, 260); B.set(1500, 500); let ph = 0; for (const [t, d] of [[0.01, 0.12], [0.24, 0.15]]) for (let i = 0; i < len(d); i++) { const q = i / len(d); ph += (330 + 170 * Math.sin(q * 3.1) - q * 90) / RATE; if (ph >= 1) ph -= 1; const s = ((ph < 0.4 ? 1 : -0.66) + (R() - 0.5) * 0.9) * Math.sin(Math.PI * Math.min(1, q * 1.6 + 0.02) ** 0.6) ** 0.8; out[len(t) + i] += A.run(s) + B.run(s) * 0.6; } return peak(out, 0.8); },
  * quack() { const R = rng(S + 23), out = buf(0.62), A = new Reson(), K = new Reson(); A.set(980, 260); K.set(2100, 420); let ph = 0; for (const [t, d] of [[0.01, 0.17], [0.23, 0.14], [0.42, 0.12]]) for (let i = 0; i < len(d); i++) { const q = i / len(d); ph += (265 - q * 70) / RATE; if (ph >= 1) ph -= 1; const s = ((ph < 0.3 ? 1 : -0.43) + (R() - 0.5) * 0.5) * Math.sin(Math.PI * Math.min(1, q * 1.15 + 0.02)) ** 0.7; out[len(t) + i] += A.run(s) + K.run(s) * 0.5; } return peak(out, 0.8); },
  * deck() { return peak(yield* bells('deck')); },
};
/** A pub band: the guitar, a fiddle that plays the tune with it, and a bodhran for the beat. */
function* pub(name, R) {
  const T = TUNES[name], notes = melody(T.abc), g = yield* guitar(name, R), out = peak(g, 0.5); yield; const f = new Float32Array(out.length), A = new Reson(), B = new Reson(); A.set(480, 160); B.set(1500, 500); let ph = 0, env = 0, hz = 440;
  for (const [i, [at, l, n]] of notes.entries()) { const o = len(0.05 + at * T.beat), m = Math.min(f.length - o, len(l * T.beat)); if (m <= 0) break; const goal = HZ(n), strong = at % (T.bar / 2) === 0 ? 1 : 0.78; for (let k = 0; k < m; k++) { const t = k / RATE, up = k < m - 260 ? strong : 0.15; hz += (goal - hz) * 0.02; env += (up - env) * 0.012; ph += hz * (1 + Math.sin(TAU * 5.6 * t) * 0.004 * Math.min(1, t * 5)) / RATE; if (ph >= 1) ph -= 1; f[o + k] = (ph * 2 - 1) * env; } if (i % 6 === 0) yield; }
  const soft = low(f, 3400); yield; for (let i = 0; i < out.length; i++) { out[i] += (soft[i] * 0.4 + A.run(soft[i]) * 0.5 + B.run(soft[i]) * 0.35) * 0.3; } yield;
  const hit = (t, g, hz) => { const o = len(t), m = Math.min(out.length - o, len(0.22)); let p = 0; for (let k = 0; k < m; k++) { const q = k / RATE; p += hz * (1 + 0.7 * Math.exp(-q * 45)) / RATE; out[o + k] += (Math.sin(TAU * p) * Math.exp(-q * 17) + (R() * 2 - 1) * Math.exp(-q * 120) * 0.25) * g; } };
  for (let e = 0; e < notes.end; e++) { const s = (e - T.up + T.bar * 4) % T.bar, big = s === 0 || s === T.bar / 2; hit(0.05 + e * T.beat, big ? 0.4 : s % 2 ? 0.1 : 0.17, big ? 78 : 104); if (e % 8 === 0) yield; }
  const end = Math.min(out.length, len(0.05 + notes.end * T.beat)), y = out.slice(0, end), tail = out.length - end; for (let i = 0; i < Math.min(tail, len(0.4)); i++) y[i] += out[end + i] * (1 - i / len(0.4)); return firm(y); // the end runs into the beginning
}
/** A music box: thin steel tongues, slower towards the end when the spring runs down. */
function* comb(name, R) {
  const T = TUNES[name], notes = melody(T.abc), slow = e => { const q = Math.max(0, e / notes.end - 0.8) / 0.2; return e * T.beat + q * q * 2.6; }, sec = slow(notes.end) + 3, out = buf(sec), ding = (t, f, g) => { for (const [m, d, k] of [[1, 1.9, 1], [2.02, 0.9, 0.22], [5.4, 0.22, 0.16]]) tone(out, t, f * m, d, g * k, 0.0015); };
  for (const [i, [at, l, n]] of notes.entries()) { ding(0.3 + slow(at) + R() * 0.012, HZ(n + 24), at % (T.bar / 2) === 0 ? 0.5 : 0.38); if (i % 8 === 0) yield; }
  const c = T.chords.split(' '); for (let b = 0; b < c.length; b++) { const e = T.up + b * T.bar; [1, 2, 3].forEach((k, j) => { const s = e + j * 2; if (s < notes.end - 2) ding(0.3 + slow(s), HZ(CHORD[c[b]][k] + 24), 0.16); }); if (b % 4 === 0) yield; }
  return peak(out, 0.7);
}
/** Somebody hums a tune without opening the mouth: two verses of it, slowly, with small slides between the notes. */
function* mumble(name, bars, R) {
  const T = TUNES[name], beat = T.beat * 1.12, notes = melody(T.abc).filter(n => n[0] < T.up + bars * T.bar), sec = (T.up + bars * T.bar) * beat + 0.8, out = buf(sec), A = new Reson(), B = new Reson(); A.set(270, 90); B.set(1150, 260); let ph = 0, hz = HZ(notes[0][2] - 12), env = 0;
  for (const [i, [at, l, n]] of notes.entries()) { const o = len(0.1 + at * beat), m = Math.min(out.length - o, len(l * beat)), goal = HZ(n - 12) * (1 + (R() - 0.5) * 0.008); for (let k = 0; k < m; k++) { const t = k / RATE; hz += (goal - hz) * 0.0016; env += ((k < m - 900 ? 1 : 0.35) - env) * 0.0022; ph += hz * (1 + Math.sin(TAU * 5.1 * t) * 0.006 * Math.min(1, t * 2.5)) / RATE; if (ph >= 1) ph -= 1; const s = ((ph < 0.3 ? ph / 0.3 : (1 - ph) / 0.7) * 2 - 1 + (R() - 0.5) * 0.05) * env; out[o + k] = A.run(s) + B.run(s) * 0.1 + s * 0.3; } if (i % 4 === 0) yield; }
  return peak(low(out, 1500), 0.75);
}
/** A lullaby of the six notes of the whistle, hummed by a woman; made up for this game. Start, length, tone above C4, in eighths. */
const LULL = [[0, 2, 2], [2, 2, 9], [4, 2, 11], [6, 4, 9], [10, 2, 6], [12, 5, 2], [18, 2, 4], [20, 2, 6], [22, 2, 9], [24, 4, 11], [28, 2, 9], [30, 5, 6], [36, 2, 9], [38, 2, 11], [40, 2, 9], [42, 2, 6], [44, 4, 4], [48, 6, 2]];
function* lull(R) {
  const beat = 0.31, out = buf(55 * beat + 1), A = new Reson(), B = new Reson(); A.set(330, 100); B.set(1300, 280); let ph = 0, hz = HZ(2), env = 0;
  for (const [i, [at, l, n]] of LULL.entries()) { const o = len(0.1 + at * beat), m = Math.min(out.length - o, len(l * beat)), goal = HZ(n) * (1 + (R() - 0.5) * 0.007); for (let k = 0; k < m; k++) { const t = k / RATE; hz += (goal - hz) * 0.0013; env += ((k < m - 1400 ? 1 : 0.12) - env) * 0.0016; ph += hz * (1 + Math.sin(TAU * 5.3 * t) * 0.005 * Math.min(1, t * 2)) / RATE; if (ph >= 1) ph -= 1; const s = ((ph < 0.4 ? ph / 0.4 : (1 - ph) / 0.6) * 2 - 1 + (R() - 0.5) * 0.06) * env; out[o + k] = A.run(s) + B.run(s) * 0.08 + s * 0.22; } if (i % 3 === 0) yield; }
  return peak(low(out, 1400), 0.7);
}
export const LATE = { hum_west: () => lull(rng(S + 53)), hum_molly: () => mumble('molly', 8, rng(S + 51)), hum_deck: () => mumble('deck', 8, rng(S + 52)), box: () => comb('molly', rng(S + 44)), reel: () => pub('mcleod', rng(S + 24)), jig: () => pub('garryowen', rng(S + 25)) };
