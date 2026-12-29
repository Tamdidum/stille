(() => {
const $ = i => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const byId = Object.fromEntries(PICS.map(p => [p.id, p])), CORE = PICS.slice(), home = !!window.STILLE_HOME;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), tell = (el, s) => { el.textContent = s; };

/* ---- progress: {e: attempt, f: [regions in the order painted], t: last change} ---- */
const KEY = 'stille1'; let store = {}, set = { sound: 1 };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { store = s.p || {}; set = { ...set, ...s.s }; } } catch { }
const clean = r => ({ e: r.e | 0, f: [...new Set((Array.isArray(r.f) ? r.f : []).filter(i => Number.isInteger(i) && i >= 0 && i < 2e6))], t: +r.t || 0 });
for (const id in store) store[id] = clean(store[id] || {});
const local = () => { try { localStorage.setItem(KEY, JSON.stringify({ p: store, s: set })); } catch { } };
const rec = id => store[id] || (store[id] = { e: 0, f: [], t: 0 });
function merge(id, r) {                 // newest attempt wins; same attempt adds up
  if (!byId[id] || !r) return false; r = clean(r); const m = store[id];
  if (!m || r.e > m.e) { store[id] = r; return true; }
  if (r.e < m.e) return false;
  const has = new Set(m.f), add = r.f.filter(i => !has.has(i)); m.f.push(...add); return add.length > 0;
}
let cloud0 = null; const dirty = new Set(); let busy = false, timer = 0;
async function flush() {
  clearTimeout(timer); if (!cloud0 || busy) return; busy = true; let ok = true;
  for (const id of [...dirty]) { dirty.delete(id); try { await cloud0.doc(id).set(JSON.parse(JSON.stringify(store[id]))); } catch { dirty.add(id); ok = false; } }
  busy = false; if (dirty.size) timer = setTimeout(flush, ok ? 800 : 15000);
}
const saveRec = id => { rec(id).t = Date.now(); local(); if (id.startsWith('p-')) return; dirty.add(id); clearTimeout(timer); timer = setTimeout(flush, 1500); };
addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
(async () => {
  if (!window.claude?.use) return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const c = db.collection('data/users/' + id), s = await c.get(); let ch = false; const seen = {};
    s.docs.forEach(d => { const r = d.data(); seen[d.id] = r; if (merge(d.id, r)) { ch = true; if (cur && cur.id === d.id) sync(); } });
    cloud0 = c; for (const k in store) if (!k.startsWith('p-') && store[k].t && (!seen[k] || seen[k].e !== store[k].e || (seen[k].f || []).length < store[k].f.length)) dirty.add(k);
    if (ch) { local(); if (!cur) library(); } flush();
  } catch { }
})();
let dl = null; $('save').hidden = !home; window.claude?.use?.('downloads').then(d => { dl = d; $('save').hidden = !d; }).catch(() => { });
async function give(name, blob) {        // hand a file to the person: Claude's save, the share sheet, or a download
  if (dl) return dl.save({ filename: name, data: blob });
  const f = new File([blob], name, { type: blob.type });
  if (navigator.canShare?.({ files: [f] })) { try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; } }
  const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = name; document.body.append(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(l.href), 60000);
}

/* ---- sound ---- */
let ac; const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
function note(k, v = .12, wait = 0) {
  if (!set.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume().catch(() => { });
    const t = ac.currentTime + wait, f = 262 * 2 ** (scale[k % 10] / 12);
    [[1, v, 1.1], [2.01, v * .3, .5], [3.9, v * .1, .18]].forEach(([m, g, d]) => { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f * m; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d + .05); });
  } catch { }
}
const icon = () => { const on = set.sound; for (const b of [$('snd1'), $('snd2')]) { b.setAttribute('aria-pressed', !!on); b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9.5v5h3.5L12 18.5v-13L7.500 9.500z"/>${on ? '<path d="M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`; } };
for (const b of [$('snd1'), $('snd2')]) b.onclick = () => { set.sound = set.sound ? 0 : 1; icon(); local(); note(4); }; icon();

/* ---- library ---- */
let tab = 'All'; const now = new Date(), dayN = Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
const day = CORE[(dayN * 7 + 3) % CORE.length];
const seen = new Map();                 // percent done, remembered until the count changes
const pct = p => { const r = store[p.id], n = (r?.f || []).length; if (!n) return 0; const key = r.e + ':' + n, s = seen.get(p.id); if (s && s[0] === key) return s[1]; const size = sizes(p)[0]; let v; if (n < size && !p.map && r.f.every(k => k >= 10000)) v = Math.max(1, Math.floor(n / size * 100)); else { analyse(p); const k = areasOf(p, r.f).size; v = k === p.areas.length ? 100 : Math.max(1, Math.min(99, Math.floor(k / p.areas.length * 100))); } seen.set(p.id, [key, v]); return v; };
const sizes = p => (window.META || {})[p.id] || (p.photo ? [p.photo.regions || 300, p.colors.length] : [200, Object.keys(p.pal).length]);
const level = p => { const [r, c] = sizes(p); return r >= 380 ? 'Expert' : r >= 230 && c > 24 ? 'Hard' : c > 24 || r >= 230 ? 'Medium' : 'Easy'; };
const look = p => { const n = pct(p); if (!n || n === 100) return null; analyse(p); return areasOf(p, store[p.id].f); };
const shown = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; shown.unobserve(e.target); const b = e.target; setTimeout(() => b.isConnected && thumb(b.firstChild, b.pic, 230 * Math.min(2, devicePixelRatio || 1), look(b.pic)), 0); }), { rootMargin: '400px' });
function library() {
  const q = Math.min(2, devicePixelRatio || 1);
  $('dayT').textContent = day.title; const dp = pct(day); $('dayGo').textContent = dp === 100 ? 'View' : dp ? 'Continue' : 'Color it';
  thumb($('dayCv'), day, 480 * q, look(day));
  const tabs = ['All', 'In progress', 'Challenge', 'My pictures', ...new Set(CORE.map(p => p.cat)), 'Finished'];
  $('tabs').innerHTML = tabs.map(t => `<button aria-pressed="${t === tab}">${t}</button>`).join('');
  [...$('tabs').children].forEach((b, i) => b.onclick = () => { tab = tabs[i]; const x = $('tabs').scrollLeft; library(); $('tabs').scrollLeft = x; });
  const list = PICS.filter(p => { const n = pct(p); return tab === 'All' || (tab === 'Challenge' ? /Hard|Expert/.test(level(p)) : tab === 'In progress' ? n > 0 && n < 100 : tab === 'Finished' ? n === 100 : p.cat === tab); });
  $('grid').innerHTML = list.map(p => { const n = pct(p); return `<button class="card"><canvas></canvas><b>${esc(p.title)}</b><small>${n === 100 ? 'Finished' : n ? n + '% colored' : sizes(p)[1] + ' colors, ' + level(p).toLowerCase()}</small></button>`; }).join('') || `<p class="empty">${tab === 'Finished' ? 'Pictures you complete are kept here.' : tab === 'My pictures' ? 'Tap Add photo to turn a photo into a picture you can color.' : 'Start a picture and it waits for you here.'}</p>`;
  shown.disconnect(); list.forEach((p, i) => { const b = $('grid').children[i]; b.onclick = () => go(p.id); b.pic = p; shown.observe(b); });
}
const go = id => { location.hash = id; };
$('dayPic').onclick = $('dayGo').onclick = () => go(day.id);

/* ---- coloring ---- */
let cur = null, done = new Set(), sel = 0, left = [], view = { s: 1, x: 0, y: 0 }, fitS = 1, vw = 0, vh = 0, dpr = 1, hatch = null, ended = false, showEnd = null;
const cv = $('cv'), g = cv.getContext('2d'), anim = new Map(); let pulse = null, need = 0, fly = null, tipT = 0;
const tip = (s, ms = 2600) => { $('tip').textContent = s; $('tip').style.opacity = 1; clearTimeout(tipT); tipT = setTimeout(() => $('tip').style.opacity = 0, ms); };
let whole = true; const ask = (all = true) => { if (all) whole = true; if (!need) need = requestAnimationFrame(draw); };
function mkHatch(c) { const k = document.createElement('canvas'), n = Math.round(10 * dpr); k.width = k.height = n; const q = k.getContext('2d'); q.fillStyle = mix(c, '#ffffff', .8); q.fillRect(0, 0, n, n); q.fillStyle = dark(c) ? mix(c, '#ffffff', .52) : mix(c, '#5a5068', .22); q.fillRect(0, 0, n / 2, n / 2); q.fillRect(n / 2, n / 2, n / 2, n / 2); return g.createPattern(k, 'repeat'); }
function draw(t) {
  need = 0; if (!cur) return; let more = false, spread = null, all = whole; whole = false;
  if (fly) { const k = Math.min(1, (t - fly.t) / fly.d), e = 1 - (1 - k) ** 3, a = fly.a, b = fly.b; if (t >= fly.t) { view.s = a.s * (b.s / a.s) ** e; const cx = a.cx + (b.cx - a.cx) * e, cy = a.cy + (b.cy - a.cy) * e; view.x = vw / 2 - cx * view.s; view.y = vh / 2 - cy * view.s; } if (k < 1) more = true; else { fly = null; clamp(); } }
  for (const [i, a] of anim) { const s = cur.areas[i], b = spread || (spread = [1e9, 1e9, -1e9, -1e9]); b[0] = Math.min(b[0], s.x0); b[1] = Math.min(b[1], s.y0); b[2] = Math.max(b[2], s.x1); b[3] = Math.max(b[3], s.y1); a.r = a.R * Math.min(1, ((t - a.t) / a.d)) ** .8; if (t - a.t >= a.d) anim.delete(i); else { if (a.r < 0 || !(a.r > 0)) a.r = 0; } }
  if (fly || pulse || !spread) all = true; const S = view.s, d = dpr; $('fit').hidden = S < fitS * 1.05 || ended;
  g.setTransform(1, 0, 0, 1, 0, 0); g.save(); const box = [-view.x / S, -view.y / S, (vw - view.x) / S, (vh - view.y) / S];
  if (!all) { const m = 3 / S; box[0] = Math.max(box[0], spread[0] - m); box[1] = Math.max(box[1], spread[1] - m); box[2] = Math.min(box[2], spread[2] + m); box[3] = Math.min(box[3], spread[3] + m); const x = Math.floor((box[0] * S + view.x) * d), y = Math.floor((box[1] * S + view.y) * d); g.beginPath(); g.rect(x, y, Math.ceil((box[2] * S + view.x) * d) - x, Math.ceil((box[3] * S + view.y) * d) - y); g.clip(); }
  g.clearRect(0, 0, cv.width, cv.height); g.setTransform(S * d, 0, 0, S * d, view.x * d, view.y * d);
  g.beginPath(); g.rect(0, 0, W, H); g.fillStyle = '#fff'; g.fill(); g.clip();
  if (hatch) hatch.setTransform(new DOMMatrix([1 / (S * d), 0, 0, 1 / (S * d), 0, 0]));
  paint(g, cur, { done: showEnd || done, sel: ended ? -1 : sel, hatch, anim, scale: S, view: box });
  if (cur.areas && !ended && !showEnd) {
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < cur.areas.length; i++) {
      const l = cur.areas[i]; if (done.has(i) || l.x < box[0] - 12 / S || l.x > box[2] + 12 / S || l.y < box[1] - 12 / S || l.y > box[3] + 12 / S) continue;
      const c = cur.shapes[l.s].c, px = Math.min(l.r * S * (c > 98 ? .72 : c > 8 ? .95 : 1.2), 17); if (px < 6.5) continue;
      g.font = `${c === sel ? 900 : 700} ${px / S}px "Zen Maru Gothic",system-ui,sans-serif`; g.fillStyle = c === sel ? '#1f1633' : '#6a6178'; g.fillText(c + 1, l.x, l.y + px * .04 / S);
    }
  }
  g.restore();
  if (pulse) { const k = (t - pulse.t) / 2200; if (k < 1) { more = true; if (k > 0) { const q = (k * 3) % 1; g.strokeStyle = `rgba(214,58,80,${1 - q})`; g.lineWidth = 4 / S; g.beginPath(); g.arc(pulse.x, pulse.y, (12 + 34 * q) / S, 0, 7); g.stroke(); } } else pulse = null; }
  if (more) ask(); else if (anim.size) ask(false);
}
const maxS = () => Math.max(fitS * 14, Math.min(fitS * 30, 11 / (cur?.least || 9)));   // zoom in until the smallest area is easy to tap
function clamp() {
  view.s = Math.max(fitS, Math.min(maxS(), view.s)); const w = W * view.s, h = H * view.s, m = 40;
  view.x = w <= vw ? (vw - w) / 2 : Math.min(m, Math.max(vw - w - m, view.x)); view.y = h <= vh ? (vh - h) / 2 : Math.min(m, Math.max(vh - h - m, view.y));
}
function size(reset) {
  const r = $('stage').getBoundingClientRect(); if (!r.width || !r.height) return; const old = fitS, wasFit = view.s <= fitS * 1.02, cx = (vw / 2 - view.x) / view.s, cy = (vh / 2 - view.y) / view.s;
  dpr = Math.min(2.5, devicePixelRatio || 1); vw = r.width; vh = r.height; cv.width = vw * dpr; cv.height = vh * dpr;
  fitS = Math.min((vw - 16) / W, (vh - 16) / H); if (reset || wasFit || !old) view.s = fitS; view.x = vw / 2 - cx * view.s; view.y = vh / 2 - cy * view.s; clamp(); if (cur && !ended) hatch = mkHatch(cur.colors[sel]); ask();
}
const stageRO = new ResizeObserver(() => cur && size()); stageRO.observe($('stage'));
const flyTo = (cx, cy, s, d = 550) => { const a = { s: view.s, cx: (vw / 2 - view.x) / view.s, cy: (vh / 2 - view.y) / view.s }; fly = { a, b: { s, cx, cy }, t: performance.now(), d: calm ? 1 : d }; ask(); };
const fit = () => flyTo(W / 2, H / 2, fitS); $('fit').onclick = fit;

function count() { left = cur.colors.map(() => 0); const all = cur.colors.map(() => 0); cur.areas.forEach((l, i) => { const c = cur.shapes[l.s].c; all[c]++; if (!done.has(i)) left[c]++; }); cur.all = all; const t = cur.areas.length, n = done.size; $('gP').textContent = `${n} of ${t}`; $('prog').firstChild.style.width = n / t * 100 + '%'; return t - n; }
function palette() {
  $('pal').className = cur.colors.length > 80 ? 'two three' : cur.colors.length > 24 ? 'two' : ''; $('pal').innerHTML = cur.colors.map((c, i) => `<button class="sw" ${left[i] ? '' : 'hidden'} data-i="${i}" aria-label="Color ${i + 1}" style="--c:${c};--t:${dark(c) ? '#fff' : '#231a35'}"><span>${i + 1}</span></button>`).join('');
  [...$('pal').children].forEach((b, i) => b.onclick = () => { pick(i); note(i % 5, .05); }); swatches();
}
function swatches() { [...$('pal').children].forEach((b, i) => { b.style.setProperty('--p', cur.all[i] ? 100 - left[i] / cur.all[i] * 100 : 0); b.setAttribute('aria-pressed', i === sel); }); }
function pick(i) { sel = i; hatch = mkHatch(cur.colors[i]); swatches(); const b = $('pal').children[i], p = $('pal'); if (b) p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + 28, behavior: calm ? 'auto' : 'smooth' }); ask(); }
function sync() { if (!cur.map) return; done = areasOf(cur, rec(cur.id).f); const n = count(); if (!n) finish(false); else { if (!left[sel]) sel = left.findIndex(v => v); palette(); pick(sel); } }

function open(id) {
  cur = byId[id]; build(cur); ended = false; showEnd = null; anim.clear(); pulse = null; fly = null; done = new Set(); sel = -1;
  $('lib').hidden = true; $('game').hidden = false; $('end').hidden = true; $('pal').hidden = false; $('hint').style.visibility = ''; $('more').style.visibility = cur.photo ? '' : 'hidden'; $('menu').hidden = true; $('gN').textContent = cur.title; $('gP').textContent = ''; $('pal').innerHTML = '';
  scrollTo(0, 0); analyse(cur); cur.least = cur.least || Math.min(...cur.areas.map(l => l.r)); done = areasOf(cur, rec(id).f); const n = count(); sel = Math.max(0, left.findIndex(v => v)); palette(); size(true); pick(sel);
  if (!n) finish(false); else tip(done.size ? 'Welcome back' : 'Tap the regions marked ' + (sel + 1), 3200);
}
function close() { flush(); cur = null; $('game').hidden = true; $('lib').hidden = false; library(); }

const colorOf = i => cur.shapes[cur.areas[i].s].c;
function regionAt(px, py) {             // exact hit first, then a wanted region within a fingertip
  const x = (px - view.x) / view.s, y = (py - view.y) / view.s, { Q, mw, mh } = cur, id = (u, v) => u < 0 || v < 0 || u >= mw || v >= mh ? -1 : cur.map[(v | 0) * mw + (u | 0)] - 1;
  const u = x / Q, v = y / Q, hit = id(u, v), want = i => i >= 0 && !done.has(i) && colorOf(i) === sel; if (want(hit)) return { hit, x, y };
  const R = 13 / view.s / Q; for (let r = R / 5; r <= R; r += R / 5) for (let a = 0; a < 6.2; a += .4) { const i = id(u + r * Math.cos(a), v + r * Math.sin(a)); if (want(i)) return { hit: i, x: x + Q * r * Math.cos(a), y: y + Q * r * Math.sin(a) }; }
  return { hit, x, y };
}
function fill(i, x, y) {
  const s = cur.areas[i]; done.add(i); rec(cur.id).f.push(s.key); saveRec(cur.id); const pulse0 = pulse; pulse = null;
  const R = Math.max(...[[s.x0, s.y0], [s.x1, s.y0], [s.x0, s.y1], [s.x1, s.y1]].map(p => Math.hypot(p[0] - x, p[1] - y)));
  if (!calm) anim.set(i, { x, y, r: 0, R, t: performance.now(), d: 260 + Math.min(420, R * .6) });
  note(done.size % 10); try { navigator.vibrate?.(8); } catch { }
  const n = count(), c = colorOf(i); swatches(); ask(calm || !!pulse0);
  if (!n) return setTimeout(() => cur && finish(true), calm ? 50 : 750);
  if (!left[c]) {
    const b = $('pal').children[c]; b.classList.add('done'); note(5, .1, .12); note(7, .1, .24); const at = cur;
    let k = c; do k = (k + 1) % left.length; while (!left[k]); setTimeout(() => { b.hidden = true; if (cur === at && sel === c && !ended) pick(k); }, calm ? 0 : 330);
  }
}
function tap(px, py) {
  if (ended || !cur?.map) return; const q = regionAt(px, py); if (q.hit < 0 || done.has(q.hit)) return; const c = colorOf(q.hit);
  if (c === sel) return fill(q.hit, q.x, q.y);
  const b = $('pal').children[sel]; b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); tip(`That one is ${c + 1}. Hold to switch to it.`, 1700);
}
$('hint').onclick = () => {
  if (ended) return; const cx = (vw / 2 - view.x) / view.s, cy = (vh / 2 - view.y) / view.s; let best = null, bd = 1e9;
  cur.areas.forEach((l, i) => { if (done.has(i) || colorOf(i) !== sel) return; const d = Math.hypot(l.x - cx, l.y - cy); if (d < bd) { bd = d; best = l; } });
  if (!best) return; const s = Math.max(fitS * 1.8, Math.min(maxS(), 26 / best.r)); flyTo(best.x, best.y, s); pulse = { x: best.x, y: best.y, t: performance.now() + (calm ? 0 : 450) }; ask();
};

/* ---- fingers and mouse ---- */
const pts = new Map(); let moved = false, start = null, hold = 0, pinch = 0;
const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
cv.addEventListener('pointerdown', e => {
  if (e.button > 0) return; try { cv.setPointerCapture(e.pointerId); } catch { } const p = pos(e); pts.set(e.pointerId, p); fly = null;
  if (pts.size === 1) { moved = false; start = p; clearTimeout(hold); hold = setTimeout(() => { if (moved || pts.size !== 1 || ended || !cur) return; const q = regionAt(p.x, p.y); if (q.hit >= 0 && !done.has(q.hit)) { moved = true; pick(colorOf(q.hit)); note(3, .06); try { navigator.vibrate?.(15); } catch { } } }, 420); }
  else { moved = true; clearTimeout(hold); }
});
cv.addEventListener('pointermove', e => {
  const o = pts.get(e.pointerId); if (!o) return; const p = pos(e);
  if (pts.size === 1) { if (!moved && Math.hypot(p.x - start.x, p.y - start.y) < 9) return; if (!moved) { moved = true; clearTimeout(hold); } view.x += p.x - o.x; view.y += p.y - o.y; }
  else { const [a, b] = [...pts.keys()], other = pts.get(e.pointerId === a ? b : a), d0 = Math.hypot(o.x - other.x, o.y - other.y) || 1, d1 = Math.hypot(p.x - other.x, p.y - other.y) || 1; const mx = (o.x + other.x) / 2, my = (o.y + other.y) / 2; zoom(mx, my, d1 / d0); view.x += (p.x - o.x) / 2; view.y += (p.y - o.y) / 2; }
  pts.set(e.pointerId, p); clamp(); ask();
});
function zoom(x, y, k) { const s = Math.max(fitS, Math.min(maxS(), view.s * k)); k = s / view.s; view.x = x - (x - view.x) * k; view.y = y - (y - view.y) * k; view.s = s; }
const up = (e, ok) => { if (!pts.delete(e.pointerId)) return; clearTimeout(hold); if (ok && !moved && !pts.size) tap(start.x, start.y); };
cv.addEventListener('pointerup', e => up(e, true)); cv.addEventListener('pointercancel', e => up(e, false));
cv.addEventListener('wheel', e => { e.preventDefault(); fly = null; const p = pos(e); zoom(p.x, p.y, Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0018))); clamp(); ask(); }, { passive: false });
cv.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (!cur || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape') $('back').click(); else if (ended) return; else if (e.key === 'h') $('hint').click(); else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const d = e.key === 'ArrowRight' ? 1 : -1, n = left.length; let k = sel; do k = (k + d + n) % n; while (!left[k] && k !== sel); pick(k); e.preventDefault(); } });

/* ---- finished ---- */
function finish(fresh) {
  if (ended) return; ended = true; pulse = null; $('pal').hidden = true; $('end').hidden = false; $('hint').style.visibility = 'hidden'; $('tip').style.opacity = 0;
  $('endP').textContent = `${cur.title}, ${cur.areas.length} regions in ${cur.colors.length} colors`; const rest = PICS.some(p => p !== cur && pct(p) < 100); $('next').textContent = rest ? 'Next picture' : 'All pictures';
  requestAnimationFrame(() => { if (!cur) return; size(true); if (fresh) { [0, 2, 4, 5, 7].forEach((k, i) => note(k, .1, i * .13)); replay(); } });
}
let run = 0;
function replay() {
  if (calm) return; const at = cur, me = ++run, order = [...areasOf(cur, rec(cur.id).f)], t0 = performance.now() + 350, dur = Math.min(6500, 1800 + order.length * 26); showEnd = new Set(); let n = 0;
  const step = t => { if (cur !== at || me !== run || !ended) { if (me === run) showEnd = null; return; } const k = Math.min(order.length, Math.floor(Math.max(0, t - t0) / dur * order.length)); while (n < k) { const i = order[n++], s = cur.areas[i], x = (s.x0 + s.x1) / 2, y = (s.y0 + s.y1) / 2; showEnd.add(i); anim.set(i, { x, y, r: 0, R: Math.hypot(s.x1 - s.x0, s.y1 - s.y0) / 2 + 2, t, d: 380 }); } ask(); if (n < order.length) requestAnimationFrame(step); else showEnd = null; }; requestAnimationFrame(step);
}
$('replay').onclick = replay;
$('next').onclick = () => { const k = PICS.indexOf(cur); for (let i = 1; i < PICS.length; i++) { const p = PICS[(k + i) % PICS.length]; if (pct(p) < 100) return go(p.id); } $('back').click(); };
$('again').onclick = () => { const r = rec(cur.id); store[cur.id] = { e: r.e + 1, f: [], t: 0 }; saveRec(cur.id); run++; open(cur.id); };
$('save').onclick = () => { const c = document.createElement('canvas'); thumb(c, cur, 1600, null); const name = 'stille-' + cur.id + '.png'; c.toBlob(async b => { try { await give(name, b); } catch { tip('The image was not saved'); } }, 'image/png'); };

$('back').onclick = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = ''; } route(); };
function route() { const id = location.hash.slice(1); if (byId[id]) { if (cur !== byId[id] || ended) open(id); } else if (cur || !$('grid').children.length) close(); }
addEventListener('hashchange', route);
const boot = d => { if (d && d.p) for (const id in d.p) merge(id, d.p[id]); route(); if (d && byId[d.o] && !cur) open(d.o); };
window.claude?.hot?.snapshot?.(() => ({ p: store, o: cur ? cur.id : null }));

/* ---- your own pictures ---- */
const enlist = p => { const old = byId[p.id]; if (old) PICS.splice(PICS.indexOf(old), 1); byId[p.id] = p; PICS.push(p); };
async function mine() {
  try { for (const o of await Photos.all()) try { enlist(await Photos.def(o)); } catch { } } catch { }
  if (home) for (let i = 1; i < 200; i++) { try { const r = await fetch(`shared/${i}.txt`); if (!r.ok) break; const o = await r.json(); if (!byId['p-' + o.id]) { const p = await Photos.def(o); p.shared = true; enlist(p); } } catch { break; } }
}
const add = { img: null, x: .5, y: .5, made: null, job: 0 }, pv = $('pv'), detail = () => +document.querySelector('[name=det]:checked').value;
const sheet = on => { $('add').hidden = !on; document.body.style.overflow = on ? 'hidden' : ''; if (on) $('addX').focus(); };
$('addGo').onclick = () => { add.img = add.made = null; $('mk').hidden = true; $('pick').hidden = false; tell($('addMsg'), ''); $('file').value = ''; sheet(true); };
$('addX').onclick = () => sheet(false);
function crop(w, h) { const c = document.createElement('canvas'), im = add.img, k = Math.max(w / im.width, h / im.height); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high'; q.fillStyle = '#fff'; q.fillRect(0, 0, w, h); q.drawImage(im, (w - im.width * k) * add.x, (h - im.height * k) * add.y, im.width * k, im.height * k); return c; }
function shrink(im) { const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c; }
$('file').onchange = async e => {
  const f = e.target.files[0]; if (!f) return; tell($('addMsg'), 'Opening…');
  try {
    if (/\.(txt|json)$/i.test(f.name) || /text|json/.test(f.type)) { let o; try { o = JSON.parse(await f.text()); } catch { throw Error('This is not a Stille picture.'); } const p = await Photos.def(o); await Photos.put(o); enlist(p); sheet(false); tab = 'My pictures'; return library(); }
    const im = new Image(), u = URL.createObjectURL(f); im.src = u; try { await im.decode(); } catch { throw Error('This photo could not be opened. Try a JPEG or PNG.'); } add.img = shrink(im); URL.revokeObjectURL(u); add.x = add.y = .5; $('pick').hidden = true; $('mk').hidden = false; $('name').value = ''; make();
  } catch (x) { tell($('addMsg'), x.message); $('file').value = ''; }
};
function make() {                        // convert with the current settings and preview it
  if (!add.img) return; add.made = null; $('keep').disabled = true; tell($('addMsg'), 'Making your picture…'); clearTimeout(add.job);
  add.job = setTimeout(() => {
    const want = +$('cols').value, det = detail(), w = det < 20 ? 400 : 240, h = GRIDS[w], px = crop(w, h).getContext('2d').getImageData(0, 0, w, h).data, r = Photos.reduce(px, want, det < 20 ? 40 : det, w, h), S = Photos.trace(r.m, w, h);
    pv.width = 600; pv.height = 750; const q = pv.getContext('2d'); q.drawImage(crop(600, 750), 0, 0); q.save(); q.scale(.6, .6); q.beginPath(); q.moveTo(1000, 0); q.lineTo(1000, 1250); q.lineTo(0, 1250); q.clip(); q.lineWidth = 1.6; q.strokeStyle = '#8d8599'; q.fillStyle = '#fff'; for (const s of S) { const p = new Path2D(s.d); q.fill(p, 'evenodd'); q.stroke(p); } q.restore();
    add.made = { ...r, w, h, regions: S.length }; $('keep').disabled = false; tell($('addMsg'), `${S.length} regions, ${r.colors.length} colors` + (r.colors.length < want * .9 && det > 20 ? '. Pick finer detail for more colors.' : ''));
  }, 60);
}
$('cols').oninput = () => { tell($('colsN'), $('cols').value); clearTimeout(add.job); add.job = setTimeout(make, 250); }; document.querySelectorAll('[name=det]').forEach(r => r.onchange = make);
let drag = null; pv.onpointerdown = e => { if (!add.img) return; drag = { x: e.clientX, y: e.clientY, ax: add.x, ay: add.y }; pv.setPointerCapture(e.pointerId); };
pv.onpointermove = e => { if (!drag) return; const r = pv.getBoundingClientRect(), im = add.img, k = Math.max(r.width / im.width, r.height / im.height), sx = r.width - im.width * k, sy = r.height - im.height * k, lim = v => Math.max(0, Math.min(1, v)); if (sx < -1) add.x = lim(drag.ax + (e.clientX - drag.x) / sx); if (sy < -1) add.y = lim(drag.ay + (e.clientY - drag.y) / sy); drag.m = true; pv.width = 600; pv.height = 750; pv.getContext('2d').drawImage(crop(600, 750), 0, 0); };
pv.onpointerup = pv.onpointercancel = () => { if (drag?.m) make(); drag = null; };
$('keep').onclick = async () => {
  const m = add.made; if (!m) return; $('keep').disabled = true;
  const o = { stille: 1, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: $('name').value.trim() || 'My picture', w: m.w, h: m.h, regions: m.regions, colors: m.colors, cells: Photos.encode(m.m), img: crop(960, 1200).toDataURL('image/jpeg', .84) };
  try { const p = await Photos.def(o); await Photos.put(o); enlist(p); navigator.storage?.persist?.().catch(() => { }); sheet(false); library(); go(p.id); } catch { $('keep').disabled = false; tell($('addMsg'), 'This device could not save the picture. It may be out of space.'); }
};
$('more').onclick = () => { $('menu').hidden = !$('menu').hidden; $('del').hidden = !!cur.shared; tell($('del'), 'Delete picture'); $('del').sure = 0; };
$('send').onclick = async () => { $('menu').hidden = true; const o = cur.photo; try { await give((o.title.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'picture') + '.stille.txt', new Blob([JSON.stringify(o)], { type: 'text/plain' })); } catch { tip('The picture was not sent'); } };
$('del').onclick = async () => { if (!$('del').sure) { $('del').sure = 1; return tell($('del'), 'Tap again to delete'); } const p = cur; try { await Photos.del(p.photo.id); } catch { return tip('The picture could not be deleted'); } PICS.splice(PICS.indexOf(p), 1); delete byId[p.id]; delete store[p.id]; local(); $('back').click(); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('add').hidden) sheet(false); });

library(); const ready = mine().then(() => { if (!cur && $('add').hidden) library(); });
const begin = d => { boot(d); ready.then(() => { if (!cur && byId[location.hash.slice(1)]) route(); }); };
window.claude?.hot?.ready ? window.claude.hot.ready(begin) : begin(window.claude?.hot?.data);
document.fonts?.ready.then(ask);
})();
