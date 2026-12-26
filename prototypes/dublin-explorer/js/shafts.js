// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Volumetric light: haze in the air that glows where the sun reaches it. At half size, each spot
// walks from the camera to the surface it shows and asks the shadow map at every step whether the
// air there is in the sun; a blur joins the steps. The shaders then add the glow (HAZE), strongest
// when looking toward the sun. Uses the depth picture of occlusion.js.
import { PACK, FULL_VS, BLUR_FS } from './occlusion.js';

const REACH = 45; // metres walked; as far as the shadow map reaches around the player
const STEPS = 20;

/** For the shaders: haze(colour, direction of view, distance along the view). Needs uSun, PACK and FILM. */
export const HAZE = `
uniform highp sampler2D uRays; uniform vec4 uRayCol; uniform vec2 uRaySize; // glow colour and how much the haze dims; size of the picture against the screen
vec3 haze(vec3 c, vec3 dir, float z){
  if (uRayCol.a <= 0.0) return c;
  vec2 p = gl_FragCoord.xy * uRaySize - 0.5, f = fract(p); ivec2 i = ivec2(floor(p)), top = textureSize(uRays, 0) - 1; z = min(z, ${REACH}.0);
  float sum = 0.0, all = 0.0;
  for (int k = 0; k < 4; k++) { ivec2 d = ivec2(k & 1, k >> 1); vec4 t = texelFetch(uRays, clamp(i + d, ivec2(0), top), 0);
    vec2 b = mix(1.0 - f, f, vec2(d)); float w = (b.x * b.y + 0.01) / (0.02 + abs(min(unpackZ(t), ${REACH}.0) - z) / z); sum += t.r * w; all += w; }
  float toSun = 0.45 / pow(1.45 - dot(dir, uSun), 1.5); // 1.5 at the sun, 0.6 low toward it, 0.2 away from it
  vec3 glow = 1.0 - exp(-uRayCol.rgb * toSun * sum / all); c = (uFilm.x > 0.0 ? c : min(c, 1.0)) * (1.0 - uRayCol.a * z / ${REACH}.0);
  return c + glow * (1.0 - min(c, 1.0) * 0.85); // bright spots gain less, so that the sky keeps its blue
}`;

const WALK_FS = `#version 300 es
precision highp float; uniform highp sampler2D uDepth; uniform highp sampler2DShadow uShadow; uniform vec4 uProj; uniform mat4 uInvVP, uLightVP; uniform vec3 uCam; uniform float uFar; out vec4 o;
${PACK}
void main(){
  ivec2 i = ivec2(gl_FragCoord.xy); vec2 ndc = gl_FragCoord.xy / vec2(textureSize(uDepth, 0)) * 2.0 - 1.0;
  float z = uProj.w / (texelFetch(uDepth, i, 0).r * 2.0 - 1.0 + uProj.z), end = min(z, ${REACH}.0);
  vec4 w = uInvVP * vec4(ndc, 1.0, 1.0); vec3 ray = (w.xyz / w.w - uCam) / uFar; // one metre along the view
  vec3 a = (uLightVP * vec4(uCam, 1.0)).xyz * 0.5 + 0.5, d = mat3(uLightVP) * ray * 0.5 * end; // the same walk in the shadow map
  float shift = (float((((i.x & 3) * 4 + (i.y & 3)) * 7 + (i.y & 3) * 3) & 15) + 0.5) / 16.0, sum = 0.0;
  for (int k = 0; k < ${STEPS}; k++) { vec3 p = a + d * (float(k) + shift) / ${STEPS}.0; vec2 rim = abs(p.xy - 0.5) * 2.0;
    sum += mix(texture(uShadow, vec3(p.xy, p.z - 0.001)), 1.0, smoothstep(0.85, 0.98, max(rim.x, rim.y))); }
  sum /= ${STEPS}.0; o = vec4(sum * mix(0.1, 1.0, sum) * end / ${REACH}.0, packZ(z), 1.0); // half-shaded air glows much less than half: clearer shafts
}`;

/** Owns the two light pictures; r is the Renderer. */
export class Shafts {
  constructor(r) {
    this.r = r; this.w = this.h = 0; this.walk = r.prog(FULL_VS, WALK_FS); this.blur = r.prog(FULL_VS, BLUR_FS);
    const gl = r.gl; this.fb = [0, 1].map(() => gl.createFramebuffer()); this.tex = [null, null]; this.resize(1, 1);
  }
  resize(w, h) {
    if (w === this.w && h === this.h) return; this.w = w; this.h = h; const gl = this.r.gl;
    this.tex.forEach((old, i) => { if (old) gl.deleteTexture(old); this.tex[i] = this.r.ao.target(this.fb[i], gl.TEXTURE5, gl.RGBA8, w, h); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  /** Needs the depth picture and the shadow map of this frame. far = the camera's far distance in metres. */
  run(proj, far) {
    const r = this.r, gl = r.gl, ao = r.ao; this.resize(ao.w, ao.h);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.viewport(0, 0, this.w, this.h); gl.bindVertexArray(r.emptyVAO);
    const pr = this.walk; gl.useProgram(pr.p); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb[0]);
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, ao.tex[0]); gl.uniform1i(pr.u.uDepth, 4);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, r.shadowTex); gl.uniform1i(pr.u.uShadow, 1);
    gl.uniform4f(pr.u.uProj, proj[0], proj[5], proj[10], proj[14]); gl.uniformMatrix4fv(pr.u.uInvVP, false, r.invVP); gl.uniformMatrix4fv(pr.u.uLightVP, false, r.lightVP);
    gl.uniform3fv(pr.u.uCam, r.cam); gl.uniform1f(pr.u.uFar, far); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(this.blur.p); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb[1]); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, this.tex[0]); gl.uniform1i(this.blur.u.uRaw, 5);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.DEPTH_TEST);
  }
}
