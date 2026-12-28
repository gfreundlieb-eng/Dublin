// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Subsurface scattering: light goes into skin and leaves and comes out again a little farther on. Red travels
// farthest, so the edge of a shadow on a cheek turns warm instead of grey, and ears, noses and thin fingers glow
// when the light is behind them. Leaves let the low sun through. Calculated from the angle of the light alone.

/** For the shader of people and the one of streets. uDeepLight = how much, 0 = off; needs COMMON. */
export const DEEP = `
uniform float uDeepLight;
// skin: base colour, normal, place, how sunny, how thin (0 head to 1 the rim of an ear)
vec3 skinDeep(vec3 base, vec3 n, vec3 p, float sh, float thin){
  if (uDeepLight <= 0.0) return vec3(0.0);
  vec3 v = normalize(uCam - p); float nl = dot(n, uSun); vec3 reach = vec3(0.36, 0.16, 0.09);
  vec3 soft = max(vec3(0.0), (nl + reach) / (1.0 + reach)); soft *= soft * (3.0 - 2.0 * min(soft, 1.0)) * 0.35 + 0.65; // round the edge between light and shadow
  vec3 c = base * uSunCol * max(vec3(0.0), soft - max(nl, 0.0)) * (0.3 + 0.7 * sh); // a shadow that falls on skin gets the same warm edge
  c += base * uSunCol * vec3(0.9, 0.16, 0.07) * sh * (1.0 - sh) * 0.5;
  float through = pow(max(dot(-v, normalize(uSun + n * 0.35)), 0.0), 3.0); c += uSunCol * vec3(1.0, 0.24, 0.12) * (0.25 + 0.75 * base.r) * through * thin * (0.4 + 0.6 * sh) * 0.75;
  vec3 lamp = lampLight(p, normalize(n + v * 0.7), 1.0) ; c += base * lamp * vec3(0.30, 0.09, 0.04) + lampLight(p, -n, 1.0) * vec3(0.22, 0.045, 0.02) * thin * base.r; // lamps do it too
  return c * uDeepLight;
}
// leaves with the sun behind them
vec3 leafDeep(vec3 base, vec3 n, vec3 p, float sh){
  if (uDeepLight <= 0.0 || base.g < base.b * 1.25) return vec3(0.0); // not railings
  vec3 v = normalize(uCam - p); float back = max(0.0, dot(-v, uSun)), under = max(0.0, -dot(n, uSun)); return base * mix(vec3(1.0), base * 2.2, 0.35) * uSunCol * (under * 0.55 + 1.3 * back * back * back) * (0.25 + 0.75 * sh) * uDeepLight;
}`;
