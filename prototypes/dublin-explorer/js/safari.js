// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// The photo safari: riddles in easy English. A photo counts when the thing stands well inside the picture and not too far
// away. Small copies of the photos go into the album (S.safari = { id: picture }).
import { BRIGHT_DOORS } from './terrace.js';

/** clue = the riddle, is = the answer, de = help for Easy, at(g) = places [x, y, z] where such a thing is now; far = how close one must be; in = only inside this room. */
export const HUNT = [
  { id: 'bus', icon: '🚌', is: 'a double-decker bus', clue: 'I have got two floors, but I am not a house. I drive on the left.', de: 'ein Doppeldeckerbus', far: 45, at: g => g.traffic.cars.filter(c => c.kind === 'bus').map(c => [c.pos[0], c.pos[1] + 2, c.pos[2]]) },
  { id: 'tram', icon: '🚊', is: 'the Luas', clue: 'I am very long, and I need rails. My name means “speed”.', de: 'die Straßenbahn Luas', far: 50, at: g => g.luas.trams.map(t => [t.pos[0], t.pos[1] + 1.6, t.pos[2]]) },
  { id: 'door', icon: '🚪', is: 'a red front door', clue: 'I am red, and I have got a round window over my head. Look for me in Merrion Square.', de: 'eine rote Haustür', far: 22, at: () => BRIGHT_DOORS.filter(d => d[3]) },
  { id: 'swan', icon: '🦢', is: 'a swan', clue: 'I am white, and I have got a long neck. I live on the lake in the park.', de: 'ein Schwan', far: 24, at: g => g.ducks.birds.filter(b => b.kind === 2).map(b => [b.x, 0.4, b.z]) },
  { id: 'music', icon: '🎸', is: 'a street musician', clue: 'I play my guitar for you in the street. You can hear me before you see me.', de: 'eine Straßenmusikerin oder ein Straßenmusiker', far: 16, at: g => g.crowd.all.filter(c => c.look.prop === 'guitar').map(up) },
  { id: 'umbrella', icon: '☂️', is: 'somebody with an umbrella', clue: 'It is raining, but I do not get wet. What am I holding?', de: 'jemand mit Regenschirm', far: 12, at: g => g.crowd.all.filter(c => c.look.prop === 'umbrella' && c.far < 14).map(up) },
  { id: 'molly', icon: '🦪', is: 'Molly Malone', clue: 'I am made of metal, and I sell fish that nobody can eat. People sing a song about me.', de: 'die Statue von Molly Malone', far: 20, at: g => g.sight('molly') },
  { id: 'needle', icon: '📍', is: 'the Spire', clue: 'I am the thinnest and tallest thing in O\'Connell Street. I look like a needle.', de: 'der Spire', far: 60, at: g => g.sight('spire') },
  { id: 'ship', icon: '⛵', is: 'the old sailing ship', clue: 'I have got three masts. Ships like me took hungry people to America.', de: 'das alte Segelschiff', far: 60, at: g => [[g.ship[0], 3, g.ship[1]]] },
  { id: 'garda', icon: '👮', is: 'a police officer', clue: 'I wear yellow, and I help you when you have lost something. I stand near a fountain.', de: 'ein Polizist', far: 14, at: g => g.cast.filter(c => c.look.hat === 'garda').map(up) },
  { id: 'hurlers', icon: '🏑', is: 'a hurling player', clue: 'I wear a helmet and carry a wooden stick. I play in a very big stadium.', de: 'eine Hurling-Spielerin oder ein Hurling-Spieler', far: 45, at: g => g.crowd.all.filter(c => c.look.hat === 'helmet').map(up) },
  { id: 'sheep', icon: '🐑', is: 'the sheep in the gift shop', clue: 'I am full of wool, but I never say “baa”. I live in a shop.', de: 'das Schaf im Andenkenladen', far: 7, in: 'gifts', at: g => g.spot('sheep') },
  { id: 'gull', icon: '🐦', is: 'a gull', clue: 'I am white and grey, I live by the water, and I would love to eat your chips.', de: 'eine Möwe', far: 16, at: g => g.animals.gulls.map(b => [b.pos[0], b.pos[1] + 0.2, b.pos[2]]) },
  { id: 'seal', icon: '🦭', is: 'a seal', clue: 'I have a round grey head and big dark eyes. I live in the sea, and I like to look at people.', de: 'eine Robbe', far: 48, at: g => g.animals.bay ? g.animals.seals.filter(s => s.h > 0.6).map(s => [s.x, -2.3, s.z]) : [] },
];
const up = c => [c.pos[0], c.pos[1] + 1.1, c.pos[2]];

export class Safari {
  constructor(ui) { this.ui = ui; }
  has(id) { return !!this.ui.S().safari?.[id]; }
  count() { return HUNT.filter(h => this.has(h.id)).length; }
  /** Which riddles does the picture that has just been taken solve? */
  look() { const g = this.ui.world(), room = g.room; return HUNT.filter(h => !this.has(h.id) && (h.in ? room === h.in : !room) && h.at(g).some(p => { if (!p) return false; const d = Math.hypot(p[0] - g.pos[0], p[2] - g.pos[2]); if (d > h.far) return false; const q = g.project(...p); return q && Math.abs(q[0] / innerWidth - 0.5) < 0.42 && q[1] > -0.2 * innerHeight && q[1] < innerHeight && g.free(p, d); })); }
  /** pic = canvas with the photo. */
  take(found, pic) {
    const { S, tune, addPoints, save, cheer, sound } = this.ui, s = S(); if (!found.length) return; const c = document.createElement('canvas'); c.width = 192; c.height = 128; const k = Math.max(192 / pic.width, 128 / pic.height); c.getContext('2d').drawImage(pic, (192 - pic.width * k) / 2, (128 - pic.height * k) / 2, pic.width * k, pic.height * k);
    let small = 1; try { small = c.toDataURL('image/jpeg', 0.6); } catch { /* the riddle counts without a picture */ } s.safari = s.safari || {}; for (const h of found) { s.safari[h.id] = small; addPoints(tune.points_photo); cheer(h.icon, `Riddle solved: ${h.is}!`, `+${tune.points_photo} points · ${this.count()} of ${HUNT.length} photos in your album`); } save();
  }
  open() {
    const { openModal, head, esc, easy, S } = this.ui; openModal(`${head('📸', 'Photo safari', `${this.count()} of ${HUNT.length} photos in your album`)}<div class="body"><p>Read the riddle, find the thing in Dublin and take a photo with 📷. Stand close enough!</p><div class="album">${HUNT.map(h => { const pic = S().safari?.[h.id]; return pic ? `<div class="got" ${typeof pic === 'string' && pic.startsWith('data:image/jpeg') ? `style="--p:url(${esc(pic)})"` : ''}><i></i><strong>${h.icon} ${esc(h.is)}</strong></div>` : `<div><i>?</i><span>“${esc(h.clue)}” ${this.ui.hearIt?.(h.clue) || ''}</span>${easy() ? `<details><summary>Help</summary>${esc(h.de)}</details>` : ''}</div>`; }).join('')}</div><div class="btnrow"><button class="btn" data-close>Off I go!</button></div></div>`);
  }
}
