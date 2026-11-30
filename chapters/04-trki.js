/* 4. poglavje: Gibalna količina in trki */
'use strict';
(() => {
const g = 9.81, DEG = Math.PI / 180;
function cart(ctx, x, y, w, h, col, txt) {
  const C = colors();
  ctx.fillStyle = col; ctx.strokeStyle = C.fg; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y - h, w, h, 5) : ctx.rect(x, y - h, w, h); ctx.fill(); ctx.stroke();
  dot(ctx, x + w * 0.25, y + 4, 5, C.fg); dot(ctx, x + w * 0.75, y + 4, 5, C.fg);
  label(ctx, txt, x + w / 2, y - h / 2, C.bg, { a: 'center', b: 1, size: 12 });
}

/* ---------- (a) trk dveh vozičkov ---------- */
function vizTrk(host) {
  const sp = [
    { k: 'm1', lab: 'masa <i>m</i>₁', min: 0.5, max: 5, step: 0.1, val: 1, unit: 'kg', d: 1 },
    { k: 'm2', lab: 'masa <i>m</i>₂ (miruje)', min: 0.5, max: 5, step: 0.1, val: 3, unit: 'kg', d: 1 },
    { k: 'v1', lab: 'hitrost <i>v</i>₁', min: 0.5, max: 4, step: 0.1, val: 2, unit: 'm/s', d: 1 }
  ];
  const { st, ro, cv } = vizBase(host, sp, '', segHTML('tip', [['proz', 'prožni trk'], ['neproz', 'neprožni (sprimeta se)']], 'proz'));
  st.tip = 'proz';
  const after = () => {
    const M = st.m1 + st.m2;
    return st.tip === 'proz' ? [(st.m1 - st.m2) / M * st.v1, 2 * st.m1 / M * st.v1] : [st.m1 * st.v1 / M, st.m1 * st.v1 / M];
  };
  const L = 6, gap = 2.2;                      // dolžina tira [m], začetna razdalja med vozičkoma
  const tHit = () => gap / st.v1;
  const viz = makeViz(cv, { aspect: 0.62, minH: 230, maxH: 340, tMax: 8,
    step(t) { if (t > tHit() + 4) viz.pause(); },
    draw(c, t) {
      clear(c);
      const C = colors(), ctx = c.ctx, k = (c.w - 20) / L, base = c.h * 0.45;
      const w1 = 26 + st.m1 * 7, w2 = 26 + st.m2 * 7;
      const [u1, u2] = after(), th = tHit();
      const x2s = 1 + gap;                       // začetna lega levega roba vozička 2 [m]
      let x1, x2;
      if (t < th) { x1 = 1 + st.v1 * t - w1 / k; x2 = x2s; }
      else { x1 = 1 + gap - w1 / k + u1 * (t - th); x2 = x2s + u2 * (t - th); }
      ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(4, base + 10); ctx.lineTo(c.w - 4, base + 10); ctx.stroke();
      const X = (m) => 10 + m * k;
      cart(ctx, X(x1), base, w1, 22, C.c1, 'm₁');
      cart(ctx, X(x2), base, w2, 22, C.c2, 'm₂');
      const va = t < th ? st.v1 : u1, vb = t < th ? 0 : u2, sc = 18;
      if (Math.abs(va) > 0.01) { arrow(ctx, X(x1) + w1 / 2, base - 34, X(x1) + w1 / 2 + va * sc, base - 34, C.vel, 3); }
      if (Math.abs(vb) > 0.01) { arrow(ctx, X(x2) + w2 / 2, base - 34, X(x2) + w2 / 2 + vb * sc, base - 34, C.vel, 3); }
      // stolpca G in W_k pred / po
      const M = st.m1 + st.m2, G0 = st.m1 * st.v1, W0 = 0.5 * st.m1 * st.v1 ** 2;
      const G1 = st.m1 * u1 + st.m2 * u2, W1 = 0.5 * st.m1 * u1 ** 2 + 0.5 * st.m2 * u2 ** 2;
      const top = base + 30, H = c.h - top - 22, bw = Math.min(46, c.w / 10);
      const bars = [['G pred', G0, G0, C.c4], ['G po', G1, G0, C.c4], ['Wk pred', W0, W0, C.c3], ['Wk po', W1, W0, C.c3]];
      bars.forEach((b, i) => {
        const xx = 20 + i * (bw + 22) + (i > 1 ? 24 : 0), bh = H * Math.abs(b[1]) / b[2] * 0.85;
        ctx.fillStyle = withAlpha(b[3], i % 2 ? 1 : 0.55); ctx.fillRect(xx, top + H - bh, bw, bh);
        label(ctx, b[0], xx + bw / 2, top + H + 10, C.fg, { a: 'center', size: 11 });
        label(ctx, fmt(b[1], 2), xx + bw / 2, top + H - bh - 8, C.fg, { a: 'center', size: 11 });
      });
      ro.innerHTML = '<span class="k">po trku: <i>v</i>₁′ = <b>' + fmt(u1, 2) + ' m/s</b>' + (u1 < -1e-9 ? ' (odbije se nazaj)' : Math.abs(u1) < 1e-9 ? ' (ustavi se)' : '') + '</span><span class="k"><i>v</i>₂′ = <b>' + fmt(u2, 2) + ' m/s</b></span><br>' +
        '<i>G</i> pred = ' + fmt(G0, 2) + ' kg m/s, po = ' + fmt(G1, 2) + ' kg m/s · <i>W</i><sub>k</sub> pred = ' + fmt(W0, 2) + ' J, po = ' + fmt(W1, 2) + ' J' + (st.tip === 'neproz' ? ' (izguba ' + fmt(W0 - W1, 2) + ' J)' : '');
    } });
  const re = () => { viz.pause(); viz.reset(); };
  bindSliders(host, sp, st, re); bindSeg(host, 'tip', st, re);
}

/* ---------- (b) veriga: klanec → trk → trenje ---------- */
function vizVeriga(host) {
  const sp = [
    { k: 'h', lab: 'višina klanca <i>h</i>', min: 0.2, max: 2, step: 0.05, val: 0.8, unit: 'm', d: 2 },
    { k: 'm1', lab: 'masa klade <i>m</i>₁', min: 0.5, max: 4, step: 0.1, val: 1, unit: 'kg', d: 1 },
    { k: 'm2', lab: 'masa mirujoče klade <i>m</i>₂', min: 0.5, max: 4, step: 0.1, val: 1, unit: 'kg', d: 1 },
    { k: 'k', lab: 'trenje na ravnini <i>k</i><sub>tr</sub>', min: 0.1, max: 0.8, step: 0.01, val: 0.3, d: 2 }
  ];
  const { st, ro, cv } = vizBase(host, sp);
  const phi = 35 * DEG;
  const P = () => {
    const vb = Math.sqrt(2 * g * st.h), t1 = Math.sqrt(2 * (st.h / Math.sin(phi)) / (g * Math.sin(phi)));
    const d = 0.6, t2 = d / vb;                       // vožnja do mirujoče klade (ravnina pred njo je gladka)
    const vp = st.m1 * vb / (st.m1 + st.m2), s = vp * vp / (2 * st.k * g), t3 = vp / (st.k * g);
    return { vb, t1, d, t2, vp, s, t3 };
  };
  const viz = makeViz(cv, { aspect: 0.75, minH: 270, maxH: 400, tMax: 30,
    step(t) { const q = P(); if (t > q.t1 + q.t2 + q.t3 + 0.5) viz.pause(); },
    draw(c, t) {
      clear(c);
      const C = colors(), ctx = c.ctx, q = P(), Lx = st.h / Math.tan(phi);
      const total = Lx + q.d + q.s + 0.5, k = Math.min((c.w - 30) / total, (c.h * 0.45) / st.h);
      const ox = 12, oy = c.h * 0.82, X = (x) => ox + x * k, Y = (y) => oy - y * k;
      ctx.fillStyle = C.panel; ctx.beginPath(); ctx.moveTo(X(0), Y(st.h)); ctx.lineTo(X(Lx), Y(0)); ctx.lineTo(X(0), Y(0)); ctx.fill();
      ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), Y(st.h)); ctx.lineTo(X(Lx), Y(0)); ctx.lineTo(c.w - 4, Y(0)); ctx.stroke();
      ctx.strokeStyle = C.c2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(Lx + q.d), Y(0)); ctx.lineTo(c.w - 4, Y(0)); ctx.stroke();
      // faza in lega
      let phase, x1, y1, x2 = Lx + q.d, v = 0;
      const b = 0.12;                                    // velikost klade [m] (risba)
      if (t < q.t1) { phase = 0; const s = 0.5 * g * Math.sin(phi) * t * t, f = s / (st.h / Math.sin(phi)); x1 = Lx * f; y1 = st.h * (1 - f); v = g * Math.sin(phi) * t; }
      else if (t < q.t1 + q.t2) { phase = 0; x1 = Lx + q.vb * (t - q.t1); y1 = 0; v = q.vb; }
      else { phase = t < q.t1 + q.t2 + 0.25 ? 1 : 2; const tt = Math.min(t - q.t1 - q.t2, q.t3); const s = q.vp * tt - 0.5 * st.k * g * tt * tt; x1 = Lx + q.d + s; x2 = x1; y1 = 0; v = q.vp - st.k * g * tt; }
      const bw = Math.max(14, b * k), bh = 14;
      const drawBlock = (x, y, col, ang) => { ctx.save(); ctx.translate(X(x), Y(y)); ctx.rotate(ang); ctx.fillStyle = col; ctx.strokeStyle = C.fg; ctx.lineWidth = 1.5; ctx.fillRect(-bw, -bh, bw, bh); ctx.strokeRect(-bw, -bh, bw, bh); ctx.restore(); };
      const ang = (t < q.t1) ? phi : 0;
      if (phase < 1 || t < q.t1 + q.t2) { drawBlock(x2 + bw / k, 0, C.c2, 0); }
      drawBlock(x1, y1, C.c1, ang);
      if (t >= q.t1 + q.t2) drawBlock(x2 + bw / k, 0, C.c2, 0);
      const laws = ['1. klanec: ohranitev energije', '2. trk: ohranitev gibalne količine', '3. drsenje: delo trenja'];
      laws.forEach((l, i) => { label(ctx, l, 8, 14 + i * 18, i === phase ? C.accent : withAlpha(C.muted, 0.6), { size: 12, b: i === phase }); });
      ro.innerHTML = '<span class="k"><i>v</i> ob vznožju = √(2<i>gh</i>) = <b>' + fmt(q.vb, 2) + ' m/s</b></span><span class="k"><i>v</i>′ po trku = <b>' + fmt(q.vp, 2) + ' m/s</b></span><span class="k">pot do ustavitve <i>s</i> = <b>' + fmt(q.s, 2) + ' m</b></span><br>trenutna hitrost: ' + fmt(Math.max(0, v), 2) + ' m/s';
    } });
  bindSliders(host, sp, st, () => { viz.pause(); viz.reset(); });
}

/* ---------- (c) raketa razpade, težišče leti naprej ---------- */
function vizRaketa(host) {
  const sp = [
    { k: 'f', lab: 'delež mase sprednjega kosa', min: 0.2, max: 0.8, step: 0.05, val: 0.4, d: 2 },
    { k: 'dv', lab: 'moč eksplozije (sprememba hitrosti)', min: 0, max: 20, step: 0.5, val: 8, unit: 'm/s', d: 1 }
  ];
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--c1)">kos 1</span><span style="--lc:var(--c2)">kos 2</span><span style="--lc:var(--fg)">težišče</span></div>');
  const v0 = 30, a0 = 60 * DEG, vx = v0 * Math.cos(a0), vy0 = v0 * Math.sin(a0), te = vy0 / g; // eksplozija v vrhu
  const pos = (t, x0, y0, ux, uy) => [x0 + ux * t, y0 + uy * t - 0.5 * g * t * t];
  const pieces = () => {
    const xe = vx * te, ye = vy0 * te - 0.5 * g * te * te;
    // vodoravni sunek: m1·Δv1 + m2·Δv2 = 0
    const m1 = st.f, m2 = 1 - st.f, d1 = st.dv * m2, d2 = -st.dv * m1;
    const land = (y, uy) => (uy + Math.sqrt(uy * uy + 2 * g * y)) / g;
    return { xe, ye, p1: [vx + d1, 0], p2: [vx + d2, 0], tl: land(ye, 0), m1, m2 };
  };
  const Tend = () => te + pieces().tl;
  const viz = makeViz(cv, { aspect: 0.7, minH: 260, maxH: 400, tMax: 20,
    step(t) { if (t >= Tend()) { viz.t = Tend(); viz.pause(); } },
    draw(c, t) {
      clear(c);
      const C = colors(), ctx = c.ctx, q = pieces();
      const R = 2 * vx * te, xmax = Math.max(R, q.xe + (vx + st.dv) * q.tl) * 1.05, ymax = q.ye * 1.25;
      const k = Math.min((c.w - 20) / xmax, (c.h - 30) / ymax), X = (x) => 10 + x * k, Y = (y) => c.h - 16 - y * k;
      ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(c.w, Y(0)); ctx.stroke();
      // prvotna parabola (črtkano)
      const pts = []; for (let i = 0; i <= 80; i++) { const tt = 2 * te * i / 80; const p = pos(tt, 0, 0, vx, vy0); pts.push([X(p[0]), Y(p[1])]); }
      polyline(ctx, pts, withAlpha(C.fg, 0.35), 1.5, [5, 5]);
      const tt = Math.min(t, Tend());
      if (tt < te) {
        const p = pos(tt, 0, 0, vx, vy0); dot(ctx, X(p[0]), Y(p[1]), 7, C.c4, C.bg);
      } else {
        const s = tt - te, a = pos(s, q.xe, q.ye, q.p1[0], q.p1[1]), b = pos(s, q.xe, q.ye, q.p2[0], q.p2[1]);
        const tr = (u) => { const o = []; for (let i = 0; i <= 30; i++) { const z = s * i / 30; const p = pos(z, q.xe, q.ye, u[0], u[1]); o.push([X(p[0]), Y(p[1])]); } return o; };
        polyline(ctx, tr(q.p1), withAlpha(C.c1, 0.6), 1.5); polyline(ctx, tr(q.p2), withAlpha(C.c2, 0.6), 1.5);
        dot(ctx, X(a[0]), Y(a[1]), 4 + 6 * q.m1, C.c1, C.bg); dot(ctx, X(b[0]), Y(b[1]), 4 + 6 * q.m2, C.c2, C.bg);
        const cx = q.m1 * a[0] + q.m2 * b[0], cy = q.m1 * a[1] + q.m2 * b[1];
        ctx.strokeStyle = withAlpha(C.muted, 0.6); ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.lineTo(X(b[0]), Y(b[1])); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(cx) - 7, Y(cy)); ctx.lineTo(X(cx) + 7, Y(cy)); ctx.moveTo(X(cx), Y(cy) - 7); ctx.lineTo(X(cx), Y(cy) + 7); ctx.stroke();
        label(ctx, 'T', X(cx) + 8, Y(cy) - 8, C.fg, { b: 1 });
      }
      ro.innerHTML = 'Eksplozija v najvišji točki. Sunek je notranji: <i>m</i>₁Δ<i>v</i>₁ + <i>m</i>₂Δ<i>v</i>₂ = 0, zato težišče <b>T</b> nadaljuje po črtkani paraboli' + (tt >= Tend() - 1e-6 ? ' – dokler kosa ne zadeneta tal (tla delujeta z zunanjo silo).' : '.');
    } });
  bindSliders(host, sp, st, () => { viz.pause(); viz.reset(); });
}

registerChapter({
  slug: 'trki',
  intuicija: R`<p>Tovornjak in kolo z enako hitrostjo – katerega je težje ustaviti? Tovornjak, ker ima večjo <b>gibalno količino</b>: masa krat hitrost. Gibalna količina meri »količino gibanja« in ima smer.</p>
<p>Ko trčita dve telesi, druga na drugo delujeta z enako velikima, nasprotnima silama (3. Newtonov zakon) enako dolgo. Kar eno pridobi, drugo izgubi. Zato se <b>skupna gibalna količina pri trku ohrani</b> – če zunanje sile (trenje) med kratkim trkom ne naredijo veliko.</p>
<p>Energija pa se pri trku lahko izgubi. Če se telesi sprimeta (kepa plastelina na vozičku), del kinetične energije postane toplota in deformacija – to je <b>neprožni trk</b>. Če se odbijeta kot biljardni krogli, se ohrani tudi kinetična energija – <b>prožni trk</b>.</p>
<p>Izpitne naloge so pogosto »verige«: klada zdrsne po klancu (energija), trči (gibalna količina), nato drsi do ustavitve (delo trenja). Ključ je, da za vsak odsek izbereš pravi zakon in ga ne prenašaš čez trk.</p>
<p>Še ena posledica: notranje sile ne morejo premakniti <b>težišča</b>. Če raketa v zraku razpade, kosi letijo vsak po svoje, njihovo težišče pa nadaljuje po isti paraboli.</p>`,
  kolicine: [
    ['gibalna količina', R`\vec G=m\vec v`, R`\mathrm{kg\,m/s}`, 'vektor; kaže v smeri hitrosti'],
    ['sunek sile', R`\int\vec F\,dt`, R`\mathrm{N\,s}`, 'sprememba gibalne količine'],
    ['hitrost pred trkom', R`v_1,\ v_2`, R`\mathrm{m/s}`, 's predznakom (izberi pozitivno smer)'],
    ['hitrost po trku', R`v_1',\ v_2'`, R`\mathrm{m/s}`, 'enako, s predznakom'],
    ['skupna hitrost (neprožni trk)', R`v'`, R`\mathrm{m/s}`, 'telesi se po trku gibljeta skupaj'],
    ['težišče', R`x_T`, R`\mathrm{m}`, 'z masami utežena povprečna lega sistema']
  ],
  viz: [
    { title: 'Trk dveh vozičkov', opis: 'Voziček \\(m_1\\) trči v mirujoči voziček \\(m_2\\). Stolpci kažejo gibalno količino in kinetično energijo pred trkom in po njem.', build: vizTrk,
      poskusi: ['Prožni trk z \\(m_1\\lt m_2\\): prvi voziček se odbije nazaj. Z \\(m_1=m_2\\): prvi obstane, drugi odpelje z isto hitrostjo.', 'Primerjaj stolpca \\(G\\): pri obeh vrstah trka sta enaka. \\(W_k\\) je enak samo pri prožnem trku.', 'Neprožni trk z \\(m_2\\gg m_1\\): izgubi se skoraj vsa kinetična energija.'] },
    { title: 'Veriga izpitne naloge: klanec → trk → trenje', opis: 'Klada zdrsne po klancu brez trenja, se sprime z mirujočo klado in obe drsita do ustavitve. Poudarjen je zakon, ki velja na trenutnem odseku.', build: vizVeriga,
      poskusi: ['Opazuj, kako se poudarek premika: vsak odsek ima svoj zakon.', 'Podvoji \\(m_2\\) pri \\(m_1=1\\) kg: hitrost po trku pade, pot do ustavitve pa veliko bolj (\\(s\\propto v\'^2\\)).', 'Zakaj ne smeš napisati \\(mgh=k_{tr}(m_1+m_2)g\\,s\\) čez cel postopek? Ker se pri trku izgubi energija.'] },
    { title: 'Raketa razpade v zraku', opis: 'V najvišji točki raketa razpade na dva kosa. Križec je težišče obeh kosov.', build: vizRaketa,
      poskusi: ['Pritisni ▶ in opazuj križec: ostane na črtkani paraboli, kot da eksplozije ne bi bilo.', 'Spremeni delež mase: lažji kos odleti hitreje, težišče pa ostane na paraboli.', 'Ko kosa padeta na tla, se težišče ustavi – tla so zunanja sila.'] }
  ],
  formule: [
    [R`\vec G=m\vec v`, 'Gibalna količina posameznega telesa.'],
    [R`\int\vec F\,dt=\Delta\vec G`, 'Sunek sile spremeni gibalno količino (oblika 2. Newtonovega zakona).'],
    [R`\sum\vec F_{zun}=0\ \Rightarrow\ \sum m_i\vec v_i=\text{konst.}`, 'Ohranitev gibalne količine sistema. Pri trku velja, ker so trkovne sile notranje.'],
    [R`m_1v_1+m_2v_2=(m_1+m_2)\,v'`, 'Popolnoma neprožni trk: telesi se sprimeta.'],
    [R`\Delta W_k=-\frac{m_1m_2}{2(m_1+m_2)}\,v_1^2`, 'Izguba kinetične energije pri neprožnem trku z mirujočim telesom (\\(v_2=0\\)).'],
    [R`v_1'=\frac{m_1-m_2}{m_1+m_2}\,v_1,\qquad v_2'=\frac{2m_1}{m_1+m_2}\,v_1`, 'Prožni trk z mirujočim telesom: ohranita se \\(G\\) in \\(W_k\\).'],
    [R`x_T=\frac{\sum m_ix_i}{\sum m_i},\qquad M\vec a_T=\sum\vec F_{zun}`, 'Težišče sistema se giblje, kot da bi vsa masa bila v njem in bi nanj delovale le zunanje sile.']
  ],
  izpeljave: [
    { id: 'prozni', title: 'Končni hitrosti pri prožnem trku',
      uvod: 'Telo \\(m_1\\) s hitrostjo \\(v_1\\) prožno trči v mirujoče telo \\(m_2\\). Iščemo \\(v_1\'\\) in \\(v_2\'\\).',
      steps: [
        [R`m_1v_1=m_1v_1'+m_2v_2'`, 'Ohranitev gibalne količine (zunanje sile med trkom zanemarimo).'],
        [R`\tfrac12m_1v_1^2=\tfrac12m_1v_1'^2+\tfrac12m_2v_2'^2`, 'Ohranitev kinetične energije – to velja samo pri prožnem trku.'],
        [R`m_1(v_1-v_1')=m_2v_2'`, 'Prvo enačbo preuredimo: člene z \\(m_1\\) na levo.'],
        [R`m_1(v_1-v_1')(v_1+v_1')=m_2v_2'^2`, 'Drugo enačbo pomnožimo z 2, preuredimo in uporabimo \\(a^2-b^2=(a-b)(a+b)\\).'],
        [R`v_1+v_1'=v_2'`, 'Drugo delimo s prvo (velja, če je \\(v_1\\ne v_1\'\\), torej če do trka sploh pride).'],
        [R`m_1(v_1-v_1')=m_2(v_1+v_1')\ \Rightarrow\ v_1'=\frac{m_1-m_2}{m_1+m_2}\,v_1`, 'Vstavimo \\(v_2\'\\) v prvo enačbo in izrazimo \\(v_1\'\\).'],
        [R`v_2'=v_1+v_1'=\frac{2m_1}{m_1+m_2}\,v_1`, 'Iz koraka 5.']
      ], sklep: '\\(m_1\\lt m_2\\): \\(v_1\'\\lt 0\\), prvo telo se odbije nazaj. \\(m_1=m_2\\): \\(v_1\'=0\\), \\(v_2\'=v_1\\) – telesi si izmenjata hitrosti. \\(m_1>m_2\\): obe gresta naprej.' },
    { id: 'neprozni', title: 'Neprožni trk in izguba energije',
      uvod: 'Telo \\(m_1\\) s hitrostjo \\(v_1\\) trči v mirujoče telo \\(m_2\\) in se z njim sprime.',
      steps: [
        [R`m_1v_1=(m_1+m_2)\,v'\quad\Rightarrow\quad v'=\frac{m_1}{m_1+m_2}\,v_1`, 'Ohranitev gibalne količine; po trku imata telesi skupno hitrost.'],
        [R`\Delta W_k=\tfrac12(m_1+m_2)v'^2-\tfrac12m_1v_1^2`, 'Primerjamo kinetično energijo po trku in pred njim.'],
        [R`\begin{aligned}&=\tfrac12m_1v_1^2\left(\frac{m_1}{m_1+m_2}-1\right)\\&=-\frac{m_1m_2}{2(m_1+m_2)}\,v_1^2\end{aligned}`, 'Vstavimo \\(v\'\\) in izpostavimo \\(\\tfrac12m_1v_1^2\\).']
      ], sklep: 'Izguba je vedno negativna (energija preide v toploto in deformacijo). Zato v »verigi« energijskega zakona ne smeš uporabiti čez trk.' },
    { id: 'vzmet', title: 'Trk s klado na vzmeti: največji skrček',
      uvod: 'Telo \\(m_1\\) s hitrostjo \\(v_1\\) zadene klado \\(m_2\\), pritrjeno na vzmet s konstanto \\(k\\), in se z njo sprime. Podlaga je gladka.',
      steps: [
        [R`v'=\frac{m_1v_1}{m_1+m_2}`, 'Trk je kratek, vzmet se med njim še ne skrči → ohranitev gibalne količine.'],
        [R`\tfrac12(m_1+m_2)v'^2=\tfrac12kx_{max}^2`, 'Po trku ni trenja: kinetična energija se v celoti shrani v vzmet. Pri največjem skrčku je hitrost 0.'],
        [R`x_{max}=v'\sqrt{\frac{m_1+m_2}{k}}=\frac{m_1v_1}{\sqrt{k(m_1+m_2)}}`, 'Izrazimo skrček in vstavimo \\(v\'\\).']
      ] },
    { id: 'tezisce', title: 'Zakaj notranje sile ne premaknejo težišča',
      uvod: 'Sistem dveh teles. Na vsako delujejo notranja sila drugega telesa in zunanje sile.',
      steps: [
        [R`x_T=\frac{m_1x_1+m_2x_2}{m_1+m_2}`, 'Definicija lege težišča.'],
        [R`(m_1+m_2)\,a_T=m_1a_1+m_2a_2`, 'Odvajamo dvakrat po času.'],
        [R`m_1a_1=F_{12}+F_{1,zun},\qquad m_2a_2=F_{21}+F_{2,zun}`, '2. Newtonov zakon za vsako telo posebej.'],
        [R`F_{12}=-F_{21}\quad\Rightarrow\quad (m_1+m_2)\,a_T=F_{1,zun}+F_{2,zun}`, 'Po 3. Newtonovem zakonu se notranji sili odštejeta.'],
        [R`a_T=\frac{\sum F_{zun}}{M}=-g\ \ (\text{raketa v zraku})`, 'Pri raketi je edina zunanja sila teža, zato se težišče giblje kot prosto vrženo telo – tudi po eksploziji.']
      ] }
  ],
  napake: [
    'Pri neprožnem trku uporabiš ohranitev kinetične energije. Ohranja se samo gibalna količina.',
    'Pozabiš predznak hitrosti, ko se telesi gibljeta drug proti drugemu (ali ko se telo odbije nazaj).',
    'V verižni nalogi napišeš en energijski zakon od vrha klanca do ustavitve – čez trk energija ne velja.',
    'Po neprožnem trku za maso v trenju ali vzmeti vzameš samo \\(m_1\\) namesto \\(m_1+m_2\\).'
  ],
  formular: R`\(G=mv\), \(\int F\,dt=\Delta G\) · trk: \(\sum m_iv_i=\)konst.<br>
neprožni: \(v'=\frac{m_1v_1+m_2v_2}{m_1+m_2}\), \(\Delta W_k=-\frac{m_1m_2v_1^2}{2(m_1+m_2)}\)<br>
prožni (\(v_2=0\)): \(v_1'=\frac{m_1-m_2}{m_1+m_2}v_1\), \(v_2'=\frac{2m_1}{m_1+m_2}v_1\); \(m_1=m_2\): izmenjava<br>
vzmet: \(x_{max}=\frac{m_1v_1}{\sqrt{k(m_1+m_2)}}\) · \(x_T=\frac{\sum m_ix_i}{M}\), \(Ma_T=\sum F_{zun}\)`,
  izpit: [
    '<b>Najpogostejša računska naloga</b> (7 od 10 rokov).',
    'Verige: klanec → trk → trenje ali klanec (hitrost po trku, pot do ustavitve, višina).',
    'Prožni trk vozičkov: v katero smer gre lažji voziček po trku.',
    'Trk s klado na vzmeti: največji skrček vzmeti.'
  ]
});
})();
