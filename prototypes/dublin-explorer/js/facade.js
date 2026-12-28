// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// House fronts with depth. Two parts: window sills, hoods, bands and shop boards that stick out of the
// wall (real shapes), and windows and doors that lie behind it (worked out for each pixel in the shader).
import { C } from './builder.js';
import { L } from './textures.js';

const S = 512, STONE = C('#d6cebd'), PAINT = C('#f2efe8');
/** Where the painted sills and hoods lie in the wall pictures: [left, top, right, bottom, metres in front of the wall, colour]. */
const PARTS = {
  [L.brickBay]: [[138, 427, 374, 447, 0.11, STONE]], [L.brickBay2]: [[138, 427, 374, 447, 0.11, STONE]],
  [L.renderBay]: [[132, 416, 380, 438, 0.11, PAINT]],
  [L.classicBay]: [[134, 440, 378, 462, 0.15, STONE], [128, 62, 384, 80, 0.22, STONE]],
};

/** A flat box on a wall: front, top, bottom and both ends. P(u, y, v): u along the wall, y up, v out of it. */
export function ledge(b, P, u0, u1, y0, y1, v, layer, col, uv) {
  const t = uv || [0, 0, (u1 - u0) / 3, (y1 - y0) / 3], face = (a, c, d, e, q) => b.quad(a, c, d, e, q || [[0, 0.1], [0.1, 0.1], [0.1, 0], [0, 0]], layer, col);
  const A = P(u0, y0, v), B = P(u1, y0, v), D = P(u1, y1, v), E = P(u0, y1, v), a = P(u0, y0, 0), c = P(u1, y0, 0), d = P(u1, y1, 0), e = P(u0, y1, 0);
  face(A, B, D, E, [[t[0], t[3]], [t[2], t[3]], [t[2], t[1]], [t[0], t[1]]]); b.nearby(() => { face(E, D, d, e); face(a, c, B, A); face(B, c, d, D); face(a, A, E, e); });
}
/** Sills and hoods for every window of a wall. P as above, from u0 on, bays windows of width bw, floors rows of height fh. */
export function sills(b, P, layer, u0, y0, bays, bw, floors, fh) {
  for (const [x0, t, x1, m, v, col] of PARTS[layer] || []) for (let f = 0; f < floors; f++) for (let i = 0; i < bays; i++) { const u = u0 + i * bw, y = y0 + (f + 1) * fh; b.nearby(() => ledge(b, P, u + x0 / S * bw, u + x1 / S * bw, y - m / S * fh, y - t / S * fh, v, L.white, col)); }
}
/** The front of a house from makeHouse: sills, a band above the ground floor, and for shops and pubs a name board with a cornice. */
export function dressFront(b, mid, yaw, w, h) {
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (u, y, v) => [mid[0] + u * c + v * s, y, mid[1] - u * s + v * c], a = -w / 2, e = w / 2;
  sills(b, P, h.layer, a, h.gh, h.bays, w / h.bays, h.floors, h.fh);
  if (h.ground === L.shop || h.ground === L.pub) { const pub = h.ground === L.pub, top = (pub ? 34 : 38) / S, low = (pub ? 118 : 128) / S, y = t => h.gh * (1 - t);
    ledge(b, P, a + 0.04, e - 0.04, y(low), y(top), 0.13, h.ground, h.col, [0.002, top, h.gur - 0.002, low]);
    ledge(b, P, a, e, y(top), h.gh + 0.06, 0.3, L.white, h.col);
    for (let i = 0; i <= h.gur; i++) { const u = Math.min(e - 0.2, Math.max(a, a + i * w / h.gur - 0.1)); ledge(b, P, u, u + 0.2, 0, y(low), 0.07, L.white, h.col); } // a flat column between two shops
  } else ledge(b, P, a, e, h.gh - 0.12, h.gh + 0.1, 0.09, L.portland, C('#d8d0bf'));
}

/**
 * Windows and doors behind the wall, worked out in the shader: hole() gives the opening around a point of a
 * wall picture and how far the glass lies behind it, recess() follows the look into it. No triangles needed.
 */
export const RECESS = `
uniform float uRecess;
// px = size of a screen pixel in the picture: the opening is that much larger, so that no line of glass stays on the wall
// openings as left, top, right, bottom in the picture; depth in metres, 0 = plain wall
vec4 hole(int l, vec2 f, vec2 px, out float depth){
  vec4 r = vec4(0.0); depth = 0.0;
  if (l == 2 || l == 3) { r = vec4(150, 86, 362, 428); depth = 0.17; }
  else if (l == 4) { r = vec4(155, 104, 357, 416); depth = 0.15; }
  else if (l == 10) { r = vec4(165, 104, 347, 446); depth = 0.19; }
  else if (l == 5) { r = f.x < 0.7 ? vec4(40, 150, 340, 480) : vec4(372, 150, 472, 512); depth = f.x < 0.7 ? 0.2 : 0.55; }
  else if (l == 7) { r = f.x < 0.5 ? vec4(34, 154, 226, 416) : vec4(294, 154, 486, 416); depth = 0.12; }
  else if (l == 6) { r = vec4(170, 200, 342, 492); depth = 0.2; }
  r = r / 512.0 + vec4(-1, -1, 1, 1) * min(vec2(0.003) + px, vec2(0.02)).xyxy; if (f.x <= r.x || f.x >= r.z || f.y <= r.y || f.y >= r.w) depth = 0.0;
  return r;
}
// uv moves to the point one really sees; side = the direction of the inner wall one looks at (0 = glass or door);
// returns how much of the sun and sky gets there
float recess(int l, inout vec2 uv, vec2 px, vec3 n, vec3 gu, vec3 gv, vec3 look, vec3 sun, float dist, inout vec3 side, out float deep){
  float depth, open = 1.0; vec2 f = fract(uv); vec4 r = hole(l, f, px, depth); depth *= uRecess * smoothstep(75.0, 45.0, dist); deep = 0.0; if (depth <= 0.002) return open;
  vec3 way = look * (depth / max(0.12, -dot(look, n))); vec2 d = vec2(dot(way, gu), dot(way, gv));
  vec2 t = vec2(d.x > 0.0 ? (r.z - f.x) / max(d.x, 1e-6) : (r.x - f.x) / min(d.x, -1e-6), d.y > 0.0 ? (r.w - f.y) / max(d.y, 1e-6) : (r.y - f.y) / min(d.y, -1e-6));
  float k = min(1.0, min(t.x, t.y)); deep = k * depth; vec2 p = f + d * k; uv += d * k;
  if (k < 1.0) side = t.x < t.y ? normalize(gu) * -sign(d.x) : normalize(gv) * -sign(d.y);
  float up = dot(sun, n); if (up > 0.02) { vec3 w = sun * (deep / max(up, 0.1)); vec2 q = p + vec2(dot(w, gu), dot(w, gv)), e = vec2(0.012); vec2 a = smoothstep(r.xy - e, r.xy + e, q) * smoothstep(r.zw + e, r.zw - e, q); open = k < 1.0 ? max(a.x * a.y, 0.0) : a.x * a.y; }
  return open;
}`;
/** Colour of the inner walls of an opening: white plaster in brick, otherwise like the front. */
export const REVEAL = `(l == 2 || l == 3 ? vec3(0.80, 0.77, 0.71) : l == 4 ? vec3(0.93) : l == 10 ? vec3(0.82, 0.78, 0.69) : l == 6 ? vec3(0.86, 0.84, 0.79) : vC.rgb * 0.95)`;
