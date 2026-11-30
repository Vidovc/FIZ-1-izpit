/* 6. poglavje: Nihanje */
'use strict';
(() => {
const g = 9.81, DEG = Math.PI / 180;
function spring(ctx, x1, y, x2, col, turns = 10, amp = 9) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y);
  const L = x2 - x1, lead = 8;
  ctx.lineTo(x1 + lead, y);
  for (let i = 0; i <= turns * 2; i++) { const xx = x1 + lead + (L - 2 * lead) * i / (turns * 2); ctx.lineTo(xx, y + (i % 2 ? -amp : amp) * (i === 0 || i === turns * 2 ? 0 : 1)); }
  ctx.lineTo(x2, y); ctx.stroke(); ctx.restore();
}

/* ---------- (a) masa na vzmeti z grafi x(t), v(t), a(t) ---------- */
function vizVzmet(host) {
  const sp = [
    { k: 'm', lab: 'masa <i>m</i>', min: 0.1, max: 2, step: 0.05, val: 0.5, unit: 'kg', d: 2 },
    { k: 'k', lab: 'konstanta vzmeti <i>k</i>', min: 2, max: 50, step: 1, val: 20, unit: 'N/m', d: 0 }
  ];
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--c1)"><i>x</i>(<i>t</i>)</span><span style="--lc:var(--c3)"><i>v</i>(<i>t</i>)</span><span style="--lc:var(--c2)"><i>a</i>(<i>t</i>)</span></div>');
  const x0 = 0.1, WIN = 5;   // amplituda [m], okno grafa [s]
  const w0 = () => Math.sqrt(st.k / st.m);
  const viz = makeViz(cv, { aspect: 1.05, minH: 360, maxH: 520,
    draw(c, t) {
      clear(c);
      const C = colors(), ctx = c.ctx, w = w0();
      const X = (tt) => x0 * Math.cos(w * tt), V = (tt) => -x0 * w * Math.sin(w * tt), A = (tt) => -x0 * w * w * Math.cos(w * tt);
      // vzmet in masa
      const y0 = 40, wallX = 14, eqX = c.w * 0.5, k = (c.w * 0.32) / x0, bw = 22 + st.m * 14;
      ctx.fillStyle = C.panel; ctx.fillRect(0, y0 - 26, wallX, 52); ctx.strokeStyle = C.fg; ctx.beginPath(); ctx.moveTo(wallX, y0 - 26); ctx.lineTo(wallX, y0 + 26); ctx.stroke();
      const xm = eqX + X(t) * k;
      spring(ctx, wallX, y0, xm - bw / 2, C.muted, 10, 8);
      ctx.fillStyle = C.c4; ctx.fillRect(xm - bw / 2, y0 - bw / 2, bw, bw);
      ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(eqX, y0 - 30); ctx.lineTo(eqX, y0 + 30); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, 'x = 0', eqX, y0 + 38, C.muted, { a: 'center', size: 11 });
      ctx.strokeStyle = C.fg; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, y0 + bw / 2 + 2); ctx.lineTo(c.w, y0 + bw / 2 + 2); ctx.stroke();
      // trije grafi v drsečem oknu
      const top = 92, gh = (c.h - top - 6) / 3, t1 = Math.max(0, t - WIN), N = 200;
      [[X, x0, 'x [m]', C.c1], [V, x0 * w, 'v [m/s]', C.c3], [A, x0 * w * w, 'a [m/s²]', C.c2]].forEach(([f, amp, lab, col], i) => {
        const box = { x: 46, y: top + i * gh + 4, w: c.w - 56, h: gh - 16 };
        const { X: PX, Y: PY } = axes(ctx, box, { xmin: t1, xmax: t1 + WIN, ymin: -amp * 1.2, ymax: amp * 1.2, ylabel: lab, xlabel: 't [s]' });
        const pts = []; for (let j = 0; j <= N; j++) { const tt = t1 + (t - t1) * j / N; pts.push([PX(tt), PY(f(tt))]); }
        polyline(ctx, pts, col, 2.2); dot(ctx, PX(t), PY(f(t)), 4, col);
      });
      ro.innerHTML = '<span class="k"><i>ω</i>₀ = √(<i>k</i>/<i>m</i>) = <b>' + fmt(w, 2) + ' s⁻¹</b></span><span class="k"><i>t</i>₀ = 2π√(<i>m</i>/<i>k</i>) = <b>' + fmt(2 * Math.PI / w, 2) + ' s</b></span><span class="k"><i>ν</i> = ' + fmt(w / (2 * Math.PI), 2) + ' Hz</span><br>amplituda <i>x</i>₀ = 0,10 m · <i>v</i><sub>max</sub> = <i>x</i>₀<i>ω</i>₀ = ' + fmt(x0 * w, 2) + ' m/s · <i>a</i><sub>max</sub> = <i>x</i>₀<i>ω</i>₀² = ' + fmt(x0 * w * w, 1) + ' m/s²';
    } });
  bindSliders(host, sp, st, () => { viz.reset(); });
}

/* ---------- (b) matematično nihalo: točno in v približku majhnih kotov ---------- */
function agm(a, b) { for (let i = 0; i < 30; i++) { const an = (a + b) / 2; b = Math.sqrt(a * b); a = an; } return a; }
function vizNihalo(host) {
  const sp = [
    { k: 'l', lab: 'dolžina <i>l</i>', min: 0.2, max: 2, step: 0.05, val: 1, unit: 'm', d: 2 },
    { k: 'p0', lab: 'začetni odmik <i>φ</i>₀', min: 5, max: 170, step: 1, val: 20, unit: '°', d: 0 }
  ];
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--c1)">točno (sin φ)</span><span style="--lc:var(--c2)">približek majhnih kotov</span></div>');
  let ph = 0, om = 0, hist = [];
  const WIN = 8;
  const rk = (dt) => {                                  // φ'' = −(g/l) sin φ, RK4
    const f = (p) => -g / st.l * Math.sin(p);
    const k1p = om, k1o = f(ph), k2p = om + k1o * dt / 2, k2o = f(ph + k1p * dt / 2);
    const k3p = om + k2o * dt / 2, k3o = f(ph + k2p * dt / 2), k4p = om + k3o * dt, k4o = f(ph + k3p * dt);
    ph += dt / 6 * (k1p + 2 * k2p + 2 * k3p + k4p); om += dt / 6 * (k1o + 2 * k2o + 2 * k3o + k4o);
  };
  const viz = makeViz(cv, { aspect: 1.05, minH: 360, maxH: 520,
    reset() { ph = st.p0 * DEG; om = 0; hist = [[0, ph]]; },
    step(t, dt) { const n = 20; for (let i = 0; i < n; i++) rk(dt / n); hist.push([t, ph]); while (hist.length && hist[0][0] < t - WIN) hist.shift(); },
    draw(c, t) {
      clear(c);
      const C = colors(), ctx = c.ctx, w0 = Math.sqrt(g / st.l), p0 = st.p0 * DEG;
      const ph0 = p0 * Math.cos(w0 * t);
      const topH = c.h * 0.5, px = c.w / 2, py = 18, Lpx = (topH - 40) * st.l / 2;
      ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px - 40, py); ctx.lineTo(px + 40, py); ctx.stroke();
      ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + Lpx + 14); ctx.stroke(); ctx.setLineDash([]);
      const draw1 = (a, col, alpha) => { const bx = px + Lpx * Math.sin(a), by = py + Lpx * Math.cos(a); ctx.strokeStyle = withAlpha(col, alpha); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(bx, by); ctx.stroke(); dot(ctx, bx, by, 9, withAlpha(col, alpha), C.bg); };
      draw1(ph0, C.c2, 0.45); draw1(ph, C.c1, 1);
      // graf φ(t)
      const t1 = Math.max(0, t - WIN), box = { x: 46, y: topH + 6, w: c.w - 56, h: c.h - topH - 16 };
      const lim = Math.max(p0, 0.1) / DEG * 1.15;
      const { X, Y } = axes(ctx, box, { xmin: t1, xmax: t1 + WIN, ymin: -lim, ymax: lim, xlabel: 't [s]', ylabel: 'φ [°]' });
      const pa = []; for (let j = 0; j <= 200; j++) { const tt = t1 + (t - t1) * j / 200; pa.push([X(tt), Y(p0 * Math.cos(w0 * tt) / DEG)]); }
      polyline(ctx, pa, C.c2, 2, [5, 4]);
      polyline(ctx, hist.map(h => [X(h[0]), Y(h[1] / DEG)]), C.c1, 2.4);
      const T0 = 2 * Math.PI / w0, Tex = 4 * Math.sqrt(st.l / g) * (Math.PI / 2) / agm(1, Math.cos(p0 / 2));
      ro.innerHTML = '<span class="k">formula <i>t</i>₀ = 2π√(<i>l</i>/<i>g</i>) = <b>' + fmt(T0, 3) + ' s</b></span><span class="k">točni nihajni čas = <b>' + fmt(Tex, 3) + ' s</b></span><br>odstopanje formule: <b>' + fmt((Tex / T0 - 1) * 100, 1) + ' %</b>' + (st.p0 > 40 ? ' – pri velikih kotih približek sin φ ≈ φ ne velja več' : ' – pri majhnih kotih je formula odlična');
    } });
  bindSliders(host, sp, st, () => { viz.reset(); });
}

/* ---------- (c) energija med nihanjem ---------- */
function vizEnergija(host) {
  const sp = [{ k: 'x0', lab: 'amplituda <i>x</i>₀', min: 0.02, max: 0.2, step: 0.01, val: 0.1, unit: 'm', d: 2 }];
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--c3)"><i>W</i><sub>k</sub></span><span style="--lc:var(--c1)"><i>W</i><sub>pr</sub> (prožnostna)</span></div>');
  const m = 0.5, k = 20, w = Math.sqrt(k / m);
  const viz = makeViz(cv, { aspect: 0.7, minH: 250, maxH: 360,
    draw(c, t) {
      clear(c);
      const C = colors(), ctx = c.ctx, x = st.x0 * Math.cos(w * t), v = -st.x0 * w * Math.sin(w * t);
      const Wk = 0.5 * m * v * v, Wp = 0.5 * k * x * x, E = 0.5 * k * 0.2 * 0.2;
      const y0 = 36, eqX = c.w * 0.45, sc = (c.w * 0.3) / 0.2;
      spring(ctx, 10, y0, eqX + x * sc - 16, C.muted, 9, 7);
      ctx.fillStyle = C.c4; ctx.fillRect(eqX + x * sc - 16, y0 - 16, 32, 32);
      ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(eqX, y0 - 22); ctx.lineTo(eqX, y0 + 22); ctx.stroke(); ctx.setLineDash([]);
      const top = 80, H = c.h - top - 26, bw = Math.min(60, c.w * 0.15);
      [['Wk', Wk, C.c3], ['Wpr', Wp, C.c1], ['vsota', Wk + Wp, C.c4]].forEach((b, i) => {
        const xx = 30 + i * (bw + 30), bh = H * b[1] / E;
        ctx.fillStyle = b[2]; ctx.fillRect(xx, top + H - bh, bw, bh);
        label(ctx, b[0], xx + bw / 2, top + H + 12, C.fg, { a: 'center', it: i < 2 });
        label(ctx, fmt(b[1], 3) + ' J', xx + bw / 2, top + H - bh - 9, C.fg, { a: 'center', size: 11 });
      });
      ctx.strokeStyle = C.axis; ctx.beginPath(); ctx.moveTo(20, top + H); ctx.lineTo(c.w - 10, top + H); ctx.stroke();
      ro.innerHTML = 'Skupna energija ½<i>kx</i>₀² = <b>' + fmt(0.5 * k * st.x0 ** 2, 3) + ' J</b> je ves čas enaka. V skrajni legi je vsa prožnostna, v ravnovesni legi vsa kinetična. <span class="small muted">(<i>m</i> = 0,5 kg, <i>k</i> = 20 N/m)</span>';
    } });
  bindSliders(host, sp, st, () => viz.redraw());
  viz.play();
}

/* ---------- (d) zakaj sin φ ≈ φ ---------- */
function vizSin(host) {
  const sp = [{ k: 'p', lab: 'kot <i>φ</i>', min: 1, max: 90, step: 1, val: 15, unit: '°', d: 0 }];
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--c2)"><i>y</i> = <i>φ</i> (v radianih)</span><span style="--lc:var(--c1)"><i>y</i> = sin <i>φ</i></span></div>');
  const viz = makeViz(cv, { anim: false, aspect: 0.7, minH: 230, maxH: 340,
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, box = { x: 44, y: 14, w: c.w - 56, h: c.h - 36 };
      const { X, Y } = axes(ctx, box, { xmin: 0, xmax: 90, ymin: 0, ymax: 1.65, xstep: 15, ystep: 0.25, xlabel: 'φ [°]' });
      const a = [], b = []; for (let d = 0; d <= 90; d++) { a.push([X(d), Y(d * DEG)]); b.push([X(d), Y(Math.sin(d * DEG))]); }
      polyline(ctx, a, C.c2, 2.5); polyline(ctx, b, C.c1, 2.5);
      const p = st.p * DEG;
      ctx.strokeStyle = C.muted; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(st.p), Y(0)); ctx.lineTo(X(st.p), Y(p)); ctx.stroke(); ctx.setLineDash([]);
      dot(ctx, X(st.p), Y(p), 4, C.c2); dot(ctx, X(st.p), Y(Math.sin(p)), 4, C.c1);
      ro.innerHTML = '<span class="k">φ = ' + fmt(p, 4) + ' rad</span><span class="k">sin φ = ' + fmt(Math.sin(p), 4) + '</span><span class="k">napaka <b>' + fmt((p - Math.sin(p)) / Math.sin(p) * 100, 2) + ' %</b></span>';
    } });
  bindSliders(host, sp, st, () => viz.redraw()); viz.redraw();
}

registerChapter({
  slug: 'nihanje',
  intuicija: R`<p>Nihanje je gibanje sem ter tja okoli ravnovesne lege: utež na vzmeti, gugalnica, nihalo ure. Skupno vsem je, da sila (ali navor) telo vedno <b>vleče nazaj proti ravnovesju</b> – in to tem močneje, čim dlje je telo.</p>
<p>Ko je ta povratna sila <b>sorazmerna z odmikom</b> (dvakrat dlje → dvakrat večja sila), nastane <b>harmonično nihanje</b>: lega se v času spreminja kot sinus. Takrat je nihajni čas neodvisen od amplitude – nihalo ure niha enako hitro, ne glede na to, kako močno ga zaniha.</p>
<p>Vse izpeljave nihajnih časov gredo po <b>istem vzorcu</b>: zapišeš Newtonov zakon (za premik ali za vrtenje), ga preoblikuješ v obliko »pospešek = − (nekaj) · odmik« in iz tega »nekaj« odčitaš \(\omega_0^2\). Nato \(t_0=2\pi/\omega_0\).</p>
<p>Med nihanjem se energija pretaka med kinetično (v ravnovesni legi, kjer je hitrost največja) in potencialno ali prožnostno (v skrajni legi, kjer telo za trenutek obmiruje).</p>`,
  kolicine: [
    ['odmik', R`x\ \text{ali}\ \varphi`, R`\mathrm{m}\ \text{ali}\ \mathrm{rad}`, 'oddaljenost od ravnovesne lege'],
    ['amplituda', R`x_0,\ \varphi_0`, R`\mathrm{m},\ \mathrm{rad}`, 'največji odmik'],
    ['lastna krožna frekvenca', R`\omega_0`, R`\mathrm{s^{-1}}`, 'določa hitrost nihanja; \\(\\omega_0=2\\pi/t_0\\)'],
    ['nihajni čas', R`t_0`, R`\mathrm{s}`, 'čas enega celega nihaja (tja in nazaj)'],
    ['frekvenca', R`\nu=1/t_0`, R`\mathrm{Hz}`, 'število nihajev v sekundi'],
    ['fazni zamik', R`\delta`, R`\mathrm{rad}`, 'določen z začetno lego in hitrostjo'],
    ['konstanta vzmeti', R`k`, R`\mathrm{N/m}`, 'vijačna vzmet: \\(F=-kx\\)'],
    ['konstanta torzijske vzmeti', R`D`, R`\mathrm{N\,m/rad}`, 'polžasta vzmet: \\(M=-D\\varphi\\)'],
    ['razdalja osi od težišča', R`d`, R`\mathrm{m}`, 'pri fizičnem nihalu']
  ],
  viz: [
    { title: 'Masa na vzmeti in grafi x(t), v(t), a(t)', opis: 'Utež niha na vodoravni vzmeti brez trenja. Grafi se rišejo sproti.', build: vizVzmet,
      poskusi: ['Pritisni ▶. Kje je hitrost največja? (pri \\(x=0\\)) Kje je pospešek največji? (v skrajnih legah, nasproten odmiku)', 'Povečaj maso 4-krat: nihajni čas se podvoji (\\(t_0\\propto\\sqrt m\\)).', 'Primerjaj grafa \\(x\\) in \\(a\\): sta zrcalna – \\(a=-\\omega_0^2x\\).'] },
    { title: 'Matematično nihalo', opis: 'Modro nihalo je izračunano točno (s \\(\\sin\\varphi\\)), oranžno po približku majhnih kotov.', build: vizNihalo,
      poskusi: ['Pri \\(\\varphi_0=10^\\circ\\) se nihali skoraj ne ločita.', 'Pri \\(\\varphi_0=90^\\circ\\) točno nihalo zaostaja – nihajni čas je za 18 % daljši.', 'Spremeni \\(l\\) 4-krat: nihajni čas se podvoji. Masa ni niti drsnik – nanjo ni odvisen.'] },
    { title: 'Energija med nihanjem', opis: 'Kinetična in prožnostna energija se pretakata, vsota je stalna.', build: vizEnergija,
      poskusi: ['Opazuj, kdaj je zeleni stolpec največji – utež gre takrat skozi ravnovesno lego.', 'Podvoji amplitudo: skupna energija se početveri (\\(\\tfrac12kx_0^2\\)).'] },
    { title: 'Zakaj velja \\(\\sin\\varphi\\approx\\varphi\\)', opis: 'Za majhne kote (v radianih) se graf \\(\\sin\\varphi\\) skoraj prekriva s premico \\(y=\\varphi\\).', build: vizSin,
      poskusi: ['Do 10° je napaka manj kot 0,6 %.', 'Pri 30° je napaka že skoraj 5 %, pri 60° 21 %.'] }
  ],
  formule: [
    [R`\ddot x=-\omega_0^2\,x\quad\Rightarrow\quad x(t)=x_0\sin(\omega_0t+\delta)`, 'Enačba harmoničnega nihanja in njena rešitev. Ko prepoznaš to obliko, odčitaš \\(\\omega_0\\).'],
    [R`t_0=\frac{2\pi}{\omega_0},\qquad \nu=\frac1{t_0}`, 'Nihajni čas in frekvenca.'],
    [R`v_{max}=x_0\omega_0,\qquad a_{max}=x_0\omega_0^2`, 'Največja hitrost (v ravnovesju) in pospešek (v skrajni legi).'],
    [R`t_0=2\pi\sqrt{\frac mk}`, 'Nihalo na vijačno vzmet. Velja tudi za navpično vzmet (teža samo premakne ravnovesno lego).'],
    [R`t_0=2\pi\sqrt{\frac JD}`, 'Torzijsko nihalo (polžasta vzmet).'],
    [R`t_0=2\pi\sqrt{\frac lg}`, 'Matematično nihalo, majhni koti.'],
    [R`t_0=2\pi\sqrt{\frac{J}{mgd}}`, 'Fizično nihalo; \\(J\\) okoli osi vrtenja, \\(d\\) razdalja osi od težišča.'],
    [R`t_0=2\pi\sqrt{\frac{2L}{3g}}`, 'Palica, ki niha okoli krajišča.'],
    [R`W=\tfrac12kx^2+\tfrac12mv^2=\tfrac12kx_0^2=\tfrac12mv_{max}^2`, 'Energija pri nihanju na vzmeti je stalna.']
  ],
  izpeljave: [
    { id: 'vzmet', title: 'Nihalo na vijačno vzmet: \\(t_0=2\\pi\\sqrt{m/k}\\)',
      uvod: 'Utež mase \\(m\\) na vzmeti s konstanto \\(k\\); \\(x\\) je odmik od ravnovesne lege. Trenja ni.',
      steps: [
        [R`F=-kx`, 'Vzmet vleče proti ravnovesju s silo, sorazmerno odmiku (Hookov zakon). Minus: sila nasprotuje odmiku.'],
        [R`m\ddot x=-kx`, '2. Newtonov zakon; \\(\\ddot x\\) je pospešek (drugi odvod lege po času).'],
        [R`\ddot x=-\frac km\,x`, 'Delimo z \\(m\\) – to je oblika \\(\\ddot x=-\\omega_0^2x\\).'],
        [R`\omega_0^2=\frac km\quad\Rightarrow\quad \omega_0=\sqrt{\frac km}`, 'Odčitamo, kar stoji pred \\(-x\\).'],
        [R`x=x_0\sin\omega_0t\ \Rightarrow\ \dot x=x_0\omega_0\cos\omega_0t\ \Rightarrow\ \ddot x=-x_0\omega_0^2\sin\omega_0t=-\omega_0^2x\ \checkmark`, 'Preverba: nastavek odvajamo dvakrat in dobimo enačbo nazaj.'],
        [R`t_0=\frac{2\pi}{\omega_0}=2\pi\sqrt{\frac mk}`, 'Po času \\(t_0\\) se sinus ponovi (\\(\\omega_0t_0=2\\pi\\)).']
      ] },
    { id: 'torzijsko', title: 'Torzijsko nihalo: \\(t_0=2\\pi\\sqrt{J/D}\\)',
      uvod: 'Telo z vztrajnostnim momentom \\(J\\) je pritrjeno na polžasto (torzijsko) vzmet s konstanto \\(D\\); \\(\\varphi\\) je zasuk iz ravnovesja.',
      steps: [
        [R`M=-D\varphi`, 'Vzmet vrača telo z navorom, sorazmernim zasuku.'],
        [R`J\ddot\varphi=-D\varphi`, '2. Newtonov zakon za vrtenje \\(M=J\\alpha\\), \\(\\alpha=\\ddot\\varphi\\).'],
        [R`\ddot\varphi=-\frac DJ\,\varphi\quad\Rightarrow\quad\omega_0=\sqrt{\frac DJ}`, 'Ista oblika kot pri vzmeti: namesto \\(m\\) je \\(J\\), namesto \\(k\\) je \\(D\\).'],
        [R`t_0=2\pi\sqrt{\frac JD}`, '\\(t_0=2\\pi/\\omega_0\\).']
      ] },
    { id: 'matematicno', title: 'Matematično nihalo: \\(t_0=2\\pi\\sqrt{l/g}\\)',
      uvod: 'Točkasta masa \\(m\\) na lahki vrvici dolžine \\(l\\); \\(\\varphi\\) je odmik od navpičnice.',
      steps: [
        [R`M=-mg\,l\sin\varphi`, 'Navor teže okoli obesišča: sila \\(mg\\), ročica \\(l\\sin\\varphi\\). Minus: navor vrača proti \\(\\varphi=0\\). Napetost vrvice gre skozi os, nima navora.'],
        [R`J=ml^2`, 'Točkasta masa na razdalji \\(l\\) od osi.'],
        [R`ml^2\ddot\varphi=-mgl\sin\varphi`, '\\(M=J\\alpha\\).'],
        [R`\sin\varphi\approx\varphi\quad(\varphi\ \text{majhen, v radianih})`, 'Brez tega približka enačba ni harmonična (glej graf \\(\\sin\\varphi\\) in \\(\\varphi\\)).'],
        [R`\ddot\varphi=-\frac gl\,\varphi\quad\Rightarrow\quad\omega_0=\sqrt{\frac gl}`, 'Delimo z \\(ml^2\\); masa se pokrajša.'],
        [R`t_0=2\pi\sqrt{\frac lg}`, 'Nihajni čas ni odvisen od mase in (pri majhnih kotih) ne od amplitude.']
      ] },
    { id: 'fizicno', title: 'Fizično nihalo: palica okoli krajišča, \\(t_0=2\\pi\\sqrt{2L/3g}\\)',
      uvod: 'Homogena palica (\\(m\\), \\(L\\)) niha okoli vodoravne osi skozi eno krajišče.',
      steps: [
        [R`\begin{aligned}J&=J_T+md^2=\tfrac1{12}mL^2+m\left(\tfrac L2\right)^2\\&=\tfrac13mL^2\end{aligned}`, 'Steinerjev izrek: težišče je v sredini, \\(d=L/2\\) od osi.'],
        [R`M=-mg\,\tfrac L2\sin\varphi\approx-mg\,\tfrac L2\,\varphi`, 'Teža prijemlje v težišču, ročica je \\(\\tfrac L2\\sin\\varphi\\); majhni koti.'],
        [R`\tfrac13mL^2\,\ddot\varphi=-\tfrac12mgL\,\varphi`, '\\(M=J\\alpha\\).'],
        [R`\ddot\varphi=-\frac{3g}{2L}\,\varphi\quad\Rightarrow\quad\omega_0=\sqrt{\frac{3g}{2L}}`, 'Delimo z \\(\\tfrac13mL^2\\) in prepoznamo obliko.'],
        [R`t_0=2\pi\sqrt{\frac{2L}{3g}}`, 'Krajši od matematičnega nihala z dolžino \\(L\\), ker je masa razporejena bliže osi.'],
        [R`J\ddot\varphi=-mgd\,\varphi\ \Rightarrow\ t_0=2\pi\sqrt{\frac J{mgd}}`, 'Splošno za fizično nihalo; za palico \\(J=\\tfrac13mL^2\\), \\(d=\\tfrac L2\\) da isti rezultat.']
      ] },
    { id: 'energija', title: 'Energija pri nihanju na vzmeti',
      steps: [
        [R`x=x_0\sin\omega_0t,\qquad v=x_0\omega_0\cos\omega_0t`, 'Lega in hitrost harmoničnega nihanja.'],
        [R`\begin{aligned}W&=\tfrac12kx^2+\tfrac12mv^2\\&=\tfrac12kx_0^2\sin^2\omega_0t+\tfrac12mx_0^2\omega_0^2\cos^2\omega_0t\end{aligned}`, 'Vsota prožnostne in kinetične energije.'],
        [R`m\omega_0^2=k\quad\Rightarrow\quad W=\tfrac12kx_0^2(\sin^2+\cos^2)=\tfrac12kx_0^2`, 'Uporabimo \\(\\omega_0^2=k/m\\) in \\(\\sin^2+\\cos^2=1\\) – energija ni odvisna od časa.'],
        [R`\tfrac12kx_0^2=\tfrac12mv_{max}^2\quad\Rightarrow\quad v_{max}=x_0\sqrt{\frac km}=x_0\omega_0`, 'V ravnovesju je vsa energija kinetična.']
      ] }
  ],
  napake: [
    'Pri matematičnem nihalu vstaviš kot v stopinjah ali pozabiš, da \\(\\sin\\varphi\\approx\\varphi\\) velja le za majhne kote.',
    'Zamenjaš \\(\\omega_0\\) in \\(t_0\\): \\(t_0=2\\pi/\\omega_0\\), ne \\(\\omega_0\\) sam.',
    'Pri fizičnem nihalu vzameš \\(J_T\\) namesto \\(J\\) okoli osi vrtenja (pozabiš Steinerja).',
    'Pri torzijskem nihalu pišeš \\(k\\) in \\(m\\) namesto \\(D\\) in \\(J\\).'
  ],
  formular: R`vzorec: Newton → \(\ddot x=-\omega_0^2x\) → \(\omega_0\) → \(t_0=2\pi/\omega_0\); \(x=x_0\sin(\omega_0t+\delta)\)<br>
vzmet \(2\pi\sqrt{m/k}\) · torzijsko \(2\pi\sqrt{J/D}\) · matematično \(2\pi\sqrt{l/g}\) · fizično \(2\pi\sqrt{J/mgd}\) · palica (krajišče) \(2\pi\sqrt{2L/3g}\)<br>
\(v_{max}=x_0\omega_0,\ a_{max}=x_0\omega_0^2\) · \(W=\tfrac12kx_0^2\) · \(\sin\varphi\approx\varphi\) (rad, majhni koti)`,
  izpit: [
    '<b>Izpeljava nihajnega časa je skoraj na vsakem roku</b>: vzmet, torzijsko nihalo, matematično nihalo ali palica okoli krajišča.',
    'Pokaži, da \\(x=x_0\\sin\\omega_0t\\) reši enačbo nihanja (vstavi in odvajaj).',
    'Največja hitrost ali pospešek pri nihanju; energija nihanja.'
  ]
});
})();
