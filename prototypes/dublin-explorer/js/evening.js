// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// A rainy Dublin evening in the look of a PlayStation 2 game: sunset sky, warm lamps and windows,
// wet ground that mirrors the street, rain, muted clothes, faceted people and a little film grain.
// The person's reference is a short video (design/game-brief.md); nothing is copied from it.
import { m4, frustumPlanes } from './math.js';
import { CROKE } from './layout.js';

export const LAMPS = 12; // how many light sources near the camera light the picture at once

const DUSK = { sun: [-0.898, 0.292, 0.329], sunCol: [0.62, 0.3, 0.15], sky: [0.5, 0.49, 0.62], ground: [0.4, 0.33, 0.32],
  fogCol: [0.3, 0.235, 0.3], fog: [25, 330], skyTop: [0.15, 0.13, 0.27], skyHor: [0.98, 0.42, 0.15] };
// the same evening in soft pink mist: what the picture turns to with mist_mood
const MIST = { sunCol: [0.7, 0.37, 0.23], sky: [0.57, 0.5, 0.58], ground: [0.43, 0.34, 0.33], fogCol: [0.44, 0.29, 0.3], fog: [12, 290], skyTop: [0.3, 0.19, 0.25], skyHor: [0.96, 0.54, 0.32] };
// other times of day; each stands in for DUSK
const LIGHTS = {
  day: { sun: [0.45, 0.78, 0.43], sunCol: [0.66, 0.59, 0.46], sky: [0.72, 0.77, 0.85], ground: [0.55, 0.51, 0.46], fogCol: [0.8, 0.86, 0.93], fog: [70, 460], skyTop: [0.24, 0.47, 0.8], skyHor: [0.78, 0.87, 0.95] },
  night: { sun: [-0.62, 0.62, 0.48], sunCol: [0.27, 0.33, 0.52], sky: [0.4, 0.44, 0.66], ground: [0.27, 0.27, 0.36], fogCol: [0.075, 0.085, 0.15], fog: [25, 320], skyTop: [0.018, 0.026, 0.075], skyHor: [0.16, 0.15, 0.25] },
  morning: { sun: [0.72, 0.4, 0.57], sunCol: [0.5, 0.45, 0.37], sky: [0.6, 0.64, 0.7], ground: [0.42, 0.42, 0.43], fogCol: [0.63, 0.66, 0.7], fog: [5, 150], skyTop: [0.56, 0.63, 0.73], skyHor: [0.9, 0.82, 0.72] },
  storm: { sun: [-0.7, 0.55, 0.45], sunCol: [0.18, 0.19, 0.22], sky: [0.64, 0.69, 0.79], ground: [0.45, 0.46, 0.5], fogCol: [0.22, 0.25, 0.3], fog: [8, 190], skyTop: [0.12, 0.14, 0.18], skyHor: [0.34, 0.36, 0.4] },
};
const soft = {}; for (const k in DUSK) soft[k] = [...DUSK[k]];
/** The light of a scene: a name of LIGHTS, or else the usual evening; mood = how much soft pink mist. */
export const lightOf = (name, mood = 0) => { if (LIGHTS[name]) return LIGHTS[name]; if (!mood) return DUSK; for (const k in MIST) for (let i = 0; i < MIST[k].length; i++) soft[k][i] = DUSK[k][i] + (MIST[k][i] - DUSK[k][i]) * mood; return soft; };
/** The light between two: k = 0 is a, 1 is b. The sun keeps its length. */
export const mixLight = (a, b, k, out = {}) => { for (const q in DUSK) { const o = out[q] ||= [0, 0, 0].slice(0, DUSK[q].length); for (let i = 0; i < o.length; i++) o[i] = a[q][i] + (b[q][i] - a[q][i]) * k; } const s = out.sun, l = Math.hypot(...s) || 1; for (let i = 0; i < 3; i++) s[i] /= l; return out; };

/** For every shader that draws to the screen. */
export const EVENING = `
uniform vec4 uEve; // how much evening (0 to 1), wet ground, PS2 look, time in seconds
uniform vec4 uLamp[${LAMPS}]; uniform vec3 uLampCol[${LAMPS}]; uniform vec3 uBounce; uniform float uLampGlow, uLampMost; // place and strength of the nearest lights; uLampCol: colour times strength, worked out once (Evening.pick); uLampMost: how bright a lit wall may get
uniform int uHalos; // the lit mist of how many lights can be in the picture; they come first (Evening.sort)
uniform float uHome; // in how many of the windows somebody has switched on the light
const vec3 WARM = vec3(1.0, 0.56, 0.2), EMBER = vec3(1.0, 0.4, 0.09), CLEAR = vec3(0.98, 0.78, 0.56); // the colour of a bulb, of glowing coal, of a new street lamp
float dice(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
vec3 lampLight(vec3 p, vec3 n, float near){
  vec3 s = vec3(0.0); if (uLampGlow <= 0.0) return vec3(0.0);
  // the floodlights of Croke Park: white light on everything inside the stadium
  vec2 e = abs(p.xz - vec2(${CROKE.c[0]}.0, ${CROKE.c[1]}.0)) - vec2(${CROKE.px + CROKE.walk}.0, ${CROKE.pz + CROKE.walk}.0); float flood = (1.0 - smoothstep(4.0, 22.0, max(e.x, e.y))) * (0.45 + 0.55 * max(0.0, n.y)) * 0.36;
  for (int i = 0; i < ${LAMPS}; i++) { if (uLamp[i].w <= 0.0) break; vec3 d = uLamp[i].xyz - p; float q = dot(d, d); if (q >= 324.0) continue; float f = 1.0 - q / 324.0; f = f * f / (1.0 + q * 0.09); s += uLampCol[i] * f * (max(0.0, dot(n, d) * inversesqrt(q + 0.01) * 0.75 + 0.25) * near + uBounce * (0.2 - 0.2 * n.y)); } // the second part: what the ground under the lamp throws back
  return (s * 1.9 + vec3(0.92, 0.97, 1.0) * flood) * uLampGlow;
}
// like an eye: up to a point everything is as bright as it is; beyond it the brightness levels off, or pale stone under many lamps turns plain white
vec3 calm(vec3 c){ if (uLampGlow <= 0.0) return c; float m = max(c.r, max(c.g, c.b)), k = uLampMost * 0.6, r = uLampMost - k; return m > k ? c * (k + r * (1.0 - exp((k - m) / r))) / m : c; }
// the long golden reflection of each light on something wet
vec3 lampStreaks(vec3 p, vec3 n, vec3 v, float a2){
  float s = 0.0, all = 0.0, nv = dot(n, v); vec3 gold = vec3(0.0); if (uLampGlow <= 0.0) return vec3(0.0); // gold: the colour of the lights, the nearest count most
  for (int i = 0; i < ${LAMPS}; i++) { if (uLamp[i].w <= 0.0) break; vec3 d = uLamp[i].xyz - p; float q = dot(d, d), near = 1.0 / (1.0 + q); gold += uLampCol[i] * near; all += uLamp[i].w * near; if (q >= 3600.0 || d.y < 0.0) continue; float k = inversesqrt(q + 0.01), nh = dot(n, d) * k + nv; if (nh <= 0.0) continue;
    float t = (2.0 + 2.0 * dot(d, v) * k) / (nh * nh) - 1.0; if (t < 8.0 * a2) s += uLamp[i].w * exp(-t / a2) * (1.0 - q / 3600.0); } // t: how steep the water would have to lie to mirror this light here; beyond 8 * a2 nothing of it is seen
  return (all > 0.0 ? gold / all : WARM) * (1.25 * s / (s + 0.7)) * uLampGlow;
}
// the lit mist around each light between the eye and z metres along dir
vec3 lampHalos(vec3 eye, vec3 dir, float z){
  vec3 s = vec3(0.0); if (uLampGlow <= 0.0) return vec3(0.0);
  for (int i = 0; i < uHalos; i++) { vec3 d = uLamp[i].xyz - eye; float t = clamp(dot(d, dir), 0.0, z); vec3 e = d - dir * t; float q = dot(e, e); if (q < 9.0) s += uLampCol[i] * 0.035 / (q + 0.09) * (1.0 - q / 9.0) * smoothstep(0.5, 4.0, t); }
  return s * uLampGlow;
}
`;

/** For the sky shader: the evening sky in direction d. */
export const DUSK_SKY = `
vec3 duskSky(vec3 d){
  float y = max(d.y, 0.0), west = pow(max(dot(normalize(d.xz + 1e-4), normalize(uSun.xz)) * 0.5 + 0.5, 0.0), 1.6);
  vec3 low = mix(uFogCol * vec3(1.667, 1.021, 0.867), uSkyHor, west), c = mix(low, uSkyTop, 1.0 - exp(-y * mix(5.0, 2.6, west)));
  vec2 uv = d.xz / (y + 0.16) * vec2(0.9, 1.7) + uEve.w * vec2(0.006, 0.002);
  float cl = nz(uv) * 0.5 + nz(uv * 2.3 + 7.0) * 0.32 + nz(uv * 5.1) * 0.18, thick = smoothstep(0.42, 0.72, cl), rim = thick * (1.0 - smoothstep(0.55, 0.85, cl));
  c = mix(c, mix(uFogCol * vec3(0.667, 0.638, 0.8), low * 0.55, exp(-y * 5.0)), thick * 0.8) + low * rim * 0.5 * exp(-y * 2.0);
  if (uSkyTop.b < 0.13) { vec2 s = d.xz / (abs(d.y) + 0.35) * 70.0; vec2 k = floor(s), f = fract(s) - 0.5; float a = dice(vec3(k, 5.0)); c += vec3(0.9, 0.93, 1.0) * step(0.975, a) * smoothstep(0.16, 0.0, length(f - (vec2(fract(a * 91.0), fract(a * 57.0)) - 0.5) * 0.5)) * (1.0 - thick) * smoothstep(0.06, 0.3, d.y) * (0.65 + 0.35 * sin(uEve.w * 2.0 + a * 900.0)) * (1.0 - smoothstep(0.08, 0.13, uSkyTop.b)); } // stars come out one after the other
  return mix(uFogCol, c, smoothstep(-0.05, 0.03, d.y));
}`;

/** For the static shader: wet ground. uMirror = the street seen in a mirror lying on the ground. */
export const WET = `
uniform sampler2D uMirror; uniform mat4 uMirrorVP; uniform float uMirrorSet; // the camera the mirror was drawn for; 0 = off, 1 = on, more = softer and stronger
vec3 wetGround(vec3 c, vec3 n, float wet, float clear){
  vec3 v = normalize(uCam - vW); float t = uEve.w, dist = length(uCam - vW);
  // rings of raindrops
  vec2 g = vW.xz * 2.6, id = floor(g); float r1 = dice(vec3(id, 3.0)), ph = fract(t * 1.3 + r1), r2 = dice(vec3(id, floor(t * 1.3 + r1)));
  vec2 e = fract(g) - 0.5 - (vec2(r2, fract(r2 * 57.0)) - 0.5) * 0.5; float len = length(e), ring = exp(-pow((len - ph * 0.42) * 26.0, 2.0)) * (1.0 - ph) * step(0.45, r2) * (1.0 - smoothstep(8.0, 16.0, dist));
  vec3 up = normalize(vec3(n.x, max(n.y, 0.2) * 3.2, n.z)); // water lies flatter than the stones under it
  float deep = uNoise.x > 0.0 ? puddle(vW.xz) * min(1.0, uNoise.x) * smoothstep(0.8, 0.97, n.y + 0.15) : 0.0; up = normalize(mix(up, vec3(0.0, 1.0, 0.0), deep * 0.85)); // and quite flat in a puddle
  up = normalize(up + vec3(e.x, 0.0, e.y) / max(len, 0.02) * ring * 0.35);
  float f = 0.06 + 0.94 * pow(1.0 - max(dot(up, v), 0.0), 4.0), pool = uNoise.x > 0.0 ? 0.62 + 0.45 * deep : smoothstep(0.35, 0.7, dice2(vW.xz * 0.35)) * 0.5 + 0.5; c *= 1.0 - 0.3 * deep;
  float gold = max(0.0, c.r - 1.12 * c.b) * (0.7 + 0.6 * pool); // where a lamp already lights the ground, the wet makes it shine: soft round pools of light
  vec3 seen = uFogCol * 1.25; float more = max(0.0, uMirrorSet - 1.0);
  float pond = smoothstep(0.3, 0.62, deep); // only where water stands one sees houses, lights and people in it, clearly, not drawn out into stripes
  if (uMirrorSet > 0.5 && pond > 0.01) { vec4 m = uMirrorVP * vec4(vW, 1.0); vec2 at = m.xy / m.w * 0.5 + 0.5 + up.xz * 0.05; vec3 s = vec3(0.0);
    for (int i = 0; i < 4; i++) s += texture(uMirror, at + vec2(float(i & 1) - 0.5, float(i >> 1) - 0.5) * 0.004).rgb * 0.25;
    seen = mix(seen, s, pond * (1.0 - smoothstep(0.35, 0.9, abs(vW.y - 0.06)))); } // on a bridge the mirror lies too low
  float cover = clamp(wet * pool * (0.22 + 0.3 * deep + 1.0 * f) * (1.0 + 0.45 * more), 0.0, 0.9);
  cover = mix(cover * 0.72, clamp(wet * ${Number(window.CONFIG.street_mirror.value).toFixed(3)} * (0.45 + 0.55 * f), 0.0, 0.92), pond); c = mix(c, seen, cover * clear); // elsewhere only a wet sheen
  c += vec3(1.0, 0.62, 0.28) * gold * ${Number(window.CONFIG.street_shine.value).toFixed(3)} * wet * clear;
  return c + lampStreaks(vW, normalize(mix(n, vec3(0.0, 1.0, 0.0), 0.45)), v, 0.03) * wet * pool * clear * ${Number(window.CONFIG.street_gold.value).toFixed(3)}; // the golden shine of the lamps
}`;

const RAIN_VS = `#version 300 es
precision highp float; uniform mat4 uVP; uniform vec3 uCam; uniform float uTime; uniform vec4 uLamp[${LAMPS}]; uniform float uWarmth[${LAMPS}]; uniform float uSpark; out float vA; out vec3 vLit;
const vec2 Q[6] = vec2[6](vec2(-1, 0), vec2(1, 0), vec2(1, 1), vec2(-1, 0), vec2(1, 1), vec2(-1, 1));
float r(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
void main(){ float k = float(gl_InstanceID); vec2 q = Q[gl_VertexID]; vec3 box = vec3(22.0, 11.0, 22.0), fall = vec3(0.9, -9.0 - 3.0 * r(k + 0.7), 0.4);
  vec3 p = mod(vec3(r(k), r(k + 0.31), r(k + 0.59)) * box + fall * uTime - uCam, box) - box * 0.5; float d = length(p); p += uCam;
  p += normalize(fall) * -0.42 * q.y + normalize(cross(fall, p - uCam)) * q.x * (0.0035 + 0.0006 * d); vA = (1.0 - q.y) * smoothstep(0.6, 2.0, d) * (1.0 - smoothstep(7.0, 11.0, d)); gl_Position = uVP * vec4(p, 1.0);
  // forward scattering: a drop sends most of the light on in the direction it came from, so the rain sparkles where one looks towards a lamp
  vLit = vec3(0.0); if (uSpark > 0.0) { vec3 e = normalize(p - uCam); for (int i = 0; i < ${LAMPS}; i++) { vec3 l = uLamp[i].xyz - p; float d2 = dot(l, l); if (d2 > 220.0 || uLamp[i].w <= 0.0) continue; float c = dot(e, l * inversesqrt(d2 + 0.01)), g = 0.82, ph = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5); float k = uWarmth[i]; vLit += (k < 0.0 ? mix(vec3(1.0, 0.56, 0.2), vec3(1.0, 0.4, 0.09), -k) : mix(vec3(1.0, 0.56, 0.2), vec3(0.98, 0.78, 0.56), k)) * uLamp[i].w * ph / (3.0 + d2) * uSpark; } vLit = min(vLit * 1.5, vec3(1.6)); } }`;
const RAIN_FS = `#version 300 es
precision highp float; in float vA; in vec3 vLit; uniform vec3 uCol; out vec4 o; void main(){ float k = max(vLit.r, vLit.g); o = vec4(mix(uCol, vLit / max(k, 0.01) * 1.1, min(k, 1.0)), vA * min(0.95, 0.3 + 0.6 * k)); }`;

/** The mirrored picture for the wet ground, the rain, and the choice of lights; r is the Renderer. */
export class Evening {
  constructor(r) {
    this.r = r; const gl = r.gl; this.rain = r.prog(RAIN_VS, RAIN_FS); this.slots = [null, null]; this.waterOn = 0; this.waterY = -2.4; this.clip = 0.16;
    this.lamps = new Float32Array(LAMPS * 4); this.warmth = new Float32Array(LAMPS); this.colour = new Float32Array(LAMPS * 3); this.bounce = [0, 0, 0]; this.set = [0, 0, 0, 0]; this.home = 0.4; this.glow = 0; this.most = 9; this.mood = 0; this.mirrorOn = false; this.drawing = false; this.halos = 0; this.vp = m4.create(); this.inv = m4.create(); this.target(0, 1, 1);
  }
  /** The picture of a mirror: slot 0 = the wet ground, 1 = the water. */
  target(slot, w, h) {
    const gl = this.r.gl, s = this.slots[slot] = this.slots[slot] || { fb: gl.createFramebuffer(), depth: gl.createRenderbuffer(), tex: null }; if (w === s.w && h === s.h) return s; s.w = w; s.h = h; if (s.tex) gl.deleteTexture(s.tex);
    s.tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, s.tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindRenderbuffer(gl.RENDERBUFFER, s.depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, s.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, s.tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, s.depth);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); return s;
  }
  /** Take the lights nearest to a place; the farthest ones fade, so that none switches on suddenly. all = [x, y, z, strength]. */
  pick(all, x, z) {
    const near = []; for (const l of all) { const d = Math.hypot(l[0] - x, l[2] - z); if (d < 75) near.push([d, l]); }
    near.sort((a, b) => a[0] - b[0]); const edge = near.length > LAMPS ? near[LAMPS][0] : 75; this.lamps.fill(0);
    near.slice(0, LAMPS).forEach(([d, l], i) => { this.lamps.set([l[0], l[1], l[2], l[3] * Math.min(1, Math.max(0, (edge - d) / (edge * 0.25)))], i * 4); this.warmth[i] = l[4] ?? (l[1] > 4.5 && Math.abs(Math.sin(l[0] * 12.9 + l[2] * 7.7) * 43.7) % 1 < 0.4 ? 0.8 : 0); }); // two of five street lamps are new ones
    for (let i = 0; i < LAMPS; i++) { const k = this.warmth[i], to = k < 0 ? [1, 0.4, 0.09] : [0.98, 0.78, 0.56], q = Math.abs(k), w = this.lamps[i * 4 + 3]; [1, 0.56, 0.2].forEach((c, j) => { this.colour[i * 3 + j] = (c + (to[j] - c) * q) * w; }); } // colour temperature -1 to 1: glowing coal, a bulb, a new street lamp
  }
  /** The lights whose mist (3 m around them) the camera can see come first; the others need not be asked for each point. planes = frustumPlanes(). */
  sort(planes) {
    const L = this.lamps, C = this.colour, W = this.warmth, swap = (A, n, i, j) => { for (let k = 0; k < n; k++) { const t = A[i * n + k]; A[i * n + k] = A[j * n + k]; A[j * n + k] = t; } }; let n = 0;
    for (let i = 0; i < LAMPS && L[i * 4 + 3] > 0; i++) if (planes.every(p => p[0] * L[i * 4] + p[1] * L[i * 4 + 1] + p[2] * L[i * 4 + 2] + p[3] > -3)) { if (i !== n) { swap(L, 4, i, n); swap(C, 3, i, n); swap(W, 1, i, n); } n++; }
    this.halos = n;
  }
  uniforms(u) {
    const gl = this.r.gl; if (u.uHalos) gl.uniform1i(u.uHalos, this.drawing ? 0 : this.halos); gl.uniform4f(u.uEve, ...this.set.slice(0, 3), this.r.time); gl.uniform4fv(u.uLamp, this.lamps); gl.uniform1f(u.uLampGlow, this.glow); if (u.uLampMost) gl.uniform1f(u.uLampMost, this.most); if (u.uLampCol) gl.uniform3fv(u.uLampCol, this.colour); if (u.uBounce) gl.uniform3fv(u.uBounce, this.bounce); if (u.uHome) gl.uniform1f(u.uHome, this.home);
    if (u.uMirror && !u.uFoam) { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, this.drawing ? this.r.ao.tex[2] : this.slots[0].tex); gl.uniform1i(u.uMirror, 6); gl.uniform1f(u.uMirrorSet, this.mirrorOn && !this.drawing ? 1 + this.mood : 0); gl.uniformMatrix4fv(u.uMirrorVP, false, this.slots[0].vp || this.vp); }
    if (u.uClipY) gl.uniform1f(u.uClipY, this.drawing ? this.clip : -1000); // the ground itself (up to 15 cm high) must not hide what it mirrors
  }
  /**
   * Has a mirror to be drawn anew? Only in every second picture, the two in turn: what it shows is soft and rippled, and the
   * shaders look up each point where it was when the mirror was drawn (slot.vp), so that nothing slides when the camera turns.
   */
  due(slot, n, cam) { const s = this.slots[slot]; if (!s || !s.vp || n - s.n > 2 || Math.hypot(cam[0] - s.cam[0], cam[1] - s.cam[1], cam[2] - s.cam[2]) > 2 || (n & 1) === slot) { this.stamp = n; return true; } return false; }
  /** Draw the street upside down, as the wet ground or (water = true) the river shows it. draw(planes) draws the scene. */
  mirror(w, h, draw, water = false) {
    const r = this.r, gl = r.gl, y = water ? this.waterY : 0.06, k = water ? 2.8 : 2.9, to = this.target(water ? 1 : 0, Math.max(1, Math.round(w / k)), Math.max(1, Math.round(h / k))); this.clip = water ? y + 0.03 : 0.16; to.vp = new Float32Array(r.vp); to.cam = [...r.cam]; to.n = this.stamp;
    const flip = m4.create(); flip[5] = -1; flip[13] = 2 * y; m4.mul(this.vp, r.vp, flip); m4.invert(this.inv, this.vp);
    const old = { vp: r.vp, invVP: r.invVP, cam: r.cam, shadowOn: r.shadowOn, aoStrength: r.aoStrength, haze: r.haze, film: r.film, dirt: r.dirt, gloss: r.gloss, relief: r.relief, wet: this.set[1] };
    Object.assign(r, { vp: this.vp, invVP: this.inv, cam: [r.cam[0], 2 * y - r.cam[1], r.cam[2]], shadowOn: 0, aoStrength: 0, haze: 0, film: [0, 1, 0], dirt: [0, 0], gloss: 0, relief: 0 }); this.set[1] = 0; this.drawing = true;
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb); gl.frontFace(gl.CW); r.beginMain(to.w, to.h); if (r.under) gl.enable(r.under); draw([...frustumPlanes(this.vp), [0, 1, 0, -this.clip]]); r.drawCut(); if (r.under) gl.disable(r.under); r.drawSky(); gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]);
    gl.frontFace(gl.CCW); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.set[1] = old.wet; delete old.wet; Object.assign(r, old); this.drawing = false;
  }
  drawRain(amount) {
    const r = this.r, gl = r.gl, pr = this.rain; gl.useProgram(pr.p); gl.uniformMatrix4fv(pr.u.uVP, false, r.vp); gl.uniform3fv(pr.u.uCam, r.cam); gl.uniform1f(pr.u.uTime, r.time % 1000); gl.uniform3f(pr.u.uCol, 0.72, 0.66, 0.68); gl.uniform4fv(pr.u.uLamp, this.lamps); gl.uniform1fv(pr.u.uWarmth, this.warmth); gl.uniform1f(pr.u.uSpark, this.glow * (this.spark ?? 1));
    gl.disable(gl.CULL_FACE); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(r.emptyVAO); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, Math.round(1400 * amount)); gl.depthMask(true); gl.disable(gl.BLEND);
  }
}
