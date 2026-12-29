// Giant palettes: 100 to 200 colors each. Same rules as art.js; ramp(), shade() and blend() come from art2.js.
const hsl = (h, s, l) => { h = ((h % 360) + 360) % 360; const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
const pickAt = (name, n, t) => name + Math.max(0, Math.min(n - 1, Math.floor(t * n)));

/* ---------- 31 ---------- */
pic('dahlia', 'Rainbow dahlia', 'Pattern', (() => {
  const p = {}; for (let h = 0; h < 18; h++) for (let s = 0; s < 10; s++) p[`h${h}s${s}`] = hsl(h * 20 + 350 + s * 1.5, .62 + .03 * s, .25 + .058 * s + (h > 1 && h < 5 ? .03 : 0));
  return { ...p, ...ramp('bg', ['#0e1a33', '#1d4256', '#3f7a74'], 14), ...ramp('eye', ['#7a3412', '#f4b63f', '#fff3b8'], 6) };
})(), a => {
  const X = 500, Y = 610;
  for (let i = 0; i < 14; i++) a(i ? under(wave(i * 90 - 10, 26, i * 1.4, 1 + i % 3 * .4)) : rect(-10, -10, 1020, 1270), 'bg' + (i * 5 % 14));
  [[0, 0, .8], [1000, 0, 2.34], [1000, 1250, 3.95], [0, 1250, -.85]].forEach(([x, y, t], q) => { for (let i = -2; i <= 2; i++) leafy(a, x, y, t + i * .32, 380 - Math.abs(i) * 40, 56, 'bg' + (6 + (i + 2 + q) % 4), 'bg' + (10 + (i + 2 + q) % 4)); });
  for (let k = 0; k < 10; k++) { const r = 560 - k * 50, w = r * .185; for (let i = 0; i < 18; i++) { const t = -Math.PI / 2 + (i + k % 2 / 2) / 18 * TAU; a(half(X, Y, t, r, w, 1), `h${i}s${k}`); a(half(X, Y, t, r, w, -1), `h${i}s${(k + 1) % 10}`); } }
  a(el(X, Y, 62), 'eye0'); for (let i = 0; i < 14; i++) a(petal(X, Y, i / 14 * TAU, 66, 9), 'eye' + (2 + i % 3)); a(el(X, Y, 34), 'eye1'); for (let i = 0; i < 7; i++) a(el(X + 22 * Math.cos(i / 7 * TAU), Y + 22 * Math.sin(i / 7 * TAU), 7.500), 'eye5'); a(el(X, Y, 10), 'eye4');
});

/* ---------- 32 ---------- */
pic('crystal-lake', 'Crystal lake', 'Landscape', { ...ramp('s', ['#2b2a6b', '#7a4aa0', '#e0668f', '#ff9f6e', '#ffe0a0'], 40), ...ramp('sun', ['#ffc46b', '#fffbe0'], 5), ...ramp('a', ['#7d6bb0', '#d9a3c4', '#fff0ea'], 22), ...ramp('b', ['#3a4a8c', '#6f8fd0', '#c4e4f2'], 22), ...ramp('c', ['#123c4a', '#2f8a78', '#a8d480'], 24), ...ramp('l', ['#ffc58f', '#c0708f', '#4a5a9c', '#173a66'], 32), ...ramp('g', ['#0d2430', '#1f5a4a'], 9) }, a => {
  const R = rng(77), C = 16, N = 20, dx = 1040 / C, dy = 1290 / N;
  const F = [x => 470 - 190 * Math.exp(-(((x - 250) / 130) ** 2)) - 130 * Math.exp(-(((x - 760) / 120) ** 2)), x => 610 - 120 * Math.exp(-(((x - 560) / 130) ** 2)) - 60 * Math.sin(x / 95), x => 745 - 65 * Math.exp(-(((x - 60) / 190) ** 2)) - 70 * Math.exp(-(((x - 960) / 200) ** 2)), () => 830];
  const V = []; for (let i = 0; i <= C; i++) { const col = []; for (let j = 0; j <= N; j++) { const e = i == 0 || i == C, f = j == 0 || j == N; col.push([-20 + i * dx + (e ? 0 : (R() - .5) * dx * .5), -20 + j * dy + (f ? 0 : (R() - .5) * dy * .44)]); }
    const used = new Set(); F.forEach(fn => { let b = 1, d = 1e9; for (let j = 1; j < N; j++) { const q = Math.abs(col[j][1] - fn(col[j][0])); if (!used.has(j) && q < d) { d = q; b = j; } } used.add(b); col[b][1] = fn(col[b][0]); }); col.sort((p, q) => p[1] - q[1]); V.push(col); }
  const T = []; for (let i = 0; i < C; i++) for (let j = 0; j < N; j++) { const p = V[i][j], q = V[i + 1][j], r = V[i + 1][j + 1], s = V[i][j + 1]; const cut = Math.abs(p[1] - r[1]) < Math.abs(q[1] - s[1]); T.push(...(cut ? [[p, q, r], [p, r, s]] : [[p, q, s], [q, r, s]])); }
  const zone = t => { const x = (t[0][0] + t[1][0] + t[2][0]) / 3, y = (t[0][1] + t[1][1] + t[2][1]) / 3; return [x, y, y < F[0](x) && y < F[1](x) && y < F[2](x) ? 0 : y > 830 ? 4 : y > F[2](x) ? 3 : y > F[1](x) ? 2 : 1]; };
  const slope = t => { const [p, q, r] = t; return Math.sin(p[0] * .031 + q[1] * .047 + r[0] * .023) * .5 + .5; };
  // one mountain and one lake facet are left out so these layers show there, and fill the slivers around the trees too
  a(rect(-10, 540, 1020, 300), 'b9'); let gap = null, nigh = 1e9; T.forEach(t => { const [x, y, z] = zone(t), d = Math.hypot(x - 430, y - 670); if (z == 2 && d < nigh) { nigh = d; gap = t; } });
  a(rect(-10, 830, 1020, 440), 'l24'); let hole = null, near = 1e9; T.forEach(t => { const [x, y, z] = zone(t), d = Math.hypot(x - 430, y - 1165); if (z == 4 && d < near) { near = d; hole = t; } });
  T.forEach((t, k) => { const [x, y, z] = zone(t); if (!z) a(pl(t), pickAt('s', 40, y / 540 + (R() - .5) * .16)); });
  [118, 96, 74, 52, 30].forEach((r, i) => a(el(520, 330, r), 'sun' + i));
  T.forEach(t => { const [x, y, z] = zone(t); if (!z) return; const f = slope(t);
    if (z == 1) a(pl(t), pickAt('a', 22, .95 - (y - F[0](x)) / 260 * .7 - f * .32 + (R() - .5) * .1));
    if (z == 2 && t !== gap) a(pl(t), pickAt('b', 22, .98 - (y - F[1](x)) / 190 * .6 - f * .42 + (R() - .5) * .1));
    if (z == 3) a(pl(t), pickAt('c', 24, .98 - (y - F[2](x)) / 130 * .45 - f * .55 + (R() - .5) * .1));
    if (z == 4 && t !== hole) a(pl(t), pickAt('l', 32, (y - 830) / 430 + (R() - .5) * .16 + Math.abs(x - 520) / 520 * .16 - .05)); });
  for (let i = 0; i < 7; i++) { const w = 96 - i * 9, y = 862 + i * 44; a(pl([[520 - w, y], [520 - w * .2, y - 11], [520 + w, y - 2], [520 + w * .3, y + 11]]), i % 2 ? 'sun3' : 'sun1'); }
  // crystal pines on both shores
  const tree = (x, y, h) => { for (let i = 0; i < 5; i++) { const b = y - h * .17 * i, w = h * .2 * (1 - i * .17), t = b - h * .3, k = Math.floor(R() * 3); a(pl([[x, t], [x - w, b], [x - w * .25, b - h * .03]]), 'g' + (6 + k)); a(pl([[x, t], [x - w * .25, b - h * .03], [x + w * .3, b + h * .02]]), 'g' + (3 + k)); a(pl([[x, t], [x + w * .3, b + h * .02], [x + w, b - h * .01]]), 'g' + k); } };
  a(pl([[-20, 1100], [120, 1060], [260, 1130], [330, 1270], [-20, 1270]]), 'g1'); a(pl([[1020, 1040], [880, 1050], [760, 1140], [690, 1270], [1020, 1270]]), 'g2');
  tree(70, 1140, 520); tree(200, 1200, 380); tree(930, 1130, 560); tree(800, 1210, 400); tree(300, 1260, 230); tree(705, 1262, 220);
});

/* ---------- 33 ---------- */
pic('cliff-village', 'Village on the cliff', 'Landscape', (() => {
  const p = {}; for (let i = 0; i < 34; i++) { const h = [8, 22, 34, 44, 52, 345, 330, 200, 180, 150, 265][i % 11] + (i % 3) * 5, s = .5 + (i * 7 % 4) * .1, l = .6 + (i * 5 % 5) * .045; for (let k = 0; k < 3; k++) p[`w${i}k${k}`] = hsl(h + k * 4, s, l + .1 - k * .13); }
  return { ...p, ...ramp('sky', ['#5fb0dc', '#c4e8ee', '#fff0cf'], 9), cloud: '#fffdf6', ...ramp('rf', ['#8f3a28', '#e08a5a'], 7), ...ramp('win', ['#26405c', '#6fa0bd'], 4), trim: '#fff7e8', ...ramp('sh', ['#1f6a5a', '#3f8fb0', '#7a4a9a', '#a8423c'], 7), ...ramp('gr', ['#1f5038', '#6fa548', '#cfe07a'], 9), ...ramp('rk', ['#4a4150', '#b59f92'], 8), ...ramp('sea', ['#7fdcd0', '#2a93b4', '#144a7c'], 13), ...ramp('fl', ['#d8306a', '#ff9ab8'], 3), sail: '#f3e3c4' };
})(), a => {
  const R = rng(52); skyr(a, 'sky', 9, 0, 420, 16, .7); a(cloud(180, 110, 85), 'cloud'); a(cloud(790, 90, 70), 'cloud'); a(cloud(400, 70, 45), 'cloud');
  run('sea', 13).forEach((c, i) => a(under(wave(905 + i * 27, 6, i * 1.7, 2)), c));
  a(pl([[-10, 420], [120, 330], [300, 250], [470, 190], [640, 200], [800, 280], [920, 380], [1010, 440], [1010, 960], [900, 1010], [640, 1040], [380, 1030], [130, 1000], [-10, 950]]), 'rk5');
  for (let i = 0; i < 22; i++) a(lump(30 + i * 46, 430 - 235 * Math.sin((i + .5) / 22 * Math.PI) + (i % 3) * 14, 36, 34, 7, i), 'gr' + (i * 4 % 9));
  // rocks at the waterline
  for (let i = 0; i < 20; i++) { const x = -10 + i * 53, y = 905 + (i * 31) % 40, h = 80 + (i * 47) % 70; a(pl([[x - 34, y + h * .55], [x - 22, y - h * .3], [x + 8, y - h * .5], [x + 12, y + h * .6]]), 'rk' + (3 + i * 3 % 5)); a(pl([[x + 8, y - h * .5], [x + 42, y - h * .2], [x + 50, y + h * .5], [x + 12, y + h * .6]]), 'rk' + (i * 3 % 5)); }
  let n = 0; const house = (x, y, w, h) => {
    const c = `w${n % 34}k`, k = n++, side = k % 2 ? 1 : 0, sw = w * .26, fx = side ? x : x + sw, fw = w - sw, sx = side ? x + fw : x;
    a(rect(fx, y - h, fw, h), c + 0); a(rect(sx, y - h, sw, h), c + 2); a(rect(fx, y - h * .16, fw, h * .16), c + 1);
    if (k % 4 == 3) { a(rect(x - 5, y - h - 13, w + 10, 15), c + 1); a(rect(x + w * .3, y - h - 36, w * .4, 24), 'rf' + k % 7); }
    else { const r = 26 + k % 3 * 7; a(pl([[fx - 6, y - h + 3], [fx + fw * .2, y - h - r], [fx + fw * .8, y - h - r], [fx + fw + 6, y - h + 3]]), 'rf' + (2 + k % 5)); a(side ? pl([[fx + fw + 6, y - h + 3], [fx + fw * .8, y - h - r], [sx + sw * .7, y - h - r], [sx + sw + 6, y - h + 3]]) : pl([[fx - 6, y - h + 3], [fx + fw * .2, y - h - r], [sx + sw * .3, y - h - r], [sx - 6, y - h + 3]]), 'rf' + k % 3); }
    const rows = h > 135 ? 2 : 1, cols = fw > 92 ? 3 : 2; for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { const gx = fw / cols, X = fx + gx * (i + .5), Y = y - h + 20 + r * 58; a(rect(X - 7.500, Y, 15, 31), 'win' + (k + i + r) % 4); a(rect(X - 16.500, Y - 1, 9, 33), 'sh' + k % 7); a(rect(X + 7.500, Y - 1, 9, 33), 'sh' + k % 7); if ((k + i + r) % 3 == 0) for (let q = 0; q < 3; q++) a(el(X - 11 + q * 11, Y + 37, 7.500), q % 2 ? 'gr5' : 'fl' + (k + q) % 3); }
    a(rect(sx + sw * .5 - 6.500, y - h + 26, 13, 28), 'win' + (k + 2) % 4); if (k % 2 == 0) { const X = fx + fw * .5; a('M' + `${n1(X - 13)} ${n1(y)}L${n1(X - 13)} ${n1(y - 30)}` + curve([[X - 13, y - 30], [X, y - 43], [X + 13, y - 30]], false) + `L${n1(X + 13)} ${n1(y)}Z`, 'sh' + (k + 3) % 7); }
  };
  // chapel on top
  a(rect(512, 100, 74, 200), 'trim'); a(rect(562, 100, 24, 200), 'sail'); a(rect(528, 112, 22, 34), 'win1'); a(rect(504, 90, 90, 13), 'rf3'); a(sm([[510, 92], [519, 58], [549, 38], [579, 58], [588, 92]]), 'sh1'); a(rect(543, 8, 12, 36), 'rf0'); a(rect(534, 18, 30, 10), 'rf0');
  const tiers = [[330, 380, 5, 400], [425, 210, 7, 640], [530, 110, 8, 820], [640, 40, 9, 950], [755, 10, 9, 985], [875, 60, 8, 890]];
  tiers.forEach(([y, x0, m, W], t) => { let x = x0; const w = W / m; for (let i = 0; i < m; i++) { const yy = y + (t < 3 ? -22 * Math.sin((i + .5) / m * Math.PI) : (i * 13 % 3) * 8); house(x, yy, w - 3, 112 + (i * 37 + t * 23) % 52); x += w; } for (let i = 0; i < m + 1; i++) if ((i + t) % 2) { a(lump(x0 + i * w, y + 6, 27, 22, 6, i), 'gr' + (i * 2 + t) % 9); a(lump(x0 + i * w + 24, y + 11, 18, 15, 6, i), 'gr' + (i * 2 + t + 4) % 9); } });
  // harbour wall, boats, glints
  a(rect(-10, 893, 1020, 24), 'rk7'); a(rect(-10, 917, 1020, 18), 'rk4'); for (let i = 0; i < 9; i++) a(rect(30 + i * 116, 935, 56, 17), 'rk' + (1 + i % 3));
  for (let i = 0; i < 18; i++) { const x = (i * 173) % 940 + 30, y = 985 + (i * 61) % 255; a(sm([[x - 46, y], [x, y - 7], [x + 46, y], [x, y + 7]]), i % 3 ? 'sea' + (i * 5 % 13) : 'cloud'); }
  const boat = (x, y, s, c, m) => { const Q = p => p.map(([u, v]) => [x + u * s, y + v * s]); if (m) { a(pl(Q([[-5, 0], [-5, -170], [5, -170], [5, 0]])), 'rk1'); a(sm(Q([[10, -160], [70, -80], [84, -14], [10, -10]])), 'sail'); a(sm(Q([[-10, -140], [-50, -70], [-62, -14], [-10, -12]])), 'cloud'); } a(band(Q([[-95, -14], [-40, 4], [40, 4], [100, -18]]), Q([[-72, 34], [-30, 42], [30, 42], [74, 32]])), `w${c}k2`); a(band(Q([[-95, -14], [-40, 4], [40, 4], [100, -18]]), Q([[-88, 2], [-40, 18], [40, 18], [92, -2]])), `w${c}k0`); };
  boat(210, 1080, 1.1, 7, 1); boat(760, 1130, 1.35, 0, 1); boat(480, 1060, .75, 3, 0); boat(430, 1190, 1, 9, 0); boat(920, 1040, .7, 5, 0);
});

/* ---------- 34 ---------- */
pic('macaw', 'Macaw in bloom', 'Animals', { ...ramp('bg', ['#fff4d0', '#ffc9a0', '#e88a9a', '#8a5a9c'], 14), ...ramp('r', ['#6e0f22', '#d92b2f', '#ff8a5c'], 18), ...ramp('o', ['#d85a14', '#ffb03a'], 9), ...ramp('y', ['#e0a010', '#fff08a'], 9), ...ramp('g', ['#125030', '#3fae4a', '#c2e85a'], 13), ...ramp('t', ['#0d5a66', '#4fc8c0'], 9), ...ramp('b', ['#131f66', '#2468d8', '#7cc4ff'], 18), ...ramp('v', ['#3a1a6a', '#9a5cd0'], 8), ...ramp('lf', ['#0c3a34', '#2f8052', '#b4d868'], 20), ...ramp('w', ['#d8cfcb', '#ffffff'], 4), ...ramp('k', ['#15131f', '#5a5668'], 5), ...ramp('wd', ['#42261f', '#b07a4c'], 7), ...ramp('p', ['#a01858', '#ff6aa6', '#ffd6e2'], 11), eye: '#ffe25a' }, a => {
  const R = rng(34); skyr(a, 'bg', 14, 0, 1250, 24, .5); a(el(600, 360, 300), 'bg2', { r: 1 }); a(el(600, 360, 215), 'bg0', { r: 1 });
  let L = 0; const lf = (x, y, t, l, w) => { const s = L++ * 3 % 14, d = petal(x, y, t, l, w); a(half(x, y, t, l, w, 1), 'lf' + s); a(half(x, y, t, l, w, -1), 'lf' + (s + 3)); for (let i = 1; i < 6; i++) for (const q of [-1, 1]) a(petal(...xf(x, y, t, [[l * i / 6.500, 0]])[0], t + q * .72, w * 1.05, 12), 'lf' + (s + (q > 0 ? 5 : 1)), { clip: d }); };
  [[1000, 20, 2.55, 380, 84], [1010, 250, 2.95, 300, 66], [0, 0, .75, 340, 80], [-10, 260, .2, 250, 58], [330, -20, 1.45, 210, 50], [0, 1250, -.75, 400, 88], [1000, 1250, -2.4, 420, 90], [1010, 900, 3.35, 280, 62], [-10, 930, -.15, 260, 60], [280, 1260, -1.35, 290, 64], [760, 1260, -1.75, 290, 64], [1010, 640, 2.85, 220, 52]].forEach(q => lf(...q));
  a(limb([[-20, 860], [220, 820], [480, 850], [760, 800], [1020, 820]], 70, 48), 'wd1'); a(limb([[-20, 846], [220, 806], [480, 836], [760, 788], [1020, 808]], 24, 16), 'wd5'); a(limb([[-20, 880], [220, 842], [480, 872], [760, 820], [1020, 836]], 18, 13), 'wd0'); for (let i = 0; i < 8; i++) a(sm(xf(60 + i * 125, 838 + Math.sin(i * 1.4) * 14, -.1, [[-30, 0], [0, -7], [30, 0], [0, 7]])), 'wd' + (2 + i % 5));
  // tail: long feathers, red to blue
  for (let i = 0; i < 9; i++) { const t = 1.42 + (i - 4) * .045, l = 470 - Math.abs(i - 4) * 34, c = i < 3 ? 'b' : i < 6 ? 'r' : 'b'; a(half(560 + (i - 4) * 13, 740, t, l, 25, 1), c + (4 + i)); a(half(560 + (i - 4) * 13, 740, t, l, 25, -1), c + (7 + i)); }
  // body
  const bd = sm([[430, 190], [530, 170], [620, 240], [670, 380], [690, 560], [660, 720], [590, 830], [500, 840], [430, 760], [395, 620], [390, 450], [395, 300]]); a(bd, 'r6');
  for (let r = 14; r >= 0; r--) for (let i = 0; i < 8; i++) { const x = 380 + i * 42 + (r % 2) * 21, y = 250 + r * 40; a(drop(x, y, 1.57, 58, 25), r < 9 ? 'r' + (2 + (r * 5 + i * 3) % 14) : r < 12 ? 'o' + (r * 4 + i * 2) % 9 : 'y' + (r * 3 + i) % 9, { clip: bd }); }
  // wing: rows of coverts, then flight feathers
  for (let i = 0; i < 9; i++) { const t = 1.72 - i * .035, x = 690 - i * 13, y = 520 + i * 16; a(half(x, y, t, 390 - i * 20, 27, 1), 'b' + (i * 2 % 9)); a(half(x, y, t, 390 - i * 20, 27, -1), 'b' + (5 + i * 2 % 9)); }
  const wg = sm([[520, 330], [610, 310], [690, 400], [728, 520], [716, 650], [650, 700], [570, 640], [510, 520], [496, 410]]); a(wg, 'g5');
  const rowsW = [['v', 8], ['b', 18], ['t', 9], ['g', 13], ['g', 13], ['y', 9], ['y', 9], ['o', 9], ['r', 18]]; rowsW.forEach(([c, m], k) => { for (let i = 0; i < 7; i++) a(drop(500 + i * 38 + (k % 2) * 19 + (8 - k) * 3, 600 - k * 38, 1.5, 74, 25), c + (c == 'b' ? 8 + (i * 3 + k) % 10 : (i * 3 + k * 5) % m), { clip: wg }); });
  // head
  const hd = sm([[395, 300], [380, 200], [430, 120], [520, 100], [600, 150], [625, 240], [590, 320], [500, 350], [430, 345]]); a(hd, 'r9'); for (let r = 5; r >= 0; r--) for (let i = 0; i < 7; i++) a(drop(420 + i * 36 + (r % 2) * 18, 110 + r * 38, 1.3, 48, 21), 'r' + (4 + (r * 7 + i * 5) % 14), { clip: hd });
  a(sm([[392, 290], [386, 210], [430, 170], [500, 176], [526, 230], [500, 300], [440, 330]]), 'w3'); for (let i = 0; i < 4; i++) a(limb([[412 + i * 22, 268 + i * 5], [440 + i * 19, 292 - i * 4], [470 + i * 14, 296 - i * 14]], 9, 8), i % 2 ? 'w0' : 'r3');
  a(el(462, 218, 28), 'w1'); a(el(462, 218, 21), 'eye'); a(el(462, 218, 12), 'k0'); a(el(457, 212, 5.500), 'w3');
  const up = sm([[405, 176], [350, 176], [296, 214], [270, 280], [276, 350], [300, 330], [330, 296], [394, 286], [412, 240]]); shade(a, up, [270, 176, 412, 350], ['w3', 'w2', 'w1', 'w0'], 2.2, .1); a(sm([[262, 290], [300, 270], [310, 320], [282, 365], [262, 350]]), 'k2', { clip: up });
  const lo = sm([[396, 290], [340, 300], [320, 340], [350, 372], [400, 360], [416, 320]]); shade(a, lo, [320, 290, 416, 372], ['k4', 'k3', 'k1', 'k0'], 1.2, .1);
  [470, 580].forEach((x, k) => { [-1, 0, 1].forEach(i => a(sm(xf(x + i * 27, 828 - k * 10, 0, [[-12, -28], [12, -28], [15, 14], [0, 42], [-15, 14]])), 'k' + (1 + (i + 1 + k) % 4))); });
  // blossoms
  [[170, 760, 92, 0], [300, 700, 60, .5], [860, 730, 88, .3], [90, 1090, 100, .2], [330, 1060, 78, .7], [880, 1080, 104, .1], [700, 1160, 70, .4], [190, 420, 62, .8], [880, 470, 60, .6], [470, 1190, 66, .9]].forEach(([x, y, r, t], j) => { for (let i = 0; i < 7; i++) { const q = t + i / 7 * TAU; a(half(x, y, q, r, r * .34, 1), 'p' + (2 + (i + j) % 6)); a(half(x, y, q, r, r * .34, -1), 'p' + (5 + (i * 2 + j) % 6)); a(petal(x, y, q, r * .6, r * .1), 'p' + (i + j) % 3); } a(el(x, y, r * .2), 'y' + j % 9); a(el(x, y, r * .1 + 1), 'o' + j % 9); });
});
