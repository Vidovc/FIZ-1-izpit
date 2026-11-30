/* 10. poglavje: Viskoznost in upor */
'use strict';
(() => {
const g = 9.81;

/* ---------- (a) kroglica pada v viskozni tekočini (Stokes) ---------- */
function vizKroglica(host) {
  const sp = [
    { k: 'r', lab: 'polmer kroglice <i>r</i>', min: 0.5, max: 4, step: 0.1, val: 2, unit: 'mm', d: 1 },
    { k: 'eta', lab: 'viskoznost <i>η</i>', min: 0.2, max: 1.5, step: 0.05, val: 1, unit: 'Pa s', d: 2 },
    { k: 'r0', lab: 'gostota kroglice <i>ρ</i>₀', min: 1500, max: 11000, step: 100, val: 7800, unit: 'kg/m³', d: 0 }
  ];
  const rho = 1260;  // glicerol
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--force)">teža</span><span style="--lc:var(--c3)">vzgon</span><span style="--lc:var(--c2)">upor 6πηrv</span></div>');
  const par = () => { const r = st.r / 1000, V = 4 / 3 * Math.PI * r ** 3, m = st.r0 * V; const vinf = 2 * r * r * g * (st.r0 - rho) / (9 * st.eta); const tau = m / (6 * Math.PI * st.eta * r); return { r, V, m, vinf, tau }; };
  const DUR = 4;   // animacija traja 4 s za 5τ
  const viz = makeViz(cv, { aspect: 0.95, minH: 330, maxH: 470, tMax: DUR,
    draw(c, t) {
      clear(c);
      const C = colors(), ctx = c.ctx, q = par(), u = t / DUR * 5;    // u = t/τ
      const v = q.vinf * (1 - Math.exp(-u)), s = q.vinf * q.tau * (u - (1 - Math.exp(-u)));
      // posoda
      const tx = 14, tw = Math.min(110, c.w * 0.3), th = c.h - 30;
      ctx.fillStyle = withAlpha(C.c3, 0.15); ctx.fillRect(tx, 14, tw, th); ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.strokeRect(tx, 14, tw, th);
      const sMax = q.vinf * q.tau * (5 - (1 - Math.exp(-5))), by = 30 + (th - 40) * s / sMax, bx = tx + tw / 2;
      dot(ctx, bx, by, 7, C.fg);
      const sc = 34, W = (st.r0 - 0) / st.r0, B = rho / st.r0, D = (st.r0 - rho) / st.r0 * (1 - Math.exp(-u));
      arrow(ctx, bx, by + 8, bx, by + 8 + sc * W, C.force, 2.5);
      arrow(ctx, bx - 10, by - 8, bx - 10, by - 8 - sc * B, C.c3, 2.5);
      if (D > 0.01) arrow(ctx, bx + 10, by - 8, bx + 10, by - 8 - sc * D, C.c2, 2.5);
      // graf v(t)
      const box = { x: tx + tw + 50, y: 16, w: c.w - tx - tw - 60, h: c.h - 44 };
      const { X, Y } = axes(ctx, box, { xmin: 0, xmax: 5, ymin: 0, ymax: 1.15, xstep: 1, ystep: 0.25, xlabel: 't/τ', ylabel: 'v/v∞' });
      ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(0), Y(1)); ctx.lineTo(X(5), Y(1)); ctx.stroke(); ctx.setLineDash([]);
      polyline(ctx, Array.from({ length: 101 }, (_, i) => { const x = 5 * i / 100; return [X(x), Y(1 - Math.exp(-x))]; }), withAlpha(C.c1, 0.2), 2);
      polyline(ctx, Array.from({ length: 101 }, (_, i) => { const x = u * i / 100; return [X(x), Y(1 - Math.exp(-x))]; }), C.c1, 2.5);
      polyline(ctx, [[X(0), Y(0)], [X(1), Y(1)]], withAlpha(C.c2, 0.7), 1.5, [3, 3]);
      dot(ctx, X(u), Y(1 - Math.exp(-u)), 4.5, C.c1);
      const Re = 2 * q.r * rho * q.vinf / st.eta;
      ro.innerHTML = '<span class="k"><i>v</i>∞ = 2<i>r</i>²<i>g</i>(ρ₀ − ρ)/(9<i>η</i>) = <b>' + fmt(q.vinf * 100, 2) + ' cm/s</b></span><span class="k">τ = <i>m</i>/(6π<i>ηr</i>) = <b>' + fmt(q.tau * 1000, 2) + ' ms</b></span><span class="k"><i>a</i>(0) = <i>g</i>(1 − ρ/ρ₀) = ' + fmt(g * (1 - rho / st.r0), 2) + ' m/s²</span><br>trenutno: <i>v</i> = ' + fmt(v / q.vinf * 100, 0) + ' % <i>v</i>∞' +
        (Re > 1 ? '<br><b style="color:var(--orange)">Reynoldsovo število ≈ ' + fmt(Re, 1) + ' &gt; 1 – Stokesov zakon tu ni več natančen.</b>' : '<br><span class="small muted">Reynoldsovo število ≈ ' + fmt(Re, 2) + ' (≪ 1): Stokesov zakon velja.</span>') +
        '<br><span class="small muted">Tekočina: glicerol, ρ = 1260 kg/m³. Črtkana premica je začetni naklon (tangenta) – seka v∞ pri t = τ.</span>';
    } });
  bindSliders(host, sp, st, () => { viz.pause(); viz.reset(); });
}

/* ---------- (b) Poiseuillov tok v cevi ---------- */
function vizPoiseuille(host) {
  const sp = [
    { k: 'R', lab: 'polmer cevi <i>R</i>', min: 0.5, max: 2, step: 0.05, val: 1, unit: 'mm', d: 2 },
    { k: 'dp', lab: 'padec tlaka na meter Δ<i>p</i>/<i>L</i>', min: 100, max: 2000, step: 50, val: 1000, unit: 'Pa/m', d: 0 }
  ];
  const eta = 1e-3;   // voda
  const { st, ro, cv } = vizBase(host, sp);
  let P = Array.from({ length: 120 }, () => ({ x: Math.random(), y: Math.random() * 2 - 1 }));
  const vmax = () => st.dp * (st.R / 1000) ** 2 / (4 * eta);
  const viz = makeViz(cv, { aspect: 0.7, minH: 250, maxH: 360,
    step(t, dt) { const vm = vmax(); for (const p of P) { p.x += vm * (1 - p.y * p.y) * dt * 0.8; if (p.x > 1) p.x -= 1; } },
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, cy = c.h / 2, Rpx = Math.min(c.h * 0.38, 40 + 50 * (st.R - 0.5));
      ctx.fillStyle = withAlpha(C.c1, 0.12); ctx.fillRect(0, cy - Rpx, c.w, 2 * Rpx);
      ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, cy - Rpx); ctx.lineTo(c.w, cy - Rpx); ctx.moveTo(0, cy + Rpx); ctx.lineTo(c.w, cy + Rpx); ctx.stroke();
      for (const p of P) dot(ctx, p.x * c.w, cy + p.y * Rpx, 2.2, withAlpha(C.c1, 0.85));
      // profil hitrosti
      const x0 = c.w * 0.18, L = Math.min(c.w * 0.55, 220);
      ctx.strokeStyle = C.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, cy - Rpx); ctx.lineTo(x0, cy + Rpx); ctx.stroke();
      const pr = []; for (let i = 0; i <= 40; i++) { const y = -1 + 2 * i / 40; pr.push([x0 + L * (1 - y * y), cy + y * Rpx]); }
      polyline(ctx, pr, C.c2, 2.5);
      for (let i = 1; i < 8; i++) { const y = -1 + 2 * i / 8; arrow(ctx, x0, cy + y * Rpx, x0 + L * (1 - y * y), cy + y * Rpx, C.c2, 1.5, 7); }
      const R = st.R / 1000, Q = Math.PI * R ** 4 * st.dp / (8 * eta);
      ro.innerHTML = '<span class="k"><i>v</i><sub>max</sub> = Δ<i>p</i><i>R</i>²/(4<i>ηL</i>) = <b>' + fmt(vmax(), 3) + ' m/s</b></span><span class="k"><i>Φ</i><sub>V</sub> = π<i>R</i>⁴Δ<i>p</i>/(8<i>ηL</i>) = <b>' + fmt(Q * 1e6, 3) + ' mL/s</b></span><br><span class="small muted">Voda, η = 1,0 mPa s. Podvojen polmer → 16-krat večji pretok.</span>';
    } });
  bindSliders(host, sp, st, () => viz.redraw());
  viz.play();
}

/* ---------- (c) linearni in kvadratni zakon upora ---------- */
function vizZakona(host) {
  const sp = [{ k: 'r', lab: 'polmer kroglice <i>r</i>', min: 0.5, max: 20, step: 0.5, val: 5, unit: 'mm', d: 1 }];
  const FL = { zrak: [1.2, 1.8e-5, 'zrak'], voda: [1000, 1.0e-3, 'voda'], glic: [1260, 1.4, 'glicerol'] };
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--c1)">linearni 6π<i>ηrv</i></span><span style="--lc:var(--c2)">kvadratni ½<i>c</i><sub>u</sub><i>ρSv</i>²</span></div>', segHTML('fl', [['zrak', 'zrak'], ['voda', 'voda'], ['glic', 'glicerol']], 'voda'));
  st.fl = 'voda';
  const cu = 0.5;
  const viz = makeViz(cv, { anim: false, aspect: 0.75, minH: 260, maxH: 380,
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, [rho, eta] = FL[st.fl], r = st.r / 1000;
      const vs = 12 * eta / (cu * rho * r);                    // presečišče
      const vmax = Math.max(vs * 2.2, 1e-6);
      const fl = (v) => 6 * Math.PI * eta * r * v, fq = (v) => 0.5 * cu * rho * Math.PI * r * r * v * v;
      const Fm = Math.max(fl(vmax), fq(vmax));
      const box = { x: 54, y: 14, w: c.w - 64, h: c.h - 40 };
      const sx = vmax, sy = Fm;
      const { X, Y } = axes(ctx, box, { xmin: 0, xmax: 1, ymin: 0, ymax: 1, xstep: 0.25, ystep: 0.25, xlabel: 'v / (2,2 v*)', ylabel: 'F / Fmax' });
      polyline(ctx, Array.from({ length: 101 }, (_, i) => [X(i / 100), Y(fl(sx * i / 100) / sy)]), C.c1, 2.5);
      polyline(ctx, Array.from({ length: 101 }, (_, i) => [X(i / 100), Y(fq(sx * i / 100) / sy)]), C.c2, 2.5);
      dot(ctx, X(vs / sx), Y(fl(vs) / sy), 5, C.fg);
      label(ctx, 'v*', X(vs / sx) + 6, Y(fl(vs) / sy) + 12, C.fg, { it: 1 });
      ro.innerHTML = 'Sili sta enaki pri <i>v</i>* = 12<i>η</i>/(<i>c</i><sub>u</sub><i>ρr</i>) = <b>' + (vs < 0.01 ? fmt(vs * 1000, 3) + ' mm/s' : fmt(vs, 3) + ' m/s') + '</b>. Pod <i>v</i>* prevladuje linearni (viskozni), nad njo kvadratni upor.<br><span class="small muted">' + FL[st.fl][2] + ': ρ = ' + rho + ' kg/m³, η = ' + eta.toExponential(1).replace('.', ',') + ' Pa s, c<sub>u</sub> = 0,5 (krogla). Graf je normiran.</span>';
    } });
  bindSliders(host, sp, st, () => viz.redraw()); bindSeg(host, 'fl', st, () => viz.redraw()); viz.redraw();
}

registerChapter({
  slug: 'viskoznost',
  intuicija: R`<p>Med med pretakanjem teče počasi, voda hitro. Med ima večjo <b>viskoznost</b> – notranje trenje med plastmi tekočine, ki drsijo druga ob drugi.</p>
<p>V cevi se tekočina ob steni drži stene (hitrost nič), v sredini pa teče najhitreje. Vmes plasti drsijo druga ob drugi in se zavirajo. Tako nastane <b>paraboličen profil hitrosti</b> (Poiseuillov tok). Ker gre v širši cevi več tekočine po sredini z veliko hitrostjo, pretok zelo hitro narašča s polmerom – s četrto potenco.</p>
<p>Telo, ki se giblje skozi tekočino, čuti <b>upor</b>. Pri majhnih hitrostih in viskoznih tekočinah je upor sorazmeren s hitrostjo (<b>Stokesov zakon</b>). Pri velikih hitrostih, ko se za telesom tvorijo vrtinci, je upor sorazmeren s kvadratom hitrosti (<b>kvadratni zakon</b>).</p>
<p>Kroglica, spuščena v olje, sprva pospešuje, a z rastočo hitrostjo raste tudi upor. Ko se teža izenači z vzgonom in uporom, pospešek izgine – kroglica pada s stalno, <b>stacionarno (končno) hitrostjo</b>. Iz izmerjene hitrosti lahko izračunaš viskoznost tekočine ali gostoto kroglice.</p>`,
  kolicine: [
    ['viskoznost', R`\eta`, R`\mathrm{Pa\,s}`, 'voda 1 mPa s, glicerol ≈ 1,4 Pa s'],
    ['polmer kroglice', R`r`, R`\mathrm{m}`, 'pozor: pogosto podan premer'],
    ['gostota kroglice', R`\rho_0`, R`\mathrm{kg/m^3}`, 'jeklo ≈ 7800'],
    ['gostota tekočine', R`\rho`, R`\mathrm{kg/m^3}`, 'za vzgon in kvadratni upor'],
    ['stacionarna hitrost', R`v_\infty`, R`\mathrm{m/s}`, 'hitrost, pri kateri je pospešek nič'],
    ['časovna konstanta', R`\tau`, R`\mathrm{s}`, 'po času \\(\\tau\\) doseže 63 % \\(v_\\infty\\)'],
    ['koeficient upora', R`c_u`, '–', 'odvisen od oblike; krogla ≈ 0,5'],
    ['volumski pretok', R`\Phi_V`, R`\mathrm{m^3/s}`, 'prostornina na sekundo'],
    ['polmer / premer cevi', R`R,\ D`, R`\mathrm{m}`, '\\(D=2R\\)'],
    ['padec tlaka', R`\Delta p`, R`\mathrm{Pa}`, 'razlika tlakov na dolžini \\(L\\) cevi']
  ],
  viz: [
    { title: 'Kroglica pada v viskozni tekočini', opis: 'Levo kroglica s silami, desno graf hitrosti. Animacija je upočasnjena: prikazuje čas do \\(5\\tau\\).', build: vizKroglica,
      poskusi: ['Opazuj oranžno puščico upora: raste, dokler vsota vzgona in upora ne doseže teže.', 'Podvoji polmer: \\(v_\\infty\\) se početveri (\\(v_\\infty\\propto r^2\\)).', 'Kroglico z gostoto blizu 1260 kg/m³ (glicerol) skoraj nič ne vleče navzdol.'] },
    { title: 'Poiseuillov tok v cevi', opis: 'Delci se gibljejo s hitrostjo, ki je odvisna od oddaljenosti od osi. Oranžne puščice kažejo paraboličen profil.', build: vizPoiseuille,
      poskusi: ['Delci ob steni skoraj mirujejo, v sredini so najhitrejši.', 'Podvoji polmer: največja hitrost se početveri, pretok pa naraste 16-krat.', 'Podvoji padec tlaka: vse hitrosti in pretok se podvojijo.'] },
    { title: 'Linearni ali kvadratni upor?', opis: 'Primerjava obeh zakonov za kroglico v izbrani tekočini.', build: vizZakona,
      poskusi: ['V zraku je \\(v^*\\) zelo majhna – skoraj vedno velja kvadratni zakon.', 'V glicerolu je \\(v^*\\) velika – kroglice padajo po Stokesovem zakonu.', 'Večja kroglica ima manjšo \\(v^*\\): pri večjih telesih kvadratni zakon prevlada prej.'] }
  ],
  formule: [
    [R`F=\eta\,S\,\frac{v}{d}`, 'Newtonov zakon viskoznosti: sila, potrebna za drsenje plošče s hitrostjo \\(v\\) po plasti tekočine debeline \\(d\\).'],
    [R`F_u=6\pi\eta rv`, 'Stokesov (linearni) zakon upora za kroglico – majhne hitrosti, viskozne tekočine.'],
    [R`F_u=\tfrac12c_u\rho Sv^2,\qquad S=\pi r^2`, 'Kvadratni zakon upora – velike hitrosti; \\(S\\) je čelni presek.'],
    [R`m\,a=\rho_0Vg-\rho Vg-F_u`, 'Kroglica pada v tekočini: teža − vzgon − upor (pozitivna smer navzdol).'],
    [R`v_\infty=\frac{2r^2g(\rho_0-\rho)}{9\eta}`, 'Stacionarna hitrost po Stokesu.'],
    [R`v(t)=v_\infty\left(1-e^{-t/\tau}\right),\qquad \tau=\frac{m}{6\pi\eta r}`, 'Hitrost kroglice v času (Stokes, start iz mirovanja).'],
    [R`a(0)=g\left(1-\frac{\rho}{\rho_0}\right)`, 'Začetni pospešek: upora še ni, deluje le teža in vzgon.'],
    [R`v_\infty=\sqrt{\frac{8rg(\rho_0-\rho)}{3c_u\rho}}`, 'Stacionarna hitrost pri kvadratnem zakonu.'],
    [R`v(r)=\frac{\Delta p}{4\eta L}\left(R^2-r^2\right)`, 'Poiseuillov profil hitrosti v cevi s polmerom \\(R\\).'],
    [R`\Phi_V=\frac{\pi R^4\Delta p}{8\eta L}=\frac{\pi D^4\Delta p}{128\eta L}`, 'Poiseuillov zakon za pretok; \\(D\\) je notranji premer.']
  ],
  izpeljave: [
    { id: 'stokes', title: 'Stacionarna hitrost kroglice (Stokes)',
      uvod: 'Kroglica s polmerom \\(r\\) in gostoto \\(\\rho_0\\) pada v tekočini z gostoto \\(\\rho\\) in viskoznostjo \\(\\eta\\). Pozitivna smer je navzdol.',
      steps: [
        [R`V=\tfrac43\pi r^3,\qquad m=\rho_0V`, 'Prostornina in masa kroglice.'],
        [R`ma=\rho_0Vg-\rho Vg-6\pi\eta rv`, 'Sile: teža navzdol, vzgon navzgor (teža izpodrinjene tekočine) in upor navzgor (nasproti gibanju).'],
        [R`a=0:\quad(\rho_0-\rho)\,\tfrac43\pi r^3g=6\pi\eta r\,v_\infty`, 'Stacionarna hitrost: hitrost se ne spreminja več, zato je vsota sil nič.'],
        [R`v_\infty=\frac{4\pi r^3g(\rho_0-\rho)}{3\cdot6\pi\eta r}=\frac{2r^2g(\rho_0-\rho)}{9\eta}`, 'Izrazimo \\(v_\\infty\\); \\(\\pi\\) in en \\(r\\) se pokrajšata.']
      ], sklep: 'Iz izmerjene \\(v_\\infty\\) lahko izračunamo \\(\\eta\\) (viskozimeter s padajočo kroglico) ali gostoto kroglice \\(\\rho_0\\).' },
    { id: 'casovno', title: 'Hitrost in pospešek kroglice v odvisnosti od časa',
      uvod: 'Ista kroglica, spuščena iz mirovanja. Stokesov zakon velja ves čas.',
      steps: [
        [R`m\frac{dv}{dt}=(\rho_0-\rho)Vg-6\pi\eta rv`, '2. Newtonov zakon s spremenljivo hitrostjo.'],
        [R`(\rho_0-\rho)Vg=6\pi\eta r\,v_\infty\quad\Rightarrow\quad m\frac{dv}{dt}=6\pi\eta r\,(v_\infty-v)`, 'Teža minus vzgon je enaka uporu pri \\(v_\\infty\\) (prejšnja izpeljava) – desno stran izpostavimo.'],
        [R`\frac{dv}{v_\infty-v}=\frac{dt}{\tau},\qquad \tau=\frac{m}{6\pi\eta r}`, 'Ločimo spremenljivki; uvedemo časovno konstanto \\(\\tau\\).'],
        [R`-\ln\frac{v_\infty-v}{v_\infty}=\frac t\tau`, 'Integriramo od \\(v=0\\) ob \\(t=0\\) do \\(v\\) ob \\(t\\).'],
        [R`v(t)=v_\infty\left(1-e^{-t/\tau}\right)`, 'Izrazimo \\(v\\): hitrost se eksponentno približuje \\(v_\\infty\\).'],
        [R`a(t)=\frac{dv}{dt}=\frac{v_\infty}{\tau}\,e^{-t/\tau}`, 'Pospešek eksponentno pada proti nič.'],
        [R`a(0)=\frac{v_\infty}{\tau}=\frac{(\rho_0-\rho)Vg}{\rho_0V}=g\left(1-\frac{\rho}{\rho_0}\right)`, 'Preverba: na začetku ni upora, pospešek dajeta samo teža in vzgon.']
      ] },
    { id: 'kvadratni', title: 'Stacionarna hitrost pri kvadratnem zakonu upora',
      steps: [
        [R`(\rho_0-\rho)\,\tfrac43\pi r^3g=\tfrac12c_u\rho\,\pi r^2\,v_\infty^2`, 'Pri \\(v_\\infty\\) je teža − vzgon enaka kvadratnemu uporu; čelni presek krogle je \\(\\pi r^2\\), \\(\\rho\\) je gostota tekočine.'],
        [R`v_\infty^2=\frac{2\cdot4\pi r^3g(\rho_0-\rho)}{3\,c_u\rho\,\pi r^2}=\frac{8rg(\rho_0-\rho)}{3c_u\rho}`, 'Izrazimo \\(v_\\infty^2\\); \\(\\pi\\) in \\(r^2\\) se pokrajšata.'],
        [R`v_\infty=\sqrt{\frac{8rg(\rho_0-\rho)}{3c_u\rho}}`, 'Korenimo. Tu \\(v_\\infty\\propto\\sqrt r\\), pri Stokesu \\(\\propto r^2\\).']
      ] },
    { id: 'profil', title: 'Poiseuille: paraboličen profil hitrosti',
      uvod: 'Laminaren tok skozi cev s polmerom \\(R\\) in dolžino \\(L\\); med koncema je razlika tlakov \\(\\Delta p\\). Opazujemo valj tekočine s polmerom \\(r\\) okoli osi.',
      steps: [
        [R`F_p=\Delta p\,\pi r^2`, 'Razlika tlakov potiska valj naprej (deluje na čelni ploskvi s ploščino \\(\\pi r^2\\)).'],
        [R`F_\eta=-\eta\,2\pi rL\,\frac{dv}{dr}`, 'Viskozna sila na plašč valja (ploščina \\(2\\pi rL\\)); \\(dv/dr\\lt 0\\), ker hitrost proti steni pada, zato minus.'],
        [R`\Delta p\,\pi r^2=-\eta\,2\pi rL\,\frac{dv}{dr}`, 'Tok je stacionaren (ni pospeška): sili sta v ravnovesju.'],
        [R`\frac{dv}{dr}=-\frac{\Delta p}{2\eta L}\,r`, 'Izrazimo odvod.'],
        [R`v(r)=-\frac{\Delta p}{4\eta L}\,r^2+C`, 'Integriramo po \\(r\\).'],
        [R`v(R)=0\quad\Rightarrow\quad C=\frac{\Delta p}{4\eta L}R^2`, 'Robni pogoj: tekočina se drži stene.'],
        [R`v(r)=\frac{\Delta p}{4\eta L}\left(R^2-r^2\right)`, 'Parabola; največja hitrost v osi je \\(v_{max}=\\frac{\\Delta pR^2}{4\\eta L}\\).']
      ] },
    { id: 'pretok', title: 'Poiseuille: volumski pretok',
      steps: [
        [R`d\Phi_V=v(r)\,dS=v(r)\,2\pi r\,dr`, 'Cev razdelimo na tanke kolobarje s polmerom \\(r\\) in debelino \\(dr\\); skozi vsakega teče tekočina s hitrostjo \\(v(r)\\).'],
        [R`\Phi_V=\int_0^R\frac{\Delta p}{4\eta L}\left(R^2-r^2\right)2\pi r\,dr`, 'Seštejemo prispevke vseh kolobarjev.'],
        [R`=\frac{\pi\Delta p}{2\eta L}\left[\frac{R^2r^2}2-\frac{r^4}4\right]_0^R=\frac{\pi\Delta p}{2\eta L}\cdot\frac{R^4}{4}`, 'Integriramo člen za členom.'],
        [R`\Phi_V=\frac{\pi R^4\Delta p}{8\eta L}`, 'Poiseuillov zakon.'],
        [R`R=\frac D2\quad\Rightarrow\quad\Phi_V=\frac{\pi D^4\Delta p}{128\eta L}`, 'Z notranjim premerom: \\(R^4=D^4/16\\).']
      ], sklep: 'Pretok je sorazmeren s \\(R^4\\): pol ožja žila prepušča 16-krat manj krvi pri istem padcu tlaka.' }
  ],
  napake: [
    'Vstaviš premer namesto polmera (pri Poiseuillu je napaka faktor 16!).',
    'Pozabiš na vzgon: v enačbi je \\(\\rho_0-\\rho\\), ne samo \\(\\rho_0\\).',
    'Pri kvadratnem zakonu vstaviš gostoto kroglice namesto gostote tekočine.',
    'Linearni zakon uporabiš pri hitrem gibanju v zraku (tam velja kvadratni).'
  ],
  formular: R`\(F=\eta Sv/d\) · Stokes \(F_u=6\pi\eta rv\) · kvadratni \(F_u=\tfrac12c_u\rho\pi r^2v^2\)<br>
\(ma=(\rho_0-\rho)Vg-F_u\) · \(v_\infty=\frac{2r^2g(\rho_0-\rho)}{9\eta}\) · \(v_\infty=\sqrt{\frac{8rg(\rho_0-\rho)}{3c_u\rho}}\)<br>
\(v=v_\infty(1-e^{-t/\tau})\), \(\tau=\frac m{6\pi\eta r}\), \(a(0)=g(1-\rho/\rho_0)\)<br>
Poiseuille \(v(r)=\frac{\Delta p}{4\eta L}(R^2-r^2)\), \(\Phi_V=\frac{\pi R^4\Delta p}{8\eta L}=\frac{\pi D^4\Delta p}{128\eta L}\)`,
  izpit: [
    '<b>Zelo pogosto.</b> Stacionarna hitrost kroglice – izpeljava ali račun, po linearnem ali kvadratnem zakonu.',
    'Gostota kroglice (ali viskoznost) iz izmerjene stacionarne hitrosti.',
    'Pospešek kroglice v odvisnosti od časa, začetni pospešek.',
    'Poiseuillov profil hitrosti in pretok skozi cev (izpeljava).'
  ]
});
})();
