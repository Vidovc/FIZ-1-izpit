/* 5. poglavje: Vrtenje (rotacija) */
'use strict';
(() => {
const g = 9.81, DEG = Math.PI / 180;
function wheel(ctx, x, y, r, ang, col, kind) {
  const C = colors();
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.lineWidth = kind === 'obroc' ? 4 : 1.5; ctx.strokeStyle = col; ctx.fillStyle = kind === 'obroc' ? 'transparent' : withAlpha(col, kind === 'krogla' ? 0.85 : 0.55);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = C.fg; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(r, 0); ctx.stroke();
  ctx.restore();
}

/* ---------- (a) dirka po klancu ---------- */
function vizDirka(host) {
  const sp = [{ k: 'phi', lab: 'naklon <i>φ</i>', min: 5, max: 45, step: 1, val: 20, unit: '°', d: 0 }];
  const { st, ro, cv } = vizBase(host, sp);
  const bodies = [
    { ime: 'klada (drsi brez trenja)', kind: 'klada', f: 1 },
    { ime: 'krogla', kind: 'krogla', f: 5 / 7 },
    { ime: 'poln valj', kind: 'valj', f: 2 / 3 },
    { ime: 'obroč', kind: 'obroc', f: 1 / 2 }
  ];
  const Lm = 3; // dolžina klanca [m]
  const viz = makeViz(cv, { aspect: 1.0, minH: 330, maxH: 460, tMax: 20,
    step(t) { const tmax = Math.sqrt(2 * Lm / (0.5 * g * Math.sin(st.phi * DEG))); if (t > tmax + 0.4) viz.pause(); },
    draw(c, t) {
      clear(c);
      const C = colors(), ctx = c.ctx, p = st.phi * DEG, cols = [C.c4, C.c1, C.c3, C.c2];
      const laneH = (c.h - 20) / 4, r = Math.min(13, laneH * 0.14);
      bodies.forEach((b, i) => {
        const y0 = 10 + i * laneH, avW = c.w - 30, sl = Math.min(p, Math.atan((laneH - 30) / avW));
        // vsak pas ima svoj (pomanjšan) klanec; čas teče po pravi fiziki
        const x1 = 14, yTop = y0 + 22, x2 = x1 + avW, yBot = yTop + avW * Math.tan(sl);
        ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, yTop); ctx.lineTo(x2, yBot); ctx.stroke();
        const a = b.f * g * Math.sin(p), T = Math.sqrt(2 * Lm / a), tt = Math.min(t, T), f = (0.5 * a * tt * tt) / Lm;
        const px = lerp(x1, x2, f), py = lerp(yTop, yBot, f), nx = Math.sin(sl), ny = -Math.cos(sl);
        if (b.kind === 'klada') { ctx.save(); ctx.translate(px + nx * 8, py + ny * 8); ctx.rotate(sl); ctx.fillStyle = cols[i]; ctx.fillRect(-11, -8, 22, 16); ctx.restore(); }
        else wheel(ctx, px + nx * r, py + ny * r, r, (0.5 * a * tt * tt) / (Lm) * avW / r, cols[i], b.kind);
        label(ctx, b.ime + (t >= T ? '  ✓ ' + fmt(T, 2) + ' s' : ''), c.w - 10, y0 + 8, cols[i], { size: 12, b: t >= T, a: 'right' });
      });
      ro.innerHTML = 'Pospeški: klada <i>g</i> sin φ = ' + fmt(g * Math.sin(p), 2) + ' · krogla 5/7 · valj 2/3 · obroč 1/2 tega (m/s²: ' + bodies.slice(1).map(b => fmt(b.f * g * Math.sin(p), 2)).join(', ') + ')<br>Del potencialne energije gre v vrtenje – več ga gre pri telesih z maso daleč od osi.';
    } });
  bindSliders(host, sp, st, () => { viz.pause(); viz.reset(); });
}

/* ---------- (b) vrtljivi stol ---------- */
function vizStol(host) {
  const sp = [{ k: 'r', lab: 'oddaljenost uteži od osi <i>r</i>', min: 0.15, max: 0.9, step: 0.01, val: 0.9, unit: 'm', d: 2 }];
  const { st, ro, cv } = vizBase(host, sp);
  const J0 = 1.5, mu = 2, w0 = 2;                 // J telesa in stola, masa vsake uteži, začetna ω pri r = 0,9 m
  const Jr = (r) => J0 + 2 * mu * r * r, Gam = Jr(0.9) * w0, W0 = Gam * Gam / (2 * Jr(0.9));
  let ang = 0;
  const viz = makeViz(cv, { aspect: 0.75, minH: 260, maxH: 380,
    step(t, dt) { ang += Gam / Jr(st.r) * dt; },
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, cx = c.w / 2, cy = c.h / 2 + 4, R = Math.min(c.w, c.h) * 0.42, k = R / 1.0;
      const J = Jr(st.r), w = Gam / J, W = Gam * Gam / (2 * J);
      ctx.strokeStyle = C.border; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(cx, cy, 0.9 * k, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = C.panel; ctx.beginPath(); ctx.arc(cx, cy, 0.25 * k, 0, 2 * Math.PI); ctx.fill(); ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.stroke();
      const ux = Math.cos(ang), uy = Math.sin(ang);
      ctx.strokeStyle = C.fg; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx - ux * st.r * k, cy - uy * st.r * k); ctx.lineTo(cx + ux * st.r * k, cy + uy * st.r * k); ctx.stroke();
      dot(ctx, cx + ux * st.r * k, cy + uy * st.r * k, 11, C.c2, C.bg); dot(ctx, cx - ux * st.r * k, cy - uy * st.r * k, 11, C.c2, C.bg);
      dot(ctx, cx, cy, 4, C.fg);
      label(ctx, 'pogled od zgoraj', 8, 14, C.muted, { size: 11 });
      ro.innerHTML = '<span class="k"><i>J</i> = <i>J</i><sub>0</sub> + 2<i>m</i><i>r</i>² = <b>' + fmt(J, 2) + ' kg m²</b></span><span class="k"><i>ω</i> = Γ/<i>J</i> = <b>' + fmt(w, 2) + ' rad/s</b></span><span class="k">Γ = <b>' + fmt(Gam, 2) + ' kg m²/s</b> (stalna)</span><br>' +
        '<i>W</i><sub>rot</sub> = Γ²/(2<i>J</i>) = <b>' + fmt(W, 1) + ' J</b> · delo rok od začetka: <b>' + fmt(W - W0, 1) + ' J</b>' +
        '<br><span class="small muted">' + 'J₀ = 1,5 kg m² (telo + stol), uteži 2 × 2 kg, začetek ω = 2 rad/s pri r = 0,9 m' + '</span>';
    } });
  bindSliders(host, sp, st, () => viz.redraw());
  viz.play();
}

/* ---------- (c) vreteno z utežjo ---------- */
function vizVreteno(host) {
  const sp = [
    { k: 'm', lab: 'masa uteži <i>m</i>', min: 0.1, max: 3, step: 0.1, val: 0.5, unit: 'kg', d: 1 },
    { k: 'M', lab: 'masa vretena (poln valj) <i>M</i>', min: 0.1, max: 6, step: 0.1, val: 2, unit: 'kg', d: 1 }
  ];
  const { st, ro, cv } = vizBase(host, sp);
  const Hm = 1.5, Rm = 0.1;   // pot uteži [m], polmer vretena [m]
  const acc = () => st.m * g / (st.m + st.M / 2);
  const viz = makeViz(cv, { aspect: 0.9, minH: 300, maxH: 420, tMax: 10,
    step(t) { if (0.5 * acc() * t * t >= Hm) { viz.t = Math.sqrt(2 * Hm / acc()); viz.pause(); } },
    draw(c, t) {
      clear(c);
      const C = colors(), ctx = c.ctx, a = acc(), s = Math.min(Hm, 0.5 * a * t * t);
      const cx = c.w * 0.4, cy = 60, R = 42, scale = (c.h - 150) / Hm;
      ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 70, 14); ctx.lineTo(cx + 70, 14); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx, 14); ctx.lineTo(cx, cy); ctx.stroke();
      wheel(ctx, cx, cy, R, (s / Rm), C.c1, 'valj');
      const ry = cy + 30 + s * scale;
      ctx.strokeStyle = C.fg; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx + R, cy); ctx.lineTo(cx + R, ry); ctx.stroke();
      const bs = 18 + st.m * 6; ctx.fillStyle = C.c2; ctx.fillRect(cx + R - bs / 2, ry, bs, bs); ctx.strokeStyle = C.fg; ctx.strokeRect(cx + R - bs / 2, ry, bs, bs);
      const T = st.m * (g - a), sc = 6;
      arrow(ctx, cx + R + bs / 2 + 14, ry + bs / 2, cx + R + bs / 2 + 14, ry + bs / 2 + st.m * g * sc, C.force, 2.5); label(ctx, 'mg', cx + R + bs / 2 + 18, ry + bs / 2 + st.m * g * sc, C.force, { it: 1, size: 12 });
      arrow(ctx, cx + R - bs / 2 - 14, ry + bs / 2, cx + R - bs / 2 - 14, ry + bs / 2 - T * sc, C.c1, 2.5); label(ctx, 'T', cx + R - bs / 2 - 26, ry + bs / 2 - T * sc / 2, C.c1, { it: 1, size: 12 });
      ro.innerHTML = '<span class="k"><i>a</i> = <i>mg</i>/(<i>m</i> + <i>M</i>/2) = <b>' + fmt(a, 2) + ' m/s²</b></span><span class="k"><i>T</i> = <i>Ma</i>/2 = <b>' + fmt(T, 2) + ' N</b></span><span class="k"><i>mg</i> = ' + fmt(st.m * g, 2) + ' N</span><br>Brez vretena (<i>M</i> → 0) bi utež prosto padala z <i>g</i>.';
    } });
  bindSliders(host, sp, st, () => { viz.pause(); viz.reset(); });
}

registerChapter({
  slug: 'vrtenje',
  intuicija: R`<p>Za vrtenje veljajo isti zakoni kot za premo gibanje, le z novimi »prevodi«: namesto poti kot \(\varphi\), namesto hitrosti kotna hitrost \(\omega\), namesto mase <b>vztrajnostni moment</b> \(J\), namesto sile <b>navor</b> \(M\).</p>
<p>Vztrajnostni moment pove, kako težko telo zavrtimo. Ni odvisen le od mase, ampak predvsem od tega, <b>kako daleč od osi</b> je masa: obroč je težje zavrteti kot enako težak poln valj, ker je vsa masa obroča na robu.</p>
<p>Navor je »vrtilni učinek« sile: vrata najlaže odpreš s silo daleč od tečajev in pravokotno na vrata. Zato \(M=Fr\sin\theta\).</p>
<p>Kotaleče se telo ima dve vrsti kinetične energije: gibanja težišča in vrtenja. Ko se valj kotali po klancu, gre del potencialne energije v vrtenje, zato je počasnejši od klade, ki drsi brez trenja.</p>
<p><b>Vrtilna količina</b> \(\Gamma=J\omega\) se ohranja, ko ni zunanjega navora. Drsalka pri piruetah potegne roke k sebi, zmanjša \(J\) in se zavrti hitreje. Pri tem z mišicami opravi delo, zato se vrtilna energija poveča.</p>`,
  kolicine: [
    ['kot zasuka', R`\varphi`, R`\mathrm{rad}`, 'za koliko se je telo zavrtelo'],
    ['kotna hitrost', R`\omega=\frac{d\varphi}{dt}`, R`\mathrm{rad/s}`, 'kako hitro se vrti; \\(v=\\omega r\\)'],
    ['kotni pospešek', R`\alpha=\frac{d\omega}{dt}`, R`\mathrm{rad/s^2}`, 'kako hitro se spreminja \\(\\omega\\); \\(a=\\alpha r\\)'],
    ['vztrajnostni moment', R`J`, R`\mathrm{kg\,m^2}`, '»masa« pri vrtenju; odvisen od osi'],
    ['navor', R`M=Fr\sin\theta`, R`\mathrm{N\,m}`, 'vrtilni učinek sile; \\(\\theta\\) je kot med \\(\\vec r\\) in \\(\\vec F\\)'],
    ['vrtilna količina', R`\Gamma=J\omega`, R`\mathrm{kg\,m^2/s}`, 'ohranja se, ko ni zunanjega navora'],
    ['vrtilna kinetična energija', R`W_{rot}=\tfrac12J\omega^2`, R`\mathrm{J}`, 'energija vrtenja'],
    ['razdalja osi od težišča', R`d`, R`\mathrm{m}`, 'za Steinerjev izrek']
  ],
  viz: [
    { title: 'Dirka po klancu', opis: 'Vsa telesa se hkrati spustijo po enako dolgem klancu (3 m). Klada drsi brez trenja, ostala se kotalijo brez podrsavanja. Pasovi so narisani pomanjšano, časi so pravi.', build: vizDirka,
      poskusi: ['Pritisni ▶: kdo je prvi? Vrstni red ni odvisen od mase in polmera, samo od oblike.', 'Spremeni naklon: vrstni red ostane enak.', 'Obroč je zadnji, ker ima vso maso na robu: polovica energije gre v vrtenje.'] },
    { title: 'Vrtljivi stol', opis: 'Človek na vrtljivem stolu drži v rokah uteži. Premikaj drsnik: roke priročiš ali odročiš.', build: vizStol,
      poskusi: ['Priroči roke (manjši \\(r\\)): \\(J\\) pade, \\(\\omega\\) zraste, Γ ostane enak.', 'Opazuj \\(W_{rot}\\): pri priročenju naraste – razlika je delo, ki ga opravijo roke.', 'Ponovno odroči: energija se vrne, \\(\\omega\\) pade na začetno vrednost.'] },
    { title: 'Vreteno z utežjo', opis: 'Vrvica je navita na poln valj (vreteno), na njej visi utež.', build: vizVreteno,
      poskusi: ['Pri \\(M\\to0\\) je pospešek skoraj \\(g\\).', 'Pri \\(M=2m\\) je \\(a=g/2\\).', 'Napetost vrvice je vedno manjša od teže uteži, ker utež pospešuje.'] }
  ],
  formule: [
    [R`v=\omega r,\qquad a_t=\alpha r`, 'Zveza med obodnimi in kotnimi količinami (kot v radianih).'],
    [R`J=\sum m_ir_i^2=\int r^2\,dm`, 'Vztrajnostni moment; \\(r\\) je razdalja od osi.'],
    [R`\begin{gathered}J_{\text{valj}}=\tfrac12mR^2,\qquad J_{\text{obroč}}=mR^2\\ J_{\text{krogla}}=\tfrac25mR^2\end{gathered}`, 'Okoli osi skozi težišče (simetrijske osi).'],
    [R`J_{\text{palica},T}=\tfrac{1}{12}mL^2,\qquad J_{\text{točka}}=mr^2`, 'Palica okoli pravokotne osi skozi sredino; točkasta masa.'],
    [R`J=J_T+md^2`, 'Steinerjev izrek: os, vzporedna s težiščno, na razdalji \\(d\\). Palica okoli krajišča: \\(\\tfrac13mL^2\\).'],
    [R`M=Fr\sin\theta,\qquad M=J\alpha`, 'Navor in 2. Newtonov zakon za vrtenje.'],
    [R`W_{rot}=\tfrac12J\omega^2`, 'Kinetična energija vrtenja.'],
    [R`v_T=\omega R,\qquad W_k=\tfrac12mv_T^2+\tfrac12J_T\omega^2`, 'Kotaljenje brez podrsavanja: gibanje težišča + vrtenje okoli težišča.'],
    [R`a=\frac{g\sin\varphi}{1+J_T/(mR^2)}`, 'Kotaljenje po klancu: valj \\(\\tfrac23g\\sin\\varphi\\), krogla \\(\\tfrac57\\), obroč \\(\\tfrac12\\).'],
    [R`\Gamma=J\omega,\qquad M_{zun}=0\ \Rightarrow\ J_1\omega_1=J_2\omega_2`, 'Ohranitev vrtilne količine.'],
    [R`W_{rot}=\frac{\Gamma^2}{2J}`, 'Pri stalnem Γ ima manjši \\(J\\) večjo energijo – razlika je opravljeno delo.']
  ],
  izpeljave: [
    { id: 'valj-a', title: 'Pospešek valja, ki se kotali po klancu: \\(a=\\tfrac23g\\sin\\varphi\\)',
      uvod: 'Poln valj (\\(m\\), \\(R\\), \\(J_T=\\tfrac12mR^2\\)) se kotali brez podrsavanja po klancu z naklonom φ. Pot A: sile in navor.',
      steps: [
        [R`ma=mg\sin\varphi-F_l`, 'Gibanje težišča vzdolž klanca: teža vleče navzdol, lepenje v stiku s podlago nazaj. Lepenje (ne trenje), ker stična točka ne drsi.'],
        [R`F_lR=J_T\alpha`, 'Vrtenje okoli težišča: teža in \\(F_N\\) gresta skozi težišče (ni navora), navor ima samo lepenje z ročico \\(R\\).'],
        [R`\alpha=\frac aR\quad\Rightarrow\quad F_l=\frac{J_Ta}{R^2}=\tfrac12ma`, 'Kotaljenje brez podrsavanja povezuje \\(a\\) in \\(\\alpha\\).'],
        [R`ma=mg\sin\varphi-\tfrac12ma`, 'Vstavimo lepenje v prvo enačbo.'],
        [R`a=\tfrac23g\sin\varphi`, 'Izrazimo \\(a\\); masa in polmer se pokrajšata.'],
        [R`mgh=\tfrac34mv^2,\quad h=s\sin\varphi,\quad v^2=2as\ \Rightarrow\ a=\tfrac23g\sin\varphi\ \checkmark`, 'Pot B (energija, glej naslednjo izpeljavo): isti rezultat.']
      ], sklep: 'Splošno \\(a=g\\sin\\varphi/(1+J_T/mR^2)\\): večji kot je \\(J_T\\) glede na \\(mR^2\\), počasnejše je telo.' },
    { id: 'valj-wk', title: 'Kinetična energija kotalečega se valja: \\(W_k=\\tfrac34mv_T^2\\)',
      steps: [
        [R`W_k=\tfrac12mv_T^2+\tfrac12J_T\omega^2`, 'Kotaljenje = premo gibanje težišča + vrtenje okoli težišča.'],
        [R`J_T=\tfrac12mR^2,\qquad \omega=\frac{v_T}{R}`, 'Poln valj in pogoj kotaljenja brez podrsavanja.'],
        [R`W_k=\tfrac12mv_T^2+\tfrac12\cdot\tfrac12mR^2\cdot\frac{v_T^2}{R^2}`, 'Vstavimo.'],
        [R`W_k=\tfrac12mv_T^2+\tfrac14mv_T^2=\tfrac34mv_T^2`, '\\(R^2\\) se pokrajša. Tretjina energije je v vrtenju.']
      ] },
    { id: 'vreteno', title: 'Utež na vrvici, navita na vreteno: \\(a=\\frac{mg}{m+M/2}\\)',
      uvod: 'Vreteno je poln valj (\\(M\\), \\(R\\)), ki se prosto vrti okoli vodoravne osi. Na vrvici, navito nanj, visi utež \\(m\\).',
      steps: [
        [R`ma=mg-T`, 'Utež: teža navzdol, vrvica navzgor; pozitivna smer navzdol.'],
        [R`TR=J\alpha=\tfrac12MR^2\alpha`, 'Vreteno: navor ima samo sila vrvice na ročici \\(R\\).'],
        [R`\alpha=\frac aR\quad\Rightarrow\quad T=\tfrac12Ma`, 'Vrvica se odvija brez podrsavanja.'],
        [R`ma=mg-\tfrac12Ma\quad\Rightarrow\quad a=\frac{mg}{m+M/2}`, 'Vstavimo \\(T\\) v enačbo za utež.'],
        [R`M\to0:\ a\to g;\qquad M=2m:\ a=\frac g2`, 'Preverba z mejnim primerom.']
      ] },
    { id: 'steiner', title: 'Steinerjev izrek: palica okoli krajišča',
      uvod: 'Tanka palica (\\(m\\), \\(L\\)) se vrti okoli osi skozi krajišče, pravokotne na palico.',
      steps: [
        [R`J=\int_0^L x^2\,dm,\qquad dm=\frac mL\,dx`, 'Definicija; palica je homogena, \\(x\\) merimo od osi.'],
        [R`J=\frac mL\int_0^Lx^2\,dx=\frac mL\cdot\frac{L^3}{3}=\tfrac13mL^2`, 'Neposredna integracija.'],
        [R`J=J_T+md^2=\tfrac1{12}mL^2+m\left(\tfrac L2\right)^2`, 'Ali s Steinerjem: težišče je na razdalji \\(d=L/2\\) od osi.'],
        [R`=\tfrac1{12}mL^2+\tfrac3{12}mL^2=\tfrac13mL^2\ \checkmark`, 'Oba načina se ujemata.']
      ] },
    { id: 'stol', title: 'Vrtljivi stol: delo pri priročenju',
      uvod: 'Človek na stolu brez trenja v ležaju zmanjša vztrajnostni moment z \\(J_1\\) na \\(J_2\\).',
      steps: [
        [R`M_{zun}=0\quad\Rightarrow\quad \Gamma=J_1\omega_1=J_2\omega_2`, 'Teža in sila podlage nimata navora okoli navpične osi; sile rok so notranje.'],
        [R`\omega_2=\frac{J_1}{J_2}\,\omega_1>\omega_1`, 'Manjši \\(J\\) pomeni večjo kotno hitrost.'],
        [R`W_{rot}=\tfrac12J\omega^2=\frac{(J\omega)^2}{2J}=\frac{\Gamma^2}{2J}`, 'Energijo izrazimo z ohranjeno količino Γ.'],
        [R`A=W_2-W_1=\frac{\Gamma^2}{2}\left(\frac1{J_2}-\frac1{J_1}\right)>0`, 'Ker je \\(J_2\\lt J_1\\), je delo pozitivno: roke morajo uteži vleči proti osi (premagujejo »centrifugalno« težnjo).']
      ] }
  ],
  napake: [
    'Pri kotaljenju pozabiš na vrtilno energijo in dobiš \\(v=\\sqrt{2gh}\\) namesto \\(\\sqrt{\\tfrac43gh}\\) za valj.',
    'Steinerjev izrek uporabiš od osi, ki ni težiščna: \\(J=J_T+md^2\\) velja samo, če je \\(J_T\\) okoli osi skozi težišče.',
    'Kot vstaviš v stopinjah v \\(v=\\omega r\\) ali \\(\\omega=\\varphi/t\\) – tu morajo biti radiani.',
    'Pri vrtljivem stolu trdiš, da se ohranja energija. Ohranja se Γ; energija se spremeni za delo rok.'
  ],
  formular: R`\(v=\omega r,\ a=\alpha r\) · \(J=\sum mr^2\): valj \(\tfrac12mR^2\), obroč \(mR^2\), krogla \(\tfrac25mR^2\), palica \(\tfrac1{12}mL^2\) (krajišče \(\tfrac13mL^2\))<br>
Steiner \(J=J_T+md^2\) · \(M=Fr\sin\theta=J\alpha\) · \(W_{rot}=\tfrac12J\omega^2\)<br>
kotaljenje: \(W_k=\tfrac12mv^2+\tfrac12J_T\omega^2\) (valj \(\tfrac34mv^2\)), \(a=\frac{g\sin\varphi}{1+J_T/mR^2}\) (valj \(\tfrac23g\sin\varphi\))<br>
vreteno \(a=\frac{mg}{m+M/2}\) · \(\Gamma=J\omega\), \(J_1\omega_1=J_2\omega_2\), \(W=\frac{\Gamma^2}{2J}\)`,
  izpit: [
    'Izpeljava pospeška ali kinetične energije valja, ki se kotali po klancu.',
    'Vreteno z utežjo: pospešek uteži, napetost vrvice, kotna hitrost po določenem času.',
    'Vrtljivi stol: kotna hitrost po priročenju in delo, ki ga pri tem opravi človek (\\(W_{rot}\\) iz Γ in ω).',
    'Vztrajnostni moment palice ali sestavljenega telesa s Steinerjevim izrekom.'
  ]
});
})();
