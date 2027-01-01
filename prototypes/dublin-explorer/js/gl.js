// Minimal WebGL2 renderer: static batches (texture array), skinned characters, water, sky, shadow map.
import { RECESS, REVEAL } from './facade.js';
import { BAY } from './layout.js';
import { m4 } from './math.js';
import { Occlusion, AO_READ, PACK } from './occlusion.js';
import { Shafts, HAZE } from './shafts.js';
import { FILM } from './film.js';
import { WEAR } from './wear.js';
import { Glow } from './glow.js';
import { NOISE, PUDDLE, dots } from './noise.js';
import { Finish } from './finish.js';
import { MotionBlur } from './blur.js';
import { Particles } from './particles.js';
import { DEEP } from './skin.js';
import { PHOTO, PhotoSky } from './sky.js';
import { Evening, EVENING, DUSK_SKY, WET, LAMPS } from './evening.js';

const HEATH = 47; // short grass and sand: the one solid, tinted layer behind the leaves (textures.js)
const TUFT = 46; // long grass: bends in the wind (moher.js)
export const CUT_LAYER = 24; // layers >= this are alpha-cutout (foliage); below, alpha is a tint mask: 1 = keep texture colour, 0.5 = fully tinted by vertex colour

export const COMMON = `
uniform vec3 uSun, uSunCol, uSky, uGround, uFogCol, uCam; uniform vec2 uFog; uniform float uShadowOn; uniform float uShadowTexel;
uniform highp sampler2DShadow uShadow; uniform highp sampler2D uShadowZ; uniform vec3 uShadowSoft;
// soft shadows: first how far away the thing that blocks the sun is, then a blur as wide as that distance asks for.
// uShadowSoft: blur (in map units) for each unit of depth between the two, the widest blur, 0 = off
float softShadow(vec3 p, bool sunny){
  vec3 a = dFdx(p), b = dFdy(p); float det = a.x * b.y - a.y * b.x; // the lit surface's own slope, so that it does not shade itself
  vec2 slope = abs(det) > 1e-14 ? vec2(b.y * a.z - a.y * b.z, a.x * b.z - b.x * a.z) / det : vec2(0.0); slope *= min(1.0, 1.0 / max(length(slope), 1e-6)); if (!sunny) return 0.0;
  if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0 || p.z > 1.0) return 1.0;
  float turn = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float far = uShadowSoft.y, sum = 0.0, hits = 0.0;
  const mat2 NEXT = mat2(-0.737369, 0.675490, -0.675490, -0.737369); vec2 first = vec2(cos(turn), sin(turn)), dir = first; // each step turns by the golden angle
  for (int i = 0; i < 12; i++) { float q = float(i) / 11.0; vec2 o = dir * q * sqrt(q) * far; dir = NEXT * dir; // close together in the middle, so that thin posts are not missed
    float z = texture(uShadowZ, p.xy + o).r, here = p.z + dot(slope, o) - 0.0012; if (z < here) { sum += here - z; hits += 1.0; } }
  float s = 1.0;
  if (hits > 11.5) s = 0.0;
  else if (hits > 0.5) {
    float wide = clamp(sum / hits * uShadowSoft.x, uShadowTexel * 0.8, far); s = 0.0; dir = first;
    for (int i = 0; i < 16; i++) { vec2 o = dir * sqrt((float(i) + 0.5) / 16.0) * wide; dir = NEXT * dir;
      s += texture(uShadow, vec3(p.xy + o, p.z + dot(slope, o) - 0.0012)); }
    s /= 16.0;
  }
  vec2 rim = abs(p.xy - 0.5) * 2.0; return mix(s, 1.0, smoothstep(0.88, 1.0, max(rim.x, rim.y))); // fade out where the map ends
}
// sunny: does the surface face the sun at all? If not there is nothing to look for
float shadowAt(vec4 sh, bool sunny){
  if (uShadowSoft.z > 0.5) return softShadow(sh.xyz / sh.w * 0.5 + 0.5, sunny);
  vec3 p = sh.xyz / sh.w * 0.5 + 0.5;
  if (p.x < 0.0 || p.x > 1.0 || p.y < 0.0 || p.y > 1.0 || p.z > 1.0) return 1.0;
  float s = 0.0; float t = uShadowTexel;
  s += texture(uShadow, vec3(p.xy + vec2(-0.6, -0.6) * t, p.z - 0.0012));
  s += texture(uShadow, vec3(p.xy + vec2( 0.6, -0.6) * t, p.z - 0.0012));
  s += texture(uShadow, vec3(p.xy + vec2(-0.6,  0.6) * t, p.z - 0.0012));
  s += texture(uShadow, vec3(p.xy + vec2( 0.6,  0.6) * t, p.z - 0.0012));
  return s * 0.25;
}
${AO_READ}
${EVENING}
${NOISE}
${PHOTO}
${FILM}
${HAZE}
uniform float uPbr;
// mist and distance
vec3 aired(vec3 col, vec3 wp){
  float d = length(wp - uCam);
  float far = smoothstep(uFog.x, uFog.y, d); return mix(col, uFogCol, far + (1.0 - far) * (uRayCol.a > 0.0 ? 0.0 : 0.5 * mistBanks(wp, uCam, d))); // with the light shafts, haze() adds the mist
}
// shiny things by the rules of real materials (PBR): roughness widens the highlight (GGX), every surface mirrors more at a flat angle (Fresnel),
// what is mirrored is missing in the colour below, and every lamp shows up as a highlight
float ggx(vec3 n, vec3 v, vec3 l, float a, out float vh){ vec3 h = normalize(v + l); float nh = clamp(dot(n, h), 0.0, 1.0), nl = max(dot(n, l), 0.0), nv = max(dot(n, v), 0.02), a2 = a * a, q = nh * nh * (a2 - 1.0) + 1.0, k = a * 0.5 + 0.01; vh = clamp(dot(v, h), 0.0, 1.0);
  return a2 / (3.1416 * q * q) * nl / (4.0 * (nl * (1.0 - k) + k) * (nv * (1.0 - k) + k)); }
vec3 paint(vec3 col, vec3 base, vec3 n, vec3 wp, float sh, float spec){
  float rough = mix(0.62, 0.16, min(spec, 1.0)), a = rough * rough, vh, nv; vec3 v = normalize(uCam - wp), r = reflect(-v, n), f0 = mix(vec3(0.04 + 0.05 * spec), base, 0.45 * spec * spec); nv = clamp(dot(n, v), 0.0, 1.0);
  vec3 f = f0 + (max(vec3(1.0 - rough), f0) - f0) * pow(1.0 - nv, 5.0);
  vec3 env = mix(uGround * 1.2, uSkySet.x > 0.0 ? mix(uSky * 1.25, photoSky(r, 1.0 + 4.0 * rough), 0.7) : uSky * 1.25, smoothstep(-0.2, 0.6, r.y)); col = col * (1.0 - f) + env * f * 1.15;
  float s = ggx(n, v, uSun, a, vh); col += uSunCol * min(s, 4.0) * (f0 + (1.0 - f0) * pow(1.0 - vh, 5.0)) * sh * sh;
  vec3 lamps = vec3(0.0); if (spec > 0.1 && uLampGlow > 0.0) for (int i = 0; i < ${LAMPS}; i++) { vec3 l = uLamp[i].xyz - wp; float d2 = dot(l, l); if (uLamp[i].w <= 0.0 || d2 > 400.0) continue; l *= inversesqrt(d2 + 1e-4); s = ggx(n, v, l, max(a, 0.05), vh); lamps += uLampCol[i] * uLampGlow * min(s, 8.0) * (f0 + (1.0 - f0) * pow(1.0 - vh, 5.0)) * 9.0 / (2.0 + d2); }
  return col + lamps / (1.0 + 0.8 * max(lamps.r, lamps.g));
}
vec3 light(vec3 base, vec3 n, vec3 wp, float sh, float spec){
  if (spec < 0.01) spec = 0.0; // what is dull stays dull: a rounding error must not turn single rows of points into something shiny
  float ndl = max(dot(n, uSun), 0.0);
  float open = openness(); vec3 amb = mix(uGround, uSky * skyCast(n), n.y * 0.5 + 0.5) * open;
  amb += uBounce * (0.5 - 0.5 * n.y) * (0.35 + 0.65 * sh) * max(uSun.y, 0.0) * uSunCol * open; // the lit ground throws its colour back
  vec3 day = amb + uSunCol * ndl * sh * touch * mix(1.0, open, 0.45), col = base * day;
  vec3 lamps = base * (calm(day + lampLight(wp, n, mix(1.0, touch, 0.7)) * mix(1.0, open, 0.6)) - day); // the light is limited, not the colour: so the joints in a wall stay
  if (spec > 0.0 && uPbr > 0.5) return aired(paint(col, base, n, wp, sh, spec) + lamps, wp);
  if (spec > 0.0) {
    vec3 v = normalize(uCam - wp); vec3 h = normalize(v + uSun);
    col += uSunCol * pow(max(dot(n, h), 0.0), 48.0) * spec * sh;
    vec3 r = reflect(-v, n);
    vec3 env = mix(uGround * 1.2, uSkySet.x > 0.0 ? mix(uSky * 1.25, photoSky(r, 3.0), 0.7) : uSky * 1.25, smoothstep(-0.2, 0.6, r.y));
    col = mix(col, env * 0.9 + col * 0.25, spec * 0.55);
  }
  col += lamps;
  return aired(col, wp);
}`;

const STATIC_VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec2 aUV; layout(location=3) in float aLayer; layout(location=4) in vec4 aCol;
uniform mat4 uVP, uModel, uLightVP; uniform vec3 uWind;
out vec3 vW; out vec3 vN; out vec2 vUV; flat out float vL; out vec4 vC; out vec4 vSh; flat out float vTop;
void main(){ vTop = aPos.y; vec4 w = uModel * vec4(aPos, 1.0); if (aLayer == ${TUFT}.0) { float k = (1.0 - aUV.y) * (0.55 + 0.45 * sin(uWind.z * 2.3 - w.x * 0.35 - w.z * 0.2) + 0.12 * sin(uWind.z * 11.0 + w.x * 3.0)); w.xz += uWind.xy * k * 0.34; w.y -= length(uWind.xy) * k * k * 0.12; } vW = w.xyz; vN = mat3(uModel) * aNrm; vUV = aUV; vL = aLayer; vC = aCol; vSh = uLightVP * w; gl_Position = uVP * w; }`.replace('out vec3 vW;', 'invariant gl_Position; out vec3 vW;'); // the same to the last bit in every program, so that leaves can be drawn twice (drawCut)
// For mirrors: what lies under the mirroring ground (uClipY) is cut off. The graphics chip does that itself where it can (chip), so that no
// point has to be thrown away in the program; otherwise the old way, point by point.
const underVS = (vs, chip) => chip ? vs.replace('#version 300 es', '#version 300 es\n#extension GL_ANGLE_clip_cull_distance : require\nout highp float gl_ClipDistance[1]; uniform float uClipY;').replace(/}$/, ' gl_ClipDistance[0] = vW.y - uClipY; }') : vs;
const underFS = (fs, chip) => chip ? fs : fs.replace('void main(){', 'uniform float uClipY;\nvoid main(){ if (vW.y < uClipY) discard;').replace(/(uniform float uClipY;[^]*?)uniform float uClipY;/, '$1');
// Some programs from one text, each with only what it needs: walls (layers 1 to 11: windows that lie behind the wall), the ground and
// everything else, leaves and railings, and for mirrors the solid things and the leaves. Solid things never throw a point away, so
// the graphics chip can skip all that lies behind something else before it works out colours.
const WALL = l => l >= 1 && l <= 11;
const staticFS = (kind, cut = kind === 'leaf' || kind === 'mirrorleaf', wall = kind === 'wall', mirror = kind.startsWith('mirror')) => `#version 300 es
#define CUT ${cut}
precision highp float; precision highp sampler2DArray;
in vec3 vW; in vec3 vN; in vec2 vUV; flat in float vL; in vec4 vC; in vec4 vSh; flat in float vTop;
uniform sampler2DArray uTex; uniform vec4 uTint; uniform sampler2DArray uNrm; uniform float uRelief, uGloss; uniform vec3 uSkyTop, uSkyHor; uniform float uReliefIx[${CUT_LAYER}]; uniform float uParallax;
${mirror || cut ? COMMON.replace('if (uShadowSoft.z > 0.5)', 'if (false)') : COMMON}
// a room behind the glass: bright under its ceiling lamps, darker below, with shapes of furniture and guests
float roomLight(vec2 uv){ vec2 f = fract(uv); float y = 1.0 - f.y, x = uv.x * 9.0, h = 0.12 + 0.24 * dice(vec3(floor(x), 1.0, 4.0)); float who = smoothstep(h + 0.03, h - 0.03, y) * smoothstep(0.5, 0.38, abs(fract(x) - 0.5));
  return (0.62 + 0.55 * smoothstep(0.1, 0.75, y)) * (1.0 - 0.5 * who) * (0.86 + 0.28 * dice(vec3(floor(uv.x * 2.0), floor(uv.y), 2.0))); }
float dice2(vec2 p){ return pn(p + 91.0); }
${WEAR}
${DEEP}
${PUDDLE}
${WET}
${RECESS}
// normal map without stored tangents: the directions of u and v come from the screen derivatives
vec3 bump(vec3 n, vec3 px, vec3 py, vec2 ux, vec2 uy, vec2 d){
  vec3 a = cross(py, n), b = cross(n, px); vec3 t = a * ux.x + b * uy.x, s = a * ux.y + b * uy.y;
  float len = max(dot(t, t), dot(s, s)); if (len <= 0.0) return n;
  float side = dot(px, a) < 0.0 ? -1.0 : 1.0;
  d *= uRelief * (1.0 - smoothstep(45.0, 80.0, length(vW - uCam)));
  return normalize(n * sqrt(max(0.05, 1.0 - dot(d, d))) + (t * d.x + s * d.y) * side * inversesqrt(len));
}
// what a surface of this roughness mirrors: a glint of the sun and the sky; .a = how much of its own colour it covers
vec4 mirror(vec3 n, float rough, float sh){
  float r = clamp(rough, 0.2, 1.0), k = (1.0 - rough) * (1.0 - rough);
  vec3 v = normalize(uCam - vW), h = normalize(v + uSun), d = reflect(-v, n);
  float f0 = 0.04 + 0.24 * k * k, f = f0 + (1.0 - f0) * k * pow(1.0 - max(dot(n, v), 0.0), 5.0);
  float e = 2.0 / (r * r * r * r) - 2.0;
  float sun = min(2.5, f0 * (e + 8.0) / 8.0 * pow(max(dot(n, h), 0.0), e)) * max(dot(n, uSun), 0.0) * sh;
  // the mirrored street: a row of houses with uneven roofs, the sky above; the rougher, the more blurred
  float az = atan(d.z, d.x) * 7.0, id = floor(az), q = fract(sin(id * 91.7) * 4375.5), soft = 0.012 + 0.4 * rough;
  vec3 house = mix(vec3(0.24, 0.2, 0.2), vec3(0.34, 0.37, 0.42), q) * (0.55 + 0.45 * smoothstep(-0.1, 0.25, d.y));
  vec3 sky = mix(house, uSkySet.x > 0.0 ? photoSky(d, 1.0 + 5.0 * rough) : mix(uSkyHor * 1.05, uSkyTop, smoothstep(0.1, 0.9, d.y)), smoothstep(-soft, soft, d.y - 0.12 - 0.16 * q));
  float cover = clamp(f * k * 1.5 * uGloss, 0.0, 0.85);
  return vec4(sky * cover + uSunCol * sun * uGloss, cover);
}
out vec4 o;
void main(){
  vec3 px = dFdx(vW), py = dFdy(vW); vec2 ux = dFdx(vUV), uy = dFdy(vUV);
  vec2 st = vUV; int l = int(vL + 0.5); vec3 side = vec3(0.0); float open = 1.0, deep = 0.0;
  if (${wall} && uRecess > 0.0 && l > 1 && l < 11 && !(l == 5 && vC.g > 0.99)) { // windows and doors lie behind the wall
    vec3 m = normalize(vN), a = cross(py, m), b = cross(m, px); float det = dot(px, a);
    if (abs(det) > 1e-12) open = recess(l, st, abs(ux) + abs(uy), m, (a * ux.x + b * uy.x) / det, (a * ux.y + b * uy.y) / det, normalize(vW - uCam), uSun, length(vW - uCam), side, deep); }
  float gap = 0.0; if (${kind === 'ground'} && uParallax > 0.0 && l == 12) { float d = length(vW - uCam), ix = uReliefIx[12], some = 1.0 - smoothstep(9.0, 15.0, d); // the gaps between cobblestones: walk along the view into the stone until it is hit
    vec3 m = normalize(vN), a = cross(py, m), b = cross(m, px); float det = dot(px, a); if (some > 0.0 && ix >= 0.0 && abs(det) > 1e-12) { vec3 w = normalize(vW - uCam); float down = max(0.16, -dot(w, m)); vec2 go = vec2(dot(w, a * ux.x + b * uy.x), dot(w, a * ux.y + b * uy.y)) / det * (0.03 * uParallax * some / down);
      float lx = dot(ux, ux), ly = dot(uy, uy), sz = float(textureSize(uNrm, 0).x), lod = 0.5 * log2(max(min(lx, ly), max(lx, ly) / 16.0) * sz * sz + 1e-9); // as sharp as the picture itself, but one look a step instead of up to four
      float n = mix(18.0, 8.0, down), h = 0.0, was = 0.0; vec2 q = vUV; for (float i = 0.0; i < n; i++) { float t = i / n; h = textureLod(uNrm, vec3(vUV + go * t, ix), lod).a; if (h <= t) { float o = was - (t - 1.0 / n), c = t - h; q = vUV + go * (t - c / max(c + o, 1e-4) / n); break; } was = h; q = vUV + go * t; }
      st = q; gap = textureGrad(uNrm, vec3(q, ix), ux, uy).a * some; } }
  vec4 tx = texture(uTex, vec3(vUV, vL)); if (gap > 0.0 || st != vUV && l == 12) tx = textureGrad(uTex, vec3(st, vL), ux, uy); if (deep > 0.0) tx = textureGrad(uTex, vec3(st, vL), ux, uy); bool inner = dot(side, side) > 0.0;
  vec3 base;
  float edge = 1.0; if (CUT) { edge = clamp((tx.a - 0.5) / max(fwidth(tx.a), 0.02) + 0.5, 0.0, 1.0); ${mirror && cut ? 'if (tx.a < 0.5) discard;' : cut ? 'if (edge < 0.04) discard;' : ''} // leaves and railings end softly (alpha to coverage)
    base = tx.rgb * vC.rgb; }
  else base = mix(tx.rgb, tx.rgb * vC.rgb, clamp((1.0 - tx.a) * 2.0, 0.0, 1.0));
  if (inner) base = ${REVEAL};
  base *= uTint.rgb;
  vec3 n = inner ? side : normalize(vN); if (!gl_FrontFacing && !CUT) n = -n;
  float rough = -1.0, lit = 0.0, wet = 0.0;
  if (uEve.x > 0.0) { // evening (0 to 1, so that the day turns slowly): colours a little muted, some windows and all lanterns shine, streets are wet
    base = mix(base, mix(vec3(dot(base, vec3(0.3, 0.59, 0.11))), base, 0.86) * 0.92, uEve.x);
    if (vL == 1.0 && tx.b > 0.6 && tx.b > tx.r * 1.8) lit = step(dice(vec3(floor(vW.xz * 0.22), floor(vW.y * 0.3))), 0.45);
    if (vL == 0.0 && distance(vC.rgb, vec3(1.0, 0.953, 0.769)) < 0.01) lit = 2.0; if (vL == 0.0 && distance(vC.rgb, vec3(1.0, 0.8, 0.502)) < 0.01) lit = 0.8;
    if (${kind === 'ground'} && vN.y > 0.9 && (abs(vL - 13.0) < 1.5 || vL == 22.0)) wet = uEve.y * (vL == 22.0 ? 0.3 : 1.0) * (vW.y < 9.0 ? 1.0 : 0.0);
    base *= 1.0 - 0.38 * wet;
  }
  if (uRelief + uGloss + uEve.x > 0.0 && !CUT) { int li = int(vL + 0.5); float ix = li < ${CUT_LAYER} ? uReliefIx[li] : -1.0;
    if (ix >= 0.0 && !inner) { vec4 m = textureGrad(uNrm, vec3(st, ix), ux, uy); rough = m.b;
      if (uEve.x > 0.0 && l != 12) lit = m.a * step(dice(vec3(floor(vUV), floor(vTop * 10.0))), vL == 5.0 || vL == 7.0 ? 0.92 : uHome) * (0.7 + 0.5 * dice(vec3(floor(vUV) + 9.0, vTop))); ${mirror ? '' : 'n = bump(n, px, py, ux, uy, (m.rg * 255.0 - 128.0) / 127.0);'} } } // mirrors are small and blurred: no bumps, no wear; simple shadows, as on leaves
  if (${!mirror} && !inner && !CUT && lit < 0.05) base = wear(base, normalize(vN), vL, rough, length(vW - uCam));
  float sh = uShadowOn > 0.5 ? shadowAt(vSh, CUT || dot(n, uSun) > 0.0) : 1.0;
  base *= 1.0 - 0.55 * smoothstep(0.25, 0.9, gap); sh *= open; base *= 1.0 - (inner ? 0.35 : 0.22) * smoothstep(0.0, 0.25, deep); // less sky gets in
  vec3 c = CUT && vC.a < 0.01 ? base * 1.15 : light(base, n, vW, sh, inner ? 0.0 : 1.0 - vC.a); // coloured glass inside houses shines by itself
  if (CUT && vC.a >= 0.01) c += leafDeep(base, n, vW, sh) * (1.0 - smoothstep(uFog.x, uFog.y, length(vW - uCam)));
  if (rough >= 0.0 && uGloss > 0.0 && wet < 0.12) { vec4 g = mirror(n, rough, sh); float clear = (1.0 - max(0.0, wet) / 0.12) * (1.0 - smoothstep(uFog.x, uFog.y, length(vW - uCam))); c = c * (1.0 - g.a * clear) + g.rgb * clear; }
  if (uEve.x > 0.0) { float clear = 1.0 - smoothstep(uFog.x, uFog.y * 1.6, length(vW - uCam)); // light carries farther through the mist
    c = mix(c, vec3(1.0, 0.66, 0.27) * (0.62 + 0.9 * dot(tx.rgb, vec3(0.3, 0.59, 0.11))) * max(lit, 0.6) * (lit > 1.5 || vL == 1.0 ? 1.0 : roomLight(st)), min(lit, 1.0) * clear * 0.94 * uEve.x);
    if (wet > 0.0) c = wetGround(c, n, wet, clear); }
  o = vec4(film(haze(c, normalize(vW - uCam), 1.0 / gl_FragCoord.w) + (${!mirror} && uEve.x > 0.0 ? lampHalos(uCam, normalize(vW - uCam), length(vW - uCam)) : vec3(0.0))), edge);
}`;

const SKIN_VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNrm; layout(location=2) in vec2 aUV; layout(location=3) in float aReg;
layout(location=5) in uvec4 aJ; layout(location=6) in vec4 aW;
uniform mat4 uBones[26]; uniform mat4 uVP, uModel, uLightVP; uniform float uShow[11]; uniform vec4 uFace, uMood, uEye; uniform vec2 uMore; uniform float uInk; uniform vec3 uCam; // uEye: middle of the left eye, how much bigger; uMore: eyes shut, freckles; uInk: the line round a person
out vec3 vW; out vec3 vN; out vec2 vUV; flat out int vR; out vec3 vObj;
void main(){
  int r = int(aReg + 0.5);
  if (uShow[r] < 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  mat4 sk = aW.x * uBones[aJ.x] + aW.y * uBones[aJ.y] + aW.z * uBones[aJ.z] + aW.w * uBones[aJ.w];
  vec3 p = aPos; float fy = p.y - uMood.z, on = smoothstep(1.535, 1.58, fy) * uMood.w; // faces differ: width, jaw, nose, length; corners of the mouth, brows
  if (on > 0.0) { float f = smoothstep(0.0, 0.06, p.z), g = exp(-p.x * p.x / 0.00025) * exp(-pow((fy - 1.657) / 0.017, 2.0)) * smoothstep(0.09, 0.105, p.z);
    p.x *= 1.0 + on * (uFace.x + uFace.y * (1.0 - smoothstep(1.585, 1.66, fy))); p.z += uFace.z * g; p.y -= uFace.w * max(0.0, 1.642 - fy) * f * smoothstep(1.55, 1.6, fy);
    p.y += uMood.x * 0.0042 * exp(-pow((abs(p.x) - 0.024) / 0.009, 2.0)) * exp(-pow((fy - 1.628) / 0.009, 2.0)) * f; p.y += uMood.y * 0.0028;
    vec2 q = vec2(abs(p.x) - uEye.x, p.y - uEye.y), qs = q / vec2(0.021, 0.019); float z = exp(-dot(qs, qs)) * smoothstep(0.03, 0.06, p.z); // bigger eyes, with everything round them; blinking
    p.x += sign(p.x) * q.x * uEye.w * z; p.y += q.y * uEye.w * 1.25 * z; float lid = uMore.x * smoothstep(0.03, 0.019, abs(q.x)) * smoothstep(0.019, 0.012, abs(q.y)) * smoothstep(0.03, 0.06, p.z); p.y = mix(p.y, uEye.y - 0.004 + (p.y - uEye.y) * 0.06, lid); }
  vec4 w = uModel * (sk * vec4(p, 1.0));
  if (uInk > 0.0) { vec3 d = w.xyz - uCam; float l = length(d); w.xyz += normalize(mat3(uModel) * (mat3(sk) * aNrm)) * uInk * (0.0008 + 0.00075 * min(l, 7.0)) * (1.0 - smoothstep(9.0, 14.0, l)) + d / l * 0.035; } // a little bigger and a little farther away: only the edge shows
  vW = w.xyz; vN = mat3(uModel) * (mat3(sk) * aNrm); vUV = aUV; vR = r; vObj = aPos;
  gl_Position = uVP * w;
}`;
// People never throw a point away, so the graphics chip works out colours only for what is seen of a person, not for all layers of skin, shirt and coat.
const SKIN_FS = `#version 300 es
precision highp float; uniform float uClipY;
in vec3 vW; in vec3 vN; in vec2 vUV; flat in int vR; in vec3 vObj; uniform mat4 uLightVP;
uniform sampler2D uTex; uniform int uMode; uniform vec3 uSkin, uHair; uniform vec3 uRegCol[11]; uniform int uPattern; uniform vec3 uPatCol, uShirt, uCloth; uniform float uHighlight; uniform int uCoat; uniform vec4 uMood, uEye; uniform vec2 uMore; uniform float uInk;
// cloth: 1 knitted, 2 denim, 3 wool, 4 quilted jacket, 5 checked; q = place on the cloth in metres
float cloth(int k, vec2 q, float near, out float bulge) {
  bulge = 0.0; float v = 1.0; near *= 1.0 - smoothstep(0.25, 0.6, max(fwidth(q.x), fwidth(q.y)) * 130.0); // threads finer than a pixel would flicker
  if (k == 1) { float c = q.x * 95.0, r = q.y * 130.0 + abs(fract(c) - 0.5) * 1.6; v = 1.0 + near * (0.16 * smoothstep(0.0, 0.35, abs(fract(c) - 0.5)) - 0.1 + 0.12 * (fract(r) - 0.5)); }
  else if (k == 2) v = 1.0 + near * 0.16 * (fract((q.x + q.y) * 210.0) - 0.5);
  else if (k == 3) { float z = abs(fract(q.x * 34.0) - 0.5) * 2.0; v = 1.0 + near * 0.2 * (step(0.5, fract(q.y * 105.0 + z * 1.4)) - 0.5); }
  else if (k == 4) { float t = fract(q.y * 12.5); bulge = (t - 0.5) * 0.95; v = 0.62 + 0.5 * pow(sin(t * 3.1416), 0.45); }
  else if (k == 6) v = 1.0 + near * 0.3 * (smoothstep(0.1, 0.5, abs(fract(q.x * 85.0) - 0.5)) - 0.6);
  else if (k == 5) { vec2 s = step(0.5, fract(q * 11.0)); v = 0.72 + 0.2 * s.x + 0.2 * s.y; }
  return v;
}
${COMMON}
${DEEP}
out vec4 o;
uniform float uFolds;
// how cloth lies in folds, in metres: pulled tight around elbows and knees, pushed together above the shoes and over the belt
float ridge(float x){ float i = floor(x / 6.2832), k = fract(sin(i * 12.99) * 437.58), s = sin(x); return (s > 0.0 ? s * s : -0.45 * s * s) * (0.45 + 0.9 * k); } // sharp ridges, flat valleys, no two alike
float folds(vec3 p, bool top){ float ax = abs(p.x), wob = sin(p.x * 13.0 + p.z * 21.0) * 0.8 + sin(p.y * 9.0 - p.z * 17.0) * 0.6, h = 0.0;
  if (top) { float arm = smoothstep(0.24, 0.3, ax); float bend = exp(-pow((ax - 0.45) / 0.075, 2.0)), wrist = exp(-pow((ax - 0.63) / 0.05, 2.0)), pit = exp(-pow((ax - 0.21) / 0.07, 2.0)) * smoothstep(1.12, 1.32, p.y);
    h += arm * (bend * 0.0042 * ridge(ax * 92.0 + p.z * 26.0 + wob) + wrist * 0.0024 * ridge(ax * 150.0 + wob)); h += pit * 0.0036 * ridge((ax * 0.8 + p.y) * 62.0 + wob);
    h += (1.0 - arm) * smoothstep(1.18, 0.98, p.y) * 0.0034 * ridge(p.y * 58.0 + p.x * 16.0 * sign(p.z + 0.01) + wob * 1.3); }
  else { float knee = exp(-pow((p.y - 0.5) / 0.075, 2.0)), shoe = exp(-pow((p.y - 0.13) / 0.06, 2.0)), hip = exp(-pow((p.y - 0.88) / 0.07, 2.0));
    h += knee * 0.0052 * ridge(p.y * 84.0 + (ax - 0.1) * 46.0 * sign(p.z + 0.001) + wob) * (0.65 + 0.35 * step(p.z, 0.0)) + shoe * 0.0046 * ridge(p.y * 118.0 + wob * 1.4) + hip * 0.0036 * ridge((p.y * 0.7 - ax * 1.1) * 78.0 + wob); }
  return h * 1.9; }
void main(){
  if (uInk > 0.0) { o = vec4(film(haze(vec3(0.02, 0.012, 0.014), normalize(vW - uCam), 1.0 / gl_FragCoord.w)), 1.0); return; }
  vec4 t = uMode < 3 ? texture(uTex, vUV) : vec4(0.0); vec3 base, bulgeY = vec3(0.0); float spec = 0.0, bulge = 0.0, shine = 0.0;
  if (uMode == 0) { base = t.rgb; spec = 0.25; vec2 q = vec2(vObj.x - sign(vObj.x) * uEye.x, vObj.y - uEye.y); if (uMood.w > 0.0) base = mix(base, vec3(1.6), 0.9 * smoothstep(0.0023, 0.0012, length(q - vec2(0.0024, 0.0032))) + 0.35 * smoothstep(0.0014, 0.0006, length(q + vec2(0.0026, 0.003)))); }
  else if (uMode == 1) { float l = dot(t.rgb, vec3(0.299, 0.587, 0.114)); float fy = vObj.y - uMood.z; if (uMood.w > 0.0 && vR == 0 && vObj.z > 0.05) l = mix(l, max(l, 0.62), exp(-pow(vObj.x / 0.024, 2.0)) * smoothstep(1.692, 1.702, fy) * smoothstep(1.75, 1.73, fy)); // no furrow between the brows
    base = uSkin * (l / 0.56) * mix(vec3(1.0), t.rgb / max(l, 0.05), uMood.w > 0.0 ? 0.3 : 0.18); spec = 0.05;
    if (uMood.w > 0.0 && vR == 0 && vObj.z > 0.03) { float ax = abs(vObj.x), lip = smoothstep(0.027, 0.019, ax) * smoothstep(1.617, 1.621, fy) * smoothstep(1.637, 1.633, fy) * smoothstep(0.07, 0.085, vObj.z), cheek = exp(-pow((ax - 0.046) / 0.017, 2.0) - pow((fy - 1.658) / 0.016, 2.0));
      base = mix(base, base * vec3(1.05, 0.72, 0.7), lip * 0.75); base = mix(base, base * vec3(1.14, 0.86, 0.82), cheek * 0.55);
      if (uMore.y > 1.5) { vec2 q = vec2(ax - uEye.x, vObj.y - uEye.y); float w = smoothstep(0.012, 0.018, q.x) * smoothstep(0.036, 0.026, q.x) * smoothstep(0.5, 0.95, sin(atan(q.y, q.x) * 11.0 + 1.5)) * smoothstep(0.016, 0.01, abs(q.y)); // laughing lines, lines on the forehead, a red nose
        w += 0.8 * smoothstep(0.05, 0.03, ax) * smoothstep(1.728, 1.734, fy) * smoothstep(1.756, 1.75, fy) * smoothstep(0.75, 0.98, sin(fy * 720.0 + ax * 30.0)); base *= mix(vec3(1.0), vec3(0.72, 0.6, 0.56), min(1.0, w) * 0.75); base = mix(base, base * vec3(1.1, 0.78, 0.74), exp(-pow(ax / 0.014, 2.0) - pow((fy - 1.657) / 0.016, 2.0)) * smoothstep(0.09, 0.11, vObj.z)); }
      else if (uMore.y > 0.0) { vec2 g = vObj.xy * 260.0, id = floor(g); float h = fract(sin(dot(id, vec2(41.3, 289.1))) * 43758.5453), h2 = fract(h * 91.7); vec2 e = fract(g) - 0.5 - (vec2(h, h2) - 0.5) * 0.5; float zone = exp(-pow((ax - 0.034) / 0.022, 2.0) - pow((fy - 1.664) / 0.012, 2.0)); base = mix(base, base * vec3(0.72, 0.5, 0.4), step(1.0 - 0.34 * zone, h2) * smoothstep(0.4, 0.1, length(e)) * 0.62); } } }
  else if (uMode == 2) { float l = dot(t.rgb, vec3(0.299, 0.587, 0.114)); base = uHair * (0.35 + 0.95 * l) * (1.0 - 0.28 * uEve.x); spec = 0.08; }
  else if (uMode == 5) { // locks of hair: strands along the lock, lighter where they bend towards the light, dark in between
    if (vR > 0) base = uRegCol[vR]; else { float a = vUV.x * 6.2832, s = 0.5 + 0.5 * sin(a * 5.0 + sin(vUV.y * 5.0) * 0.8), f2 = 0.5 + 0.5 * sin(a * 13.0 + 1.7); float v = 0.62 + 0.34 * s + 0.16 * f2; base = (uHair * 1.12 + 0.012) * v; base += uHair * 0.35 * pow(max(0.0, sin(vUV.y * 3.1416)), 4.0) * s; } spec = 0.12; }
  else {
    base = uRegCol[vR]; float ax = abs(vObj.x);
    bool top = vR >= 1 && vR <= 4;
    if (top && uPattern == 1) { float s = step(0.5, fract(vObj.y * 9.0)); base = mix(base, uPatCol, s); }
    if (top && uPattern == 2 && vR == 1) { float x = vObj.x; base = x < -0.055 ? vec3(0.09, 0.55, 0.32) : (x > 0.055 ? vec3(0.98, 0.52, 0.18) : vec3(0.96)); }
    if (top && uPattern == 4) { bool body = ax < 0.3; base = body ? vec3(0.32, 0.62, 0.86) : vec3(0.05, 0.09, 0.24); if (body && abs(vObj.y - 1.19) < 0.035) base = vec3(0.05, 0.09, 0.24); if (body && abs(vObj.y - 1.19) < 0.012) base = vec3(0.95); }
    if (top && uPattern == 5) { float a = vR == 1 ? vObj.x : vObj.z, q = vObj.y; float rib = 0.5 + 0.5 * sin(a * 210.0), cable = 0.5 + 0.5 * sin(q * 95.0 + sin(a * 105.0) * 2.4); base = uRegCol[1] * mix(0.72, 1.06, mix(rib, cable, step(0.5, fract(a * 11.0 + 0.25)))); spec = 0.02; }
    if (top && uPattern == 6 && vR == 1) { vec2 q = vObj.xy - vec2(0.0, 1.27); float d = 1.0; for (int i = 0; i < 3; i++) { float a = 1.5708 + float(i) * 2.0944; vec2 c = vec2(cos(a), sin(a)), s = vec2(-c.y, c.x); d = min(d, min(length(q - c * 0.043 - s * 0.017), length(q - c * 0.043 + s * 0.017)) - 0.025); d = min(d, length(q - c * 0.02) - 0.015); } d = min(d, max(abs(q.x + q.y * 0.15) - 0.005, abs(q.y + 0.045) - 0.035)); if (vObj.z > 0.0) base = mix(vec3(0.96), base, smoothstep(-0.001, 0.0015, d)); }
    if (top && uPattern == 3) { base = (vR == 1 && abs(vObj.x) < 0.045 && vObj.z > 0.0) ? uPatCol : base; }
    if (uCoat > 0) { // painted details of jackets, as on old game textures
      float front = step(0.02, vObj.z) * float(vR == 1) * step(-0.02, dot(normalize(vN), normalize(uCam - vW))), y = vObj.y; // the inside has the colour of the coat
      if (uCoat == 1 || uCoat == 4 || uCoat == 5) { float w = uCoat == 1 ? mix(0.03, 0.085, smoothstep(1.0, 1.5, y)) : mix(-0.05, 0.085, smoothstep(1.18, 1.52, y)), soft = fwidth(ax) + 1e-5; vec3 cloth0 = base;
        if (front > 0.5 && ax < w && y > 0.9) base = uCloth.z > 0.5 && uCoat == 1 && ax < 0.014 + 0.045 * (1.5 - y) - 0.09 * max(0.0, 1.13 - y) && y < 1.56 ? (fract((y + vObj.x) * 28.0) < 0.3 ? vec3(0.42, 0.2, 0.2) : vec3(0.27, 0.07, 0.1)) : uCloth.z < 0.5 && ax < 0.0035 ? uShirt * 0.55 : uShirt * (1.0 - 0.45 * smoothstep(w - 0.022, w, ax)); if (front > 0.5 && y > 0.9 && ax > w - soft) base = mix(base, mix(cloth0 * 1.35, cloth0, smoothstep(w + 0.022 - soft, w + 0.022 + soft, ax)), smoothstep(w - soft, w + soft, ax));
        if (front > 0.5 && uCoat == 4 && w < 0.0 && abs(vObj.x - 0.03) < 0.012 && fract(y * 8.0) < 0.2) base *= 0.35; }
      if (uCoat == 6 && front > 0.5 && y > 0.9) { float w = mix(0.055, 0.082, smoothstep(1.0, 1.42, y)), s = fwidth(ax) + 1e-5; vec3 coat = base; base = mix(uShirt * (1.0 - 0.5 * smoothstep(w - 0.03, w, ax)), coat, smoothstep(w - s, w + s, ax)); base *= mix(1.0, 0.55, smoothstep(0.0022 + s, 0.0022, abs(ax - w - 0.028))); } // open, with a shirt underneath
      if (uCoat == 8 && front > 0.5 && y > 0.9) { float w = mix(0.052, 0.078, smoothstep(1.0, 1.42, y)), s = fwidth(ax) + 1e-5, rib = 0.5 + 0.5 * sin(vObj.x * 210.0), cable = 0.5 + 0.5 * sin(y * 95.0 + sin(vObj.x * 105.0) * 2.4); base = mix(uShirt * mix(0.7, 1.05, mix(rib, cable, step(0.5, fract(vObj.x * 11.0 + 0.25)))) * (1.0 - 0.5 * smoothstep(w - 0.03, w, ax)), base, smoothstep(w - s, w + s, ax)); } // a coat over a fisherman's jumper
      if (uCoat == 9 && front > 0.5 && y > 0.86) { float w = mix(0.088, 0.1, smoothstep(1.0, 1.42, y)), s = fwidth(ax) + 1e-5, v = (1.492 - y) / 0.128, e = fwidth(v) + 1e-4, f = fract(v), dark = smoothstep(0.5 - e, 0.5 + e, f) * (1.0 - smoothstep(1.0 - e, 1.0, f)); // an open jacket over a striped football shirt
        vec3 under = mix(uShirt, vec3(0.12, 0.115, 0.085) * (0.85 + 0.4 * step(0.5, fract(sin(dot(floor(vObj.xy * vec2(26.0, 34.0)), vec2(12.9, 78.2))) * 43758.5))), dark); if (y > 1.492) under = vec3(0.07, 0.065, 0.06);
        float n = max(ax * 1.15, 0.0) + max(0.0, 1.302 - y) * 0.35; vec2 q = vec2(vObj.x, y - 1.322); if (max(abs(q.x) * (1.0 + 7.0 * max(0.0, -q.y)), abs(q.y)) < 0.03) under = max(abs(q.x) * (1.0 + 7.0 * max(0.0, -q.y)), abs(q.y)) > 0.0255 ? vec3(0.06, 0.2, 0.08) : length(q) < 0.014 ? vec3(0.08, 0.25, 0.12) : vec3(0.22, 0.66, 0.22);
        base = mix(under * (1.0 - 0.5 * smoothstep(w - 0.035, w, ax)), base, smoothstep(w - s, w + s, ax)); base *= mix(1.0, 0.6, smoothstep(0.003 + s, 0.003, abs(ax - w - 0.006))); }
      if (uCoat == 7 && vR == 1 && y < 0.885) base *= 0.8 + 0.3 * smoothstep(0.2, 0.6, abs(fract((vObj.x + vObj.z * 0.6) * 60.0) - 0.5)); // the ribbed edge of a jumper
      if (uCoat == 2 && front > 0.5) { float s = fwidth(ax) + 1e-5; base *= mix(0.35, mix(1.2, 1.0, smoothstep(0.02 - s, 0.02 + s, ax)), smoothstep(0.007 - s, 0.007 + s, ax)); base = mix(base, vec3(0.7), smoothstep(0.006 + s, 0.006 - s, abs(ax - 0.035)) * smoothstep(1.355, 1.365, y)); }
      if (uCoat == 3) { float band = vR == 1 ? max(step(abs(y - 1.1), 0.028), step(abs(y - 1.27), 0.028)) : max(step(abs(ax - 0.36), 0.022), step(abs(ax - 0.56), 0.022)); base = mix(base, vec3(0.72, 0.75, 0.78), band); if (vR == 1 && y < 0.98) base = vec3(0.1, 0.13, 0.22); if (front > 0.5 && ax < 0.006) base *= 0.3; }
      if (front > 0.5 && uCoat != 3 && uCoat < 6 && abs(y - 1.03 - ax * 0.25) < 0.006 && ax > 0.08 && ax < 0.17) base *= 0.4; // pockets
      if (vR == 4 && ax > (0.63)) base *= 0.78; // cuffs
    }
    if (uMode == 3 && vR <= 9) { bool sleeve = ax > 0.27 && vObj.y > 1.28; int k = top ? int(uCloth.x + 0.5) : int(uCloth.y + 0.5); float near = 1.0 - smoothstep(2.5, 9.0, length(uCam - vW)); shine = k == 4 ? 0.12 : 0.0;
      if (vR <= 9 && !(uCoat == 1 && vR == 1 && vObj.z > 0.02 && ax < 0.03)) base *= cloth(k, sleeve ? vec2(vObj.z + vObj.y, vObj.x) : vec2(vObj.x + vObj.z * 0.6, vObj.y), near, bulge); if (!top && k == 2) base *= 0.92 + 0.3 * exp(-pow((vObj.y - 0.66) / 0.13, 2.0)) * step(0.0, vObj.z);
      vec3 g = floor(vObj * 260.0); float weave = fract(sin(dot(g, vec3(12.9898, 78.233, 37.719))) * 43758.5453); // fine threads and soft folds
      float fold = sin(vObj.y * 31.0 + sin(vObj.x * 23.0) * 2.2 + vObj.z * 9.0) * sin(vObj.x * 19.0 + vObj.y * 11.0); base *= 0.96 + 0.035 * weave * near + 0.05 * fold; bulgeY = sleeve ? vec3(0.0) : vec3(0.0, bulge, 0.0); }
    float n = fract(sin(dot(floor(vUV * 900.0), vec2(12.9898, 78.233))) * 43758.5453);
    base *= 0.94 + 0.06 * n;
  }
  vec3 n0 = normalize(vN); if (uMode == 1 && uLampGlow > 0.0) { vec3 q = lampLight(vW, n0, 1.0); base *= mix(vec3(1.0), vec3(0.8, 1.22, 1.75), q.r / (q.r + 0.5) * (1.0 - smoothstep(0.2, 0.55, dot(uSkin, vec3(0.3, 0.59, 0.11))))); } // the eye gets used to a warm lamp: brown skin stays brown and does not turn red
  spec += shine; vec3 n = normalize(vN); if (uMode >= 3 ? dot(n, normalize(uCam - vW)) < -0.25 : !gl_FrontFacing) n = -n; // some folded facets of the clothes turn the other way
  if (uMode == 3 && n.y < -0.3) n = normalize(vec3(n.xz + normalize(uCam - vW).xz * 0.5, -0.3).xzy); // the fold under the arm is not a black hole: light comes back from the body
  if (uEve.x > 0.0 && uMode >= 3) base = mix(base, mix(vec3(dot(base, vec3(0.3, 0.59, 0.11))), base, 0.76) * 0.88, uEve.x); // clothes are a little quieter in the evening
  if (uEve.x * uEve.z > 0.0) { float k = min(uEve.z, 1.5); // retro look, off by default: flat facets
    vec3 e = cross(dFdx(vW), dFdy(vW)); float el = length(e); if (el > 0.0) { e /= el; if (dot(e, n) < 0.0) e = -e; n = normalize(mix(n, e, min(1.0, (uMode == 3 ? 0.42 : 0.2) * k))); } }
  n = normalize(n + bulgeY);
  if (uFolds > 0.0 && uMode == 3 && vR <= 9) { float close = uFolds * (1.0 - smoothstep(5.0, 11.0, length(uCam - vW))); if (close > 0.0) { float hgt = folds(vObj, vR >= 1 && vR <= 4) * (shine > 0.0 ? 0.35 : 1.0) * close; // the slope of the folds, from how their height changes on the screen
    vec3 sx = dFdx(vW), sy = dFdy(vW), r1 = cross(sy, n), r2 = cross(n, sx); float det = dot(sx, r1); vec3 slope = sign(det) * (dFdx(hgt) * r1 + dFdy(hgt) * r2); float len = length(slope), lim = abs(det) * 0.9; if (len > lim) slope *= lim / len; n = normalize(abs(det) * n - slope); base *= 1.0 + clamp(hgt * 30.0, -0.14, 0.12); } }
  float sh = uShadowOn > 0.5 ? shadowAt(uLightVP * vec4(vW, 1.0), true) : 1.0;
  vec3 c = light(base, n, vW, 0.35 + 0.65 * sh, spec);
  if (uMode == 1) { float ax = abs(vObj.x), thin = vR == 0 && uMood.w > 0.0 ? max(smoothstep(0.068, 0.082, ax) * smoothstep(0.03, 0.0, vObj.z), 0.5 * smoothstep(0.095, 0.112, vObj.z)) : vR == 0 ? 0.0 : 0.25 * smoothstep(0.7, 0.8, ax); c += skinDeep(base, n, vW, sh, thin) * (1.0 - smoothstep(uFog.x, uFog.y, length(vW - uCam))); }
  if (uEve.x > 0.0) { vec3 v = normalize(uCam - vW); c += uEve.x * (base * vec3(0.34, 0.3, 0.3) * max(0.0, dot(n, v)) + WARM * 0.16 * pow(1.0 - max(0.0, dot(n, v)), 3.0) * step(uClipY, -100.0)); } // people stay readable: a little light from the camera, a warm edge
  if (uMode == 1 || uMode == 5 || uMode == 2) c /= 1.0 + 0.55 * max(0.0, dot(c, vec3(0.3, 0.59, 0.11)) - 0.42); // a face in front of a bright window keeps its features
  c += vec3(1.0, 0.85, 0.3) * uHighlight * (0.5 + 0.5 * (1.0 - abs(dot(n, normalize(uCam - vW)))));
  o = vec4(film(haze(c, normalize(vW - uCam), 1.0 / gl_FragCoord.w) + (uEve.x > 0.0 ? lampHalos(uCam, normalize(vW - uCam), length(vW - uCam)) : vec3(0.0))), 1.0);
}`;

const DEPTH_STATIC_VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=2) in vec2 aUV; layout(location=3) in float aLayer;
uniform mat4 uLightVP, uModel; out vec2 vUV; flat out float vL;
void main(){ vUV = aUV; vL = aLayer; gl_Position = uLightVP * (uModel * vec4(aPos, 1.0)); }`;
const DEPTH_LEAF_FS = `#version 300 es
precision mediump float; precision mediump sampler2DArray; in vec2 vUV; flat in float vL; uniform sampler2DArray uTex; out vec4 o;
void main(){ if (texture(uTex, vec3(vUV, vL)).a < 0.5) discard; o = vec4(1.0); }`;
// how far away leaves and railings are, with the same soft edge as on the screen
const LEAF_FS = `#version 300 es
precision highp float; precision highp sampler2DArray; in vec2 vUV; flat in float vL; uniform sampler2DArray uTex; out vec4 o;
void main(){ float a = texture(uTex, vec3(vUV, vL)).a, edge = clamp((a - 0.5) / max(fwidth(a), 0.02) + 0.5, 0.0, 1.0); if (edge < 0.04) discard; o = vec4(1.0, 1.0, 1.0, edge); }`;
const DEPTH_SKIN_VS = `#version 300 es
layout(location=0) in vec3 aPos; layout(location=3) in float aReg; layout(location=5) in uvec4 aJ; layout(location=6) in vec4 aW;
uniform mat4 uBones[26]; uniform mat4 uLightVP, uModel; uniform float uShow[11];
void main(){ int r = int(aReg + 0.5); if (uShow[r] < 0.5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  mat4 sk = aW.x * uBones[aJ.x] + aW.y * uBones[aJ.y] + aW.z * uBones[aJ.z] + aW.w * uBones[aJ.w];
  gl_Position = uLightVP * (uModel * (sk * vec4(aPos, 1.0))); }`;
const DEPTH_FS = `#version 300 es
precision mediump float; out vec4 o; void main(){ o = vec4(1.0); }`;

const SKY_VS = `#version 300 es
const vec2 P[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
uniform mat4 uInvVP; out vec3 vDir;
void main(){ vec2 p = P[gl_VertexID]; vec4 a = uInvVP * vec4(p, 1.0, 1.0); vec4 b = uInvVP * vec4(p, -1.0, 1.0); vDir = a.xyz / a.w - b.xyz / b.w; gl_Position = vec4(p, 1.0, 1.0); }`; // behind everything: drawn last, only where nothing stands
const SKY_FS = `#version 300 es
precision highp float; in vec3 vDir; uniform vec3 uSun, uSkyTop, uSkyHor, uFogCol; uniform float uTime; out vec4 o;
${PACK}
${EVENING}
${NOISE}
${PHOTO}
${FILM}
${HAZE}
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float nz(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
${DUSK_SKY}
uniform vec3 uCam;
// the photograph, and drifting clouds of bent noise in front of it: lit from the side of the sun, darker underneath
vec3 livingSky(vec3 d, vec3 old){
  float y = max(d.y, 0.0), dusk = uEve.x; vec3 c = photoSky(d, 0.0); if (dusk > 0.0) { float glare = smoothstep(0.55, 0.95, dot(c, vec3(0.333))); c = mix(c, old * mix(vec3(1.0), vec3(1.02, 0.97, 0.9), glare), (0.4 + 0.6 * glare) * dusk); } // the painted sunset keeps its gold where the photograph would be white
   float t = uTime * 0.006;
  if (uNoise.x > 0.0 && y > 0.0) { vec2 uv = d.xz / (y + 0.14) * vec2(1.1, 1.5); float a = bent(uv + t * 1.6, t * 2.0), b = fbm(uv * 1.0 + t * 1.6 + normalize(uSun.xz) * 0.28 + 1.0);
    float thick = smoothstep(mix(0.68, 0.5, dusk), 0.88, a) * smoothstep(0.02, 0.2, y) * min(1.0, uNoise.x) * mix(0.55, 0.8, dusk), lit = clamp(0.5 + (a - b) * 1.6, 0.0, 1.0);
    vec3 cloud = mix(mix(vec3(0.70, 0.74, 0.8), vec3(1.0, 0.99, 0.97), lit), mix(uFogCol * vec3(0.72, 0.68, 0.9), uSkyHor * vec3(1.0, 0.95, 0.95), lit * (0.35 + 0.65 * exp(-y * 2.2))), dusk); c = mix(c, cloud, thick); }
  float s = max(dot(d, uSun), 0.0); return c + vec3(1.0, 0.9, 0.7) * (1.0 - dusk) * pow(s, 420.0) * 1.6;
}
uniform vec4 uMeteor; uniform vec3 uTrail; uniform float uStars; const vec4 SWAN[5] = vec4[5](vec4(-0.8170948, 0.5150381, -0.2590209, 1.50), vec4(-0.8629892, 0.4289351, -0.2669538, 1.05), vec4(-0.9030217, 0.4003490, -0.1557961, 1.00), vec4(-0.8130705, 0.4477591, -0.3720594, 1.00), vec4(-0.9279318, 0.2334454, -0.2905958, 0.95)); // the Swan, upright in the west
float glint(vec3 d, vec3 s, float w){ vec3 e = d - s; return exp(-0.5 * dot(e, e) / w); }
vec3 nightSky(vec3 d){
  float y = max(d.y, 0.0); vec3 c = mix(uSkyHor, uSkyTop, pow(y, 0.5)) * vec3(0.5, 0.55, 0.75); vec2 p = d.xz / (1.0 + y); float band = exp(-pow(dot(p, vec2(0.36, 0.93)) * 4.2 + 0.25 * nz(p * 5.0), 2.0)); c += vec3(0.055, 0.06, 0.1) * band * (0.5 + nz(p * 13.0)) * smoothstep(0.05, 0.5, y);
  for (int l = 0; l < 2; l++) { float s = l == 0 ? 46.0 : 92.0; vec2 q = p * s, i = floor(q); float r = h(i + float(l) * 17.0); if (r > 0.62) { vec2 o = vec2(h(i + 3.1), h(i + 7.7)) * 0.7 + 0.15; float m = pow((r - 0.62) / 0.38, 3.0), t = 0.8 + 0.2 * sin(uTime * (1.5 + 3.0 * h(i)) + r * 60.0), w = l == 0 ? 0.075 : 0.11; vec2 e = q - i - o; c += mix(vec3(1.0, 0.92, 0.8), vec3(0.8, 0.88, 1.0), h(i + 1.3)) * exp(-dot(e, e) / (w * w)) * (0.18 + m) * t * smoothstep(0.02, 0.2, d.y); } }
  for (int i = 0; i < 5; i++) c += vec3(1.0, 0.98, 0.9) * SWAN[i].w * (1.5 * glint(d, SWAN[i].xyz, 0.0000032) + 0.16 * glint(d, SWAN[i].xyz, 0.00005));
  return c;
}
/** A shooting star: a bright head at uMeteor.xyz, a tail that gets thinner towards uTrail. */
vec3 streak(vec3 d){ vec3 a = uTrail, s = uMeteor.xyz - a; float k = clamp(dot(d - a, s) / max(dot(s, s), 1e-6), 0.0, 1.0); vec3 e = d - normalize(a + s * k); float w = mix(0.0013, 0.0024, k), q = dot(e, e); return uMeteor.w * (vec3(0.9, 0.95, 1.0) * exp(-q / (w * w)) * k * 1.6 + vec3(0.5, 0.65, 1.0) * exp(-q / (w * w * 14.0)) * k * 0.4 + vec3(1.0, 0.96, 0.85) * exp(-dot(d - uMeteor.xyz, d - uMeteor.xyz) / 0.000018) * 1.4); }
void main(){
  vec3 d = normalize(vDir);
  vec3 late = vec3(0.0); if (uEve.x > 0.0) { vec3 e = duskSky(d); if (uSkySet.x > 0.0) e = mix(e, mix(uFogCol, livingSky(d, e), smoothstep(-0.03, 0.12, d.y)), uSkySet.x); if (uStars > 0.0) e = mix(e, mix(uFogCol, nightSky(d), smoothstep(-0.03, 0.1, d.y)), uStars); if (uMeteor.w > 0.0) e += streak(d); late = e; if (uEve.x >= 1.0) { o = vec4(film(haze(e + lampHalos(uCam, d, 200.0), d, 1000.0)), 1.0); return; } }
  float y = max(d.y, 0.0);
  vec3 c = mix(uSkyHor, uSkyTop, pow(y, 0.55));
  float s = max(dot(d, uSun), 0.0); c += vec3(1.0, 0.9, 0.7) * (pow(s, 300.0) * 2.0 + pow(s, 8.0) * 0.18);
  if (d.y > 0.0) {
    vec2 uv = d.xz / (d.y + 0.08) * 1.6 + vec2(uTime * 0.004, uTime * 0.0015);
    float cl = nz(uv) * 0.55 + nz(uv * 2.1) * 0.3 + nz(uv * 4.3) * 0.15;
    cl = smoothstep(0.5, 0.78, cl) * smoothstep(0.0, 0.25, d.y);
    c = mix(c, vec3(0.97, 0.97, 0.98) - 0.12 * nz(uv * 3.0), cl * 0.85);
  }
  if (uSkySet.x > 0.0) c = mix(c, livingSky(d, c), uSkySet.x);
  if (uStars > 0.0) c = mix(c, nightSky(d), uStars);
  c = mix(uFogCol, c, smoothstep(-0.02, 0.18, d.y)); if (uEve.x > 0.0) c = mix(c, late, uEve.x) + lampHalos(uCam, d, 200.0);
  o = vec4(film(haze(c, d, 1000.0)), 1.0);
}`;

const WATER_VS = `#version 300 es
layout(location=0) in vec3 aPos; uniform mat4 uVP, uLightVP; out vec3 vW; out vec4 vSh;
void main(){ vW = aPos; vSh = uLightVP * vec4(aPos, 1.0); gl_Position = uVP * vec4(aPos, 1.0); }`;
const LAND = `const vec2 LAND[12] = vec2[12](${BAY.land.map(p => `vec2(${p[0]}.0, ${p[1]}.0)`).join(', ')});`;
const WATER_FS = `#version 300 es
precision highp float; in vec3 vW; in vec4 vSh; uniform float uTime; uniform vec3 uSkyTop, uSkyHor;
${COMMON}
out vec4 o;
${LAND}
uniform vec4 uFoam[12]; // x, z, radius, strength
uniform sampler2D uMirror; uniform vec4 uMirrorSet; uniform mat4 uMirrorVP; // what lies above the water, upside down: how much (z), height of the mirror (w); the camera it was drawn for
float h2(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float swell(vec2 p){ return vn(p * vec2(0.16, 0.07) + vec2(uTime * 0.22, 0.0)) * 1.4 + vn(p * vec2(0.45, 0.27) + vec2(uTime * 0.5, uTime * 0.1)) * 0.5; }
// Dublin Bay: rolling swell with a few white crests, and foam where it meets the headland
vec3 bay(vec3 c, float d){
  vec2 p = vW.xz; float s = swell(p), near = exp(-d * 0.012); c *= 0.72 + 0.42 * s * mix(0.6, 1.0, near);
  float f = smoothstep(1.32, 1.6, s + 0.35 * vn(p * 1.7 + uTime * 0.3)) * near * 0.55;
  if (uMirrorSet.x < 0.5 && abs(p.x - 420.0) < 90.0 && abs(p.y - 322.0) < 85.0) { float e = 1e3; vec2 a = LAND[0]; for (int i = 1; i < 12; i++) { vec2 q = LAND[i], ab = q - a, ap = p - a; e = min(e, length(ap - ab * clamp(dot(ap, ab) / dot(ab, ab), 0.0, 1.0))); a = q; }
    float w = 2.2 + 1.6 * sin(uTime * 0.9 + vn(p * 0.2) * 6.0); f = max(f, smoothstep(w, w * 0.25, e) * smoothstep(0.25, 0.6, vn(p * 1.9 + vec2(uTime * 0.5, 0.0))) * 0.85); }
  for (int i = 0; i < 12; i++) { vec4 q = uFoam[i]; if (q.w <= 0.0) continue; float e = length(p - q.xy) / q.z + (vn(p * 3.5 + uTime) - 0.5) * 0.5; f = max(f, q.w * (1.0 - smoothstep(0.75, 1.05, e)) * (0.35 + 0.65 * smoothstep(0.3, 0.85, e)) * smoothstep(0.15, 0.55, vn(p * 5.0 - uTime * 0.7))); }
  return mix(c, mix(vec3(0.85, 0.9, 0.93), vec3(0.62, 0.52, 0.58), uEve.x), f);
}
void main(){
  bool open = uMirrorSet.x < 1.5 && (uMirrorSet.x > 0.5 || vW.x > 360.0); // the open sea: the bay, or a day trip
  vec2 p = vW.xz; float t = uTime;
  vec3 n = normalize(vec3(
    sin(p.x * 0.9 + t * 1.3) * 0.06 + sin(p.x * 2.3 - p.y * 1.7 + t * 2.1) * 0.04 + sin(p.y * 3.7 + t * 2.9) * 0.025,
    1.0,
    cos(p.y * 1.1 - t * 1.1) * 0.06 + cos(p.x * 1.9 + p.y * 2.9 - t * 1.7) * 0.04));
  if (open) { float k = exp(-length(vW - uCam) * 0.03); vec2 e = vec2(0.5, 0.0); float s = swell(p); n = normalize(vec3((s - swell(p + e.xy)) * 0.5 + n.x * k, 1.0, (s - swell(p + e.yx)) * 0.5 + n.z * k)); }
  bool lake = !open && (uMirrorSet.x > 1.5 || vW.z > 360.0); // the park in St Stephen's Green, a lake in the mountains: small calm ripples
  if (lake) { float k = exp(-length(vW - uCam) * 0.05); n = normalize(vec3((vn(p * 1.6 + t * 0.35) - 0.5) * 0.16 * k + n.x * 0.12, 1.0, (vn(p * 1.6 - t * 0.3 + 40.0) - 0.5) * 0.16 * k + n.z * 0.12)); }
  vec3 v = normalize(uCam - vW);
  float fr = pow(1.0 - max(dot(n, v), 0.0), 3.0);
  vec3 r = reflect(-v, n);
  vec3 sky = uSkySet.x > 0.0 ? photoSky(r, 2.0) : mix(uSkyHor, uSkyTop, clamp(r.y, 0.0, 1.0));
  float hold = 0.0; if (uMirrorSet.z > 0.0) { hold = uMirrorSet.z * (1.0 - smoothstep(0.25, 0.5, abs(vW.y - uMirrorSet.w)));
    vec4 w = uMirrorVP * vec4(vW, 1.0); vec2 at = w.xy / w.w * 0.5 + 0.5, sway = n.xz * vec2(0.30, 0.55) * (1.0 - 0.75 * smoothstep(4.0, 70.0, length(vW - uCam))); vec3 m = vec3(0.0);
    for (int i = 0; i < 4; i++) m += texture(uMirror, clamp(at + sway * (0.7 + 0.2 * float(i)) + vec2(0.0, (float(i) - 1.5) * 0.005), 0.002, 0.998)).rgb * 0.25; sky = mix(sky, m, hold); }
  vec3 deep = open && uMirrorSet.x > 0.5 ? vec3(0.05, 0.19, 0.25) : vec3(0.10, 0.17, 0.15);
  float sh = uShadowOn > 0.5 ? shadowAt(vSh, true) : 1.0;
  vec3 c = mix(deep * (0.6 + 0.4 * sh), sky, 0.25 + 0.6 * fr + 0.12 * hold);
  vec3 hh = normalize(v + uSun); c += uSunCol * pow(max(dot(n, hh), 0.0), 120.0) * 1.2 * sh;
  vec3 noon = c; if (uEve.x > 0.0) c = mix(vec3(0.05, 0.05, 0.09), mix(uFogCol * 1.1, uSkyHor, 0.3 + 0.4 * max(0.0, dot(-v.xz, uSun.xz))), 0.12 + 0.6 * fr); if (uEve.x > 0.0) c = mix(c, sky * vec3(0.92, 0.9, 0.98), hold * (0.38 + 0.5 * fr)); if (uEve.x > 0.0) c = c + lampStreaks(vW, normalize(n * vec3(0.55, 1.0, 0.55)), v, 0.01); c = mix(noon, c, uEve.x);
  float d = length(vW - uCam);
  if (open) c = bay(c, d);
  if (lake) c = mix(c, mix(vec3(0.13, 0.27, 0.27), vec3(0.055, 0.12, 0.15), uEve.x), (0.62 - 0.3 * fr) * (1.0 - 0.55 * hold)); // blue-green, with trees around it
  o = vec4(film(haze(mix(c, uFogCol, smoothstep(uFog.x, uFog.y, d)), -v, 1.0 / gl_FragCoord.w)), 1.0);
}`;

/** Directions in four bytes instead of twelve: ten bits each for x, y and z. */
function small(n) { const o = new Int32Array(n.length / 3), q = v => Math.round(Math.max(-1, Math.min(1, v)) * 511) & 1023; for (let i = 0, k = 0; k < o.length; i += 3, k++) { const l = Math.max(1, Math.hypot(n[i], n[i + 1], n[i + 2])); o[k] = q(n[i] / l) | q(n[i + 1] / l) << 10 | q(n[i + 2] / l) << 20; } return o; }

/**
 * Every command to the graphics chip costs time, on a tablet more than the drawing of small things: there it travels to
 * another program first. This leaves out each command that would only repeat what already holds. Nothing looks different.
 * Used by every part of the game, as they all draw through this one gl.
 */
function thrifty(gl) {
  const P = Object.getPrototypeOf(gl), same = (a, b) => { for (let i = 0; i < b.length; i++) if (a[i] !== b[i]) return false; return true; };
  let prog = null, vao = null, unit = gl.TEXTURE0; const held = new Map(), caps = new Map(); let mask = null, depthOf = null;
  gl.useProgram = p => { if (p !== prog) P.useProgram.call(gl, prog = p); };
  gl.bindVertexArray = v => { if (v !== vao) P.bindVertexArray.call(gl, vao = v); };
  gl.deleteVertexArray = v => { if (v === vao) vao = null; P.deleteVertexArray.call(gl, v); };
  gl.activeTexture = u => { if (u !== unit) P.activeTexture.call(gl, unit = u); };
  gl.bindTexture = (kind, t) => { const k = unit * 65536 + kind; if (held.get(k) !== t) { held.set(k, t); P.bindTexture.call(gl, kind, t); } };
  gl.deleteTexture = t => { for (const [k, v] of held) if (v === t) held.set(k, null); P.deleteTexture.call(gl, t); };
  gl.enable = c => { if (caps.get(c) !== true) { caps.set(c, true); P.enable.call(gl, c); } };
  gl.disable = c => { if (caps.get(c) !== false) { caps.set(c, false); P.disable.call(gl, c); } };
  gl.depthMask = on => { if (on !== mask) P.depthMask.call(gl, mask = on); };
  gl.depthFunc = f => { if (f !== depthOf) P.depthFunc.call(gl, depthOf = f); };
  // a value stays with its place until another one comes; prog() makes one place for each name, so it can remember it
  for (const k of ['1i', '1f', '2f', '3f', '4f']) { const f = P['uniform' + k]; gl['uniform' + k] = (at, ...v) => { if (!at) return; if (at.now && same(at.now, v)) return; at.now = v; f.call(gl, at, ...v); }; }
  for (const k of ['1fv', '2fv', '3fv', '4fv']) { const f = P['uniform' + k]; gl['uniform' + k] = (at, v) => { if (!at) return; if (at.now && at.now.length >= v.length && same(at.now, v)) return; if (at.now?.length === v.length) for (let i = 0; i < v.length; i++) at.now[i] = v[i]; else at.now = Array.from(v); f.call(gl, at, v); }; }
  const mat = P.uniformMatrix4fv; gl.uniformMatrix4fv = (at, flip, v) => { if (!at) return; if (at.now?.length === v.length && same(at.now, v)) return; if (at.now?.length === v.length) for (let i = 0; i < v.length; i++) at.now[i] = v[i]; else at.now = Array.from(v); mat.call(gl, at, flip, v); };
  return gl;
}

export class Renderer {
  constructor(canvas, opts = {}) {
    const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, preserveDrawingBuffer: !!opts.preserve, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 not available');
    this.gl = thrifty(gl); this.canvas = canvas;
    let chip = gl.getExtension('WEBGL_clip_cull_distance'); const under = (vs, fs) => this.prog(underVS(vs, chip), underFS(fs, chip)); if (chip) try { gl.deleteProgram(under(SKIN_VS, DEPTH_FS).p); } catch (e) { chip = null; } this.under = chip ? chip.CLIP_DISTANCE0_WEBGL : 0;
    this.progs = {
      st: this.prog(STATIC_VS, staticFS('ground')), wall: this.prog(STATIC_VS, staticFS('wall')), leaf: this.prog(STATIC_VS, staticFS('leaf')), mir: under(STATIC_VS, staticFS('mirror')), mirleaf: under(STATIC_VS, staticFS('mirrorleaf')), first: this.prog(STATIC_VS, LEAF_FS), sk: this.prog(SKIN_VS, SKIN_FS), skm: under(SKIN_VS, SKIN_FS),
      dst: this.prog(DEPTH_STATIC_VS, DEPTH_FS), dstleaf: this.prog(DEPTH_STATIC_VS, DEPTH_LEAF_FS), dsk: this.prog(DEPTH_SKIN_VS, DEPTH_FS),
      sky: this.prog(SKY_VS, SKY_FS), water: this.prog(WATER_VS, WATER_FS),
    };
    this.identity = m4.create();
    this.vp = m4.create(); this.invVP = m4.create(); this.lightVP = m4.create();
    this.shadowSize = opts.shadowSize || 2048;
    this.initShadow(); this.ao = new Occlusion(this); this.aoStrength = 0; this.shafts = new Shafts(this); this.haze = 0; this.film = [0, 1, 0]; this.dirt = [0, 0]; /* js/wear.js: how much, runs of water */ this.evening = new Evening(this); this.bloom = new Glow(this); this.photo = new PhotoSky(this); this.noise = 0; this.deep = 0; this.grade = [0, 0, 0, 1, 1, 1, 1, 1, 0]; this.bits = new Particles(this); this.smear = new MotionBlur(this); this.finish = new Finish(this); this.dots = dots(this); this.later = []; this.walls = []; this.leavesFirst = true; this.depthVP = this.lightVP; // depthVP: whose view a depth pass draws
    this.emptyVAO = gl.createVertexArray();
    this.env = { sun: [0.45, 0.78, 0.43], sunCol: [1.02, 0.95, 0.84], sky: [0.56, 0.62, 0.72], ground: [0.36, 0.34, 0.3],
      fogCol: [0.74, 0.78, 0.83], fog: [140, 420], skyTop: [0.33, 0.52, 0.8], skyHor: [0.78, 0.84, 0.9] };
    this.cam = [0, 0, 0]; this.time = 0; this.shadowOn = 1; this.relief = 0; this.recess = 0; this.gloss = 0; this.shadowSoft = 0; this.shadowSpan = [90, 319];
  }
  prog(vs, fs) {
    const gl = this.gl;
    const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error('Shader: ' + gl.getShaderInfoLog(sh) + '\n' + s.split('\n').slice(0, 3).join('\n')); return sh; };
    const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Link: ' + gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i); const nm = info.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, info.name); }
    return { p, u };
  }
  initShadow() {
    const gl = this.gl, S = this.shadowSize;
    this.shadowTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, S, S);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.rawDepth = gl.createSampler(); // reads the same map as plain distances
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_COMPARE_MODE, gl.NONE], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.samplerParameteri(this.rawDepth, k, v);
    this.shadowFB = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFB);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowTex, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  textureArray(canvases, size) {
    const gl = this.gl; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    const levels = Math.floor(Math.log2(size)) + 1;
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, levels, gl.RGBA8, size, size, canvases.length);
    canvases.forEach((c, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, c));
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ext) gl.texParameterf(gl.TEXTURE_2D_ARRAY, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    this.texArr = t; return t;
  }
  /** Another picture for one layer. */
  paintLayer(i, c) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.texArr); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, c.width, c.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); }
  // normal and roughness maps: maps = Uint8Array (four bytes a texel) per map, index = the map of each texture layer, -1 for none
  normalArray(maps, index, size) {
    const gl = this.gl; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(size)) + 1, gl.RGBA8, size, size, maps.length);
    maps.forEach((m, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, m));
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ext) gl.texParameterf(gl.TEXTURE_2D_ARRAY, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    this.nrmArr = t; this.reliefIx = new Float32Array(index.slice(0, CUT_LAYER));
  }
  texture2D(img, repeat = false) {
    const gl = this.gl; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const w = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
    return t;
  }
  // static mesh: arrays {pos Float32, nrm Float32, uv Float32, layer Uint8, col Uint8 (4), idx Uint32}
  staticMesh(a) {
    const gl = this.gl; const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const all = [], buf = (data, loc, size, type, norm) => { const b = gl.createBuffer(); all.push(b); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, norm, 0, 0); };
    buf(a.pos, 0, 3, gl.FLOAT, false); buf(small(a.nrm), 1, 4, gl.INT_2_10_10_10_REV, true); buf(a.uv, 2, 2, gl.FLOAT, false);
    buf(a.layer, 3, 1, gl.UNSIGNED_BYTE, false); buf(a.col, 4, 4, gl.UNSIGNED_BYTE, true);
    const ib = gl.createBuffer(); all.push(ib); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); const I = a.idx, F = a.far || [], order = new Uint32Array(I.length + F.length), cut = i => a.layer[i] >= CUT_LAYER && a.layer[i] < HEATH; let k = 0;
    // in this order: ground: only far | always | only nearby, walls: the same three, leaves and railings. From nearby one draws the second
    // and third part, from far away the first two. g, w: where the three parts of the ground and of the walls begin, and where they end
    const close = new Uint8Array(I.length / 3); for (const [p, q] of a.near || []) close.fill(1, p / 3, q / 3); const add = (S, ok) => { for (let i = 0; i < S.length; i += 3) if (ok(i)) { order[k++] = S[i]; order[k++] = S[i + 1]; order[k++] = S[i + 2]; } return k; };
    const three = is => [k, add(F, i => is(F[i])), add(I, i => is(I[i]) && !close[i / 3]), add(I, i => is(I[i]) && close[i / 3])], g = three(i => !cut(i) && !WALL(a.layer[i])), w = three(i => !cut(i) && WALL(a.layer[i])), solid = k; add(I, i => cut(I[i]));
    const wide = a.layer.length > 65535; gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, wide ? order : Uint16Array.from(order), gl.STATIC_DRAW); // two bytes are enough for most
    gl.bindVertexArray(null);
    return { vao, all, g, w, solid, count: k, type: wide ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, min: a.min, max: a.max };
  }
  /** Give back the memory of meshes that are no longer needed. */
  drop(meshes) { const gl = this.gl; for (const m of meshes) { gl.deleteVertexArray(m.vao); for (const b of m.all) gl.deleteBuffer(b); } }
  waterMesh(pos, idx) {
    const gl = this.gl; const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindVertexArray(null); return { vao, count: idx.length };
  }
  skinMesh(p) { // p: {P Float32, N Int8, UV Float32, R Uint8, J Uint8, W Uint8, I Uint16/32}
    const gl = this.gl; const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const buf = (data, loc, size, type, norm, integer) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(loc); if (integer) gl.vertexAttribIPointer(loc, size, type, 0, 0); else gl.vertexAttribPointer(loc, size, type, norm, 0, 0); };
    // triangles in order of the part of the body, so that what is hidden under clothes is left out (Character.draw)
    let I = p.I; const at = new Uint32Array(12); for (let t = 0; t < I.length; t += 3) at[p.R[I[t]] + 1] += 3; for (let k = 0; k < 11; k++) at[k + 1] += at[k];
    const many = at.some(n => n > 0 && n < I.length); if (many) { const to = at.slice(), o = new I.constructor(I.length); for (let t = 0; t < I.length; t += 3) { const k = p.R[I[t]], q = to[k]; o[q] = I[t]; o[q + 1] = I[t + 1]; o[q + 2] = I[t + 2]; to[k] += 3; } I = o; }
    buf(p.P, 0, 3, gl.FLOAT, false); buf(p.N, 1, 3, gl.BYTE, true); buf(p.UV, 2, 2, gl.FLOAT, false); buf(p.R, 3, 1, gl.UNSIGNED_BYTE, false);
    buf(p.J, 5, 4, gl.UNSIGNED_BYTE, false, true); buf(p.W, 6, 4, gl.UNSIGNED_BYTE, true);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, raw: p, at: many ? at : null, count: p.I.length, type: p.I instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT };
  }
  setEnv(pr, extra) {
    const gl = this.gl, u = pr.u, e = this.env;
    gl.uniform3fv(u.uSun, e.sun); gl.uniform3fv(u.uSunCol, e.sunCol); gl.uniform3fv(u.uSky, e.sky); gl.uniform3fv(u.uGround, e.ground);
    gl.uniform3fv(u.uFogCol, e.fogCol); gl.uniform2fv(u.uFog, e.fog); gl.uniform3fv(u.uCam, this.cam);
    if (u.uShadowOn) gl.uniform1f(u.uShadowOn, this.shadowOn);
    if (u.uShadowTexel) gl.uniform1f(u.uShadowTexel, 1 / this.shadowSize);
    if (u.uShadow) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.shadowTex); gl.uniform1i(u.uShadow, 1); }
    if (u.uShadowZ) { gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.shadowTex); gl.bindSampler(3, this.rawDepth); gl.uniform1i(u.uShadowZ, 3); }
    if (u.uShadowSoft) gl.uniform3f(u.uShadowSoft, this.shadowSoft * 0.045 * this.shadowSpan[1] / this.shadowSpan[0], 0.45 / this.shadowSpan[0], this.shadowSoft > 0 ? 1 : 0); // 4.5 cm of blur for each metre, at most 45 cm
    if (u.uAo) { gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.ao.tex[2]); gl.uniform1i(u.uAo, 4); gl.uniform3f(u.uAoSet, this.aoStrength, ...(this.ao.scale || [1, 1])); }
    this.setAir(u); if (u.uPbr) gl.uniform1f(u.uPbr, this.pbr ? 1 : 0);
    if (u.uLightVP) gl.uniformMatrix4fv(u.uLightVP, false, this.lightVP);
    if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, this.vp);
  }
  setAir(u) { // the light shafts and the tone mapping, for every shader that draws to the screen
    const gl = this.gl, c = this.env.sunCol, k = this.haze; gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.shafts.tex[1]); gl.uniform1i(u.uRays, 5);
    gl.uniform4f(u.uRayCol, c[0] * k * 0.95, c[1] * k * 0.85, c[2] * k * 0.68, Math.min(0.6, k * 0.15)); gl.uniform2fv(u.uRaySize, this.ao.scale || [1, 1]); gl.uniform3fv(u.uFilm, this.film); this.evening.uniforms(u); this.photo.uniforms(u); if (u.uGrade) gl.uniform3fv(u.uGrade, this.grade); if (u.uDeepLight) gl.uniform1f(u.uDeepLight, this.deep); if (u.uDots) { gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_2D, this.dots); gl.uniform1i(u.uDots, 9); } if (u.uNoise) gl.uniform2f(u.uNoise, this.noise, this.time);
  }
  updateShadow(center, radius) {
    const e = this.env, d = 160; const s = e.sun;
    const texel = radius * 2 / this.shadowSize;
    // light view
    const eye = [center[0] + s[0] * d, center[1] + s[1] * d, center[2] + s[2] * d];
    const view = m4.lookAt(m4.create(), eye, center, [0, 1, 0]);
    // snap to texel grid to avoid shimmering
    const c = m4.xform(view, center[0], center[1], center[2]);
    const sx = Math.round(c[0] / texel) * texel - c[0], sy = Math.round(c[1] / texel) * texel - c[1];
    const proj = m4.ortho(m4.create(), -radius + sx, radius + sx, -radius + sy, radius + sy, 1, d * 2); this.shadowSpan = [radius * 2, d * 2 - 1]; // metres across, metres deep
    m4.mul(this.lightVP, proj, view);
  }
  beginShadow() {
    this.depthVP = this.lightVP;
    const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFB); gl.viewport(0, 0, this.shadowSize, this.shadowSize);
    gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); gl.disable(gl.CULL_FACE);
  }
  endShadow() { const gl = this.gl; gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
  beginOcclusion(w, h) { this.depthVP = this.vp; this.ao.begin(w, h); }
  beginMain(w, h) {
    this.pass = (this.pass || 0) + 1; // people of one pass share light and camera: character.js sets them once
    const gl = this.gl; gl.viewport(0, 0, w, h); gl.clearColor(...this.env.fogCol, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  }
  drawSky() {
    const gl = this.gl, pr = this.progs.sky; gl.useProgram(pr.p); gl.depthMask(false);
    gl.uniformMatrix4fv(pr.u.uInvVP, false, this.invVP); gl.uniform3fv(pr.u.uSun, this.env.sun);
    gl.uniform3fv(pr.u.uSkyTop, this.env.skyTop); gl.uniform3fv(pr.u.uSkyHor, this.env.skyHor); gl.uniform3fv(pr.u.uFogCol, this.env.fogCol);
    gl.uniform1f(pr.u.uTime, this.time); this.setAir(pr.u); gl.uniform1f(pr.u.uStars, this.stars || 0); gl.uniform4fv(pr.u.uMeteor, this.meteor || [0, 0, 0, 0]); gl.uniform3fv(pr.u.uTrail, this.trail || [0, 0, 0]); gl.uniform3fv(pr.u.uCam, this.cam);
    gl.bindVertexArray(this.emptyVAO); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
  }
  /** depth = only distances. On the screen the ground part of each mesh is drawn first; drawWalls() adds the walls, drawCut() leaves and railings. In mirrors and depth pictures ground and walls are one. cut = which program, '' = the ground. */
  useStatic(depth, cut = '') {
    const gl = this.gl, pr = this.progs[depth ? 'dst' + cut : this.evening.drawing ? 'mir' + cut : cut || 'st']; this.depth = depth; this.whole = depth || this.evening.drawing; if (!cut) this.later.length = this.walls.length = 0; gl.useProgram(pr.p);
    if (cut === 'first') { gl.uniformMatrix4fv(pr.u.uVP, false, this.vp); gl.uniform3fv(pr.u.uWind, this.wind || [0, 0, 0]); } else if (!depth) { this.setEnv(pr); gl.uniform4f(pr.u.uTint, 1, 1, 1, 1); gl.uniform3fv(pr.u.uWind, this.wind || [0, 0, 0]);
      gl.uniform1f(pr.u.uRelief, this.relief); gl.uniform1f(pr.u.uRecess, this.recess); gl.uniform1f(pr.u.uParallax, this.cobbles || 0); gl.uniform1f(pr.u.uGloss, this.gloss); gl.uniform2fv(pr.u.uWear, this.dirt); gl.uniform3fv(pr.u.uSkyTop, this.env.skyTop); gl.uniform3fv(pr.u.uSkyHor, this.env.skyHor); gl.uniform1fv(pr.u.uReliefIx, this.reliefIx);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.nrmArr); gl.uniform1i(pr.u.uNrm, 2);
    } else gl.uniformMatrix4fv(pr.u.uLightVP, false, this.depthVP);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.texArr); gl.uniform1i(pr.u.uTex, 0);
    gl.uniformMatrix4fv(pr.u.uModel, false, this.identity); if (!this.whole && (cut === 'leaf' || cut === 'first')) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); else gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    this.cur = pr; return pr;
  }
  drawMesh(m, model) {
    const few = !model && (this.simple || m.off > this.nearTo), a = few ? 0 : 1, e = few ? 2 : 3, { g, w } = m, G = g[e] - g[a], A = w[e] - w[a], M = (A > 0 && !this.whole || m.solid < m.count) && model ? new Float32Array(model) : model;
    if (G > 0) this.part(m, model, g[a], G); if (A > 0 && this.whole) this.part(m, model, w[a], A);
    else if (A > 0) this.walls.push([m, M, w[a], A]); if (m.solid < m.count) this.later.push([m, M, m.solid, m.count - m.solid]);
  }
  some(all, kind) { if (!all.length) return; this.useStatic(this.depth, kind); for (const q of all) this.part(...q); }
  /** The walls of everything drawn since useStatic(false). */
  drawWalls() { this.some(this.walls, 'wall'); this.walls.length = 0; }
  /** The same for the leaves and railings. On the screen first only how far away they are (leavesFirst), so that the costly colours are worked out for the leaf in front and not for all those behind it. */
  drawCut() {
    const gl = this.gl; this.drawWalls(); if (!this.later.length) return; gl.disable(gl.CULL_FACE);
    if (!this.whole && this.leavesFirst) { gl.colorMask(false, false, false, false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(0, 2); this.some(this.later, 'first'); gl.disable(gl.POLYGON_OFFSET_FILL); gl.colorMask(true, true, true, true); }
    this.some(this.later, 'leaf'); this.later.length = 0; gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  }
  part(m, model, from, count) {
    const gl = this.gl, dirt = model && this.cur.u.uWear; if (model) gl.uniformMatrix4fv(this.cur.u.uModel, false, model); if (dirt) gl.uniform2f(dirt, 0, 0); // it would swim over moving things
    gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, count, m.type, from * (m.type === gl.UNSIGNED_INT ? 4 : 2));
    if (model) gl.uniformMatrix4fv(this.cur.u.uModel, false, this.identity); if (dirt) gl.uniform2fv(dirt, this.dirt);
  }
  drawWater(m) {
    const gl = this.gl, pr = this.progs.water; gl.useProgram(pr.p); this.setEnv(pr); if (this.foam) gl.uniform4fv(pr.u.uFoam, this.foam);
    { const e = this.evening, on = e.waterOn && e.slots[1]; gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, on ? e.slots[1].tex : this.photo.empty); gl.uniform1i(pr.u.uMirror, 6); gl.uniform4f(pr.u.uMirrorSet, +this.openSea, 0, on ? e.waterOn : 0, e.waterY); if (on) gl.uniformMatrix4fv(pr.u.uMirrorVP, false, e.slots[1].vp); }
    gl.uniform1f(pr.u.uTime, this.time); gl.uniform3fv(pr.u.uSkyTop, this.env.skyTop); gl.uniform3fv(pr.u.uSkyHor, this.env.skyHor);
    gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0);
  }
}
