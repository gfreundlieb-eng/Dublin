// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Reads English texts aloud with the voices that are already on the tablet, an Irish one if there is one.
// Voices that would send the text to a server are not used.
import { sentences } from './reading.js';
const clean = t => t.replace(/\[\[|\]\]/g, '').replace(/[“”]/g, '"').replace(/€(\d+)\.(\d+)/g, '$1 euro $2').replace(/[^\p{L}\p{N}\p{P}\s€]/gu, '');
const WOMEN = /moira|samantha|kate|serena|martha|karen|tessa|fiona|hazel|susan|zira|emily|female|sonia|libby/i, MEN = /daniel|arthur|oliver|george|david|male|gordon|aaron|rishi|connor|ryan|thomas/i;

export class Voice {
  constructor() { this.S = window.speechSynthesis; this.all = []; const read = () => { try { this.all = this.S.getVoices().filter(v => v.localService && /^en/i.test(v.lang)); } catch (e) { this.all = []; } }; if (this.S) { read(); this.S.addEventListener?.('voiceschanged', read); } }
  /** Is there an English voice on this device? */
  get ready() { return this.all.length > 0; }
  /** body 'f' or 'm': Irish before British before other English, a fitting name before others. */
  pick(body) { const score = v => (/en[-_]IE/i.test(v.lang) ? 40 : /en[-_]GB/i.test(v.lang) ? 20 : 0) + (WOMEN.test(v.name) === (body === 'f') ? 30 : 0) + ((MEN.test(v.name) && !WOMEN.test(v.name)) === (body === 'm') ? 30 : 0) + (/enhanced|premium|natural/i.test(v.name) ? 3 : 0); return [...this.all].sort((a, b) => score(b) - score(a))[0]; }
  /** text = one text or a list of sentences; at(i) is called when sentence i begins, and with -1 at the end. */
  say(text, { body = 'f', slow = false, end = null, at = null } = {}) {
    this.stop(); if (!this.ready) return false; const v = this.pick(body), parts = (Array.isArray(text) ? text : sentences(text)).map((p, i) => [clean(p).trim(), i]).filter(([p]) => p), pitch = (WOMEN.test(v.name) && body === 'm') ? 0.7 : (MEN.test(v.name) && !WOMEN.test(v.name) && body === 'f') ? 1.35 : 1; const run = this.run = { at };
    parts.forEach(([p, no], i, a) => { const u = new SpeechSynthesisUtterance(p); u.voice = v; u.lang = v.lang; u.rate = slow ? 0.62 : 0.92; u.pitch = pitch; if (at) u.onstart = () => { if (this.run === run) at(no); }; if (i === a.length - 1) u.onend = () => { if (this.run === run) { this.run = null; at?.(-1); end?.(); } }; (this.keep = this.keep || []).push(u); this.S.speak(u); }); return true;
  }
  stop() { this.run?.at?.(-1); this.run = null; this.keep = []; try { this.S?.cancel(); } catch (e) { } }
}
