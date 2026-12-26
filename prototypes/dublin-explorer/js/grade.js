// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Colour grade: the last touch on the colours, as in a film. Shadows, middle and lights each lean to a colour of
// their own, weak colours gain more than strong ones, and every kind of place has its own mood.

// shadows (added), lights (times), [colourfulness, contrast]
const MOODS = {
  day: [[-0.004, 0.006, 0.016], [1.02, 1.008, 0.98], [1.12, 1.05]], // clear air: cool shade, sunny stone
  evening: [[-0.008, 0.004, 0.022], [1.04, 0.998, 0.96], [1.08, 1.04]], // blue-green shadows against lamps like honey
  park: [[-0.004, 0.012, 0.008], [1.015, 1.01, 0.975], [1.08, 1.04]], // softer, leaves a little golden
  room: [[0.012, 0.004, -0.004], [1.02, 1.0, 0.965], [1.06, 1.05]], // wood and candles
  sea: [[-0.01, 0.01, 0.02], [1.01, 1.01, 1.0], [1.06, 1.04]],
};
const now = MOODS.day.map(a => [...a]);
/** Moves slowly to the mood of a place; returns nine numbers for the shader. */
export function gradeFor(mood, amount, dt) { const to = MOODS[mood], k = 1 - Math.exp(-dt * 1.5); now.forEach((a, i) => a.forEach((v, j) => { a[j] += (to[i][j] - v) * k; })); return [...now[0], ...now[1], ...now[2], amount]; }

/** For every shader that draws to the screen, used at the end of film(). */
export const GRADE = `
uniform vec3 uGrade[3]; // shadows, lights, (colourfulness, contrast, how much)
vec3 grade(vec3 c){
  if (uGrade[2].z <= 0.0) return c;
  float l = dot(c, vec3(0.3, 0.59, 0.11)), hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b)); vec3 g = mix(vec3(l), c, 1.0 + (uGrade[2].x - 1.0) * (1.6 - (hi - lo)));
  g = (g - 0.42) * uGrade[2].y + 0.42; g += uGrade[0] * (1.0 - smoothstep(0.0, 0.55, l)) * 1.4; g *= mix(vec3(1.0), uGrade[1], smoothstep(0.15, 0.85, l));
  return mix(c, clamp(g, 0.0, 1.0), uGrade[2].z);
}`;
