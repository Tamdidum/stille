// Harder pictures, part 1. Same rules as art.js; ramp() names a run of shades sea0, sea1, ...
const blend = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
const ramp = (n, stops, k) => Object.fromEntries(Array.from({ length: k }, (_, i) => { const t = k < 2 ? 0 : i / (k - 1) * (stops.length - 1), j = Math.min(stops.length - 2, Math.floor(t)); return [n + i, blend(stops[j], stops[j + 1], t - j)]; }));
const run = (n, k, from = 0) => Array.from({ length: k }, (_, i) => n + (i + from));
const pick1 = (R, list) => list[Math.floor(R() * list.length)];
// shape filled in slices of shade, along direction t
function shade(a, d, [x0, y0, x1, y1], names, t = 1.2, amp = .06, o = {}) {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, L = (Math.abs((x1 - x0) * Math.cos(t)) + Math.abs((y1 - y0) * Math.sin(t))) / 2, V = Math.hypot(x1 - x0, y1 - y0) * .6;
  a(d, names[0], o);
  for (let i = 1; i < names.length; i++) { const u = -L + 2 * L * i / names.length, p = Array.from({ length: 7 }, (_, j) => [u + L * amp * 2 * Math.sin(j * 1.7 + i * 2.1), -V + 2 * V * j / 6]); const q = xf(cx, cy, t, [...p, [L * 1.5, V], [L * 1.5, -V]]); a(open(q.slice(0, 7)) + 'L' + n1(q[7][0]) + ' ' + n1(q[7][1]) + 'L' + n1(q[8][0]) + ' ' + n1(q[8][1]) + 'Z', names[i], { clip: d }); }
}
// ball lit from the upper left, dark edge first
const ball = (a, x, y, rx, ry, names, clip) => names.forEach((c, i) => { const k = 1 - i / names.length; a(el(x - rx * .28 * (1 - k), y - ry * .3 * (1 - k), rx * k, ry * k), c, clip ? { clip } : {}); });
const skyr = (a, name, n, y0, y1, amp, ph) => sky(a, run(name, n), y0, y1, amp, ph);
const boxd = (x, y, w, h) => rect(x, y, w, h);

/* ---------- 11 ---------- */
pic('harbour', 'Harbour row', 'Landscape', { ...ramp('sky', ['#5f8fc4', '#a9cfe4', '#ffe6c4'], 5), cloud: '#fffaf0', ...ramp('hill', ['#8ea7bd', '#3f6473'], 4), red: '#c8412f', redd: '#96291f', ochre: '#e6a532', ochred: '#b87a1f', white: '#f4eee2', whited: '#cfc5b6', green: '#4f8662', greend: '#336148', blue: '#3d6fa5', blued: '#284d7a', rust: '#de7043', rustd: '#a94c28', rose: '#e39a94', rosed: '#bb6d6b', roof: '#4b4450', roof2: '#6d6370', glass: '#ffdf8a', pane: '#2f3e55', plank: '#8d6547', plankd: '#5f4131', ...ramp('sea', ['#5fa3ae', '#17455f'], 5) }, a => {
  const R = rng(31);
  skyr(a, 'sky', 5, 0, 460, 20, .5); a(cloud(180, 120, 80), 'cloud'); a(cloud(760, 90, 100), 'cloud'); a(cloud(500, 210, 55), 'cloud');
  a(under([[-10, 330], [140, 230], [280, 300], [430, 190], [600, 290], [780, 200], [1010, 310]], 700), 'hill0'); a(under([[-10, 390], [180, 320], [380, 380], [560, 310], [760, 370], [1010, 290]], 700), 'hill1'); a(under([[-10, 450], [250, 400], [500, 440], [760, 390], [1010, 420]], 900), 'hill2');
  for (let i = 0; i < 17; i++) a(lump(20 + i * 62, 462 + (i % 3) * 12, 40, 44, 7, i), i % 2 ? 'hill3' : 'green');
  run('sea', 5).forEach((c, i) => a(under(wave(845 + i * 82, 9, i * 2, 2.5)), c));
  const cs = ['red', 'ochre', 'white', 'green', 'rust', 'blue', 'rose'];
  let x = 6; const ws = [150, 134, 146, 138, 144, 132, 142];
  ws.forEach((w, i) => {
    const c = cs[i], h = 250 + [30, 0, 46, 14, 58, 8, 36][i], b = 800, t = b - h, m = x + w / 2, r = 78;
    a(pl([[x, b], [x, t], [m, t - r], [x + w, t], [x + w, b]]), c, { k: Array.from({ length: 9 }, (_, j) => [ln([[x + w * (j + 1) / 10, t - 60], [x + w * (j + 1) / 10, b]]), 'rgba(40,20,30,.16)', 2]) });
    a(pl([[x + w * .72, b], [x + w * .72, t - r * .56], [x + w, t], [x + w, b]]), c + 'd');
    a(pl([[x - 7, t + 8], [m, t - r - 14], [x + w + 7, t + 8], [x + w + 7, t - 10], [m, t - r - 34], [x - 7, t - 10]]), i % 2 ? 'roof' : 'roof2');
    a(rect(m - 6, t - r * .52, 12, 30), 'roof'); a(rect(m - 17, t - 14, 34, 40), i == 2 ? 'whited' : 'white'); a(rect(m - 11, t - 8, 22, 28), 'pane');
    const rows = Math.floor((h - 110) / 62); for (let q = 0; q < rows; q++) for (let j = 0; j < 3; j++) { const X = x + 14 + j * (w - 28) / 3 + 2, Y = t + 44 + q * 60, W0 = (w - 28) / 3 - 6; a(rect(X, Y, W0, 42), i == 2 ? 'whited' : 'white'); a(rect(X + 5, Y + 5, W0 / 2 - 7, 32), (q + j + i) % 3 ? 'pane' : 'glass'); a(rect(X + W0 / 2 + 2, Y + 5, W0 / 2 - 7, 32), (q + j + i) % 3 ? 'pane' : 'glass'); }
    a(rect(m - 24, b - 74, 48, 74), 'plankd'); a(rect(m - 18, b - 68, 17, 68), cs[(i + 3) % 7]); a(rect(m + 1, b - 68, 17, 68), cs[(i + 3) % 7]); x += w + 1;
  });
  a(rect(-10, 798, 1020, 26), 'plank');[...Array(12)].forEach((_, i) => a(rect(i * 88 - 4, 824, 26, 60), i % 2 ? 'plankd' : 'plank'));
  x = 80; ws.forEach((w, i) => { for (let j = 0; j < 5; j++) { const W0 = 62 - j * 7 + R() * 14, X = 78 + i * 141 + (R() - .5) * 24, Y = 900 + j * 38 + (i % 2) * 12; a(sm([[X - W0, Y], [X, Y - 11], [X + W0, Y], [X, Y + 11]]), j % 2 ? cs[i] + 'd' : cs[i]); } });
  const boat = (X, Y, s, c, c2) => { const Q = p => p.map(([u, v]) => [X + u * s, Y + v * s]); a(sm(Q([[-150, 40], [0, 30], [150, 40], [0, 62]])), 'sea4'); a(pl(Q([[-20, -20], [-20, -110], [60, -110], [70, -20]])), 'white'); a(pl(Q([[-32, -108], [-26, -126], [66, -126], [74, -108]])), c2); a(pl(Q([[-8, -92], [18, -92], [18, -58], [-8, -58]])), 'pane'); a(pl(Q([[28, -92], [52, -92], [54, -58], [28, -58]])), 'glass'); a(pl(Q([[-92, -30], [-92, -190], [-80, -190], [-80, -30]])), 'plankd'); a(pl(Q([[-80, -180], [-22, -40], [-80, -40]])), 'rust'); a(pl(Q([[-96, -180], [-140, -44], [-96, -44]])), 'whited'); a(band(Q([[-165, -48], [-80, -24], [30, -20], [120, -26], [160, -52]]), Q([[-128, 34], [-70, 44], [10, 46], [80, 44], [122, 32]])), c); a(band(Q([[-165, -48], [-80, -24], [30, -20], [120, -26], [160, -52]]), Q([[-158, -30], [-78, -6], [30, -2], [118, -8], [152, -34]])), 'white'); a(band(Q([[-141, 6], [-70, 20], [30, 24], [100, 20], [136, 2]]), Q([[-128, 34], [-70, 44], [10, 46], [80, 44], [122, 32]])), c + 'd'); };
  boat(720, 1010, 1, 'blue', 'red'); boat(270, 1120, 1.3, 'red', 'blue');
  [[560, 1190, 70], [820, 1130, 80], [930, 1200, 60], [60, 1010, 60], [500, 1010, 55]].forEach(([X, Y, w]) => a(sm([[X - w, Y], [X, Y - 9], [X + w, Y], [X, Y + 9]]), 'sky3'));
  [[640, 180], [330, 80], [900, 200]].forEach(([X, Y]) => a(sm([[X - 48, Y - 14], [X - 16, Y - 12], [X, Y + 8], [X + 16, Y - 12], [X + 48, Y - 18], [X + 14, Y + 10], [X, Y + 24], [X - 14, Y + 10]]), 'white'));
});

/* ---------- 12 ---------- */
pic('peacock', 'Peacock', 'Animals', { ...ramp('night', ['#2b1d4e', '#5b3576', '#9a5a94'], 5), ...ramp('fan', ['#0c4a4a', '#1f8a6a', '#8fcf6a'], 7), ...ramp('gold', ['#8a4b16', '#e29a2b', '#ffe07a'], 4), ...ramp('eye', ['#0d2a66', '#1f6fc0', '#4fd0d8'], 4), ...ramp('body', ['#12307c', '#1d5fc4', '#5aa9ee'], 6), white: '#fff6e6', beak: '#5a4a52', ...ramp('fl', ['#b0316a', '#ee7f9e', '#ffd0cf'], 4), ...ramp('leaf', ['#23563f', '#79a851'], 3) }, a => {
  sky(a, ['night0', 'night1', 'night2', 'night3', 'night2', 'night1', 'night4', 'night3'], 0, 1250, 30, .2);
  const X = 500, Y = 860;
  const feather = (t, L, W, s) => { a(petal(X, Y, t, L, W), 'fan' + s); a(half(X, Y, t, L, W, 1), 'fan' + (s + 1)); const e = xf(X, Y, t, [[L * .84, 0], [L * .85, 0], [L * .865, 0], [L * .875, 0]]), r = W * .78; a(el(...e[0], r * 1.25, r, t), 'gold' + (1 + s % 3)); a(el(...e[1], r * .93, r * .74, t), 'fan' + (6 - s)); a(el(...e[2], r * .66, r * .52, t), 'eye' + (s % 2 ? 3 : 2)); a(el(...e[3], r * .38, r * .32, t), 'eye0'); };
  for (let i = 0; i < 19; i++) feather(-Math.PI - .12 + i * (Math.PI + .24) / 18, 790 - 0 * i, 56, i % 2 ? 0 : 1);
  for (let i = 0; i < 16; i++) feather(-Math.PI - .02 + (i + .5) * (Math.PI + .04) / 16, 610, 50, i % 2 ? 2 : 3);
  for (let i = 0; i < 13; i++) feather(-Math.PI + .06 + i * (Math.PI - .12) / 12, 445, 44, i % 2 ? 1 : 4);
  for (let i = 0; i < 11; i++) a(petal(X, Y, -Math.PI + i * Math.PI / 10, 300, 34), 'fan' + (2 + i % 4));
  // ground flowers
  a(under([[-10, 1090], [250, 1050], [500, 1080], [760, 1045], [1010, 1090]]), 'leaf0'); a(under([[-10, 1160], [300, 1125], [650, 1165], [1010, 1130]]), 'leaf1');
  // body
  const bd = sm([[505, 470], [560, 500], [575, 570], [548, 660], [600, 760], [630, 890], [590, 1010], [500, 1050], [410, 1010], [372, 890], [402, 760], [470, 660], [478, 580], [455, 540], [458, 490]]);
  shade(a, bd, [372, 470, 630, 1050], ['body5', 'body4', 'body3', 'body2', 'body1', 'body0'], .55, .05);
  for (let r = 0; r < 6; r++) for (let i = -2; i <= 2; i++) a(drop(500 + i * 48 + (r % 2) * 24, 740 + r * 44, 1.57, 52, 22), ['body3', 'eye3', 'body1', 'fan5', 'eye1'][(r * 2 + i + 5) % 5], { clip: bd });
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) a(petal(500 + s * (108 - i * 6), 800 + i * 34, 1.57 + s * .1, 175, 22), ['gold2', 'gold1', 'fan3', 'gold3', 'gold0'][i]);
  a(sm([[470, 500], [505, 482], [540, 500], [530, 522], [500, 526]]), 'white'); a(el(512, 503, 11), 'night0'); a(sm([[458, 540], [505, 540], [512, 556], [470, 560]]), 'white');
  a(sm([[460, 505], [405, 528], [396, 546], [460, 536]]), 'gold1'); a(sm([[462, 524], [408, 540], [418, 552], [462, 540]]), 'beak');
  for (let i = -2; i <= 2; i++) { const t = -1.45 + i * .2; a(limb(xf(515, 478, t, [[0, 0], [50, 2], [92, 0]]), 13, 11), 'body1'); a(el(...xf(515, 478, t, [[104, 0]])[0], 17, 14, t), i % 2 ? 'gold3' : 'eye3'); }
  [470, 530].forEach(x => a(limb([[x, 1035], [x, 1110], [x - 26, 1132]], 16, 13), 'gold0'));
  [[90, 1130, 95], [900, 1130, 100], [280, 1190, 75], [730, 1200, 80]].forEach(([x, y, r], j) => { [-.5, -2.6, .6, 2.5].forEach((t, i) => leafy(a, x, y, t, r * 1.5, r * .36, 'leaf2', 'leaf' + (i % 2))); for (let i = 0; i < 9; i++) a(petal(x, y, i / 9 * TAU + j, r, r * .3), 'fl' + (i % 3 + (j % 2))); a(el(x, y, r * .28), 'gold3', { r: 1 }); a(el(x, y, r * .14), 'gold1'); });
});

/* ---------- 13 ---------- */
pic('reef', 'Coral reef', 'Animals', { ...ramp('sea', ['#9be3e3', '#2a94b8', '#0d3a70'], 8), foam: '#eafff8', ...ramp('cor', ['#8f2350', '#e5476a', '#ff9d8c'], 5), ...ramp('pur', ['#43256e', '#8d56b8', '#d7a6e4'], 5), ...ramp('org', ['#a83c14', '#f0762b', '#ffc061'], 5), ...ramp('grn', ['#1c5a4a', '#4fae72', '#c4e58a'], 5), ...ramp('sand', ['#a5794f', '#ecd09a'], 4), yellow: '#ffdb3d', black: '#1c1c33', white: '#ffffff', ...ramp('blu', ['#1a3fa0', '#57a6f2'], 3) }, a => {
  const R = rng(41); skyr(a, 'sea', 8, 0, 1180, 26, 1.1);
  [[120, 60], [330, 90], [560, 70], [790, 100]].forEach(([x, w], i) => a(pl([[x, -10], [x + w, -10], [x + w * 2.4 + 60, 560 + i * 30], [x + 90 - i * 10, 600]]), i % 2 ? 'sea1' : 'sea0'));
  a(under([[-10, 1000], [200, 960], [450, 1010], [700, 960], [1010, 990]]), 'sand0'); a(under([[-10, 1090], [260, 1060], [520, 1100], [800, 1050], [1010, 1080]]), 'sand2');
  const fan = (x, y, L, t, w, c, d) => { if (d < 0) return; const e = xf(x, y, t, [[L * .5, (R() - .5) * L * .15], [L, 0]]); a(limb([[x, y], ...e], w, w * .72), c[d % c.length]); if (!d) { a(el(...e[1], w * .75), c[c.length - 1], { r: 1 }); return; } for (const s of [-.5, .5]) fan(...e[1], L * .74, t + s * (.8 + R() * .3), w * .72, c, d - 1); };
  fan(190, 1030, 135, -1.57, 46, ['cor3', 'cor2', 'cor1', 'cor4'], 4); fan(850, 1010, 140, -1.5, 48, ['pur3', 'pur2', 'pur1', 'pur4'], 4);
  for (let i = 0; i < 6; i++) { const x = 560 + i * 36, h = 150 + (i * 53 % 110); a(limb([[x, 1070], [x + 6, 1070 - h * .5], [x - 4, 1070 - h]], 40, 44), 'org' + (1 + i % 3)); a(el(x - 4, 1070 - h, 24, 11), 'org4'); a(el(x - 4, 1070 - h, 14, 6.500), 'org0'); }
  for (let i = 0; i < 15; i++) { const t = -2.75 + i * .165; a(petal(400, 1090, t, 175 + (i % 3) * 18, 17), 'grn' + (1 + i % 4)); a(el(...xf(400, 1090, t, [[170 + (i % 3) * 18, 0]])[0], 13), 'pur4', { r: 1 }); }
  a(el(400, 1095, 105, 40), 'cor0');
  const brain = (x, y, r, n) => { const d = sm([[x - r, y], [x - r * .85, y - r * .6], [x, y - r * .95], [x + r * .85, y - r * .6], [x + r, y], [x, y + r * .18]]); a(d, n + 1); for (let i = 0; i < 6; i++) { const u = -r + r * 2 * (i + .5) / 6; a(limb([[x + u, y + r * .2], [x + u * .75 + 14 * Math.sin(i), y - r * .35], [x + u * .4, y - r]], 17, 13), n + (i % 2 ? 3 : 2), { clip: d }); } };
  brain(120, 1140, 130, 'pur'); brain(900, 1140, 130, 'cor'); brain(660, 1170, 90, 'grn');
  const fish = (x, y, s, f, [c, c2, c3, c4]) => { const Q = p => p.map(([u, v]) => [x + u * s * f, y + v * s]); a(sm(Q([[-70, 0], [-128, -52], [-116, 0], [-128, 52]])), c3); a(sm(Q([[-40, -40], [-10, -88], [48, -72], [40, -36]])), c3); a(sm(Q([[-20, 40], [-6, 78], [30, 66], [24, 36]])), c4 || c3); const b = sm(Q([[98, 4], [60, -38], [0, -52], [-55, -28], [-82, 0], [-55, 28], [0, 52], [60, 40]])); a(b, c); a(band(Q([[40, -70], [54, 0], [40, 70]]), Q([[14, -70], [30, 0], [14, 70]])), c2, { clip: b }); a(band(Q([[-16, -70], [-6, 0], [-16, 70]]), Q([[-46, -70], [-34, 0], [-46, 70]])), c2, { clip: b }); a(petal(...Q([[14, 8]])[0], f > 0 ? 2.75 : .39, 44 * s, 15 * s), c4 || c3); a(el(...Q([[66, -8]])[0], 13 * s), 'white'); a(el(...Q([[68, -8]])[0], 7.500 * s), 'black'); };
  fish(300, 560, 1.35, 1, ['org2', 'white', 'org1', 'org3']); fish(690, 400, 1.55, -1, ['yellow', 'blu0', 'blu2', 'org3']); fish(250, 280, 1.05, 1, ['blu1', 'yellow', 'yellow', 'blu2']); fish(560, 680, .9, -1, ['pur3', 'foam', 'pur2', 'pur4']); fish(810, 640, .9, -1, ['cor3', 'white', 'cor1', 'cor4']); fish(90, 440, .75, 1, ['grn3', 'grn1', 'grn2', 'grn4']); fish(500, 180, .8, 1, ['cor4', 'cor1', 'cor2']); fish(860, 170, .8, -1, ['org4', 'org2', 'org1']);
  const sf = (x, y, r, c, c2) => { for (let i = 0; i < 5; i++) { a(petal(x, y, i / 5 * TAU - 1.57, r, r * .3), c); a(petal(x, y, i / 5 * TAU - 1.57, r * .7, r * .12), c2); } a(el(x, y, r * .2), c2); }; sf(520, 1190, 75, 'org2', 'org4'); sf(270, 1200, 55, 'cor2', 'cor4'); sf(790, 1200, 50, 'blu1', 'blu2');
  [[640, 210, 20], [665, 160, 15], [630, 110, 24], [410, 420, 16], [430, 370, 22], [160, 160, 18], [140, 110, 14], [935, 420, 20], [945, 360, 15], [380, 800, 18], [400, 750, 14], [660, 800, 17]].forEach(([x, y, r]) => { a(el(x, y, r), 'foam'); a(el(x + r * .1, y + r * .12, r * .66), 'sea1'); });
});

/* ---------- 14 ---------- */
pic('plant-shelf', 'Plant shelf', 'Still life', { ...ramp('wall', ['#fbe6cf', '#eebf9e'], 4), ...ramp('wood', ['#5f3524', '#c98a55'], 4), ...ramp('g', ['#14433a', '#3f8a55', '#bfdc7c'], 8), ...ramp('blue', ['#1f3f73', '#8fbbe0'], 4), ...ramp('terra', ['#8f3b25', '#ef9a6c'], 4), ...ramp('yel', ['#c97d13', '#ffe08a'], 3), ...ramp('pk', ['#a92c5c', '#f9b4c0'], 4), white: '#fffaf0', grey: '#cbc6c6', dark: '#2f2a3a', soil: '#4a2f2a', teal: '#2f8f8c', teal2: '#86cfc2' }, a => {
  const R = rng(14);
  for (let r = 0; r < 9; r++) for (let c = 0; c < 6; c++) a(rect(c * 200 - (r % 2) * 100 - 10, r * 140 - 10, 200, 142), 'wall' + ((r * 3 + c * 5 + (r * c) % 3) % 4));
  const shelf = y => { a(rect(-10, y, 1020, 34), 'wood3', { k: [[ln([[0, y + 12], [420, y + 14]]), 'rgba(90,50,30,.35)', 3], [ln([[520, y + 20], [990, y + 18]]), 'rgba(90,50,30,.35)', 3]] }); a(rect(-10, y + 34, 1020, 16), 'wood1');[120, 500, 880].forEach(x => a(pl([[x - 13, y + 50], [x + 13, y + 50], [x + 13, y + 72], [x, y + 108], [x - 13, y + 72]]), 'wood0')); };
  [360, 760, 1160].forEach(shelf);
  const pot = (x, y, w, h, n, style) => { const d = pl([[x - w * .5, y - h], [x + w * .5, y - h], [x + w * .38, y], [x - w * .38, y]]); a(d, n[0]); if (style == 1) for (let i = 0; i < 3; i++) a(rect(x - w, y - h * (.72 - i * .25), w * 2, h * .12), n[1 + i % 2], { clip: d }); if (style == 2) for (let i = 0; i < 6; i++) a(pl([[x - w * .5 + i * w / 6, y - h * .15], [x - w * .5 + (i + .5) * w / 6, y - h * .65], [x - w * .5 + (i + 1) * w / 6, y - h * .15]]), n[1 + i % 2], { clip: d }); if (style == 3) for (let i = 0; i < 5; i++) a(el(x - w * .36 + i * w * .18, y - h * (i % 2 ? .3 : .55), w * .07), n[1 + i % 2], { clip: d }); a(pl([[x + w * .24, y - h], [x + w * .5, y - h], [x + w * .38, y], [x + w * .2, y]]), n[2], { clip: d }); a(rect(x - w * .56, y - h * 1.14, w * 1.12, h * .24), n[1]); };
  const mon = (x, y, t, L) => { a(limb([[x, y], xf(x, y, t, [[L * .5, 8]])[0], xf(x, y, t, [[L, 0]])[0]], 14, 11), 'g2'); const [u, v] = xf(x, y, t, [[L, 0]])[0]; for (let i = 0; i < 7; i++) a(petal(u, v, t + (i - 3) * .46, 88 - Math.abs(i - 3) * 9, 23), 'g' + (2 + (i % 2) * 2 + (L > 120 ? 1 : 0))); };
  // top
  [[-2.5, 100], [-.7, 100], [-2, 150], [-1.15, 155], [-1.57, 190]].forEach(([t, L]) => mon(170, 260, t, L)); pot(170, 360, 150, 100, ['white', 'grey', 'blue2'], 2);
  ball(a, 400, 235, 76, 84, ['g1', 'g3', 'g4', 'g5']); for (let i = 0; i < 9; i++) a(el(345 + (i % 3) * 52, 185 + Math.floor(i / 3) * 42, 9), 'yel2'); for (let i = 0; i < 7; i++) a(petal(400, 158, -2.7 + i * .38, 46, 13), 'pk' + (1 + i % 3)); pot(400, 360, 120, 70, ['terra2', 'terra3', 'terra1'], 0);
  for (let i = 0; i < 9; i++) { const t = -1.57 + (i - 4) * .13, L = 190 + (i % 3) * 32; a(half(620, 285, t, L, 20, 1), 'g6'); a(half(620, 285, t, L, 20, -1), 'g' + (2 + i % 3)); } pot(620, 360, 130, 85, ['yel1', 'yel2', 'yel0'], 1);
  for (let i = 0; i < 7; i++) { const p = xf(850, 280, -1.57 + (i - 3) * .3, [[0, 0], [70, 6], [150 + (i % 2) * 34, 0]]); a(limb(p, 12, 11), 'g1'); const [u, v] = p[2]; for (let j = 0; j < 6; j++) a(petal(u, v, j / 6 * TAU, 36, 13), 'pk' + ((i + j) % 2 + (i % 3))); a(el(u, v, 11), 'yel2'); leafy(a, ...p[1], -1.57 + (i - 3) * .3 + (i % 2 ? .7 : -.7), 62, 14, 'g4', 'g3'); } pot(850, 360, 145, 80, ['blue1', 'blue3', 'blue0'], 3);
  // middle: trailing, rosettes, fern, watering can
  pot(150, 760, 150, 95, ['pk2', 'pk3', 'pk1'], 3); for (let i = 0; i < 7; i++) { const x = 90 + i * 20; for (let j = 0; j < 5 + (i * 3 % 4); j++) a(sm([[x - 14 + j * (i - 3) * 5, 672 + j * 30], [x + j * (i - 3) * 5, 658 + j * 30], [x + 14 + j * (i - 3) * 5, 672 + j * 30], [x + j * (i - 3) * 5, 700 + j * 30]]), 'g' + (2 + (i + j) % 5)); } for (let i = 0; i < 9; i++) a(petal(150, 670, -2.9 + i * .33, 82, 20), 'g' + (3 + i % 4));
  for (let r = 4; r > 0; r--) for (let i = 0; i < 8; i++) a(petal(385, 630, (i + r % 2 / 2) / 8 * TAU, r * 25, r * 9.500), ['teal2', 'teal', 'g6', 'pk3', 'teal2'][(r + i % 2) % 5]); a(el(385, 630, 12), 'pk2'); pot(385, 760, 130, 66, ['grey', 'white', 'dark'], 1);
  for (let i = 0; i < 9; i++) { const t = -1.57 + (i - 4) * .32, L = 175 - Math.abs(i - 4) * 10, p = xf(600, 670, t, [[0, 0], [L * .5, (i - 4) * 5], [L, (i - 4) * 16]]); a(limb(p, 11, 10), 'g2'); for (let j = 1; j < 5; j++) for (const s of [-1, 1]) { const q = xf(600, 670, t, [[L * j / 5, (i - 4) * (j < 3 ? 3 * j : 3 * j + 1)]])[0]; a(petal(...q, t + s * 1.15, 40 - j * 3, 11), 'g' + (3 + (i + j) % 4)); } } pot(600, 760, 135, 85, ['teal', 'teal2', 'g0'], 2);
  a(limb([[900, 620], [960, 590], [975, 670], [925, 730]], 20, 18), 'blue0'); a(limb([[820, 730], [745, 650], [720, 600]], 34, 20), 'blue1'); a(sm([[690, 600], [735, 570], [745, 588], [705, 622]]), 'blue3'); const can = pl([[800, 640], [930, 640], [945, 760], [785, 760]]); a(can, 'blue2'); a(rect(780, 680, 180, 18), 'blue3', { clip: can }); a(rect(900, 620, 80, 160), 'blue1', { clip: can }); a(el(865, 640, 66, 16), 'blue0');
  // bottom: cactus, big leaves, books, bulbs
  const cac = [[150, 960, 46, 190, 3], [92, 990, 26, 80, 2], [212, 960, 26, 100, 4]]; a(limb([[150, 1010], [92, 1010]], 34, 34), 'g2'); a(limb([[150, 990], [212, 990]], 34, 34), 'g3'); cac.forEach(([x, y, w, h, c]) => { const d = sm([[x - w, y + h * .5], [x - w, y - h * .3], [x, y - h * .5], [x + w, y - h * .3], [x + w, y + h * .5]]); a(d, 'g' + c); for (let i = 0; i < 2; i++) a(rect(x - w * .55 + i * w * .8, y - h, w * .34, h * 2), 'g' + (c + 2), { clip: d }); a(el(x, y - h * .5, 17, 14), 'pk2', { r: 1 }); }); pot(150, 1160, 165, 95, ['terra1', 'terra3', 'terra0'], 2);
  [['blue1', 56], ['yel1', 42], ['terra2', 60], ['teal', 46], ['pk1', 52], ['wood2', 40]].forEach(([c, w], i) => { const x = 270 + [0, 56, 98, 158, 204, 256][i], h = [220, 190, 240, 205, 228, 180][i]; a(rect(x, 1160 - h, w, h), c); a(rect(x, 1160 - h + 26, w, 14), i % 2 ? 'white' : 'yel2'); a(rect(x, 1130, w, 12), i % 2 ? 'white' : 'yel2'); a(rect(x + w * .3, 1160 - h * .62, w * .4, h * .28), i % 2 ? 'dark' : 'white'); });
  [[-2.75, 150], [-.4, 150], [-2.4, 200], [-.75, 200], [-2, 235], [-1.14, 240], [-1.57, 260]].forEach(([t, L], i) => { const x = 720, y = 1070; a(half(x, y, t, L, 50, 1), 'g' + (4 + i % 2)); a(half(x, y, t, L, 50, -1), 'g' + (1 + i % 2)); for (let j = 1; j < 4; j++) a(petal(...xf(x, y, t, [[L * j / 4.6, 0]])[0], t - .55, L * .16, 9), 'pk3'); }); pot(720, 1160, 160, 100, ['dark', 'yel1', 'soil'], 1);
  for (let i = 0; i < 3; i++) { const x = 870 + i * 48; a(limb([[x, 1090], [x + (i - 1) * 10, 1000], [x + (i - 1) * 16, 930 - (i == 1) * 34]], 13, 11), 'g3'); a(petal(x, 1090, -1.9 + i * .3, 140, 16), 'g5'); const u = x + (i - 1) * 16, v = 935 - (i == 1) * 34; a(petal(u - 4, v + 6, -2, 74, 22), 'terra1'); a(petal(u + 4, v + 6, -1.14, 74, 22), 'terra2'); a(petal(u, v + 10, -1.57, 82, 22), 'terra3'); } pot(918, 1160, 155, 78, ['white', 'blue2', 'grey'], 3);
  a(rect(-10, 1210, 1020, 60), 'wood2');
});

/* ---------- 15 ---------- */
pic('castle', 'Castle in the clouds', 'Fantasy', { ...ramp('sky', ['#3d3a8c', '#a874c8', '#ffc3b8', '#ffeccb'], 9), star: '#fff3a8', ...ramp('st', ['#8a7bb8', '#f7eef8'], 6), ...ramp('rf', ['#1f5c94', '#6fc0e6'], 4), ...ramp('pk', ['#c0447f', '#ffb3cf'], 4), ...ramp('cl', ['#c7a8dc', '#ffffff'], 5), ...ramp('rb', ['#ef5a5a', '#f9a03f'], 2), rb2: '#ffdf55', rb3: '#6fcf8a', rb4: '#54b4ee', rb5: '#9a72dc', gold: '#f5b93a', golds: '#b9791c', glow: '#ffe58a', ...ramp('gr', ['#2f7a62', '#a8dc86'], 4), door: '#7a4460' }, a => {
  const R = rng(15); skyr(a, 'sky', 9, 0, 1250, 26, .3);
  a(el(780, 190, 105), 'star', { r: 1 }); a(el(820, 165, 90), 'sky2');
  for (let i = 0; i < 16; i++) a(star(40 + R() * 920, 30 + R() * 330, 8 + R() * 14), 'star');
  const arc = r => { const p = []; for (let i = 0; i <= 12; i++) p.push([420 - r * Math.cos(i / 12 * Math.PI), 960 - r * 1.05 * Math.sin(i / 12 * Math.PI)]); return p; };['rb0', 'rb1', 'rb2', 'rb3', 'rb4', 'rb5'].forEach((c, i) => a(under(arc(640 - i * 34), 1000), c)); a(under(arc(436), 1000), 'sky5');
  const tower = (x, y, w, h, n, rc) => { shade(a, rect(x - w / 2, y - h, w, h), [x - w / 2, y - h, x + w / 2, y], [`st${n + 2}`, `st${n + 1}`, `st${n}`], 0, .02); for (let i = 0; i < 5; i++) a(rect(x - w * .62 + i * w * .26, y - h - w * .3, w * .17, w * .2), 'st' + (n + 1)); a(rect(x - w * .62, y - h - w * .12, w * 1.24, w * .2), 'st' + (n + 2)); const H = w * 1.9, t = y - h - w * .2; a(pl([[x - w * .56, t], [x, t - H], [x - w * .12, t]]), rc + 3); a(pl([[x - w * .12, t], [x, t - H], [x + w * .26, t]]), rc + 2); a(pl([[x + w * .26, t], [x, t - H], [x + w * .56, t]]), rc + 0); a(band([[x - w * .5, t - w * .22], [x, t - w * .12], [x + w * .5, t - w * .22]], [[x - w * .4, t - w * .5], [x, t - w * .4], [x + w * .4, t - w * .5]]), rc + 1, { clip: pl([[x - w * .56, t], [x, t - H], [x + w * .56, t]]) }); a(rect(x - 5, t - H - 44, 11, 52), 'golds'); a(sm([[x + 5, t - H - 44], [x + 34, t - H - 50], [x + 62, t - H - 34], [x + 34, t - H - 24], [x + 5, t - H - 18]]), 'pk' + (n + 1)); const q = w * .15; for (let j = 0; j < Math.floor(h / 130); j++) { const Y = y - h + w * .5 + j * 110; a('M' + [x - q, Y + q * 2.4].map(n1).join(' ') + `L${n1(x - q)} ${n1(Y)}` + curve([[x - q, Y], [x, Y - q * 1.3], [x + q, Y]], false) + `L${n1(x + q)} ${n1(Y + q * 2.4)}Z`, 'golds'); a(sm([[x - q * .6, Y + q * 2], [x - q * .6, Y], [x, Y - q * .7], [x + q * .6, Y], [x + q * .6, Y + q * 2]]), 'glow'); } };
  tower(330, 900, 92, 330, 0, 'rf'); tower(690, 900, 92, 360, 0, 'rf'); tower(500, 900, 130, 520, 1, 'pk');
  tower(415, 940, 84, 300, 2, 'rf'); tower(590, 940, 84, 280, 2, 'pk'); tower(235, 960, 104, 250, 2, 'pk'); tower(780, 960, 104, 270, 2, 'rf');
  shade(a, rect(235, 800, 545, 190), [235, 800, 780, 990], ['st5', 'st4', 'st3'], .2, .03); for (let i = 0; i < 11; i++) a(rect(240 + i * 50, 772, 32, 34), i % 2 ? 'st4' : 'st5');
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) if ((i * 7 + r * 5) % 4 == 0) a(rect(262 + i * 56, 822 + r * 40, 38, 20), 'st' + (1 + (i + r) % 3));
  const arch = (w, h) => 'M' + `${505 - w} 990L${505 - w} ${990 - h}` + curve([[505 - w, 990 - h], [505, 990 - h - w * 1.1], [505 + w, 990 - h]], false) + `L${505 + w} 990Z`; a(arch(76, 95), 'gold'); a(arch(60, 92), 'door');[0, 1, 2].forEach(i => a(rect(466 + i * 30, 880, 12, 110), 'golds', { clip: arch(60, 92) }));
  [330, 660].forEach(x => { for (let j = 0; j < 2; j++) a(pl([[x + j * 26 - 10, 830], [x + j * 26 + 16, 830], [x + j * 26 + 16, 900], [x + j * 26 + 3, 880], [x + j * 26 - 10, 900]]), j ? 'pk2' : 'rf2'); });
  a(under([[120, 1010], [300, 970], [500, 985], [720, 968], [900, 1015]], 1100), 'gr2'); a(pl([[455, 988], [555, 988], [640, 1090], [380, 1090]]), 'gold');
  for (let i = 0; i < 9; i++) if (i != 4) { const x = 165 + i * 85; a(lump(x, 1000, 34, 34, 7, i), 'gr' + (i % 2 ? 1 : 3)); a(el(x - 8, 994, 9), 'pk3'); a(el(x + 14, 1006, 9), 'pk1'); }
  const cl = (x, y, s, i) => { a(cloud(x + 10, y + 16, s * 1.05), 'cl' + i); a(cloud(x, y, s), 'cl' + (i + 1)); a(cloud(x - s * .2, y + s * .04, s * .6), 'cl' + (i + 2)); };
  [[120, 1080, 130, 0], [880, 1080, 130, 0], [420, 1100, 150, 1], [650, 1110, 130, 0], [240, 1170, 160, 2], [800, 1180, 170, 2], [500, 1220, 170, 1], [60, 1230, 130, 2], [960, 1240, 100, 1]].forEach(q => cl(...q)); cl(130, 480, 75, 1); cl(890, 430, 80, 1); cl(110, 700, 60, 2); cl(920, 660, 60, 2);
  [[230, 330], [140, 270], [640, 260]].forEach(([x, y]) => a(sm([[x - 48, y - 14], [x - 16, y - 12], [x, y + 8], [x + 16, y - 12], [x + 48, y - 18], [x + 14, y + 10], [x, y + 24], [x - 14, y + 10]]), 'cl4'));
});

/* ---------- 16 ---------- */
pic('fox', 'Autumn fox', 'Animals', { ...ramp('mist', ['#fdf0c8', '#f2b872', '#b8693f'], 6), ...ramp('tr', ['#3d2433', '#a0705a'], 4), birch: '#f7ede0', birch2: '#d5c3b3', ...ramp('fx', ['#8a2c14', '#e2621f', '#ffae58'], 8), cream: '#fff3df', cream2: '#ecd0ac', black: '#2a1b26', brown: '#5b2a22', eye: '#f2b42c', ...ramp('lf', ['#a32a20', '#ef7f22', '#ffd14d'], 6), ...ramp('gr', ['#29463a', '#8b9a4a'], 4), berry: '#d8324a', cap: '#c9402f' }, a => {
  const R = rng(16); skyr(a, 'mist', 6, 0, 900, 22, 1); a(el(640, 300, 150), 'mist1', { r: 1 }); a(el(640, 300, 105), 'mist0', { r: 1 });
  [[60, 60, 2], [330, 34, 3], [800, 40, 3], [560, 24, 3], [430, 26, 3]].forEach(([x, w, c]) => a(limb([[x, -20], [x + 6, 400], [x - 6, 900]], w, w * 1.3), 'tr' + c));
  for (const [x, w] of [[190, 70], [905, 84]]) { const d = limb([[x + 10, -20], [x - 4, 400], [x + 6, 930]], w * .85, w * 1.1); a(d, 'birch'); a(rect(x + w * .15, -20, w, 1000), 'birch2', { clip: d }); for (let i = 0; i < 9; i++) a(sm([[x - w * .6 + (i % 3) * w * .4, 50 + i * 96], [x - w * .1 + (i % 3) * w * .4, 40 + i * 96], [x + w * .2 + (i % 3) * w * .3, 54 + i * 96], [x - w * .1 + (i % 3) * w * .4, 68 + i * 96]]), 'black', { clip: d }); }
  a(limb([[190, 250], [300, 170], [420, 150]], 26, 12), 'birch2'); a(limb([[905, 320], [800, 230], [700, 200]], 28, 12), 'birch'); a(limb([[905, 160], [960, 90], [1010, 60]], 22, 12), 'birch2');
  const lf = (x, y, t, L, i) => { a(half(x, y, t, L, L * .32, 1), 'lf' + (i % 5 + 1)); a(half(x, y, t, L, L * .32, -1), 'lf' + (i % 5)); };
  for (let i = 0; i < 34; i++) lf(20 + (i * 137) % 980, 20 + (i * 71) % 170, R() * 6.3, 74 + R() * 34, i);
  [[330, 170], [400, 160], [760, 220], [710, 205], [840, 270], [250, 210]].forEach(([x, y], i) => lf(x, y, 1 + R(), 88, i + 2));
  a(under([[-10, 830], [200, 800], [500, 840], [800, 795], [1010, 825]]), 'gr1'); a(under([[-10, 920], [260, 880], [560, 930], [1010, 885]]), 'gr2');
  // tail
  const tail = sm([[640, 1080], [760, 1090], [900, 1020], [930, 880], [880, 760], [820, 720], [830, 800], [800, 880], [720, 930], [640, 960]]); shade(a, tail, [640, 720, 930, 1090], ['fx7', 'fx6', 'fx5', 'fx4', 'fx3'], .5, .1); a(sm([[790, 700], [850, 700], [920, 800], [935, 860], [880, 850], [850, 870], [835, 820], [800, 830], [826, 760]]), 'cream');
  // body
  const bd = sm([[500, 640], [600, 700], [660, 840], [690, 1000], [660, 1110], [500, 1130], [350, 1110], [340, 960], [370, 800], [420, 690]]); shade(a, bd, [340, 640, 690, 1130], ['fx6', 'fx5', 'fx4', 'fx3', 'fx2'], .4, .06);
  a(sm([[450, 700], [560, 700], [580, 800], [560, 900], [500, 1010], [440, 900], [420, 800]]), 'cream2');[[440, 760, 1.9], [560, 760, 1.25], [470, 800, 1.75], [535, 800, 1.4], [500, 830, 1.57], [450, 720, 1.8], [550, 720, 1.35], [500, 740, 1.57]].forEach(([x, y, t]) => a(petal(x, y, t, 130, 30), 'cream'));
  a(sm([[610, 900], [690, 960], [700, 1080], [640, 1130], [560, 1120], [560, 1000]]), 'fx4'); a(sm([[640, 960], [690, 1000], [690, 1090], [640, 1110]]), 'fx2');
  for (const [x, s] of [[440, -1], [530, 1]]) { a(limb([[x, 900], [x + s * 4, 1010], [x + s * 2, 1110]], 70, 54), s < 0 ? 'fx5' : 'fx3'); a(limb([[x + s * 3, 1030], [x + s * 2, 1120]], 56, 52), 'black'); a(el(x + s * 4, 1128, 42, 22), 'brown'); }
  // head
  for (const s of [-1, 1]) { const Q = p => p.map(([u, v]) => [500 + s * u, v]); a(pl(Q([[60, 480], [180, 300], [195, 540]])), s < 0 ? 'fx5' : 'fx2'); a(pl(Q([[88, 476], [170, 345], [178, 520]])), 'brown'); a(pl(Q([[148, 345], [180, 300], [188, 372]])), 'black'); a(pl(Q([[0, 440], [60, 465], [60, 560], [0, 600]])), s < 0 ? 'fx6' : 'fx4'); a(pl(Q([[60, 465], [190, 530], [120, 580], [60, 560]])), s < 0 ? 'fx5' : 'fx3'); a(pl(Q([[190, 530], [215, 610], [120, 580]])), s < 0 ? 'fx7' : 'fx4'); a(pl(Q([[215, 610], [140, 690], [60, 720], [40, 640], [120, 580]])), s < 0 ? 'cream' : 'cream2'); a(pl(Q([[0, 600], [60, 560], [120, 580], [40, 640], [46, 720], [0, 735]])), s < 0 ? 'fx5' : 'fx3'); a(pl(Q([[60, 720], [46, 700], [0, 725], [0, 775], [40, 752]])), s < 0 ? 'cream' : 'cream2'); a(sm(Q([[62, 592], [92, 570], [122, 582], [96, 606]])), 'black'); a(el(500 + s * 92, 588, 12), 'eye'); a(pl(Q([[0, 440], [22, 470], [0, 560]])), 'fx7'); }
  a(sm([[466, 716], [500, 706], [534, 716], [516, 742], [500, 750], [484, 742]]), 'black');
  // ground
  a(under([[-10, 1130], [250, 1095], [520, 1150], [800, 1100], [1010, 1120]]), 'gr0');
  for (const [x, y, s] of [[130, 1090, 1], [225, 1130, .65], [890, 1120, .85]]) { a(limb([[x, y], [x, y + 90 * s]], 40 * s, 50 * s), 'cream2'); const d = sm([[x - 78 * s, y + 6 * s], [x - 55 * s, y - 50 * s], [x, y - 74 * s], [x + 55 * s, y - 50 * s], [x + 78 * s, y + 6 * s], [x, y + 20 * s]]); a(d, 'cap', { r: 1 });[[-35, -22, 14], [8, -48, 13], [38, -14, 15], [0, -6, 11]].forEach(([u, v, r]) => a(el(x + u * s, y + v * s, r * s), 'cream', { clip: d })); }
  for (let i = 0; i < 30; i++) lf((i * 173) % 1000, 1150 + (i * 47) % 100, R() * 6.3, 70 + R() * 30, i + 1);
  [[330, 1160], [350, 1185], [312, 1186]].forEach(([x, y]) => a(el(x, y, 17), 'berry', { r: 1 })); lf(150, 500, 1, 80, 3); lf(300, 620, 2, 74, 1); lf(740, 480, .4, 78, 4); lf(780, 640, 1.8, 70, 2);
});

/* ---------- 17 ---------- */
pic('turtle', 'Sea turtle', 'Animals', { ...ramp('sea', ['#c9f2e0', '#35a7b5', '#0c3f6c'], 9), ...ramp('sh', ['#4a2616', '#a8622a', '#f2c063'], 7), rim: '#3a2230', ...ramp('sk', ['#1e5245', '#6fae6a', '#dceba0'], 7), line: '#f6f0cf', black: '#182030', ...ramp('kelp', ['#17503f', '#7fae3f'], 4), ...ramp('fs', ['#f2603a', '#ffd25a'], 3), pink: '#f58ca0', bub: '#effffa' }, a => {
  const R = rng(17); sky(a, ['sea0', 'sea1', 'sea2', 'sea3', 'sea4', 'sea5', 'sea6', 'sea7', 'sea8'], 0, 1250, 34, .9);
  for (let i = 0; i < 5; i++) a(pl([[100 + i * 170, -10], [170 + i * 170, -10], [60 + i * 210, 520 + i * 20], [-60 + i * 200, 560]]), i % 2 ? 'sea1' : 'sea0');
  const T = -.95, C = [520, 600], Q = p => xf(C[0], C[1], T, p);
  const flip = (p, n, seed) => { const d = sm(Q(p)); a(d, 'line'); const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = 40; let k = seed; for (let y = y0, r = 0; y < y1 + s; y += s * .86, r++) for (let x = x0 - s + (r % 2) * s / 2; x < x1 + s; x += s, k += 3) { const c = Q([[x, y]])[0]; a(pl(Array.from({ length: 6 }, (_, i) => [c[0] + 21 * Math.cos(T + .52 + i * TAU / 6), c[1] + 21 * Math.sin(T + .52 + i * TAU / 6)])), 'sk' + (k * 5 % n), { clip: d }); } };
  flip([[150, -170], [230, -260], [230, -370], [150, -470], [20, -520], [50, -430], [60, -330], [70, -220]], 5, 1); flip([[150, 170], [230, 260], [240, 370], [170, 480], [40, 530], [60, 430], [70, 330], [70, 220]], 5, 2);
  flip([[-200, -130], [-260, -230], [-370, -260], [-330, -180], [-270, -90]], 6, 3); flip([[-200, 130], [-260, 230], [-370, 260], [-330, 180], [-270, 90]], 6, 4);
  flip([[230, -70], [330, -78], [420, -66], [465, 0], [420, 66], [330, 78], [230, 70]], 7, 5); a(sm(Q([[-280, -20], [-350, 0], [-280, 20]])), 'sk2');
  for (const s of [-1, 1]) { a(el(...Q([[392, s * 52]])[0], 21, 17, T), 'line'); a(el(...Q([[396, s * 54]])[0], 11), 'black'); } a(sm(Q([[440, -24], [478, 0], [440, 24]])), 'sh4');
  const E = (r, s = 1) => sm(Q(Array.from({ length: 16 }, (_, i) => [290 * r * Math.cos(i * TAU / 16) + 6, 225 * r * s * Math.sin(i * TAU / 16)]))); a(E(1.06), 'rim');
  const n = 22; for (let i = 0; i < n; i++) { const g = (k, r) => { const t = k / n * TAU; return [290 * r * Math.cos(t) + 6, 225 * r * Math.sin(t)]; }; a(pl(Q([g(i + .06, 1.02), g(i + .5, 1.03), g(i + .94, 1.02), g(i + .94, .85), g(i + .5, .86), g(i + .06, .85)])), 'sh' + (2 + i * 3 % 5)); }
  const inner = E(.82); a(inner, 'rim'); const hexa = (x, y, r, k) => { [1, .74, .5, .26].forEach((q, j) => a(pl(Q(Array.from({ length: 6 }, (_, i) => [x + r * q * Math.cos(i * TAU / 6), y + r * q * .96 * Math.sin(i * TAU / 6)]))), 'sh' + Math.min(6, 1 + j + k % 3 + (j > 1 ? 1 : 0)), { clip: inner })); };
  for (let i = -2; i <= 2; i++) hexa(i * 100 + 6, 0, 56, i + 4); for (const s of [-1, 1]) { for (let i = -2; i < 2; i++) hexa(i * 100 + 56, s * 98, 58, i + 5); for (let i = -1; i <= 1; i++) hexa(i * 104 + 6, s * 190, 58, i + 3); }
  for (let i = 0; i < 9; i++) { const x = [30, 80, 140, 200, 780, 840, 890, 940, 985][i], h = 260 + (i * 97 % 220); const p = [[x, 1270], [x + 26, 1270 - h * .35], [x - 22, 1270 - h * .7], [x + 14, 1270 - h]]; a(limb(p, 26, 12), 'kelp' + (i % 3)); for (let j = 1; j < 6; j++) a(petal(x + 20 * Math.sin(j * 1.6), 1270 - h * j / 6, j % 2 ? -.6 : -2.5, 66, 13), 'kelp' + (1 + (i + j) % 3)); }
  const fi = (x, y, s, f, i) => { a(pl([[x - 34 * s * f, y], [x - 70 * s * f, y - 26 * s], [x - 70 * s * f, y + 26 * s]]), 'fs' + ((i + 1) % 3)); const b = sm([[x + 52 * s * f, y], [x + 10 * s * f, y - 27 * s], [x - 44 * s * f, y], [x + 10 * s * f, y + 27 * s]]); a(b, 'fs' + i % 3); a(rect(x - 12 * s, y - 40 * s, 18 * s, 80 * s), 'pink', { clip: b }); a(el(x + 28 * s * f, y - 6 * s, 7), 'black'); };
  [[180, 170, 1, 1], [290, 230, .9, 1], [130, 270, .8, 1], [820, 950, 1.1, -1], [700, 1020, 1, -1], [860, 1060, .9, -1], [380, 1130, 1, 1], [500, 1170, .9, 1], [300, 1040, .8, 1]].forEach((q, i) => fi(...q, i));
  for (let i = 0; i < 12; i++) { const x = 640 + (i * 83 % 330), y = 60 + i * 31 % 210, r = 11 + i * 7 % 14; a(el(x, y, r), 'bub'); a(el(x + 2, y + 2, r * .62), 'sea2'); }
});

/* ---------- 18 ---------- */
pic('patisserie', 'Cake shop', 'Still life', { ...ramp('aw', ['#c23a5b', '#f59db0'], 3), white: '#fffaf2', cream: '#ffeccb', ...ramp('wall', ['#a9dcd3', '#4f9c98'], 4), ...ramp('wood', ['#6a3a2a', '#d79a64'], 3), ...ramp('cho', ['#3a1c1c', '#a35f3c'], 4), ...ramp('str', ['#a31f35', '#ff8f8a'], 4), ...ramp('lem', ['#e39a1c', '#fff0a0'], 4), ...ramp('mint', ['#3f9c79', '#c5efcf'], 4), ...ramp('lav', ['#6b4fa8', '#dcc7f5'], 4), ...ramp('blu', ['#33588f', '#a5d1ee'], 4), ...ramp('pk', ['#e0648f', '#ffd6df'], 4), glass: '#e6f7f4', gold: '#d9a036' }, a => {
  const R = rng(18);
  for (let i = 0; i < 11; i++) a(rect(i * 100 - 60, -10, 101, 1280), 'wall' + (i * 3 % 4));
  for (let i = 0; i < 10; i++) { const c = ['aw0', 'white', 'aw1', 'cream', 'aw2'][i % 5]; a('M' + `${i * 101 - 5} -10L${i * 101 + 97} -10L${i * 101 + 97} 130` + curve([[i * 101 + 97, 130], [i * 101 + 46, 182], [i * 101 - 5, 130]], false) + 'Z', c); }
  a(rect(-10, 112, 1020, 16), 'gold');
  [470, 800, 1120].forEach(y => { a(rect(20, y, 960, 28), 'wood2'); a(rect(20, y + 28, 960, 14), 'wood0'); });
  const stand = (x, y, w, c) => { a(pl([[x - 14, y - 60], [x + 14, y - 60], [x + 22, y - 8], [x + 60, y], [x - 60, y], [x - 22, y - 8]]), c + 1); a(el(x, y - 62, w, 17), c + 3); a(el(x, y - 66, w * .92, 11), c + 2); };
  const layer = (x, y, w, h, c) => { const d = rect(x - w, y - h, w * 2, h); a(d, c[0]); a(rect(x - w, y - h * .62, w * 2, h * .2), c[1], { clip: d }); a(rect(x + w * .5, y - h, w * .5, h), c[3] || c[1], { clip: d }); const n = 6; for (let i = 0; i < n; i++) a(sm([[x - w + i * 2 * w / n, y - h - 6], [x - w + (i + 1) * 2 * w / n, y - h - 6], [x - w + (i + .92) * 2 * w / n, y - h + 10 + (i * 7 % 3) * 9], [x - w + (i + .5) * 2 * w / n, y - h + 22 + (i * 7 % 3) * 9], [x - w + (i + .08) * 2 * w / n, y - h + 10 + (i * 7 % 3) * 9]]), c[2]); a(el(x, y - h - 4, w * 1.01, 14), c[2]); };
  const berry = (x, y, r, c) => { a(sm([[x - r, y - r * .5], [x, y - r * .9], [x + r, y - r * .5], [x, y + r * 1.1]]), c, { k: [[`M${n1(x - r * .3)} ${n1(y)}L${n1(x - r * .3)} ${n1(y + 2)}M${n1(x + r * .3)} ${n1(y - r * .1)}L${n1(x + r * .3)} ${n1(y - r * .1 + 2)}`, '#ffe9a0', 4]] }); a(petal(x, y - r * .7, -2.5, r * .9, r * .28), 'mint0'); a(petal(x, y - r * .7, -.6, r * .9, r * .28), 'mint1'); };
  // tiered cake
  stand(200, 470, 150, 'blu'); layer(200, 402, 118, 70, ['pk2', 'pk1', 'white', 'pk1']); layer(200, 322, 82, 58, ['lem2', 'lem1', 'str3', 'lem1']); layer(200, 256, 48, 44, ['mint2', 'mint1', 'white', 'mint1']); berry(200, 192, 24, 'str1');[110, 155, 245, 290].forEach((x, i) => a(el(x, 322, 15), i % 2 ? 'str2' : 'lav1', { r: 1 }));
  // macaron tower
  stand(500, 470, 140, 'lav'); [[4, 390], [3, 334], [2, 278], [1, 222]].forEach(([n, y], r) => { for (let i = 0; i < n; i++) { const x = 500 + (i - (n - 1) / 2) * 68, c = ['pk', 'mint', 'lem', 'lav', 'blu', 'str'][(i * 2 + r) % 6]; a(sm([[x - 32, y - 6], [x - 26, y - 25], [x, y - 32], [x + 26, y - 25], [x + 32, y - 6]]), c + 2); a(el(x, y - 3, 29, 9), 'cream'); a(sm([[x - 32, y], [x + 32, y], [x + 25, y + 15], [x, y + 18], [x - 25, y + 15]]), c + 1); } });
  // chocolate drip cake
  stand(800, 470, 150, 'mint'); layer(800, 402, 116, 130, ['cho3', 'cream', 'cho1', 'cho2']); for (let i = 0; i < 5; i++) { a(lump(716 + i * 42, 254, 20, 17, 6, i), i % 2 ? 'white' : 'pk3'); if (i % 2 == 0) berry(716 + i * 42, 226, 18, 'str' + (i / 2)); }
  // cupcakes
  for (let i = 0; i < 5; i++) { const x = 115 + i * 192, c = ['str', 'lav', 'mint', 'pk', 'blu'][i], w = ['lem', 'pk', 'cho', 'blu', 'str'][i]; const d = pl([[x - 62, 712], [x + 62, 712], [x + 46, 800], [x - 46, 800]]); a(d, w + 1); for (let j = 0; j < 4; j++) a(pl([[x - 52 + j * 30, 700], [x - 36 + j * 30, 700], [x - 30 + j * 24 - 4, 810], [x - 42 + j * 24 - 2, 810]]), w + 3, { clip: d }); [[76, 704, 27], [62, 672, 25], [44, 640, 22], [25, 612, 20]].forEach(([r, y, h], j) => a(sm([[x - r, y], [x - r * .8, y - h * .8], [x + r * .7, y - h], [x + r, y - 4], [x + r * .7, y + h * .5], [x - r * .7, y + h * .6]]), c + (3 - j % 3))); for (let j = 0; j < 6; j++) a(petal(x - 48 + j * 19, 694 - (j * 23 % 50), j, 19, 6.500), ['lem1', 'white', 'blu1', 'pk0'][j % 4]); if (i % 2) a(el(x, 582, 17), 'str0', { r: 1 }); else a(star(x, 578, 18), 'gold'); }
  // hanging sign garland
  for (let i = 0; i < 9; i++) { const x = 60 + i * 110; a(pl([[x - 34, 530], [x + 34, 530], [x, 586]]), ['pk1', 'lem2', 'blu2', 'mint2', 'lav2'][i % 5]); }
  // doughnuts, jars, loaf slices
  const nut = (x, y, r, c, s) => { a(el(x, y + 7, r, r * .92), 'cho3'); a(lump(x, y, r * .82, r * .76, 9, 0, 1.14), c + 2); for (let i = 0; i < 9; i++) { const t = i / 9 * TAU; a(petal(x + r * .6 * Math.cos(t), y + r * .56 * Math.sin(t), t * 2.3, 20, 6.500), s[i % s.length]); } a(el(x, y, r * .3, r * .27), 'cho2'); a(el(x + 2, y + 5, r * .22, r * .18), 'wall3'); };
  nut(110, 1040, 78, 'pk', ['white', 'blu1', 'lem2']); nut(265, 1040, 78, 'cho', ['pk2', 'lem2', 'mint2']); nut(188, 915, 78, 'lav', ['white', 'lem1', 'pk0']);
  [[420, 'str'], [540, 'lem'], [660, 'mint']].forEach(([x, c], q) => { a(rect(x - 50, 905, 100, 215), 'glass'); for (let r = 0; r < 5; r++) for (let i = 0; i < 3; i++) a(el(x - 32 + i * 32, 1098 - r * 33, 16, 16), [c + (1 + (i + r) % 3), 'white', c + 0][(i + r * 2) % 3], { r: 1 }); a(rect(x - 56, 878, 112, 32), 'wood1'); a(el(x, 872, 17, 13), 'gold'); });
  // roll cake
  a(rect(745, 1096, 240, 24), 'white'); [[930, 0], [865, 1]].forEach(([x], j) => { a(el(x, 1018, 78, 80), j ? 'str2' : 'str1'); }); [['str3', 76], ['cream', 62], ['pk1', 49], ['cream', 36], ['pk0', 23], ['cream', 12]].forEach(([c, r]) => a(el(812, 1020, r, r * 1.03), c)); berry(905, 938, 24, 'str0'); berry(860, 926, 22, 'str2');
  a(rect(-10, 1162, 1020, 100), 'wood1'); for (let i = 0; i < 8; i++) a(rect(20 + i * 124, 1180, 104, 60), i % 2 ? 'aw1' : 'cream');
});

/* ---------- 19 ---------- */
pic('hummingbird', 'Hummingbird', 'Animals', { ...ramp('bg', ['#fff2d4', '#ffd0a8', '#e58f8f'], 6), ...ramp('hib', ['#9c1340', '#f0466c', '#ffb29c'], 8), ...ramp('yl', ['#d9851a', '#fff09c'], 3), ...ramp('lf', ['#0f4640', '#3f9a5e', '#c8e27a'], 8), ...ramp('wg', ['#1c2f6b', '#3f8ad0', '#a9e4ea'], 8), ...ramp('th', ['#7d1258', '#f04a8c'], 4), ...ramp('bd', ['#0d5c56', '#38c08c', '#c9f09c'], 6), white: '#fffdf4', grey: '#d9cfc8', black: '#1d1a2c' }, a => {
  const R = rng(19); skyr(a, 'bg', 6, 0, 1250, 36, 2); a(el(420, 400, 310), 'bg1', { r: 1 }); a(el(420, 400, 230), 'bg0', { r: 1 });
  const big = (x, y, t, L, W, s) => { const d = petal(x, y, t, L, W); a(half(x, y, t, L, W, 1), 'lf' + s); a(half(x, y, t, L, W, -1), 'lf' + (s + 2)); for (let i = 1; i < 6; i++) for (const q of [-1, 1]) a(petal(...xf(x, y, t, [[L * i / 6.600, 0]])[0], t + q * .7, W * 1.05, 11), 'lf' + (q < 0 ? s + 1 : s + 3), { clip: d }); };
  [[1000, 60, 2.6, 360, 80, 1], [1000, 330, 2.9, 300, 70, 3], [0, 80, .5, 300, 70, 2], [0, 760, -.25, 300, 74, 1], [0, 1250, -.6, 420, 92, 3], [420, 1250, -1.35, 380, 84, 0], [1000, 1250, -2.3, 330, 80, 2], [1000, 760, 3.4, 250, 62, 4]].forEach(q => big(...q));
  const flower = (x, y, r, t0, s) => { for (let i = 0; i < 5; i++) { const t = t0 + i / 5 * TAU, Q = p => xf(x, y, t, p.map(([u, v]) => [u * r, v * r])); const d = sm(Q([[.05, -.05], [.45, -.42], [.85, -.45], [1, -.2], [.96, .06], [1, .28], [.8, .46], [.45, .4], [.05, .05]])); shade(a, d, [x + r * (.5 * Math.cos(t) - .5), y + r * (.5 * Math.sin(t) - .5), x + r * (.5 * Math.cos(t) + .5), y + r * (.5 * Math.sin(t) + .5)], ['hib' + s, 'hib' + (s + 1), 'hib' + (s + 3), 'hib' + (s + 4)], t, .05); [-.32, 0, .32].forEach(q => a(petal(x, y, t + q, r * .78, r * .045), 'hib' + s, { clip: d })); } a(el(x, y, r * .2), 'hib0'); const e = xf(x, y, t0 + .6, [[r * .4, 10], [r * .85, -14]]); a(limb([[x, y], ...e], 15, 12), 'yl2'); for (let i = 0; i < 8; i++) { const q = xf(x, y, t0 + .6, [[r * (.52 + i * .05), (i % 2 ? 17 : -21)]])[0]; a(el(...q, 9), 'yl' + i % 2); } };
  flower(770, 860, 215, .3, 2); flower(330, 1040, 190, 1, 0); flower(890, 540, 135, 2.2, 3);
  // stems and buds
  [[620, 1110, -1.1], [560, 1190, -.6]].forEach(([x, y, t]) => { a(petal(x, y, t, 120, 30), 'hib3'); a(petal(x, y, t + .16, 104, 18), 'hib5'); a(petal(x, y, t - .5, 60, 14), 'lf3'); a(petal(x, y, t + .5, 60, 14), 'lf5'); });
  // bird: faces right and down to the flower
  const T = .42, P = (u, v) => xf(430, 520, T, [[u, v]])[0], Q = p => p.map(q => P(...q));
  for (let i = 0; i < 7; i++) a(petal(...P(-150, 10), T + Math.PI + (i - 3) * .13, 235 - Math.abs(i - 3) * 16, 19), i % 2 ? 'bd1' : 'wg' + (1 + i % 3));
  const wing = (bx, by, t0, dt, n, L, s) => { for (let i = 0; i < n; i++) a(petal(...P(bx - i * 5, by), T + t0 + i * dt, L * (1 - i * .055), 23), 'wg' + ((s + i) % 5)); for (let i = 0; i < n - 1; i++) a(petal(...P(bx - i * 5, by), T + t0 + .04 + i * dt, L * (.56 - i * .03), 20), 'wg' + (4 + (i + s) % 4)); for (let i = 0; i < n - 3; i++) a(petal(...P(bx - i * 5, by), T + t0 + .08 + i * dt * 1.3, L * .3, 17), 'bd' + (2 + i % 4)); };
  wing(30, -30, -1.35, -.17, 10, 400, 1);
  const bd = sm(Q([[150, -62], [110, -78], [60, -62], [0, -72], [-90, -50], [-170, -8], [-160, 20], [-80, 52], [20, 62], [90, 42], [150, 20], [175, -20]])); shade(a, bd, [270, 380, 610, 640], ['bd4', 'bd3', 'bd2', 'bd1', 'bd0'], T + 1.57, .08);
  const belly = sm(Q([[90, 30], [20, 10], [-70, 14], [-150, 14], [-80, 52], [20, 64]])); a(belly, 'white'); a(sm(Q([[60, 60], [-20, 40], [-130, 24], [-60, 60], [20, 70]])), 'grey', { clip: belly });
  for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) a(drop(...P(150 - r * 24 - (i % 2) * 8, -12 + i * 14 + r * 3), T + Math.PI, 38, 13), 'th' + ((r + i) % 4), { clip: bd });
  wing(0, -40, -2.02, -.15, 9, 350, 0);
  a(limb(Q([[165, -32], [260, -34], [372, -22]]), 15, 11), 'black'); a(sm(Q([[150, -56], [170, -34], [150, -14], [118, -30]])), 'bd0'); a(el(...P(134, -40), 15), 'black'); a(el(...P(138, -45), 7), 'white');
  [[80, 330], [600, 130], [690, 220], [120, 640], [560, 80], [960, 200]].forEach(([x, y], i) => { for (let j = 0; j < 5; j++) a(petal(x, y, j / 5 * TAU + i, 33, 13), i % 2 ? 'yl2' : 'hib7'); a(el(x, y, 9.500), 'yl0'); });
});

/* ---------- 20 ---------- */
pic('lighthouse', 'Storm light', 'Landscape', { ...ramp('sky', ['#1d2340', '#55608e', '#c99aa0', '#ffd49a'], 8), beam: '#fff0b0', beam2: '#f0cf8c', ...ramp('cl', ['#2f3558', '#8f8fb4'], 4), red: '#d23c3a', redd: '#94232f', redl: '#ef6a55', white: '#fff8ec', whited: '#c9c4d2', whitem: '#e6dfe3', iron: '#29263a', glow: '#ffe04f', ...ramp('sea', ['#0f2c4e', '#1f6a86', '#7cc6c0'], 9), foam: '#f2fffb', foam2: '#c5e6e3', ...ramp('rk', ['#231f33', '#7d6e7c'], 5), brick: '#e8b06a', roof: '#7a3040' }, a => {
  const R = rng(20); skyr(a, 'sky', 8, 0, 760, 30, 1.5);
  a(pl([[600, 262], [-20, 60], [-20, 200], [600, 285]]), 'beam'); a(pl([[600, 285], [-20, 200], [-20, 330], [600, 306]]), 'beam2'); a(pl([[700, 262], [1020, 150], [1020, 250], [700, 285]]), 'beam'); a(pl([[700, 285], [1020, 250], [1020, 350], [700, 306]]), 'beam2');
  [[170, 80, 120, 1], [420, 110, 95, 2], [850, 80, 120, 1], [90, 420, 105, 2], [330, 480, 80, 3], [900, 460, 95, 2]].forEach(([x, y, s, c]) => { a(cloud(x + 14, y + 18, s * 1.1), 'cl' + (c - 1)); a(cloud(x, y, s), 'cl' + c); });
  for (let i = 0; i < 26; i++) { const x = (i * 197) % 1000, y = 130 + (i * 89) % 470; a(limb([[x, y], [x - 18, y + 58]], 11, 11), i % 2 ? 'sky5' : 'cl3'); }
  // distant sea
  [0, 1, 2].forEach(i => a(under(wave(690 + i * 45, 14, i * 2 + 1, 3)), 'sea' + (1 + i)));
  // rock
  a(pl([[430, 960], [470, 840], [540, 800], [600, 745], [720, 740], [790, 790], [880, 820], [960, 930], [1020, 980], [1020, 1100], [400, 1100]]), 'rk1');
  [[[430, 960], [470, 840], [540, 800], [560, 900], [500, 980]], [[540, 800], [600, 745], [650, 820], [560, 900]], [[600, 745], [720, 740], [720, 830], [650, 820]], [[720, 740], [790, 790], [800, 880], [720, 830]], [[790, 790], [880, 820], [890, 920], [800, 880]], [[880, 820], [960, 930], [890, 920]], [[560, 900], [650, 820], [720, 830], [700, 940], [600, 980]], [[720, 830], [800, 880], [820, 970], [700, 940]], [[800, 880], [890, 920], [930, 1010], [820, 970]], [[500, 980], [560, 900], [600, 980], [560, 1060]], [[890, 920], [960, 930], [1020, 980], [930, 1010]]].forEach((p, i) => a(pl(p), 'rk' + [3, 4, 3, 2, 1, 0, 2, 1, 0, 2, 1][i]));
  // cottage
  a(rect(760, 700, 130, 92), 'white'); a(rect(850, 700, 40, 92), 'whited'); a(pl([[745, 704], [785, 640], [875, 640], [905, 704]]), 'roof'); a(rect(840, 618, 22, 40), 'brick'); a(rect(780, 726, 26, 28), 'glow'); a(rect(820, 730, 24, 62), 'redd');
  // tower
  const tw = pl([[604, 350], [696, 350], [724, 770], [576, 770]]); a(tw, 'white'); for (let i = 0; i < 6; i++) { const y = 350 + i * 70, c = i % 2 ? ['white', 'whitem', 'whited'] : ['redl', 'red', 'redd'];[[500, 130], [630, 46], [676, 100]].forEach(([x, w], j) => a(rect(x, y, w, 71), c[j], { clip: tw })); } [420, 560, 700].forEach((y, i) => { a(rect(636, y, 28, 40), 'iron'); a(rect(642, y + 6, 16, 28), 'glow'); });
  a(rect(584, 332, 132, 24), 'iron'); for (let i = 0; i < 6; i++) a(rect(588 + i * 23, 304, 10, 30), 'iron'); a(rect(584, 296, 132, 12), 'whited'); a(rect(612, 234, 76, 64), 'glow'); a(el(650, 266, 22), 'white', { r: 1 }); a(rect(606, 228, 13, 72), 'iron'); a(rect(681, 228, 13, 72), 'iron'); a(sm([[596, 232], [616, 190], [650, 172], [684, 190], [704, 232]]), 'red'); a(sm([[655, 176], [684, 190], [704, 232], [668, 232]]), 'redd'); a(el(650, 166, 13), 'iron');
  // waves with curling crests
  const w = (y, h, c, n, ph) => { const p = []; for (let i = 0; i <= n * 4; i++) { const t = i / 4; p.push([-60 + 1120 * t / n, y - h * Math.pow(.5 + .5 * Math.sin((t + ph) * TAU), 1.600)]); } a(under(p), 'sea' + c); a(band(p.map(([x, v]) => [x, v]), p.map(([x, v], i) => [x, v + 13 + 13 * Math.sin(i * 1.900) ** 2])), 'foam'); a(band(p.map(([x, v], i) => [x + 6, v + 34 + 10 * Math.sin(i * 1.3)]), p.map(([x, v], i) => [x + 6, v + 62 + 14 * Math.sin(i * 2.1)])), 'sea' + Math.min(8, c + 2)); for (let i = 0; i < n * 2; i++) { const q = p[(i * 2 + 1) % p.length]; a(sm([[q[0] - 60, q[1] + 84], [q[0], q[1] + 72], [q[0] + 60, q[1] + 86], [q[0], q[1] + 96]]), i % 2 ? 'foam2' : 'sea' + Math.min(8, c + 3)); } };
  w(900, 80, 2, 4, .1); for (let i = 0; i < 9; i++) a(lump(420 + i * 74, 1010 - (i % 3) * 22, 30, 26, 7, i), i % 2 ? 'foam' : 'foam2');
  w(1010, 110, 4, 3, .55); w(1110, 100, 1, 3, .2); w(1210, 90, 3, 2.5, .7);
  for (let i = 0; i < 14; i++) a(el(390 + (i * 131) % 600, 850 + (i * 67) % 130, 9 + i % 4 * 3), i % 2 ? 'foam' : 'foam2');
  [[180, 640, 1], [300, 580, .7], [100, 560, .7]].forEach(([x, y, s]) => a(sm([[x - 60 * s, y - 18 * s], [x - 20 * s, y - 16 * s], [x, y + 8 * s], [x + 20 * s, y - 16 * s], [x + 60 * s, y - 24 * s], [x + 20 * s, y + 10 * s], [x, y + 28 * s], [x - 20 * s, y + 10 * s]]), 'white'));
});
