/* 9. poglavje: Gibanje tekočin (Bernoulli) */
'use strict';
(() => {
const g = 9.81, rho = 1000;

/* ---------- Venturijeva cev z delci in tremi stolpci ---------- */
function vizVenturi(host) {
  const sp = [
    { k: 'Q', lab: 'volumski pretok <i>Φ</i><sub>V</sub>', min: 0.05, max: 0.6, step: 0.01, val: 0.45, unit: 'L/s', d: 2 },
    { k: 'n', lab: 'razmerje presekov <i>S</i>₁/<i>S</i>₂', min: 1, max: 3, step: 0.05, val: 2.5, d: 2 }
  ];
  const { st, ro, cv } = vizBase(host, sp, '', segHTML('izg', [['ne', 'idealna tekočina'], ['da', 'z izgubami (trenje)']], 'ne'));
  st.izg = 'ne';
  const S1 = 10e-4, H0 = 0.25;                        // 10 cm², višina stolpca pred ožino [m]
  const N = 70; let P = [];
  const seed = () => { P = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random() * 2 - 1 })); };
  seed();
  const prof = (u) => { const t = Math.min(1, Math.max(0, (Math.abs(u - 0.5) - 0.1) / 0.2)); return 1 / st.n + (1 - 1 / st.n) * (0.5 - 0.5 * Math.cos(Math.PI * t)); }; // S(x)/S1
  const viz = makeViz(cv, { aspect: 0.85, minH: 300, maxH: 440,
    step(t, dt) {
      const v1 = st.Q / 1000 / S1;
      for (const p of P) { const v = v1 / prof(p.x); p.x += v * dt * 0.45; if (p.x > 1) { p.x -= 1; p.y = Math.random() * 2 - 1; } }
    },
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx;
      const v1 = st.Q / 1000 / S1, v2 = v1 * st.n;
      const dh = (v2 * v2 - v1 * v1) / (2 * g), loss = st.izg === 'da' ? 0.03 : 0;
      const hs = [H0, H0 - dh - loss / 2, H0 - loss];
      const x0 = 10, W = c.w - 20, cy = c.h * 0.78, R1 = Math.min(36, c.h * 0.09);
      const X = (u) => x0 + u * W, half = (u) => R1 * prof(u);
      // cev
      ctx.fillStyle = withAlpha(C.c1, 0.18); ctx.beginPath();
      for (let i = 0; i <= 100; i++) { const u = i / 100; ctx.lineTo(X(u), cy - half(u)); }
      for (let i = 100; i >= 0; i--) { const u = i / 100; ctx.lineTo(X(u), cy + half(u)); }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.fg; ctx.lineWidth = 2;
      [-1, 1].forEach(sg => { ctx.beginPath(); for (let i = 0; i <= 100; i++) { const u = i / 100; ctx.lineTo(X(u), cy + sg * half(u)); } ctx.stroke(); });
      // delci
      for (const p of P) dot(ctx, X(p.x), cy + p.y * half(p.x) * 0.85, 2.2, C.c1);
      // trije navpični stolpci
      const k = (cy - R1 - 30) / 0.32, us = [0.15, 0.5, 0.85];
      us.forEach((u, i) => {
        const xc = X(u), top = cy - half(u), hpx = Math.max(0, hs[i]) * k;
        ctx.fillStyle = withAlpha(C.c1, 0.45); ctx.fillRect(xc - 5, top - hpx, 10, hpx);
        ctx.strokeStyle = C.fg; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xc - 7, top); ctx.lineTo(xc - 7, top - 0.32 * k); ctx.moveTo(xc + 7, top); ctx.lineTo(xc + 7, top - 0.32 * k); ctx.stroke();
        label(ctx, fmt(Math.max(0, hs[i]) * 100, 1) + ' cm', xc, top - hpx - 10, C.fg, { a: 'center', size: 11 });
        label(ctx, ['1', '2', '3'][i], xc + 12, top - 8, C.muted, { size: 11 });
      });
      arrow(ctx, X(0.02), cy + R1 + 14, X(0.14), cy + R1 + 14, C.vel, 2); label(ctx, 'tok', X(0.15) + 4, cy + R1 + 14, C.vel, { size: 11 });
      ro.innerHTML = '<span class="k"><i>v</i>₁ = <i>Φ</i><sub>V</sub>/<i>S</i>₁ = <b>' + fmt(v1, 2) + ' m/s</b></span><span class="k"><i>v</i>₂ = <i>v</i>₁<i>S</i>₁/<i>S</i>₂ = <b>' + fmt(v2, 2) + ' m/s</b></span><br>' +
        'razlika stolpcev 1–2: Δ<i>h</i> = (<i>v</i>₂² − <i>v</i>₁²)/(2<i>g</i>) = <b>' + fmt(dh * 100, 1) + ' cm</b> → Δ<i>p</i> = <i>ρg</i>Δ<i>h</i> = ' + fmt(rho * g * dh, 0) + ' Pa' +
        (st.izg === 'da' ? '<br>Z izgubami je stolpec 3 nižji od stolpca 1 → <b>tok teče od višjega k nižjemu stolpcu</b> (od leve proti desni).' : '<br>Brez izgub sta stolpca 1 in 3 enaka (isti presek, ista hitrost).') +
        (hs[1] < 0 ? '<br><b style="color:var(--orange)">V ožini je tlak padel pod zunanjega – stolpec je prazen.</b>' : '') + '<br><span class="small muted"><i>S</i>₁ = 10 cm²; višini stolpcev merimo nad osjo cevi, pred ožino 25 cm.</span>';
    } });
  bindSliders(host, sp, st, () => viz.redraw()); bindSeg(host, 'izg', st, () => viz.redraw());
  viz.play();
}

/* ---------- zastojni tlak: sila na ploščico ---------- */
function vizZastoj(host) {
  const sp = [
    { k: 'v', lab: 'hitrost toka <i>v</i>', min: 1, max: 30, step: 0.5, val: 10, unit: 'm/s', d: 1 },
    { k: 'S', lab: 'ploščina ploščice <i>S</i>', min: 10, max: 400, step: 5, val: 100, unit: 'cm²', d: 0 }
  ];
  const { st, ro, cv } = vizBase(host, sp, '', segHTML('tek', [['zrak', 'zrak (1,2 kg/m³)'], ['voda', 'voda (1000 kg/m³)']], 'zrak'));
  st.tek = 'zrak';
  let P = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random() }));
  const viz = makeViz(cv, { aspect: 0.6, minH: 220, maxH: 320,
    step(t, dt) { for (const p of P) { p.x += dt * (0.15 + st.v / 60); if (p.x > 1) { p.x = 0; p.y = Math.random(); } } },
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, rh = st.tek === 'zrak' ? 1.2 : 1000;
      const px = c.w * 0.7, ph = Math.sqrt(st.S) * 5, cy = c.h / 2;
      for (const p of P) {
        let x = p.x * c.w, y = p.y * c.h;
        const dy = y - cy, near = Math.abs(dy) < ph / 2 + 10;
        if (near && x > px - 60 && x < px) { const f = (x - (px - 60)) / 60; y = cy + Math.sign(dy || 1) * lerp(Math.abs(dy), ph / 2 + 12, f * f); }
        if (near && x >= px) continue;
        dot(ctx, x, y, 2, withAlpha(C.c1, 0.8));
      }
      ctx.fillStyle = C.fg; ctx.fillRect(px, cy - ph / 2, 6, ph);
      dot(ctx, px - 3, cy, 4, C.c2);
      label(ctx, 'v = 0', px - 8, cy - 12, C.c2, { a: 'right', size: 11 });
      const F = 0.5 * rh * st.v * st.v * st.S * 1e-4;
      arrow(ctx, px + 8, cy, px + 8 + Math.min(80, 10 + Math.sqrt(F) * 8), cy, C.force, 3); label(ctx, 'F', px + 14, cy + 14, C.force, { it: 1, b: 1 });
      ro.innerHTML = 'zastojni tlak Δ<i>p</i> = ½<i>ρv</i>² = <b>' + fmt(0.5 * rh * st.v * st.v, 1) + ' Pa</b> · sila <i>F</i> = ½<i>ρv</i>²<i>S</i> = <b>' + fmt(F, F < 10 ? 2 : 0) + ' N</b>';
    } });
  bindSliders(host, sp, st, () => viz.redraw()); bindSeg(host, 'tek', st, () => viz.redraw());
  viz.play();
}

registerChapter({
  slug: 'bernoulli',
  intuicija: R`<p>Ko na vrtni cevi s prstom zapreš del odprtine, voda brizgne hitreje. Skozi cev mora vsako sekundo priteči enaka prostornina vode – kjer je cev ožja, mora voda zato teči hitreje. To je <b>kontinuitetna enačba</b>.</p>
<p>Da se voda pospeši, jo mora nekaj potiskati: tlak za njo mora biti večji kot pred njo. Zato je <b>v ožini tlak manjši</b> – presenetljivo, a logično. To pove <b>Bernoullijeva enačba</b>, ki je v resnici ohranitev energije za tekočino: tlak, kinetična in potencialna energija na enoto prostornine se seštejejo v konstanto.</p>
<p>Venturijeva cev to pokaže z navpičnimi cevkami (stolpci): višina vode v stolpcu meri tlak. V ožini je stolpec najnižji. Ko tekočina ob oviri (ploščici) popolnoma obstane, se vsa njena kinetična energija spremeni v tlak – <b>zastojni tlak</b>, ki potiska ploščico.</p>
<p>V resnični cevi zaradi trenja tlak vzdolž cevi počasi pada. Zato je stolpec za ožino nekoliko nižji kot pred njo – in iz tega lahko ugotoviš, v katero smer teče tekočina.</p>`,
  kolicine: [
    ['volumski pretok', R`\Phi_V`, R`\mathrm{m^3/s}`, 'prostornina, ki v sekundi steče skozi presek; 1 L/s = 10⁻³ m³/s'],
    ['presek cevi', R`S=\frac{\pi D^2}{4}`, R`\mathrm{m^2}`, 'ploščina prečnega prereza'],
    ['hitrost tekočine', R`v`, R`\mathrm{m/s}`, 'povprečna hitrost v preseku'],
    ['tlak', R`p`, R`\mathrm{Pa}`, 'statični tlak v tekočini'],
    ['gostota', R`\rho`, R`\mathrm{kg/m^3}`, 'tekočino obravnavamo kot nestisljivo'],
    ['višina', R`h`, R`\mathrm{m}`, 'višina točke nad izbrano ničlo'],
    ['zastojni tlak', R`\tfrac12\rho v^2`, R`\mathrm{Pa}`, 'povečanje tlaka, ko se tok ustavi']
  ],
  viz: [
    { title: 'Venturijeva cev', opis: 'Delci tečejo skozi cev z ožino. Trije stolpci merijo tlak pred ožino, v njej in za njo.', build: vizVenturi,
      poskusi: ['Povečaj razmerje presekov: delci v ožini pospešijo, srednji stolpec pade.', 'Podvoji pretok: razlika stolpcev se početveri (\\(\\Delta h\\propto v^2\\)).', 'Vklopi izgube: stolpec 3 je nižji od 1 – tok teče od višjega k nižjemu.'] },
    { title: 'Zastojni tlak na ploščici', opis: 'Tok zadene ploščico, pravokotno na tok. Na sredini se tekočina ustavi.', build: vizZastoj,
      poskusi: ['Podvoji hitrost: sila se početveri.', 'Zamenjaj zrak z vodo pri isti hitrosti: sila je 830-krat večja (razmerje gostot).'] }
  ],
  formule: [
    [R`\Phi_V=S\,v`, 'Volumski pretok skozi presek \\(S\\).'],
    [R`S_1v_1=S_2v_2`, 'Kontinuitetna enačba za nestisljivo tekočino: kjer je presek manjši, je hitrost večja.'],
    [R`p+\tfrac12\rho v^2+\rho gh=\text{konst.}`, 'Bernoullijeva enačba vzdolž toka idealne tekočine (brez viskoznosti).'],
    [R`p_1-p_2=\tfrac12\rho\left(v_2^2-v_1^2\right)`, 'Vodoravna cev: večja hitrost → manjši tlak.'],
    [R`\Delta p=\rho g\Delta h`, 'Razlika višin stolpcev iste tekočine meri razliko tlakov.'],
    [R`\Phi_V=S_1S_2\sqrt{\frac{2\Delta p}{\rho\left(S_1^2-S_2^2\right)}}`, 'Pretok skozi Venturijevo cev iz izmerjene razlike tlakov.'],
    [R`\Delta p=\tfrac12\rho v^2,\qquad F=\tfrac12\rho v^2S`, 'Zastojni tlak in sila na ploščico, ob kateri se tok ustavi.']
  ],
  izpeljave: [
    { id: 'bernoulli', title: 'Bernoullijeva enačba iz ohranitve energije',
      uvod: 'Majhen »čep« tekočine s prostornino \\(\\Delta V\\) se premakne od mesta 1 (\\(p_1,v_1,h_1\\)) do mesta 2 (\\(p_2,v_2,h_2\\)). Tekočina je nestisljiva in brez trenja.',
      steps: [
        [R`A_p=p_1\Delta V-p_2\Delta V`, 'Delo tlačnih sil: tekočina za čepom ga potiska naprej (\\(p_1S_1\\cdot s_1=p_1\\Delta V\\)), tekočina pred njim zavira.'],
        [R`\Delta W_k=\tfrac12\rho\Delta V\left(v_2^2-v_1^2\right)`, 'Sprememba kinetične energije čepa z maso \\(\\rho\\Delta V\\).'],
        [R`\Delta W_p=\rho\Delta V\,g\,(h_2-h_1)`, 'Sprememba potencialne energije.'],
        [R`A_p=\Delta W_k+\Delta W_p`, 'Delo zunanjih (tlačnih) sil je enako spremembi mehanske energije – trenja ni.'],
        [R`p_1+\tfrac12\rho v_1^2+\rho gh_1=p_2+\tfrac12\rho v_2^2+\rho gh_2`, 'Delimo z \\(\\Delta V\\) in uredimo člene za mesto 1 levo, za mesto 2 desno.']
      ], sklep: 'Vsak člen je energija na enoto prostornine (J/m³ = Pa).' },
    { id: 'venturi', title: 'Volumski pretok skozi Venturijevo cev',
      uvod: 'Vodoravna cev s presekom \\(S_1\\) ima ožino s presekom \\(S_2\\). Izmerimo razliko tlakov \\(\\Delta p=p_1-p_2\\) (npr. iz višin stolpcev, \\(\\Delta p=\\rho g\\Delta h\\)).',
      steps: [
        [R`S_1v_1=S_2v_2\quad\Rightarrow\quad v_1=\frac{S_2}{S_1}\,v_2`, 'Kontinuitetna enačba.'],
        [R`p_1+\tfrac12\rho v_1^2=p_2+\tfrac12\rho v_2^2`, 'Bernoulli; cev je vodoravna, \\(h_1=h_2\\).'],
        [R`\Delta p=\tfrac12\rho\left(v_2^2-v_1^2\right)=\tfrac12\rho v_2^2\left(1-\frac{S_2^2}{S_1^2}\right)`, 'Vstavimo \\(v_1\\) iz koraka 1.'],
        [R`v_2=\sqrt{\frac{2\Delta p\,S_1^2}{\rho\left(S_1^2-S_2^2\right)}}=S_1\sqrt{\frac{2\Delta p}{\rho\left(S_1^2-S_2^2\right)}}`, 'Izrazimo hitrost v ožini.'],
        [R`\Phi_V=S_2v_2=S_1S_2\sqrt{\frac{2\Delta p}{\rho\left(S_1^2-S_2^2\right)}}`, 'Pretok je hitrost krat presek.']
      ] },
    { id: 'zastoj', title: 'Sila na ploščico prek zastojnega tlaka',
      uvod: 'Vodoraven tok s hitrostjo \\(v\\) in tlakom \\(p\\) zadene ploščico s ploščino \\(S\\), postavljeno pravokotno na tok.',
      steps: [
        [R`p+\tfrac12\rho v^2=p_z+0`, 'Bernoulli vzdolž tokovnice, ki se konča na ploščici: tam se tekočina ustavi (zastojna točka).'],
        [R`\Delta p=p_z-p=\tfrac12\rho v^2`, 'Tlak na sprednji strani ploščice je za zastojni tlak večji od tlaka v toku.'],
        [R`F\approx\Delta p\,S=\tfrac12\rho v^2S`, 'Na zadnji strani je približno tlak \\(p\\); razlika tlakov krat ploščina je sila.']
      ], sklep: 'V resnici tekočina ob robovih obteka ploščico, zato pravo silo opišemo s koeficientom upora (naslednje poglavje: \\(F=\\tfrac12c_u\\rho Sv^2\\)).' }
  ],
  napake: [
    'Presek izračunaš kot \\(\\pi D^2\\) ali \\(\\pi r\\) namesto \\(\\pi D^2/4=\\pi r^2\\).',
    'Litre ne pretvoriš v m³ (1 L = 10⁻³ m³) ali cm² v m² (10⁻⁴).',
    'Trdiš, da je v ožini tlak večji, »ker se tekočina stiska«. Večja hitrost pomeni manjši tlak.',
    'Pri Venturiju pozabiš kontinuitetno enačbo in vzameš, da je \\(v_1\\) zanemarljiva.'
  ],
  formular: R`\(\Phi_V=Sv\), \(S_1v_1=S_2v_2\), \(S=\pi D^2/4\)<br>
Bernoulli \(p+\tfrac12\rho v^2+\rho gh=\)konst. · \(\Delta p=\rho g\Delta h\) (stolpci)<br>
Venturi: \(\Phi_V=S_1S_2\sqrt{\frac{2\Delta p}{\rho(S_1^2-S_2^2)}}\); v ožini \(v\uparrow\), \(p\downarrow\) · zastoj: \(\Delta p=\tfrac12\rho v^2\), \(F=\tfrac12\rho v^2S\)`,
  izpit: [
    'Smer toka v Venturijevi cevi iz višin stolpcev in zakaj je srednji stolpec najnižji.',
    'Volumski pretok skozi Venturijevo cev iz razlike višin stolpcev (izpeljava).',
    'Sila tekočine na oviro (ploščico) prek zastojnega tlaka.'
  ]
});
})();
