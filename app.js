/* Fizika I – izpit · skupna logika: navigacija, tema, napredek, komponente (izpeljave, animacije, grafi). */
'use strict';
const R = String.raw;

/* ---------- seznam poglavij (vrstni red iz specifikacije) ---------- */
const CHAPTERS = [
  { n: 0, slug: 'osnove', title: 'Kako brati fiziko', d: 'enote, vektorji, predznaki, postopek' },
  { n: 1, slug: 'kinematika', title: 'Kinematika', d: 'hitrost, pospešek, grafi, meti' },
  { n: 2, slug: 'sile', title: 'Sile in Newtonovi zakoni, klanec', d: 'diagram sil, trenje, lepenje, vrvice' },
  { n: 3, slug: 'energija', title: 'Delo, energija, moč', d: 'izrek o W_k, ohranitev, delo trenja' },
  { n: 4, slug: 'trki', title: 'Gibalna količina in trki', d: 'ohranitev G, prožni in neprožni trk' },
  { n: 5, slug: 'vrtenje', title: 'Vrtenje (rotacija)', d: 'J, Steiner, navor, kotaljenje, Γ' },
  { n: 6, slug: 'nihanje', title: 'Nihanje', d: 'vzmet, torzijsko, matematično, fizično nihalo' },
  { n: 7, slug: 'gravitacija', title: 'Gravitacija', d: 'GM = g₀R², orbite, W_p = −GMm/r' },
  { n: 8, slug: 'hidrostatika', title: 'Hidrostatika', d: 'tlak, vzgon, plavanje, akcelerometer' },
  { n: 9, slug: 'bernoulli', title: 'Gibanje tekočin (Bernoulli)', d: 'kontinuiteta, Bernoulli, Venturi' },
  { n: 10, slug: 'viskoznost', title: 'Viskoznost in upor', d: 'Stokes, kvadratni upor, Poiseuille' },
  { n: 11, slug: 'toplota', title: 'Toplota in idealni plin', d: 'raztezek, pV = nRT, 1. zakon, izoterma' }
];
const CH = {};               // registrirana poglavja po slug
function registerChapter(c) { CH[c.slug] = c; }

/* ---------- shranjevanje ---------- */
const LS_KEY = 'fiz1izpit.v1';
let storeOK = true;
const S = (() => {
  const d = { done: {}, theme: 'system' };
  try { const raw = localStorage.getItem(LS_KEY); if (raw) Object.assign(d, JSON.parse(raw)); } catch (e) { storeOK = false; }
  return d;
})();
function save() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(S)); storeOK = true; } catch (e) { storeOK = false; }
  const w = document.getElementById('storeWarn'); if (w) w.style.display = storeOK ? 'none' : 'block';
}

/* ---------- pomožne ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function renderMath(el) {
  if (!el || typeof renderMathInElement !== 'function') return;
  try { renderMathInElement(el, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false }); } catch (e) { console.warn(e); }
}
// število z decimalno vejico
function fmt(x, d = 2) {
  if (!isFinite(x)) return '–';
  let s = (Math.abs(x) < 0.5 * Math.pow(10, -d) ? 0 : x).toFixed(d);
  return s.replace('-', '−').replace('.', ',');
}
// barve iz CSS spremenljivk (za canvas)
let COL = null;
function colors() {
  if (COL) return COL;
  const cs = getComputedStyle(document.documentElement), g = (n) => cs.getPropertyValue(n).trim();
  COL = { bg: g('--bg'), card: g('--card'), fg: g('--fg'), muted: g('--muted'), border: g('--border'), grid: g('--grid'), axis: g('--axis'),
    accent: g('--accent'), force: g('--force'), vel: g('--velocity'), acc: g('--accel'), green: g('--green'), greenBg: g('--green-bg'),
    orange: g('--orange'), orangeBg: g('--orange-bg'), c1: g('--c1'), c2: g('--c2'), c3: g('--c3'), c4: g('--c4'), panel: g('--panel2') };
  return COL;
}
function withAlpha(hex, a) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex); if (!m) return hex;
  const n = parseInt(m[1], 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}

/* =========================================================
   KOMPONENTA: drsnik
   ========================================================= */
// spec: {k, lab (HTML), min, max, step, val, unit, d (decimalke)}
function slidersHTML(specs) {
  return '<div class="sliders">' + specs.map(s => '<label class="sl"><span class="lab"><span>' + s.lab + '</span><span class="val" data-v="' + s.k + '"></span></span><input type="range" data-k="' + s.k + '" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '" value="' + s.val + '" aria-label="' + esc(s.aria || s.k) + '"></label>').join('') + '</div>';
}
function bindSliders(root, specs, state, onChange) {
  for (const s of specs) {
    const inp = $('input[data-k="' + s.k + '"]', root), out = $('[data-v="' + s.k + '"]', root);
    const upd = () => { state[s.k] = parseFloat(inp.value); out.textContent = fmt(state[s.k], s.d ?? 1) + (s.unit ? ' ' + s.unit : ''); };
    upd();
    inp.addEventListener('input', () => { upd(); onChange && onChange(s.k); });
  }
}

// osnova vizualizacije: platno + drsniki (+ dodatni HTML) + izpis; vrne {st, ro, cv}
function vizBase(host, sp, extra = '', before = '') {
  const st = Object.fromEntries(sp.map(x => [x.k, x.val]));
  host.insertAdjacentHTML('beforeend', before + '<div class="cvh"></div>' + slidersHTML(sp) + extra + '<div class="readout"></div>');
  return { st, ro: $('.readout', host), cv: $('.cvh', host) };
}
// stikalo z več možnostmi: opts [[vrednost, napis]]
function segHTML(k, opts, val) {
  return '<div class="seg" data-seg="' + k + '">' + opts.map(o => '<button data-sv="' + o[0] + '" class="' + (o[0] === val ? 'on' : '') + '">' + o[1] + '</button>').join('') + '</div>';
}
function bindSeg(host, k, st, onChange) {
  const box = $('[data-seg="' + k + '"]', host);
  $$('button', box).forEach(b => b.onclick = () => { st[k] = b.dataset.sv; $$('button', box).forEach(x => x.classList.toggle('on', x === b)); onChange && onChange(); });
}
const lerp = (a, b, t) => a + (b - a) * t;

/* =========================================================
   KOMPONENTA: platno (canvas) s prilagajanjem širini in DPR
   ========================================================= */
const LIVE = new Set();     // aktivne vizualizacije na trenutni strani
function makeCanvas(host, aspect, minH = 180, maxH = 520) {
  const cv = document.createElement('canvas');
  host.appendChild(cv);
  const ctx = cv.getContext('2d');
  const o = { cv, ctx, w: 0, h: 0, onResize: null };
  const fit = () => {
    const w = Math.max(200, cv.parentElement.clientWidth);
    const h = Math.round(Math.min(maxH, Math.max(minH, w * aspect)));
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    cv.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    o.w = w; o.h = h;
    o.onResize && o.onResize();
  };
  o.fit = fit;
  const ro = new ResizeObserver(() => { if (cv.isConnected) fit(); });
  ro.observe(host);
  o.ro = ro;
  fit();
  return o;
}

/* =========================================================
   KOMPONENTA: animacija (requestAnimationFrame, ▶/⏸ in ↺)
   ========================================================= */
// opts: {aspect, minH, maxH, tMax (s, ko se ustavi), speed, step(t, dt), draw(c, t), reset(), controls:true}
function makeViz(host, opts) {
  const c = makeCanvas(host, opts.aspect || 0.6, opts.minH, opts.maxH);
  const viz = { c, t: 0, playing: false, visible: true, raf: 0, last: 0, opts };
  const draw = () => { COL = COL || colors(); opts.draw(c, viz.t, viz); };
  c.onResize = draw;
  let ctrl = null;
  if (opts.anim !== false) {
    ctrl = document.createElement('div'); ctrl.className = 'ctrl';
    ctrl.innerHTML = '<button class="primary" data-play aria-label="Predvajaj / pavza">▶</button><button data-reset aria-label="Znova">↺</button><span class="small muted" data-time></span>';
    host.appendChild(ctrl);
  }
  const setBtn = () => { if (ctrl) $('[data-play]', ctrl).textContent = viz.playing ? '⏸' : '▶'; };
  const frame = (ts) => {
    viz.raf = 0;
    if (!viz.playing || !c.cv.isConnected) return;
    const dt = Math.min(0.1, (ts - (viz.last || ts)) / 1000) * (opts.speed || 1);
    viz.last = ts;
    if (viz.visible) {
      viz.t += dt;
      if (opts.tMax != null && viz.t >= opts.tMax) { viz.t = opts.tMax; viz.playing = false; setBtn(); }
      opts.step && opts.step(viz.t, dt, viz);
      draw();
    }
    if (viz.playing) viz.raf = requestAnimationFrame(frame);
  };
  viz.play = () => { if (opts.tMax != null && viz.t >= opts.tMax) viz.reset(false); viz.playing = true; viz.last = 0; setBtn(); if (!viz.raf) viz.raf = requestAnimationFrame(frame); };
  viz.pause = () => { viz.playing = false; setBtn(); };
  viz.reset = (redraw = true) => { viz.t = 0; opts.reset && opts.reset(viz); if (redraw) draw(); };
  viz.redraw = draw;
  if (ctrl) {
    $('[data-play]', ctrl).onclick = () => (viz.playing ? viz.pause() : viz.play());
    $('[data-reset]', ctrl).onclick = () => { viz.reset(); };
  }
  // ustavi računanje, ko ni na zaslonu
  const io = new IntersectionObserver((es) => { viz.visible = es[0].isIntersecting; viz.last = 0; });
  io.observe(c.cv);
  viz.destroy = () => { viz.playing = false; io.disconnect(); c.ro.disconnect(); };
  LIVE.add(viz);
  opts.reset && opts.reset(viz);
  draw();
  return viz;
}

/* =========================================================
   POMOČNIKI ZA RISANJE NA CANVAS
   ========================================================= */
function niceStep(range, target = 5) {
  const raw = range / target, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p;
  return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p;
}
// koordinatni sistem v pravokotniku {x,y,w,h}; vrne preslikavi X(), Y()
function axes(ctx, box, o) {
  const C = colors();
  const { x, y, w, h } = box;
  const X = (v) => x + (v - o.xmin) / (o.xmax - o.xmin) * w;
  const Y = (v) => y + h - (v - o.ymin) / (o.ymax - o.ymin) * h;
  ctx.save();
  ctx.font = '12px -apple-system,Segoe UI,Roboto,sans-serif';
  ctx.lineWidth = 1;
  // mreža in oznake
  const sx = o.xstep || niceStep(o.xmax - o.xmin, Math.max(3, Math.floor(w / 70)));
  const sy = o.ystep || niceStep(o.ymax - o.ymin, Math.max(3, Math.floor(h / 40)));
  ctx.fillStyle = C.muted; ctx.strokeStyle = C.grid;
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  for (let v = Math.ceil(o.xmin / sx) * sx; v <= o.xmax + 1e-9; v += sx) {
    const px = X(v); ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + h); ctx.stroke();
    if (Math.abs(v) > 1e-9 || o.ymin >= 0) ctx.fillText(fmtTick(v, sx), px, Math.min(y + h, Math.max(y, Y(0))) + 3);
  }
  ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (let v = Math.ceil(o.ymin / sy) * sy; v <= o.ymax + 1e-9; v += sy) {
    const py = Y(v); ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + w, py); ctx.stroke();
    if (Math.abs(v) > 1e-9 || o.xmin >= 0) ctx.fillText(fmtTick(v, sy), Math.max(x, X(0)) - 4, py);
  }
  // osi
  ctx.strokeStyle = C.axis; ctx.lineWidth = 1.5;
  const y0 = Math.min(y + h, Math.max(y, Y(0))), x0 = Math.min(x + w, Math.max(x, X(0)));
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x + w, y0); ctx.moveTo(x0, y); ctx.lineTo(x0, y + h); ctx.stroke();
  // naslova osi
  ctx.fillStyle = C.fg; ctx.font = 'italic 13px Georgia,"Times New Roman",serif';
  if (o.xlabel) { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(o.xlabel, x + w, y0 - 3); }
  if (o.ylabel) { ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(o.ylabel, x0 + 5, y + 1); }
  ctx.restore();
  return { X, Y };
}
function fmtTick(v, step) { let d = 0; while (d < 4 && Math.abs(Math.round(step * 10 ** d) - step * 10 ** d) > 1e-6) d++; return fmt(v, d); }
function polyline(ctx, pts, col, w = 2, dash) {
  if (pts.length < 2) return;
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); ctx.restore();
}
function arrow(ctx, x1, y1, x2, y2, col, w = 2.5, head = 10) {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 1) return;
  const ux = (x2 - x1) / L, uy = (y2 - y1) / L, hs = Math.min(head, L * 0.5);
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * hs * 0.8, y2 - uy * hs * 0.8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - ux * hs - uy * hs * 0.45, y2 - uy * hs + ux * hs * 0.45); ctx.lineTo(x2 - ux * hs + uy * hs * 0.45, y2 - uy * hs - ux * hs * 0.45); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function dot(ctx, x, y, r, col, stroke) {
  ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); } ctx.restore();
}
function label(ctx, txt, x, y, col, o = {}) {
  ctx.save(); ctx.fillStyle = col || colors().fg; ctx.font = (o.it ? 'italic ' : '') + (o.b ? 'bold ' : '') + (o.size || 13) + 'px ' + (o.it ? 'Georgia,"Times New Roman",serif' : '-apple-system,Segoe UI,Roboto,sans-serif');
  ctx.textAlign = o.a || 'left'; ctx.textBaseline = o.bl || 'middle'; ctx.fillText(txt, x, y); ctx.restore();
}
function clear(c) { const C = colors(); c.ctx.fillStyle = C.bg; c.ctx.fillRect(0, 0, c.w, c.h); }

/* =========================================================
   KOMPONENTA: izpeljava korak za korakom
   ========================================================= */
// d = {id, title, uvod, steps:[[tex, zakaj]], sklep}
// na ozkem zaslonu dolgo vrstico »A ⇒ B« prelomi v dve vrstici
function wrapTex(tex) {
  tex = tex.replace(/</g, '\\lt ');                       // »<« v HTML bi odprl oznako
  if (window.innerWidth >= 640 || tex.includes('\\begin')) return tex;
  const seps = [['\\quad\\Rightarrow\\quad', '\\Rightarrow\\ '], ['\\ \\Rightarrow\\ ', '\\Rightarrow\\ '], ['\\quad\\Leftrightarrow\\quad', '\\Leftrightarrow\\ '], [',\\qquad', ''], ['\\qquad', '']];
  for (const [sep, rep] of seps) {
    if (tex.indexOf(sep) <= 0) continue;
    const parts = tex.split(sep);
    return '\\begin{gathered}' + parts.map((x, i) => (i ? rep : '') + x + (i < parts.length - 1 && sep.startsWith(',') ? ',' : '')).join('\\\\ ') + '\\end{gathered}';
  }
  return tex;
}
function derivHTML(chSlug, d) {
  let h = '<div class="deriv" id="izp-' + chSlug + '-' + d.id + '"><h3>' + d.title + '</h3>' + (d.uvod ? '<p>' + d.uvod + '</p>' : '');
  h += '<div class="dsteps">' + d.steps.map((s, i) => '<div class="dstep" hidden><div class="n">Korak ' + (i + 1) + '</div><div class="why"><b>Zakaj:</b> ' + s[1] + '</div>\\[' + wrapTex(s[0]) + '\\]</div>').join('') + '</div>';
  h += '<div class="row noprint"><button class="primary" data-next>Naslednji korak →</button><button data-all>Pokaži vse</button><button data-again>Začni znova</button><span class="small muted" data-cnt></span></div>';
  h += '<details class="full" hidden><summary>Celotna izpeljava</summary><div class="card" style="box-shadow:none">' + d.steps.map(s => '\\[' + wrapTex(s[0]) + '\\]').join('') + (d.sklep ? '<p>' + d.sklep + '</p>' : '') + '</div></details>';
  return h + '</div>';
}
function bindDerivs(root) {
  $$('.deriv', root).forEach(el => {
    const steps = $$('.dstep', el), full = $('.full', el), cnt = $('[data-cnt]', el), nb = $('[data-next]', el);
    let k = 0;
    const upd = () => {
      steps.forEach((s, i) => { s.hidden = i >= k; });
      const done = k >= steps.length;
      nb.disabled = done; full.hidden = !done;
      cnt.textContent = done ? 'izpeljava končana' : k + '/' + steps.length;
    };
    nb.onclick = () => { k = Math.min(steps.length, k + 1); upd(); steps[k - 1] && steps[k - 1].scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    $('[data-all]', el).onclick = () => { k = steps.length; upd(); };
    $('[data-again]', el).onclick = () => { k = 0; full.open = false; upd(); };
    upd();
  });
}

/* =========================================================
   STRAN POGLAVJA (enaka zgradba za vsa)
   ========================================================= */
function chapterHTML(meta, c) {
  let h = '<h1><span class="muted">' + meta.n + '.</span> ' + meta.title + '</h1>';
  h += '<h2><span class="num">1</span>Intuicija</h2><div class="intuicija">' + c.intuicija + '</div>';
  h += '<h2><span class="num">2</span>Ključne količine</h2><div class="tscroll"><table><thead><tr><th>Količina</th><th>Oznaka</th><th>Enota</th><th>Pomen</th></tr></thead><tbody>' +
    c.kolicine.map(r => '<tr><td>' + r[0] + '</td><td>\\(' + r[1] + '\\)</td><td>' + (r[2] === '–' ? '–' : '\\(' + r[2] + '\\)') + '</td><td>' + r[3] + '</td></tr>').join('') + '</tbody></table></div>';
  h += '<h2><span class="num">3</span>Poglej in poskusi</h2>' + c.viz.map((v, i) => '<div class="viz" data-viz="' + i + '"><h3>' + v.title + '</h3>' + (v.opis ? '<p class="small muted" style="margin-top:0">' + v.opis + '</p>' : '') + '<div class="vhost"></div><div class="poskusi"><b>Poskusi:</b><ul>' + v.poskusi.map(p => '<li>' + p + '</li>').join('') + '</ul></div></div>').join('');
  h += '<h2><span class="num">4</span>Formule</h2>' + c.formule.map(f => '<div class="fbox">\\[' + wrapTex(f[0]) + '\\]<div class="txt">' + f[1] + '</div></div>').join('');
  h += '<h2><span class="num">5</span>Izpeljave korak za korakom</h2><p class="small muted">Odkrivaj korak za korakom. Preden klikneš, poskusi sam uganiti naslednji korak.</p>' + c.izpeljave.map(d => derivHTML(meta.slug, d)).join('');
  h += '<h2><span class="num">6</span>Pogoste napake</h2><ul class="napake">' + c.napake.map(x => '<li>' + x + '</li>').join('') + '</ul>';
  h += '<h2><span class="num">7</span>Za formular</h2><div class="zaform"><div class="hd">' + meta.n + '. ' + meta.title + '</div>' + c.formular + '</div>';
  h += '<h2><span class="num">8</span>Na izpitu</h2><ul class="izpit">' + c.izpit.map(x => '<li>' + x + '</li>').join('') + '</ul>';
  h += '<div class="done-box"><label class="chk"><input type="checkbox" id="doneChk"' + (S.done[meta.slug] ? ' checked' : '') + '> Predelano ✓</label></div>';
  const i = CHAPTERS.indexOf(meta), prev = CHAPTERS[i - 1], next = CHAPTERS[i + 1];
  h += '<div class="navbtns">' + (prev ? '<a href="#' + prev.slug + '"><button>← ' + prev.n + '. ' + prev.title + '</button></a>' : '<span></span>') + (next ? '<a href="#' + next.slug + '"><button>' + next.n + '. ' + next.title + ' →</button></a>' : '<span></span>') + '</div>';
  return h;
}
function bindChapter(root, meta, c) {
  bindDerivs(root);
  $$('.viz', root).forEach(el => { const v = c.viz[+el.dataset.viz]; try { v.build($('.vhost', el)); } catch (e) { console.error(e); } });
  $('#doneChk', root).onchange = (e) => { if (e.target.checked) S.done[meta.slug] = true; else delete S.done[meta.slug]; save(); buildNav(meta.slug); };
}
function soonHTML(meta) {
  return '<h1><span class="muted">' + meta.n + '.</span> ' + meta.title + '</h1><div class="card"><span class="badge soon">v pripravi</span><p>To poglavje še nastaja. Vsebina: ' + meta.d + '.</p></div>';
}

/* =========================================================
   ZAČETNA STRAN in MOJ FORMULAR
   ========================================================= */
function homeHTML() {
  let h = '<h1>Fizika I – izpit</h1><p class="meta">Mehanika in toplota, AE, FE Ljubljana. Ta stran samo <b>razlaga snov</b>: intuicija, interaktivni grafi in animacije ter izpeljave korak za korakom. Vaj in rešenih nalog tu ni.</p>';
  h += '<div class="card small"><b>Kako se učiti:</b> preberi intuicijo → premikaj drsnike in opazuj → preberi formule → izpeljave odkrivaj korak za korakom in pred vsakim klikom ugani naslednji korak → okvirček »Za formular« prepiši na svoj A4 list → odkljukaj »Predelano ✓«.</div>';
  h += '<h2>Poglavja</h2><div class="cards">' + CHAPTERS.map(m => {
    const ready = !!CH[m.slug], done = !!S.done[m.slug];
    return '<a class="chcard' + (done ? ' done' : '') + (ready ? '' : ' soon') + '" href="#' + m.slug + '"><div class="t"><span class="n">' + m.n + '.</span>' + m.title + (done ? ' <span style="color:var(--ok)">✓</span>' : '') + '</div><div class="d">' + m.d + (ready ? '' : ' · <i>v pripravi</i>') + '</div></a>';
  }).join('') + '</div>';
  h += '<h2>Vse izpeljave</h2><p class="small muted">Pred izpitom jih ponavljaj – izpeljave na izpitu nadomeščajo ustni del.</p><ul class="izplist">';
  for (const m of CHAPTERS) {
    const c = CH[m.slug]; if (!c) continue;
    h += '<li><b>' + m.n + '. ' + m.title + '</b><ul>' + c.izpeljave.map(d => '<li><a href="#' + m.slug + ':izp-' + m.slug + '-' + d.id + '">' + d.title + '</a></li>').join('') + '</ul></li>';
  }
  const ns = CHAPTERS.filter(m => !CH[m.slug]).length;
  if (ns) h += '<li class="muted">… izpeljave ostalih ' + ns + ' poglavij bodo dodane, ko bodo poglavja narejena.</li>';
  h += '</ul>';
  h += '<h2>Moj formular</h2><p>Vsi okvirčki »Za formular« na eni strani, pripravljeni za tiskanje na A4. <a href="#formular">Odpri »Moj formular« →</a></p>';
  return h;
}
function formularHTML() {
  let h = '<div class="noprint"><h1>Moj formular</h1><p class="meta">Vsi okvirčki »Za formular« iz vseh poglavij. Dovoljen je en list A4, ena stran. Natisni z gumbom (ali Deli → Natisni na telefonu).</p><div class="row" style="margin-bottom:10px"><button class="primary" onclick="window.print()">🖨 Natisni / shrani PDF</button></div></div>';
  h += '<h1 class="printonly" style="display:none">Fizika I – formular</h1><div class="print-cols">';
  for (const m of CHAPTERS) { const c = CH[m.slug]; if (c) h += '<div class="zaform"><div class="hd">' + m.n + '. ' + m.title + '</div>' + c.formular + '</div>'; }
  h += '</div>';
  return h;
}

/* =========================================================
   NAVIGACIJA, TEMA, USMERJANJE
   ========================================================= */
function updCounter() { const e = $('#cntDone'); if (e) e.textContent = CHAPTERS.filter(m => S.done[m.slug]).length + '/' + CHAPTERS.length; }
function buildNav(active) {
  let h = '<a href="#domov" data-r="domov">🏠 Začetna stran</a><a href="#formular" data-r="formular">📄 Moj formular</a><div class="sec">Poglavja</div>';
  for (const m of CHAPTERS) h += '<a href="#' + m.slug + '" data-r="' + m.slug + '" class="' + (CH[m.slug] ? '' : 'soon') + '"><span class="tn">' + m.n + '</span><span>' + m.title + '</span>' + (S.done[m.slug] ? '<span class="tick">✓</span>' : '') + '</a>';
  const nav = $('#side'); nav.innerHTML = h;
  $$('a', nav).forEach(a => { if (a.dataset.r === active) a.classList.add('active'); a.addEventListener('click', closeMenu); });
  updCounter();
}
function openMenu() { $('#side').classList.add('open'); $('#backdrop').classList.add('show'); $('#menuBtn').setAttribute('aria-expanded', 'true'); }
function closeMenu() { $('#side').classList.remove('open'); $('#backdrop').classList.remove('show'); $('#menuBtn').setAttribute('aria-expanded', 'false'); }
const THEMES = ['system', 'light', 'dark'], THEME_TXT = { system: 'Sistem', light: 'Svetla', dark: 'Temna' };
function applyTheme() {
  const t = S.theme || 'system';
  if (t === 'system') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
  $('#themeBtn').textContent = '🌓 ' + THEME_TXT[t];
  COL = null; LIVE.forEach(v => v.redraw());
}
function route() {
  LIVE.forEach(v => v.destroy()); LIVE.clear();
  const raw = decodeURIComponent((location.hash || '#domov').slice(1));
  const [r, anchor] = raw.split(':');
  const main = $('#main');
  let html, bind = null, key = r;
  const meta = CHAPTERS.find(m => m.slug === r);
  if (meta) {
    const c = CH[meta.slug];
    if (c) { html = chapterHTML(meta, c); bind = (root) => bindChapter(root, meta, c); }
    else html = soonHTML(meta);
  } else if (r === 'formular') html = formularHTML();
  else { key = 'domov'; html = homeHTML(); }
  main.innerHTML = '<div class="page">' + html + '</div>';
  const root = main.firstElementChild;
  renderMath(root);
  bind && bind(root);
  buildNav(key);
  if (anchor) { const el = document.getElementById(anchor); if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 30); }
  else window.scrollTo(0, 0);
}
function start() {
  applyTheme();
  $('#themeBtn').onclick = () => { S.theme = THEMES[(THEMES.indexOf(S.theme || 'system') + 1) % 3]; save(); applyTheme(); };
  $('#menuBtn').onclick = () => ($('#side').classList.contains('open') ? closeMenu() : openMenu());
  $('#backdrop').onclick = closeMenu;
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { COL = null; LIVE.forEach(v => v.redraw()); });
  window.addEventListener('hashchange', route);
  route();
  if (!storeOK) save();
}
document.addEventListener('DOMContentLoaded', start);
