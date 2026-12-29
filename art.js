// Original pictures for Stille. Every picture is 1000 x 1250 units, painted back to front.
// a(path, colourName, {k:[[strokePath, css, width]], clip:path, r:1}) adds one region:
//   k = fine lines that appear once it is painted, clip = keep it inside another path, r = round shading
// Paths use only absolute M, L, C and Z, so bounds can be read straight from the numbers.
// To add a picture: call pic(id, title, category, palette, draw). Never reorder regions of a
// published picture, because saved progress refers to them by position.
const PICS = [];
const TAU = Math.PI * 2, n1 = v => Math.round(v * 10) / 10;
const pic = (id, title, cat, pal, draw) => PICS.push({ id, title, cat, pal, draw, fine: PICS.length > 9 });

function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const pl = p => 'M' + p.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L') + 'Z';
const ln = p => 'M' + p.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L');
function curve(p, closed) {            // smooth line through points
  const n = p.length, g = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  let d = '';
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2);
    d += 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map(n1).join(' ');
  }
  return d;
}
const at = p => 'M' + n1(p[0]) + ' ' + n1(p[1]);
const sm = p => at(p[0]) + curve(p, true) + 'Z';
const open = p => at(p[0]) + curve(p, false);
const band = (t, b) => { b = [...b].reverse(); return open(t) + 'L' + n1(b[0][0]) + ' ' + n1(b[0][1]) + curve(b, false) + 'Z'; };
const under = (t, y = 1260) => open(t) + `L${n1(t[t.length - 1][0])} ${y}L${n1(t[0][0])} ${y}Z`;
const rect = (x, y, w, h) => pl([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const xf = (x, y, a, p) => { const c = Math.cos(a), s = Math.sin(a); return p.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]); };
const el = (x, y, rx, ry = rx, a = 0) => sm(xf(x, y, a, Array.from({ length: 16 }, (_, i) => [rx * Math.cos(i / 16 * TAU), ry * Math.sin(i / 16 * TAU)])));
const bez = (x, y, a, segs) => { const q = xf(x, y, a, segs); let d = at(q[0]); for (let i = 1; i < q.length; i += 3) d += 'C' + q.slice(i, i + 3).flat().map(n1).join(' '); return d + 'Z'; };
const petal = (x, y, a, L, W) => bez(x, y, a, [[0, 0], [L * .25, -W * .95], [L * .8, -W * .8], [L, 0], [L * .8, W * .8], [L * .25, W * .95], [0, 0]]);
const half = (x, y, a, L, W, s = 1) => bez(x, y, a, [[0, 0], [L * .25, -W * .95 * s], [L * .8, -W * .8 * s], [L, 0], [L * .66, W * .08 * s], [L * .33, W * .08 * s], [0, 0]]);
const drop = (x, y, a, L, W) => bez(x, y, a, [[0, 0], [L * .4, -W * .3], [L * .55, -W], [L * .82, -W * .8], [L * 1.06, -W * .5], [L * 1.06, W * .5], [L * .82, W * .8], [L * .55, W], [L * .4, W * .3], [0, 0]]);
function limb(p, w0, w1) {             // tapered branch along points
  const L = [], R = [], n = p.length;
  p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (w0 + (w1 - w0) * i / (n - 1)) / 2, nx = -(b[1] - a[1]) / h * w, ny = (b[0] - a[0]) / h * w; L.push([q[0] + nx, q[1] + ny]); R.push([q[0] - nx, q[1] - ny]); });
  return band(L, R);
}
function lump(x, y, rx, ry, n, a0 = 0, bulge = 1.28) { // scalloped cloud
  const P = i => [x + rx * Math.cos(a0 + i / n * TAU), y + ry * Math.sin(a0 + i / n * TAU)];
  let d = at(P(0));
  for (let i = 0; i < n; i++) { const o = t => [x + rx * bulge * Math.cos(a0 + (i + t) / n * TAU), y + ry * bulge * Math.sin(a0 + (i + t) / n * TAU)]; d += 'C' + [...o(.08), ...o(.92), ...P(i + 1)].map(n1).join(' '); }
  return d + 'Z';
}
const wave = (y, amp, ph, k = 1.5, n = 9) => Array.from({ length: n }, (_, i) => [-10 + 1020 * i / (n - 1), y + amp * Math.sin(ph + i / (n - 1) * TAU * k)]);
const cloud = (x, y, s) => { const q = [[-1.5, 0], [-1.5, -.4], [-1.1, -.5], [-.9, -.45], [-.9, -1], [-.1, -1.15], [0, -.7], [.2, -1.1], [.9, -1], [.9, -.45], [1.3, -.55], [1.6, -.3], [1.5, 0], [.6, .12], [-.6, .12], [-1.5, 0]].map(([u, v]) => [x + u * s, y + v * s]); let d = at(q[0]); for (let i = 1; i < q.length; i += 3) d += 'C' + q.slice(i, i + 3).flat().map(n1).join(' '); return d + 'Z'; };
const star = (x, y, r) => { r = r * .8 + 12; const p = []; for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .46 : r; p.push([x + q * Math.cos(i * TAU / 8), y + q * Math.sin(i * TAU / 8)]); } return pl(p); };

function sky(a, names, top, bot, amp = 22, ph = 0) {
  const h = (bot - top) / names.length;
  names.forEach((c, i) => a(i ? under(wave(top + h * i, amp, ph + i * 1.3, 1 + i % 2 * .5), bot + 40) : rect(-10, top - 10, 1020, bot - top + 50), c));
}
function peak(a, x, y, w, h, li, dk, sn, sd, R) {
  const N = 5, ridge = [[x, y]]; for (let i = 1; i <= N; i++) ridge.push([x + (i % 2 ? 1 : -.6) * w * .07 * (1 + R() * .6) + w * .03 * i, y + h * i / N]);
  const L = [], Q = []; for (let i = 1; i < 4; i++) { L.push([x - w * i / 4 - R() * w * .05, y + h * i / 4 - h * .06 * R()]); Q.push([x + w * i / 4 + R() * w * .05, y + h * i / 4 - h * .06 * R()]); }
  a(pl([[x, y], ...L, [x - w, y + h], ...ridge.slice(1).reverse()]), li);
  a(pl([[x, y], ...Q, [x + w, y + h], ...ridge.slice(1).reverse()]), dk);
  if (sn) {
    const [r1, r2] = [ridge[1], ridge[2]];
    a(pl([[x, y], L[0], [x - w * .2, y + h * .4], [x - w * .14, y + h * .28], [x - w * .06, y + h * .45], [r2[0], r2[1]], r1]), sn);
    a(pl([[x, y], Q[0], [x + w * .23, y + h * .38], [x + w * .17, y + h * .27], [x + w * .1, y + h * .42], [r2[0], r2[1]], r1]), sd);
  }
}
function pine(a, x, y, h, c1, c2, tr) {
  const w = h * .24; if (tr) a(rect(x - h * .03, y - h * .1, h * .06, h * .1), tr);
  for (let i = 0; i < 4; i++) {
    const t = y - h * .08 - h * .2 * i, k = 1 - i * .2, W = w * k, T = t - h * (.34 - i * .015);
    a(pl([[x, T], [x - W * .5, t - h * .1], [x - W, t], [x - W * .45, t - h * .025], [x, t + h * .015]]), i % 2 ? c1 : c2);
    a(pl([[x, T], [x + W * .5, t - h * .1], [x + W, t], [x + W * .45, t - h * .025], [x, t + h * .015]]), i % 2 ? c2 : c1);
  }
}
function daisy(a, x, y, r, n, c1, c2, cc, a0 = 0, k) {
  for (let i = 0; i < n; i++) { const t = a0 + i / n * TAU; a(petal(x, y, t, r, r * 2.1 / n), i % 2 ? c1 : c2, { k: k && [[ln(xf(x, y, t, [[r * .3, 0], [r * .8, 0]])), k, 2]] }); }
  a(el(x, y, r * .27), cc, { r: 1 });
}
const leafy = (a, x, y, t, L, W, c1, c2) => { a(half(x, y, t, L, W, 1), c1); a(half(x, y, t, L, W, -1), c2); };

/* ---------- 1 ---------- */
pic('first-light', 'First light', 'Landscape', { cream: '#fdebc0', peach: '#fbcb92', apricot: '#f5a57c', rose: '#e08286', sun: '#fff8dc', mauve: '#c58ca8', lilac: '#9f7dab', violet: '#74669e', indigo: '#4b4d86', night: '#2e3563', teal: '#2f5a6b', moss: '#477f78', snow: '#fff1ea', red: '#c24a3f', wood: '#7a4a42' }, a => {
  const R = rng(4);
  sky(a, ['rose', 'apricot', 'peach', 'apricot', 'peach', 'cream'], 0, 700, 26, .4);
  a(el(610, 400, 190), 'peach', { r: 1 }); a(el(610, 400, 140), 'cream', { r: 1 }); a(el(610, 400, 90), 'sun', { r: 1 });
  a(cloud(210, 180, 90), 'cream'); a(cloud(300, 215, 60), 'snow'); a(cloud(830, 150, 80), 'peach'); a(cloud(780, 480, 70), 'snow');
  peak(a, 180, 430, 320, 340, 'mauve', 'lilac', 'snow', 'peach', R); peak(a, 860, 400, 330, 370, 'mauve', 'lilac', 'snow', 'peach', R);
  peak(a, 480, 520, 260, 250, 'rose', 'mauve', 'snow', 'cream', R);
  a(under([[-10, 640], [120, 610], [260, 670], [420, 640], [600, 690], [790, 640], [1010, 680]], 800), 'violet');
  a(under([[-10, 720], [160, 690], [330, 735], [520, 715], [700, 745], [860, 705], [1010, 730]], 800), 'indigo');
  ['apricot', 'rose', 'mauve', 'lilac', 'violet', 'indigo'].forEach((c, i) => a(under(wave(765 + i * 66, 9, i * 1.7, 2)), c));
  for (let i = 0; i < 9; i++) a(sm([[610 - 105 + i * 8 + R() * 22, 795 + i * 32], [610, 783 + i * 32], [715 - i * 8 - R() * 22, 795 + i * 32], [610, 807 + i * 32]]), i % 3 == 0 ? 'sun' : i % 3 == 1 ? 'cream' : 'peach');
  a(sm([[120, 850], [200, 843], [290, 850], [200, 858]]), 'cream'); a(sm([[800, 890], [880, 881], [960, 890], [880, 900]]), 'apricot'); a(sm([[60, 930], [150, 920], [260, 930], [150, 941]]), 'peach');
  // boat
  a(sm([[330, 985], [450, 976], [560, 985], [450, 1012]]), 'night'); a(band([[318, 930], [380, 955], [460, 960], [530, 953], [585, 922]], [[350, 978], [400, 990], [460, 992], [510, 988], [555, 970]]), 'red'); a(band([[318, 930], [380, 955], [460, 960], [530, 953], [585, 922]], [[326, 943], [384, 967], [460, 973], [528, 966], [578, 936]]), 'snow');
  a(limb([[455, 955], [455, 790]], 14, 12), 'wood'); a(sm([[462, 805], [530, 870], [545, 938], [462, 940]]), 'cream', { k: [['M462 870L535 880', '#c98a60', 2]] }); a(sm([[448, 830], [405, 890], [390, 938], [448, 940]]), 'snow');
  // shore
  a(under([[-10, 1040], [150, 1030], [300, 1100], [480, 1150], [700, 1150], [860, 1070], [1010, 1030]]), 'teal');
  pine(a, 90, 1100, 420, 'night', 'teal', 'wood'); pine(a, 235, 1130, 300, 'indigo', 'night', 'wood'); pine(a, 905, 1100, 440, 'night', 'teal', 'wood'); pine(a, 770, 1135, 270, 'indigo', 'night', 'wood');
  a(under([[-10, 1130], [200, 1110], [420, 1180], [640, 1190], [830, 1130], [1010, 1110]]), 'moss'); a(under([[-10, 1200], [250, 1175], [520, 1222], [780, 1195], [1010, 1180]]), 'night');
  for (let i = 0; i < 9; i++) { const x = 350 + i * 38; a(petal(x, 1230, -1.9 + i * .08 + R() * .3, 95 + R() * 50, 12), i % 2 ? 'teal' : 'moss'); }
});

/* ---------- 2 ---------- */
pic('koi', 'Koi pond', 'Animals', { deep: '#12525f', water: '#1d7480', aqua: '#3b9a9d', foam: '#86c9c0', leaf: '#4c8f4e', leafd: '#2f6e48', lime: '#9cc266', white: '#fff6ea', orange: '#f0793a', red: '#d6402f', gold: '#f7bd4c', ink: '#2a2f3c', pink: '#f49ab0', blush: '#fcd0d5', rose: '#dd5f86' }, a => {
  const R = rng(9);
  sky(a, ['water', 'deep', 'water', 'aqua', 'water', 'deep', 'water', 'aqua', 'water', 'deep'], 0, 1250, 30, 1);
  const ripple = (x, y, r) => { for (let i = 0; i < 4; i++) a(el(x, y, r * (1 - i * .24), r * (1 - i * .24) * .8), i % 2 ? 'water' : 'foam'); };
  ripple(500, 640, 165); ripple(820, 1130, 120); ripple(150, 700, 95);
  const pad = (x, y, r, t) => { a(el(x + 12, y + 18, r * 1.02), 'deep'); const n = 9, P = (i, q = r) => [x + q * Math.cos(t + .22 + i / n * (TAU - .44)), y + q * Math.sin(t + .22 + i / n * (TAU - .44))]; for (let i = 0; i < n; i++) { a(at([x, y]) + 'L' + P(i).map(n1).join(' ') + curve([P(i), P(i + .33), P(i + .66), P(i + 1)], false) + 'Z', ['leaf', 'leafd', 'lime'][i % 3], { k: [[ln([[x, y], P(i + .5, r * .85)]), 'rgba(255,255,220,.35)', 2.5]] }); } a(el(x, y, r * .13), 'lime'); };
  const koi = (x, y, t, s, base, spots, fin) => {
    const S = p => xf(x, y, t, p.map(([u, v]) => [u * s, v * s]));
    a(sm(S([[-165, 0], [-215, -50], [-285, -62], [-245, -18], [-215, 0]])), fin); a(sm(S([[-165, 0], [-215, 46], [-275, 72], [-245, 22], [-215, 0]])), fin);
    a(sm(S([[70, -45], [30, -110], [-25, -118], [0, -70], [20, -45]])), fin); a(sm(S([[70, 45], [30, 110], [-25, 118], [0, 70], [20, 45]])), fin);
    a(sm(S([[-60, -30], [-95, -70], [-125, -66], [-105, -24]])), fin); a(sm(S([[-60, 30], [-95, 70], [-125, 66], [-105, 24]])), fin);
    const body = sm(S([[190, 0], [165, -36], [105, -57], [20, -60], [-80, -40], [-190, -12], [-190, 12], [-80, 40], [20, 60], [105, 57], [165, 36]]));
    a(body, base);
    spots.forEach(([u, v, r, q, c]) => a(sm(S([[u - r, v], [u - r * .5, v - q], [u + r * .4, v - q * .8], [u + r, v + q * .1], [u + r * .3, v + q], [u - r * .6, v + q * .7]])), c, { clip: body }));
    a(sm(S([[60, 0], [20, -9], [-60, -7], [-100, 0], [-60, 7], [20, 9]])), fin);
    a(el(...S([[148, -30]])[0], 9 * s), 'ink'); a(el(...S([[148, 30]])[0], 9 * s), 'ink');
  };
  koi(420, 330, .55, 1.25, 'white', [[110, -8, 52, 42, 'red'], [-10, 14, 58, 52, 'orange'], [-120, -5, 42, 40, 'red']], 'blush');
  koi(620, 850, -2.5, 1.35, 'orange', [[120, 6, 42, 40, 'gold'], [10, -20, 50, 34, 'white'], [-90, 10, 40, 36, 'gold']], 'gold');
  koi(210, 960, -1.15, .95, 'white', [[120, 10, 40, 34, 'ink'], [20, -18, 44, 38, 'red'], [-70, 14, 34, 28, 'ink']], 'foam');
  pad(860, 210, 170, 2.4); pad(110, 160, 150, .6); pad(870, 560, 120, 3.4); pad(90, 1180, 170, 5.3); pad(480, 1170, 115, 4.2); pad(640, 60, 90, 1.5);
  const lotus = (x, y, s) => { for (let i = 0; i < 9; i++) a(petal(x, y, -Math.PI + .1 + i * (Math.PI - .2) / 8, 140 * s, 36 * s), i % 2 ? 'rose' : 'pink'); for (let i = 0; i < 6; i++) a(petal(x, y + 8 * s, -Math.PI + .25 + i * (Math.PI - .5) / 5, 112 * s, 36 * s), i % 2 ? 'pink' : 'blush'); for (let i = 0; i < 3; i++) a(petal(x, y + 20 * s, -Math.PI / 2 + (i - 1) * .55, 88 * s, 34 * s), i == 1 ? 'white' : 'blush'); a(petal(x, y + 8 * s, .15, 125 * s, 24 * s), 'pink'); a(petal(x, y + 8 * s, Math.PI - .15, 125 * s, 24 * s), 'pink'); a(el(x, y + 6 * s, 28 * s, 18 * s), 'gold'); };
  lotus(845, 260, 1.05); lotus(110, 1150, .95);
});

/* ---------- 3 ---------- */
pic('mandala', 'Lotus mandala', 'Pattern', { plum: '#4b2a5a', grape: '#7a4a8c', orchid: '#b277b5', blush: '#f3c6d3', coral: '#f0826e', tomato: '#d9504e', saffron: '#f6b344', butter: '#fde3a0', teal: '#1f7a80', sea: '#5fb3a8', mint: '#bfe3d0', ivory: '#fff7e8' }, a => {
  const X = 500, Y = 625;
  a(rect(-10, -10, 1020, 1270), 'plum');
  for (const [x, y, t] of [[0, 0, .785], [1000, 0, 2.356], [1000, 1250, 3.927], [0, 1250, 5.498]]) { for (let i = -3; i <= 3; i++) a(petal(x, y, t + i * .235, 330 - Math.abs(i) * 14, 36), i % 2 ? 'grape' : 'teal'); for (let i = -2; i <= 2; i++) a(petal(x, y, t + i * .3, 215, 32), i % 2 ? 'sea' : 'orchid'); a(el(x, y, 105), 'saffron', { r: 1 }); a(el(x, y, 62), 'tomato', { r: 1 }); }
  const ring = (n, r, L, W, c, ic, off = 0, f = petal, k = .62) => { for (let i = 0; i < n; i++) { const t = -Math.PI / 2 + (i + off) / n * TAU, x = X + r * Math.cos(t), y = Y + r * Math.sin(t); a(f(x, y, t, L, W), Array.isArray(c) ? c[i % c.length] : c); if (ic) a(f(x + L * .1 * Math.cos(t), y + L * .1 * Math.sin(t), t, L * k, W * k), Array.isArray(ic) ? ic[i % ic.length] : ic); } };
  const dots = (n, r, q, c, off = 0) => { for (let i = 0; i < n; i++) { const t = -Math.PI / 2 + (i + off) / n * TAU; a(el(X + r * Math.cos(t), Y + r * Math.sin(t), q), Array.isArray(c) ? c[i % c.length] : c, { r: 1 }); } };
  ring(16, 300, 185, 62, 'grape', 'orchid', .5); ring(16, 290, 160, 58, 'coral', 'butter');
  a(el(X, Y, 338), 'teal'); a(el(X, Y, 318), 'ivory'); dots(32, 300, 13, ['tomato', 'saffron']);
  a(el(X, Y, 280), 'plum'); ring(12, 150, 135, 46, 'sea', 'mint', .5); ring(12, 140, 122, 44, 'blush', 'tomato');
  a(el(X, Y, 172), 'saffron'); a(el(X, Y, 156), 'grape'); ring(12, 60, 92, 26, ['orchid', 'blush'], null, .5); ring(8, 20, 98, 34, 'coral', 'butter');
  dots(8, 128, 11, 'mint', .5); a(el(X, Y, 46), 'teal'); a(el(X, Y, 32), 'saffron', { r: 1 }); a(el(X, Y, 15), 'tomato', { r: 1 });
});

/* ---------- 4 ---------- */
pic('northern-lights', 'Northern lights', 'Landscape', { night: '#141b42', navy: '#1f2f63', blue: '#31508a', green: '#54d69a', mint: '#a5f0c0', teal: '#239a94', violet: '#8a63c4', snow: '#f2f6ff', ice: '#b9cdec', slate: '#6f87b8', red: '#c8392f', brick: '#8f2530', glow: '#ffd873', wood: '#5b3a3a', spruce: '#17404f' }, a => {
  const R = rng(21);
  sky(a, ['night', 'navy', 'night', 'navy', 'blue'], 0, 720, 30, 2);
  for (const [x, y, r] of [[70, 80, 20], [200, 40, 15], [330, 130, 18], [560, 50, 20], [700, 120, 15], [930, 70, 22], [860, 200, 15], [60, 300, 16], [960, 400, 17], [470, 210, 14], [130, 480, 15]]) a(star(x, y, r), 'glow');
  const aurora = (f, h, n, cs) => { for (let i = 0; i < n; i++) { const x0 = -10 + 1020 * i / n, x1 = -10 + 1020 * (i + 1) / n, m = (x0 + x1) / 2, H = x => h * (.72 + .28 * Math.sin(x / 47)); a(band([[x0, f(x0) - H(x0)], [m, f(m) - H(m) - 34], [x1, f(x1) - H(x1)]], [[x0, f(x0)], [m, f(m) + 10], [x1, f(x1)]]), cs[i % cs.length]); } };
  aurora(x => 360 + 90 * Math.sin(x / 190 + 2.4), 190, 15, ['violet', 'teal', 'violet', 'blue']);
  aurora(x => 470 + 80 * Math.sin(x / 170), 200, 17, ['green', 'mint', 'teal', 'green', 'teal', 'mint']);
  peak(a, 130, 480, 300, 330, 'slate', 'blue', 'snow', 'ice', R); peak(a, 880, 450, 320, 360, 'slate', 'blue', 'snow', 'ice', R); peak(a, 500, 540, 290, 270, 'ice', 'slate', 'snow', 'ice', R);
  ['blue', 'navy', 'teal', 'navy', 'blue', 'night'].forEach((c, i) => a(under(wave(765 + i * 58, 7, i * 2, 2.5)), c));
  [[250, 800, 90, 'mint'], [600, 812, 120, 'green'], [860, 800, 70, 'mint'], [120, 860, 80, 'green'], [480, 868, 70, 'mint']].forEach(([x, y, w, c]) => a(sm([[x - w, y], [x, y - 10], [x + w, y], [x, y + 10]]), c));
  const cabin = (x, y, s) => { const P = p => p.map(([u, v]) => [x + u * s, y + v * s]);
    [8, 62, 118, 180, 236].forEach(u => a(pl(P([[u, 0], [u + 12, 0], [u + 12, 62], [u, 62]])), 'wood'));
    a(pl(P([[-14, -6], [262, -6], [262, 12], [-14, 12]])), 'slate');
    a(pl(P([[0, -100], [60, -172], [120, -100], [120, -6], [0, -6]])), 'red', { k: [20, 40, 60, 80, 100].map(u => [ln(P([[u, -160], [u, -6]])), 'rgba(60,0,10,.28)', 2]) });
    a(pl(P([[120, -100], [250, -100], [250, -6], [120, -6]])), 'brick', { k: [140, 160, 180, 200, 220, 240].map(u => [ln(P([[u, -100], [u, -6]])), 'rgba(40,0,10,.3)', 2]) });
    a(pl(P([[60, -190], [205, -190], [266, -100], [122, -100]])), 'snow'); a(pl(P([[122, -100], [266, -100], [262, -86], [124, -86]])), 'ice');
    a(pl(P([[60, -190], [-12, -104], [0, -94], [60, -166], [120, -94], [124, -104]])), 'ice');
    a(pl(P([[32, -78], [86, -78], [86, -32], [32, -32]])), 'snow'); a(pl(P([[38, -72], [57, -72], [57, -38], [38, -38]])), 'glow'); a(pl(P([[61, -72], [80, -72], [80, -38], [61, -38]])), 'glow');
    a(pl(P([[140, -72], [170, -72], [170, -6], [140, -6]])), 'snow'); a(pl(P([[196, -72], [232, -72], [232, -36], [196, -36]])), 'glow'); };
  a(under([[560, 850], [680, 790], [820, 770], [1010, 760]], 960), 'ice'); pine(a, 930, 850, 210, 'spruce', 'teal', 'wood');
  cabin(655, 880, .95); cabin(90, 960, 1.35);
  [[180, 1060, 130], [330, 1090, 110], [760, 975, 110], [830, 1010, 90]].forEach(([x, y, w], i) => a(sm([[x - w, y], [x, y - 11], [x + w, y], [x, y + 11]]), i % 2 ? 'glow' : 'red'));
  a(under([[-10, 1130], [180, 1100], [400, 1120], [620, 1080], [820, 1040], [1010, 1030]]), 'ice'); pine(a, 900, 1150, 330, 'spruce', 'teal', 'wood'); pine(a, 740, 1160, 210, 'teal', 'spruce', 'wood');
  a(under([[-10, 1180], [230, 1150], [480, 1190], [760, 1140], [1010, 1110]]), 'snow'); a(under([[-10, 1225], [300, 1200], [600, 1228], [1010, 1180]]), 'slate');
});

/* ---------- 5 ---------- */
pic('tea', 'Slow tea', 'Still life', { wall: '#e9b89a', wall2: '#d99a80', frame: '#6b3b35', gold: '#f6c35d', dawn: '#fbdfae', blush: '#f4a48e', hill: '#7c8fae', hill2: '#4f6790', wood: '#b4693f', wood2: '#91502f', clay: '#2f5f63', clayl: '#4f8a89', clayd: '#1e4349', cream: '#fff3df', pink: '#ee7f93', petal: '#fbc3c8', green: '#6f9a5b' }, a => {
  const R = rng(3);
  sky(a, ['blush', 'gold', 'dawn', 'blush', 'dawn'], 60, 640, 16, 1);
  a(el(560, 330, 82), 'cream', { r: 1 }); a(cloud(390, 270, 55), 'cream'); a(cloud(690, 440, 60), 'cream');
  peak(a, 380, 390, 200, 270, 'hill', 'hill2', 'cream', 'petal', R); peak(a, 660, 440, 200, 230, 'hill', 'hill2', null, null, R);
  a(under([[150, 590], [300, 560], [450, 600], [620, 570], [850, 600]], 760), 'green');
  const hole = (r) => { const p = []; for (let i = 16; i >= 0; i--) p.push([500 + r * Math.cos(i / 16 * TAU), 390 + r * Math.sin(i / 16 * TAU)]); return at(p[0]) + curve(p, false) + 'Z'; };
  a(rect(-10, -10, 1020, 800) + hole(322), 'wall', { eo: 1 });
  a(rect(-10, 700, 1020, 90), 'wall2'); [0, 1, 2, 3, 4].forEach(i => a(rect(20 + i * 198, 716, 168, 60), 'wall'));
  a(el(500, 390, 336) + hole(302), 'frame', { eo: 1 }); a(rect(494, 86, 12, 608), 'frame'); a(rect(196, 384, 608, 12), 'frame');
  // branch
  a(limb([[1010, 60], [900, 110], [800, 100], [690, 160], [600, 150]], 30, 8), 'wood2'); a(limb([[860, 108], [820, 200], [840, 280]], 16, 6), 'wood2'); a(limb([[1010, 190], [930, 240], [900, 330]], 18, 6), 'wood2');
  [[690, 150, 48], [800, 80, 55], [600, 150, 40], [830, 210, 46], [845, 292, 38], [910, 110, 48], [935, 245, 50], [895, 340, 40]].forEach(([x, y, r], i) => daisy(a, x, y, r, 5, 'pink', 'petal', 'gold', i, 'rgba(190,60,90,.45)'));
  // table
  a(rect(-10, 785, 1020, 500), 'wood2');[[785, 60], [845, 80], [925, 95], [1020, 110], [1130, 130]].forEach(([y, h], i) => { const x = [420, 700, 300, 620, 380][i]; a(rect(-10, y, x + 10, h), i % 2 ? 'wood' : 'wood2', { k: [[open([[0, y + h * .4], [x * .4, y + h * .3], [x, y + h * .5]]), 'rgba(70,25,10,.25)', 3]] }); a(rect(x, y, 1010 - x, h), i % 2 ? 'wood2' : 'wood', { k: [[open([[x, y + h * .6], [x + 160, y + h * .5], [1010, y + h * .65]]), 'rgba(70,25,10,.25)', 3]] }); });
  a(el(470, 1030, 420, 130), 'frame'); a(el(470, 1016, 410, 122), 'wall2'); a(el(470, 1016, 365, 100), 'wall');
  // steam
  a(limb([[640, 790], [660, 730], [625, 680], [655, 620], [630, 570]], 26, 6), 'cream'); a(limb([[705, 800], [725, 750], [695, 700], [715, 655]], 20, 5), 'cream');
  // teapot
  a(sm([[545, 860], [600, 850], [645, 790], [690, 775], [680, 810], [650, 880], [580, 960], [530, 950]]), 'clayl'); a(limb([[215, 850], [150, 820], [115, 890], [150, 970], [230, 970]], 30, 26), 'clayd');
  const pot = sm([[380, 780], [520, 805], [585, 890], [560, 990], [470, 1050], [290, 1050], [200, 990], [175, 890], [240, 805]]);
  a(pot, 'clay', { r: 1 });[0, 1, 2].forEach(i => a(band([[150, 850 + i * 62], [380, 882 + i * 66], [610, 850 + i * 62]], [[150, 876 + i * 62], [380, 908 + i * 66], [610, 876 + i * 62]]), ['clayl', 'gold', 'clayd'][i], { clip: pot }));
  a(sm([[225, 860], [255, 830], [300, 818], [270, 850], [240, 900]]), 'cream');
  for (let i = 0; i < 5; i++) a(el(275 + i * 52, 935 + (i % 2) * 6 + (i == 2 ? 6 : 0), 15), 'cream', { r: 1 });
  a(el(380, 800, 118, 28), 'clayd'); a(sm([[275, 792], [320, 756], [380, 746], [440, 756], [485, 792], [380, 808]]), 'clayl'); a(el(380, 734, 27, 23), 'gold', { r: 1 });
  // cups
  const cup = (x, y, s) => { a(el(x, y + 74 * s, 104 * s, 24 * s), 'clayd'); const b = band([[x - 84 * s, y], [x - 62 * s, y + 58 * s], [x - 34 * s, y + 80 * s]], [[x + 84 * s, y], [x + 62 * s, y + 58 * s], [x + 34 * s, y + 80 * s]]); a(b, 'cream'); a(band([[x - 100 * s, y + 24 * s], [x, y + 42 * s], [x + 100 * s, y + 24 * s]], [[x - 100 * s, y + 42 * s], [x, y + 60 * s], [x + 100 * s, y + 42 * s]]), 'clayl', { clip: b }); a(el(x, y, 84 * s, 23 * s), 'petal'); a(el(x, y + 3, 70 * s, 16 * s), 'gold'); };
  cup(680, 960, 1); cup(820, 1080, 1.15);
  // sweets
  a(el(250, 1165, 165, 46), 'clayd'); a(el(250, 1156, 150, 38), 'cream');[[180, 1130, 'pink'], [250, 1120, 'petal'], [320, 1132, 'green']].forEach(([x, y, c]) => { a(el(x, y, 42, 36), c, { r: 1 }); a(petal(x, y + 6, -1.9, 32, 11), 'green'); });
  [[560, 1190], [640, 1215], [470, 1200], [930, 1190], [60, 1060]].forEach(([x, y], i) => a(petal(x, y, i * 1.3, 50, 20), i % 2 ? 'pink' : 'petal'));
});

/* ---------- 6 ---------- */
pic('cat', 'Afternoon nap', 'Animals', { wall: '#86b6a6', wall2: '#6b9d90', sky: '#fce2a9', sun: '#fff6d6', peach: '#f7b88a', ginger: '#ea9142', rust: '#c4622c', cream: '#fff0dc', rose: '#e88b8b', berry: '#b53f5f', plum: '#6d2c52', leaf: '#3f7f56', leafd: '#285a48', navy: '#2c4260', mustard: '#e9b53c', wood: '#8a5237' }, a => {
  const R = rng(5);
  a(rect(-10, -10, 1020, 900), 'wall');[0, 1, 2, 3, 4, 5].forEach(i => a(rect(i * 180 - 30, -10, 80, 900), 'wall2'));
  a(rect(290, 30, 540, 600), 'cream');[[310, 50], [565, 50], [310, 345], [565, 345]].forEach(([x, y], i) => { const c = rect(x, y, 245, 265); a(c, 'sky'); if (i == 1) { a(el(690, 180, 100), 'peach', { clip: c, r: 1 }); a(el(690, 180, 68), 'sun', { clip: c, r: 1 }); } if (i == 0) a(cloud(430, 190, 60), 'sun', { clip: c }); if (i > 1) { a(under([[300, 470], [450, 430], [600, 480], [820, 420]], 700), 'peach', { clip: c }); a(under([[300, 530], [500, 500], [680, 545], [820, 500]], 700), 'rose', { clip: c }); a(under([[300, 575], [500, 560], [820, 580]], 700), 'berry', { clip: c }); } });
  a(rect(260, 622, 600, 34), 'wood');
  for (const s of [0, 1]) for (let i = 0; i < 4; i++) { const x = s ? 1010 - i * 52 : -10 + i * 52 + 0, q = s ? -1 : 1; if (s) a(band([[x, -10], [x - 8, 300], [x + 30, 640]], [[x - 54, -10], [x - 66, 300], [x - 10, 640]]), i % 2 ? 'mustard' : 'cream'); }
  a(rect(-10, -10, 1020, 34), 'wood');
  // plant
  const lf = (t, L, W, x = 130, y = 640) => leafy(a, x, y, t, L, W, 'leaf', 'leafd');
  [[-2.6, 230], [-.55, 220], [-2.2, 300], [-.95, 290], [-1.85, 370], [-1.25, 350], [-1.55, 420]].forEach(([t, L]) => lf(t, L, 58));
  a(pl([[50, 640], [210, 640], [188, 800], [72, 800]]), 'rose'); a(pl([[56, 690], [204, 690], [198, 730], [62, 730]]), 'cream'); a(rect(38, 618, 184, 36), 'berry');
  a(rect(-10, 800, 1020, 470), 'wood');[0, 1, 2, 3].forEach(i => a(rect(-10, 800 + i * 34 + i * i * 14, 1020, 20 + i * 8), 'rust'));
  a(el(500, 1080, 520, 175), 'navy'); a(el(500, 1072, 470, 150), 'mustard'); a(el(500, 1066, 430, 132), 'navy');
  // books
  [[700, 800, 250, 46, 'berry'], [720, 756, 220, 44, 'mustard'], [705, 716, 235, 40, 'navy']].forEach(([x, y, w, h, c]) => { a(rect(x, y, w, h), c); a(rect(x + w - 60, y + 8, 60, h - 16), 'cream'); a(rect(x + 24, y, 14, h), 'peach'); });
  // cushion
  const cu = sm([[70, 1010], [130, 930], [500, 900], [870, 930], [930, 1010], [890, 1110], [500, 1160], [110, 1110]]); a(cu, 'berry');
  for (let i = 0; i < 7; i++) a(band([[90 + i * 130, 880], [70 + i * 130, 1030], [100 + i * 120, 1180]], [[150 + i * 130, 880], [132 + i * 130, 1030], [155 + i * 120, 1180]]), i % 2 ? 'rose' : 'plum', { clip: cu });
  // cat
  const body = sm([[210, 980], [220, 850], [330, 740], [500, 700], [680, 740], [790, 850], [800, 970], [720, 1050], [500, 1075], [290, 1055]]); a(body, 'ginger', { r: 1 });
  [[420, 690], [510, 676], [600, 688], [690, 730], [765, 800]].forEach(([x, y], i) => a(sm(xf(x, y, .1 + (i - 1) * .22, [[-20, -10], [22, -10], [16, 90], [2, 165], [-12, 90]])), 'rust', { clip: body }));
  a(sm([[380, 1060], [440, 960], [600, 940], [700, 1000], [640, 1062], [500, 1080]]), 'cream', { clip: body });
  const tail = [[790, 930], [800, 1030], [690, 1085], [540, 1095], [400, 1085]]; const tp = limb(tail, 78, 60); a(tp, 'ginger');[[770, 1040, .8], [660, 1090, .1], [560, 1098, 0]].forEach(([x, y, t]) => a(sm(xf(x, y, t, [[-15, -60], [15, -60], [18, 60], [-18, 60]])), 'rust', { clip: tp })); a(el(400, 1085, 42, 31), 'cream');
  a(el(560, 1020, 62, 30, -.1), 'cream', { k: [['M530 1018L522 1036M556 1016L550 1036', '#a06a4a', 3]] });
  // head
  a(sm([[222, 850], [208, 740], [300, 790]]), 'ginger'); a(sm([[430, 800], [520, 760], [492, 880]]), 'ginger'); a(sm([[238, 830], [230, 768], [284, 800]]), 'rose'); a(sm([[446, 816], [500, 786], [482, 856]]), 'rose');
  const hd = sm([[355, 780], [460, 815], [505, 910], [470, 1000], [355, 1035], [235, 995], [200, 900], [250, 812]]); a(hd, 'ginger', { r: 1 });
  [[-34, 0], [0, 12], [34, 2]].forEach(([u, v]) => a(sm([[352 + u, 780], [368 + u, 780], [366 + u * .8, 845 + v], [357 + u * .8, 862 + v], [350 + u * .8, 845 + v]]), 'rust', { clip: hd }));
  a(sm([[190, 905], [250, 915], [255, 930], [190, 930]]), 'rust', { clip: hd }); a(sm([[510, 912], [452, 922], [450, 937], [512, 940]]), 'rust', { clip: hd });
  a(sm([[352, 920], [410, 935], [428, 985], [390, 1022], [352, 1027], [312, 1020], [274, 983], [294, 934]]), 'cream', { k: [['M352 962L352 984C352 1000 325 1002 320 990M352 984C352 1000 380 1002 386 990', '#8a4a2a', 4]] });
  a(sm([[334, 944], [370, 944], [353, 966]]), 'berry');
  a(sm([[262, 908], [290, 922], [320, 908], [291, 932]]), 'plum'); a(sm([[384, 908], [414, 922], [444, 910], [414, 933]]), 'plum');
});

/* ---------- 7 ---------- */
pic('balloons', 'Above the fields', 'Landscape', { sky1: '#7cc4d8', sky2: '#a9dbe0', sky3: '#d6eedf', cream: '#fff5d9', yellow: '#fbcf4d', orange: '#f38b3c', red: '#d9423e', pink: '#f59aa9', purple: '#8d6cc0', lav: '#bda0dd', deep: '#5a4496', green: '#8cbf5a', green2: '#5c9a4c', forest: '#2f6b4d', straw: '#eadb87', brown: '#855238' }, a => {
  sky(a, ['sky1', 'sky2', 'sky1', 'sky2', 'sky3', 'cream'], 0, 800, 24, 3);
  a(cloud(170, 130, 85), 'cream'); a(cloud(800, 640, 80), 'cream'); a(cloud(120, 600, 70), 'cream'); a(cloud(560, 90, 60), 'sky3'); a(cloud(930, 330, 60), 'cream');
  const bal = (x, y, r, cs, bc) => {
    const prof = [[-1, 0], [-.94, .34], [-.72, .7], [-.38, .94], [0, 1], [.38, .9], [.75, .66], [1.1, .38], [1.3, .24]], U = [-1, -.8, -.45, 0, .45, .8, 1].map(v => v);
    const pt = (u, i) => [x + u * prof[i][1] * r, y + prof[i][0] * r];
    if (r > 100) [[-.2, 1], [.2, -1]].forEach(([u, s]) => a(pl([[x + u * r, y + r * 1.28], [x + u * r + 13 * s, y + r * 1.28], [x + u * r * .8 + 13 * s, y + r * 1.62], [x + u * r * .8, y + r * 1.62]]), 'brown'));
    for (let k = 0; k < 6; k++) a(band(prof.map((_, i) => pt(U[k], i)), prof.map((_, i) => pt(U[k + 1], i))), cs[k % cs.length]);
    const out = band(prof.map((_, i) => pt(-1, i)), prof.map((_, i) => pt(1, i)));
    a(band([[x - r * 1.1, y - r * .1], [x, y + r * .06], [x + r * 1.1, y - r * .1]], [[x - r * 1.1, y + r * .16], [x, y + r * .34], [x + r * 1.1, y + r * .16]]), bc, { clip: out });
    if (r > 120) for (let i = -2; i <= 2; i++) a(star(x + i * r * .36, y + r * (.19 - .035 * i * i), r * .11), 'cream');
    a(band([[x - r * .26, y + r * 1.24], [x, y + r * 1.3], [x + r * .26, y + r * 1.24]], [[x - r * .22, y + r * 1.36], [x, y + r * 1.42], [x + r * .22, y + r * 1.36]]), bc);
    a(pl([[x - r * .19, y + r * 1.6], [x + r * .19, y + r * 1.6], [x + r * .15, y + r * 1.88], [x - r * .15, y + r * 1.88]]), 'brown', { k: [[ln([[x - r * .17, y + r * 1.7], [x + r * .17, y + r * 1.7]]), 'rgba(255,220,170,.5)', 3], [ln([[x - r * .17, y + r * 1.79], [x + r * .17, y + r * 1.79]]), 'rgba(255,220,170,.5)', 3]] }); a(pl([[x - r * .22, y + r * 1.56], [x + r * .22, y + r * 1.56], [x + r * .22, y + r * 1.63], [x - r * .22, y + r * 1.63]]), 'orange');
  };
  bal(880, 480, 62, ['pink', 'cream'], 'purple'); bal(520, 560, 52, ['yellow', 'red'], 'cream');
  a(under([[-10, 800], [150, 760], [330, 790], [520, 750], [720, 790], [1010, 745]]), 'lav'); a(under([[-10, 850], [200, 810], [430, 840], [640, 800], [1010, 830]]), 'green2');
  bal(690, 250, 145, ['red', 'orange', 'yellow'], 'deep'); bal(250, 400, 180, ['purple', 'lav', 'pink'], 'deep');
  for (let i = 0; i < 8; i++) a(lump(560 + i * 62, 836 - (i % 3) * 6, 32, 34, 7, i), i % 2 ? 'forest' : 'green');
  const house = (x, y, s) => { a(rect(x, y - 50 * s, 80 * s, 50 * s), 'cream'); a(pl([[x - 10 * s, y - 48 * s], [x + 22 * s, y - 92 * s], [x + 62 * s, y - 92 * s], [x + 92 * s, y - 48 * s]]), 'red'); a(rect(x + 14 * s, y - 34 * s, 16 * s, 34 * s), 'brown'); a(rect(x + 46 * s, y - 36 * s, 20 * s, 18 * s), 'yellow'); };
  house(120, 880, 1.1); house(260, 875, .85);[60, 235, 350].forEach((x, i) => a(lump(x, 852, 30, 38, 7, i), i % 2 ? 'green' : 'forest'));
  a(under([[-10, 890], [250, 870], [520, 880], [760, 860], [1010, 875]]), 'straw'); a(under([[-10, 915], [250, 895], [520, 905], [760, 885], [1010, 900]]), 'green');
  // rows running to the horizon
  const vx = 560, vy = 700; for (let i = -7; i <= 7; i++) { const B = u => vx + u * 175, T = u => vx + u * 62; const p = [[T(i - .5), 930], [T(i), 916], [T(i + .5), 930]]; const col = i % 2 ? 'purple' : 'lav'; a('M' + p[0].map(n1).join(' ') + curve(p, false) + `L${B(i + .5)} 1260L${B(i - .5)} 1260Z`, 'green2'); a('M' + [T(i - .38), 932].map(n1).join(' ') + curve([[T(i - .38), 932], [T(i), 916], [T(i + .38), 932]], false) + `L${n1(B(i + .36))} 1260L${n1(B(i - .36))} 1260Z`, col); a(pl([[T(i - .1), 925], [T(i + .1), 925], [B(i + .12), 1260], [B(i - .12), 1260]]), i % 2 ? 'deep' : 'purple'); }
});

/* ---------- 8 ---------- */
pic('owl', 'Night watch', 'Animals', { night: '#1b2350', dusk: '#2e3a78', haze: '#4d5fa3', moon: '#ffe9a8', moon2: '#fbd06a', brown: '#7b4a34', bark: '#54322d', tan: '#c98a55', sand: '#ecc48c', cream: '#fff1d6', orange: '#f0852d', ink: '#231c2b', leaf: '#4f9468', leafd: '#2c6858', berry: '#d5414b' }, a => {
  sky(a, ['night', 'dusk', 'night', 'dusk', 'haze', 'dusk', 'haze'], 0, 1250, 34, .6);
  a(el(610, 380, 335), 'haze', { r: 1 }); a(el(610, 380, 285), 'moon2', { r: 1 }); a(el(610, 380, 245), 'moon', { r: 1 });[[700, 230, 34], [760, 460, 46], [560, 200, 22], [690, 560, 26]].forEach(([x, y, r]) => a(el(x, y, r), 'moon2'));
  [[80, 90, 26], [200, 220, 18], [120, 420, 20], [60, 640, 22], [930, 60, 24], [950, 720, 20], [330, 60, 18], [880, 880, 16], [180, 760, 18]].forEach(([x, y, r]) => a(star(x, y, r), 'moon'));
  a(limb([[-20, 1010], [180, 1000], [400, 1035], [640, 1010], [840, 960], [1020, 900]], 92, 48), 'bark'); a(limb([[-20, 996], [180, 984], [400, 1019], [640, 996], [840, 950], [1020, 890]], 36, 18), 'brown');
  a(limb([[800, 950], [860, 820], [840, 700], [900, 600]], 36, 12), 'bark'); a(limb([[180, 1000], [110, 880], [130, 800]], 30, 10), 'bark'); a(limb([[300, 1040], [250, 1130], [280, 1210]], 26, 9), 'bark');
  [[900, 600, -1.3, 130], [860, 720, -.3, 125], [850, 700, -2.6, 105], [870, 820, .1, 125], [845, 790, -2.9, 95], [130, 800, -1.4, 130], [120, 860, -2.6, 110], [120, 870, -.5, 105], [280, 1210, 1.2, 90], [255, 1130, 2.6, 125], [260, 1140, .5, 115], [960, 920, .9, 120], [900, 945, 1.8, 120], [560, 1040, 1.3, 125], [680, 1020, 1.7, 115], [40, 1030, 1.2, 130], [430, 1050, 1.8, 110]].forEach(([x, y, t, L]) => leafy(a, x, y, t, L, L * .3, 'leaf', 'leafd'));
  [[790, 1040], [830, 1062], [795, 1085], [180, 1070], [215, 1095], [930, 640], [958, 668]].forEach(([x, y]) => a(el(x, y, 21), 'berry', { r: 1 }));
  // owl
  [-1, 0, 1].forEach(i => a(petal(480 + i * 34, 900, 1.57 - i * .12, 230, 34), i ? 'brown' : 'tan'));
  const bd = sm([[480, 300], [640, 360], [700, 540], [690, 760], [610, 930], [480, 975], [350, 930], [270, 760], [260, 540], [320, 360]]); a(bd, 'tan', { r: 1 });
  const belly = sm([[480, 560], [590, 610], [620, 760], [570, 890], [480, 935], [390, 890], [340, 760], [370, 610]]); a(belly, 'cream');
  for (let r = 0; r < 6; r++) for (let i = -3; i <= 3; i++) { const x = 480 + i * 62 + (r % 2) * 31, y = 600 + r * 52; a(drop(x, y, 1.57, 62, 27), (r + i + 9) % 3 == 0 ? 'tan' : (r + i + 9) % 3 == 1 ? 'sand' : 'cream', { clip: belly }); }
  for (const s of [-1, 1]) { const m = (x, y, t, L, W, c) => a(petal(480 + s * x, y, s > 0 ? t : Math.PI - t, L, W), c); a(sm([[480 + s * 180, 520], [480 + s * 238, 600], [480 + s * 240, 760], [480 + s * 170, 930], [480 + s * 120, 820], [480 + s * 130, 640]]), 'brown'); for (let i = 0; i < 5; i++) m(205 - i * 9, 560 + i * 62, 1.75, 150, 27, i % 2 ? 'sand' : 'tan'); for (let i = 0; i < 4; i++) m(165 - i * 8, 600 + i * 62, 1.7, 140, 24, i % 2 ? 'brown' : 'bark'); }
  // head
  a(sm([[300, 330], [265, 215], [400, 285]]), 'brown'); a(sm([[660, 330], [695, 215], [560, 285]]), 'brown');
  a(sm([[480, 270], [620, 300], [690, 410], [660, 530], [560, 585], [480, 560], [400, 585], [300, 530], [270, 410], [340, 300]]), 'brown', { r: 1 });
  a(sm([[480, 285], [530, 300], [505, 400], [480, 440], [455, 400], [430, 300]]), 'sand');
  for (const s of [-1, 1]) { const x = 480 + s * 96; for (let i = 0; i < 12; i++) a(petal(x, 430, i / 12 * TAU, 116, 32), i % 2 ? 'sand' : 'cream'); a(el(x, 430, 70), 'cream'); a(el(x, 430, 57), 'orange', { r: 1 }); a(el(x, 430, 34), 'ink'); a(el(x - 12, 416, 10), 'cream'); }
  a(sm([[480, 440], [508, 470], [480, 540], [452, 470]]), 'orange');
  for (const s of [-1, 1]) for (let i = -1; i <= 1; i++) a(sm(xf(480 + s * 70 + i * 26, 980, 0, [[-12, -34], [12, -34], [15, 12], [0, 38], [-15, 12]])), 'orange');
});

/* ---------- 9 ---------- */
pic('bonsai', 'Old pine', 'Still life', { rose: '#f3b5a5', rose2: '#ec9c92', coral: '#df6f64', moon: '#fff2d2', mist: '#f9d5c0', leaf1: '#a9cf7a', leaf2: '#6fae62', leaf3: '#3e8259', leaf4: '#24594d', bark: '#6d4238', barkl: '#a26a4c', barkd: '#432a30', pot: '#2d5c8a', potl: '#5e95bd', potd: '#1f3d63', stone: '#b9a9a4', stone2: '#8b7b80', wood: '#5a2f38' }, a => {
  const R = rng(12);
  sky(a, ['rose2', 'rose', 'mist', 'rose', 'rose2', 'rose', 'mist'], 0, 1010, 24, 0);
  a(el(420, 390, 330), 'mist', { r: 1 }); a(el(420, 390, 285), 'coral', { r: 1 });
  [[770, 180, 70], [180, 760, 80], [860, 740, 60]].forEach(([x, y, s]) => a(cloud(x, y, s), 'moon')); a(sm([[60, 520], [250, 505], [420, 520], [240, 537]]), 'moon'); a(sm([[520, 300], [680, 286], [840, 300], [680, 316]]), 'moon');
  for (const [x, y, s] of [[640, 110, 1], [720, 70, .8], [560, 60, .7]]) a(sm([[x - 60 * s, y - 18 * s], [x - 20 * s, y - 14 * s], [x, y + 8 * s], [x + 20 * s, y - 14 * s], [x + 60 * s, y - 22 * s], [x + 22 * s, y + 6 * s], [x, y + 24 * s], [x - 22 * s, y + 6 * s]]), 'barkd');
  a(under([[-10, 960], [300, 930], [600, 965], [1010, 935]]), 'coral'); a(rect(-10, 1080, 1020, 200), 'wood'); a(rect(-10, 1080, 1020, 26), 'barkl'); a(rect(90, 1130, 380, 50), 'barkd'); a(rect(530, 1130, 380, 50), 'barkd');
  // trunk
  a(limb([[560, 640], [700, 600], [800, 560]], 46, 20), 'bark'); a(limb([[430, 720], [310, 690], [210, 640]], 48, 20), 'bark'); a(limb([[500, 520], [420, 440], [330, 400]], 40, 16), 'bark'); a(limb([[540, 440], [620, 370], [650, 300]], 34, 14), 'bark');
  const tr = band([[380, 965], [440, 860], [420, 760], [500, 640], [470, 520], [530, 400], [520, 280]], [[660, 965], [590, 880], [570, 780], [620, 660], [560, 540], [580, 410], [545, 280]]); a(tr, 'bark');
  a(band([[460, 965], [490, 860], [470, 770], [545, 650], [505, 530], [550, 400]], [[530, 965], [530, 860], [510, 770], [585, 650], [530, 530], [562, 400]]), 'barkl', { clip: tr }); a(band([[590, 965], [555, 880], [540, 780], [600, 660], [545, 540]], [[670, 965], [600, 880], [580, 780], [630, 660], [570, 540]]), 'barkd', { clip: tr }); a(el(520, 740, 20, 32, .3), 'barkd');
  a(limb([[420, 930], [340, 960], [270, 975]], 44, 14), 'bark'); a(limb([[600, 930], [680, 955], [750, 975]], 44, 14), 'barkl');
  const fol = (x, y, w, h, s = 1) => { a(lump(x, y + h * .35, w, h * .7, 11, .2), 'leaf4'); const u = [[-.55, .1, .42, 'leaf3'], [.55, .12, .42, 'leaf3'], [0, .05, .5, 'leaf3'], [-.68, -.2, .28, 'leaf2'], [-.25, -.35, .36, 'leaf2'], [.3, -.3, .38, 'leaf2'], [.72, -.12, .26, 'leaf2'], [-.4, -.58, .22, 'leaf1'], [.08, -.7, .27, 'leaf1'], [.5, -.55, .2, 'leaf1']]; u.forEach(([p, q, r, c], i) => a(lump(x + p * w, y + q * h, r * w, r * h * 1.15, 7, i), c, { k: [[open([[x + p * w - r * w * .5, y + q * h], [x + p * w, y + q * h - r * h * .4], [x + p * w + r * w * .5, y + q * h]]), 'rgba(255,255,220,.3)', 3]] })); };
  fol(810, 540, 175, 100); fol(190, 610, 170, 100); fol(320, 385, 170, 100); fol(665, 300, 165, 98); fol(500, 205, 190, 115);
  // pot
  for (let i = 0; i < 12; i++) a(el(265 + i * 43, 972 - Math.sin(i / 11 * Math.PI) * 12, 34, 24), ['leaf2', 'leaf3', 'stone', 'leaf1'][i % 4]);
  a(rect(290, 1070, 80, 36), 'potd'); a(rect(630, 1070, 80, 36), 'potd'); const pt = pl([[235, 990], [765, 990], [715, 1085], [285, 1085]]); a(pt, 'pot'); for (let i = 0; i < 7; i++) a(petal(290 + i * 70, 1076, -1.57, 62, 24), i % 2 ? 'potl' : 'moon', { clip: pt }); a(rect(212, 966, 576, 34), 'potl');
  a(sm([[790, 1082], [800, 1030], [860, 1010], [920, 1040], [935, 1084]]), 'stone'); a(sm([[850, 1086], [880, 1045], [935, 1050], [960, 1086]]), 'stone2'); a(sm([[70, 1086], [90, 1040], [150, 1035], [180, 1086]]), 'stone2');
  [[120, 1210], [330, 1225], [600, 1212], [800, 1222]].forEach(([x, y], i) => a(petal(x, y, i * .9 - .5, 62, 16), 'leaf2'));
});

/* ---------- 10 ---------- */
pic('butterfly', 'Garden visitor', 'Pattern', { sage: '#cfe3b4', lawn: '#9cc582', fern: '#4e9160', pine: '#275c4d', ink: '#2b2342', blue: '#2f6fd0', sky: '#63b1ee', ice: '#c4e7fb', violet: '#6a4fb8', gold: '#fbc645', orange: '#f28a3a', white: '#fffaf0', pink: '#f38fb0', rose: '#d9508a', blush: '#fbd0dc' }, a => {
  const R = rng(8);
  sky(a, ['sage', 'lawn', 'sage', 'lawn', 'sage', 'lawn'], 0, 1250, 40, .7);
  for (const [x, y, t, L] of [[0, 250, -.6, 330], [0, 300, .1, 300], [1000, 250, -2.5, 330], [1000, 310, 3.05, 300], [120, 1250, -1.9, 330], [150, 1250, -1.2, 350], [860, 1250, -1.2, 330], [830, 1250, -1.95, 350], [500, 1250, -1.57, 300], [420, 1250, -2, 280], [580, 1250, -1.1, 280], [0, 820, -.35, 260], [1000, 820, -2.8, 260], [500, 0, 1.57, 210], [400, 0, 2, 230], [600, 0, 1.14, 230]]) leafy(a, x, y, t, L, L * .21, 'fern', 'pine');
  daisy(a, 130, 130, 150, 12, 'pink', 'blush', 'gold', 0, 'rgba(200,40,110,.3)'); daisy(a, 870, 130, 150, 12, 'pink', 'blush', 'gold', 0, 'rgba(200,40,110,.3)');
  daisy(a, 500, 1130, 170, 14, 'white', 'blush', 'orange', 0, 'rgba(200,120,60,.3)'); daisy(a, 170, 1090, 150, 10, 'rose', 'pink', 'gold', 0, 'rgba(120,0,60,.3)'); daisy(a, 830, 1090, 150, 10, 'rose', 'pink', 'gold', 0, 'rgba(120,0,60,.3)');
  daisy(a, 60, 820, 85, 8, 'white', 'ice', 'gold'); daisy(a, 940, 820, 85, 8, 'white', 'ice', 'gold');
  for (const s of [-1, 1]) {
    const M = p => p.map(([u, v]) => [500 + s * u, v]), pe = (x, y, t, L, W) => petal(500 + s * x, y, s > 0 ? t : Math.PI - t, L, W);
    a(sm(M([[20, 640], [120, 650], [270, 700], [330, 800], [290, 900], [230, 930], [215, 1010], [170, 940], [90, 880], [30, 760]])), 'ink');
    [[.12, 285, 40, 'violet', 'sky'], [.45, 300, 46, 'blue', 'ice'], [.78, 285, 44, 'violet', 'sky'], [1.1, 235, 36, 'blue', 'ice']].forEach(([t, L, W, c, d]) => { a(pe(26, 660, t, L, W), c); a(pe(80, 660 + 60 * t, t, L * .52, W * .5), d); });
    [[312, 772], [306, 852], [252, 900]].forEach(([x, y], i) => a(el(500 + s * x, y, 17), i == 1 ? 'orange' : 'gold', { r: 1 }));
    a(sm(M([[15, 640], [40, 520], [140, 380], [290, 270], [420, 240], [455, 300], [430, 430], [370, 570], [270, 660], [120, 680]])), 'ink');
    [[-1.02, 390, 40, 'violet', 'sky'], [-.8, 440, 50, 'blue', 'sky'], [-.56, 455, 52, 'sky', 'ice'], [-.32, 415, 48, 'blue', 'sky'], [-.08, 330, 40, 'violet', 'ice']].forEach(([t, L, W, c, d]) => { a(pe(18, 640, t, L, W), c); a(pe(18 + 110 * Math.cos(t), 640 + 110 * Math.sin(t), t, L * .5, W * .52), d); });
    [[395, 268], [430, 320], [420, 385], [400, 450], [372, 515], [330, 575], [335, 278], [270, 310]].forEach(([x, y], i) => a(el(500 + s * x, y, 15), i % 2 ? 'white' : 'gold', { r: 1 }));
    a(limb(M([[8, 520], [50, 420], [70, 330], [110, 290]]), 15, 13), 'ink'); a(el(500 + s * 116, 284, 15), 'orange', { r: 1 });
  }
  a(sm([[500, 590], [530, 640], [528, 760], [500, 880], [472, 760], [470, 640]]), 'violet');[660, 710, 760, 805].forEach(y => a(sm([[476, y], [500, y + 8], [524, y], [522, y + 18], [500, y + 26], [478, y + 18]]), 'gold')); a(el(500, 590, 38, 52), 'blue', { r: 1 }); a(el(500, 522, 31), 'violet', { r: 1 }); a(el(484, 514, 10), 'white'); a(el(516, 514, 10), 'white');
});
