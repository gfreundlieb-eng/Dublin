// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Hats that sit on the head, and hair that fits: every hat is drawn close round the skull of the model,
// with a rim that is higher over the forehead than at the neck. Hair is lifted where the skull would
// show through it, and pressed flat where a hat covers it.

const MID = [0, 1.715, -0.009], SIZE = [0.079, 0.101, 0.1], ROUND = 2.4; // the skull as a rounded egg: middle, half width, height above the middle, half depth
const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
/** How much of its full width the skull has at a height. */
const slice = h => h <= MID[1] ? 1 : Math.max(0, 1 - ((h - MID[1]) / SIZE[1]) ** ROUND) ** (1 / ROUND);
/** Height of the rim at angle a (0 = forehead). */
const rim = (a, front, back) => mix(back, front, 0.5 + 0.5 * Math.cos(a));

/** The hats. S = class Shape of outfits.js, head = number of the bone, y = moves a height to this body. */
export function buildHats(S, head, y) {
  const out = {}, N = 40, at = (a, h, off, zo = 0) => { const k = slice(h); return [Math.sin(a) * (SIZE[0] * k + off), y(h), MID[2] + zo + Math.cos(a) * (SIZE[2] * k + off)]; };
  // a skin over n steps round and m steps up; f(angle, 0..1) = a place
  const skin = (s, f, m, n = N, a0 = 0, a1 = Math.PI * 2) => { const p = (i, j) => f(a0 + (a1 - a0) * i / n, j / m, i); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) s.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1)); };
  // a rolled edge: thick = how far it stands off, tall = how high it is
  const band = (s, line, tall, off, thick, rib = 0) => skin(s, (a, t, i) => { const w = t * Math.PI * 2, h = line(a) + tall * (0.5 - 0.5 * Math.cos(t * Math.PI)); return at(a, h, off + thick * Math.sin(Math.min(w, Math.PI * 2) / 2) ** 0.6 + (i % 2 ? rib : 0)); }, 7);
  // a peak in front: from the rim forward and a little down
  const peak = (s, line, off, long, down, wide) => { for (const low of [0, 0.004]) skin(s, (a, t) => { const p = at(a, line(a), off), e = Math.max(0, Math.cos(a / wide * Math.PI / 2)) ** 0.6; return [p[0] * (1 + 0.1 * t * e), p[1] + 0.003 - low * (1 - t) - down * t * t * e - 0.0002, p[2] + long * t * e]; }, 4, 18, -wide, wide); };

  { // knitted hat: a folded, ribbed band and a soft crown with a little room above the head
    const s = new S(head), L = a => rim(a, 1.75, 1.69); band(s, L, 0.043, 0.006, 0.0075, 0.0022);
    skin(s, (a, t, i) => { const h0 = L(a) + 0.03, u = t * Math.PI / 2, top = 1.839; const p = at(a, h0, 0.009), c = Math.cos(u) ** 0.72, r = i % 2 ? 1 : 0.982; return [p[0] * c * r, mix(p[1], y(top), Math.sin(u)), (p[2] - MID[2] + 0.004) * c * r + MID[2] - 0.004 - 0.008 * t]; }, 9); out.beanie = s.mesh(); }
  { // flat cap: low, fuller to the front, where it rests on the short peak
    const s = new S(head), L = a => rim(a, 1.757, 1.712), edge = a => { const f = 0.5 + 0.5 * Math.cos(a), p = at(a, 1.75, 0.012 + 0.012 * f * f); p[1] = y(mix(1.776, 1.779, f)); return p; };
    skin(s, (a, t) => { const e = edge(a); if (t <= 0.4) { const u = t / 0.4, p = at(a, L(a), 0.005), q = Math.sin(u * Math.PI / 2); return p.map((v, i) => mix(v, e[i], i === 1 ? u : q)); }
      const u = (t - 0.4) / 0.6, c = [0, y(1.834), -0.026], g = Math.sin(u * Math.PI / 2); return [mix(e[0], c[0], u), mix(e[1], c[1], g ** 0.9), mix(e[2], c[2], u)]; }, 15);
    peak(s, L, 0.004, 0.047, 0.014, 1.15); out.cap = s.mesh(); }
  { // Santa hat: white fur round the head, the point falls to the side and ends in a ball
    const s = new S(head), L = a => rim(a, 1.749, 1.695), d = [0.8, -0.6], e = [0.6, 0.8];
    const row = [[1.76, 1.09, 0, 0], [1.79, 1.06, 0, 0.02], [1.822, 0.9, 0.006, 0.16], [1.848, 0.68, 0.024, 0.5], [1.859, 0.49, 0.053, 0.95], [1.85, 0.36, 0.083, 1.5], [1.822, 0.26, 0.105, 2.0], [1.785, 0.16, 0.117, 2.4], [1.76, 0.07, 0.121, 2.6]];
    skin(s, (a, t) => { const q = t * (row.length - 1), i = Math.min(row.length - 2, Math.floor(q)), g = q - i, R = [0, 1, 2, 3].map(c => mix(row[i][c], row[i + 1][c], g)), low = R[0] + (t === 0 ? L(a) - 1.75 + 0.02 : (L(a) - 1.722) * Math.max(0, 1 - t * 4)), k = R[1], x = Math.sin(a) * SIZE[0] * k, z = Math.cos(a) * SIZE[2] * k, u = x * d[0] + z * d[1], v = x * e[0] + z * e[1], w = R[2] + u * Math.cos(R[3]);
      return [d[0] * w + e[0] * v, y(low) - u * Math.sin(R[3]), MID[2] + d[1] * w + e[1] * v]; }, 16, 28);
    s.reg = 1; band(s, L, 0.038, 0.004, 0.015, 0.002);
    const c = [d[0] * 0.123, y(1.748), MID[2] + d[1] * 0.123]; skin(s, (a, t, i) => { const p = t * Math.PI, r = 0.021 * (i % 2 ? 1 : 0.93); return [c[0] + Math.sin(a) * Math.sin(p) * r, c[1] - Math.cos(p) * r, c[2] + Math.cos(a) * Math.sin(p) * r]; }, 8, 14); out.santa = s.mesh(); }
  { // cap of the police: dark band, a round top that stands out a little, shining peak, badge
    const s = new S(head), L = a => rim(a, 1.752, 1.718), T = a => rim(a, 1.79, 1.752), edge = a => { const p = at(a, 1.74, 0.033); p[1] = y(rim(a, 1.82, 1.794)); return p; };
    skin(s, (a, t) => { const p = at(a, 1.74, 0.0075), e = edge(a); p[1] = y(T(a)); if (t <= 0.4) { const u = t / 0.4; return p.map((v, i) => mix(v, e[i], i === 1 ? u ** 1.4 : u)); } if (t <= 0.6) { const u = (t - 0.4) / 0.2; return [e[0] * (1 - 0.06 * u), e[1] + 0.007 * u, MID[2] + (e[2] - MID[2]) * (1 - 0.06 * u)]; }
      const u = (t - 0.6) / 0.4, q = 1 - u; return [e[0] * 0.94 * q, mix(e[1] + 0.007, y(1.831), u ** 0.6), MID[2] + (e[2] - MID[2]) * 0.94 * q]; }, 10);
    s.reg = 1; skin(s, (a, t) => { const p = at(a, 1.74, 0.0075); p[1] = y(mix(L(a), T(a), t)); return p; }, 2); peak(s, L, 0.006, 0.05, 0.022, 1.1);
    s.reg = 2; s.box(-0.012, y(1.778), MID[2] + 0.114, 0.012, y(1.806), MID[2] + 0.134); out.garda = s.mesh(); }
  { // helmet of the hurlers, with the guard before the face
    const s = new S(head); skin(s, (a, t) => { const low = mix(1.662, 1.758, sm(0.75, 1.15, Math.PI - Math.abs(a - Math.PI) < 1.15 ? 1.15 - (Math.PI - Math.abs(a - Math.PI)) + 0.75 : 0)), h = mix(low, 1.76, Math.min(1, t * 2.5)); if (t <= 0.4) return at(a, Math.min(h, 1.75), 0.017).map((v, i) => i === 1 ? y(h) : v);
      const u = (t - 0.4) / 0.6 * Math.PI / 2, p = at(a, 1.74, 0.017), c = Math.cos(u) ** 0.8; return [p[0] * c, mix(y(1.76), y(1.848), Math.sin(u)), MID[2] + (p[2] - MID[2]) * c]; }, 10);
    s.reg = 1; for (const h of [1.63, 1.668, 1.706]) { s.rod([-0.092, y(h), 0.035], [-0.052, y(h), 0.13], 0.0035, 4); s.rod([-0.052, y(h), 0.13], [0.052, y(h), 0.13], 0.0035, 4); s.rod([0.052, y(h), 0.13], [0.092, y(h), 0.035], 0.0035, 4); }
    for (const x of [-0.04, 0.04]) s.rod([x, y(1.63), 0.131], [x, y(1.765), 0.108], 0.0035, 4); out.helmet = s.mesh(); }
  { // the wig of a barrister: rows of small curls over the head, three rolls on each side, a tail at the neck
    const s = new S(head), L = a => rim(a, 1.776, 1.668); skin(s, (a, t) => { const u = t * Math.PI / 2, p = at(a, Math.min(1.75, L(a)), 0.012), c = Math.cos(u) ** 0.75, w = 1 + 0.035 * Math.abs(Math.sin(t * 16)); return [p[0] * c * w, mix(y(L(a)), y(1.838), Math.sin(u)), MID[2] + (p[2] - MID[2]) * c * w]; }, 22);
    s.reg = 1; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) for (const z of [-0.052, 0.0]) { const h = 1.728 - i * 0.031; s.rod([q * 0.1, y(h), z - 0.022], [q * 0.1, y(h), z + 0.024], 0.0145, 10); } for (const x of [-0.016, 0.016]) s.rod([x, y(1.67), -0.118], [x * 1.3, y(1.56), -0.128], 0.011, 8); out.wig = s.mesh(); }
  { // the hat of a witch: a wide brim and a long point that bends to the back
    const s = new S(head), L = a => rim(a, 1.768, 1.742); skin(s, (a, t) => { const p = at(a, 1.76, 0.006), q = at(a, 1.76, 0.085), g = t < 0.5 ? t * 2 : 2 - t * 2; return [mix(p[0], q[0], g), y(L(a)) + (t < 0.5 ? 0 : 0.005) + 0.012 * g * Math.sin(a * 3), mix(p[2], q[2], g)]; }, 6);
    skin(s, (a, t) => { const p = at(a, 1.76, 0.007), k = (1 - t) ** 1.15; return [p[0] * k + 0.03 * t * t * t, y(L(a)) + 0.27 * t - 0.03 * t * t * t, MID[2] + (p[2] - MID[2]) * k - 0.09 * t * t * t]; }, 14);
    s.reg = 1; skin(s, (a, t) => { const p = at(a, 1.76, 0.0095), k = (1 - 0.1 * t) ** 1.15; return [p[0] * k, y(L(a)) + 0.003 + 0.027 * t, MID[2] + (p[2] - MID[2]) * k]; }, 2); out.witch = s.mesh(); }
  { // green top hat: brim, a tall crown that gets a little wider, a black band with a buckle
    const s = new S(head), L = a => rim(a, 1.768, 1.742), top = 0.135; skin(s, (a, t) => { const p = at(a, 1.76, 0.006), q = at(a, 1.76, 0.05), g = t < 0.5 ? t * 2 : 2 - t * 2; return [mix(p[0], q[0], g), y(L(a)) + (t < 0.5 ? 0 : 0.006) + 0.012 * g * g * Math.abs(Math.sin(a)), mix(p[2], q[2], g)]; }, 6);
    skin(s, (a, t) => { const p = at(a, 1.76, 0.007 + 0.01 * t * t), h = Math.min(1, t / 0.8), q = t > 0.8 ? 1 - (t - 0.8) / 0.2 : 1; return [p[0] * q, y(L(a)) + top * h, MID[2] + (p[2] - MID[2]) * q]; }, 10);
    s.reg = 1; skin(s, (a, t) => { const p = at(a, 1.76, 0.0105); return [p[0], y(L(a)) + 0.004 + 0.03 * t, p[2]]; }, 2); s.reg = 2; { const f = at(0, 1.76, 0.013), h = y(L(0)) + 0.002; for (const [x0, y0, x1, y1] of [[-0.02, 0, 0.02, 0.007], [-0.02, 0.028, 0.02, 0.035], [-0.02, 0, -0.013, 0.035], [0.013, 0, 0.02, 0.035]]) s.box(x0, h + y0, f[2] - 0.004, x1, h + y1, f[2] + 0.004); } out.tophat = s.mesh(); }
  return out;
}

/** Asks the head of a body how far its skin is from the middle of the skull in a direction. */
export function skullOf(body, dy) {
  const P = body.P, T = []; for (let t = 0; t < body.I.length; t += 3) { const v = [body.I[t], body.I[t + 1], body.I[t + 2]]; if (v.every(i => body.R[i] === 0 && P[i * 3 + 1] - dy > 1.61)) T.push(v.map(i => [P[i * 3], P[i * 3 + 1] - dy - MID[1], P[i * 3 + 2] - MID[2]])); }
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const E = T.map(([a, b, c]) => { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); return [a, u, w, cross(a, u), cross(u, w)]; });
  const cast = d => { let far = 0; for (const [a, u, w, q, n] of E) { const det = -dot(d, n); if (Math.abs(det) < 1e-12) continue; const m = cross(d, a), i = dot(w, m) / det, j = -dot(u, m) / det; if (i < -1e-4 || j < -1e-4 || i + j > 1.0002) continue; const t = dot(a, n) / dot(d, n); if (t > far && t < 0.15) far = t; } return far; };
  // asked once for a net of directions (4.5 degrees), read between the knots after that
  const A = 80, H = 32, net = new Float32Array((A + 1) * (H + 1)).fill(-1), knot = (i, j) => { const n = j * (A + 1) + i; if (net[n] < 0) { const a = i / A * Math.PI * 2, e = (j / H - 0.38) * Math.PI / 1.24, c = Math.cos(e); net[n] = cast([Math.sin(a) * c, Math.sin(e), Math.cos(a) * c]); } return net[n]; };
  return d => { const u = (Math.atan2(d[0], d[2]) / Math.PI / 2 + 1) % 1 * A, v = Math.max(0, Math.min(H - 1e-3, (Math.asin(Math.max(-1, Math.min(1, d[1]))) * 1.24 / Math.PI + 0.38) * H)), i = Math.min(A - 1, Math.floor(u)), j = Math.floor(v), f = u - i, g = v - j, q = [knot(i, j), knot(i + 1, j), knot(i, j + 1), knot(i + 1, j + 1)]; if (q.some(x => !x)) return cast(d); return mix(mix(q[0], q[1], f), mix(q[2], q[3], f), g); };
}
/** Hair that fits this head: never under the skin and, with hat = true, flat where a hat covers it. */
export function fitHair(hair, far, dy, hat) {
  const P = Float32Array.from(hair.P);
  for (let i = 0; i < P.length; i += 3) {
    const h = P[i + 1] - dy, a = Math.atan2(P[i], P[i + 2] - MID[2]), over = Math.max(sm(1.712, 1.728, h), sm(-0.35, -0.6, Math.cos(a)) * sm(1.635, 1.65, h)), under = hat ? sm(-0.012, 0.008, h - rim(a, 1.752, 1.7)) : 0; if (!over && !under) continue;
    const v = [P[i], h - MID[1], P[i + 2] - MID[2]], l = Math.hypot(...v) || 1e-6, f = far(v.map(q => q / l)); if (!f) continue;
    let to = mix(l, Math.max(l, f + 0.0035), over); if (hat) to = mix(to, Math.min(to, f + 0.004), under); for (let c = 0; c < 3; c++) P[i + c] = v[c] * to / l + MID[c] + (c === 1 ? dy : 0);
  }
  return { ...hair, P };
}
