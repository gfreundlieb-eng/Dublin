// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// How the small hard hurling ball flies: weight, the air that holds it back, the grass it jumps and rolls on, the bar, the posts and the net.
export const G = 9.81, AIR = 0.0095, R = 0.12; // m/s2; how strongly the air slows it (for each metre, from the size and the weight of a sliotar); a little larger than in life, to be seen
const BOUNCE = 0.45, GRIP = 0.78, ROLL = 1.6, STEP = 1 / 120;

/** One small step through the air. */
function fly(p, v, h) { const k = AIR * Math.hypot(...v); v[1] -= G * h; for (let i = 0; i < 3; i++) { v[i] -= v[i] * k * h; p[i] += v[i] * h; } }
/** The speed with which a ball struck at `from` is at `to` after `time` seconds. */
export function launch(from, to, time) {
  const aim = [...to]; let v; for (let n = 0; n < 5; n++) { v = [0, 1, 2].map(i => (aim[i] - from[i]) / time + (i === 1 ? G * time / 2 : 0)); const p = [...from], w = [...v]; const m = Math.ceil(time / STEP); for (let i = 0; i < m; i++) fly(p, w, time / m); for (let i = 0; i < 3; i++) aim[i] += to[i] - p[i]; } return v;
}
/** Move ball = { p, v } on by dt. goals = { post, bar, top, z: [places of the two goal lines] }, or null for none. */
export function step(ball, dt, goals) {
  const { p, v } = ball; for (let left = dt; left > 1e-6; left -= STEP) { const h = Math.min(STEP, left), z = p[2]; if (p[1] <= R + 0.001 && Math.abs(v[1]) < 0.3) { p[1] = R; v[1] = 0; const s = Math.hypot(v[0], v[2]), q = s > 0 ? Math.max(0, s - ROLL * h) / s : 0; v[0] *= q; v[2] *= q; p[0] += v[0] * h; p[2] += v[2] * h; } else fly(p, v, h);
    if (p[1] < R) { p[1] = R; if (v[1] < 0) { v[1] = -v[1] * BOUNCE; if (v[1] < 0.6) v[1] = 0; v[0] *= GRIP; v[2] *= GRIP; } }
    if (goals) for (const l of goals.z) { const out = Math.sign(l), a = Math.abs(p[0]);
      if ((z - l) * (p[2] - l) <= 0 && z !== p[2]) { const bar = a < goals.post && Math.abs(p[1] - goals.bar) < 0.1, post = Math.abs(a - goals.post) < 0.1 && p[1] < goals.top; if (bar || post) { p[2] = l - Math.sign(v[2]) * 0.02; v[2] *= -0.5; if (bar) v[1] += (p[1] - goals.bar) * 25; else v[0] += Math.sign(p[0]) * (a - goals.post) * 40; ball.rang = true; } }
      const deep = (p[2] - l) * out; if (deep > 1.1 && deep < 1.6 && a < goals.post && p[1] < goals.bar) { p[2] = l + out * 1.1; v[2] *= -0.06; v[0] *= 0.2; v[1] *= 0.4; } // the net takes the speed out of it
      if (deep > 6) { p[2] = l + out * 6; v[2] *= -0.15; } } // the wall below the stand
  }
}
