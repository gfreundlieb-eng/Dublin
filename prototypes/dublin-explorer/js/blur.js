// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Motion blur: when the camera turns or rushes along, each point is smeared along the way it has moved on the screen
// since the last picture. The way comes from its distance (the depth picture of occlusion.js) and the last camera.
// The figure one plays stays sharp: the camera moves with it. Only with Graphics: beautiful.
import { FULL_VS } from './occlusion.js';
import { m4 } from './math.js';

const FS = `#version 300 es
precision highp float; uniform highp sampler2D uPic, uDepth; uniform vec2 uPix; uniform vec4 uProj, uSet; uniform mat4 uBack; uniform vec3 uMe; out vec4 o; // uSet: how much, longest smear, distance of the player; uMe: the player on the screen and how wide
float far(vec2 p){ return uProj.w / (texture(uDepth, p).r * 2.0 - 1.0 + uProj.z); }
float mine(vec2 p, float z){ vec2 e = (p - uMe.xy) * vec2(uPix.y / uPix.x, 1.0); return smoothstep(1.3, 0.8, length(e / vec2(uMe.z, uMe.z * 2.1))) * smoothstep(1.1, 0.6, abs(z - uSet.z)); } // 1 on the player
void main(){ vec2 p = gl_FragCoord.xy * uPix; float z = far(p); vec3 c = texture(uPic, p).rgb;
  float d = texture(uDepth, p).r; vec4 q = uBack * vec4(vec3(p, d) * 2.0 - 1.0, 1.0); vec2 way = (p - (q.xy / q.w * 0.5 + 0.5)) * uSet.x; float len = length(way * vec2(uPix.y / uPix.x, 1.0));
  if (q.w <= 0.0 || len < 0.0012) { o = vec4(c, 1.0); return; }
  way *= min(1.0, uSet.y / len) * (1.0 - mine(p, z)); float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5, all = 1.0;
  for (int i = 0; i < 9; i++) { vec2 at = p + way * ((float(i) + 0.5 + j) / 9.0 - 0.5); if (at != clamp(at, 0.0, 1.0)) continue; float w = 1.0 - mine(at, far(at)); c += texture(uPic, at).rgb * w; all += w; }
  o = vec4(c / all, 1.0); }`;

/** r is the Renderer. */
export class MotionBlur {
  constructor(r) { this.r = r; this.pr = r.prog(FULL_VS, FS); this.last = null; this.back = m4.create(); this.w = this.h = 0; this.pic = null; }
  /** Smear the finished picture. proj = the camera's projection, amount = 0 to 1.5, me = the player [x, y, z], dt = seconds since the last picture. */
  draw(w, h, proj, amount, me, dt) {
    const r = this.r, gl = r.gl, old = this.last; this.last = new Float32Array(r.vp); if (!old || amount <= 0 || dt <= 0 || dt > 0.2) return;
    m4.mul(this.back, old, r.invVP); const v = r.vp, y = me[1] + 0.95, W = v[3] * me[0] + v[7] * y + v[11] * me[2] + v[15], X = (v[0] * me[0] + v[4] * y + v[8] * me[2] + v[12]) / W, Y = (v[1] * me[0] + v[5] * y + v[9] * me[2] + v[13]) / W;
    gl.activeTexture(gl.TEXTURE7); if (w !== this.w || h !== this.h) { if (this.pic) gl.deleteTexture(this.pic); this.w = w; this.h = h; this.pic = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.pic); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGB8, w, h); for (const [k, q] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, q); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, this.pic); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    const u = this.pr.u; gl.useProgram(this.pr.p); gl.uniform1i(u.uPic, 7); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, r.ao.tex[0]); gl.uniform1i(u.uDepth, 4); gl.uniform2f(u.uPix, 1 / w, 1 / h); gl.uniform4f(u.uProj, proj[0], proj[5], proj[10], proj[14]);
    gl.uniform4f(u.uSet, amount * 0.55 * Math.min(1.6, 1 / 60 / dt * 1.4), 0.035, W, 0); gl.uniformMatrix4fv(u.uBack, false, this.back); gl.uniform3f(u.uMe, X * 0.5 + 0.5, Y * 0.5 + 0.5, W > 0.3 ? 0.5 * proj[5] * 0.5 / W : 0); // as if the shutter stayed open for the same time at any speed of the device
    gl.bindVertexArray(r.emptyVAO); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
  }
}
