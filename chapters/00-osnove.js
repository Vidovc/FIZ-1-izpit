/* 0. poglavje: Kako brati fiziko */
'use strict';
(() => {
const DEG = Math.PI / 180;

/* ---------- (a) vektor in njegovi komponenti ---------- */
function vizVektor(host) {
  const sp = [
    { k: 'F', lab: 'velikost <i>F</i>', min: 1, max: 10, step: 0.1, val: 6, unit: 'N', d: 1 },
    { k: 'al', lab: 'kot <i>α</i> (od osi <i>x</i>)', min: 0, max: 360, step: 1, val: 35, unit: '°', d: 0 }
  ];
  const { st, ro, cv } = vizBase(host, sp);
  const viz = makeViz(cv, { anim: false, aspect: 0.85, minH: 280, maxH: 420,
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, R = Math.min(c.w, c.h) / 2 - 26, k = R / 10;
      const ox = c.w / 2, oy = c.h / 2;
      const box = { x: ox - R - 6, y: oy - R - 6, w: 2 * R + 12, h: 2 * R + 12 };
      axes(ctx, box, { xmin: -10.6, xmax: 10.6, ymin: -10.6, ymax: 10.6, xstep: 2, ystep: 2, xlabel: 'x', ylabel: 'y' });
      const a = st.al * DEG, fx = st.F * Math.cos(a), fy = st.F * Math.sin(a);
      const ex = ox + fx * k, ey = oy - fy * k;
      polyline(ctx, [[ox, oy], [ex, oy]], C.c2, 3, [6, 4]);
      polyline(ctx, [[ex, oy], [ex, ey]], C.c3, 3, [6, 4]);
      arrow(ctx, ox, oy, ex, oy, C.c2, 3); arrow(ctx, ox, oy, ox, ey, C.c3, 3);
      arrow(ctx, ox, oy, ex, ey, C.force, 3.5);
      ctx.save(); ctx.strokeStyle = C.fg; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ox, oy, 26, 0, -a, true); ctx.stroke(); ctx.restore();
      label(ctx, 'α', ox + 34 * Math.cos(a / 2), oy - 34 * Math.sin(a / 2), C.fg, { it: 1, a: 'center' });
      label(ctx, 'F', ex + 8, ey - 8, C.force, { it: 1, b: 1 });
      label(ctx, 'Fx', (ox + ex) / 2, oy + (fy >= 0 ? 14 : -14), C.c2, { it: 1, a: 'center' });
      label(ctx, 'Fy', ox + (fx >= 0 ? -16 : 16), (oy + ey) / 2, C.c3, { it: 1, a: 'center' });
      ro.innerHTML = '<span class="k"><i>F<sub>x</sub></i> = <i>F</i> cos α = <b>' + fmt(fx, 2) + ' N</b></span><span class="k"><i>F<sub>y</sub></i> = <i>F</i> sin α = <b>' + fmt(fy, 2) + ' N</b></span><br>preverba: √(<i>F<sub>x</sub></i>² + <i>F<sub>y</sub></i>²) = ' + fmt(Math.hypot(fx, fy), 2) + ' N';
    } });
  bindSliders(host, sp, st, () => viz.redraw()); viz.redraw();
}

/* ---------- (b) teža na klancu ---------- */
function vizKlanec(host) {
  const sp = [{ k: 'phi', lab: 'naklon klanca <i>φ</i>', min: 0, max: 70, step: 1, val: 30, unit: '°', d: 0 }];
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--force)">teža <i>mg</i></span><span style="--lc:var(--c2)"><i>mg</i> sin φ (vzdolž klanca)</span><span style="--lc:var(--c3)"><i>mg</i> cos φ (pravokotno na klanec)</span></div>');
  const viz = makeViz(cv, { anim: false, aspect: 0.75, minH: 260, maxH: 400,
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, p = st.phi * DEG;
      const bx = 24, by = c.h - 24, Ls = (c.w - 48) / Math.max(Math.cos(p), 0.35);
      const u = [Math.cos(p), -Math.sin(p)], n = [-Math.sin(p), -Math.cos(p)];
      const P = (s, h) => [bx + s * u[0] + h * n[0], by + s * u[1] + h * n[1]];
      // klanec
      const top = P(Math.min(Ls, (by - 20) / Math.max(Math.sin(p), 1e-3)), 0);
      ctx.fillStyle = C.panel; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(top[0], top[1]); ctx.lineTo(top[0], by); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(top[0], top[1]); ctx.moveTo(bx, by); ctx.lineTo(c.w - 10, by); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, by, 40, 0, -p, true); ctx.stroke(); label(ctx, 'φ', bx + 48 * Math.cos(p / 2), by - 48 * Math.sin(p / 2), C.fg, { it: 1, a: 'center' });
      // klada
      const s0 = Math.min(Ls, Math.hypot(top[0] - bx, top[1] - by)) * 0.5, w = 56, hh = 40;
      const q = [P(s0 - w / 2, 0), P(s0 + w / 2, 0), P(s0 + w / 2, hh), P(s0 - w / 2, hh)];
      ctx.fillStyle = C.card; ctx.strokeStyle = C.fg; ctx.beginPath(); q.forEach((pt, i) => i ? ctx.lineTo(pt[0], pt[1]) : ctx.moveTo(pt[0], pt[1])); ctx.closePath(); ctx.fill(); ctx.stroke();
      const cc = P(s0, hh / 2), L = Math.min(110, c.h * 0.32);
      const par = [-u[0] * L * Math.sin(p), -u[1] * L * Math.sin(p)], per = [-n[0] * L * Math.cos(p), -n[1] * L * Math.cos(p)];
      polyline(ctx, [[cc[0] + par[0], cc[1] + par[1]], [cc[0], cc[1] + L]], C.muted, 1, [3, 3]);
      polyline(ctx, [[cc[0] + per[0], cc[1] + per[1]], [cc[0], cc[1] + L]], C.muted, 1, [3, 3]);
      arrow(ctx, cc[0], cc[1], cc[0] + par[0], cc[1] + par[1], C.c2, 3);
      arrow(ctx, cc[0], cc[1], cc[0] + per[0], cc[1] + per[1], C.c3, 3);
      arrow(ctx, cc[0], cc[1], cc[0], cc[1] + L, C.force, 3.5);
      label(ctx, 'mg', cc[0] + 6, cc[1] + L + 2, C.force, { it: 1, b: 1, bl: 'top' });
      // kot φ med mg in pravokotnico
      if (p > 0.05) { ctx.save(); ctx.strokeStyle = C.fg; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(cc[0], cc[1], 30, Math.PI / 2 - p, Math.PI / 2); ctx.stroke(); ctx.restore();
        label(ctx, 'φ', cc[0] + 40 * Math.cos(Math.PI / 2 - p / 2), cc[1] + 40 * Math.sin(Math.PI / 2 - p / 2), C.fg, { it: 1, a: 'center' }); }
      ro.innerHTML = '<span class="k">vzdolž: <i>mg</i> sin φ = <b>' + fmt(Math.sin(p), 3) + ' · <i>mg</i></b></span><span class="k">pravokotno: <i>mg</i> cos φ = <b>' + fmt(Math.cos(p), 3) + ' · <i>mg</i></b></span>';
    } });
  bindSliders(host, sp, st, () => viz.redraw()); viz.redraw();
}

registerChapter({
  slug: 'osnove',
  intuicija: R`<p>Fizikalna naloga je zgodba, zapisana s števili. Vsako število ima <b>enoto</b> – brez nje ne pomeni nič. »Hitrost 20« je lahko počasna hoja (20 m/min) ali avtocesta (20 m/s = 72 km/h). Zato vse najprej prepišemo v osnovne enote SI: metre, kilograme, sekunde.</p>
<p>Mnoge količine imajo poleg velikosti tudi <b>smer</b>: hitrost, pospešek, sila, gibalna količina. To so <b>vektorji</b>. Narišemo jih kot puščice. Ker je računanje s puščicami pod koti nerodno, vsako puščico razstavimo na dve med seboj pravokotni »sestavini« – <b>komponenti</b> – in vsako smer računamo posebej.</p>
<p>Pri gibanju po premici je smer skrita v <b>predznaku</b>. Na začetku izbereš, katera smer je pozitivna (npr. navzgor ali v smeri gibanja), in se tega držiš do konca. Količina v nasprotno smer dobi minus.</p>
<p><b>Postopek reševanja</b> je vedno isti: (1) preberi in nariši skico; (2) zapiši, kaj imaš (podatki v SI) in kaj iščeš; (3) izberi koordinatni sistem in pozitivno smer; (4) poišči zakon, ki povezuje znano z neznanim; (5) izrazi neznanko s simboli in šele na koncu vstavi številke; (6) preveri enoto in smiselnost rezultata.</p>`,
  kolicine: [
    ['dolžina', R`l,\ s,\ h`, R`\mathrm{m}`, '1 cm = 0,01 m, 1 mm = 0,001 m, 1 km = 1000 m'],
    ['masa', R`m`, R`\mathrm{kg}`, '1 g = 0,001 kg, 1 t = 1000 kg'],
    ['čas', R`t`, R`\mathrm{s}`, '1 min = 60 s, 1 h = 3600 s'],
    ['sila', R`F`, R`\mathrm{N}=\mathrm{kg\,m/s^2}`, 'sila, ki masi 1 kg da pospešek 1 m/s²'],
    ['gostota', R`\rho`, R`\mathrm{kg/m^3}`, 'masa na prostornino; voda ima 1000 kg/m³ = 1 g/cm³'],
    ['kot', R`\varphi,\ \alpha`, R`\mathrm{rad}\ \text{ali}\ ^\circ`, '\\(180^\\circ=\\pi\\) rad; v formulah z odvodi so koti v radianih'],
    ['komponenta vektorja', R`F_x,\ F_y`, R`\text{kot vektor}`, 'projekcija vektorja na os; ima predznak']
  ],
  viz: [
    { title: 'Vektor in njegovi komponenti', opis: 'Rdeča puščica je vektor \\(\\vec F\\), oranžna in zelena sta njegovi komponenti na osi \\(x\\) in \\(y\\).', build: vizVektor,
      poskusi: ['Nastavi α = 0°, 90°, 180°: kdaj je ena komponenta enaka nič?', 'Nastavi α med 90° in 180°: \\(F_x\\) postane negativna – kaže v negativno smer osi \\(x\\).', 'Pri α = 45° sta komponenti enaki: \\(F\\cos45^\\circ=F\\sin45^\\circ\\approx0{,}71\\,F\\).'] },
    { title: 'Teža na klancu: sin ali cos?', opis: 'Težo razstavimo na komponento vzdolž klanca in komponento pravokotno na klanec.', build: vizKlanec,
      poskusi: ['Nastavi φ = 0°: klanec je vodoraven, vsa teža pritiska na podlago (cos 0 = 1), vzdolž ni ničesar (sin 0 = 0).', 'Povečuj φ: komponenta vzdolž klanca raste, pravokotna pada.', 'Opazuj kot med \\(mg\\) in pravokotnico na klanec – vedno je enak naklonu φ.'] }
  ],
  formule: [
    [R`1\,\frac{\mathrm{km}}{\mathrm{h}}=\frac{1}{3{,}6}\,\frac{\mathrm{m}}{\mathrm{s}}`, 'Iz km/h v m/s deliš s 3,6 (npr. 72 km/h = 20 m/s).'],
    [R`1\,\frac{\mathrm{g}}{\mathrm{cm^3}}=1000\,\frac{\mathrm{kg}}{\mathrm{m^3}}`, 'Gostote iz g/cm³ pomnožiš s 1000.'],
    [R`1\,\mathrm{cm^2}=10^{-4}\,\mathrm{m^2},\qquad 1\,\mathrm{cm^3}=10^{-6}\,\mathrm{m^3}`, 'Pri ploščini in prostornini se pretvornik kvadrira oz. kubira.'],
    [R`F_x=F\cos\alpha,\qquad F_y=F\sin\alpha`, 'Komponenti vektorja, ko je kot α merjen od osi \\(x\\).'],
    [R`F=\sqrt{F_x^2+F_y^2},\qquad \tan\alpha=\frac{F_y}{F_x}`, 'Velikost in smer vektorja iz komponent.'],
    [R`F_\parallel=mg\sin\varphi,\qquad F_\perp=mg\cos\varphi`, 'Teža na klancu z naklonom φ: vzdolž klanca in pravokotno nanj.'],
    [R`\varphi\,[\mathrm{rad}]=\varphi\,[^\circ]\cdot\frac{\pi}{180}`, 'Pretvorba kotov. Kalkulator mora biti v načinu DEG, ko vpisuješ stopinje.']
  ],
  izpeljave: [
    { id: 'kmh', title: 'Zakaj km/h delimo s 3,6',
      steps: [
        [R`1\,\frac{\mathrm{km}}{\mathrm{h}}=\frac{1\,\mathrm{km}}{1\,\mathrm{h}}`, 'Enoto zapišemo kot ulomek – z enotami računamo kot s števili.'],
        [R`=\frac{1000\,\mathrm{m}}{3600\,\mathrm{s}}`, 'Vsako enoto posebej zamenjamo z osnovno: 1 km = 1000 m, 1 h = 3600 s.'],
        [R`=\frac{1}{3{,}6}\,\frac{\mathrm{m}}{\mathrm{s}}`, 'Okrajšamo: 3600/1000 = 3,6.']
      ] },
    { id: 'gostota', title: 'Pretvorba gostote iz g/cm³ v kg/m³',
      steps: [
        [R`1\,\frac{\mathrm{g}}{\mathrm{cm^3}}=\frac{10^{-3}\,\mathrm{kg}}{(10^{-2}\,\mathrm{m})^3}`, 'Gram in centimeter zamenjamo z osnovnima enotama; centimeter je na tretjo potenco.'],
        [R`=\frac{10^{-3}\,\mathrm{kg}}{10^{-6}\,\mathrm{m^3}}=10^{3}\,\frac{\mathrm{kg}}{\mathrm{m^3}}`, 'Potenca se pri kubiranju pomnoži s 3: \\((10^{-2})^3=10^{-6}\\).']
      ], sklep: 'Voda: 1 g/cm³ = 1000 kg/m³, železo: 7,9 g/cm³ = 7900 kg/m³.' },
    { id: 'klanec', title: 'Komponenti teže na klancu',
      uvod: 'Klanec ima naklon φ. Os \\(x\\) postavimo vzdolž klanca, os \\(y\\) pravokotno nanj.',
      steps: [
        [R`\angle(\text{klanec},\ \text{vodoravnica})=\varphi`, 'Naklon klanca je kot med klancem in vodoravnico.'],
        [R`\angle(\text{pravokotnica},\ \text{navpičnica})=\varphi`, 'Kota, katerih kraka sta paroma pravokotna, sta enaka: pravokotnica ⟂ klanec in navpičnica ⟂ vodoravnica.'],
        [R`\angle(m\vec g,\ -y)=\varphi`, 'Teža kaže navpično navzdol, zato z »notranjo« pravokotnico oklepa kot φ.'],
        [R`F_\parallel=mg\sin\varphi,\qquad F_\perp=mg\cos\varphi`, 'V pravokotnem trikotniku sil je \\(mg\\) hipotenuza; komponenta ob kotu φ dobi cos, nasprotna sin.'],
        [R`\begin{gathered}\varphi=0:\ F_\parallel=0,\ F_\perp=mg\\ \varphi=90^\circ:\ F_\parallel=mg,\ F_\perp=0\end{gathered}`, 'Preverba z mejnima primeroma: na ravnem vsa teža pritiska na podlago, ob navpični steni vsa vleče navzdol.']
      ], sklep: 'Če nisi prepričan, ali je sin ali cos, vedno preveri mejna primera φ = 0 in φ = 90°.' },
    { id: 'iz-komponent', title: 'Velikost in smer vektorja iz komponent',
      steps: [
        [R`\vec F=F_x\,\vec i+F_y\,\vec j`, 'Vektor je vsota svojih komponent v smereh osi.'],
        [R`F^2=F_x^2+F_y^2\quad\Rightarrow\quad F=\sqrt{F_x^2+F_y^2}`, 'Komponenti sta pravokotni kateti, vektor je hipotenuza (Pitagora).'],
        [R`\tan\alpha=\frac{F_y}{F_x}`, 'Kot ob osi \\(x\\): nasprotna kateta proti priležni. Pri negativni \\(F_x\\) preveri kvadrant, ker \\(\\arctan\\) vrne kot le med −90° in 90°.']
      ] }
  ],
  napake: [
    'Pri ploščini in prostornini pozabiš kvadrirati oz. kubirati pretvornik: 1 cm² = 10⁻⁴ m² (ne 10⁻²), 1 mm³ = 10⁻⁹ m³.',
    'Kalkulator je v načinu RAD, ko vpisuješ stopinje (\\(\\cos40\\) v radianih je \\(-0{,}67\\)).',
    'Na klancu zamenjaš sin in cos. Preveri z mejnim primerom \\(\\varphi=0\\).',
    'Izbereš pozitivno smer, potem pa količini v nasprotno smer pozabiš dati minus.'
  ],
  formular: R`km/h ÷ 3,6 = m/s · g/cm³ × 1000 = kg/m³ · cm² = 10⁻⁴ m² · cm³ = 10⁻⁶ m³ · mm = 10⁻³ m<br>
\(F_x=F\cos\alpha,\ F_y=F\sin\alpha,\ F=\sqrt{F_x^2+F_y^2}\) · klanec: \(mg\sin\varphi\) vzdolž, \(mg\cos\varphi\) pravokotno<br>
\(180^\circ=\pi\,\mathrm{rad}\) · postopek: skica → podatki v SI → os in + smer → zakon → simboli → številke → preveri enoto`,
  izpit: [
    'Podatki v nenavadnih enotah: hitrosti v km/h, gostote v g/cm³, premeri v mm ali cm, prostornine v litrih.',
    'Pri Poiseuillovem pretoku je premer na četrto potenco – napaka pri pretvorbi mm → m se zelo poveča.',
    'Skoraj vsaka naloga s klancem zahteva razstavitev teže na \\(mg\\sin\\varphi\\) in \\(mg\\cos\\varphi\\).',
    'Pri izpeljavah se točkuje postopek: skica, izbira osi in predznakov ter zapis s simboli.'
  ]
});
})();
