// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Time of day and weather: the scenes follow the clock of the day (js/purse.js), or the player keeps one (S.sky). A scene puts
// its own values in place of those in config.js and may bring its own light. Every change is told in English.
import { setLight } from './evening.js';

/** over: values used instead of config.js; light: a table of evening.js; tell: what people say about it, with the German words. */
export const SCENES = {
  rain: { icon: '🌧️', name: 'Rainy evening', over: {}, tell: ['It has started to rain again. Take an umbrella!', 'an umbrella = ein Regenschirm'] },
  dusk: { icon: '🌇', name: 'Dry evening', over: { rain: 0, wet_ground: 0.6 }, tell: ["It has stopped raining! The sky is clearing up.", 'to clear up = aufklaren'] },
  night: { icon: '🌙', name: 'Clear night', light: 'night', over: { rain: 0, wet_ground: 0.6, mist_mood: 0, photo_sky: 0, lamp_glow: 0.95 }, tell: ["It's getting dark. Can you see the stars?", "it's getting dark = es wird dunkel"] },
  mist: { icon: '🌫️', name: 'Misty morning', light: 'morning', over: { rain: 0, wet_ground: 0.5, mist_mood: 0, photo_sky: 0, lamp_glow: 0.35, soft_glow: 0.2 }, tell: ["Good morning! It's so misty that you can hardly see the river.", 'misty = neblig, hardly = kaum'] },
  day: { icon: '🌤️', name: 'Sunny day', light: 'day', over: { evening: 0, rain: 0 }, tell: ["What a lovely day! It's sunny and quite mild.", 'mild = mild, quite = ziemlich'] },
  storm: { icon: '⛈️', name: 'Heavy rain', light: 'storm', over: { rain: 2.6, wet_ground: 1.3, mist_mood: 0, photo_sky: 0.25 }, tell: ["It's bucketing down! That's what the Irish say when it rains cats and dogs.", "it's bucketing down = es schüttet"] },
};
/** In how many windows there is light: when the scene begins, and later. One after the other they are switched on, or off. */
const HOME = { rain: [0.27, 0.5], dusk: [0.4, 0.6], night: [0.66, 0.42], mist: [0.2, 0.08], day: [0, 0], storm: [0.42, 0.62] };
const ROUND = ['rain', 'dusk', 'night', 'mist', 'day', 'storm'];

export class Weather {
  /** ui: S(), save(), toast(), plan() = { key: part of the day, scene }, inside() = in a room, fade = the black page. */
  constructor(ui) { this.ui = ui; this.now = 'rain'; this.over = SCENES.rain.over; this.t = 0; this.force = null; }
  get mode() { return this.ui.S().sky || 'auto'; }
  get label() { const s = SCENES[this.now]; return this.mode === 'auto' ? `by the clock – now ${s.icon} ${s.name.toLowerCase()}` : `always ${s.icon} ${s.name.toLowerCase()}`; }
  /** Straight to a scene. */
  set(k) { const s = SCENES[k]; this.now = k; this.over = s.over; this.t = 0; this.lit = 0; setLight(s.light || null); }
  /** To a scene behind a short black page; tell = say it. */
  to(k, tell = false) { if (k === this.now) return; const f = this.ui.fade; f.style.transition = 'opacity .5s'; f.classList.add('on'); clearTimeout(this.wait); this.wait = setTimeout(() => { this.set(k); f.style.transition = ''; f.classList.remove('on'); const [en, de] = SCENES[k].tell; if (tell) this.ui.toast(`${SCENES[k].icon} ${tell === true ? '' : tell + ' '}${en}${this.ui.easy() ? ` (${de})` : ''}`); }, 520); }
  /** What it should be now: a festival first, then the player's choice, then the round. */
  want() { return this.force || (this.mode === 'auto' ? this.ui.plan().scene : this.mode); }
  /** The part of the windows that are lit now. */
  get home() { const [a, b] = HOME[this.now], k = Math.min(1, (this.lit || 0) / (this.ui.lights() * 60)); return a + (b - a) * k; }
  /** At once, without the black page: after a night, a journey, or when the game starts. */
  start() { this.slot = this.ui.plan().key; const k = this.want(); if (k !== this.now) this.set(k); }
  /** quiet = nobody reads or rides, so it may change. */
  update(dt, quiet) { this.lit = (this.lit || 0) + dt; if (!quiet) return; const p = this.ui.plan(), auto = !this.force && this.mode === 'auto';
    if (auto) { if (p.key === this.slot) return; this.slot = p.key; if (p.scene === this.now) return void (p.say && this.ui.toast(`🕰️ ${p.say}`)); return this.to(p.scene, p.say || true); } this.slot = null; // between two parts of the day a scene may be changed from outside, as for the shooting star
    const k = this.want(); if (k !== this.now) { this.t = 0; if (!this.busy) { this.busy = true; this.to(k); setTimeout(() => this.busy = false, 900); } } }
  /** The next choice of the button in the menu. */
  step() { const all = ['auto', ...ROUND], s = this.ui.S(); s.sky = all[(all.indexOf(this.mode) + 1) % all.length]; this.ui.save(); this.force = null; if (s.sky !== 'auto') this.set(s.sky); }
}
