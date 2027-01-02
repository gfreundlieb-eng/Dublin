// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// The passport: a stamp for each sight, badges, ranks that unlock something, and three small tasks a day.
// Everything is worked out from the saved game; S.badges and S.rank only remember what has been celebrated.
import { rng } from './math.js';
import { SIGHTS } from './content.js';

export const RANKS = [
  { at: 0, icon: '🧳', name: 'Tourist', gives: '' },
  { at: 80, icon: '👋', name: 'Visitor', gives: 'You can wave and dance in the street (😀 button).' },
  { at: 200, icon: '🧭', name: 'Explorer', gives: 'An arrow can lead you to the nearest golden shamrock.' },
  { at: 400, icon: '👟', name: 'City walker', gives: 'You sprint faster.' },
  { at: 700, icon: '🏘️', name: 'Local', gives: 'You jump higher.' },
  { at: 1100, icon: '👑', name: 'True Dubliner', gives: 'A golden star stands in front of your name for other players.' },
  { at: 1700, icon: '🎩', name: 'Lord Mayor', gives: 'You never pay for a rented bike again.' },
  { at: 2400, icon: '🌈', name: 'Legend of Dublin', gives: 'You get €10 more pocket money every day.' },
];
/** Badges: [id, icon, name, what to do, (n) => done]. n = the numbers from game.js. */
export const BADGES = [
  ['first', '👣', 'First steps', 'Find your first sight', n => n.sights >= 1], ['eight', '🔭', 'Sightseer', 'Find 8 sights', n => n.sights >= 8], ['all', '🏛️', 'I saw it all', 'Find all sights', n => n.sights >= n.allSights],
  ['mission', '🎒', 'Good friend', "Find Sophie's backpack", n => n.mission], ['tourists', '🤝', 'Helping hand', 'Help all the tourists', n => n.tourists >= n.allTourists], ['talk', '💬', 'Small talk', 'Finish 3 everyday talks', n => n.chats >= 3],
  ['pubs', '🍀', 'Pub spotter', 'Spot all nine pubs', n => n.pubs >= 9], ['small', '🔵', 'Sharp eyes', 'Find all the little places', n => n.small >= n.allSmall], ['camino', '🐚', 'Pilgrim', 'Fill your pilgrim passport in Thomas Street', n => n.way >= 5], ['guide', '⛴️', 'Voice of the Liffey', 'Answer all ten questions on the boat', n => n.boat >= 10], ['truce', '🦆', 'Messenger', "Make peace for the ducks on St Stephen's Green", n => n.truce >= 5], ['paper', '📰', 'Front page', 'Find out where the hedgehog is and write about it', n => n.paper >= 10], ['pony', '🐴', 'Pony detective', 'Find Duchess and ride her home', n => n.pony >= 9], ['gaol', '🗝️', 'Keeper of names', 'Give five people in Kilmainham Gaol their names back', n => n.gaol], ['guest', '🚪', 'House guest', 'Find everything in 5 houses', n => n.houses >= 5], ['words', '🔤', 'Word master', 'Know 20 words', n => n.words >= 20],
  ['clover5', '🌱', 'Lucky find', 'Find 5 golden shamrocks', n => n.clovers >= 5], ['clover20', '🌟', 'Luck of the Irish', 'Find all 20 golden shamrocks', n => n.clovers >= 20], ['swim', '🏊', 'Cold swimmer', 'Jump into the sea', n => n.S.swam],
  ['dance', '💃', 'Dancer', 'Dance in a pub', n => n.S.danced], ['tram', '🚊', 'On track', 'Ride the Luas', n => n.S.tram], ['route', '🗺️', 'Guide', 'Finish a route', n => Object.keys(n.S.routes || {}).length >= 1],
  ['quiz', '🏆', 'Quiz star', 'Get 80 % in the Dublin quiz', n => n.quiz >= 0.8], ['post', '✉️', 'Writer', 'Send your postcard', n => n.S.finished], ['streak', '🔥', 'Three in a row', 'Finish the daily tasks on 3 days in a row', n => (n.S.streak?.best || 0) >= 3],
];
const place = id => SIGHTS[id].title.replace(' (General Post Office)', '');
/** The three kinds of daily task: something to learn, somewhere to go, something for fun. id = a sight chosen for the day. */
const LEARN = [{ k: 'word', n: 5, icon: '🔤', t: 'Get 5 words right in the word trainer' }, { k: 'sight', at: 1, n: 1, icon: '📖', t: id => `Read the board at ${place(id)} (again)` }, { k: 'order', n: 1, icon: '🥪', t: 'Order something politely in a pub or a shop' }, { k: 'chat', n: 1, icon: '💬', t: 'Finish an everyday talk (again)' }];
const GO = [{ k: 'photo', at: 1, n: 1, icon: '📷', t: id => `Take a photo at ${place(id)}` }, { k: 'enter', n: 3, icon: '🚪', t: 'Go inside three different houses' }, { k: 'luas', n: 1, icon: '🚊', t: 'Ride the Luas to another stop' }, { k: 'dart', n: 1, icon: '🚆', t: 'Take the DART' }];
const FUN = [{ k: 'dance', n: 1, icon: '💃', t: 'Dance!' }, { k: 'jump', n: 10, icon: '🦘', t: 'Jump 10 times' }, { k: 'run', n: 500, icon: '🏃', t: 'Run 500 metres' }, { k: 'swim', n: 1, icon: '🏊', t: 'Jump into the sea at the Forty Foot' }, { k: 'letter', n: 1, icon: '✉️', t: 'Deliver a letter for Nora in O\'Connell Street' }, { k: 'game', n: 1, icon: '🎮', t: "Play a small game (Croke Park, Bewley's or a pub)" }];
const dayOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, before = day => { const [y, m, d] = day.split('-').map(Number); return dayOf(new Date(y, m - 1, d - 1)); };
export function tasksFor(day, sights) {
  const R = rng([...day].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0); for (let i = 0; i < 6; i++) R();
  return [LEARN, GO, FUN].map(l => { const q = l[Math.floor(R() * l.length)], id = q.at ? sights[Math.floor(R() * sights.length)] : null; return { ...q, id, t: q.at ? q.t(id) : q.t }; });
}

export class Passport {
  /** ui: the helpers of game.js; ui.numbers() = what has been reached so far; ui.clovers = the shamrocks. */
  constructor(ui) { this.ui = ui; this.t = 0; this.queue = []; this.show = 0; this.extra = []; }
  get rank() { return this.ui.S().rank || 0; }
  static rankAt(points) { let k = 0; RANKS.forEach((r, i) => { if (points >= r.at) k = i; }); return k; }
  get day() { const S = this.ui.S(), d = dayOf(); if (S.day?.date !== d) S.day = { date: d, n: [0, 0, 0], seen: [] }; return S.day; }
  tasks() { const d = this.day; if (this.for !== d.date) { this.for = d.date; this.list = tasksFor(d.date, this.ui.sights); } return this.list; }
  /** Something has happened in the game that may count for a task of the day; what = where, n = how much. */
  did(kind, what = null, n = 1) {
    const S = this.ui.S(), d = this.day; let more = false;
    this.tasks().forEach((q, i) => {
      if (q.k !== kind || q.id && q.id !== what || d.n[i] >= q.n) return; if (kind === 'enter') { if (d.seen.includes(what)) return; d.seen.push(what); }
      d.n[i] = Math.min(q.n, d.n[i] + n); if (d.n[i] < q.n) return; more = true; const pts = this.ui.tune.points_daily; this.ui.addPoints(pts); this.cheer('🎯', 'Task of the day done!', `${q.t}: +${pts} points`);
    });
    if (more && this.tasks().every((q, i) => d.n[i] >= q.n)) { const s = S.streak || { n: 0, best: 0 }; s.n = s.last === before(d.date) ? s.n + 1 : 1; s.last = d.date; s.best = Math.max(s.best, s.n); S.streak = s; const pts = this.ui.tune.points_day; this.ui.addPoints(pts); this.cheer('🔥', 'All three tasks done!', `+${pts} points. ${s.n > 1 ? `${s.n} days in a row!` : 'Come back tomorrow for new tasks.'}`); }
    if (more) this.ui.save();
  }
  /** A banner at the top; several wait for their turn. */
  cheer(icon, title, text, time = 3.6) { this.queue.push([icon, title, text, time]); }
  get count() { return BADGES.length + this.extra.length; }
  /** Several times a second: is there a new badge or a new rank? quiet = say nothing (a game saved before there were badges). */
  tick(dt, el) {
    if (this.show > 0) { this.show -= dt; if (this.show <= 0) { el.classList.remove('on'); this.rest = 0.4; } } else if (this.rest > 0) this.rest -= dt;
    else if (this.queue.length && !this.ui.busy()) { const [i, h, t, long] = this.queue.shift(), { esc } = this.ui; el.innerHTML = `<b>${i}</b><div><strong>${esc(h)}</strong><span>${esc(t)}</span></div>`; el.classList.add('on'); this.show = long; this.ui.sound.play('found', 0.5); }
    this.t -= dt; if (this.t > 0) return; this.t = 0.5; const S = this.ui.S(), quiet = !S.badges; S.badges = S.badges || {}; const n = this.ui.numbers();
    for (const [id, icon, name, , ok] of [...BADGES, ...this.extra]) if (!S.badges[id] && ok(n)) { S.badges[id] = 1; this.ui.save(); if (!quiet) this.cheer(icon, `New badge: ${name}`, 'Tap your points to see your passport.'); }
    const k = Passport.rankAt(S.points); if (k > (S.rank || 0)) { S.rank = k; this.ui.save(); if (!quiet || k) this.cheer(RANKS[k].icon, `You are now: ${RANKS[k].name}`, RANKS[k].gives); } this.ui.rankIcon(RANKS[S.rank || 0].icon);
  }
  open() {
    const { S, openModal, head, esc, sights, clovers, tune } = this.ui, s = S(), k = this.rank, r = RANKS[k], next = RANKS[k + 1], all = [...BADGES, ...this.extra], got = all.filter(b => s.badges?.[b[0]]).length, d = this.day;
    openModal(`${head('🛂', `${s.name || 'Explorer'}'s passport`, `${r.icon} ${r.name} · ${s.points} points`)}<div class="body">
      <div class="note"><h3>${r.icon} Rank: ${esc(r.name)}</h3>${next ? `<div class="prog"><i style="width:${Math.min(100, (s.points - r.at) / (next.at - r.at) * 100)}%"></i></div><p class="small" style="margin:0">${Math.max(0, next.at - s.points)} more points: ${next.icon} <b>${esc(next.name)}</b>. ${esc(next.gives)}</p>` : '<p class="small" style="margin:0">You have reached the highest rank. Dublin is proud of you!</p>'}</div>
      <div class="note"><h3>🎯 Today${s.streak?.n > 1 ? ` · 🔥 ${s.streak.n} days in a row` : ''}</h3><ul class="chk">${this.tasks().map((q, i) => `<li class="${d.n[i] >= q.n ? 'y' : ''}">${d.n[i] >= q.n ? '✓' : '○'} ${q.icon} ${esc(q.t)}${q.n > 1 ? ` (${Math.floor(d.n[i])}/${q.n})` : ''}${q.id && d.n[i] < q.n ? ` <button class="gl" data-go="${q.id}">Show me the way</button>` : ''}</li>`).join('')}</ul><p class="small" style="margin:0">+${tune.points_daily} points for each task, +${tune.points_day} for all three.</p></div>
      <div class="note"><h3>📮 Stamps (${sights.filter(i => s.visited[i]).length}/${sights.length})</h3><div class="stamps">${sights.map((i, j) => `<button class="${s.visited[i] ? 'got' : ''}" style="--a:${(j * 37 % 17) - 8}deg" data-go="${i}" aria-label="${esc(place(i))}${s.visited[i] ? ', stamped' : ', not found yet'}"><b>${s.visited[i] ? SIGHTS[i].icon : '?'}</b><span>${esc(place(i))}</span></button>`).join('')}</div><p class="small" style="margin:10px 0 0">🤝 Tourists you have helped: <b>${document.getElementById('sTour').textContent}</b></p></div>
      <div class="note"><h3>🍀 Golden shamrocks (${clovers.count()}/${clovers.total})</h3><p class="small" style="margin:0 0 8px">They turn slowly in quiet corners of the city. Each one tells you something about Dublin.</p>${clovers.count() ? `<details><summary>Read what I have found</summary><ul>${clovers.found().map(f => `<li>${esc(f)}</li>`).join('')}</ul></details>` : ''}${clovers.count() < clovers.total ? k >= 2 ? '<button class="btn sec" id="cGo">Lead me to the nearest one</button>' : '<p class="small" style="margin:0">🧭 Explorers get an arrow to the nearest one.</p>' : ''}</div>
      <div class="note"><h3>🏅 Badges (${got}/${all.length})</h3><div class="badges">${all.map(([id, icon, name, how]) => `<div class="${s.badges?.[id] ? 'got' : ''}"><b>${icon}</b><strong>${esc(name)}</strong><span>${esc(how)}</span></div>`).join('')}</div></div>
      <div class="btnrow"><button class="btn" data-close>Back to the city</button></div></div>`, c => { c.querySelectorAll('[data-go]').forEach(b => b.onclick = () => this.ui.lead(b.dataset.go)); c.querySelector('#cGo')?.addEventListener('click', () => this.ui.lead('clover:' + clovers.nearest().i)); });
  }
}
