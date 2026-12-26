// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Procedural noise: patterns that are calculated and never repeat. Several layers of noise, and noise that bends
// other noise, make clouds with ragged edges, banks of mist that drift along the ground, and puddles.

/** For every shader that draws to the screen. uNoise = how much (0 = off), time in seconds. Needs dice() of evening.js. */
export const NOISE = `
uniform vec2 uNoise;
float pn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(dice(vec3(i, 7.0)), dice(vec3(i + vec2(1, 0), 7.0)), f.x), mix(dice(vec3(i + vec2(0, 1), 7.0)), dice(vec3(i + 1.0, 7.0)), f.x), f.y); }
const mat2 TURN = mat2(1.6, 1.2, -1.2, 1.6); // each layer is twice as fine and turned, so that no grid shows
float fbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * pn(p); p = TURN * p + 3.7; a *= 0.5; } return s * 1.067; }
float bent(vec2 p, float t){ vec2 q = vec2(pn(p + t), pn(p + vec2(5.2, 1.3) - t * 0.7)); return fbm(p + 1.7 * q); }
// banks of mist: how much more (or less) mist lies between the eye and a place, d metres away
float mistBanks(vec3 p, vec3 eye, float d){
  if (uNoise.x <= 0.0 || d < 4.0) return 0.0;
  vec3 at = mix(eye, p, 0.7); float low = exp(-max(0.0, at.y - 0.3) * 0.32), t = uNoise.y;
  float m = pn(at.xz * 0.055 + vec2(t * 0.05, t * 0.021)) * 0.6 + pn(at.xz * 0.17 - vec2(t * 0.06, -t * 0.03)) * 0.4;
  return uNoise.x * low * smoothstep(0.42, 0.85, m) * smoothstep(4.0, 45.0, d);
}`;
/** For the wet ground: 1 in a puddle, 0 on ground that is only damp; ragged edges, a few large ones and many small. */
export const PUDDLE = `
float puddle(vec2 p){ float n = bent(p * 0.33, 0.0) * 0.72 + pn(p * 1.9) * 0.16 + pn(p * 5.3) * 0.12; return smoothstep(0.50, 0.56, n); }`;
