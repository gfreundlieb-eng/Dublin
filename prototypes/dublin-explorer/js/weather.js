// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Time of day and weather: the scenes follow the clock of the day (js/purse.js), or the player keeps one (S.sky). A scene puts
// its own values in place of those in config.js and may bring its own light. The day turns slowly: colours, sun, fog, rain and windows move from one scene to the next, without a black page.
import { lightOf, mixLight } from './evening.js';

/** over: values used instead of config.js; light: a table of evening.js; tell: what people say about it, with the German words. */
export const SCENES = {
  rain: { icon: '🌧️', name: 'Rainy evening', over: {}, tell: ['It has started to rain again. Take an umbrella!', 'an umbrella = ein Regenschirm'] },
  dusk: { icon: '🌇', name: 'Dry evening', over: { rain: 0, wet_ground: 0.6 }, tell: ["It has stopped raining! The sky is clearing up.", 'to clear up = aufklaren'] },
  night: { icon: '🌙', name: 'Clear night', light: 'night', over: { rain: 0, wet_ground: 0.6, mist_mood: 0, photo_sky: 0, lamp_glow: 0.95 }, tell: ["It's getting dark. Can you see the stars?", "it's getting dark = es wird dunkel"] },
  mist: { icon: '🌫️', name: 'Misty morning', light: 'morning', over: { rain: 0, wet_ground: 0.5, mist_mood: 0, photo_sky: 0, lamp_glow: 0.35, soft_glow: 0.2 }, tell: ["Good morning! It's so misty that you can hardly see the river.", 'misty = neblig, hardly = kaum'] },
  day: { icon: '🌤️', name: 'Sunny day', light: 'day', over: { evening: 0, rain: 0, wet_ground: 0, lamp_glow: 0, soft_glow: 0, dark_edges: 0, mist_mood: 0 }, tell: ["What a lovely day! It's sunny and quite mild.", 'mild = mild, quite = ziemlich'] },
  storm: { icon: '⛈️', name: 'Heavy rain', light: 'storm', over: { rain: 2.6, wet_ground: 1.3, mist_mood: 0, photo_sky: 0.25 }, tell: ["It's bucketing down! That's what the Irish say when it rains cats and dogs.", "it's bucketing down = es schüttet"] },
};
/** In how many windows there is light: when the scene begins, and later. One after the other they are switched on, or off. */
const HOME = { rain: [0.27, 0.5], dusk: [0.4, 0.6], night: [0.66, 0.42], mist: [0.2, 0.08], day: [0, 0], storm: [0.42, 0.62] };
const DRY = ['The evening stays dry, and the sky is clear.', 'to stay dry = trocken bleiben'];
const ROUND = ['rain', 'dusk', 'night', 'mist', 'day', 'storm'];

const KEYS = [...new Set(Object.values(SCENES).flatMap(s => Object.keys(s.over)))], mix = (a, b, k) => a + (b - a) * k;

export class Weather {
  /** ui: S(), save(), toast(), tune, base(name) = a value of config.js, plan() = { key: part of the day, scene }, lights(), easy(). */
  constructor(ui) { this.ui = ui; this.now = 'rain'; this.old = null; this.k = 1; this.lit = 0; this.force = null; this.light = {}; }
  get mode() { return this.ui.S().sky || 'auto'; }
  get label() { const s = SCENES[this.now]; return this.mode === 'auto' ? `by the clock – now ${s.icon} ${s.name.toLowerCase()}` : `always ${s.icon} ${s.name.toLowerCase()}`; }
  /** How far the change has come, 0 to 1, slower at both ends. */
  get far() { const k = this.old ? this.k : 1; return k * k * (3 - 2 * k); }
  /** A value of scene k, or that of config.js. */
  own(k, name) { return SCENES[k].over[name] ?? this.ui.base(name); }
  /** What a scene puts in place of config.js now; undefined = nothing. */
  value(name) { if (!this.old) return SCENES[this.now].over[name]; if (name === 'rain') return mix(this.old.over.rain, this.own(this.now, 'rain'), Math.min(1, this.k / this.ui.tune.rain_turn)); return name in this.old.over ? mix(this.old.over[name], this.own(this.now, name), this.far) : undefined; }
  lamp(k) { return lightOf(SCENES[k].light, this.own(k, 'mist_mood')); }
  /** Sun, sky, fog and ground for the city. */
  get env() { const to = this.lamp(this.now); return this.old ? mixLight(this.old.env, to, this.far, this.light) : to; }
  /** The photographed sky: how much, the one at dusk?, where its sun stands. The old one fades, then the new one comes. */
  get photo() { const to = { on: this.own(this.now, 'photo_sky'), dusk: this.own(this.now, 'evening') > 0, sun: this.lamp(this.now).sun }, o = this.old?.photo, k = this.far; if (!o || o.dusk === to.dusk && o.sun[0] === to.sun[0]) return o ? { ...to, on: mix(o.on, to.on, k) } : to; return k < 0.5 ? { ...o, on: o.on * (1 - 2 * k) } : { ...to, on: to.on * (2 * k - 1) }; }
  /** Straight to a scene. */
  set(k) { this.now = k; this.old = null; this.k = 1; this.lit = 0; }
  /** Slowly to a scene, in so many seconds; tell = say it. */
  to(k, tell = false, seconds = this.ui.tune.sky_quick) {
    if (k === this.now) return; const env = this.env, old = { over: Object.fromEntries(KEYS.map(n => [n, this.value(n) ?? this.ui.base(n)])), env: mixLight(env, env, 0), photo: { ...this.photo, sun: [...this.photo.sun] }, home: this.home };
    this.set(k); if (seconds > 0) { this.old = old; this.k = 0; this.seconds = seconds; } this.news = null; if (!tell) return;
    const wet = old.over.rain > 0, [en, de] = k === 'dusk' && !wet ? DRY : SCENES[k].tell, T = this.ui.tune; this.news = { at: !this.old ? 0 : wet !== this.own(k, 'rain') > 0 ? T.rain_turn : k === 'day' ? 0.5 : 0, text: `${SCENES[k].icon} ${tell === true ? '' : tell + ' '}${en}${this.ui.easy() ? ` (${de})` : ''}` }; // said when one can see it, not when it begins
  }
  /** What it should be now: a festival first, then the player's choice, then the round. */
  want() { return this.force || (this.mode === 'auto' ? this.ui.plan().scene : this.mode); }
  /** The part of the windows that are lit now. */
  get home() { const [a, b] = HOME[this.now], k = Math.min(1, this.lit / (this.ui.lights() * 60)), to = mix(a, b, k); return this.old ? mix(this.old.home, to, this.far) : to; }
  /** At once: after a night, a journey, or when the game starts. Out in the street some hours go by in a few seconds (soon). */
  start(soon = false) { this.slot = this.ui.plan().key; const k = this.want(); if (k !== this.now) soon ? this.to(k) : this.set(k); else if (!soon) this.old = null; }
  /** quiet = nobody reads or rides, so a change may begin. */
  update(dt, quiet) {
    this.lit += dt; if (this.old && (this.k += dt / this.seconds) >= 1) { this.old = null; this.k = 1; } if (!quiet) return; if (this.news && this.k >= this.news.at) { this.ui.toast(this.news.text); this.news = null; } const p = this.ui.plan(), auto = !this.force && this.mode === 'auto';
    if (auto) { if (p.key === this.slot) return; this.slot = p.key; if (p.scene === this.now) return void (p.say && this.ui.toast(`🕰️ ${p.say}`)); return this.to(p.scene, p.say || true, this.ui.tune.sky_change); } this.slot = null; // between two parts of the day a scene may be changed from outside, as for the shooting star
    const k = this.want(); if (k !== this.now) this.to(k); }
  /** The next choice of the button in the menu. */
  step() { const all = ['auto', ...ROUND], s = this.ui.S(); s.sky = all[(all.indexOf(this.mode) + 1) % all.length]; this.ui.save(); this.force = null; if (s.sky !== 'auto') this.set(s.sky); }
}
