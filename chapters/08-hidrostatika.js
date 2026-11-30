/* 8. poglavje: Hidrostatika */
'use strict';
(() => {
const g = 9.81;

/* ---------- (a) posode različnih oblik: tlak pravokotno na steno ---------- */
function vizPosode(host) {
  const sp = [{ k: 'h', lab: 'globina vode <i>h</i>', min: 0.2, max: 1, step: 0.01, val: 0.8, unit: 'm', d: 2 }];
  const { st, ro, cv } = vizBase(host, sp, '', segHTML('obl', [['rav', 'ravne stene'], ['siri', 'širša zgoraj'], ['ozja', 'ožja zgoraj']], 'siri'));
  st.obl = 'siri';
  const viz = makeViz(cv, { anim: false, aspect: 0.9, minH: 300, maxH: 440,
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, rho = 1000;
      const bot = c.h - 34, Hpx = c.h - 70, k = Hpx / 1.0, cx = c.w / 2, wb = Math.min(c.w * 0.34, 130);
      const wtop = st.obl === 'rav' ? wb : st.obl === 'siri' ? wb * 1.9 : wb * 0.45;
      const half = (y) => wb / 2 + (wtop / 2 - wb / 2) * (y / 1.0);       // polovična širina na višini y [m]
      // voda
      ctx.fillStyle = withAlpha(C.c1, 0.28); ctx.beginPath();
      ctx.moveTo(cx - half(0), bot); ctx.lineTo(cx + half(0), bot); ctx.lineTo(cx + half(st.h), bot - st.h * k); ctx.lineTo(cx - half(st.h), bot - st.h * k); ctx.closePath(); ctx.fill();
      // stene
      ctx.strokeStyle = C.fg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - half(1), bot - k); ctx.lineTo(cx - half(0), bot); ctx.lineTo(cx + half(0), bot); ctx.lineTo(cx + half(1), bot - k); ctx.stroke();
      // puščice tlaka na stene (pravokotno, dolžina ∝ globini)
      const sc = 46 / 1.0;
      const n = 6;
      for (let i = 1; i <= n; i++) {
        const y = st.h * (i - 0.5) / n, depth = st.h - y, L = depth * sc;
        for (const s of [-1, 1]) {
          const x = cx + s * half(y), ypx = bot - y * k;
          const tx = s * (wtop / 2 - wb / 2), ty = -k * 1.0, tl = Math.hypot(tx, ty);   // smer stene (navzgor)
          let nx = -ty / tl * s, ny = tx / tl * s;                                       // normala navzven
          if (nx * s < 0) { nx = -nx; ny = -ny; }
          arrow(ctx, x - nx * L, ypx - ny * L, x, ypx, C.force, 2);
        }
      }
      for (let i = 0; i < 5; i++) { const x = cx - half(0) + (i + 0.5) * (2 * half(0)) / 5; arrow(ctx, x, bot - st.h * sc, x, bot - 2, C.force, 2); }
      ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(cx + half(st.h) + 8, bot - st.h * k); ctx.lineTo(c.w - 6, bot - st.h * k); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, 'gladina', c.w - 6, bot - st.h * k - 9, C.muted, { a: 'right', size: 11 });
      const p = rho * g * st.h;
      ro.innerHTML = 'tlak na dnu (nadtlak) <i>p</i> = <i>ρgh</i> = <b>' + fmt(p / 1000, 2) + ' kPa</b> – <b>enak pri vseh treh oblikah</b>, odvisen samo od globine.<br><span class="small muted">Puščice kažejo silo tekočine na steno: vedno pravokotno na steno, dolžina narašča linearno z globino.</span>';
    } });
  bindSliders(host, sp, st, () => viz.redraw()); bindSeg(host, 'obl', st, () => viz.redraw()); viz.redraw();
}

/* ---------- (b) plavajoče telo / ledena gora ---------- */
function vizPlavanje(host) {
  const sp = [
    { k: 'rt', lab: 'gostota telesa <i>ρ</i><sub>t</sub>', min: 100, max: 1500, step: 5, val: 917, unit: 'kg/m³', d: 0 },
    { k: 'rk', lab: 'gostota tekočine <i>ρ</i><sub>tek</sub>', min: 700, max: 1300, step: 5, val: 1025, unit: 'kg/m³', d: 0 }
  ];
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--force)">teža</span><span style="--lc:var(--c3)">vzgon</span></div>');
  const viz = makeViz(cv, { anim: false, aspect: 0.8, minH: 280, maxH: 400,
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, sea = c.h * 0.38, bottom = c.h - 12;
      ctx.fillStyle = withAlpha(C.c1, 0.25); ctx.fillRect(0, sea, c.w, bottom - sea);
      ctx.strokeStyle = C.c1; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, sea); ctx.lineTo(c.w, sea); ctx.stroke();
      ctx.fillStyle = C.panel; ctx.fillRect(0, bottom, c.w, 12);
      const B = Math.min(c.w * 0.32, 130), H = Math.min(c.h * 0.5, 170), x = c.w / 2 - B / 2;
      const frac = st.rt / st.rk, potone = frac >= 1;
      const yTop = potone ? bottom - H : sea - H * (1 - frac);
      ctx.fillStyle = withAlpha(C.fg, 0.12); ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.fillRect(x, yTop, B, H); ctx.strokeRect(x, yTop, B, H);
      if (!potone) { ctx.strokeStyle = C.c1; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(x, sea); ctx.lineTo(x + B, sea); ctx.stroke(); ctx.setLineDash([]); }
      const cxm = x + B / 2, cy = yTop + H / 2, Fg = 60, Fv = potone ? 60 / frac : 60;
      arrow(ctx, cxm - 14, cy, cxm - 14, cy + Fg, C.force, 3); label(ctx, 'mg', cxm - 20, cy + Fg - 6, C.force, { it: 1, a: 'right' });
      const by = potone ? cy : sea + (yTop + H - sea) / 2;
      arrow(ctx, cxm + 14, by, cxm + 14, by - Fv, C.c3, 3); label(ctx, 'Fvz', cxm + 20, by - Fv + 6, C.c3, { it: 1 });
      ro.innerHTML = potone
        ? '<b style="color:var(--orange)">ρ<sub>t</sub> &gt; ρ<sub>tek</sub> → telo potone.</b> Tudi popolnoma potopljeno ima vzgon ρ<sub>tek</sub><i>gV</i>, ki je manjši od teže.'
        : 'pod gladino: <i>V</i><sub>pot</sub>/<i>V</i> = ρ<sub>t</sub>/ρ<sub>tek</sub> = <b>' + fmt(frac * 100, 1) + ' %</b> · nad gladino: <b>' + fmt((1 - frac) * 100, 1) + ' %</b><br><span class="small muted">Led 917 kg/m³ v morski vodi 1025 kg/m³: nad gladino je le okoli 10 % ledene gore.</span>';
    } });
  bindSliders(host, sp, st, () => viz.redraw()); viz.redraw();
}

/* ---------- (c) kapljevinski akcelerometer ---------- */
function vizAkcel(host) {
  const sp = [{ k: 'a', lab: 'pospešek vozička <i>a</i>', min: -6, max: 6, step: 0.1, val: 3, unit: 'm/s²', d: 1 }];
  const { st, ro, cv } = vizBase(host, sp);
  const viz = makeViz(cv, { anim: false, aspect: 0.75, minH: 260, maxH: 380,
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx;
      const W = Math.min(c.w * 0.55, 220), Hc = W * 0.65, x0 = c.w / 2 - W / 2, yb = c.h * 0.7, d = Hc * 0.45;
      // voziček
      ctx.fillStyle = C.panel; ctx.fillRect(x0 - 16, yb, W + 32, 14); dot(ctx, x0 + 10, yb + 20, 9, C.fg); dot(ctx, x0 + W - 10, yb + 20, 9, C.fg);
      ctx.strokeStyle = C.fg; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, yb + 29); ctx.lineTo(c.w, yb + 29); ctx.stroke();
      // tekočina: gladina skozi sredino z naklonom tan φ = a/g, višja zadaj
      const tn = st.a / g, ys = (x) => yb - d - (-(x - (x0 + W / 2)) * tn);
      ctx.fillStyle = withAlpha(C.c1, 0.35); ctx.beginPath(); ctx.moveTo(x0, yb); ctx.lineTo(x0 + W, yb); ctx.lineTo(x0 + W, ys(x0 + W)); ctx.lineTo(x0, ys(x0)); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.c1; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, ys(x0)); ctx.lineTo(x0 + W, ys(x0 + W)); ctx.stroke();
      ctx.strokeStyle = C.fg; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x0, yb - Hc); ctx.lineTo(x0, yb); ctx.lineTo(x0 + W, yb); ctx.lineTo(x0 + W, yb - Hc); ctx.stroke();
      // trikotnik a in g ter efektivna »teža«
      const px = x0 + W / 2, py = yb - d, s = 9;
      arrow(ctx, px, py, px, py + g * s * 0.6, C.force, 2.5); label(ctx, 'g', px + 5, py + g * s * 0.6 - 6, C.force, { it: 1, b: 1 });
      if (Math.abs(st.a) > 0.05) { arrow(ctx, px, py + g * s * 0.6, px - st.a * s * 0.6, py + g * s * 0.6, C.c2, 2.5); label(ctx, '−a', px - st.a * s * 0.6 + (st.a > 0 ? -16 : 6), py + g * s * 0.6 + 12, C.c2, { it: 1, b: 1 }); }
      arrow(ctx, px, py, px - st.a * s * 0.6, py + g * s * 0.6, C.c4, 2, 8);
      if (Math.abs(st.a) > 0.05) arrow(ctx, x0 + W / 2 - 30 * Math.sign(st.a), 24, x0 + W / 2 + 30 * Math.sign(st.a), 24, C.acc, 3);
      label(ctx, 'a', x0 + W / 2, 12, C.acc, { it: 1, b: 1, a: 'center' });
      const phi = Math.atan(Math.abs(st.a) / g) * 180 / Math.PI;
      ro.innerHTML = 'tan φ = <i>a</i>/<i>g</i> → <b>φ = ' + fmt(phi, 1) + '°</b> · gladina je pravokotna na vijolično »efektivno težo« <i>g</i> − <i>a</i>; tekočina se nagrne <b>nazaj</b>, nasproti pospešku.';
    } });
  bindSliders(host, sp, st, () => viz.redraw()); viz.redraw();
}

registerChapter({
  slug: 'hidrostatika',
  intuicija: R`<p>Ko se potopiš v bazen, čutiš pritisk na ušesih – in ta raste, čim globlje greš. To je <b>hidrostatični tlak</b>: vsaka plast vode nosi težo vse vode nad seboj. Dvakrat globlje → dvakrat večji stolpec vode nad tabo → dvakrat večji tlak (nad zračnim).</p>
<p>Tlak v mirujoči tekočini deluje <b>v vse smeri</b> in na vsako steno <b>pravokotno</b>. Zakaj? Mirujoča tekočina ne prenese strižne (vzporedne) sile – ob njej bi začela teči. Če torej miruje, je sila na steno lahko samo pravokotna.</p>
<p>Ker je tlak spodaj večji kot zgoraj, tekočina telo spodaj potiska močneje kot zgoraj. Razlika je <b>vzgon</b> – Arhimedov zakon: vzgon je enak teži izpodrinjene tekočine. Telo plava, ko je vzgon potopljenega dela enak teži celega telesa. Zato iz vode moli tem manj ledene gore, čim bližje je gostota ledu gostoti vode.</p>
<p>Pospešek se »vidi« v tekočini: ko voziček s posodo pospešuje, se gladina nagne, ker se mora tekočina pospešiti skupaj z njim. To je <b>kapljevinski akcelerometer</b>.</p>`,
  kolicine: [
    ['tlak', R`p=\frac FS`, R`\mathrm{Pa}=\mathrm{N/m^2}`, 'sila na enoto ploščine, pravokotno na ploskev'],
    ['zračni tlak', R`p_0`, R`\mathrm{Pa}`, '≈ \\(1{,}0\\cdot10^5\\) Pa'],
    ['gostota', R`\rho`, R`\mathrm{kg/m^3}`, 'voda 1000, morska voda ≈ 1025, led ≈ 917'],
    ['globina', R`h`, R`\mathrm{m}`, 'merjena od gladine navzdol'],
    ['vzgon', R`F_{vz}`, R`\mathrm{N}`, 'sila tekočine na potopljeno telo, navzgor'],
    ['potopljena prostornina', R`V_{pot}`, R`\mathrm{m^3}`, 'del telesa pod gladino'],
    ['kot nagiba gladine', R`\varphi`, R`^\circ`, 'pri pospešku: \\(\\tan\\varphi=a/g\\)']
  ],
  viz: [
    { title: 'Tlak v posodah različnih oblik', opis: 'Rdeče puščice so sile tekočine na stene in dno.', build: vizPosode,
      poskusi: ['Zamenjaj obliko posode: puščice ostanejo pravokotne na steno, tlak na dnu pa je pri isti globini enak (hidrostatični paradoks).', 'Povečuj globino: puščice ob dnu se podaljšujejo linearno.', 'Opazuj puščice tik pod gladino: tam je (nad)tlak skoraj nič.'] },
    { title: 'Plavajoče telo in ledena gora', opis: 'Kvader plava v tekočini. Del pod gladino je določen z razmerjem gostot.', build: vizPlavanje,
      poskusi: ['Nastavi led (917) v sladki vodi (1000): pod vodo je 91,7 %.', 'Povečaj gostoto telesa nad gostoto tekočine: telo potone.', 'Puščici teže in vzgona sta pri plavanju enako dolgi – sili sta v ravnovesju.'] },
    { title: 'Kapljevinski akcelerometer', opis: 'Posoda s tekočino na vozičku, ki pospešuje. Gladina se postavi pravokotno na efektivni »težni pospešek« \\(\\vec g-\\vec a\\).', build: vizAkcel,
      poskusi: ['Pri \\(a=0\\) je gladina vodoravna.', 'Pospešek v desno: tekočina se nagrne na levo (nazaj). Pri zaviranju obratno.', 'Kot nagiba je enak kotu med \\(\\vec g\\) in vijolično puščico.'] }
  ],
  formule: [
    [R`p=\frac FS`, 'Definicija tlaka.'],
    [R`p=p_0+\rho gh`, 'Tlak v globini \\(h\\) pod gladino; \\(\\rho gh\\) je hidrostatični (nad)tlak.'],
    [R`F_{vz}=\rho_{tek}\,g\,V_{pot}`, 'Arhimedov zakon: vzgon = teža izpodrinjene tekočine.'],
    [R`\rho_t\,V\,g=\rho_{tek}\,V_{pot}\,g\quad\Rightarrow\quad\frac{V_{pot}}{V}=\frac{\rho_t}{\rho_{tek}}`, 'Plavanje: teža celega telesa = vzgon potopljenega dela.'],
    [R`\frac{V_{nad}}{V}=1-\frac{\rho_t}{\rho_{tek}}`, 'Delež nad gladino (ledena gora).'],
    [R`\tan\varphi=\frac ag`, 'Nagib gladine v posodi, ki pospešuje s pospeškom \\(a\\).']
  ],
  izpeljave: [
    { id: 'tlak', title: 'Hidrostatični tlak \\(p=p_0+\\rho gh\\)',
      uvod: 'Opazujemo navpičen stolpec tekočine s presekom \\(S\\) od gladine do globine \\(h\\). Tekočina miruje.',
      steps: [
        [R`m=\rho V=\rho Sh`, 'Masa tekočine v stolpcu.'],
        [R`p\,S-p_0\,S-\rho Sh\,g=0`, 'Ravnovesje sil na stolpec v navpični smeri: tlak od spodaj navzgor, zračni tlak od zgoraj navzdol in teža. Bočni tlaki se odštejejo.'],
        [R`p=p_0+\rho gh`, 'Delimo s \\(S\\). Presek se pokrajša – tlak je odvisen samo od globine, ne od oblike posode.']
      ], sklep: 'Tlak narašča linearno z globino, ker je teža stolpca nad točko sorazmerna z njegovo višino.' },
    { id: 'smer', title: 'Zakaj tlak deluje pravokotno na steno',
      steps: [
        [R`\vec F=\vec F_\perp+\vec F_\parallel`, 'Silo tekočine na majhen košček stene razstavimo na pravokotno in vzporedno komponento.'],
        [R`\vec F_\parallel\ne0\ \Rightarrow\ \text{tekočina teče}`, 'Tekočina se pod še tako majhno strižno silo začne gibati – v tem se razlikuje od trdne snovi.'],
        [R`\text{tekočina miruje}\ \Rightarrow\ \vec F_\parallel=0`, 'Ker tekočina miruje, strižne sile ni.'],
        [R`\vec F=\vec F_\perp=p\,S\,\vec n`, 'Ostane samo pravokotna komponenta: tlak deluje pravokotno na vsako ploskev.']
      ] },
    { id: 'vzgon', title: 'Arhimedov zakon iz razlike tlakov',
      uvod: 'V tekočino gostote \\(\\rho\\) potopimo kvader s presekom \\(S\\) in višino \\(a\\); zgornja ploskev je v globini \\(h_1\\), spodnja v \\(h_2=h_1+a\\).',
      steps: [
        [R`F_1=(p_0+\rho gh_1)\,S\ \ (\text{navzdol})`, 'Sila tlaka na zgornjo ploskev.'],
        [R`F_2=(p_0+\rho gh_2)\,S\ \ (\text{navzgor})`, 'Sila tlaka na spodnjo ploskev – večja, ker je globlje.'],
        [R`F_{vz}=F_2-F_1=\rho g(h_2-h_1)\,S=\rho g\,aS`, 'Sile na bočne ploskve se paroma odštejejo; ostane razlika med spodnjo in zgornjo.'],
        [R`F_{vz}=\rho\,g\,V`, 'Prostornina kvadra je \\(V=aS\\). To je teža tekočine, ki bi zapolnila prostor telesa – za poljubno obliko.']
      ] },
    { id: 'plavanje', title: 'Plavanje: delež pod gladino',
      steps: [
        [R`F_g=F_{vz}`, 'Plavajoče telo miruje – sili sta v ravnovesju.'],
        [R`\rho_t\,V\,g=\rho_{tek}\,V_{pot}\,g`, 'Teža celega telesa (prostornina \\(V\\)) in vzgon samo potopljenega dela.'],
        [R`\frac{V_{pot}}{V}=\frac{\rho_t}{\rho_{tek}}`, '\\(g\\) se pokrajša.'],
        [R`\frac{V_{nad}}{V}=1-\frac{\rho_t}{\rho_{tek}}=1-\frac{917}{1025}\approx0{,}105`, 'Ledena gora v morju: nad gladino je približno 10 % prostornine.']
      ] },
    { id: 'akcelerometer', title: 'Kapljevinski akcelerometer: \\(\\tan\\varphi=a/g\\)',
      uvod: 'Posoda s tekočino pospešuje vodoravno s pospeškom \\(a\\); tekočina miruje glede na posodo.',
      steps: [
        [R`\text{košček gladine: } m\vec g+\vec F_p=m\vec a`, 'Na majhen delec tekočine na gladini delujeta teža in sila tlaka okolice; delec pospešuje skupaj s posodo.'],
        [R`\vec F_p=m(\vec a-\vec g)`, 'Sila tlaka mora dati še pospešek \\(\\vec a\\) in uravnovesiti težo.'],
        [R`\vec F_p\perp\text{gladina}`, 'Gladina je ploskev enakega tlaka, sila tlaka je nanjo pravokotna (kot pri mirujoči tekočini).'],
        [R`\tan\varphi=\frac{|F_{p,x}|}{|F_{p,y}|}=\frac{ma}{mg}=\frac ag`, 'Kot gladine glede na vodoravnico je enak kotu sile tlaka glede na navpičnico.']
      ], sklep: 'Gladina se dvigne na zadnji strani (nasproti pospešku). Iz izmerjenega kota dobimo pospešek: \\(a=g\\tan\\varphi\\).' }
  ],
  napake: [
    'Globino \\(h\\) meriš od dna namesto od gladine.',
    'V vzgon vstaviš gostoto telesa namesto gostote tekočine ali celotno prostornino namesto potopljene.',
    'Pozabiš zračni tlak, ko naloga sprašuje po absolutnem tlaku (ali ga dodaš, ko sprašuje po nadtlaku).',
    'Gostote v g/cm³ ne pretvoriš v kg/m³ (×1000).'
  ],
  formular: R`\(p=F/S\), \(p=p_0+\rho gh\) (pravokotno na steno, neodvisno od oblike posode)<br>
\(F_{vz}=\rho_{tek}gV_{pot}\) · plavanje: \(\frac{V_{pot}}{V}=\frac{\rho_t}{\rho_{tek}}\), \(\frac{V_{nad}}V=1-\frac{\rho_t}{\rho_{tek}}\)<br>
akcelerometer \(\tan\varphi=a/g\) · \(\rho_{voda}=1000\), led 917, morje 1025 kg/m³`,
  izpit: [
    'Ledena gora: kolikšen del (prostornina) je nad gladino.',
    'Kapljevinski akcelerometer: pospešek iz nagiba gladine (ali obratno).',
    'Razlaga smeri tlaka: zakaj je pravokoten na steno in zakaj narašča z globino.'
  ]
});
})();
