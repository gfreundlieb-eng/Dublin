// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// Rain on the windows of the bus. Every drop is a small lens: it bends the light, so that one sees the country outside upside down in it (refraction).
// The picture drawn so far is copied, and each drop looks up another place of it.
const VS = `#version 300 es
precision highp float; layout(location=0) in vec3 aPos; layout(location=1) in vec2 aUv; uniform mat4 uVP; out vec2 vUV; out vec3 vW; void main(){ vUV = aUv; vW = aPos; gl_Position = uVP * vec4(aPos, 1.0); }`;
const FS = `#version 300 es
precision highp float; in vec2 vUV; in vec3 vW; uniform highp sampler2D uPic; uniform vec2 uPix; uniform vec3 uCam; uniform float uT, uGo, uWet; out vec4 o; // vUV: metres on the glass, u towards the back; uGo: metres driven
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 9358.5); }
// one drop in each square; a = the way from its middle, z = how thick it is there
vec3 drops(vec2 p, float size, float some){ vec2 i = floor(p / size), f = fract(p / size) - 0.5; float a = h(i), life = fract(uT * (0.02 + 0.03 * h(i + 7.0)) + a); vec2 c = (vec2(h(i + 3.0), h(i + 5.0)) - 0.5) * 0.55; float r = (0.12 + 0.2 * h(i + 9.0)) * smoothstep(0.0, 0.08, life) * smoothstep(1.0, 0.85, life) * step(a, some);
  vec2 e = (f - c) / max(r, 1e-3); e.y *= e.y > 0.0 ? 0.85 : 1.1; float d = dot(e, e); return d < 1.0 ? vec3(e, sqrt(1.0 - d)) : vec3(0.0); }
// water that runs along the glass, down and to the back, the faster one drives
vec3 runs(vec2 p){ float lean = min(uGo, 1.0) * 1.1; vec2 q = vec2(p.x - lean * (1.0 - p.y) , p.y); float k = floor(q.x / 0.085), a = h(vec2(k, 2.0)); if (a > 0.42) return vec3(0.0); float x = (fract(q.x / 0.085) - 0.5) * 0.085 + sin(p.y * 19.0 + a * 40.0) * 0.007, y = p.y + uT * (0.09 + 0.2 * a), t = fract(y / 0.9 + a * 7.0);
  float w = 0.0095 * smoothstep(0.0, 0.05, t) * (t < 0.12 ? 1.0 : 0.55 * (1.0 - t)); if (w < 0.0012) return vec3(0.0); float e = x / w; return abs(e) < 1.0 ? vec3(e, t < 0.12 ? (0.06 - t) * 12.0 : 0.0, sqrt(1.0 - e * e)) : vec3(0.0); }
void main(){ float far = distance(vW, uCam); vec3 a = drops(vUV, 0.042, uWet), b = drops(vUV + 0.37, 0.019, uWet * 0.75), c = runs(vUV), d = c.z > 0.0 ? c : a.z > 0.0 ? a : b; if (d.z <= 0.0) discard;
  vec2 p = gl_FragCoord.xy * uPix; float close = 1.0 / max(far, 0.4); vec2 bend = d.xy * (0.35 + 0.65 * (1.0 - d.z)); vec3 seen = texture(uPic, clamp(p - bend * vec2(uPix.x / uPix.y, 1.0) * 0.11 * min(close, 1.4), 0.002, 0.998)).rgb;
  seen *= 0.8 + 0.36 * smoothstep(-0.7, 0.9, -d.y); seen += vec3(1.0, 0.96, 0.9) * pow(max(0.0, dot(normalize(vec3(d.xy, d.z)), normalize(vec3(-0.45, 0.6, 0.66)))), 40.0) * 0.55; // dark rim above, light below, a glint
  o = vec4(seen, smoothstep(0.02, 0.35, d.z) * smoothstep(9.0, 4.0, far)); }`;

export class Panes {
  /** r is the Renderer. */
  constructor(r) { this.r = r; this.pr = r.prog(VS, FS); this.of = null; this.pic = null; this.w = this.h = 0; }
  /** The windows: [corner, the corner behind it, height, metres of u at the start]. */
  build(list) {
    const gl = this.r.gl, v = []; for (const [a, b, y] of list) { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), P = (t, k) => v.push(a[0] + (b[0] - a[0]) * t, a[1] + y * k, a[2] + (b[2] - a[2]) * t, l * t + a[0] * 7, y * k); for (const q of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) P(...q); }
    if (!this.vao) { this.vao = gl.createVertexArray(); this.buf = gl.createBuffer(); } gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12); gl.bindVertexArray(null); this.n = v.length / 5;
  }
  /** Draw them over the finished picture of w x h points. wet = how many drops (0 to 1), speed = metres a second, t = seconds. */
  draw(list, w, h, wet, speed, t) {
    if (!list || !(wet > 0)) return; const r = this.r, gl = r.gl, u = this.pr.u; if (list !== this.of) { this.of = list; this.build(list); } gl.activeTexture(gl.TEXTURE7);
    if (w !== this.w || h !== this.h) { if (this.pic) gl.deleteTexture(this.pic); this.w = w; this.h = h; this.pic = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.pic); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGB8, w, h); for (const [k, q] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, q); }
    gl.bindTexture(gl.TEXTURE_2D, this.pic); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h); gl.useProgram(this.pr.p); gl.uniform1i(u.uPic, 7); gl.uniform2f(u.uPix, 1 / w, 1 / h); gl.uniformMatrix4fv(u.uVP, false, r.vp); gl.uniform3fv(u.uCam, r.cam); gl.uniform1f(u.uT, t % 3600); gl.uniform1f(u.uGo, speed / 9); gl.uniform1f(u.uWet, wet);
    gl.disable(gl.CULL_FACE); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.bindVertexArray(this.vao); gl.drawArrays(gl.TRIANGLES, 0, this.n); gl.bindVertexArray(null); gl.depthMask(true); gl.disable(gl.BLEND);
  }
  /** Leaving the bus: the copy is not needed any more. */
  drop() { if (this.pic) this.r.gl.deleteTexture(this.pic); this.pic = null; this.w = this.h = 0; }
}
