// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// The whole screen for the game: a button at the top (computers) and one in the menu (everywhere it is possible).
// Browsers allow it only right after a click, and Esc always leads back.

const D = document;
/** Can this browser do it at all? An iPhone, for example, cannot. */
export const canFull = () => !!(D.fullscreenEnabled || D.webkitFullscreenEnabled);
export const isFull = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
/** Into the whole screen or back; false = the browser has said no. */
export async function full() {
  const e = D.documentElement;
  try { if (isFull()) await (D.exitFullscreen || D.webkitExitFullscreen).call(D); else await (e.requestFullscreen || e.webkitRequestFullscreen).call(e, { navigationUI: 'hide' }); return true; } catch (x) { return false; }
}
/** Connects the button; tell(text) shows a message. */
export function bindFull(b, tell) {
  const show = () => { b.setAttribute('aria-pressed', isFull()); b.setAttribute('aria-label', isFull() ? 'Leave full screen' : 'Full screen'); };
  b.classList.toggle('hide', !canFull()); b.onclick = async () => { if (!await full()) tell(NO); b.blur(); }; for (const n of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(n, () => { show(); dispatchEvent(new Event('resize')); }); show();
}
export const NO = '⛶ Full screen did not work here. Click the button with the mouse or a finger, or press F11.';
