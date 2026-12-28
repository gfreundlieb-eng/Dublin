// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// The fire in a fireplace: a small box in which every pixel follows its ray through a cloud of moving noise (ray marching) and adds up what glows there.
const W = 0.92, H = 0.78, D = 0.3; // metres: as wide as the opening, in front of its black back wall
const VS = `#version 300 es
precision highp float; uniform mat4 uVP; uniform vec4 uAt; uniform vec2 uTurn; out vec3 vP; // vP = the place inside the box
void main(){ int i = gl_VertexID, f = i / 6, k = i % 6; vec2 q = vec2(k == 1 || k == 2 || k == 4, k == 2 || k == 4 || k == 5); int a = f / 2; float s = float(f % 2);
  vec3 c = a == 0 ? vec3(s, q.x, q.y) : a == 1 ? vec3(q.y, s, q.x) : vec3(q.x, q.y, s); vP = (c - vec3(0.5, 0.0, 0.5)) * vec3(${W}, ${H}, ${D});
  gl_Position = uVP * vec4(uAt.xyz + vec3(vP.x * uTurn.x + vP.z * uTurn.y, vP.y, -vP.x * uTurn.y + vP.z * uTurn.x), 1.0); }`;
const FS = `#version 300 es
precision highp float; in vec3 vP; uniform vec3 uEye; uniform float uT; uniform int uN; out vec4 o; // uEye: the camera, seen from the box
float h(vec3 p){ p = fract(p * 0.3183 + vec3(0.11, 0.17, 0.13)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h(i), h(i + vec3(1, 0, 0)), f.x), mix(h(i + vec3(0, 1, 0)), h(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h(i + vec3(0, 0, 1)), h(i + vec3(1, 0, 1)), f.x), mix(h(i + vec3(0, 1, 1)), h(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
float fire(vec3 p){ float y = p.y / ${H}; p.x += (n(vec3(p.x * 3.0, p.y * 4.0 - uT * 2.1, 5.0)) - 0.5) * 0.22 * y; vec3 q = vec3(p.x * 8.5, p.y * 5.2 - uT * 3.1, p.z * 8.5); float k = n(q) * 0.62 + n(q * 2.2 + 3.7) * 0.38;
  float r = length(vec2(p.x / 0.36, p.z / 0.125)), tongue = 0.62 + 0.38 * n(vec3(p.x * 9.0, uT * 1.3, 2.0)); // lower at the sides, a few high tongues
  return smoothstep(0.0, 0.34, (1.0 - clamp(y / tongue, 0.0, 1.0)) * 1.05 - r * 0.78 + (k - 0.52) * (0.5 + 1.7 * y)) * smoothstep(0.0, 0.05, y); }
void main(){ vec3 d = normalize(vP - uEye), b = vec3(${W / 2}, ${H}, ${D / 2}), a = vec3(-${W / 2}, 0.0, -${D / 2}), t0 = (a - uEye) / d, t1 = (b - uEye) / d, lo = min(t0, t1), hi = max(t0, t1);
  float s = max(max(max(lo.x, lo.y), lo.z), 0.0), e = min(min(hi.x, hi.y), hi.z); if (e <= s || distance(vP, uEye) > s + 0.002) discard; /* only the side that faces the camera */ float dt = (e - s) / float(uN), j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); vec3 p = uEye + d * (s + dt * j), c = vec3(0.0); float A = 0.0;
  for (int i = 0; i < uN; i++) { float k = fire(p); if (k > 0.004) { float y = p.y / ${H}, t = k * (1.05 - 0.7 * y), m = 1.0 - exp(-k * dt * 16.0); vec3 g = mix(vec3(0.95, 0.2, 0.03), vec3(1.0, 0.5, 0.1), smoothstep(0.1, 0.55, t)); g = mix(g, vec3(1.15, 0.86, 0.42), smoothstep(0.5, 0.95, t)); c += (1.0 - A) * g * m; A += (1.0 - A) * m; if (A > 0.97) break; } p += d * dt; }
  if (A < 0.004) discard; o = vec4(c * 1.12, A * 0.85); }`;

export class Flames {
  /** r is the Renderer. */
  constructor(r) { this.r = r; this.pr = r.prog(VS, FS); this.vao = r.gl.createVertexArray(); this.t = 0; }
  /** hearths: [x, y, z, yaw] of the fires in this room; steps = samples along a ray. */
  draw(hearths, dt, steps) {
    if (!hearths?.length || !(steps > 0)) return; this.t = (this.t + dt) % 600; const r = this.r, gl = r.gl, u = this.pr.u, e = r.cam; gl.useProgram(this.pr.p); gl.uniformMatrix4fv(u.uVP, false, r.vp); gl.uniform1f(u.uT, this.t); gl.uniform1i(u.uN, steps); gl.bindVertexArray(this.vao);
    gl.disable(gl.CULL_FACE); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    for (const [x, y, z, yaw] of hearths) { const c = Math.cos(yaw), s = Math.sin(yaw), a = e[0] - x, b = e[2] - z; gl.uniform4f(u.uAt, x, y, z, 1); gl.uniform2f(u.uTurn, c, s); gl.uniform3f(u.uEye, a * c - b * s, e[1] - y, a * s + b * c); gl.drawArrays(gl.TRIANGLES, 0, 36); }
    gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
  }
}
