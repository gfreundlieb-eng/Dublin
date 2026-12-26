// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Wear: what years of rain do to a street. Uneven colour, fine grain close by, dark runs under sills
// and gutters, a dirty foot of the wall, moss between the stones. Calculated from the place in the
// world, so no two houses of the same kind look alike. Glass, leaves and moving things stay clean.

/** For the main shader: wear(colour, normal, layer, roughness). uWear = how much, runs of water (0 inside a house). */
export const WEAR = `
uniform vec2 uWear;
vec3 wear(vec3 c, vec3 n, float l, float rough, float dist){
  if (uWear.x <= 0.0 || (rough >= 0.0 && rough < 0.4)) return c; // glass and polished things
  bool wall = abs(n.y) < 0.5; vec2 q = wall ? vec2(vW.x + vW.z, vW.y) : vW.xz; float k = uWear.x * (l < 0.5 ? 0.5 : l < 1.5 ? 0.6 : 1.0) * (1.0 - smoothstep(60.0, 110.0, dist)); // smooth paint shows less of it
  float big = dice2(q * 0.45) * 0.6 + dice2(q * 1.3 + 7.0) * 0.4, mid = dice2(q * 7.0); c *= 1.0 + k * ((big - 0.55) * 0.5 + (mid - 0.5) * 0.18);
  if (dist < 26.0) c *= 1.0 + k * (dice2(q * 38.0) * 0.5 + dice2(q * 91.0) * 0.5 - 0.5) * 0.42 * (1.0 - smoothstep(8.0, 26.0, dist));
  if (uWear.y <= 0.0) return c;
  if (wall) { float run = smoothstep(0.55, 0.9, dice2(vec2(q.x * 5.0, q.y * 0.35))) * (0.4 + 0.6 * smoothstep(0.35, 0.7, big)); c *= 1.0 - 0.32 * k * uWear.y * run;
    float foot = 1.0 - smoothstep(0.0, 1.1, vW.y + mid * 0.6); c = mix(c, c * 0.45 + vec3(0.03, 0.032, 0.018), foot * 0.75 * k * uWear.y); }
  else c = mix(c, vec3(0.12, 0.14, 0.07), smoothstep(0.55, 0.8, big) * smoothstep(0.4, 0.7, mid) * 0.32 * k * uWear.y);
  return c;
}`;
