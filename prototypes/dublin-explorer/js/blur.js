// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Motion blur: when the camera turns or rushes along, each point is smeared along the way it has moved on the screen
// since the last picture. The way comes from its distance (the depth picture of occlusion.js) and the last camera.
// The figure one plays stays sharp: the camera moves with it. Only with Graphics: beautiful.
import { m4 } from './math.js';

/** For the shader of finish.js: smear(place on the screen). */
export const SMEAR = `
uniform highp sampler2D uDepth; uniform vec4 uProj, uBlur; uniform mat4 uBack; uniform vec3 uMe; // uBlur: how much (0 = off), longest smear, distance of the player; uMe: the player on the screen and how wide
float far(vec2 p){ return uProj.w / (texture(uDepth, p).r * 2.0 - 1.0 + uProj.z); }
float mine(vec2 p, float z){ vec2 e = (p - uMe.xy) * vec2(uPix.y / uPix.x, 1.0); return smoothstep(1.3, 0.8, length(e / vec2(uMe.z, uMe.z * 2.1))) * smoothstep(1.1, 0.6, abs(z - uBlur.z)); } // 1 on the player
vec3 smear(vec2 p){ vec3 c = texture(uPic, p).rgb; if (uBlur.x <= 0.0) return c;
  float d = texture(uDepth, p).r; vec4 q = uBack * vec4(vec3(p, d) * 2.0 - 1.0, 1.0); vec2 way = (p - (q.xy / q.w * 0.5 + 0.5)) * uBlur.x; float len = length(way * vec2(uPix.y / uPix.x, 1.0));
  if (q.w <= 0.0 || len < 0.0012) return c;
  way *= min(1.0, uBlur.y / len) * (1.0 - mine(p, far(p))); float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5, all = 1.0;
  for (int i = 0; i < 9; i++) { vec2 at = p + way * ((float(i) + 0.5 + j) / 9.0 - 0.5); if (at != clamp(at, 0.0, 1.0)) continue; float w = 1.0 - mine(at, far(at)); c += texture(uPic, at).rgb * w; all += w; }
  return c / all; }`;

/** r is the Renderer. */
export class MotionBlur {
  constructor(r) { this.r = r; this.last = null; this.back = m4.create(); this.set = [0, 0, 0, 0]; this.me = [0, 0, 0]; this.proj = null; }
  /** Compare the camera with the last picture. proj = the camera's projection, amount = 0 to 1.5, me = the player [x, y, z], dt = seconds since the last picture. Returns whether anything is to be smeared. */
  aim(proj, amount, me, dt) {
    const r = this.r, old = this.last; this.last = new Float32Array(r.vp); if (!old || amount <= 0 || dt <= 0 || dt > 0.2) return false;
    m4.mul(this.back, old, r.invVP); const v = r.vp, y = me[1] + 0.95, W = v[3] * me[0] + v[7] * y + v[11] * me[2] + v[15], X = (v[0] * me[0] + v[4] * y + v[8] * me[2] + v[12]) / W, Y = (v[1] * me[0] + v[5] * y + v[9] * me[2] + v[13]) / W;
    const k = amount * 0.55 * Math.min(1.6, 1 / 60 / dt * 1.4), b = this.back; let most = 0; // as if the shutter stayed open for the same time at any speed of the device
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [0.8, 1]) { const w = b[3] * x + b[7] * y + b[11] * z + b[15]; most = Math.max(most, Math.hypot(x - (b[0] * x + b[4] * y + b[8] * z + b[12]) / w, y - (b[1] * x + b[5] * y + b[9] * z + b[13]) / w) * k); }
    this.set = [k, 0.035, W, 0]; this.me = [X * 0.5 + 0.5, Y * 0.5 + 0.5, W > 0.3 ? 0.5 * proj[5] * 0.5 / W : 0]; this.proj = proj; return most > 0.0012;
  }
  uniforms(u, on) {
    const gl = this.r.gl, proj = this.proj; gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, this.r.ao.tex[0]); gl.uniform1i(u.uDepth, 4); if (!on) { gl.uniform4f(u.uBlur, 0, 0, 0, 0); return; }
    gl.uniform4f(u.uProj, proj[0], proj[5], proj[10], proj[14]); gl.uniform4fv(u.uBlur, this.set); gl.uniformMatrix4fv(u.uBack, false, this.back); gl.uniform3fv(u.uMe, this.me);
  }
}
