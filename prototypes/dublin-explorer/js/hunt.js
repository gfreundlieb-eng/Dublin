// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Team scavenger hunt: two teams, eight clues, ten minutes. Everybody in the same world can join. There is no server: each
// player sends the number of the hunt, the team and what the team has found with the own position (js/multi.js); everyone
// puts the finds of a team together. Players can only send ready-made sentences, never free text. Works alone, too.
import { rng } from './math.js';

const CLUES = [
  ['hapenny', 'It is white, it is made of iron, and long ago you had to pay to cross it.', 'cross = überqueren'], ['templebar', 'Red house, green plants, loud music: everybody takes a photo of this pub.', 'plants = Pflanzen'],
  ['trinity', 'Students have walked through this gate since 1592.', 'gate = Tor'], ['kells', 'A very old book lives here. Monks painted its pictures.', 'monks = Mönche'], ['oconnell', 'He stands above the street, and four women with wings sit under him.', 'wings = Flügel'],
  ['gpo', 'You can send a letter here. In 1916 it was the centre of a rebellion.', 'rebellion = Aufstand'], ['spire', 'It is 120 metres high and as thin as a needle.', 'needle = Nadel'], ['castle', 'For 700 years the British ruled Ireland from this place.', 'ruled = regierten'],
  ['patricks', "The man who wrote “Gulliver's Travels” worked in this church.", 'church = Kirche'], ['molly', 'She sells fish, but nobody can eat it. She never says a word.', 'sells = verkauft'], ['green', 'Swans, ducks and a lake in the middle of the city.', 'swans = Schwäne'], ['centre', 'It is white, made of glass and iron, and people say it looks like a wedding cake.', 'wedding cake = Hochzeitstorte'], ['fourcourts', 'Judges work under this green dome.', 'judges = Richter'], ['famine', 'Thin, sad people of bronze walk to a ship.', 'thin = dünn'], ["christ", "A Viking king began this church. A cat and a rat sleep under it for ever.", "for ever = für immer"], ["wilde", "I lie on a big stone, wear a green jacket and smile. I wrote “The Happy Prince”.", "to lie = liegen"], ["custom", "I am long and white and have a green dome. Ships paid money here.", "dome = Kuppel"], ["beckett", "I look like a harp, but I make no music. People walk over me.", "harp = Harfe"], ["barracks", "Soldiers walked under my arches for almost 300 years. Now you can visit me and look at old things.", "arches = Bögen"], ["joyce", "I am an old brick house near a white bridge. A famous story about a winter party takes place in my rooms.", "brick = Ziegelstein"], ["garden", "I am a quiet place with water like a cross. Four children become swans here.", "swans = Schwäne"], ["emmet", "I look like a temple. My tower is short. A young hero died in the street in front of me.", "hero = Held"], ["camino", "My sign is a yellow shell, but I am far away from the beach. People get a passport here.", "shell = Muschel"], ["kilmainham", "Five snakes in chains are over my door. People wanted to get out of me. Today visitors want to come in.", "snakes = Schlangen"],
];
export const PHRASES = ["I'm on my way to number {n}!", 'Where are you?', "Let's split up!", "I can't find it. Can you help me?", 'Well done, team!', 'Hurry up! There is not much time left.'];
const N = 8, ALL = 255, TEAM = [{ icon: '🟢', name: 'Green team' }, { icon: '🟠', name: 'Orange team' }], count = b => { let n = 0; for (; b; b >>= 1) n += b & 1; return n; }, clock = t => `${Math.floor(Math.max(0, t) / 60)}:${String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')}`;
/** The eight clues of a hunt, the same for everyone with the same number. */
export const cluesOf = seed => { const R = rng(seed * 7 + 3), l = CLUES.map(c => [R(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]); return l.slice(0, N); };
/** What another page sent, checked: { seed, team, bits, left, phrase, no, n }, or null. */
export function readHunt(h) { if (!Array.isArray(h) || h.length !== 7 || !h.every(Number.isInteger)) return null; const [seed, team, bits, left, phrase, no, n] = h; return seed >= 1000 && seed <= 9999 && (team === 0 || team === 1) && bits >= 0 && bits <= ALL && left >= 0 && left <= 3600 && phrase >= 0 && phrase < PHRASES.length && no >= 0 && no <= N && n >= 0 && n < 1e6 ? { seed, team, bits, left, phrase, no, n } : null; }

export class Hunt {
  /** ui: helpers of game.js, el = the bar, multi, place(id) = [x, z], bubble(ch, text), check(id) = { q, a, correct }. */
  constructor(ui) { this.ui = ui; this.on = null; this.heard = new Map(); this.wait = 0; this.drawT = 0; ui.el.onclick = () => this.open(); }
  get peers() { return this.ui.multi()?.hunters || []; }
  /** Hunts of other players that are still running: number -> { seed, left, teams: [names, names] }. */
  others() { const m = new Map(); for (const { name, h } of this.peers) { if (h.left < 5) continue; const o = m.get(h.seed) || { seed: h.seed, left: 0, teams: [[], []] }; o.left = Math.max(o.left, h.left); o.teams[h.team].push(name); m.set(h.seed, o); } return [...m.values()]; }
  begin(seed, team, left) { this.on = { seed, team, bits: [0, 0], left, clues: cluesOf(seed), phrase: 0, no: 0, n: 0, mine: 0, alone: true }; this.heard.clear(); this.send(); this.ui.closeModal(); this.ui.sound.play('found', 0.6); this.ui.toast(`${TEAM[team].icon} The hunt starts! Tap the bar on the left to read the clues.`, 4500); this.draw(); }
  send() { const h = this.on, m = this.ui.multi(); if (m) m.hunt = h ? [h.seed, h.team, h.bits[h.team], Math.ceil(h.left / 15) * 15, h.phrase, h.no, h.n] : null; }
  stop() { this.on = null; this.send(); this.draw(); }
  update(dt) {
    const h = this.on; if (!h) return; this.wait = Math.max(0, this.wait - dt); h.left -= dt; let fresh = false;
    for (const { peer, name, ch, h: o } of this.peers) {
      if (o.seed !== h.seed) continue; h.alone = false; const was = h.bits[o.team]; h.bits[o.team] |= o.bits; if (h.bits[o.team] !== was) { fresh = true; this.ui.toast(o.team === h.team ? `${TEAM[o.team].icon} ${name} has found one. ${count(h.bits[o.team])} of ${N}!` : `${TEAM[o.team].icon} The other team has ${count(h.bits[o.team])} of ${N}!`); }
      const said = this.heard.get(peer) ?? o.n; this.heard.set(peer, o.n); if (o.n > said) { const t = this.line(o.phrase, o.no); if (ch) this.ui.bubble(ch, t); if (o.team === h.team) this.ui.toast(`💬 ${name}: ${t}`, 3500); }
    }
    if (h.bits[h.team] === ALL || h.bits[1 - h.team] === ALL || h.left <= 0) return this.end();
    this.drawT -= dt; if (fresh || this.drawT <= 0) { this.drawT = 0.5; this.send(); this.draw(); }
  }
  line(k, no) { return PHRASES[k].replace('{n}', no || 1); }
  draw() { const { el, esc } = this.ui, h = this.on; el.classList.toggle('hide', !h); document.body.classList.toggle('hunting', !!h); if (!h) return; const html = `<b>${TEAM[h.team].icon} ${count(h.bits[h.team])}/${N}</b>${h.alone ? '' : `<span>${TEAM[1 - h.team].icon} ${count(h.bits[1 - h.team])}/${N}</span>`}<span class="${h.left < 60 ? 'red' : ''}">⏱ ${clock(h.left)}</span><i>Clues ▸</i>`; if (html !== this.was) el.innerHTML = this.was = html; }
  /** The clue whose place the player has reached, or -1. */
  near(p) { const h = this.on; if (!h || this.wait > 0) return -1; return h.clues.findIndex(([id], i) => { if (h.bits[h.team] >> i & 1) return false; const q = this.ui.place(id); return q && Math.hypot(q[0] - p[0], q[1] - p[2]) < 6; }); }
  open() {
    const { openModal, head, esc, easy, tune, closeModal } = this.ui, h = this.on;
    if (!h) {
      const l = this.others(), online = this.ui.multi()?.online || 1;
      return openModal(`${head('🔎', 'Team scavenger hunt', 'Two teams, eight clues, ten minutes')}<div class="body"><p>Read the clues, find the places and answer one question there. Everybody in your team helps: what one player finds counts for all!</p>
        ${l.map((o, k) => `<div class="note"><h3>🏁 A hunt is running (${clock(o.left)} left)</h3>${TEAM.map((t, i) => `<p style="margin:4px 0">${t.icon} ${t.name}: ${o.teams[i].map(esc).join(', ') || 'nobody yet'}</p>`).join('')}<div class="btnrow">${TEAM.map((t, i) => `<button class="btn" data-j="${k},${i}">${t.icon} Join the ${t.name.toLowerCase()}</button>`).join('')}</div></div>`).join('')}
        <p class="small">${online > 1 ? `${online} players are here now.` : 'You are alone at the moment, so you play against the clock. When others open the game at the same time, they can join you here.'}</p>
        <div class="btnrow"><button class="btn ${l.length ? 'sec' : ''}" id="huS">🟢 Start a new hunt</button><button class="btn sec" data-close>Not now</button></div></div>`, c => { c.querySelector('#huS').onclick = () => this.begin(1000 + Math.floor(Date.now() / 1000) % 9000, 0, tune.hunt_minutes * 60); c.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { const [k, t] = b.dataset.j.split(',').map(Number); this.begin(l[k].seed, t, l[k].left); }); });
    }
    const mine = h.bits[h.team], left = h.clues.findIndex((_, i) => !(mine >> i & 1));
    openModal(`${head('🔎', `${TEAM[h.team].name}: ${count(mine)} of ${N}`, `${clock(h.left)} left`)}<div class="body"><ol class="clue">${h.clues.map(([, t, de], i) => `<li class="${mine >> i & 1 ? 'got' : ''}">${mine >> i & 1 ? '✓ ' : ''}${esc(t)}${easy() ? ` <span class="de">(${esc(de)})</span>` : ''}</li>`).join('')}</ol>
      ${h.alone ? '' : `<h3 style="margin:14px 0 6px">💬 Tell your team</h3><div class="phr">${PHRASES.map((_, k) => `<button data-p="${k}">${esc(k ? this.line(k) : "I'm on my way to number …")}</button>`).join('')}</div><div class="phr hide" id="huN">${h.clues.map((_, i) => `<button data-n="${i + 1}">${i + 1}</button>`).join('')}</div>`}
      <div class="btnrow"><button class="btn" data-close>Go on</button><button class="btn sec" id="huX">Leave the hunt</button></div></div>`, c => {
      const tell = (k, no) => { h.phrase = k; h.no = no; h.n++; this.send(); closeModal(); this.ui.toast(`💬 You: ${this.line(k, no)}`); };
      c.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const k = +b.dataset.p; if (k) return tell(k, 0); c.querySelector('#huN').classList.remove('hide'); }); c.querySelectorAll('[data-n]').forEach(b => b.onclick = () => tell(0, +b.dataset.n));
      c.querySelector('#huX').onclick = () => { this.stop(); closeModal(); };
    });
  }
  /** At the place: one question; a wrong answer costs time. */
  ask(i) {
    const { openModal, head, esc, answers, check, sound, addPoints, tune, save, did, toast } = this.ui, h = this.on, [id, t] = h.clues[i], q = check(id);
    openModal(`${head('🔎', `Number ${i + 1}: you are here!`, t)}<div class="body"><div class="q"><h3>${esc(q.q)}</h3><div class="ans">${answers(q.a, q.q + h.seed)}</div><div class="fb" aria-live="polite"></div></div><p class="small">Not sure? The green board next to you knows the answer.</p><div class="btnrow"><button class="btn sec" data-close>Back to the city</button></div></div>`, c => {
      let over = false; c.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over || this.on !== h) return; over = true; if (+b.dataset.i !== q.correct) { this.wait = tune.hunt_wait; sound.play('wrong', 0.6); b.classList.add('no'); c.querySelector('.fb').textContent = `✗ No. Read the board, then try again in ${tune.hunt_wait} seconds.`; return; }
        b.classList.add('ok'); h.bits[h.team] |= 1 << i; h.mine++; addPoints(tune.points_hunt); did('hunt'); sound.play('found', 0.7); this.send(); this.draw(); save(); c.querySelector('.fb').textContent = `✓ Correct! +${tune.points_hunt} points for you, one more for your team.`; c.querySelector('[data-close].btn').textContent = 'Go on ➜'; });
    });
  }
  end() {
    const { S, openModal, head, esc, addPoints, tune, save, sound, cheer } = this.ui, h = this.on, a = count(h.bits[h.team]), b = count(h.bits[1 - h.team]), won = h.alone ? a === N : a > b, s = S(); s.hunts = s.hunts || { n: 0, won: 0, best: 0 }; s.hunts.n++; if (won) { s.hunts.won++; addPoints(tune.points_hunt * 3); } s.hunts.best = Math.max(s.hunts.best, a); save(); const spent = Math.round(tune.hunt_minutes * 60 - h.left);
    // the others still have to see our last find: it is sent for a moment longer
    this.on = null; this.draw(); clearTimeout(this.bye); this.bye = setTimeout(() => { if (!this.on) this.send(); }, 6000); const m = this.ui.multi(); if (m) m.hunt = [h.seed, h.team, h.bits[h.team], 0, h.phrase, h.no, h.n];
    sound.play(won ? 'found' : 'land', 0.7); if (won) cheer('🔎', h.alone ? 'All clues solved!' : 'Your team has won!', `${a} of ${N} places`);
    openModal(`${head('🏁', h.alone ? 'The hunt is over' : won ? 'Your team has won!' : a === b ? "It's a draw!" : 'The other team has won', `You found ${h.mine} yourself`)}<div class="body"><div class="grid3"><div><b>${TEAM[h.team].icon} ${a}</b>your team</div>${h.alone ? '' : `<div><b>${TEAM[1 - h.team].icon} ${b}</b>other team</div>`}<div><b>${clock(spent)}</b>time</div></div>${won ? `<div class="stamp">+${tune.points_hunt * 3} points</div>` : ''}
      <h3 style="margin:14px 0 6px">The places</h3><ol class="clue">${h.clues.map(([id, t]) => `<li>${esc(t)} <b>${esc(this.ui.title(id))}</b></li>`).join('')}</ol><div class="btnrow"><button class="btn" id="huA">Another hunt</button><button class="btn sec" data-close>Back to the city</button></div></div>`, c => { c.querySelector('#huA').onclick = () => this.open(); });
  }
}
