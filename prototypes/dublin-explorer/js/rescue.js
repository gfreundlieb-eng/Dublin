// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// When a tablet stops the game: it takes the picture away (the graphics chip is needed elsewhere) or closes the page because
// memory is short. Rescue notes every few seconds where one is on a day trip, notices the next time that the game did not end
// by itself, and offers to go back there. S.at = { id, pos, yaw, home, when, info }. ui: see game.js.
const RUN = 'dublinExplorer.run';
const mark = v => { try { v ? localStorage.setItem(RUN, v) : localStorage.removeItem(RUN); } catch (e) { } };

export class Rescue {
  constructor(ui) { this.ui = ui; this.t = 0; this.lost = false; this.fell = false; this.live = false; }
  /** Before the game starts: how did it end the last time? */
  begin(canvas) {
    try { this.fell = !!localStorage.getItem(RUN); } catch (e) { } this.live = true; mark(document.hidden ? '' : '1');
    document.addEventListener('visibilitychange', () => { if (!this.lost) mark(document.hidden ? '' : '1'); }); addEventListener('pagehide', () => { if (!this.lost) mark(''); });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.gone(); });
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
