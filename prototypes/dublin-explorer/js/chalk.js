// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// The chalk board of the bakery on the quays with a play on words for each day, painted, and the two signs of this corner.
/** say = the joke; lines = how it stands on the board; q = what it plays with. The first answer is right. */
export const PUNS = [
  { say: 'We knead you!', lines: ['We', 'KNEAD', 'you!'], q: 'Which word sounds the same as “knead”?', a: ['need', 'neat', 'knee'], no: 'The k is silent, so “knead” sounds like “need”.', why: 'You <b>knead</b> dough with your hands (kneten). “We need you” sounds the same!' },
  { say: 'All you need is loaf!', lines: ['All you', 'need is', 'LOAF!'], q: 'Which word is hidden behind “loaf”?', a: ['love', 'life', 'leaf'], no: 'Think of a famous song by the Beatles.', why: 'A <b>loaf</b> is a whole bread (ein Laib). The song is “All you need is love”.' },
  { say: 'Rise and shine!', lines: ['RISE', 'and', 'shine!'], q: 'What else rises in a bakery?', a: ['the dough', 'the window', 'the broom'], no: 'It gets bigger and bigger before it goes into the oven.', why: 'People say <b>“Rise and shine!”</b> when it is time to get up. And dough rises, too (aufgehen).' },
  { say: 'Life is what you bake it!', lines: ['Life is', 'what you', 'BAKE it!'], q: 'What do people normally say?', a: ['Life is what you make it.', 'Life is what you take it.', 'Life is what you break it.'], no: 'Only one letter is different: b or … ?', why: '“Life is what you <b>make</b> it” means: it is up to you!' },
  { say: 'Donut worry, be happy!', lines: ['DONUT', 'worry,', 'be happy!'], q: 'What does “donut” stand for here?', a: ["don't", 'do it', 'do nuts'], no: 'Read it out loud: “Donut worry …”', why: '“Donut worry” sounds nearly like <b>“Don\'t worry”</b> (Mach dir keine Sorgen).' },
  { say: 'Scone, but not forgotten!', lines: ['SCONE', 'but not', 'forgotten'], q: 'In Ireland, “scone” rhymes with “gone”. What is the real saying?', a: ['Gone, but not forgotten.', 'Alone, but not forgotten.', 'Stone, but not forgotten.'], no: 'The scone has been eaten. So it is …', why: '<b>“Gone, but not forgotten”</b> = weg, aber nicht vergessen. A good scone is gone very fast!' }];
/** 512 x 512: six boards of 170 x 192, then the name of the bakery and the words on the book shelf. */
export function paintChalk(cv, S, R) {
  const c = cv(), g = c.getContext('2d'); g.fillStyle = '#20292a'; g.fillRect(0, 0, S, S); g.textAlign = 'center'; g.textBaseline = 'middle';
  PUNS.forEach((p, i) => {
    const x = i % 3 * 170 + 1, y = Math.floor(i / 3) * 192; for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(240,240,230,${0.015 + R() * 0.03})`; g.beginPath(); g.ellipse(x + R() * 168, y + R() * 190, 20 + R() * 34, 6 + R() * 10, R() * 3, 0, 7); g.fill(); }
    p.lines.forEach((t, k) => { const big = /[A-Z]{3}/.test(t); g.font = `${big ? '900' : '700'} ${big ? 41 : 31}px "Comic Sans MS", "Chalkboard SE", "Segoe Print", Georgia, serif`; g.fillStyle = big ? '#ffd873' : '#f4f1e6'; g.save(); g.translate(x + 85, y + 36 + k * 44); g.rotate(-0.03); g.fillText(t, 0, 0, 150); g.restore(); });
    g.strokeStyle = '#f0b7a4'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 30, y + 150); g.quadraticCurveTo(x + 85, y + 158, x + 140, y + 149); g.stroke(); g.fillStyle = '#e3b06a'; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + 57 + k * 28, y + 172, 11, 7, -0.3, 0, 7); g.fill(); } });
  const sign = (y, bg, fg, t, font) => { g.fillStyle = bg; g.fillRect(0, y, S, 64); g.font = font; g.fillStyle = fg; g.fillText(t, S / 2, y + 34, S - 30); };
  sign(384, '#174a4a', '#ffe9b0', 'THE COSY CRUMB', '900 50px Georgia, serif'); sign(448, '#f1e6cf', '#5b3a22', 'TAKE A BOOK · LEAVE A BOOK', '700 31px Georgia, serif');
  { const id = g.getImageData(0, 0, S, S); for (let i = 3; i < id.data.length; i += 4) id.data[i] = 255; g.putImageData(id, 0, 0); } return c;
}
/** Corners of a picture on this layer, from the lower left one. */
export const chalkUV = i => { const e = 0.004, [x, y, w, h] = i < 6 ? [i % 3 * 170 / 512, Math.floor(i / 3) * 0.375, 170 / 512, 0.375] : [0, i === 6 ? 0.75 : 0.875, 1, 0.125]; return [[x + e, y + h - e], [x + w - e, y + h - e], [x + w - e, y + e], [x + e, y + e]]; };
