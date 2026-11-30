/* 11. poglavje: Toplota in idealni plin
   Konvencija predznakov (povsod enaka): ΔU = Q − W
   Q … toplota, DOVEDENA plinu (Q > 0 dovajamo, Q < 0 odvajamo)
   W … delo, ki ga OPRAVI PLIN (W > 0 pri razpenjanju, W < 0 pri stiskanju) */
'use strict';
(() => {
const Rg = 8.314;

/* ---------- (a) p–V diagram izoterme ---------- */
function vizPV(host) {
  const sp = [
    { k: 'V1', lab: 'začetna prostornina <i>V</i>₁', min: 0.5, max: 5, step: 0.05, val: 1, unit: 'L', d: 2 },
    { k: 'V2', lab: 'končna prostornina <i>V</i>₂', min: 0.5, max: 5, step: 0.05, val: 3, unit: 'L', d: 2 },
    { k: 'T', lab: 'temperatura <i>T</i>', min: 200, max: 600, step: 5, val: 300, unit: 'K', d: 0 }
  ];
  const n = 0.1;
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--green)">plin opravi delo (W &gt; 0)</span><span style="--lc:var(--orange)">delo prejme plin (W &lt; 0)</span></div>');
  const viz = makeViz(cv, { anim: false, aspect: 0.75, minH: 260, maxH: 380,
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, p = (V) => n * Rg * st.T / (V * 1e-3) / 1000; // kPa, V v L
      const box = { x: 50, y: 14, w: c.w - 62, h: c.h - 40 };
      const { X, Y } = axes(ctx, box, { xmin: 0, xmax: 5.3, ymin: 0, ymax: p(0.5) * 1.05, xlabel: 'V [L]', ylabel: 'p [kPa]' });
      const a = Math.min(st.V1, st.V2), b = Math.max(st.V1, st.V2), exp = st.V2 >= st.V1;
      ctx.fillStyle = withAlpha(exp ? C.green : C.orange, 0.35); ctx.beginPath(); ctx.moveTo(X(a), Y(0));
      for (let i = 0; i <= 80; i++) { const V = a + (b - a) * i / 80; ctx.lineTo(X(V), Y(p(V))); }
      ctx.lineTo(X(b), Y(0)); ctx.closePath(); ctx.fill();
      polyline(ctx, Array.from({ length: 121 }, (_, i) => { const V = 0.5 + 4.8 * i / 120; return [X(V), Y(p(V))]; }), C.c1, 2.5);
      dot(ctx, X(st.V1), Y(p(st.V1)), 5, C.fg); dot(ctx, X(st.V2), Y(p(st.V2)), 5, C.fg);
      label(ctx, '1', X(st.V1) + 6, Y(p(st.V1)) - 8, C.fg, { b: 1 }); label(ctx, '2', X(st.V2) + 6, Y(p(st.V2)) - 8, C.fg, { b: 1 });
      if (Math.abs(st.V2 - st.V1) > 0.05) { const ym = Y(p((st.V1 + st.V2) / 2)) - 14; arrow(ctx, X(st.V1 + (st.V2 - st.V1) * 0.3), ym, X(st.V1 + (st.V2 - st.V1) * 0.7), ym, C.fg, 2, 8); }
      const W = n * Rg * st.T * Math.log(st.V2 / st.V1);
      ro.innerHTML = '<span class="k"><i>W</i> = <i>nRT</i> ln(<i>V</i>₂/<i>V</i>₁) = <b>' + fmt(W, 1) + ' J</b></span><span class="k">Δ<i>U</i> = 0</span><span class="k"><i>Q</i> = <i>W</i> = <b>' + fmt(W, 1) + ' J</b></span><br>' +
        (Math.abs(W) < 0.05 ? 'Ni spremembe prostornine – ni dela.' : exp ? 'Razpenjanje: plin opravi delo, toploto mu moramo <b>dovajati</b> (da T ostane stalna).' : 'Stiskanje: delo opravimo mi (<i>W</i> &lt; 0), toplota se <b>odvaja</b> (<i>Q</i> &lt; 0).') +
        '<br><span class="small muted"><i>n</i> = 0,1 mol idealnega plina; ploščina pod krivuljo je delo.</span>';
    } });
  bindSliders(host, sp, st, () => viz.redraw()); viz.redraw();
}

/* ---------- (b) bat in delci ---------- */
function vizBat(host) {
  const sp = [{ k: 'V', lab: 'lega bata (prostornina)', min: 0.3, max: 1, step: 0.01, val: 0.8, d: 2 }];
  const { st, ro, cv } = vizBase(host, sp);
  const N = 60; let P = [];
  const seed = () => { P = Array.from({ length: N }, () => { const a = Math.random() * 2 * Math.PI; return { x: Math.random() * 0.75, y: Math.random(), vx: Math.cos(a), vy: Math.sin(a) }; }); };
  seed();
  let hits = 0, hitT = 0, rate = 0;
  const viz = makeViz(cv, { aspect: 0.65, minH: 240, maxH: 340,
    step(t, dt) {
      const sp0 = 0.9;
      for (const p of P) {
        p.x += p.vx * sp0 * dt; p.y += p.vy * sp0 * dt * 1.4;
        if (p.x < 0) { p.x = -p.x; p.vx = Math.abs(p.vx); }
        if (p.x > st.V) { p.x = st.V - (p.x - st.V); p.vx = -Math.abs(p.vx); hits++; if (p.x < 0) p.x = Math.random() * st.V; }
        if (p.y < 0) { p.y = -p.y; p.vy = Math.abs(p.vy); }
        if (p.y > 1) { p.y = 2 - p.y; p.vy = -Math.abs(p.vy); }
      }
      hitT += dt; if (hitT > 1.5) { rate = hits / hitT; hits = 0; hitT = 0; }
    },
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, x0 = 14, y0 = 14, W = c.w - 60, H = c.h - 28;
      ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + W + 30, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0, y0 + H); ctx.lineTo(x0 + W + 30, y0 + H); ctx.stroke();
      const bx = x0 + st.V * W;
      ctx.fillStyle = C.panel; ctx.fillRect(bx, y0 + 2, 12, H - 4); ctx.strokeStyle = C.fg; ctx.lineWidth = 1.5; ctx.strokeRect(bx, y0 + 2, 12, H - 4);
      ctx.fillStyle = C.muted; ctx.fillRect(bx + 12, y0 + H / 2 - 4, 40, 8);
      for (const p of P) if (p.x <= st.V) dot(ctx, x0 + p.x * W, y0 + 4 + p.y * (H - 8), 3, C.c2);
      ro.innerHTML = 'Pri stalni temperaturi so delci enako hitri. Manjša prostornina → gostejši delci → pogostejši udarci ob bat → večji tlak: <b><i>p</i> ∝ 1/<i>V</i></b> (Boylov zakon).<br>relativna prostornina ' + fmt(st.V / 0.8, 2) + ' → pričakovan relativni tlak ' + fmt(0.8 / st.V, 2) + (rate ? ' · udarci ob bat: ' + fmt(rate, 0) + '/s' : '');
    } });
  bindSliders(host, sp, st, () => viz.redraw());
  viz.play();
}

/* ---------- (c) temperaturni raztezek kocke ---------- */
function vizKocka(host) {
  const sp = [{ k: 'dT', lab: 'segrevanje Δ<i>T</i>', min: 0, max: 500, step: 5, val: 200, unit: 'K', d: 0 }];
  const { st, ro, cv } = vizBase(host, sp, '', segHTML('mat', [['jeklo', 'jeklo'], ['al', 'aluminij'], ['bakar', 'baker']], 'al'));
  st.mat = 'al';
  const A = { jeklo: 12e-6, al: 23e-6, bakar: 17e-6 };
  const viz = makeViz(cv, { anim: false, aspect: 0.65, minH: 230, maxH: 320,
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, a = A[st.mat], L0 = 1;   // 1 m
      const ex = 40;   // povečava raztezka na sliki
      const s0 = Math.min(c.h * 0.42, c.w * 0.3), s1 = s0 * (1 + a * st.dT * ex), d = 0.35;
      const draw = (s, col, alpha) => {
        const x = c.w / 2 - s * 0.65, y = c.h - 20 - s;
        ctx.strokeStyle = withAlpha(col, alpha); ctx.lineWidth = 2;
        ctx.strokeRect(x, y, s, s);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s * d, y - s * d); ctx.lineTo(x + s + s * d, y - s * d); ctx.lineTo(x + s, y);
        ctx.moveTo(x + s + s * d, y - s * d); ctx.lineTo(x + s + s * d, y + s - s * d); ctx.lineTo(x + s, y + s); ctx.stroke();
        return { x, y };
      };
      ctx.setLineDash([5, 4]); draw(s0, C.muted, 0.9); ctx.setLineDash([]);
      const q = draw(s1, C.c2, 1);
      label(ctx, 'L + ΔL', q.x + s1 / 2, c.h - 8, C.c2, { a: 'center', it: 1, size: 12 });
      const dL = a * L0 * st.dT, dVex = (1 + a * st.dT) ** 3 - 1, dVap = 3 * a * st.dT;
      ro.innerHTML = '<span class="k">α = ' + fmt(a * 1e6, 0) + '·10⁻⁶ K⁻¹</span><span class="k">Δ<i>L</i> = α<i>L</i>Δ<i>T</i> = <b>' + fmt(dL * 1000, 2) + ' mm</b> (pri <i>L</i> = 1 m)</span><br>Δ<i>V</i>/<i>V</i>: točno ' + fmt(dVex * 100, 4) + ' %, približek 3αΔ<i>T</i> = ' + fmt(dVap * 100, 4) + ' % <span class="small muted">(razlika je zanemarljiva)</span><br><span class="small muted">Raztezek je na sliki povečan 40-krat.</span>';
    } });
  bindSliders(host, sp, st, () => viz.redraw()); bindSeg(host, 'mat', st, () => viz.redraw()); viz.redraw();
}

registerChapter({
  slug: 'toplota',
  intuicija: R`<p><b>Temperatura</b> meri, kako živahno se gibljejo delci snovi. Ko snov segrejemo, delci nihajo močneje in se nekoliko razmaknejo – snov se <b>raztegne</b>. Zato imajo mostovi dilatacijske reže, tirnice pa vmesne presledke.</p>
<p>V plinu delci letajo prosto in se odbijajo od sten. Udarci ob steno so <b>tlak</b>. Če plin stisnemo, so delci gostejši in pogosteje udarjajo – tlak naraste. Če ga segrejemo, so hitrejši – tlak prav tako naraste. Vse to povzame <b>plinska enačba</b> \(pV=nRT\).</p>
<p>Plin, ki se razpenja, potiska bat in opravlja <b>delo</b>. To delo je ploščina pod krivuljo v diagramu \(p\)–\(V\). <b>Notranja energija</b> idealnega plina je samo kinetična energija delcev, zato je odvisna samo od temperature.</p>
<p><b>Prvi zakon termodinamike</b> je ohranitev energije: toplota, ki jo plinu dovedemo, gre v povečanje notranje energije in v delo, ki ga plin opravi. Če temperatura ostane stalna (izotermni proces), se notranja energija ne spremeni – vsa dovedena toplota gre v delo. Pri stiskanju je obratno: delo, ki ga opravimo na plinu, plin odda kot toploto.</p>
<p><b>Dogovor o predznakih (velja v celem poglavju):</b> \(\Delta U=Q-W\), kjer je \(Q\) toplota, <b>dovedena plinu</b>, in \(W\) delo, ki ga <b>opravi plin</b>.</p>`,
  kolicine: [
    ['temperatura', R`T`, R`\mathrm{K}`, '\\(T[\\mathrm K]=t[^\\circ\\mathrm C]+273{,}15\\); razlike so v K in °C enake'],
    ['linearni razteznostni koeficient', R`\alpha`, R`\mathrm{K^{-1}}`, 'relativni raztezek dolžine na kelvin'],
    ['prostorninski razteznostni koeficient', R`\beta`, R`\mathrm{K^{-1}}`, 'za trdnine \\(\\beta=3\\alpha\\)'],
    ['množina snovi', R`n`, R`\mathrm{mol}`, '\\(n=m/M\\)'],
    ['splošna plinska konstanta', R`R`, R`\mathrm{J/(mol\,K)}`, '8,314'],
    ['notranja energija', R`U`, R`\mathrm{J}`, 'pri idealnem plinu odvisna samo od \\(T\\)'],
    ['toplota', R`Q`, R`\mathrm{J}`, 'dovedena plinu: \\(Q>0\\); odvedena: \\(Q\\lt 0\\)'],
    ['delo plina', R`W`, R`\mathrm{J}`, 'opravi ga plin: \\(W>0\\) pri razpenjanju, \\(W\\lt 0\\) pri stiskanju']
  ],
  viz: [
    { title: 'Izoterma v diagramu p–V', opis: 'Krivulja \\(p=nRT/V\\) pri stalni temperaturi. Obarvana ploščina med \\(V_1\\) in \\(V_2\\) je delo plina.', build: vizPV,
      poskusi: ['Nastavi \\(V_2>V_1\\): razpenjanje, ploščina je zelena, delo pozitivno.', 'Zamenjaj: \\(V_2\\lt V_1\\) – stiskanje, ploščina postane oranžna, delo in toplota sta negativna.', 'Podvoji temperaturo: izoterma je višje, delo pri istih prostorninah se podvoji.'] },
    { title: 'Bat in delci plina', opis: 'Delci letajo z enako povprečno hitrostjo (stalna temperatura). Premikaj bat.', build: vizBat,
      poskusi: ['Potisni bat do polovice: delci so dvakrat gostejši, udarci ob bat pogostejši – tlak se podvoji.', 'Izvleci bat: delci se razredčijo, tlak pade.'] },
    { title: 'Raztezek kocke', opis: 'Kocka z robom 1 m se segreje. Črtkano: pred segrevanjem.', build: vizKocka,
      poskusi: ['Primerjaj točni \\(\\Delta V/V\\) in približek \\(3\\alpha\\Delta T\\): tudi pri 500 K se razlikujeta le za približno 1 % samega raztezka – zato člene \\((\\alpha\\Delta T)^2\\) zanemarimo.', 'Aluminij se raztegne skoraj dvakrat bolj kot jeklo.'] }
  ],
  formule: [
    [R`\Delta L=\alpha L\,\Delta T`, 'Linearni temperaturni raztezek.'],
    [R`\Delta V=\beta V\,\Delta T,\qquad \beta=3\alpha`, 'Prostorninski raztezek; za izotropne trdnine je \\(\\beta=3\\alpha\\).'],
    [R`pV=nRT,\qquad n=\frac mM`, 'Plinska enačba za idealni plin (\\(T\\) v kelvinih).'],
    [R`W=\int_{V_1}^{V_2}p\,dV`, 'Delo plina = ploščina pod krivuljo v diagramu \\(p\\)–\\(V\\).'],
    [R`\Delta U=Q-W`, '1. zakon termodinamike (\\(Q\\) dovedena plinu, \\(W\\) delo plina).'],
    [R`U=U(T)\quad\Rightarrow\quad T=\text{konst.}:\ \Delta U=0,\ Q=W`, 'Notranja energija idealnega plina je odvisna samo od temperature.'],
    [R`W=nRT\ln\frac{V_2}{V_1}`, 'Delo pri izotermni spremembi. Pri stiskanju (\\(V_2\\lt V_1\\)) je negativno.'],
    [R`W=p\,(V_2-V_1)`, 'Delo pri izobarni spremembi (stalen tlak).']
  ],
  izpeljave: [
    { id: 'beta', title: 'Zveza \\(\\beta=3\\alpha\\)',
      uvod: 'Kocka z robom \\(L\\) se segreje za \\(\\Delta T\\). Vsak rob se podaljša po linearnem zakonu.',
      steps: [
        [R`V=L^3`, 'Prostornina kocke pred segrevanjem.'],
        [R`L'=L(1+\alpha\Delta T)`, 'Po segrevanju: \\(L\'=L+\\Delta L=L+\\alpha L\\Delta T\\).'],
        [R`V'=L'^3=L^3(1+\alpha\Delta T)^3`, 'Nova prostornina.'],
        [R`(1+x)^3=1+3x+3x^2+x^3,\qquad x=\alpha\Delta T`, 'Razvijemo kub.'],
        [R`x\sim10^{-3}\ \Rightarrow\ 3x^2\sim10^{-6},\ x^3\sim10^{-9}`, 'Ker je \\(\\alpha\\Delta T\\) zelo majhen, sta zadnja člena zanemarljiva.'],
        [R`V'\approx V(1+3\alpha\Delta T)\quad\Rightarrow\quad\Delta V=3\alpha\,V\Delta T`, 'Odštejemo \\(V\\).'],
        [R`\beta=3\alpha`, 'Primerjamo z \\(\\Delta V=\\beta V\\Delta T\\).']
      ] },
    { id: 'izotermno', title: 'Delo pri izotermnem razpenjanju ali stiskanju',
      uvod: 'Idealni plin (\\(n\\) molov) spremeni prostornino z \\(V_1\\) na \\(V_2\\) pri stalni temperaturi \\(T\\).',
      steps: [
        [R`W=\int_{V_1}^{V_2}p\,dV`, 'Delo plina pri spreminjanju prostornine (ploščina pod krivuljo).'],
        [R`p=\frac{nRT}{V}`, 'Tlak iz plinske enačbe; \\(T\\) je stalna, \\(p\\) pa se spreminja z \\(V\\).'],
        [R`W=nRT\int_{V_1}^{V_2}\frac{dV}{V}`, 'Konstante \\(n\\), \\(R\\), \\(T\\) izpostavimo pred integral.'],
        [R`W=nRT\ln\frac{V_2}{V_1}`, 'Integral \\(\\int dV/V=\\ln V\\).'],
        [R`V_2\lt V_1\ \Rightarrow\ \ln\frac{V_2}{V_1}\lt 0\ \Rightarrow\ W\lt 0`, 'Pri stiskanju plin ne opravi dela – delo opravimo mi na plinu, zato je \\(W\\) plina negativen.']
      ] },
    { id: 'prvi', title: 'Toplota in notranja energija pri izotermnem stiskanju',
      uvod: 'Uporabimo dogovor \\(\\Delta U=Q-W\\) (\\(Q\\) dovedena plinu, \\(W\\) delo plina).',
      steps: [
        [R`T=\text{konst.}\ \Rightarrow\ \Delta U=0`, 'Notranja energija idealnega plina je odvisna samo od temperature.'],
        [R`0=Q-W\quad\Rightarrow\quad Q=W=nRT\ln\frac{V_2}{V_1}`, '1. zakon termodinamike.'],
        [R`V_2\lt V_1:\quad Q\lt 0`, 'Pri stiskanju je \\(Q\\) negativna: toplota se iz plina <b>odvaja</b> v okolico.'],
        [R`|Q_{odv}|=nRT\ln\frac{V_1}{V_2}`, 'Velikost odvedene toplote je enaka delu, ki smo ga opravili pri stiskanju.']
      ], sklep: 'Če bi plin stisnili brez odvajanja toplote, bi se segrel – zato mora biti pri izotermnem stiskanju plin v stiku s hladnejšo okolico.' }
  ],
  napake: [
    'Temperaturo vstaviš v °C namesto v K v plinsko enačbo (pri razlikah \\(\\Delta T\\) je vseeno).',
    'Mešaš konvenciji predznakov (\\(\\Delta U=Q-W\\) ali \\(\\Delta U=Q+W\\)). Izberi eno, jo zapiši in se je drži.',
    'Prostornino v litrih vstaviš brez pretvorbe (1 L = 10⁻³ m³) – v logaritmu razmerja to ni pomembno, v \\(pV=nRT\\) pa je.',
    'Trdiš, da se pri izotermnem procesu toplota ne izmenjuje. Izmenjuje se – spremeni se samo \\(U\\) ne.'
  ],
  formular: R`\(\Delta L=\alpha L\Delta T\), \(\Delta V=\beta V\Delta T\), \(\beta=3\alpha\) · \(T[\mathrm K]=t[^\circ\mathrm C]+273\)<br>
\(pV=nRT\), \(n=m/M\), \(R=8{,}314\,\mathrm{J/(mol\,K)}\) · \(W=\int p\,dV\)<br>
\(\Delta U=Q-W\) (Q dovedena, W delo plina) · izoterma: \(\Delta U=0\), \(Q=W=nRT\ln\frac{V_2}{V_1}\) (stiskanje: \(W,Q\lt 0\)) · izobara \(W=p\Delta V\)`,
  izpit: [
    'Delo pri izotermnem razpenjanju ali stiskanju (izpeljava).',
    'Odvedena toplota in sprememba notranje energije pri izotermnem stiskanju.',
    'Zveza med linearnim in prostorninskim razteznostnim koeficientom \\(\\beta=3\\alpha\\) (izpeljava).'
  ]
});
})();
