// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Twenty golden shamrocks in quiet corners. Each tells one short fact about Dublin or Ireland (sources: evidence/door.md, iteration 44).
// The corner is looked for near a place of the map, always the same one: where most walls stand around.
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { rng } from './math.js';
import { egg } from './green.js';

/** near = a sight, or [x, z]; f = the fact; w = its new words. */
export const FACTS = [
  { near: 'hapenny', f: 'The name “Dublin” comes from the Irish words “dubh linn”. They mean “black pool”.', w: [['pool', 'Teich, Becken']] },
  { near: 'templebar', f: 'In 1742 people in Dublin were the first to hear Handel\'s “Messiah”. The concert was in Fishamble Street, near here.', w: [['to hear – heard', 'hören – hörte']] },
  { near: 'trinity', f: 'Bram Stoker, the man who wrote “Dracula”, was born in Dublin in 1847.', w: [['to be born', 'geboren werden']] },
  { near: 'kells', f: 'Dublin is a UNESCO City of Literature. Four Irish writers have won the Nobel Prize.', w: [['prize', 'Preis (den man gewinnt)']] },
  { near: 'oconnell', f: 'Letter boxes in Ireland are green. Some old ones were red before 1922 and still have the letters of a British king or queen.', w: [['letter box', 'Briefkasten']] },
  { near: 'gpo', f: 'In Irish, Dublin is called “Baile Átha Cliath”. You can read it on street signs and buses.', w: [['street sign', 'Straßenschild']] },
  { near: 'spire', f: 'People in Ireland drive on the left. So look right first before you cross the street!', w: [['to cross', 'überqueren']] },
  { near: 'castle', f: 'The Vikings built a town here more than 1,000 years ago. The black pool was where the castle gardens are now.', w: [['Viking', 'Wikinger/in']] },
  { near: 'patricks', f: 'Jonathan Swift wrote “Gulliver\'s Travels”. He worked at St Patrick\'s Cathedral for more than 30 years.', w: [['cathedral', 'Kathedrale, Dom']] },
  { near: 'guinness', f: 'The harp is the symbol of Ireland. You can see it on Irish euro coins.', w: [['harp', 'Harfe'], ['coin', 'Münze']] },
  { near: 'croke', f: 'Hurling is one of the oldest field games in the world. Women play it, too. Their game is called camogie.', w: [['field game', 'Feldspiel']] },
  { near: 'fortyfoot', f: 'There are no wild snakes in Ireland. The island was too cold for them after the Ice Age.', w: [['snake', 'Schlange'], ['Ice Age', 'Eiszeit']] },
  { near: 'molly', f: 'A statue of the rock singer Phil Lynott stands in a side street near Grafton Street. His band was Thin Lizzy.', w: [['side street', 'Seitenstraße']] },
  { near: 'green', f: 'St Patrick\'s Day is on 17 March. Many people wear green, and there is a big parade in Dublin.', w: [['parade', 'Umzug']] },
  { near: 'famine', f: 'The Samuel Beckett Bridge looks like a harp that lies on its side. It opened in 2009.', w: [['to lie on its side', 'auf der Seite liegen']] },
  { near: [-767, -30], f: 'Dublin Zoo opened in 1831. It is one of the oldest zoos in the world.', w: [['zoo', 'Zoo, Tierpark']] },
  { near: [-560, 60], f: 'Wild deer live in Phoenix Park, and the President of Ireland lives there, too.', w: [['deer', 'Hirsch, Reh']] },
  { near: [196, 262], f: 'Oscar Wilde was born near here in 1854. In Merrion Square his statue sits on a big stone and smiles.', w: [['stone', 'Stein']] },
  { near: [138, 440], f: 'Halloween began long ago in Ireland and Scotland. The old festival was called Samhain. You say it like “sow-in”.', w: [['festival', 'Fest']] },
  { near: [-64, -268], f: 'The band U2 comes from Dublin. The four musicians met at school in 1976.', w: [['to meet – met', 'treffen – traf']] },
];

export class Clovers {
  constructor({ r, grid, W, sound }) {
    this.sound = sound; this.total = FACTS.length; this.model = new Float32Array(16); this.model[15] = 1; this.t = 0;
    const leaf = (gold, dark) => { const b = new Builder(); b.at(0, 0);
    for (let i = 0; i < 3; i++) { const a = i * 2.0944 + Math.PI / 2, x = Math.cos(a), y = Math.sin(a), s = [-y, x]; for (const k of [-1, 1]) egg(b, [x * 0.165 + s[0] * k * 0.05, 0.12 + y * 0.165 + s[1] * k * 0.05, 0], [0.082, 0.082, 0.03], gold, L.white, 9, 6); for (const [d, q] of [[0.11, 0.078], [0.06, 0.05], [0.02, 0.035]]) egg(b, [x * d, 0.12 + y * d, 0], [q, q, 0.028], gold, L.white, 6, 4); }
    for (let i = 0; i < 5; i++) egg(b, [Math.sin(i * 0.5) * 0.03, 0.06 - i * 0.055, 0], [0.018, 0.04, 0.018], dark, L.white, 5, 4); return b.finish(r)[0]; };
    this.mesh = leaf(C('#e09412', 0.9), C('#8f5f0c', 0.9)); this.lit = leaf(C('#ffb52e', 1), C('#c98a1a', 1)); // the second one shines by itself, for the lights at the Spire (js/photo.js)
    const R = rng(4711), taken = []; this.at = FACTS.map(q => { const st = Array.isArray(q.near) ? q.near : W.stations.find(s => s.id === q.near).pos; let best = null, top = -1e9;
      for (let i = 0; i < 260; i++) { const a = R() * 6.2832, d = 13 + R() * 26, x = st[0] + Math.cos(a) * d, z = st[1] + Math.sin(a) * d; if (!grid.canStand(x, z, 0.4) || taken.some(t => Math.hypot(t[0] - x, t[1] - z) < 25)) continue; let v = grid.ground(x, z) >= 0.08 ? 3 : 0; for (let k = 0; k < 12; k++) for (const s of [1.1, 2.2]) if (!grid.walkable(x + Math.cos(k * 0.5236) * s, z + Math.sin(k * 0.5236) * s)) v++; if (v > top) { top = v; best = [x, z]; } }
      if (!best) best = grid.nearestWalkable(st[0] + 9, st[1] + 9, 20); taken.push(best); return [best[0], grid.ground(...best), best[1]]; });
  }
  bind(ui) { this.ui = ui; }
  has(i) { return !!this.ui.S().clovers?.[i]; }
  count() { return Object.keys(this.ui.S().clovers || {}).length; }
  found() { return FACTS.filter((f, i) => this.has(i)).map(q => q.f); }
  nearest() { const p = this.ui.pos(); let best = null; this.at.forEach((a, i) => { if (this.has(i)) return; const d = Math.hypot(a[0] - p[0], a[2] - p[2]) + (a[0] > 360 !== p[0] > 360 ? 1e4 : 0); if (!best || d < best.d) best = { i, d }; }); return best; }
  /** Picks up what the player walks through. */
  update(dt, p) {
    this.t += dt; if (this.ui.busy()) return; if (this.t > (this.look || 0)) { this.look = this.t + 1; if (this.nearest()?.d < this.ui.tune.voice_near) this.ui.warm('facts'); } const i = this.at.findIndex((a, k) => !this.has(k) && Math.hypot(a[0] - p[0], a[2] - p[2]) < 1.1); if (i < 0) return;
    const S = this.ui.S(), q = FACTS[i], { tune, esc } = this.ui; (S.clovers = S.clovers || {})[i] = 1; if (S.target === 'clover:' + i) S.target = null; this.ui.addPoints(tune.points_clover); this.sound.play('found', 0.7);
    this.ui.openModal(`${this.ui.head('🍀', 'A golden shamrock!', `${this.count()} of ${this.total} found · +${tune.points_clover} points`)}<div class="body">${this.ui.sayRow(true)}<div class="txt"><p style="font-size:20px;font-weight:700">${esc(q.f)}</p></div><div class="facts"><b>🔤 Words</b><ul>${q.w.map(([e, d]) => `<li>${esc(e)} = ${esc(d)}</li>`).join('')}</ul></div><div class="btnrow"><button class="btn" data-close>${this.count() === this.total ? 'I have found them all! 🎉' : 'Good to know!'}</button></div></div>`, c => this.ui.bindSay(c, '.txt p', 'f'));
  }
  draw(r, eye) { const m = this.model, a = this.t * 1.6, s = Math.sin(a), c = Math.cos(a); this.at.forEach((p, i) => { if (this.has(i) || Math.hypot(p[0] - eye[0], p[2] - eye[2]) > 70) return; const k = 1.5; m[0] = c * k; m[2] = -s * k; m[5] = k; m[8] = s * k; m[10] = c * k; m[12] = p[0]; m[13] = p[1] + 0.85 + Math.sin(this.t * 2 + i) * 0.08; m[14] = p[2]; r.drawMesh(this.mesh, m); }); }
}
