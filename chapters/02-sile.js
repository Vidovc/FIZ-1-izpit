/* 2. poglavje: Sile in Newtonovi zakoni, klanec */
'use strict';
(() => {
const g = 9.81, DEG = Math.PI / 180;

/* ---------- (a) klanec: lepenje → drsenje ---------- */
function vizKlanec(host) {
  const sp = [
    { k: 'phi', lab: 'naklon <i>φ</i>', min: 0, max: 60, step: 0.5, val: 20, unit: '°', d: 1 },
    { k: 'kl', lab: 'koeficient lepenja <i>k</i><sub>l</sub>', min: 0.1, max: 1, step: 0.01, val: 0.5, d: 2 },
    { k: 'ktr', lab: 'koeficient trenja <i>k</i><sub>tr</sub>', min: 0.05, max: 1, step: 0.01, val: 0.3, d: 2 }
  ];
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--force)">teža in komponenti</span><span style="--lc:var(--c1)"><i>F</i><sub>N</sub></span><span style="--lc:var(--c2)">lepenje / trenje</span></div>');
  let s = 0;                                   // pot po klancu navzdol [m]
  const Lm = 4;                                 // dolžina klanca v metrih (za animacijo)
  const slides = () => Math.tan(st.phi * DEG) > st.kl + 1e-12;
  const acc = () => Math.max(0, g * (Math.sin(st.phi * DEG) - st.ktr * Math.cos(st.phi * DEG)));
  const viz = makeViz(cv, { aspect: 0.8, minH: 280, maxH: 420, tMax: 30,
    reset() { s = 0; },
    step(t) { if (slides()) { s = 0.5 * acc() * t * t; if (s >= Lm) { s = Lm; viz.pause(); } } },
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, p = st.phi * DEG;
      const bx = 20, by = c.h - 22, avail = Math.min(c.w - 40, (by - 30) / Math.max(Math.sin(p), 0.01));
      const Lpx = Math.min(avail, (c.w - 40) / Math.max(Math.cos(p), 0.2));
      const u = [Math.cos(p), -Math.sin(p)], n = [-Math.sin(p), -Math.cos(p)];
      const P = (d, h) => [bx + d * u[0] + h * n[0], by + d * u[1] + h * n[1]];
      const top = P(Lpx, 0);
      ctx.fillStyle = C.panel; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(top[0], top[1]); ctx.lineTo(top[0], by); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(top[0], top[1]); ctx.moveTo(bx, by); ctx.lineTo(c.w - 8, by); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, by, 34, 0, -p, true); ctx.stroke(); label(ctx, 'φ', bx + 42 * Math.cos(p / 2), by - 42 * Math.sin(p / 2), C.fg, { it: 1, a: 'center' });
      // klada (od vrha navzdol)
      const w = 50, hh = 34, d0 = Lpx - w / 2 - 8 - (s / Lm) * (Lpx - w - 16);
      const q = [P(d0 - w / 2, 0), P(d0 + w / 2, 0), P(d0 + w / 2, hh), P(d0 - w / 2, hh)];
      ctx.fillStyle = C.card; ctx.beginPath(); q.forEach((pt, i) => i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1])); ctx.closePath(); ctx.fill(); ctx.stroke();
      const cc = P(d0, hh / 2), L = Math.min(90, c.h * 0.24);
      const fd = L * Math.sin(p), fn = L * Math.cos(p);
      // teža in komponenti
      arrow(ctx, cc[0], cc[1], cc[0], cc[1] + L, C.force, 3);
      label(ctx, 'mg', cc[0] + 5, cc[1] + L, C.force, { it: 1, b: 1, bl: 'top' });
      arrow(ctx, cc[0], cc[1], cc[0] - u[0] * fd, cc[1] - u[1] * fd, withAlpha(C.force, 0.55), 2);
      arrow(ctx, cc[0], cc[1], cc[0] - n[0] * fn, cc[1] - n[1] * fn, withAlpha(C.force, 0.55), 2);
      // normalna sila (iz stika navzven)
      const b0 = P(d0, 0);
      arrow(ctx, b0[0], b0[1], b0[0] + n[0] * fn, b0[1] + n[1] * fn, C.c1, 3);
      label(ctx, 'FN', b0[0] + n[0] * fn - 22, b0[1] + n[1] * fn, C.c1, { it: 1, b: 1 });
      // lepenje ali trenje (vzdolž klanca navzgor)
      const sl = slides() && s > 0;
      const fr = sl ? st.ktr * L * Math.cos(p) : Math.min(fd, st.kl * fn);
      const e0 = P(d0 + w / 2, 3);
      arrow(ctx, e0[0], e0[1], e0[0] + u[0] * fr, e0[1] + u[1] * fr, C.c2, 3);
      label(ctx, sl ? 'Ftr' : 'Fl', e0[0] + u[0] * fr + 4, e0[1] + u[1] * fr - 10, C.c2, { it: 1, b: 1 });
      const pm = Math.atan(st.kl) / DEG;
      ro.innerHTML = '<span class="k">mejni kot <i>φ</i><sub>m</sub> = arctan <i>k</i><sub>l</sub> = <b>' + fmt(pm, 1) + '°</b></span><br>' +
        (slides()
          ? '<b style="color:var(--orange)">φ &gt; φ<sub>m</sub> → klada zdrsne</b> · <i>a</i> = <i>g</i>(sin φ − <i>k</i><sub>tr</sub> cos φ) = <b>' + fmt(acc(), 2) + ' m/s²</b>' + (acc() === 0 ? ' (trenje je tako veliko, da se ne pospešuje)' : '')
          : '<b style="color:var(--green)">φ ≤ φ<sub>m</sub> → klada miruje</b> · potrebno lepenje <i>F</i><sub>l</sub> = <i>mg</i> sin φ = ' + fmt(Math.sin(p), 3) + ' <i>mg</i> ≤ <i>k</i><sub>l</sub><i>mg</i> cos φ = ' + fmt(st.kl * Math.cos(p), 3) + ' <i>mg</i>');
    } });
  bindSliders(host, sp, st, () => { viz.pause(); viz.reset(); if (slides()) viz.play(); });
}

/* ---------- (b) dve kladi z vrvico ---------- */
function vizKladi(host) {
  const sp = [
    { k: 'F', lab: 'vlečna sila <i>F</i>', min: 0, max: 60, step: 0.5, val: 30, unit: 'N', d: 1 },
    { k: 'm1', lab: 'masa zadnje klade <i>m</i>₁', min: 0.5, max: 5, step: 0.1, val: 2, unit: 'kg', d: 1 },
    { k: 'm2', lab: 'masa sprednje klade <i>m</i>₂', min: 0.5, max: 5, step: 0.1, val: 3, unit: 'kg', d: 1 },
    { k: 'k1', lab: '<i>k</i><sub>tr,1</sub> (zadnja)', min: 0, max: 0.8, step: 0.01, val: 0.2, d: 2 },
    { k: 'k2', lab: '<i>k</i><sub>tr,2</sub> (sprednja)', min: 0, max: 0.8, step: 0.01, val: 0.4, d: 2 }
  ];
  const { st, ro, cv } = vizBase(host, sp);
  const viz = makeViz(cv, { anim: false, aspect: 0.55, minH: 220, maxH: 320,
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, M = st.m1 + st.m2;
      const F1 = st.k1 * st.m1 * g, F2 = st.k2 * st.m2 * g, giblje = st.F > F1 + F2;
      const a = giblje ? (st.F - F1 - F2) / M : 0;
      const T = giblje ? st.m1 * (a + st.k1 * g) : null;
      const fy = c.h * 0.62;
      ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(6, fy); ctx.lineTo(c.w - 6, fy); ctx.stroke();
      for (let x = 10; x < c.w; x += 14) { ctx.beginPath(); ctx.moveTo(x, fy); ctx.lineTo(x - 7, fy + 7); ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.stroke(); }
      const bw = Math.min(80, c.w * 0.18), h1 = 26 + st.m1 * 6, h2 = 26 + st.m2 * 6;
      const x1 = c.w * 0.16, x2 = c.w * 0.52;
      ctx.fillStyle = C.card; ctx.strokeStyle = C.fg; ctx.lineWidth = 2;
      ctx.fillRect(x1, fy - h1, bw, h1); ctx.strokeRect(x1, fy - h1, bw, h1);
      ctx.fillRect(x2, fy - h2, bw, h2); ctx.strokeRect(x2, fy - h2, bw, h2);
      label(ctx, 'm₁', x1 + bw / 2, fy - h1 / 2, C.fg, { a: 'center', it: 1 }); label(ctx, 'm₂', x2 + bw / 2, fy - h2 / 2, C.fg, { a: 'center', it: 1 });
      const ry = fy - 14;
      ctx.strokeStyle = C.muted; ctx.beginPath(); ctx.moveTo(x1 + bw, ry); ctx.lineTo(x2, ry); ctx.stroke();
      const sc = Math.min(2.2, (c.w * 0.3) / Math.max(1, st.F, F1 + 1, F2 + 1));
      arrow(ctx, x2 + bw, ry, x2 + bw + st.F * sc, ry, C.force, 3); label(ctx, 'F', x2 + bw + st.F * sc / 2, ry - 12, C.force, { it: 1, b: 1, a: 'center' });
      // trenje (nazaj, na stiku)
      const t1 = giblje ? F1 : Math.min(F1, st.F), t2 = giblje ? F2 : Math.max(0, st.F - t1);
      arrow(ctx, x1 + bw / 2, fy + 2, x1 + bw / 2 - F1 * sc, fy + 2, C.c2, 3); label(ctx, 'Ftr1', x1 + bw / 2 - F1 * sc / 2, fy + 16, C.c2, { it: 1, a: 'center', size: 12 });
      arrow(ctx, x2 + bw / 2, fy + 2, x2 + bw / 2 - F2 * sc, fy + 2, C.c2, 3); label(ctx, 'Ftr2', x2 + bw / 2 - F2 * sc / 2, fy + 16, C.c2, { it: 1, a: 'center', size: 12 });
      if (T != null) {
        const tl = Math.min((x2 - x1 - bw) / 2 - 4, T * sc);
        arrow(ctx, x1 + bw, ry - 10, x1 + bw + tl, ry - 10, C.c1, 3); label(ctx, 'T', x1 + bw + tl / 2, ry - 22, C.c1, { it: 1, b: 1, a: 'center' });
        arrow(ctx, x2, ry - 10, x2 - tl, ry - 10, C.c1, 3); label(ctx, 'T', x2 - tl / 2, ry - 22, C.c1, { it: 1, b: 1, a: 'center' });
        arrow(ctx, c.w * 0.4, 18, c.w * 0.4 + Math.min(80, 14 + a * 10), 18, C.acc, 3); label(ctx, 'a', c.w * 0.4 - 8, 18, C.acc, { it: 1, b: 1, a: 'center' });
      }
      ro.innerHTML = giblje
        ? '<span class="k"><i>a</i> = (<i>F</i> − <i>k</i>₁<i>m</i>₁<i>g</i> − <i>k</i>₂<i>m</i>₂<i>g</i>)/(<i>m</i>₁+<i>m</i>₂) = <b>' + fmt(a, 2) + ' m/s²</b></span><br><span class="k"><i>T</i> = <i>m</i>₁(<i>a</i> + <i>k</i>₁<i>g</i>) = <b>' + fmt(T, 2) + ' N</b></span>'
        : '<b style="color:var(--orange)"><i>F</i> ≤ <i>k</i>₁<i>m</i>₁<i>g</i> + <i>k</i>₂<i>m</i>₂<i>g</i> = ' + fmt(F1 + F2, 1) + ' N</b> → kladi se ne premakneta (puščice trenja kažejo največji možni vrednosti).';
    } });
  bindSliders(host, sp, st, () => viz.redraw()); viz.redraw();
}

registerChapter({
  slug: 'sile',
  intuicija: R`<p>Kinematika je opisala gibanje, dinamika pove, <b>zakaj</b> se telo giblje tako. Odgovor: zaradi sil. Sila je »potisk ali poteg« – ima velikost in smer.</p>
<p><b>1. Newtonov zakon:</b> če se sile na telo uravnovesijo, telo miruje ali se giblje enakomerno naravnost. Hokejski plošček na gladkem ledu drsi in drsi – za gibanje sila ni potrebna, potrebna je za <b>spremembo</b> gibanja.</p>
<p><b>2. Newtonov zakon:</b> vsota sil povzroči pospešek; težje telo enaka sila pospeši manj. <b>3. Newtonov zakon:</b> sile so vedno v parih – ko ti potiskaš steno, stena z enako veliko silo potiska tebe.</p>
<p>Najpomembnejša spretnost je <b>diagram sil</b>: telo narišeš samo zase in nanj narišeš vse sile, s katerimi nanj delujejo druga telesa – Zemlja (teža), podlaga (pravokotna sila in trenje), vrvice (napetost). Nato sile razstaviš na komponente in za vsako smer zapišeš 2. Newtonov zakon.</p>
<p><b>Trenje</b> nasprotuje drsenju. Ko telo še miruje, deluje <b>lepenje</b>: prilagodi se točno toliko, kolikor je treba, a le do največje vrednosti. Zato knjiga na mizi, ki jo nagibaš, do nekega kota miruje, nato pa zdrsne.</p>`,
  kolicine: [
    ['sila', R`F`, R`\mathrm{N}`, 'vzrok za spremembo gibanja; vektor'],
    ['teža', R`F_g=mg`, R`\mathrm{N}`, 'privlak Zemlje, vedno navpično navzdol'],
    ['pravokotna (normalna) sila', R`F_N`, R`\mathrm{N}`, 'sila podlage, pravokotno na podlago; ni nujno enaka \\(mg\\)'],
    ['sila trenja', R`F_{tr}=k_{tr}F_N`, R`\mathrm{N}`, 'pri drsenju; vzporedno s podlago, nasprotno gibanju'],
    ['sila lepenja', R`F_l\le k_lF_N`, R`\mathrm{N}`, 'ko telo miruje; velika toliko, kolikor je treba, a največ \\(k_lF_N\\)'],
    ['koeficient trenja', R`k_{tr}`, '–', 'brez enote; odvisen od obeh površin'],
    ['koeficient lepenja', R`k_l`, '–', 'brez enote; navadno \\(k_l\\ge k_{tr}\\)'],
    ['sila napetosti vrvice', R`T`, R`\mathrm{N}`, 'vrvica vleče vzdolž same sebe; lahka vrvica ima na obeh koncih enako \\(T\\)'],
    ['mejni kot', R`\varphi_m`, R`^\circ`, 'največji naklon, pri katerem telo še miruje']
  ],
  viz: [
    { title: 'Klanec: lepenje, dokler gre', opis: 'Povečuj naklon. Klada miruje, dokler je \\(\\varphi\\le\\varphi_m\\); nato zdrsne s pospeškom \\(g(\\sin\\varphi-k_{tr}\\cos\\varphi)\\).', build: vizKlanec,
      poskusi: ['Pri \\(k_l=0{,}50\\) počasi povečuj naklon: klada zdrsne pri \\(\\varphi_m=\\arctan0{,}5\\approx26{,}6^\\circ\\).', 'Opazuj oranžno puščico med mirovanjem: lepenje raste z naklonom – vedno je enako \\(mg\\sin\\varphi\\).', 'Ko klada drsi, primerjaj dolžini oranžne puščice in komponente teže vzdolž klanca – razlika daje pospešek.'] },
    { title: 'Dve kladi na vrvici', opis: 'Sprednjo klado vlečemo s silo \\(F\\), zadnjo vleče vrvica. Vsaka klada ima svoj koeficient trenja.', build: vizKladi,
      poskusi: ['Nastavi \\(k_{tr,1}=k_{tr,2}\\): napetost je takrat \\(T=\\frac{m_1}{m_1+m_2}F\\) – neodvisna od trenja.', 'Povečaj trenje zadnje klade: vrvica mora zadnjo klado vleči močneje, \\(T\\) se poveča.', 'Zmanjšaj \\(F\\) pod vsoto največjih trenj: kladi obmirujeta.'] }
  ],
  formule: [
    [R`\sum\vec F=0\quad\Leftrightarrow\quad\vec v=\text{konst.}`, '1. Newtonov zakon: brez rezultante sil se hitrost ne spreminja.'],
    [R`\sum\vec F=m\vec a`, '2. Newtonov zakon: zapišeš ga za vsako os posebej.'],
    [R`\vec F_{12}=-\vec F_{21}`, '3. Newtonov zakon: sili delujeta na <b>različni</b> telesi, zato se ne izničita.'],
    [R`F_{tr}=k_{tr}F_N,\qquad F_l\le k_lF_N`, 'Trenje pri drsenju je določeno; lepenje je samo omejeno navzgor.'],
    [R`F_N=mg\cos\varphi,\qquad F_\parallel=mg\sin\varphi`, 'Na klancu (brez drugih pravokotnih sil).'],
    [R`\tan\varphi_m=k_l`, 'Mejni kot lepenja; ni odvisen od mase.'],
    [R`a=g(\sin\varphi-k_{tr}\cos\varphi)`, 'Pospešek klade, ki drsi po klancu navzdol.'],
    [R`a=\frac{F}{m}-g(\sin\varphi+k_{tr}\cos\varphi)`, 'Klada, ki jo vlečemo navzgor s silo \\(F\\) vzporedno s klancem; trenje kaže navzdol.'],
    [R`T=\frac{m_1\,[F+(k_1-k_2)\,m_2g]}{m_1+m_2}`, 'Napetost vrvice med zadnjo (\\(m_1\\)) in sprednjo klado (\\(m_2\\)), ki jo vlečemo s \\(F\\), na vodoravni podlagi.']
  ],
  izpeljave: [
    { id: 'mejni', title: 'Mejni kot lepenja: \\(\\tan\\varphi_m=k_l\\)',
      uvod: 'Klada mase \\(m\\) leži na klancu z naklonom φ. Iščemo največji naklon, pri katerem še miruje. Os \\(x\\) vzdolž klanca navzdol, \\(y\\) pravokotno na klanec.',
      steps: [
        [R`m\vec g+\vec F_N+\vec F_l=0`, 'Klada miruje, zato je vsota sil nič (1. Newtonov zakon). Narišemo tri sile: teža, pravokotna sila in lepenje (kaže navzgor po klancu).'],
        [R`y:\quad F_N-mg\cos\varphi=0\quad\Rightarrow\quad F_N=mg\cos\varphi`, 'Pravokotno na klanec ni gibanja; komponenta teže v tej smeri je \\(mg\\cos\\varphi\\).'],
        [R`x:\quad mg\sin\varphi-F_l=0\quad\Rightarrow\quad F_l=mg\sin\varphi`, 'Vzdolž klanca lepenje uravnoveša komponento teže \\(mg\\sin\\varphi\\).'],
        [R`F_l\le k_lF_N\quad\Rightarrow\quad mg\sin\varphi\le k_l\,mg\cos\varphi`, 'Lepenje ne more biti večje od največje vrednosti \\(k_lF_N\\).'],
        [R`\tan\varphi\le k_l`, 'Delimo z \\(mg\\cos\\varphi\\); masa se pokrajša.'],
        [R`\tan\varphi_m=k_l`, 'Pri mejnem kotu je lepenje ravno največje (enačaj).']
      ], sklep: 'Mejni kot ni odvisen od mase ali od \\(g\\) – samo od površin. Tako se \\(k_l\\) tudi izmeri.' },
    { id: 'navzdol', title: 'Pospešek klade, ki drsi po klancu navzdol',
      uvod: 'Klada drsi navzdol (\\(\\varphi>\\varphi_m\\)). Os \\(x\\) kaže vzdolž klanca navzdol.',
      steps: [
        [R`F_N=mg\cos\varphi`, 'Pravokotno na klanec ni pospeška (enako kot pri mirovanju).'],
        [R`F_{tr}=k_{tr}F_N=k_{tr}\,mg\cos\varphi`, 'Klada drsi, zato deluje trenje (ne lepenje). Kaže nasprotno gibanju, torej navzgor.'],
        [R`ma=mg\sin\varphi-k_{tr}\,mg\cos\varphi`, '2. Newtonov zakon vzdolž klanca: komponenta teže v smeri gibanja minus trenje.'],
        [R`a=g(\sin\varphi-k_{tr}\cos\varphi)`, 'Delimo z \\(m\\). Pri \\(k_{tr}=0\\) dobimo \\(g\\sin\\varphi\\), pri \\(\\varphi=90^\\circ\\) prosti pad \\(g\\).']
      ] },
    { id: 'navzgor', title: 'Klada, ki jo vlečemo navzgor po klancu',
      uvod: 'Na klado deluje sila \\(F\\) vzporedno s klancem navzgor; klada se giblje navzgor. Os \\(x\\) kaže navzgor po klancu.',
      steps: [
        [R`F_N=mg\cos\varphi`, 'Sila \\(F\\) je vzporedna s klancem, zato ne spremeni pravokotne sile.'],
        [R`F_{tr}=k_{tr}\,mg\cos\varphi\quad(\text{kaže navzdol})`, 'Klada se giblje navzgor, trenje ji nasprotuje.'],
        [R`ma=F-mg\sin\varphi-k_{tr}\,mg\cos\varphi`, 'Vzdolž klanca: sila naprej, komponenta teže in trenje nazaj.'],
        [R`a=\frac{F}{m}-g(\sin\varphi+k_{tr}\cos\varphi)`, 'Delimo z \\(m\\). Za enakomerno vlečenje (\\(a=0\\)) potrebujemo \\(F=mg(\\sin\\varphi+k_{tr}\\cos\\varphi)\\).']
      ], sklep: 'Pozor: pri gibanju navzgor je pred \\(k_{tr}\\) plus, pri gibanju navzdol minus – trenje vedno nasprotuje gibanju.' },
    { id: 'vrvica', title: 'Dve kladi na vrvici: pospešek in napetost',
      uvod: 'Kladi na vodoravni podlagi sta povezani z lahko vrvico. Sprednjo (\\(m_2\\), \\(k_2\\)) vlečemo s silo \\(F\\), zadnjo (\\(m_1\\), \\(k_1\\)) vleče vrvica.',
      steps: [
        [R`F_{N,1}=m_1g,\quad F_{N,2}=m_2g`, 'Na vodoravni podlagi navpično ni pospeška.'],
        [R`(m_1+m_2)\,a=F-k_1m_1g-k_2m_2g`, 'Obe kladi obravnavamo kot sistem; napetost \\(T\\) je notranja sila (na eni kladi naprej, na drugi nazaj) in se odšteje.'],
        [R`a=\frac{F-k_1m_1g-k_2m_2g}{m_1+m_2}`, 'Obe kladi imata zaradi neraztegljive vrvice enak pospešek.'],
        [R`m_1a=T-k_1m_1g\quad\Rightarrow\quad T=m_1(a+k_1g)`, 'Zdaj vzamemo samo zadnjo klado: nanjo naprej vleče le vrvica.'],
        [R`T=\frac{m_1\,[F+(k_1-k_2)\,m_2g]}{m_1+m_2}`, 'Vstavimo \\(a\\) in poenostavimo (členi \\(k_1m_1^2g\\) se odštejejo).'],
        [R`k_1=k_2:\quad T=\frac{m_1}{m_1+m_2}\,F`, 'Preverba: pri enakih koeficientih se trenje pokrajša – napetost je delež sile, sorazmeren vlečeni masi.']
      ] },
    { id: 'skripec', title: 'Klada na mizi in utež prek škripca',
      uvod: 'Klada \\(m_1\\) leži na vodoravni mizi (trenje \\(k_{tr}\\)). Vrvica gre prek lahkega škripca brez trenja, na njej visi utež \\(m_2\\).',
      steps: [
        [R`\text{klada: }\ m_1a=T-k_{tr}m_1g`, 'Na klado vodoravno delujeta napetost (proti škripcu) in trenje (nazaj).'],
        [R`\text{utež: }\ m_2a=m_2g-T`, 'Za utež je pozitivna smer navzdol; idealen škripec samo obrne smer vrvice, \\(T\\) je na obeh straneh enak.'],
        [R`(m_1+m_2)\,a=m_2g-k_{tr}m_1g`, 'Enačbi seštejemo, \\(T\\) se odšteje.'],
        [R`a=\frac{(m_2-k_{tr}m_1)\,g}{m_1+m_2}`, 'Sistem se premakne le, če je \\(m_2>k_lm_1\\).'],
        [R`T=m_2(g-a)=\frac{m_1m_2\,g\,(1+k_{tr})}{m_1+m_2}`, 'Iz enačbe za utež. Napetost je manjša od teže uteži, ker utež pospešuje navzdol.']
      ] }
  ],
  napake: [
    'Pravokotno silo zapišeš kot \\(F_N=mg\\) tudi na klancu ali kadar deluje še kakšna sila pod kotom. Vedno jo izračunaj iz ravnovesja pravokotno na podlago.',
    'Lepenje računaš kot \\(k_lF_N\\), čeprav telo miruje daleč od zdrsa – lepenje je le toliko, kolikor je treba.',
    'Trenje narišeš v smeri gibanja ali pozabiš, da se pri gibanju navzgor po klancu smer trenja obrne.',
    'Napetost vrvice vključiš v enačbo za sistem obeh klad, ali pa za izračun \\(T\\) vzameš klado, na katero deluje še \\(F\\), in jo pozabiš.'
  ],
  formular: R`\(\sum\vec F=m\vec a\) (po oseh) · \(F_{tr}=k_{tr}F_N\), \(F_l\le k_lF_N\)<br>
klanec: \(F_N=mg\cos\varphi\), \(F_\parallel=mg\sin\varphi\), \(\tan\varphi_m=k_l\)<br>
navzdol: \(a=g(\sin\varphi-k_{tr}\cos\varphi)\) · navzgor s \(F\): \(a=F/m-g(\sin\varphi+k_{tr}\cos\varphi)\)<br>
2 kladi: \(a=\frac{F-k_1m_1g-k_2m_2g}{m_1+m_2}\), \(T=m_1(a+k_1g)\) · škripec: \(a=\frac{(m_2-k m_1)g}{m_1+m_2}\)`,
  izpit: [
    '<b>Mejni kot lepenja</b> – izpeljava \\(\\tan\\varphi_m=k_l\\) (zelo pogosto).',
    'Klada, vlečena navzgor po klancu s trenjem: potrebna sila ali pospešek.',
    'Dve kladi na vrvici z različnima koeficientoma trenja: pospešek in napetost vrvice.',
    'Sile v vrveh pri škripcih (utež prek škripca, klada na mizi).'
  ]
});
})();
