// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// The city map: zoom and move, names only where there is room for them, and switches for what is shown.

/** What the map shows of the world, in metres. */
const VIEW = { x0: -1255, x1: 560, z0: -470, z1: 590 };
const AREAS = [['River Liffey', -480, 92, '#3f6c88'], ['Dublin Bay', 470, 110, '#3f6c88'], ['Smithfield', -770, -60], ['Temple Bar', -245, 124], ["St Stephen's Green", 40, 440, '#3d6b2c'], ['Sandycove', 392, 350], ['Merrion Square', 235, 350]];
export const GROUPS = [['sights', '🟡 Sights'], ['tourists', '❓ Tourists'], ['places', '🔵 Little places'], ['pubs', '☘ Pubs'], ['shops', '🛍️ Shops'], ['people', '💬 People'], ['transport', '🚊 Transport']];
const FONT = 'Nunito, sans-serif', clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class CityMap {
  /**
   * o: image { c, x0, z0, sx, nx, nz } = the ground as a picture, streets [{ name, pts }], tram = points of the line, dart = its two ends,
   * me { x, z, yaw }, items [{ id, group, x, z, name, col, ink, sign, size, go, done, target, first }], show { group: false }, max = strongest zoom, onSelect(item or null)
   */
  constructor(cv, o) {
    this.cv = cv; this.o = o; this.k = 1; this.cx = (VIEW.x0 + VIEW.x1) / 2; this.cz = (VIEW.z0 + VIEW.z1) / 2; this.sel = null; this.ptr = new Map(); this.moved = 0; this.resize();
    cv.addEventListener('pointerdown', e => { if (!this.ptr.size) this.moved = 0; try { cv.setPointerCapture(e.pointerId); } catch { /* the finger is already gone */ } this.ptr.set(e.pointerId, this.at(e)); });
    cv.addEventListener('pointermove', e => this.drag(e));
    const up = (e, tap) => { if (!this.ptr.delete(e.pointerId)) return; if (tap && !this.ptr.size && this.moved < 8) this.tap(...this.at(e)); };
    cv.addEventListener('pointerup', e => up(e, true)); cv.addEventListener('pointercancel', e => up(e, false));
    cv.addEventListener('wheel', e => { e.preventDefault(); this.zoom(Math.exp(-clamp(e.deltaY, -120, 120) * 0.0025), ...this.at(e)); }, { passive: false });
    cv.addEventListener('dblclick', e => this.zoom(2, ...this.at(e)));
    cv.addEventListener('keydown', e => { const s = 60 / this.sc, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (m) { this.cx += m[0]; this.cz += m[1]; this.later(); } else if (e.key === '+' || e.key === '=') this.zoom(1.5); else if (e.key === '-') this.zoom(1 / 1.5); else return; e.preventDefault(); });
    this.ro = new ResizeObserver(() => { if (cv.isConnected) { this.resize(); this.draw(); } else this.ro.disconnect(); }); this.ro.observe(cv);
  }
  at(e) { const b = this.cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  resize() { const b = this.cv.getBoundingClientRect(); this.w = Math.max(1, b.width); this.h = Math.max(1, b.height); this.dpr = Math.min(2, devicePixelRatio || 1); this.cv.width = this.w * this.dpr; this.cv.height = this.h * this.dpr; this.fit = Math.min(this.w / (VIEW.x1 - VIEW.x0), this.h / (VIEW.z1 - VIEW.z0)); }
  /** Screen pixels for one metre. */
  get sc() { return this.fit * this.k; }
  px(x, z) { return [this.w / 2 + (x - this.cx) * this.sc, this.h / 2 + (z - this.cz) * this.sc]; }
  world(u, v) { return [this.cx + (u - this.w / 2) / this.sc, this.cz + (v - this.h / 2) / this.sc]; }
  /** Zooms so that the place under (u, v) stays where it is. */
  zoom(f, u = this.w / 2, v = this.h / 2) { const [x, z] = this.world(u, v); this.k = clamp(this.k * f, 1, this.o.max); this.cx = x - (u - this.w / 2) / this.sc; this.cz = z - (v - this.h / 2) / this.sc; this.later(); }
  show(x, z, k) { this.k = clamp(k, 1, this.o.max); this.cx = x; this.cz = z; this.later(); }
  /** Zoom at which the map fills the window from top to bottom. */
  get full() { return this.h / (VIEW.z1 - VIEW.z0) / this.fit; }
  whole() { this.show((VIEW.x0 + VIEW.x1) / 2, (VIEW.z0 + VIEW.z1) / 2, 1); }
  /** The map never leaves the window; what is smaller than the window stays in the middle. */
  hold() { const f = (c, a, b, n) => { const half = n / 2 / this.sc; return b - a <= half * 2 ? (a + b) / 2 : clamp(c, a + half, b - half); }; this.cx = f(this.cx, VIEW.x0, VIEW.x1, this.w); this.cz = f(this.cz, VIEW.z0, VIEW.z1, this.h); this.cv.style.touchAction = this.k > 1.01 ? 'none' : 'pan-y'; }
  drag(e) {
    const old = this.ptr.get(e.pointerId); if (!old) return; const now = this.at(e); this.moved += Math.hypot(now[0] - old[0], now[1] - old[1]);
    if (this.ptr.size === 1) { this.cx -= (now[0] - old[0]) / this.sc; this.cz -= (now[1] - old[1]) / this.sc; this.later(); }
    else if (this.ptr.size === 2) { const other = [...this.ptr].find(([id]) => id !== e.pointerId)[1], d0 = Math.hypot(old[0] - other[0], old[1] - other[1]), d1 = Math.hypot(now[0] - other[0], now[1] - other[1]); this.moved += 8; this.cx -= (now[0] - old[0]) / 2 / this.sc; this.cz -= (now[1] - old[1]) / 2 / this.sc; if (d0 > 8) this.zoom(d1 / d0, (now[0] + other[0]) / 2, (now[1] + other[1]) / 2); }
    this.ptr.set(e.pointerId, now);
  }
  tap(u, v) { let best = null, bd = 26; for (const i of this.seen()) { const q = this.px(i.x, i.z), x = q[0] + (i.dx || 0), y = q[1] + (i.dy || 0), d = Math.hypot(x - u, y - v); if (d < bd) { bd = d; best = i; } } this.select(best); }
  select(i) { this.sel = i; this.o.onSelect(i); this.later(); }
  seen() { return this.o.items.filter(i => i.first || i.target || this.o.show[i.group] !== false); }
  later() { if (this.wait) return; this.wait = true; requestAnimationFrame(() => { this.wait = false; if (this.cv.isConnected) this.draw(); }); }
  draw() {
    this.hold(); const { o, w, h, k, sc } = this, g = this.cv.getContext('2d'), M = o.image, used = [...(o.blocked || [])], P = (x, z) => this.px(x, z); this.names = [];
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); g.fillStyle = '#cdc0a8'; g.fillRect(0, 0, w, h);
    { const [a, b] = P(M.x0, M.z0), east = P(M.x0 + M.nx * M.sx, 0)[0]; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(M.c, a, b, M.nx * M.sx * sc, M.nz * M.sx * sc); if (east < w) { g.fillStyle = '#5c8caa'; g.fillRect(east - 1, 0, w - east + 1, h); } }
    const free = (x, y, a, e) => x >= 2 && y >= 2 && x + a <= w - 2 && y + e <= h - 2 && !used.some(q => x < q[0] + q[2] && x + a > q[0] && y < q[1] + q[3] && y + e > q[1]);
    const line = (pts, col, width, dash) => { g.save(); g.lineJoin = g.lineCap = 'round'; if (dash) g.setLineDash(dash); g.strokeStyle = col; g.lineWidth = width; g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...P(p[0], p[1]))); g.stroke(); g.restore(); };
    if (o.show.transport !== false) { line(o.tram, '#fbf8f0', 5); line(o.tram, '#6a3d94', 2.6); const [a, b] = o.dart, mid = [330, 80], q = []; for (let i = 0; i <= 16; i++) { const t = i / 16, n = 1 - t; q.push([n * n * a[0] + 2 * n * t * mid[0] + t * t * b[0], n * n * a[1] + 2 * n * t * mid[1] + t * t * b[1]]); } line(q, '#1e7a3c', 2.6, [7, 6]); }
    // signs: the important ones last, so that they lie on top
    const [mx, my] = P(o.me.x, o.me.z), list = this.seen().map(i => ({ i, p: P(i.x, i.z).map((q, n) => q + ((n ? i.dy : i.dx) || 0)), s: (i.size || 9) * (i.first || i === this.sel ? 1 : clamp(0.62 + k * 0.16, 0.62, 1.15)) })).filter(q => q.p[0] > -20 && q.p[0] < w + 20 && q.p[1] > -20 && q.p[1] < h + 20).sort((a, b) => this.rank(b.i) - this.rank(a.i));
    for (const { i, p: [x, y], s } of list) { g.beginPath(); g.arc(x, y, s + 2, 0, 7); g.fillStyle = i === this.sel || i.target ? '#c62828' : '#fff'; g.fill(); g.beginPath(); g.arc(x, y, s, 0, 7); g.fillStyle = i.col; g.fill(); if (s > 5.5 && i.sign) { g.fillStyle = i.ink || '#fff'; g.font = `900 ${Math.round(s * 1.25)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(i.sign, x, y + 0.5); } used.push([x - s, y - s, s * 2, s * 2]); }
    { g.save(); g.translate(mx, my); g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fillStyle = 'rgba(198,40,40,0.2)'; g.fill(); g.rotate(-o.me.yaw + Math.PI); g.beginPath(); g.moveTo(0, -12); g.lineTo(8, 9); g.lineTo(0, 5); g.lineTo(-8, 9); g.closePath(); g.fillStyle = '#c62828'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); g.restore(); used.push([mx - 10, my - 10, 20, 20]); }
    // names: the most important first; a name without room is left out until you zoom in
    const text = (t, x, y, col, halo) => { g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = halo; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); }; g.textBaseline = 'middle'; g.textAlign = 'left';
    const put = (i, a, u, v) => { text(i.name, u, v + 8, i.done ? '#16673f' : '#1d2421', '#fbf8f0'); used.push([u - 3, v, a + 6, 16]); this.names.push(i.name); };
    for (const { i, p: [x, y], s } of [...list].reverse()) { if (this.rank(i) > 3 && k < (i.group === 'pubs' || i.group === 'places' ? 2.2 : 3)) continue; g.font = `800 ${i === this.sel || i.first ? 14 : 13}px ${FONT}`; const a = g.measureText(i.name).width, r = s + 5; for (const [u, v] of [[x - a / 2, y - r - 15], [x + r, y - 8], [x - r - a, y - 8], [x - a / 2, y + r - 1]]) if (free(u, v, a, 16)) { put(i, a, u, v); break; }
      if (this.rank(i) < 2 && !this.names.includes(i.name)) put(i, a, clamp(x - a / 2, 4, w - a - 4), y - r - 15); } // the destination always has its name
    if (k > 1.3) for (const [t, x, z, col] of AREAS) { g.font = `italic 800 13px ${FONT}`; const a = g.measureText(t).width, [u, v] = P(x, z); if (free(u - a / 2, v - 8, a, 16)) { text(t, u - a / 2, v, col || '#7a6a4c', 'rgba(251,248,240,0.8)'); used.push([u - a / 2 - 3, v - 8, a + 6, 16]); this.names.push(t); } }
    if (k > 1.8) for (const st of o.streets) { g.font = `700 12px ${FONT}`; const a = g.measureText(st.name).width; let best = null; for (let i = 1; i < st.pts.length; i++) { const A = P(...st.pts[i - 1]), B = P(...st.pts[i]), l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (l < a * 0.9) continue; for (const t of [0.5, 0.3, 0.7]) { const c = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; let n = Math.atan2(B[1] - A[1], B[0] - A[0]); if (n > Math.PI / 2 + 0.01) n -= Math.PI; if (n < -Math.PI / 2 - 0.01) n += Math.PI; const e = Math.abs(Math.cos(n)) * a + 13, f = Math.abs(Math.sin(n)) * a + 13; if (free(c[0] - e / 2, c[1] - f / 2, e, f)) { best = [c, n, e, f]; break; } } if (best) break; } // along the street
      if (best) { const [c, n, e, f] = best; g.save(); g.translate(...c); g.rotate(n); text(st.name, -a / 2, 0, '#5d574b', 'rgba(251,248,240,0.9)'); g.restore(); used.push([c[0] - e / 2, c[1] - f / 2, e, f]); this.names.push(st.name); } }
  }
  /** 0 = most important. */
  rank(i) { return i === this.sel ? 0 : i.target ? 1 : i.first ? 2 : i.group === 'sights' ? 3 : i.group === 'pubs' || i.group === 'places' ? 4 : 5; }
}

/** The small round map at the bottom: the player in the middle, the way the camera looks is up. */
export class MiniMap {
  /** o: image as in CityMap, reach() = metres from the middle to the rim. */
  constructor(cv, o) { this.cv = cv; this.o = o; this.s = 0; this.last = ''; new ResizeObserver(() => { const s = cv.clientWidth, d = Math.min(2, devicePixelRatio || 1); if (s && s !== this.s) { this.s = s; cv.width = cv.height = Math.round(s * d); this.d = d; this.last = ''; } }).observe(cv); }
  /** me { x, z, yaw }, yaw of the camera, items as in CityMap, aim = [x, z] of the destination or null. */
  draw(me, yaw, items, aim) {
    const now = [me.x.toFixed(1), me.z.toFixed(1), me.yaw.toFixed(2), yaw.toFixed(2), items.length, items.stamp, aim].join(); if (!this.s || now === this.last) return; this.last = now;
    const g = this.cv.getContext('2d'), R = this.s / 2, k = R / this.o.reach(), M = this.o.image, c = Math.cos(yaw), s = Math.sin(yaw), at = (x, z) => { const a = (x - me.x) * k, b = (z - me.z) * k; return [a * c - b * s, a * s + b * c]; };
    g.setTransform(this.d, 0, 0, this.d, R * this.d, R * this.d); g.save(); g.beginPath(); g.arc(0, 0, R, 0, 7); g.clip(); g.fillStyle = '#cdc0a8'; g.fillRect(-R, -R, R * 2, R * 2);
    g.save(); g.rotate(yaw); g.scale(k, k); g.translate(-me.x, -me.z); g.drawImage(M.c, M.x0, M.z0, M.nx * M.sx, M.nz * M.sx); g.restore();
    const dot = (x, y, r, col, sign, ink, rim = '#fff') => { g.beginPath(); g.arc(x, y, r + 1.3, 0, 7); g.fillStyle = rim; g.fill(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); if (sign) { g.fillStyle = ink || '#fff'; g.font = `900 ${Math.round(r * 1.5)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sign, x, y + 0.5); } };
    for (const i of items) { if (i.target || i.group === 'shops') continue; const [x, y] = at(i.x, i.z); if (x * x + y * y > (R + 8) * (R + 8)) continue; if (i.done) dot(x, y, 2.4, i.col); else dot(x, y, i.group === 'sights' ? 6 : 4.8, i.col, i.sign, i.ink); }
    if (aim) { let [x, y] = at(...aim); const l = Math.hypot(x, y), m = R - 9; if (l > m) { x *= m / l; y *= m / l; } dot(x, y, 6, '#c62828', '!'); } // far away: on the rim, in the right direction
    g.rotate(yaw - me.yaw + Math.PI); g.beginPath(); g.moveTo(0, -9); g.lineTo(6, 7); g.lineTo(0, 4); g.lineTo(-6, 7); g.closePath(); g.fillStyle = '#c62828'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.stroke(); g.restore();
  }
}
