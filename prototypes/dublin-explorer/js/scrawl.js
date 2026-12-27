// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Things drawn and written by hand for one texture layer (textures.js, layer photo): the photo over the fireplaces of the
// pubs, a note on a page from a small notebook, and what bored guests have scratched into a wall.
import { doodle } from './mats.js';

const HAND = '"Comic Sans MS", "Chalkboard SE", "Bradley Hand", "Segoe Print", casual, Nunito, cursive';
const say = (g, t, x, y, size, turn = 0, style = '700', w) => { g.save(); g.translate(x, y); g.rotate(turn); g.font = `${style} ${size}px ${HAND}`; g.fillText(t, 0, 0, w); g.restore(); };
export const NOTE = ['Great night.', 'You owe me a scarf.', 'The dog says hello.'];
/** A page from a notebook, k = size in pixels. */
export function paintNote(g, k = 256) {
  g.save(); g.scale(k / 256, k / 256); g.fillStyle = '#f6efda'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#a9c3d8'; g.lineWidth = 1.2; for (let y = 62; y < 250; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.strokeStyle = '#d98a86'; g.beginPath(); g.moveTo(30, 0); g.lineTo(30, 256); g.stroke();
  g.fillStyle = '#3a2f28'; for (let x = 14; x < 256; x += 19) { g.beginPath(); g.arc(x, 9, 4, 0, 7); g.fill(); } g.fillStyle = '#23408f'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; NOTE.forEach((t, i) => say(g, t, 38, 58 + i * 30, 21, -0.015, '700', 208)); say(g, 'Mr. G', 38, 160, 27, -0.05);
  g.strokeStyle = '#23408f'; g.lineWidth = 2; g.beginPath(); g.moveTo(38, 168); g.quadraticCurveTo(80, 160, 118, 165); g.stroke(); // a moustache as a signature, and the dog
  g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(130, 155); g.quadraticCurveTo(144, 141, 152, 151); g.quadraticCurveTo(160, 141, 174, 155); g.stroke(); g.lineWidth = 2; g.beginPath(); g.ellipse(176, 212, 44, 21, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(214, 205, 17, 0, 7); g.stroke(); g.beginPath(); g.moveTo(203, 194); g.quadraticCurveTo(196, 208, 204, 215); g.moveTo(208, 207); g.lineTo(214, 207); g.moveTo(219, 207); g.lineTo(224, 207); g.moveTo(132, 212); g.quadraticCurveTo(118, 218, 124, 230); g.stroke(); say(g, 'Zzz', 222, 184, 16);
  g.strokeStyle = 'rgba(96,58,24,0.18)'; g.lineWidth = 5; g.beginPath(); g.arc(70, 218, 30, 0.6, 6.2); g.stroke(); g.restore();
}
/** What stands on the wall: [text, what is behind it]. */
export const SCRAWLS = [['I WAS FRAMED!', 'Somebody made it look as if I did it. And next to it: a picture in a frame.'], ['Tea 9/10, bed 2/10', 'A review, like on the internet.'], ['THE SEAGULL DID IT', 'Everybody in Dublin believes that.'], ['G was here. Twice.', 'He did not run away the first time.'], ['47 nights … no, 7', 'It only felt longer.']];
/** Scratches on a wall without a ground, twice as wide as high; k = height in pixels. */
export function paintScrawls(g, k = 256, ink = '#39443c') {
  g.save(); g.scale(k / 256, k / 256); g.fillStyle = g.strokeStyle = ink; g.lineCap = g.lineJoin = 'round'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  say(g, 'I WAS FRAMED!', 14, 52, 38, -0.035, '900'); g.lineWidth = 4.5; g.strokeRect(330, 14, 62, 52); g.lineWidth = 2.6; g.strokeRect(339, 23, 44, 34); g.beginPath(); g.arc(361, 36, 6, 0, 7); g.moveTo(350, 56); g.quadraticCurveTo(361, 38, 372, 56); g.stroke();
  g.lineWidth = 4; for (let n = 0; n < 7; n++) { const x = 416 + (n % 5) * 11; if (n < 4) { g.beginPath(); g.moveTo(x, 20 + n % 2 * 3); g.lineTo(x + 2, 58 - n % 3 * 3); g.stroke(); } else if (n === 4) { g.beginPath(); g.moveTo(408, 52); g.lineTo(458, 26); g.stroke(); } else { g.beginPath(); g.moveTo(474 + (n - 5) * 12, 21); g.lineTo(475 + (n - 5) * 12, 57); g.stroke(); } }
  say(g, '47 nights … no, 7', 372, 92, 17, 0.03, '700', 132); say(g, 'Tea 9/10', 24, 104, 30, 0.02); say(g, 'bed 2/10', 40, 138, 30, 0.02);
  say(g, 'THE SEAGULL', 176, 118, 29, 0.03, '900'); say(g, 'DID IT', 214, 150, 29, 0.03, '900'); g.lineWidth = 4; // the suspect, with a chip in the beak
  g.beginPath(); g.ellipse(412, 152, 34, 19, -0.12, 0, 7); g.stroke(); g.beginPath(); g.arc(448, 128, 14, 0, 7); g.stroke(); g.beginPath(); g.moveTo(461, 124); g.lineTo(482, 130); g.lineTo(461, 134); g.moveTo(396, 146); g.quadraticCurveTo(412, 164, 434, 148); g.moveTo(404, 171); g.lineTo(402, 190); g.lineTo(394, 191); g.moveTo(420, 171); g.lineTo(420, 190); g.lineTo(412, 191); g.moveTo(476, 120); g.lineTo(486, 142); g.stroke(); g.beginPath(); g.arc(451, 125, 2.8, 0, 7); g.fill();
  say(g, 'G was here. Twice.', 22, 208, 36, -0.03, '700'); g.lineWidth = 5; g.beginPath(); g.moveTo(352, 214); g.quadraticCurveTo(368, 196, 378, 209); g.quadraticCurveTo(388, 196, 404, 214); g.stroke(); g.lineWidth = 3.4; for (const [x, y] of [[446, 214], [460, 214], [453, 202]]) { g.beginPath(); g.arc(x, y, 7.5, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(453, 220); g.quadraticCurveTo(452, 234, 460, 241); g.stroke();
  g.restore();
}
/** A print with a white edge and a line under it, k = size in pixels. img may still be missing. */
export function paintPrint(g, k, img, name) {
  g.save(); g.scale(k / 256, k / 256); g.fillStyle = '#f7f3e8'; g.fillRect(0, 0, 256, 256); if (img) g.drawImage(img, 14, 14, 228, 200); else { g.fillStyle = '#4a4038'; g.fillRect(14, 14, 228, 200); } g.fillStyle = '#23408f'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 21px ${HAND}`; g.fillText(name ? `Mr. G & ${name}` : 'The regulars', 128, 235, 226); g.restore();
}
/** The whole layer. */
export function paintLayer(cv, img, name) { const c = cv(), g = c.getContext('2d'); paintPrint(g, 256, img, name); g.save(); g.translate(256, 0); paintNote(g); g.restore(); g.save(); g.translate(0, 256); paintScrawls(g); g.restore(); return c; }
const uv = (x0, y0, x1, y1) => [[x0, y1], [x1, y1], [x1, y0], [x0, y0]].map(q => q.map(v => v / 512));
export const PHOTO_UV = uv(1, 1, 255, 255), NOTE_UV = uv(257, 1, 511, 255), WALL_UV = uv(0, 257, 512, 512);
