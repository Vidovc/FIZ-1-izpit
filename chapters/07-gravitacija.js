/* 7. poglavje: Gravitacija */
'use strict';
(() => {
const g0 = 9.81, RZ = 6.37e6, GM = g0 * RZ * RZ;

/* ---------- (a) satelit na krožnici ---------- */
function vizOrbita(host) {
  const sp = [{ k: 'q', lab: 'polmer orbite <i>r</i> (v polmerih Zemlje <i>R</i>)', min: 1.05, max: 8, step: 0.01, val: 3, d: 2 }];
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--c2)">izbrani satelit</span><span style="--lc:var(--muted)">primerjava: nizka orbita r = 1,05 R</span></div>');
  let a1 = 0, a2 = 0;
  const T = (q) => 2 * Math.PI * Math.sqrt((q * RZ) ** 3 / GM);
  const SCALE = 1 / 1500;   // 1 s animacije = 1500 s resničnega časa
  const viz = makeViz(cv, { aspect: 0.9, minH: 300, maxH: 460,
    step(t, dt) { a1 += 2 * Math.PI / T(st.q) * dt / SCALE; a2 += 2 * Math.PI / T(1.05) * dt / SCALE; },
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, cx = c.w / 2, cy = c.h / 2, Rpx = Math.min(c.w, c.h) / 2 / 8.4;
      ctx.fillStyle = withAlpha(C.c1, 0.5); ctx.beginPath(); ctx.arc(cx, cy, Rpx, 0, 2 * Math.PI); ctx.fill();
      ctx.strokeStyle = C.border; ctx.setLineDash([3, 4]);
      [1.05, st.q].forEach(q => { ctx.beginPath(); ctx.arc(cx, cy, q * Rpx, 0, 2 * Math.PI); ctx.stroke(); });
      ctx.setLineDash([]);
      const p2 = [cx + 1.05 * Rpx * Math.cos(a2), cy - 1.05 * Rpx * Math.sin(a2)];
      dot(ctx, p2[0], p2[1], 3.5, C.muted);
      const r = st.q * Rpx, p1 = [cx + r * Math.cos(a1), cy - r * Math.sin(a1)];
      const v = Math.sqrt(GM / (st.q * RZ));
      arrow(ctx, p1[0], p1[1], p1[0] - Math.sin(a1) * v / 250, p1[1] - Math.cos(a1) * v / 250, C.vel, 2.5);
      arrow(ctx, p1[0], p1[1], p1[0] - Math.cos(a1) * 26, p1[1] + Math.sin(a1) * 26, C.force, 2.5);
      dot(ctx, p1[0], p1[1], 6, C.c2, C.bg);
      label(ctx, 'v', p1[0] - Math.sin(a1) * v / 250 + 6, p1[1] - Math.cos(a1) * v / 250, C.vel, { it: 1, b: 1 });
      label(ctx, 'Zemlja', cx, cy, C.fg, { a: 'center', size: 11 });
      const t0 = T(st.q), h = (st.q - 1) * RZ;
      ro.innerHTML = '<span class="k"><i>h</i> = <i>r</i> − <i>R</i> = <b>' + fmt(h / 1000, 0) + ' km</b></span><span class="k"><i>v</i> = √(<i>g</i>₀<i>R</i>²/<i>r</i>) = <b>' + fmt(v / 1000, 2) + ' km/s</b></span><span class="k"><i>t</i>₀ = 2π<i>r</i>/<i>v</i> = <b>' + fmt(t0 / 3600, 2) + ' h</b></span>' +
        (Math.abs(t0 / 3600 - 23.93) < 0.5 ? '<br><b>≈ geostacionarna orbita</b> (obhodni čas en dan)' : '') + '<br><span class="small muted">Animacija je pospešena 1500-krat. Zemlja: R = 6370 km, g₀ = 9,81 m/s².</span>';
    } });
  bindSliders(host, sp, st, () => viz.redraw());
  viz.play();
}

/* ---------- (b) grafa g(r) in W_p(r) ---------- */
function vizGraf(host) {
  const sp = [{ k: 'q', lab: 'oddaljenost od središča <i>r</i>/<i>R</i>', min: 0, max: 6, step: 0.05, val: 2, d: 2 }];
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--c1)"><i>g</i>(<i>r</i>)</span><span style="--lc:var(--c2)"><i>W</i><sub>p</sub>(<i>r</i>)/<i>m</i></span></div>');
  const viz = makeViz(cv, { anim: false, aspect: 1.0, minH: 320, maxH: 460,
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, half = (c.h - 10) / 2;
      const gfun = (q) => q < 1 ? g0 * q : g0 / (q * q);
      const b1 = { x: 46, y: 10, w: c.w - 56, h: half - 22 }, b2 = { x: 46, y: half + 14, w: c.w - 56, h: half - 22 };
      const A = axes(ctx, b1, { xmin: 0, xmax: 6, ymin: 0, ymax: 11, xlabel: 'r/R', ylabel: 'g [m/s²]' });
      const pts = []; for (let i = 0; i <= 300; i++) { const q = 6 * i / 300; pts.push([A.X(q), A.Y(gfun(q))]); }
      polyline(ctx, pts, C.c1, 2.5);
      const B = axes(ctx, b2, { xmin: 0, xmax: 6, ymin: -70, ymax: 0, xlabel: 'r/R', ylabel: 'Wp/m [MJ/kg]' });
      const p2 = []; for (let i = 0; i <= 300; i++) { const q = 1 + 5 * i / 300; p2.push([B.X(q), B.Y(-GM / (q * RZ) / 1e6)]); }
      polyline(ctx, p2, C.c2, 2.5);
      [A, B].forEach((P, i) => { const bx = i ? b2 : b1; ctx.fillStyle = withAlpha(C.c1, 0.08); ctx.fillRect(P.X(0), bx.y, P.X(1) - P.X(0), bx.h); ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(P.X(1), bx.y); ctx.lineTo(P.X(1), bx.y + bx.h); ctx.stroke(); ctx.setLineDash([]); label(ctx, 'površje', P.X(1) + 4, bx.y + bx.h - 10, C.muted, { size: 11 }); });
      const q = st.q;
      dot(ctx, A.X(q), A.Y(gfun(q)), 5, C.c1);
      if (q >= 1) dot(ctx, B.X(q), B.Y(-GM / (q * RZ) / 1e6), 5, C.c2);
      ro.innerHTML = '<span class="k"><i>g</i> = <b>' + fmt(gfun(q), 2) + ' m/s²</b>' + (q < 1 ? ' (znotraj homogenega planeta <i>g</i> ∝ <i>r</i>)' : '') + '</span>' + (q >= 1 ? '<span class="k"><i>W</i><sub>p</sub>/<i>m</i> = −<i>g</i>₀<i>R</i>²/<i>r</i> = <b>' + fmt(-GM / (q * RZ) / 1e6, 1) + ' MJ/kg</b></span>' : '') + '<br><span class="small muted">Znotraj planeta je graf narisan za homogen planet; na izpitu računamo samo zunaj (r ≥ R).</span>';
    } });
  bindSliders(host, sp, st, () => viz.redraw()); viz.redraw();
}

registerChapter({
  slug: 'gravitacija',
  intuicija: R`<p>Vsaki dve telesi se privlačita. Sila je tem večja, čim večji sta masi, in pada s <b>kvadratom razdalje</b>: dvakrat dlje → štirikrat šibkejša. Pri tleh to silo poznamo kot težo; težni pospešek \(g_0=9{,}81\,\mathrm{m/s^2}\) je posledica mase Zemlje in njenega polmera.</p>
<p>Na izpitu gravitacijska konstanta \(G\) in masa planeta \(M\) običajno nista podani – podana sta \(g_0\) in \(R\). Ker velja \(g_0=GM/R^2\), lahko produkt \(GM\) vedno zamenjaš z \(g_0R^2\). To je glavni trik poglavja.</p>
<p>Satelit na krožni orbiti ves čas »pada« proti Zemlji, a ima tolikšno vodoravno hitrost, da tla pod njim ves čas uhajajo. Gravitacija je ravno centripetalna sila. Višje kot je orbita, šibkejša je gravitacija, zato je potrebna hitrost manjša, pot pa daljša – <b>višji satelit je počasnejši</b> in ima veliko daljši obhodni čas.</p>
<p>Ko se oddaljimo daleč od planeta, \(g\) ni več konstanten. Zato pri visokih metih ne smemo uporabiti formul za enakomerno pospešeno gibanje, ampak <b>ohranitev energije</b> z gravitacijsko potencialno energijo \(-GMm/r\).</p>`,
  kolicine: [
    ['gravitacijska konstanta', R`G`, R`\mathrm{N\,m^2/kg^2}`, '\\(6{,}67\\cdot10^{-11}\\); navadno ni podana'],
    ['masa planeta', R`M`, R`\mathrm{kg}`, 'navadno ni podana – uporabi \\(GM=g_0R^2\\)'],
    ['polmer planeta', R`R`, R`\mathrm{m}`, 'Zemlja ≈ 6370 km (pretvori v m!)'],
    ['težni pospešek na površju', R`g_0`, R`\mathrm{m/s^2}`, 'Zemlja 9,81'],
    ['oddaljenost od središča', R`r`, R`\mathrm{m}`, 'pri orbiti \\(r=R+h\\)'],
    ['višina nad površjem', R`h`, R`\mathrm{m}`, '\\(h=r-R\\)'],
    ['obhodni čas', R`t_0`, R`\mathrm{s}`, 'čas enega obkroženja'],
    ['gravitacijska potencialna energija', R`W_p=-\frac{GMm}{r}`, R`\mathrm{J}`, 'ničla v neskončnosti, zato negativna']
  ],
  viz: [
    { title: 'Satelit na krožni orbiti', opis: 'Premikaj polmer orbite. Siva pika kroži na nizki orbiti za primerjavo. Modra puščica je hitrost, rdeča gravitacijska sila.', build: vizOrbita,
      poskusi: ['Povečaj \\(r\\): satelit je počasnejši (krajša modra puščica) in kroži veliko dlje.', 'Poišči orbito z obhodnim časom 24 h – geostacionarno (\\(r\\approx6{,}6\\,R\\), \\(h\\approx35\\,800\\) km).', 'Pri \\(r=1{,}05\\,R\\) je hitrost ≈ 7,7 km/s in obhodni čas ≈ 1,5 h.'] },
    { title: 'Graf \\(g(r)\\) in \\(W_p(r)\\)', opis: 'Zgoraj težni pospešek, spodaj potencialna energija na kilogram, za Zemljo.', build: vizGraf,
      poskusi: ['Pri \\(r=2R\\) je \\(g=g_0/4\\) – kvadrat razdalje.', '\\(W_p\\) narašča proti nič, ko gre \\(r\\) proti neskončnosti: za odmik od Zemlje moramo dodati energijo.', 'Na površju je \\(W_p/m=-g_0R\\approx-62\\) MJ/kg.'] }
  ],
  formule: [
    [R`F=G\frac{m_1m_2}{r^2}`, 'Newtonov gravitacijski zakon; \\(r\\) je razdalja med središčema.'],
    [R`g_0=\frac{GM}{R^2}\quad\Rightarrow\quad GM=g_0R^2`, 'Ključni trik: ko \\(G\\) in \\(M\\) nista podana.'],
    [R`g(r)=\frac{GM}{r^2}=g_0\frac{R^2}{r^2}`, 'Težni pospešek na razdalji \\(r\\) od središča (\\(r\\ge R\\)).'],
    [R`v=\sqrt{\frac{GM}{r}}=\sqrt{\frac{g_0R^2}{r}}`, 'Hitrost na krožni orbiti.'],
    [R`t_0=\frac{2\pi r}{v},\qquad r^3=\frac{GM\,t_0^2}{4\pi^2}`, 'Obhodni čas in 3. Keplerjev zakon.'],
    [R`h=r-R`, 'Višina nad površjem – ne pozabi odšteti polmera.'],
    [R`W_p=-\frac{GMm}{r}`, 'Gravitacijska potencialna energija (ničla v neskončnosti).'],
    [R`\tfrac12mv_0^2-\frac{GMm}{R}=-\frac{GMm}{R+h}`, 'Met navpično navzgor do največje višine \\(h\\) – energijski zakon.'],
    [R`v_{ub}=\sqrt{2g_0R}`, 'Ubežna hitrost: telo se ne vrne več.']
  ],
  izpeljave: [
    { id: 'gm', title: 'Trik \\(GM=g_0R^2\\)',
      steps: [
        [R`mg_0=G\frac{Mm}{R^2}`, 'Teža telesa na površju je gravitacijska sila planeta.'],
        [R`g_0=\frac{GM}{R^2}`, 'Masa telesa \\(m\\) se pokrajša.'],
        [R`GM=g_0R^2`, 'Pomnožimo z \\(R^2\\). Povsod, kjer nastopa \\(GM\\), lahko vstavimo znani \\(g_0\\) in \\(R\\).'],
        [R`g(r)=\frac{GM}{r^2}=g_0\,\frac{R^2}{r^2}`, 'Uporaba: težni pospešek na poljubni razdalji.']
      ] },
    { id: 'orbita', title: 'Hitrost in obhodni čas satelita na krožni orbiti',
      uvod: 'Satelit mase \\(m\\) kroži s stalno hitrostjo \\(v\\) na razdalji \\(r\\) od središča planeta.',
      steps: [
        [R`F_g=\frac{GMm}{r^2},\qquad F_{cp}=\frac{mv^2}{r}`, 'Edina sila je gravitacija; za kroženje mora zagotavljati centripetalno silo.'],
        [R`\frac{GMm}{r^2}=\frac{mv^2}{r}`, 'Izenačimo (2. Newtonov zakon za kroženje).'],
        [R`v^2=\frac{GM}{r}=\frac{g_0R^2}{r}`, 'Masa satelita se pokrajša; uporabimo trik \\(GM=g_0R^2\\).'],
        [R`t_0=\frac{2\pi r}{v}=2\pi\sqrt{\frac{r^3}{GM}}`, 'Obseg krožnice deljeno s hitrostjo.'],
        [R`r^3=\frac{GM\,t_0^2}{4\pi^2}=\frac{g_0R^2\,t_0^2}{4\pi^2}`, 'Kvadriramo in izrazimo \\(r\\) – tako dobimo orbito iz obhodnega časa.'],
        [R`h=r-R=\sqrt[3]{\frac{g_0R^2t_0^2}{4\pi^2}}-R`, 'Višina nad površjem.']
      ] },
    { id: 'wp', title: 'Gravitacijska potencialna energija \\(W_p=-GMm/r\\)',
      uvod: 'Telo mase \\(m\\) prestavimo od razdalje \\(r\\) do neskončnosti. Delo, ki ga moramo opraviti proti gravitaciji, je razlika potencialnih energij.',
      steps: [
        [R`A=\int_r^\infty\frac{GMm}{r'^2}\,dr'`, 'Zunanja sila mora premagovati gravitacijo na vsakem koščku poti; sila se spreminja z razdaljo.'],
        [R`A=GMm\left[-\frac1{r'}\right]_r^\infty=\frac{GMm}{r}`, 'Integral \\(\\int r^{-2}dr=-r^{-1}\\).'],
        [R`W_p(\infty)-W_p(r)=\frac{GMm}{r}`, 'Opravljeno delo poveča potencialno energijo.'],
        [R`W_p(\infty)=0\quad\Rightarrow\quad W_p(r)=-\frac{GMm}{r}`, 'Ničlo izberemo v neskončnosti, zato je \\(W_p\\) povsod negativna.'],
        [R`\begin{aligned}&W_p(R+h)-W_p(R)\\&\approx\frac{GMm}{R^2}\,h=mg_0h\end{aligned}`, 'Preverba: blizu površja (\\(h\\ll R\\)) dobimo znano \\(mgh\\).']
      ] },
    { id: 'met', title: 'Največja višina kamna, vrženega navpično z velikega planeta',
      uvod: 'Kamen vržemo s površja planeta (\\(g_0\\), \\(R\\)) navpično navzgor s hitrostjo \\(v_0\\). Višina je primerljiva z \\(R\\), zato \\(g\\) ni konstanten.',
      steps: [
        [R`\tfrac12mv_0^2-\frac{GMm}{R}=0-\frac{GMm}{R+h}`, 'Ohranitev energije: na površju kinetična + potencialna, v najvišji točki samo potencialna (\\(v=0\\)).'],
        [R`\frac{v_0^2}2=g_0R^2\left(\frac1R-\frac1{R+h}\right)`, 'Delimo z \\(m\\) in vstavimo \\(GM=g_0R^2\\).'],
        [R`\frac1{R+h}=\frac1R-\frac{v_0^2}{2g_0R^2}=\frac{2g_0R-v_0^2}{2g_0R^2}`, 'Izrazimo \\(1/(R+h)\\) in damo na skupni imenovalec.'],
        [R`h=\frac{2g_0R^2}{2g_0R-v_0^2}-R=\frac{R\,v_0^2}{2g_0R-v_0^2}`, 'Obrnemo ulomek in odštejemo \\(R\\).'],
        [R`v_0^2\ll2g_0R:\quad h\approx\frac{v_0^2}{2g_0}`, 'Preverba: pri majhni hitrosti dobimo znano formulo za navpični met.'],
        [R`v_0\to\sqrt{2g_0R}:\quad h\to\infty`, 'Pri ubežni hitrosti se kamen ne vrne več.']
      ] }
  ],
  napake: [
    'Za višino orbite vzameš \\(r\\) namesto \\(h=r-R\\), ali v gravitacijski zakon vstaviš \\(h\\) namesto razdalje od središča.',
    'Polmer v kilometrih vstaviš v formulo z \\(g\\) v m/s² – vse pretvori v metre.',
    'Pri visokem metu uporabiš \\(h=v_0^2/2g\\) – to velja le, ko je \\(g\\) konstanten (\\(h\\ll R\\)).',
    'Obhodni čas v urah vstaviš v formulo brez pretvorbe v sekunde.'
  ],
  formular: R`\(F=G\frac{m_1m_2}{r^2}\) · \(GM=g_0R^2\) · \(g(r)=g_0R^2/r^2\)<br>
orbita: \(\frac{GMm}{r^2}=\frac{mv^2}{r}\Rightarrow v=\sqrt{g_0R^2/r}\), \(t_0=2\pi r/v\), \(r^3=\frac{g_0R^2t_0^2}{4\pi^2}\), \(h=r-R\)<br>
\(W_p=-\frac{GMm}{r}\) · met: \(\tfrac12v_0^2-\frac{g_0R^2}{R}=-\frac{g_0R^2}{R+h}\Rightarrow h=\frac{Rv_0^2}{2g_0R-v_0^2}\) · \(v_{ub}=\sqrt{2g_0R}\)`,
  izpit: [
    'Višina orbite satelita iz obhodnega časa ali iz hitrosti (\\(G\\) in \\(M\\) nista podana).',
    'Največja višina kamna, vrženega z znano hitrostjo s planeta (energijski zakon z \\(-GMm/r\\)).',
    'Težni pospešek na določeni višini ali na drugem planetu.'
  ]
});
})();
