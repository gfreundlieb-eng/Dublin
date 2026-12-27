// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Signs of the day trips, all on one picture: the station, the fish shops, the arrows of the cliff path, the poster in
// the hostel. The names of the shops and boats are made up.

/** Where each one is: x, y, width, height of 512. */
const AT = { station: [0, 0, 512, 96], chips: [0, 96, 512, 80], fish: [0, 176, 512, 64], green: [0, 240, 128, 64], purple: [128, 240, 128, 64], edge: [256, 240, 256, 64], poster: [0, 304, 208, 208], seal: [208, 304, 304, 96], boatA: [208, 400, 152, 40], boatB: [360, 400, 152, 40], feet: [208, 440, 152, 72], dart: [360, 440, 152, 72] };
/** The four corners of a sign for quad(): bottom left, bottom right, top right, top left. */
export const signUV = n => { const [x, y, w, h] = AT[n].map(v => v / 512), m = 0.002; return [[x + m, y + h - m], [x + w - m, y + h - m], [x + w - m, y + m], [x + m, y + m]]; };
/** The pubs of the day trips: two name boards, a board with today's soup, the sign over the door. Upper half: names. */
const TV = { abbey: [0, 0, 512, 76], stream: [0, 76, 512, 76], soup: [0, 152, 200, 280], hang1: [200, 152, 156, 180], hang2: [356, 152, 156, 180] };
export const tavernUV = n => { const [x, y, w, h] = TV[n].map(v => v / 512), m = 0.003; return [[x + m, y + h - m], [x + w - m, y + h - m], [x + w - m, y + m], [x + m, y + m]]; };
export function paintTaverns(cv) {
  const c = cv(), g = c.getContext('2d'); g.fillStyle = '#17110d'; g.fillRect(0, 0, 512, 512); g.textAlign = 'center'; g.textBaseline = 'middle'; const say = (t, x, y, font, col) => { g.font = font; g.fillStyle = col; g.fillText(t, x, y); };
  const board = (n, bg, fg, t) => { const [x, y, w, h] = TV[n]; g.fillStyle = bg; g.fillRect(x, y, w, h); g.strokeStyle = fg; g.lineWidth = 2; g.strokeRect(x + 6, y + 7, w - 12, h - 14); say(t, x + w / 2 + 2, y + h / 2 + 4, '900 47px Georgia, serif', '#0008'); say(t, x + w / 2, y + h / 2 + 2, '900 47px Georgia, serif', fg); };
  board('abbey', '#12301f', '#f0cf76', 'THE ABBEY TAVERN'); board('stream', '#16303f', '#f3e4bd', 'THE BLOODY STREAM');
  { const [x, y, w, h] = TV.soup; g.fillStyle = '#23282a'; g.fillRect(x, y, w, h); g.strokeStyle = '#8a5f3a'; g.lineWidth = 12; g.strokeRect(x + 6, y + 6, w - 12, h - 12); say('Today', 100, y + 44, 'italic 700 36px Georgia, serif', '#f2efe2'); ['seafood chowder', 'brown bread', 'hot apple tart', 'music at eight'].forEach((t, i) => say(t, 100, y + 96 + i * 38, '600 21px Georgia, serif', i === 3 ? '#f0cf76' : '#e2ddcc')); g.fillStyle = '#c94a3a'; g.beginPath(); g.moveTo(100, y + 262); g.bezierCurveTo(66, y + 236, 86, y + 224, 100, y + 240); g.bezierCurveTo(114, y + 224, 134, y + 236, 100, y + 262); g.fill(); }
  for (const [n, bg] of [['hang1', '#12301f'], ['hang2', '#16303f']]) { const [x, y, w, h] = TV[n], X = x + w / 2, Y = y + h / 2; g.fillStyle = bg; g.fillRect(x, y, w, h); g.strokeStyle = '#d9b050'; g.lineWidth = 6; g.strokeRect(x + 7, y + 7, w - 14, h - 14); g.fillStyle = '#e8cf8a'; if (n === 'hang1') { g.fillRect(X - 40, Y - 14, 80, 52); g.fillRect(X - 14, Y - 48, 28, 44); g.fillStyle = bg; for (const d of [-24, 0, 24]) { g.beginPath(); g.arc(X + d, Y + 8, 8, Math.PI, 0); g.fill(); g.fillRect(X + d - 8, Y + 8, 16, 30); } g.beginPath(); g.arc(X, Y - 28, 6, 0, 7); g.fill(); } else for (let i = 0; i < 3; i++) { g.strokeStyle = i ? '#7fb6d0' : '#c94a3a'; g.lineWidth = 11; g.beginPath(); g.moveTo(X - 50, Y - 30 + i * 30); g.bezierCurveTo(X - 25, Y - 55 + i * 30, X, Y - 5 + i * 30, X + 50, Y - 34 + i * 30); g.stroke(); } }
  return c;
}
export function paintTrips(cv) {
  const c = cv(), g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  const bg = (n, col) => { const [x, y, w, h] = AT[n]; g.fillStyle = col; g.fillRect(x, y, w, h); return [x + w / 2, y + h / 2]; }, say = (t, x, y, font, col) => { g.font = font; g.fillStyle = col; g.fillText(t, x, y); };
  { const [x] = bg('station', '#f4f3ec'); g.fillStyle = '#1e7a3c'; g.fillRect(0, 0, 512, 8); g.fillRect(0, 88, 512, 8); say('Binn Éadair', x, 32, 'italic 600 34px Georgia, serif', '#1e7a3c'); say('HOWTH', x, 65, '900 42px Arial, sans-serif', '#1c2230'); }
  { const [x] = bg('chips', '#1d4a6b'); say('THE HUNGRY SEAL', x, 122, '900 44px Georgia, serif', '#fff1cf'); say('fish & chips · chowder · hot tea', x, 157, '700 25px Georgia, serif', '#bfe0ee'); }
  { const [x, y] = bg('fish', '#e9efe9'); say("TODAY'S CATCH", x, y + 2, '900 48px Georgia, serif', '#1f4a5a'); }
  for (const [n, col] of [['green', '#1f8a45'], ['purple', '#6a3a9a']]) { const [x, y] = bg(n, '#f6f4ea'); g.fillStyle = col; g.beginPath(); g.moveTo(x - 46, y - 10); g.lineTo(x + 8, y - 10); g.lineTo(x + 8, y - 24); g.lineTo(x + 48, y); g.lineTo(x + 8, y + 24); g.lineTo(x + 8, y + 10); g.lineTo(x - 46, y + 10); g.fill(); }
  { const [x] = bg('edge', '#f0c419'); say('⚠ CLIFF EDGE', x, 261, '900 31px Arial, sans-serif', '#1b1b1b'); say('Stay on the path', x, 288, '700 24px Arial, sans-serif', '#1b1b1b'); }
  { const [x] = bg('seal', '#fbfaf2'); g.strokeStyle = '#1d5a86'; g.lineWidth = 6; g.strokeRect(212, 308, 296, 88); say('SEAL PUP RESTING', x, 334, '900 28px Arial, sans-serif', '#1d5a86'); say('Please keep back. Its mother', x, 361, '600 19px Arial, sans-serif', '#22313c'); say('is out fishing.', x, 381, '600 19px Arial, sans-serif', '#22313c'); }
  { const [x, y] = bg('boatA', '#1d3f6b'); say('MOLLY B', x, y, '900 29px Arial, sans-serif', '#ffffff'); } { const [x, y] = bg('boatB', '#8c2a22'); say('ST BRENDAN', x, y, '900 23px Arial, sans-serif', '#ffffff'); }
  { const [x, y] = bg('feet', '#9f9a8e'); for (const s of [-1, 1]) { g.fillStyle = '#6b665c'; g.beginPath(); g.ellipse(x + 14, y + s * 13, 17, 8, s * 0.12, 0, 7); g.fill(); g.beginPath(); g.ellipse(x - 20, y + s * 11, 8, 6, 0, 0, 7); g.fill(); g.fillRect(x - 16, y + s * 12 - 3.5, 20, 7); } }
  { const [x, y] = bg('dart', '#1e7a3c'); say('DART', x, y + 2, '900 46px Arial, sans-serif', '#ffffff'); }
  { // the poster: sea, cliffs, a lighthouse and a seal
    const [X, Y, W] = AT.poster, s = g.createLinearGradient(0, Y, 0, Y + 130); s.addColorStop(0, '#f6c98a'); s.addColorStop(1, '#fbe8c4'); g.fillStyle = s; g.fillRect(X, Y, W, 208); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(150, Y + 62, 19, 0, 7); g.fill();
    g.fillStyle = '#2f7a92'; g.fillRect(X, Y + 104, W, 104); g.fillStyle = '#5a7d4a'; g.beginPath(); g.moveTo(0, Y + 62); g.quadraticCurveTo(50, Y + 52, 96, Y + 84); g.lineTo(112, Y + 118); g.lineTo(0, Y + 134); g.fill(); g.fillStyle = '#7c6a58'; g.beginPath(); g.moveTo(74, Y + 74); g.lineTo(96, Y + 84); g.lineTo(114, Y + 122); g.lineTo(62, Y + 128); g.fill();
    g.fillStyle = '#ffffff'; g.fillRect(82, Y + 50, 12, 32); g.fillStyle = '#b3262e'; g.fillRect(82, Y + 60, 12, 7); g.fillStyle = '#26303a'; g.fillRect(80, Y + 42, 16, 9);
    g.fillStyle = '#5a5f68'; g.beginPath(); g.ellipse(150, Y + 138, 21, 25, 0, 0, 7); g.fill(); g.fillStyle = '#8b9098'; g.beginPath(); g.ellipse(150, Y + 146, 12, 9, 0, 0, 7); g.fill(); g.fillStyle = '#14161a'; for (const d of [-9, 9]) { g.beginPath(); g.arc(150 + d, Y + 132, 4, 0, 7); g.fill(); } g.beginPath(); g.ellipse(150, Y + 142, 4, 3, 0, 0, 7); g.fill();
    g.fillStyle = '#2f7a92'; g.fillRect(118, Y + 157, 64, 12); say('DAY TRIPS', 104, Y + 25, '900 32px Georgia, serif', '#8c2a22'); say('from Dublin', 104, Y + 189, 'italic 700 26px Georgia, serif', '#ffffff'); }
  return c;
}
