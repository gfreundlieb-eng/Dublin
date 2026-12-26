// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Ambient occlusion: how open each spot is to the sky. Corners, the foot of a wall and the ground
// under a person get less light from around them. Works at half size from a depth picture of the
// view: 1. depth, 2. twelve looks around each spot, 3. a blur that stops at edges. The main
// shaders then read the result (AO_READ) and darken the ambient light with it, and the sun a little.

const REACH = 80; // metres that the stored distance covers
const FADE = [35, 55]; // metres from the camera between which the effect fades out
/** Nothing farther away than this needs to be in the depth picture. */
export const AO_FAR = 58;

/** Shader helpers: a distance in two bytes. */
export const PACK = `
float unpackZ(vec4 t){ return (t.g * 65280.0 + t.b * 255.0) / 65535.0 * ${REACH}.0; }
vec2 packZ(float z){ float v = floor(clamp(z / ${REACH}.0, 0.0, 1.0) * 65535.0 + 0.5), hi = floor(v / 256.0); return vec2(hi, v - hi * 256.0) / 255.0; }`;

/** For the main shaders: openness() is 1 in the open and lower in corners. */
export const AO_READ = `
uniform highp sampler2D uAo; uniform vec3 uAoSet; // strength, size of the occlusion picture against the screen (x, y)
${PACK}
float openness(){
  if (uAoSet.x <= 0.0) return 1.0;
  float z = 1.0 / gl_FragCoord.w; vec2 p = gl_FragCoord.xy * uAoSet.yz - 0.5, f = fract(p); ivec2 i = ivec2(floor(p)), top = textureSize(uAo, 0) - 1;
  float sum = 0.0, all = 0.0;
  for (int k = 0; k < 4; k++) { ivec2 d = ivec2(k & 1, k >> 1); vec4 t = texelFetch(uAo, clamp(i + d, ivec2(0), top), 0);
    vec2 b = mix(1.0 - f, f, vec2(d)); float w = (b.x * b.y + 0.01) / (0.01 + abs(unpackZ(t) - min(z, ${REACH}.0)) / z); sum += t.r * w; all += w; } // only spots at the same distance count
  return max(pow(sum / all, uAoSet.x), 0.3); // never quite black
}`;

export const FULL_VS = `#version 300 es
const vec2 P[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
void main(){ gl_Position = vec4(P[gl_VertexID], 0.0, 1.0); }`;
const LOOK_FS = `#version 300 es
precision highp float; uniform highp sampler2D uDepth; uniform vec4 uProj; uniform float uRadius; out vec4 o;
${PACK}
ivec2 top;
vec3 at(ivec2 i){ i = clamp(i, ivec2(0), top); float z = uProj.w / (texelFetch(uDepth, i, 0).r * 2.0 - 1.0 + uProj.z);
  return vec3(((vec2(i) + 0.5) / vec2(top + 1) * 2.0 - 1.0) / uProj.xy * z, z); }
void main(){
  top = textureSize(uDepth, 0) - 1; ivec2 i = ivec2(gl_FragCoord.xy); vec3 p = at(i);
  if (p.z > ${FADE[1]}.0) { o = vec4(1.0, packZ(p.z), 1.0); return; }
  // which way the surface faces, from the nearer neighbour on each side (at the rim there is only one)
  vec3 l = p - at(i - ivec2(1, 0)), r = at(i + ivec2(1, 0)) - p, d = p - at(i - ivec2(0, 1)), u = at(i + ivec2(0, 1)) - p;
  vec3 n = normalize(cross(i.x == top.x || (i.x > 0 && abs(l.z) < abs(r.z)) ? l : r, i.y == top.y || (i.y > 0 && abs(d.z) < abs(u.z)) ? d : u)); if (dot(n, p) > 0.0) n = -n;
  float size = min(uRadius * uProj.y * 0.5 * float(top.y + 1) / p.z, float(top.y) * 0.22); // the radius in pixels
  int cell = (i.x & 3) * 4 + (i.y & 3); // sixteen neighbours look in different directions and at different distances; the blur joins them
  float turn = float(cell) * 0.3927 * 5.0, shift = (float((cell * 7 + (i.y & 3) * 3) & 15) + 0.5) / 16.0, sum = 0.0, r2 = uRadius * uRadius;
  for (int k = 0; k < 12; k++) { float a = float(k) * 2.39996 + turn, q = (float(k) + shift) / 12.0;
    vec3 v = at(i + ivec2(round(vec2(cos(a), sin(a)) * q * size))) - p; float vv = dot(v, v), near = max(0.0, 1.0 - vv / r2);
    sum += near * max(0.0, dot(v, n) - 0.01 - 0.0015 * p.z) / sqrt(vv + 0.0004); }
  float open = clamp(1.0 - sum / 12.0 * 3.4, 0.0, 1.0);
  o = vec4(mix(open, 1.0, smoothstep(${FADE[0]}.0, ${FADE[1]}.0, p.z)), packZ(p.z), 1.0);
}`;
export const BLUR_FS = `#version 300 es
precision highp float; uniform highp sampler2D uRaw; out vec4 o;
${PACK}
void main(){
  ivec2 i = ivec2(gl_FragCoord.xy), top = textureSize(uRaw, 0) - 1; vec4 c = texelFetch(uRaw, i, 0); float z = unpackZ(c), sum = 0.0, all = 0.0;
  for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { vec4 t = texelFetch(uRaw, clamp(i + ivec2(x, y), ivec2(0), top), 0);
    float w = max(0.0, 1.0 - abs(unpackZ(t) - z) / (0.05 + 0.03 * z)); sum += t.r * w; all += w; }
  o = vec4(all > 0.0 ? sum / all : c.r, c.gba);
}`;

/** Owns the depth picture and the two occlusion pictures; r is the Renderer. */
export class Occlusion {
  constructor(r) {
    this.r = r; this.w = this.h = 0; this.look = r.prog(FULL_VS, LOOK_FS); this.blur = r.prog(FULL_VS, BLUR_FS);
    const gl = r.gl; this.fb = [0, 1, 2].map(() => gl.createFramebuffer()); this.tex = [null, null, null]; this.resize(1, 1);
  }
  /** A new picture that a framebuffer draws into; leaves that framebuffer bound. */
  target(fb, unit, format, w, h) {
    const gl = this.r.gl, t = gl.createTexture(); gl.activeTexture(unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, format, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, format === gl.RGBA8 ? gl.COLOR_ATTACHMENT0 : gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); return t;
  }
  resize(w, h) {
    if (w === this.w && h === this.h) return; this.w = w; this.h = h; const gl = this.r.gl;
    this.tex.forEach((old, i) => { if (old) gl.deleteTexture(old);
      this.tex[i] = this.target(this.fb[i], gl.TEXTURE4, i ? gl.RGBA8 : gl.DEPTH_COMPONENT24, w, h);
      if (!i) { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); } });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  /** Start the depth picture for a screen of w x h; draw the scene's depth after this. */
  begin(w, h) {
    const gl = this.r.gl; this.resize(Math.max(1, w >> 1), Math.max(1, h >> 1)); this.scale = [this.w / w, this.h / h];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb[0]); gl.viewport(0, 0, this.w, this.h); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.clear(gl.DEPTH_BUFFER_BIT);
  }
  /** Turn the depth picture into the occlusion picture. proj = the camera's projection, radius in metres. */
  end(proj, radius) {
    const gl = this.r.gl; gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.bindVertexArray(this.r.emptyVAO); gl.activeTexture(gl.TEXTURE4);
    [this.look, this.blur].forEach((pr, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb[i + 1]); gl.useProgram(pr.p); gl.bindTexture(gl.TEXTURE_2D, this.tex[i]);
      gl.uniform1i(i ? pr.u.uRaw : pr.u.uDepth, 4); if (!i) { gl.uniform4f(pr.u.uProj, proj[0], proj[5], proj[10], proj[14]); gl.uniform1f(pr.u.uRadius, radius); }
      gl.drawArrays(gl.TRIANGLES, 0, 3); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST);
  }
}
