/* 3. poglavje: Delo, energija, moč */
'use strict';
(() => {
const g = 9.81, DEG = Math.PI / 180;

/* ---------- (a) sani: hrib brez trenja, nato ravnina s trenjem ---------- */
function vizSani(host) {
  const sp = [
    { k: 'h', lab: 'višina hriba <i>h</i>', min: 1, max: 6, step: 0.1, val: 3, unit: 'm', d: 1 },
    { k: 'k', lab: 'trenje na ravnini <i>k</i><sub>tr</sub>', min: 0.15, max: 1, step: 0.01, val: 0.3, d: 2 }
  ];
  const m = 20;
  const { st, ro, cv } = vizBase(host, sp, '<div class="legend"><span style="--lc:var(--c1)"><i>W</i><sub>p</sub></span><span style="--lc:var(--c3)"><i>W</i><sub>k</sub></span><span style="--lc:var(--c2)">delo trenja (toplota)</span></div>');
  // stanje: x (vodoravno), v (hitrost), faza
  let x = 0, v = 0, Q = 0;
  const Lh = () => 2 * st.h;                                   // vodoravna dolžina hriba
  const y = (xx) => xx < Lh() ? st.h * (1 - xx / Lh()) ** 2 : 0; // oblika hriba
  const dy = (xx) => xx < Lh() ? -2 * st.h * (1 - xx / Lh()) / Lh() : 0;
  const sStop = () => st.h / st.k;
  const viz = makeViz(cv, { aspect: 0.95, minH: 320, maxH: 480, tMax: 60,
    reset() { x = 0.02; v = 0; Q = 0; },
    step(t, dt) {
      const sub = 20;
      for (let i = 0; i < sub; i++) {
        const h = dt / sub;
        if (x < Lh()) {                                         // na hribu: ohranitev energije, v = √(2g(h−y))
          v = Math.sqrt(Math.max(0, 2 * g * (st.h - y(x))));
          x += Math.max(v, 0.05) * h / Math.sqrt(1 + dy(x) ** 2);
        } else {                                                // na ravnini: pojemek k·g
          const vb = Math.sqrt(2 * g * st.h);
          if (v <= 0) { v = 0; break; }
          if (Q === 0 && x >= Lh()) v = Math.min(v, vb);
          const dv = st.k * g * h, vn = Math.max(0, v - dv);
          const ds = (v + vn) / 2 * h; x += ds; Q += st.k * m * g * ds; v = vn;
        }
      }
      if (x >= Lh() && v === 0) { Q = m * g * st.h; viz.pause(); }
    },
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, total = Lh() + sStop() * 1.08 + 0.5;
      const sceneH = c.h * 0.55, k = Math.min((c.w - 20) / total, (sceneH - 30) / st.h);
      const X = (xx) => 10 + xx * k, Y = (yy) => sceneH - 10 - yy * k;
      // pokrajina
      ctx.fillStyle = C.panel; ctx.beginPath(); ctx.moveTo(X(0), Y(0));
      for (let i = 0; i <= 60; i++) { const xx = Lh() * i / 60; ctx.lineTo(X(xx), Y(y(xx))); }
      ctx.lineTo(X(total), Y(0)); ctx.lineTo(X(0), Y(0)); ctx.fill();
      ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i <= 60; i++) { const xx = Lh() * i / 60; i ? ctx.lineTo(X(xx), Y(y(xx))) : ctx.moveTo(X(xx), Y(y(xx))); }
      ctx.stroke();
      ctx.strokeStyle = C.c2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(Lh()), Y(0)); ctx.lineTo(X(total), Y(0)); ctx.stroke();
      label(ctx, 'trenje', X(Lh()) + 6, Y(0) + 12, C.c2, { size: 11 });
      label(ctx, 'brez trenja', X(0) + 4, Y(0) + 12, C.muted, { size: 11 });
      // označi točko ustavitve
      ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(Lh() + sStop()), Y(0) - 18); ctx.lineTo(X(Lh() + sStop()), Y(0) + 6); ctx.stroke(); ctx.setLineDash([]);
      // sani
      const yy = y(x), ang = Math.atan(-dy(x));
      ctx.save(); ctx.translate(X(x), Y(yy)); ctx.rotate(ang);
      ctx.fillStyle = C.c4; ctx.fillRect(-12, -12, 24, 8); ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(14, -2); ctx.quadraticCurveTo(18, -2, 18, -8); ctx.stroke();
      ctx.restore();
      // stolpci energij
      const E = m * g * st.h, Wp = m * g * yy, Wk = Math.max(0, E - Wp - Q);
      const bx = 40, bw = Math.min(70, (c.w - 80) / 4), top = sceneH + 24, H = c.h - top - 26;
      const bars = [['Wp', Wp, C.c1], ['Wk', Wk, C.c3], ['Wtr', Q, C.c2]];
      ctx.strokeStyle = C.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx - 6, top + H); ctx.lineTo(c.w - 10, top + H); ctx.stroke();
      ctx.setLineDash([4, 4]); ctx.strokeStyle = C.muted; ctx.beginPath(); ctx.moveTo(bx - 6, top); ctx.lineTo(c.w - 10, top); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, 'mgh', bx - 8, top, C.muted, { a: 'right', it: 1, size: 12 });
      bars.forEach((b, i) => {
        const bh = H * b[1] / E, xx = bx + i * (bw + 20);
        ctx.fillStyle = b[2]; ctx.fillRect(xx, top + H - bh, bw, bh);
        label(ctx, b[0], xx + bw / 2, top + H + 12, C.fg, { a: 'center', it: 1 });
        label(ctx, fmt(b[1], 0) + ' J', xx + bw / 2, top + H - bh - 9, C.fg, { a: 'center', size: 11 });
      });
      const xs = bx + 3 * (bw + 20);
      if (xs + 60 < c.w) label(ctx, 'vsota = ' + fmt(Wp + Wk + Q, 0) + ' J', xs, top + H / 2, C.fg, { size: 12 });
      ro.innerHTML = '<span class="k">masa sani <i>m</i> = 20 kg</span><span class="k"><i>v</i> = ' + fmt(v, 2) + ' m/s</span><br>hitrost ob vznožju √(2<i>gh</i>) = <b>' + fmt(Math.sqrt(2 * g * st.h), 2) + ' m/s</b> · zavorna pot <i>s</i> = <i>h</i>/<i>k</i><sub>tr</sub> = <b>' + fmt(sStop(), 1) + ' m</b>';
    } });
  bindSliders(host, sp, st, () => { viz.pause(); viz.reset(); });
}

/* ---------- (b) trije klanci, ista višina ---------- */
function vizKlanci(host) {
  const sp = [{ k: 'h', lab: 'višina <i>h</i>', min: 1, max: 10, step: 0.5, val: 5, unit: 'm', d: 1 }];
  const angs = [20, 40, 70];
  const { st, ro, cv } = vizBase(host, sp);
  const info = () => angs.map(a => { const p = a * DEG, L = st.h / Math.sin(p), acc = g * Math.sin(p); return { p, L, acc, T: Math.sqrt(2 * L / acc) }; });
  const viz = makeViz(cv, { aspect: 0.7, minH: 260, maxH: 380, tMax: 10,
    step() { const I = info(); if (viz.t >= Math.max(...I.map(i => i.T)) + 0.3) viz.pause(); },
    draw(c, t) {
      clear(c);
      const C = colors(), ctx = c.ctx, I = info();
      const Lmax = Math.max(...I.map(i => i.L * Math.cos(i.p)));
      const k = Math.min((c.w - 40) / Lmax, (c.h - 50) / st.h);
      const ox = c.w - 16, oy = c.h - 24;
      const cols = [C.c1, C.c2, C.c3];
      ctx.strokeStyle = C.fg; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8, oy); ctx.lineTo(c.w - 8, oy); ctx.stroke();
      ctx.strokeStyle = C.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(8, oy - st.h * k); ctx.lineTo(c.w - 8, oy - st.h * k); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, 'h', 14, oy - st.h * k / 2, C.muted, { it: 1 });
      I.forEach((q, i) => {
        const tx = ox - q.L * Math.cos(q.p) * k, ty = oy - st.h * k;
        ctx.strokeStyle = cols[i]; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(ox, oy); ctx.stroke();
        const tt = Math.min(t, q.T), s = 0.5 * q.acc * tt * tt, f = s / q.L;
        dot(ctx, lerp(tx, ox, f), lerp(ty, oy, f) - 6, 7, cols[i], C.bg);
        label(ctx, angs[i] + '°', tx - 4, ty - 10, cols[i], { a: 'center', size: 12 });
      });
      ro.innerHTML = I.map((q, i) => '<span class="k" style="color:' + cols[i] + '">' + angs[i] + '°: <i>t</i> = ' + fmt(q.T, 2) + ' s, <i>v</i> = ' + fmt(g * Math.sin(q.p) * Math.min(t, q.T), 2) + ' m/s</span>').join('<br>') + '<br>na dnu vsi: √(2<i>gh</i>) = <b>' + fmt(Math.sqrt(2 * g * st.h), 2) + ' m/s</b>';
    } });
  bindSliders(host, sp, st, () => { viz.pause(); viz.reset(); });
}

registerChapter({
  slug: 'energija',
  intuicija: R`<p>Energija je »valuta« narave: ne nastane iz nič in ne izgine, samo menja obliko. Telo na višini ima <b>potencialno</b> energijo, telo, ki se giblje, <b>kinetično</b>, stisnjena vzmet <b>prožnostno</b>. Ko se sani spuščajo po hribu, se potencialna energija pretaka v kinetično.</p>
<p><b>Delo</b> je način, kako se energija prenaša s silo: sila, ki deluje vzdolž poti, telesu doda (ali odvzame) energijo. Sila pravokotno na pot dela ne opravlja – npr. pravokotna sila podlage.</p>
<p><b>Trenje</b> je posebno: energije ne uniči, ampak jo spremeni v toploto, ki je ne moremo več vrniti v gibanje. Zato se sani na ravnini ustavijo.</p>
<p>Energijski pristop je pogosto veliko hitrejši od sil: ne zanima nas, kako je pot zavita, ampak samo, kje telo začne in kje konča. Zato je hitrost na dnu klanca brez trenja enaka, ne glede na to, kako strm je.</p>
<p><b>Moč</b> pa pove, kako hitro se delo opravlja – isti kup kamnov lahko prenesemo v eni uri ali v desetih minutah.</p>`,
  kolicine: [
    ['delo', R`W`, R`\mathrm{J}=\mathrm{N\,m}`, 'energija, ki jo sila prenese na telo vzdolž poti'],
    ['kinetična energija', R`W_k=\tfrac12mv^2`, R`\mathrm{J}`, 'energija gibanja'],
    ['potencialna energija', R`W_p=mgh`, R`\mathrm{J}`, 'energija lege v težnem polju; \\(h\\) merimo od izbrane ničle'],
    ['prožnostna energija', R`W_{pr}=\tfrac12kx^2`, R`\mathrm{J}`, 'energija raztegnjene ali stisnjene vzmeti'],
    ['konstanta vzmeti', R`k`, R`\mathrm{N/m}`, 'kolikšna sila je potrebna za raztezek 1 m'],
    ['moč', R`P`, R`\mathrm{W}=\mathrm{J/s}`, 'delo na časovno enoto'],
    ['kot med silo in potjo', R`\alpha`, R`^\circ`, 'pri \\(\\alpha=90^\\circ\\) sila ne opravi dela']
  ],
  viz: [
    { title: 'Sani: hrib brez trenja, nato ravnina s trenjem', opis: 'Stolpci kažejo, kam se pretaka energija. Vsota je ves čas enaka \\(mgh\\).', build: vizSani,
      poskusi: ['Pritisni ▶: na hribu modri stolpec pada, zeleni raste – energija se samo pretaka.', 'Na ravnini zeleni stolpec pada, oranžni (toplota) raste. Na koncu je vsa energija toplota.', 'Podvoji \\(k_{tr}\\): zavorna pot se razpolovi, ker je \\(s=h/k_{tr}\\).'] },
    { title: 'Trije klanci, ista višina', opis: 'Klade drsijo brez trenja po treh klancih z enako višino.', build: vizKlanci,
      poskusi: ['Pritisni ▶: strmejši klanec je hitrejši, a na dnu imajo vse klade enako hitrost.', 'Povečaj \\(h\\) 4-krat: hitrost na dnu se podvoji (\\(v\\propto\\sqrt h\\)).'] }
  ],
  formule: [
    [R`W=Fs\cos\alpha`, 'Delo stalne sile na premi poti; \\(\\alpha\\) je kot med silo in premikom. Negativno, ko sila nasprotuje gibanju.'],
    [R`W=\int\vec F\cdot d\vec s`, 'Splošno, ko se sila spreminja (npr. vzmet).'],
    [R`W_k=\tfrac12mv^2,\quad W_p=mgh,\quad W_{pr}=\tfrac12kx^2`, 'Tri oblike mehanske energije.'],
    [R`W_{\text{vseh sil}}=\Delta W_k`, 'Izrek o kinetični energiji: delo vseh sil je enako spremembi kinetične energije. Velja vedno.'],
    [R`W_k+W_p+W_{pr}=\text{konst.}`, 'Ohranitev mehanske energije – samo, kadar ni trenja in drugih nekonservativnih sil.'],
    [R`W_{tr}=-F_{tr}\,s=\Delta(W_k+W_p+W_{pr})`, 'S trenjem se mehanska energija zmanjša za delo trenja (pretvori se v toploto).'],
    [R`v=\sqrt{2gh}`, 'Hitrost na dnu klanca brez trenja, ne glede na naklon in obliko.'],
    [R`\tfrac12mv^2=k_{tr}mg\,s\quad\Rightarrow\quad s=\frac{v^2}{2k_{tr}g}`, 'Zavorna pot zaradi trenja na vodoravni podlagi.'],
    [R`P=\frac{W}{t},\qquad P=Fv`, 'Moč: povprečna in trenutna (sila v smeri hitrosti).']
  ],
  izpeljave: [
    { id: 'izrek', title: 'Izrek o kinetični energiji',
      uvod: 'Na telo mase \\(m\\) deluje rezultanta sil \\(F\\) v smeri gibanja. Pokažemo, da je njeno delo enako spremembi \\(\\tfrac12mv^2\\).',
      steps: [
        [R`W=\int_{x_1}^{x_2}F\,dx`, 'Definicija dela sile vzdolž poti.'],
        [R`F=ma=m\frac{dv}{dt}`, '2. Newtonov zakon.'],
        [R`\begin{aligned}W&=\int m\frac{dv}{dt}\,dx=\int m\,\frac{dx}{dt}\,dv\\&=\int_{v_1}^{v_2}m\,v\,dv\end{aligned}`, 'Zamenjamo vrstni red: \\(\\frac{dv}{dt}dx=\\frac{dx}{dt}dv=v\\,dv\\).'],
        [R`W=\tfrac12mv_2^2-\tfrac12mv_1^2=\Delta W_k`, 'Integral \\(\\int v\\,dv=\\tfrac12v^2\\).']
      ], sklep: 'Velja za vsako rezultanto sil, tudi spremenljivo. Če so vse sile konservativne, sledi ohranitev mehanske energije.' },
    { id: 'dno', title: 'Hitrost na dnu klanca: \\(v=\\sqrt{2gh}\\) ne glede na naklon',
      uvod: 'Klada začne iz mirovanja na višini \\(h\\) in drsi brez trenja po klancu z naklonom φ.',
      steps: [
        [R`W_{p,1}+W_{k,1}=W_{p,2}+W_{k,2}`, 'Ni trenja, pravokotna sila ne opravlja dela → mehanska energija se ohranja.'],
        [R`mgh+0=0+\tfrac12mv^2`, 'Na vrhu: višina \\(h\\), hitrost 0. Na dnu: višina 0 (izberemo ničlo), hitrost \\(v\\).'],
        [R`v=\sqrt{2gh}`, 'Masa se pokrajša. V rezultatu ni kota φ!'],
        [R`a=g\sin\varphi,\quad s=\frac{h}{\sin\varphi}\quad\Rightarrow\quad v^2=2as=2g\sin\varphi\,\frac{h}{\sin\varphi}=2gh\ \checkmark`, 'Preverba s silami: strmejši klanec da večji pospešek, a krajšo pot – vpliva se natanko izničita.']
      ] },
    { id: 'zavorna', title: 'Zavorna pot zaradi trenja',
      uvod: 'Telo s hitrostjo \\(v\\) drsi po vodoravni podlagi s koeficientom trenja \\(k_{tr}\\), dokler se ne ustavi.',
      steps: [
        [R`F_N=mg,\qquad F_{tr}=k_{tr}mg`, 'Na vodoravni podlagi je pravokotna sila enaka teži.'],
        [R`W_{tr}=-k_{tr}mg\,s`, 'Trenje kaže nasprotno gibanju, zato je njegovo delo negativno.'],
        [R`W_{tr}=\Delta W_k=0-\tfrac12mv^2`, 'Izrek o kinetični energiji; trenje je edina sila, ki opravlja delo.'],
        [R`k_{tr}mg\,s=\tfrac12mv^2\quad\Rightarrow\quad s=\frac{v^2}{2k_{tr}g}`, 'Masa se pokrajša.'],
        [R`v^2=2gh\quad\Rightarrow\quad s=\frac{h}{k_{tr}}`, 'Če je telo prej zdrsnilo z višine \\(h\\) brez trenja (kot sani v animaciji).']
      ] },
    { id: 'vzmet', title: 'Prožnostna energija vzmeti: \\(\\tfrac12kx^2\\)',
      uvod: 'Vzmet s konstanto \\(k\\) raztegujemo od \\(0\\) do \\(x\\). Sila vzmeti je \\(F=kx\\) (Hookov zakon), zato ni konstantna.',
      steps: [
        [R`F(x')=k\,x'`, 'Da vzmet raztegnemo za \\(x\'\\), potrebujemo silo, sorazmerno raztezku.'],
        [R`W=\int_0^x k\,x'\,dx'`, 'Sila se med raztegovanjem spreminja, zato delo zapišemo z integralom.'],
        [R`W=\tfrac12kx^2`, 'Integral \\(\\int x\'\\,dx\'=\\tfrac12x^2\\). Geometrijsko: ploščina trikotnika pod premico \\(F(x)\\).'],
        [R`W_{pr}=\tfrac12kx^2`, 'To delo se shrani v vzmeti kot prožnostna energija.']
      ] }
  ],
  napake: [
    'Ohranitev mehanske energije uporabiš, čeprav je prisotno trenje. S trenjem dodaš delo trenja (toploto).',
    'Pri delu pozabiš na kot: sila, pravokotna na premik (npr. pravokotna sila podlage, teža pri vodoravnem gibanju), ne opravi dela.',
    'Višino \\(h\\) v \\(W_p=mgh\\) meriš nedosledno – ničlo izberi enkrat in jo drži v celi nalogi.',
    'Pri vzmeti pišeš \\(kx\\) namesto \\(\\tfrac12kx^2\\) – sila in energija nista isto.'
  ],
  formular: R`\(W=Fs\cos\alpha=\int F\,ds\) · \(W_k=\tfrac12mv^2\), \(W_p=mgh\), \(W_{pr}=\tfrac12kx^2\)<br>
\(W_{vseh}=\Delta W_k\) · brez trenja: \(W_k+W_p+W_{pr}=\)konst. · s trenjem: \(\Delta W_{meh}=-F_{tr}s\)<br>
dno klanca \(v=\sqrt{2gh}\) · zavorna pot \(s=\frac{v^2}{2k_{tr}g}\) · \(P=W/t=Fv\)`,
  izpit: [
    'Kot prvi del »verige«: hitrost klade na dnu klanca (z ali brez trenja), nato trk.',
    'Zavorna pot ali koeficient trenja iz poti, na kateri se telo ustavi.',
    'Trk s klado na vzmeti: največji skrček vzmeti iz \\(\\tfrac12mv^2=\\tfrac12kx^2\\).',
    'Delo sile vzdolž poti in moč.'
  ]
});
})();
