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
export async function loadKenney(base, onBytes) {
  const [meta, buf] = await Promise.all([fetch(base + '/kenney.json').then(r => r.json()), fetchPacked(base + '/kenney.bin.json', onBytes)]);
  const o = meta.offs;
  const Pq = new Int16Array(buf, o.P[0], o.P[1] / 2), N = new Int8Array(buf, o.N[0], o.N[1]), UVq = new Uint16Array(buf, o.UV[0], o.UV[1] / 2), I = new Uint16Array(buf, o.I[0], o.I[1] / 2);
  const P = new Float32Array(Pq.length), UV = new Float32Array(UVq.length);
  for (const m of Object.values(meta.models)) {
    for (let v = m.v0; v < m.v0 + m.nv; v++) for (let k = 0; k < 3; k++) P[v * 3 + k] = m.min[k] + (Pq[v * 3 + k] + 32768) / 65535 * (m.max[k] - m.min[k]);
  }
  for (let i = 0; i < UVq.length; i++) UV[i] = UVq[i] / 65535;
  return { models: meta.models, view(nm) { const m = meta.models[nm]; return { P: P.subarray(m.v0 * 3, (m.v0 + m.nv) * 3), N: N.subarray(m.v0 * 3, (m.v0 + m.nv) * 3), UV: UV.subarray(m.v0 * 2, (m.v0 + m.nv) * 2), I: I.subarray(m.i0, m.i0 + m.ni), nv: m.nv, ni: m.ni }; } };
}
