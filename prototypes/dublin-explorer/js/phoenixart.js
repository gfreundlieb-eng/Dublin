// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// Signs of the Phoenix Park on one picture: gate, tea rooms, zoo, the pub at the wall, the rule about the deer, a map, bronze.

const AT = { wall: [0, 0, 512, 76], gate: [0, 76, 512, 76], soup: [0, 152, 180, 256], hang7: [180, 152, 150, 174], deer: [330, 152, 182, 174], tea: [180, 326, 332, 52], zoo: [180, 378, 332, 52], map: [0, 408, 180, 104], bronze: [180, 430, 166, 82], post: [346, 430, 82, 82], flag: [428, 430, 84, 82] };
export const phoenixUV = n => { const [x, y, w, h] = AT[n].map(v => v / 512), m = 0.002; return [[x + m, y + h - m], [x + w - m, y + h - m], [x + w - m, y + m], [x + m, y + m]]; };
/** A deer that stands and looks, seen from the side; k = size. */
const deer = (g, x, y, k, col) => {
  g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = g.strokeStyle = col; g.lineCap = 'round';
  g.beginPath(); g.ellipse(0, 0, 26, 11, 0, 0, 7); g.fill(); g.lineWidth = 5; for (const u of [-20, -13, 13, 20]) { g.beginPath(); g.moveTo(u, 4); g.lineTo(u + 1, 36); g.stroke(); }
  g.lineWidth = 11; g.beginPath(); g.moveTo(20, -4); g.lineTo(32, -26); g.stroke(); g.beginPath(); g.ellipse(38, -30, 11, 6, 0.3, 0, 7); g.fill();
  g.lineWidth = 3; for (const s of [0, 7]) { g.beginPath(); g.moveTo(30 + s, -34); g.quadraticCurveTo(22 + s, -50, 30 + s, -62); g.stroke(); g.beginPath(); g.ellipse(30 + s, -60, 5, 10, -0.4, 0, 7); g.fill(); }
  g.restore();
};
export function paintPhoenix(cv) {
  const c = cv(), g = c.getContext('2d'); g.fillStyle = '#17110d'; g.fillRect(0, 0, 512, 512); g.textAlign = 'center'; g.textBaseline = 'middle';
  const say = (t, x, y, font, col) => { g.font = font; g.fillStyle = col; g.fillText(t, x, y); }, bg = (n, col) => { const [x, y, w, h] = AT[n]; g.fillStyle = col; g.fillRect(x, y, w, h); return [x + w / 2, y + h / 2, x, y, w, h]; }, frame = (n, col, k, t = 3) => { const [x, y, w, h] = AT[n]; g.strokeStyle = col; g.lineWidth = t; g.strokeRect(x + k, y + k, w - 2 * k, h - 2 * k); };
  { const [X, Y] = bg('wall', '#1d3a2c'); frame('wall', '#e8cf8a', 7); say('THE HOLE IN THE WALL', X + 2, Y + 4, '900 36px Georgia, serif', '#0008'); say('THE HOLE IN THE WALL', X, Y + 2, '900 36px Georgia, serif', '#f0cf76'); }
  { const [X, Y] = bg('gate', '#20402f'); frame('gate', '#d9c48a', 6, 2); say('PHOENIX PARK', X, Y - 8, '900 37px Georgia, serif', '#f4ead0'); say('Páirc an Fhionnuisce', X, Y + 23, 'italic 600 19px Georgia, serif', '#d9c48a'); }
  { const [X, , x, y] = bg('soup', '#23282a'); frame('soup', '#8a5f3a', 6, 11); say('Tonight', X, y + 40, 'italic 700 33px Georgia, serif', '#f2efe2'); ['leek soup', 'fish pie', 'hot chocolate', 'songs by the fire'].forEach((t, i) => say(t, x + 90, y + 88 + i * 36, '600 19px Georgia, serif', i === 3 ? '#f0cf76' : '#e2ddcc')); }
  { const [X, Y, x, y, w, h] = bg('hang7', '#1d3a2c'); frame('hang7', '#d9b050', 7, 6); g.fillStyle = '#a89f8e'; g.fillRect(x + 16, y + 40, w - 32, h - 66); g.strokeStyle = '#6f675a'; g.lineWidth = 2; for (let r = 0; r < 6; r++) for (let i = 0; i < 6; i++) g.strokeRect(x + 16 + i * 20 - (r % 2) * 9, y + 40 + r * 18, 20, 18); g.fillStyle = '#14100c'; g.beginPath(); g.ellipse(X, Y + 6, 30, 26, 0, 0, 7); g.fill(); g.fillStyle = '#2a160e'; g.fillRect(X - 10, Y - 6, 20, 28); g.fillStyle = '#f3e6c8'; g.fillRect(X - 10, Y - 10, 20, 8); }
  { const [X, , x, y] = bg('deer', '#f2ecd8'); frame('deer', '#7a4a26', 5, 5); deer(g, x + 82, y + 78, 0.95, '#7a4a26'); say('Keep 50 metres away.', X, y + 131, '800 15px Georgia, serif', '#3a2a1c'); say('Please do not feed us.', X, y + 152, '800 15px Georgia, serif', '#3a2a1c'); }
  { const [X, Y] = bg('tea', '#8a2430'); frame('tea', '#f3dcae', 5, 2); say('VICTORIAN TEA ROOMS', X, Y + 2, '800 22px Georgia, serif', '#fbeccb'); }
  { const [X, Y] = bg('zoo', '#2a5a34'); frame('zoo', '#f0cf76', 5, 2); say('DUBLIN ZOO', X, Y + 2, '900 31px Georgia, serif', '#fbeccb'); }
  { const [, , x, y, w, h] = bg('map', '#b9c98e'); g.fillStyle = '#93ab66'; for (const [a, b, r, s] of [[60, 14, 40, 14], [120, 18, 36, 14], [96, 88, 20, 12]]) { g.beginPath(); g.ellipse(x + a, y + b, r, s, 0, 0, 7); g.fill(); } g.fillStyle = '#4f8fae'; g.beginPath(); g.ellipse(x + 44, y + 74, 12, 7, 0, 0, 7); g.fill(); g.strokeStyle = '#fbf5e2'; g.lineWidth = 6; g.beginPath(); g.moveTo(x + 4, y + 52); g.lineTo(x + w - 4, y + 52); g.stroke(); g.fillStyle = '#fbf5e2'; g.beginPath(); g.arc(x + 104, y + 52, 9, 0, 7); g.fill(); const dot = (a, b, col) => { g.fillStyle = col; g.beginPath(); g.arc(x + a, y + b, 5, 0, 7); g.fill(); }; dot(34, 30, '#7a4a26'); dot(66, 74, '#8a2430'); dot(84, 76, '#2a5a34'); dot(126, 28, '#ffffff'); dot(130, 78, '#ffffff'); dot(160, 62, '#d9b050'); g.strokeStyle = '#4a3a2a'; g.lineWidth = 3; g.strokeRect(x + 2, y + 2, w - 4, h - 4); void h; }
  { const [X, Y, x, y, w, h] = bg('bronze', '#4a3a24'); g.fillStyle = '#5f4c2e'; g.fillRect(x + 6, y + 6, w - 12, h - 12); for (let i = 0; i < 13; i++) { const u = x + 18 + i * 11, k = 34 + (i * 7) % 13; g.fillStyle = i % 2 ? '#7a6440' : '#6c5736'; g.beginPath(); g.arc(u, y + h - 12 - k, 5, 0, 7); g.fill(); g.fillRect(u - 5, y + h - 12 - k + 4, 10, k); g.fillRect(u + 5, y + h - 14 - k, 2, k); } void X; void Y; }
  { const [X, Y] = bg('post', '#e9c33c'); g.strokeStyle = '#3a2a1c'; g.lineWidth = 6; g.beginPath(); g.ellipse(X, Y, 30, 18, 0, 0, 7); g.stroke(); g.fillStyle = '#3a2a1c'; g.beginPath(); g.arc(X, Y, 10, 0, 7); g.fill(); }
  { const [X, Y] = bg('flag', '#1f3f86'); g.strokeStyle = '#f0cf4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(X - 14, Y + 24); g.lineTo(X - 18, Y - 18); g.quadraticCurveTo(X + 4, Y - 34, X + 20, Y - 14); g.lineTo(X - 14, Y + 24); g.stroke(); g.lineWidth = 1.5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(X - 10 + i * 6, Y - 20 + i); g.lineTo(X - 11 + i * 5, Y + 18 - i * 7); g.stroke(); } }
  return c;
}
