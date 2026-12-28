// Asset loading helpers. Binary model data is shipped as Base64 inside JSON (".bin.json").
export function loadImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not load ' + src)); i.src = src; }); }
async function fetchText(url, onBytes) {
  const res = await fetch(url); if (!res.ok) throw new Error('Could not load ' + url);
  if (!res.body || !onBytes) return res.text();
  const rd = res.body.getReader(); const parts = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onBytes(value.length); }
  const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return new TextDecoder().decode(out);
}
export async function fetchPacked(url, onBytes, info = {}) {
  const o = JSON.parse(await fetchText(url, onBytes));
  for (const k in o) if (k !== 'b64') info[k] = o[k]; const s = atob(o.b64); const n = s.length; if (n !== o.n) throw new Error('Damaged data in ' + url);
  const u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = s.charCodeAt(i);
  return u.buffer;
}
