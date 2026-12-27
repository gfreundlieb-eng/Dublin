// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Signs of the trip to Glendalough on one picture: two pubs, the bus, its stops, the arrow to the lake, a map of the valley.

/** Where the bus stops, in the order of the way out of Dublin. */
export const HALTS = ["St Stephen's Green", 'Bray', 'Roundwood', 'Laragh', 'Glendalough'];
/** Where each one is: x, y, width, height of 512. */
const AT = { caseys: [0, 0, 512, 76], heather: [0, 76, 512, 76], soup: [0, 152, 180, 256], hang3: [180, 152, 150, 174], hang4: [330, 152, 150, 174], bus: [180, 326, 332, 50], lake: [346, 444, 166, 34], map: [0, 408, 180, 104], dest: [180, 478, 332, 34], city: [480, 152, 32, 174] };
HALTS.forEach((_, i) => { AT['halt' + i] = [180 + i % 2 * 166, 376 + (i >> 1) * 34, 166, 34]; });
export const glenUV = n => { const [x, y, w, h] = AT[n].map(v => v / 512), m = 0.002; return [[x + m, y + h - m], [x + w - m, y + h - m], [x + w - m, y + m], [x + m, y + m]]; };
export function paintGlen(cv) {
  const c = cv(), g = c.getContext('2d'); g.fillStyle = '#17110d'; g.fillRect(0, 0, 512, 512); g.textAlign = 'center'; g.textBaseline = 'middle';
  const say = (t, x, y, font, col) => { g.font = font; g.fillStyle = col; g.fillText(t, x, y); }, bg = (n, col) => { const [x, y, w, h] = AT[n]; g.fillStyle = col; g.fillRect(x, y, w, h); return [x + w / 2, y + h / 2, x, y, w, h]; };
  for (const [n, b, f, t] of [['caseys', '#4a1720', '#f0cf76', "CASEY'S BAR"], ['heather', '#43305a', '#f3e4bd', 'THE WICKLOW HEATHER']]) { const [X, Y, x, y, w, h] = bg(n, b); g.strokeStyle = f; g.lineWidth = 2; g.strokeRect(x + 6, y + 7, w - 12, h - 14); const F = `900 ${n === 'caseys' ? 50 : 38}px Georgia, serif`; say(t, X + 2, Y + 4, F, '#0008'); say(t, X, Y + 2, F, f); }
  { const [X, , x, y, w, h] = bg('soup', '#23282a'); g.strokeStyle = '#8a5f3a'; g.lineWidth = 11; g.strokeRect(x + 6, y + 6, w - 12, h - 12); say('Tonight', X, y + 40, 'italic 700 33px Georgia, serif', '#f2efe2'); ['Irish stew', 'soup of the day', 'apple crumble', 'an open fire'].forEach((t, i) => say(t, X, y + 88 + i * 36, '600 20px Georgia, serif', i === 3 ? '#f0cf76' : '#e2ddcc')); }
  for (const [n, b] of [['hang3', '#4a1720'], ['hang4', '#43305a']]) { const [X, Y, x, y, w, h] = bg(n, b); g.strokeStyle = '#d9b050'; g.lineWidth = 6; g.strokeRect(x + 7, y + 7, w - 14, h - 14); g.fillStyle = '#e8cf8a'; if (n === 'hang3') { g.beginPath(); g.moveTo(X - 15, Y + 58); g.lineTo(X - 11, Y - 30); g.lineTo(X, Y - 60); g.lineTo(X + 11, Y - 30); g.lineTo(X + 15, Y + 58); g.fill(); g.fillStyle = b; g.fillRect(X - 3, Y + 14, 7, 13); g.fillRect(X - 2, Y - 22, 5, 9); } else for (let i = 0; i < 3; i++) { g.strokeStyle = '#7fa05a'; g.lineWidth = 4; g.beginPath(); g.moveTo(X, Y + 54); g.quadraticCurveTo(X + (i - 1) * 12, Y, X + (i - 1) * 40, Y - 48 + Math.abs(i - 1) * 14); g.stroke(); g.fillStyle = '#d49ae0'; for (let j = 0; j < 9; j++) { g.beginPath(); g.arc(X + (i - 1) * (40 - j * 3.4) + (j % 2 ? 5 : -5), Y - 48 + Math.abs(i - 1) * 14 + j * 8, 4.6, 0, 7); g.fill(); } } }
  { const [X, Y] = bg('bus', '#f4efdf'); say('Glendalough · Dublin', X, Y + 2, 'italic 800 30px Georgia, serif', '#1f5a4a'); }
  HALTS.forEach((t, i) => { const [X, Y] = bg('halt' + i, '#1f5a4a'); say(t, X, Y + 1, `800 ${t.length > 12 ? 17 : 21}px Arial, sans-serif`, '#ffffff'); });
  { const [X, Y] = bg('lake', '#6b4a2e'); say('← Upper Lake', X, Y + 1, '800 21px Georgia, serif', '#fbe8b0'); } { const [X, Y] = bg('dest', '#101114'); say('GLENDALOUGH', X, Y + 2, '900 29px Arial, sans-serif', '#ffb52e'); }
  { const [X, , x, y, w, h] = bg('map', '#dfe3c4'); g.fillStyle = '#93a86a'; for (const [a, b, r, s] of [[30, 12, 50, 20], [100, 8, 60, 22], [50, 98, 70, 20], [150, 100, 40, 18]]) { g.beginPath(); g.ellipse(x + a, y + b, r, s, 0, 0, 7); g.fill(); } g.fillStyle = '#4f8fae'; g.beginPath(); g.ellipse(x + 40, y + 56, 30, 14, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 103, y + 58, 18, 9, 0, 0, 7); g.fill(); g.strokeStyle = '#a5522f'; g.lineWidth = 3; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(x + 172, y + 60); g.quadraticCurveTo(x + 128, y + 66, x + 104, y + 76); g.quadraticCurveTo(x + 74, y + 70, x + 66, y + 40); g.lineTo(x + 8, y + 34); g.stroke(); g.setLineDash([]); g.fillStyle = '#5a5046'; g.fillRect(x + 137, y + 40, 6, 20); g.strokeStyle = '#5a3a22'; g.lineWidth = 4; g.strokeRect(x + 2, y + 2, w - 4, h - 4); say('Valley of two lakes', X, y + 16, 'italic 800 15px Georgia, serif', '#3a2a1c'); void h; }
  bg('city', '#8a8478'); return c;
}
