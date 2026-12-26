// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// ACES tone mapping: brings light that is brighter than the screen can show back into range the way
// film does, so that sunlit walls and paving keep their detail instead of turning plain white.
// This is Stephen Hill's fit of the ACES curves. It runs at the end of each main shader, so there is
// no extra pass and edges stay smooth.

/** For the shaders: film(colour). uFilm = how much (0 = off, 1 = full), exposure. */
export const FILM = `
uniform vec2 uFilm;
vec3 film(vec3 c){
  float grain = uEve.x > 0.0 ? (dice(vec3(floor(gl_FragCoord.xy * 0.75), floor(uEve.w * 12.0))) - 0.5) * 0.028 * uEve.z : 0.0; // an old television picture, off by default
  if (uFilm.x <= 0.0) return c + grain;
  // the curves want light, not screen values. 1.9 instead of the exact 2.2: the game's colours were chosen by eye
  // without this curve, and at 2.2 the shady side of a street goes black. 1.36 keeps the middle tones about where they were
  vec3 v = pow(max(c, 0.0), vec3(1.9)) * uFilm.y * 1.36;
  v = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777) * v;
  v = (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081);
  v = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602) * v;
  return mix(min(c, 1.0), pow(clamp(v, 0.0, 1.0), vec3(1.0 / 2.2)), uFilm.x) + grain;
}`;
