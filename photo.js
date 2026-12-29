// Turns a photo into a color-by-number picture, and keeps such pictures on this device.
// A saved picture is plain JSON: {stille:1, id, title, w, h, colors:[#rrggbb], cells:"run-length map", img:"data:image/jpeg..."}
// w x h is 240 x 300, or 400 x 500 for extra fine pictures. Up to 200 colors.
const GRIDS = { 240: 300, 400: 500 }, MOST = 200;

const Photos = (() => {
  const lab = (r, g, b) => { const f = v => { v /= 255; return v > .04045 ? ((v + .055) / 1.055) ** 2.4 : v / 12.92; }; r = f(r); g = f(g); b = f(b); const q = v => v > .008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; const x = q((.4124 * r + .3576 * g + .1805 * b) / .9505), y = q(.2126 * r + .7152 * g + .0722 * b), z = q((.0193 * r + .1192 * g + .9505 * b) / 1.089); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  // color number to one character, skipping the unprintable ones between 127 and 160
  const chr = c => String.fromCharCode(c < 79 ? 48 + c : 177 + c), num = v => v >= 256 ? v - 177 : v < 127 ? v - 48 : -1;
  const encode = m => { let s = ''; for (let i = 0; i < m.length;) { let j = i; while (j < m.length && m[j] === m[i]) j++; s += chr(m[i]) + (j - i > 1 ? (j - i).toString() : '') + ' '; i = j; } return s; };
  const decode = (s, n) => { const m = new Uint8Array(n); let i = 0; for (const t of s.split(' ')) { if (!t) continue; const c = num(t.charCodeAt(0)), k = t.length > 1 ? +t.slice(1) : 1; if (!(k > 0) || c < 0 || i + k > n) throw Error('This picture file is damaged.'); m.fill(c, i, i + k); i += k; } if (i !== n) throw Error('This picture file is damaged.'); return m; };

  function parts(m, w, h) {                         // connected areas of one color
    const id = new Int32Array(w * h).fill(-1), st = new Int32Array(w * h), list = [];
    for (let i = 0; i < m.length; i++) { if (id[i] >= 0) continue; const k = list.length; let n = 0, size = 0; st[n++] = i; id[i] = k; while (n) { const q = st[--n], x = q % w; size++; for (const p of [x ? q - 1 : -1, x < w - 1 ? q + 1 : -1, q - w, q + w]) if (p >= 0 && p < m.length && id[p] < 0 && m[p] === m[i]) { id[p] = k; st[n++] = p; } } list.push({ c: m[i], size, r: 0 }); }
    return { id, list };
  }
  function widest(P, w, h) {                        // radius of the biggest circle that fits in each area
    const D = new Uint16Array(w * h), { id, list } = P;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) D[i] = 1 + Math.min(x && id[i - 1] === id[i] ? D[i - 1] : 0, y && id[i - w] === id[i] ? D[i - w] : 0);
    for (let y = h - 1, i = w * h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--, i--) { D[i] = Math.min(D[i], 1 + Math.min(x < w - 1 && id[i + 1] === id[i] ? D[i + 1] : 0, y < h - 1 && id[i + w] === id[i] ? D[i + w] : 0)); if (D[i] > list[id[i]].r) list[id[i]].r = D[i]; }
  }
  // px: RGBA of a w x h image, K colors, least = smallest area in cells
  function reduce(px, K, least, PW, PH) {
    const thin = 2, n = PW * PH, L = new Float32Array(n * 3), t = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const q = lab(px[i * 4], px[i * 4 + 1], px[i * 4 + 2]); L[i * 3] = q[0]; L[i * 3 + 1] = q[1]; L[i * 3 + 2] = q[2]; }
    for (let pass = 0; pass < 2; pass++) {          // smooth noise but keep edges
      for (let y = 0, i = 0; y < PH; y++) for (let x = 0; x < PW; x++, i++) { let a = 0, b = 0, c = 0, s = 0; for (let v = Math.max(0, y - 2); v <= Math.min(PH - 1, y + 2); v++) for (let u = Math.max(0, x - 2); u <= Math.min(PW - 1, x + 2); u++) { const j = (v * PW + u) * 3, d = (L[j] - L[i * 3]) ** 2 + (L[j + 1] - L[i * 3 + 1]) ** 2 + (L[j + 2] - L[i * 3 + 2]) ** 2, w = Math.exp(-d / 180); a += L[j] * w; b += L[j + 1] * w; c += L[j + 2] * w; s += w; } t[i * 3] = a / s; t[i * 3 + 1] = b / s; t[i * 3 + 2] = c / s; } L.set(t);
    }
    // k-means, seeded far apart so small bright details get a color of their own
    const S = []; for (let i = 7; i < n; i += 13) S.push(i * 3); const C = [[L[S[0]], L[S[0] + 1], L[S[0] + 2]]], best = S.map(() => 1e9);
    const d2 = (j, c) => (L[j] - c[0]) ** 2 + (L[j + 1] - c[1]) ** 2 + (L[j + 2] - c[2]) ** 2; let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    while (C.length < K) { let sum = 0; S.forEach((j, k) => { best[k] = Math.min(best[k], d2(j, C[C.length - 1])); sum += best[k]; }); if (sum < 1) break; let r = rnd() * sum, k = 0; while (k < S.length - 1 && (r -= best[k]) > 0) k++; C.push([L[S[k]], L[S[k] + 1], L[S[k] + 2]]); }
    const near = j => { let b = 0, e = 1e9; for (let c = 0; c < C.length; c++) { const d = d2(j, C[c]); if (d < e) { e = d; b = c; } } return b; };
    for (let it = 0; it < 10; it++) { const a = C.map(() => [0, 0, 0, 0]); for (const j of S) { const q = a[near(j)]; q[0] += L[j]; q[1] += L[j + 1]; q[2] += L[j + 2]; q[3]++; } a.forEach((q, c) => { if (q[3]) C[c] = [q[0] / q[3], q[1] / q[3], q[2] / q[3]]; }); }
    let m = new Uint8Array(n); for (let i = 0; i < n; i++) m[i] = near(i * 3);
    const cnt = new Uint8Array(256); for (let pass = 0; pass < 2; pass++) { const o = m.slice(); for (let y = 0, i = 0; y < PH; y++) for (let x = 0; x < PW; x++, i++) { cnt.fill(0); let b = m[i]; for (let v = Math.max(0, y - 1); v <= Math.min(PH - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(PW - 1, x + 1); u++) { const c = m[v * PW + u]; if (++cnt[c] > cnt[b]) b = c; } o[i] = b; } m = o; }
    const dist = (a, b) => (C[a][0] - C[b][0]) ** 2 + (C[a][1] - C[b][1]) ** 2 + (C[a][2] - C[b][2]) ** 2;
    for (let pass = 0; pass < 40; pass++) {         // melt areas too small or thin to tap into the closest neighbour
      const P = parts(m, PW, PH); widest(P, PW, PH); const lim = Math.min(least, 6 + pass * least / 8), bad = P.list.map(p => p.size < lim || p.r < thin); if (!bad.some(Boolean)) { if (lim >= least) break; continue; }
      const to = new Int16Array(P.list.length).fill(-1), sc = new Float64Array(P.list.length).fill(1e9);
      for (let i = 0; i < n; i++) { const k = P.id[i]; if (!bad[k]) continue; const x = i % PW; for (const q of [x ? i - 1 : -1, x < PW - 1 ? i + 1 : -1, i - PW, i + PW]) if (q >= 0 && q < n && P.id[q] !== k) { const e = P.id[q], s = dist(P.list[k].c, P.list[e].c) + (bad[e] ? 400 : 0) + (bad[e] && (P.list[e].size < P.list[k].size || P.list[e].size === P.list[k].size && e < k) ? 4000 : 0); if (s < sc[k]) { sc[k] = s; to[k] = P.list[e].c; } } }
      const o = m.slice(); for (let i = 0; i < n; i++) { const k = P.id[i]; if (to[k] >= 0) o[i] = to[k]; } m = o;
    }
    // melting removes colors: win them back by splitting the most mixed ones between their areas
    const P = parts(m, PW, PH), M = P.list.map(() => [0, 0, 0]); for (let i = 0; i < n; i++) { const q = M[P.id[i]]; q[0] += L[i * 3]; q[1] += L[i * 3 + 1]; q[2] += L[i * 3 + 2]; } M.forEach((q, k) => { for (let j = 0; j < 3; j++) q[j] /= P.list[k].size; });
    const far = (a, b) => (M[a][0] - M[b][0]) ** 2 + (M[a][1] - M[b][1]) ** 2 + (M[a][2] - M[b][2]) ** 2, by = {}; P.list.forEach((l, k) => (by[l.c] = by[l.c] || []).push(k));
    const group = ks => { let a = ks[0], b = a; for (let t = 0; t < 2; t++) { let d = -1; const from = t ? b : a; for (const k of ks) if (far(from, k) > d) { d = far(from, k); if (t) a = k; else b = k; } } return { ks, a, b, d: far(a, b) }; };
    const G = Object.values(by).map(group);
    while (G.length < K) { let w = -1, d = 1; G.forEach((q, i) => { if (q.d > d) { d = q.d; w = i; } }); if (w < 0) break; const { ks, a, b } = G[w], one = ks.filter(k => far(a, k) <= far(b, k)), two = ks.filter(k => far(a, k) > far(b, k)); G[w] = group(one); G.push(group(two)); }
    const own = new Uint8Array(P.list.length); G.forEach((q, i) => q.ks.forEach(k => own[k] = i)); for (let i = 0; i < n; i++) m[i] = own[P.id[i]];
    const sum = {}; for (let i = 0; i < n; i++) { const q = sum[m[i]] || (sum[m[i]] = [0, 0, 0, 0]); q[0] += px[i * 4]; q[1] += px[i * 4 + 1]; q[2] += px[i * 4 + 2]; q[3]++; }
    const keys = Object.keys(sum).sort((a, b) => sum[b][3] - sum[a][3]), idx = {}; keys.forEach((k, i) => idx[k] = i);
    const colors = keys.map(k => '#' + [0, 1, 2].map(i => Math.round(sum[k][i] / sum[k][3]).toString(16).padStart(2, '0')).join(''));
    return { m: m.map(c => idx[c]), colors };
  }

  // shapes with shared, smoothed borders so neighbours never leave a gap
  function trace(m, w, h) {
    const P = parts(m, w, h), W1 = w + 1, N = W1 * (h + 1), id = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? -1 : P.id[y * w + x];
    let X = new Float32Array(N), Y = new Float32Array(N); const nb = new Int32Array(N * 2).fill(-1), deg = new Uint8Array(N);
    const link = (a, b) => { if (deg[a] < 2) nb[a * 2 + deg[a]] = b; deg[a]++; };
    for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) { const v = y * W1 + x; X[v] = x; Y[v] = y; if (x < w && id(x, y - 1) !== id(x, y)) { link(v, v + 1); link(v + 1, v); } if (y < h && id(x - 1, y) !== id(x, y)) { link(v, v + W1); link(v + W1, v); } }
    const fixed = v => deg[v] !== 2 || (v % W1 === 0 || v % W1 === w) && (v < W1 || v >= N - W1);
    for (let k = 0; k < 4; k++) { const A = X.slice(), B = Y.slice(); for (let v = 0; v < N; v++) if (deg[v] === 2 && !fixed(v)) { const p = nb[v * 2], q = nb[v * 2 + 1]; A[v] = X[v] * .5 + (X[p] + X[q]) * .25; B[v] = Y[v] * .5 + (Y[p] + Y[q]) * .25; } X = A; Y = B; }
    const out = P.list.map(() => new Map()), add = (k, a, b) => { if (k < 0) return; const M = out[k]; M.has(a) ? M.get(a).push(b) : M.set(a, [b]); };
    for (let y = 0; y <= h; y++) for (let x = 0; x <= w; x++) { const v = y * W1 + x; if (x < w && id(x, y - 1) !== id(x, y)) { add(id(x, y), v, v + 1); add(id(x, y - 1), v + 1, v); } if (y < h && id(x - 1, y) !== id(x, y)) { add(id(x - 1, y), v, v + W1); add(id(x, y), v + W1, v); } }
    const sx = 1000 / w, sy = 1250 / h, f = v => Math.round(X[v] * sx * 10) / 10 + ' ' + Math.round(Y[v] * sy * 10) / 10;
    return P.list.map((p, k) => { const M = out[k]; let d = ''; while (M.size) { const s = M.keys().next().value; let v = s, first = true; do { const e = M.get(v), b = e.pop(); if (!e.length) M.delete(v); if (first || fixed(v) || (v % W1 + (v / W1 | 0)) % 2 === 0) { d += (first ? 'M' : 'L') + f(v); first = false; } v = b; } while (v !== s && M.has(v)); d += 'Z'; } return { d, c: p.c }; });
  }

  function check(o) {
    if (!o || o.stille !== 1 || !/^[a-z0-9-]{3,40}$/.test(o.id) || !GRIDS[o.w] || o.h !== GRIDS[o.w] || !Array.isArray(o.colors) || o.colors.length < 1 || o.colors.length > MOST || !o.colors.every(c => /^#[0-9a-f]{6}$/.test(c)) || typeof o.cells !== 'string' || typeof o.img !== 'string' || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(o.img)) throw Error('This is not a Stille picture.');
    const m = decode(o.cells, o.w * o.h); if (m.some(c => c >= o.colors.length)) throw Error('This picture file is damaged.'); return m;
  }
  async function def(o) {                           // JSON to something the game can open
    const m = check(o), img = new Image(); img.src = o.img; await img.decode();
    return { id: 'p-' + o.id, title: String(o.title || 'My picture').slice(0, 40), cat: 'My pictures', photo: o, img, fine: true, keep: true, colors: o.colors, cells: () => trace(m, o.w, o.h) };
  }

  let base; const db = () => base || (base = new Promise((ok, no) => { const r = indexedDB.open('stille-pictures', 1); r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const ask = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('p', mode), r = f(t.objectStore('p')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); };
  return { reduce, encode, decode, trace, check, def, all: () => ask('readonly', s => s.getAll()), put: o => ask('readwrite', s => s.put(o)), del: id => ask('readwrite', s => s.delete(id)) };
})();
