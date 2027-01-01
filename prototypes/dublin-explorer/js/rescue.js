// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// When a tablet stops the game: it takes the picture away (the graphics chip is needed elsewhere) or closes the page because
// memory is short. Rescue notes every few seconds where one is on a day trip, notices the next time that the game did not end
// by itself, and offers to go back there. S.at = { id, pos, yaw, home, when, info }. ui: see game.js.
const RUN = 'dublinExplorer.run';
const mark = v => { try { v ? localStorage.setItem(RUN, v) : localStorage.removeItem(RUN); } catch (e) { } };

const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }, un64 = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const sum = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h.toString(36); }, flow = async (u, S, way) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new S(way))).arrayBuffer());
/** The saved game as a line of letters to copy, and back again. Pictures stay out of it: they are too big. */
export async function toCode(S) { const o = { ...S }; delete o.at; if (o.wall) delete o.wall; if (o.photo?.pic) { o.photo = { ...o.photo }; delete o.photo.pic; } let u = new TextEncoder().encode(JSON.stringify(o)), k = 'DUB0'; if (typeof CompressionStream === 'function') try { u = await flow(u, CompressionStream, 'deflate-raw'); k = 'DUB1'; } catch (e) { } const t = b64(u); return `${k}.${t}.${sum(t)}`; }
export async function fromCode(text) { const m = /(DUB[01])\.([\w-]+)\.([a-z0-9]+)/.exec(String(text).replace(/\s+/g, '')); if (!m || sum(m[2]) !== m[3]) return null; try { let u = un64(m[2]); if (m[1] === 'DUB1') u = await flow(u, DecompressionStream, 'deflate-raw'); const o = JSON.parse(new TextDecoder().decode(u)); if (!o || o.v !== 1 || typeof o.look !== 'object' || !o.visited) return null; delete o.wall; delete o.at; return o; } catch (e) { return null; } }

export class Rescue {
  constructor(ui) { this.ui = ui; this.t = 0; this.lost = false; this.fell = false; this.live = false; }
  /** Before the game starts: how did it end the last time? */
  begin(canvas) {
    try { this.fell = !!localStorage.getItem(RUN); } catch (e) { } this.live = true; mark(document.hidden ? '' : '1');
    document.addEventListener('visibilitychange', () => { if (!this.lost) mark(document.hidden ? '' : '1'); }); addEventListener('pagehide', () => { if (!this.lost) mark(''); });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gone(); });
  }
  /** The save code: take the game to another device, or keep it safe. */
  async code() {
    const { openModal, head, esc, toast, load } = this.ui, t = await toCode(this.ui.S());
    openModal(`${head('💾', 'Your save code', 'Keep your game, or take it to another device')}<div class="body"><p>The game saves by itself, but only on this device. Copy this code and keep it in your notes. With it you can go on anywhere.</p><textarea id="svT" readonly rows="3" style="width:100%;box-sizing:border-box;font:14px/1.4 ui-monospace,monospace;word-break:break-all" aria-label="Your save code">${esc(t)}</textarea><div class="btnrow"><button class="btn" id="svC">📋 Copy the code</button></div><h3 style="margin:18px 0 6px">Do you have a code?</h3><textarea id="svI" rows="3" style="width:100%;box-sizing:border-box;font:14px/1.4 ui-monospace,monospace;word-break:break-all" placeholder="Paste it here" aria-label="Paste a save code"></textarea><p class="fb" id="svF" aria-live="polite"></p><div class="btnrow"><button class="btn sec" id="svL">📂 Load this game</button><button class="btn sec" data-close>Back to the game</button></div></div>`, c => {
      const q = s => c.querySelector(s); q('#svC').onclick = async () => { const a = q('#svT'); try { await navigator.clipboard.writeText(a.value); toast('Code copied! Paste it into your notes.'); } catch (e) { a.focus(); a.select(); toast('Select the code and copy it.'); } };
      let sure = null; q('#svI').oninput = () => { sure = null; q('#svL').textContent = '📂 Load this game'; }; q('#svL').onclick = async () => { const o = await fromCode(q('#svI').value), f = q('#svF'); if (!o) { f.textContent = '✗ This code is not complete. Copy all of it, from “DUB” to the end.'; return; } if (!sure) { sure = o; f.textContent = `This game has ${Number(o.points) || 0} points. It takes the place of the game you are playing now (${Number(this.ui.S().points) || 0} points).`; q('#svL').textContent = '✓ Yes, load it'; return; } f.textContent = 'Loading … Nothing happens? Close the game and open it again.'; load(sure); };
    });
  }
  /** Every frame. */
  tick(dt) {
    if ((this.t -= dt) > 0) return; this.t = this.ui.tune.keep_place; const S = this.ui.S(), at = this.ui.where();
    if (at) { S.at = { ...at, when: Date.now(), info: this.ui.info() }; this.ui.save(); } else if (S.at) { delete S.at; this.ui.save(); }
  }
  /** The picture is gone: everything is saved, a page over the game says so. */
  gone() {
    if (this.lost) return; this.lost = true; this.t = 0; this.tick(0); this.ui.flush(); mark('picture'); const d = this.page = document.createElement('div'); d.setAttribute('role', 'alertdialog'); d.setAttribute('aria-label', 'The picture is gone');
    d.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:#0d2b27;color:#fdf8ec;font:500 18px/1.5 var(--ui,system-ui),sans-serif;padding:24px;text-align:center';
    d.innerHTML = '<div style="max-width:420px"><div style="font-size:56px" aria-hidden="true">☕</div><h2 style="margin:8px 0">Time for a short break</h2><p>Your device has switched the picture off, because it needed the memory. Everything is saved.</p><button class="btn" id="rGo" style="margin-top:12px">Go on playing</button><p id="rNo" class="small" style="margin-top:14px;color:inherit" hidden>Nothing happens? Close the game and open it again.</p></div>';
    document.body.append(d); d.querySelector('#rGo').onclick = () => { setTimeout(() => { const n = d.querySelector('#rNo'); if (n) n.hidden = false; }, 2500); this.ui.reload(); }; d.querySelector('#rGo').focus();
  }
  /** After the start: back to the valley, the harbour or the cliffs? */
  offer() {
    const { openModal, closeModal, head, esc, name, back, graphics } = this.ui, S = this.ui.S(), at = S.at; if (!at || !name(at.id) || Date.now() - at.when > 432e5) { if (at) delete S.at; return false; }
    const fine = this.fell && graphics() !== 'medium' && graphics() !== 'fast', go = kind => { if (kind) graphics(kind); closeModal(); back(at); }; this.t = 1e9; // the note stays until one has chosen
    openModal(`${head('🧭', 'Welcome back!', name(at.id))}<div class="body"><p>${this.fell ? 'The game stopped suddenly. Nothing is lost!' : 'You were on a day trip.'} Would you like to go back to where you were?</p><div class="btnrow" style="flex-direction:column;align-items:stretch"><button class="btn" id="rBack">🥾 Yes, take me back</button>${fine ? '<button class="btn sec" id="rCalm">🍃 Yes, with lighter graphics (medium)</button>' : ''}<button class="btn sec" id="rStay">🏠 No, I start in Dublin</button></div>${this.fell && at.info ? `<p class="small" style="opacity:.65">Where it stopped: ${esc(at.info)}</p>` : ''}</div>`, c => {
      c.querySelector('#rBack').onclick = () => go(); c.querySelector('#rCalm')?.addEventListener('click', () => go('medium')); c.querySelector('#rStay').onclick = () => { delete S.at; this.ui.save(); this.t = 0; closeModal(); }; });
    return true;
  }
  /** The window was closed without a choice: Dublin. */
  settle(open) { if (this.t > 1e8 && !open) this.t = 0; }
}

/**
 * Where does the time go on this very device? Draws the same moment again and again, each time without one part, and returns
 * lines of [what, milliseconds]: the whole picture first, then how much each part costs. Only with speed_test (the test version).
 * v = { r: Renderer, render(), size(k): k = 1 or smaller, say(text) }
 */
export async function gauge(v) {
  const { r, render } = v, gl = r.gl, b = new Uint8Array(4), P = Object.getPrototypeOf(gl), rest = () => new Promise(f => setTimeout(f, 30));
  const one = () => { render(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); };
  const time = async () => { await rest(); one(); one(); const s = []; for (let i = 0; i < 3; i++) { const t = performance.now(); one(); one(); s.push((performance.now() - t) / 2); } return s.sort((a, b) => a - b)[1]; }; // in pairs: the mirror is drawn in every second picture
  const without = (o, f, by = () => {}) => { const own = Object.hasOwn(o, f), was = o[f]; o[f] = by; return () => { if (own) o[f] = was; else delete o[f]; }; };
  let at = ''; const marks = [[r, 'beginShadow', () => 'shadow'], [r, 'beginOcclusion', () => 'depth'], [r, 'beginMain', () => r.evening.drawing ? 'mirror' : 'main']].map(([o, f, n]) => { const was = o[f]; return without(o, f, function (...a) { at = n(); return was.apply(this, a); }); });
  const skip = no => { const un = without(gl, 'drawElements', function (...a) { const p = gl.getParameter.prog; if (!no(at, p === r.progs.sk.p || p === r.progs.skm.p || p === r.progs.dsk.p)) P.drawElements.apply(gl, a); }), use = gl.useProgram, u2 = without(gl, 'useProgram', p => { gl.getParameter.prog = p; use(p); }); return () => { un(); u2(); }; };
  const cut = (name, ret) => s => { const i = s.indexOf(name), j = s.indexOf('{', i); return i < 0 ? s : s.slice(0, j + 1) + 'if (true) ' + ret + s.slice(j + 1); }, src = pr => gl.getAttachedShaders(pr.p).map(s => gl.getShaderSource(s)).sort((a, b) => b.includes('gl_Position') - a.includes('gl_Position'));
  const shader = (fn, which = ['st', 'wall', 'leaf']) => () => { const was = {}; for (const k of which) { was[k] = r.progs[k]; const [vs, fs] = src(was[k]); r.progs[k] = r.prog(vs, fn(fs)); } return () => { for (const k of which) { gl.deleteProgram(r.progs[k].p); r.progs[k] = was[k]; } }; };
  const all = { 'half the points': () => v.size(0.707),
    'shadow map': () => skip(a => a === 'shadow'), 'depth for corners': () => skip(a => a === 'depth'), 'corner shade': () => without(r.ao, 'end'), 'light shafts': () => without(r.shafts, 'run'), 'mirror street': () => without(r.evening, 'mirror'), 'people': () => skip((a, p) => a === 'main' && p), 'houses': () => skip((a, p) => a === 'main' && !p), 'leaves, rails': () => { const was = r.drawCut; return without(r, 'drawCut', () => at === 'main' ? 0 : was.call(r)); }, 'leaves in one go': () => { r.leavesFirst = false; return () => { r.leavesFirst = true; }; }, 'sky': () => without(r, 'drawSky'), 'rain': () => without(r.evening, 'drawRain'), 'finish': () => without(r.finish, 'draw'),
    'S as it is': shader(s => s), 'P as it is': shader(s => s, ['sk']), 'S cobbles': shader(s => s.replace('uParallax > 0.0', 'false')), 'S ground one colour': shader(s => s.replace('void main(){', 'void main(){ if (true) { o = vec4(0.5); return; }'), ['st']), 'S walls one colour': shader(s => s.replace('void main(){', 'void main(){ if (true) { o = vec4(0.5); return; }'), ['wall']), 'S texture only': shader(s => s.replace('vec3 base;', 'vec3 base; if (true) { o = tx; return; }')), 'S one colour': shader(s => s.replace('void main(){', 'void main(){ if (true) { o = vec4(0.5); return; }')), 'P one colour': shader(s => s.replace('void main(){', 'void main(){ if (true) { o = vec4(0.5); return; }'), ['sk']),
    'S soft shadow': shader(cut('float shadowAt(', 'return 1.0;')), 'S lamps': shader(cut('vec3 lampLight(', 'return vec3(0.0);')), 'S halos': shader(cut('vec3 lampHalos(', 'return vec3(0.0);')), 'S streaks': shader(cut('vec3 lampStreaks(', 'return vec3(0.0);')), 'S wet ground': shader(cut('vec3 wetGround(', 'return c;')), 'S sheen': shader(cut('vec4 mirror(', 'return vec4(0.0);')), 'S paint': shader(cut('vec3 paint(', 'return col;')), 'S wear': shader(cut('vec3 wear(', 'return c;')), 'S windows': shader(cut('float recess(', 'return 1.0;')), 'S film': shader(cut('vec3 film(', 'return c;')), 'S haze': shader(cut('vec3 haze(', 'return c;')), 'S corners': shader(cut('float openness(', 'return 1.0;')), 'S bumps': shader(cut('vec3 bump(', 'return n;')) };
  const out = [], names = Object.keys(all); v.idle(true); let full = await time(), lo = full, hi = full;
  // first as in the game, with everything the browser does around the picture: milliseconds from one picture to the next
  const live = async (n, on, off) => { v.idle(false); on?.(); await v.live(400); out.push([n, await v.live(1800)]); off?.(); };
  v.say('live'); v.modal.style.visibility = 'hidden';
  try { await live('live: as it is'); let back; await live('live: half the points', () => { back = v.size(0.707); }, () => back()); await live('live: no drawing', () => v.idle(true), () => v.idle(false)); await live('live: as it is, again'); } finally { v.modal.style.visibility = ''; v.idle(true); }
  try { out.push(['whole picture', full]); for (let i = 0; i < names.length; i++) { v.say(`${i + 1} / ${names.length}`); await rest(); let back = null, t = NaN; try { back = all[names[i]](); t = await time(); } catch (e) { } back?.(); full = await time(); lo = Math.min(lo, full); hi = Math.max(hi, full); out.push([names[i], full - t]); } out.push(['whole: fastest', lo], ['whole: slowest', hi]);  } finally { marks.reverse().forEach(f => f()); v.idle(false); }
  return out;
}
