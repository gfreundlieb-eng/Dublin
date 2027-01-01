// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// What stands behind the houses is not drawn. After the solid things of a picture the graphics chip is asked for each
// piece of the city (64 m) whether anything of its box, made a little larger, could be seen; the answer comes one or two
// pictures later and holds until the next one. In doubt a piece is drawn.
import { boxVisible } from './math.js';

const VS = `#version 300 es
uniform mat4 uVP; uniform vec3 uLow, uSize; void main(){ int i = gl_VertexID; gl_Position = uVP * vec4(uLow + uSize * vec3(i & 1, (i >> 1) & 1, (i >> 2) & 1), 1.0); }`;
const FS = `#version 300 es
precision lowp float; out vec4 o; void main(){ o = vec4(1.0); }`;
const WIDE = 3.5, EVERY = 6; // metres added on each side, so that a piece is back before one walks around the corner; a visible piece is asked in every sixth picture, a hidden one in every third

export class Hidden {
  constructor(r) {
    this.r = r; this.on = true; this.n = 0; this.cam = null; const gl = r.gl; this.pr = r.prog(VS, FS); this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array([0, 1, 3, 0, 3, 2, 4, 6, 7, 4, 7, 5, 0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3]), gl.STATIC_DRAW); gl.bindVertexArray(null);
  }
  /** Before a picture: read the answers. pl = the edges of the picture. What was not in it counts as visible again, and
   *  so does a piece half in it while the view turns: only its half inside the picture was asked about. */
  begin(meshes, pl, cam) {
    const old = this.pl || pl, side = Math.hypot(pl[0][0] - old[0][0], pl[0][2] - old[0][2]) > 0.002, tilt = Math.abs(pl[2][1] - old[2][1]) > 0.002; this.pl = pl;
    const cut = (m, p) => (p[0] > 0 ? m.min[0] : m.max[0]) * p[0] + (p[1] > 0 ? m.min[1] : m.max[1]) * p[1] + (p[2] > 0 ? m.min[2] : m.max[2]) * p[2] + p[3] < 1, half = m => side && (cut(m, pl[0]) || cut(m, pl[1])) || tilt && (cut(m, pl[2]) || cut(m, pl[3]));
    const gl = this.r.gl, jump = !this.cam || Math.hypot(cam[0] - this.cam[0], cam[2] - this.cam[2]) > 5; this.cam = [...cam]; this.n++;
    const wait = meshes.filter(m => m.ask && m.n < this.n).sort((a, b) => b.n - a.n); let sure = Infinity; // asking waits for the chip, so only once for a whole round: when its last answer is there, all earlier ones are, too
    for (let i = 0; i < wait.length; i++) if (!i || wait[i].n !== wait[i - 1].n) { if (gl.getQueryParameter(wait[i].q, gl.QUERY_RESULT_AVAILABLE)) { sure = wait[i].n; break; } }
    for (const m of meshes) {
      m.seen = boxVisible(pl, m.min, m.max); if (jump || !m.seen || !this.on || half(m)) { m.hid = false; if (m.ask) m.stale = true; }
      if (m.ask && m.n <= sure && sure < Infinity) { m.hid = this.on && !m.stale && !gl.getQueryParameter(m.q, gl.QUERY_RESULT); m.ask = m.stale = false; }
    }
  }
  /** After the solid things of a picture. */
  ask(meshes) {
    if (!this.on) return; const gl = this.r.gl, u = this.pr.u, c = this.cam; let k = 0; gl.useProgram(this.pr.p); gl.uniformMatrix4fv(u.uVP, false, this.r.vp); gl.bindVertexArray(this.vao); gl.colorMask(false, false, false, false); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    for (const m of meshes) {
      const turn = ++k + this.n; if (turn % (m.hid ? 3 : EVERY) || !m.seen || m.ask) continue; const a = m.min, b = m.max; if (c[0] > a[0] - 9 && c[0] < b[0] + 9 && c[2] > a[2] - 9 && c[2] < b[2] + 9) { m.hid = false; continue; }
      gl.uniform3f(u.uLow, a[0] - WIDE, a[1] - 0.5, a[2] - WIDE); gl.uniform3f(u.uSize, b[0] - a[0] + 2 * WIDE, b[1] - a[1] + 1.5, b[2] - a[2] + 2 * WIDE);
      m.q ||= gl.createQuery(); gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, m.q); gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_BYTE, 0); gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); m.ask = true; m.n = this.n;
    }
    gl.colorMask(true, true, true, true); gl.depthMask(true); gl.bindVertexArray(null);
  }
}
