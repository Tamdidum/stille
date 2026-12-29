// Turns a picture definition into paintable regions, and draws it. No page code here.
const W = 1000, H = 1250;                           // picture units
const hex = c => [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16));
const mix = (c, t, k) => { const a = hex(c), b = hex(t); return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`; };
const dark = c => { const [r, g, b] = hex(c); return r * .299 + g * .587 + b * .114 < 150; };

function build(def) {                               // paths and palette (fast)
  if (def.shapes) return def;
  if (def.cells) {                                   // made from a photo, see photo.js
    def.shapes = def.cells().map(({ d, c }) => { const n = d.match(/\d+(\.\d+)?/g); let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (let i = 0; i < n.length; i += 2) { const x = +n[i], y = +n[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return { p: new Path2D(d), c, x0, y0, x1, y1, rule: 'evenodd' }; });
    return def;
  }
  const names = Object.keys(def.pal); def.colors = Object.values(def.pal); def.shapes = [];
  def.draw((d, name, o = {}) => {
    const c = names.indexOf(name); if (c < 0) throw Error(def.id + ': no colour ' + name);
    const n = d.match(/-?\d+(\.\d+)?/g).map(Number); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); }
    def.shapes.push({ p: new Path2D(d), c, x0: Math.max(0, x0), y0: Math.max(0, y0), x1: Math.min(W, x1), y1: Math.min(H, y1), rule: o.eo ? 'evenodd' : 'nonzero', clip: o.clip && new Path2D(o.clip), r: o.r, k: o.k && o.k.filter(Boolean).map(([q, s, w]) => [new Path2D(q), s, w]) });
  });
  return def;
}

function analyse(def) {                             // which region is under each pixel, and where numbers go
  if (def.map) return def;
  build(def);
  const Q = def.fine ? 1.25 : 2, MW = W / Q, MH = H / Q, least = def.fine ? 3.4 : 5; def.Q = Q; def.mw = MW; def.mh = MH;  // region-map pixel size
  const cv = document.createElement('canvas'); cv.width = MW; cv.height = MH;
  const g = cv.getContext('2d', { willReadFrequently: true }), S = def.shapes;
  const raster = () => {
    const m = new Uint16Array(MW * MH);
    S.forEach((s, i) => {
      if (s.gone) return;
      const x = Math.max(0, Math.floor(s.x0 / Q) - 1), y = Math.max(0, Math.floor(s.y0 / Q) - 1), w = Math.min(MW, Math.ceil(s.x1 / Q) + 1) - x, h = Math.min(MH, Math.ceil(s.y1 / Q) + 1) - y;
      if (w <= 0 || h <= 0) return;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(x, y, w, h); g.save(); g.scale(1 / Q, 1 / Q); if (s.clip) g.clip(s.clip); g.fill(s.p, s.rule); g.restore();
      const a = g.getImageData(x, y, w, h).data;
      for (let j = 0; j < h; j++) for (let k = 0, q = (y + j) * MW + x, t = j * w * 4 + 3; k < w; k++, t += 4) if (a[t] > 127) m[q + k] = i + 1;
    });
    return m;
  };
  const label = m => {
    const D = new Float32Array(MW * MH), id = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH ? 0 : m[y * MW + x];
    for (let y = 0, i = 0; y < MH; y++) for (let x = 0; x < MW; x++, i++) { const v = m[i], f = (dx, dy, w) => id(x + dx, y + dy) === v ? D[i + dx + dy * MW] + w : 0; D[i] = Math.min(f(-1, 0, 1), f(0, -1, 1), f(-1, -1, 1.41), f(1, -1, 1.41)); }
    for (let y = MH - 1, i = MW * MH - 1; y >= 0; y--) for (let x = MW - 1; x >= 0; x--, i--) { const v = m[i], f = (dx, dy, w) => id(x + dx, y + dy) === v ? D[i + dx + dy * MW] + w : 0; D[i] = Math.min(D[i], f(1, 0, 1), f(0, 1, 1), f(1, 1, 1.41), f(-1, 1, 1.41)); }
    const seen = new Uint8Array(MW * MH), of = new Int32Array(MW * MH).fill(-1), st = new Int32Array(MW * MH), out = [];
    for (let i = 0; i < m.length; i++) {
      if (seen[i] || !m[i]) continue;
      let n = 0, best = i; const v = m[i]; st[n++] = i; seen[i] = 1;
      let x0 = MW, x1 = 0, y0 = MH, y1 = 0;
      while (n) { const q = st[--n], x = q % MW, y = q / MW | 0; of[q] = out.length; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (D[q] > D[best]) best = q; if (x && !seen[q - 1] && m[q - 1] === v) st[n++] = q - 1, seen[q - 1] = 1; if (x < MW - 1 && !seen[q + 1] && m[q + 1] === v) st[n++] = q + 1, seen[q + 1] = 1; if (q >= MW && !seen[q - MW] && m[q - MW] === v) st[n++] = q - MW, seen[q - MW] = 1; if (q < MW * (MH - 1) && !seen[q + MW] && m[q + MW] === v) st[n++] = q + MW, seen[q + MW] = 1; }
      out.push({ s: v - 1, x: (best % MW + .5) * Q, y: ((best / MW | 0) + .5) * Q, r: D[best] * Q, x0, x1, y0, y1 });
    }
    out.of = of; return out;
  };
  let m = raster(), L = label(m);
  const big = new Float64Array(S.length); L.forEach(l => big[l.s] = Math.max(big[l.s], l.r));
  let cut = 0; S.forEach((s, i) => { if (big[i] < least && !def.keep) { s.gone = 1; cut++; } });   // slivers nobody could tap
  if (cut) { m = raster(); L = label(m); }
  big.fill(0); L.forEach(l => big[l.s] = Math.max(big[l.s], l.r));
  // An area is one connected piece of a shape: one number, one tap. Specks too small to tap join the nearest piece.
  const areas = def.areas = [], by = def.byShape = S.map(() => []), to = new Int32Array(L.length);
  L.forEach((l, i) => { if (l.r >= 5 || l.r === big[l.s] && !by[l.s].length) { l.part = i; to[i] = areas.length; by[l.s].push(areas.length); areas.push(l); } else to[i] = -1; });
  for (let i = 0; i < L.length; i++) if (to[i] < 0) { const l = L[i]; let d = 1e12; for (const k of by[l.s]) { const q = Math.hypot(areas[k].x - l.x, areas[k].y - l.y) - areas[k].r; if (q < d) { d = q; to[i] = k; } } const t = areas[to[i]]; t.x0 = Math.min(t.x0, l.x0); t.x1 = Math.max(t.x1, l.x1); t.y0 = Math.min(t.y0, l.y0); t.y1 = Math.max(t.y1, l.y1); }
  for (let i = 0; i < m.length; i++) m[i] = m[i] ? to[L.of[i]] + 1 : 0;   // from here on the map holds area numbers
  areas.forEach((l, k) => {
    if (by[l.s].length > 1) l.clip = outline(m, MW, MH, k + 1, new Set(by[l.s].map(v => v + 1)), l, Q);
    l.key = 10000 + Math.round(l.y) * 1000 + Math.min(999, Math.round(l.x));  // saved progress: a point inside the area
    l.x0 = (l.x0 - 1) * Q; l.y0 = (l.y0 - 1) * Q; l.x1 = (l.x1 + 2) * Q; l.y1 = (l.y1 + 2) * Q;
  });
  def.map = m;
  if (def.fine) {                                    // close up the numbering if a colour ended up hidden
    const used = [...new Set(areas.map(l => S[l.s].c))].sort((a, b) => a - b), to = new Map(used.map((c, i) => [c, i]));
    if (used.length < def.colors.length) { def.colors = used.map(c => def.colors[c]); S.forEach(s => s.c = to.get(s.c) ?? 0); }
  }
  return def;
}

// Edge of one area, grown by a pixel under whatever covers it but never into a sister area.
function outline(m, w, h, k, sisters, b, Q) {
  const x0 = Math.max(0, b.x0 - 1), y0 = Math.max(0, b.y0 - 1), cw = Math.min(w - 1, b.x1 + 1) - x0 + 1, ch = Math.min(h - 1, b.y1 + 1) - y0 + 1, g = new Uint8Array(cw * ch);
  for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (m[y * w + x] === k) for (let v = Math.max(y0, y - 1); v <= Math.min(y0 + ch - 1, y + 1); v++) for (let u = Math.max(x0, x - 1); u <= Math.min(x0 + cw - 1, x + 1); u++) { const q = m[v * w + u]; if (q === k || !sisters.has(q)) g[(v - y0) * cw + u - x0] = 1; }
  const at = (x, y) => x >= 0 && y >= 0 && x < cw && y < ch && g[y * cw + x], M = new Map(), W1 = cw + 1, add = (a, c) => { M.has(a) ? M.get(a).push(c) : M.set(a, [c]); };
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (g[y * cw + x]) { const v = y * W1 + x; if (!at(x, y - 1)) add(v, v + 1); if (!at(x + 1, y)) add(v + 1, v + 1 + W1); if (!at(x, y + 1)) add(v + 1 + W1, v + W1); if (!at(x - 1, y)) add(v + W1, v); }
  const p = new Path2D(), X = v => (v % W1 + x0) * Q, Y = v => ((v / W1 | 0) + y0) * Q;
  while (M.size) { const s = M.keys().next().value; let v = s, last = 0; p.moveTo(X(s), Y(s)); do { const c = M.get(v), n = c.pop(); if (!c.length) M.delete(v); if (n - v !== last && v !== s) p.lineTo(X(v), Y(v)); last = n - v; v = n; } while (v !== s && M.has(v)); p.closePath(); }
  return p;
}
// Which areas a saved list means. Small numbers are from older saves, which stored whole shapes.
function areasOf(def, f) {
  const out = []; for (const k of f) { if (k < 10000) out.push(...(def.byShape[k] || [])); else { const x = (k - 10000) % 1000, y = (k - 10000 - x) / 1000, q = def.map[Math.floor(y / def.Q) * def.mw + Math.floor(x / def.Q)]; if (q) out.push(q - 1); } }
  return new Set(out);
}

function tone(g, s, color, img) {                   // light falls from the upper left; photos show themselves
  if (img) { const q = g.createPattern(img, 'no-repeat'); q.setTransform(new DOMMatrix([W / img.naturalWidth, 0, 0, H / img.naturalHeight, 0, 0])); return q; }
  const w = s.x1 - s.x0, h = s.y1 - s.y0, k = Math.min(.15, .06 + 8 / Math.max(60, Math.min(w, h)));
  const q = s.r ? g.createRadialGradient(s.x0 + w * .36, s.y0 + h * .3, 0, s.x0 + w * .5, s.y0 + h * .5, Math.max(w, h) * .62) : g.createLinearGradient(s.x0, s.y0, s.x0 + w * .35, s.y1);
  q.addColorStop(0, mix(color, '#ffffff', k * 1.25)); q.addColorStop(.55, color); q.addColorStop(1, mix(color, '#1c1440', k)); return q;
}

// o: done (Set of painted areas, or null for the finished picture), selected colour, hatch pattern, anim Map(area -> {x,y,r}), scale, view box
function paint(g, def, o) {
  const S = def.shapes, line = 1 / o.scale, v = o.view, edge = Math.min(2.4, 1.1 * line);
  for (let i = 0; i < S.length; i++) {
    const s = S[i]; if (s.gone || v && (s.x1 < v[0] || s.y1 < v[1] || s.x0 > v[2] || s.y0 > v[3])) continue;
    const parts = o.done ? def.byShape[i] : [], on = parts.filter(k => o.done.has(k)), full = !o.done || on.length === parts.length && !(o.anim && o.anim.size && on.some(k => o.anim.has(k)));
    g.lineJoin = 'round'; if (s.clip) { g.save(); g.clip(s.clip); }
    if (!full) {
      g.fillStyle = '#fff'; g.fill(s.p, s.rule);
      if (s.c === o.sel) { g.fillStyle = o.hatch; g.fill(s.p, s.rule); }
      g.strokeStyle = s.c === o.sel ? '#6b6478' : '#a49dae'; g.lineWidth = edge; g.stroke(s.p);
    }
    const color = (w) => {
      const f = s.f || (s.f = tone(g, s, def.colors[s.c], def.img)); g.fillStyle = f; g.fill(s.p, s.rule); g.strokeStyle = f; g.lineWidth = w; g.stroke(s.p);
      if (s.k) { g.save(); g.clip(s.p, s.rule); g.lineCap = 'round'; for (const [p, c, w] of s.k) { g.strokeStyle = c; g.lineWidth = w; g.stroke(p); } g.restore(); }
    };
    if (full) color(1.3);
    else for (const k of on) {
      const a = def.areas[k], an = o.anim && o.anim.get(k); if (v && (a.x1 < v[0] || a.y1 < v[1] || a.x0 > v[2] || a.y0 > v[3])) continue;
      g.save(); if (a.clip) g.clip(a.clip); if (an) { g.beginPath(); g.arc(an.x, an.y, an.r, 0, 7); g.clip(); } color(Math.max(1.3, edge)); g.restore();
    }
    if (s.clip) g.restore();
  }
}
function thumb(cv, def, w, done) {          // done: null draws the finished picture
  done ? analyse(def) : build(def); cv.width = w; cv.height = w * 1.25; const g = cv.getContext('2d'); g.scale(w / W, w / W); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); paint(g, def, { done, scale: w / W, sel: -1 });
}
