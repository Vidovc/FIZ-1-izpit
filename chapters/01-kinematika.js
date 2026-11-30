/* 1. poglavje: Kinematika */
'use strict';
(() => {
const g = 9.81;

/* ---------- (a) v–t graf: ploščina = pot ---------- */
function vizVT(host) {
  const sp = [
    { k: 'v0', lab: 'začetna hitrost <i>v</i>₀', min: -10, max: 20, step: 0.5, val: 12, unit: 'm/s', d: 1 },
    { k: 'a', lab: 'pospešek <i>a</i>', min: -4, max: 4, step: 0.1, val: -2, unit: 'm/s²', d: 1 }
  ];
  const st = Object.fromEntries(sp.map(x => [x.k, x.val])), T = 10;
  host.insertAdjacentHTML('beforeend', '<div class="cvh"></div>' + slidersHTML(sp) + '<div class="legend"><span style="--lc:var(--green)">pot naprej (v &gt; 0)</span><span style="--lc:var(--orange)">pot nazaj (v &lt; 0)</span></div><div class="readout"></div>');
  const ro = $('.readout', host);
  const viz = makeViz($('.cvh', host), {
    anim: false, aspect: 0.62, minH: 230, maxH: 380,
    draw(c) {
      clear(c);
      const C = colors(), ctx = c.ctx, v = (t) => st.v0 + st.a * t;
      const vals = [0, st.v0, v(T)], lo = Math.min(...vals), hi = Math.max(...vals), pad = Math.max(2, (hi - lo) * 0.12);
      const box = { x: 44, y: 18, w: c.w - 58, h: c.h - 40 };
      const { X, Y } = axes(ctx, box, { xmin: 0, xmax: T, ymin: lo - pad, ymax: hi + pad, xlabel: 't [s]', ylabel: 'v [m/s]' });
      // čas ustavitve
      let ts = null;
      if (st.a !== 0) { const t0 = -st.v0 / st.a; if (t0 > 0 && t0 < T) ts = t0; }
      const segs = ts == null ? [[0, T]] : [[0, ts], [ts, T]];
      let naprej = 0, nazaj = 0;
      for (const [t1, t2] of segs) {
        const area = st.v0 * (t2 - t1) + 0.5 * st.a * (t2 * t2 - t1 * t1);
        const pos = area >= 0;
        if (pos) naprej += area; else nazaj += -area;
        ctx.save(); ctx.fillStyle = withAlpha(pos ? C.green : C.orange, 0.35);
        ctx.beginPath(); ctx.moveTo(X(t1), Y(0)); ctx.lineTo(X(t1), Y(v(t1))); ctx.lineTo(X(t2), Y(v(t2))); ctx.lineTo(X(t2), Y(0)); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      polyline(ctx, [[X(0), Y(v(0))], [X(T), Y(v(T))]], C.vel, 3);
      if (ts != null) { dot(ctx, X(ts), Y(0), 6, C.fg, C.bg); label(ctx, 'ustavitev', X(ts), Y(0) - 18, C.fg, { a: 'center', size: 12 }); }
      ro.innerHTML = '<span class="k">ustavitev: ' + (ts != null ? '<b>t = ' + fmt(ts, 2) + ' s</b>' : (st.v0 === 0 && st.a === 0 ? 'telo miruje' : 'ni v prvih 10 s')) + '</span>' +
        '<span class="k">pot naprej: <b>' + fmt(naprej, 1) + ' m</b></span><span class="k">pot nazaj: <b>' + fmt(nazaj, 1) + ' m</b></span>' +
        '<span class="k">premik Δs = ' + fmt(naprej - nazaj, 1) + ' m</span><span class="k">prevožena pot = ' + fmt(naprej + nazaj, 1) + ' m</span>';
    }
  });
  bindSliders(host, sp, st, () => viz.redraw());
  viz.redraw();
}

/* ---------- (b) avto + grafi s–t, v–t, a–t ---------- */
function vizAvto(host) {
  const sp = [
    { k: 'v0', lab: 'začetna hitrost <i>v</i>₀', min: -6, max: 12, step: 0.5, val: 8, unit: 'm/s', d: 1 },
    { k: 'a', lab: 'pospešek <i>a</i>', min: -3, max: 3, step: 0.1, val: -2, unit: 'm/s²', d: 1 }
  ];
  const st = Object.fromEntries(sp.map(x => [x.k, x.val])), T = 8;
  host.insertAdjacentHTML('beforeend', '<div class="cvh"></div>' + slidersHTML(sp) + '<div class="readout"></div>');
  const ro = $('.readout', host);
  const s = (t) => st.v0 * t + 0.5 * st.a * t * t, v = (t) => st.v0 + st.a * t;
  const viz = makeViz($('.cvh', host), {
    aspect: 1.25, minH: 420, maxH: 620, tMax: T,
    draw(c, t) {
      clear(c);
      const C = colors(), ctx = c.ctx;
      // obseg lege v [0, T]
      let smin = 0, smax = 0;
      for (let i = 0; i <= 80; i++) { const x = s(T * i / 80); smin = Math.min(smin, x); smax = Math.max(smax, x); }
      if (smax - smin < 4) { smax += 2; smin -= 2; }
      // cesta
      const roadY = 58, mL = 30, mR = 30;
      const SX = (x) => mL + (x - smin) / (smax - smin) * (c.w - mL - mR);
      ctx.fillStyle = C.panel; ctx.fillRect(0, roadY + 10, c.w, 10);
      ctx.strokeStyle = C.axis; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(0, roadY + 15); ctx.lineTo(c.w, roadY + 15); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = C.muted; ctx.beginPath(); ctx.moveTo(SX(0), roadY - 30); ctx.lineTo(SX(0), roadY + 22); ctx.stroke();
      label(ctx, 's = 0', SX(0), roadY - 36, C.muted, { a: 'center', size: 11 });
      const cx = SX(s(t)), dir = v(t) >= 0 ? 1 : -1;
      ctx.save(); ctx.translate(cx, roadY);
      ctx.fillStyle = C.c1; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-20, -14, 40, 18, 5) : ctx.rect(-20, -14, 40, 18); ctx.fill();
      ctx.fillStyle = C.c1; ctx.beginPath(); ctx.moveTo(-10 * dir, -14); ctx.lineTo(-6 * dir, -24); ctx.lineTo(8 * dir, -24); ctx.lineTo(12 * dir, -14); ctx.fill();
      dot(ctx, -11, 6, 5, C.fg); dot(ctx, 11, 6, 5, C.fg);
      ctx.restore();
      // puščici v in a nad avtom
      const vs = v(t), as = st.a;
      if (Math.abs(vs) > 0.05) arrow(ctx, cx, roadY - 34, cx + Math.sign(vs) * Math.min(60, 8 + Math.abs(vs) * 5), roadY - 34, C.vel, 2.5);
      if (Math.abs(as) > 0.05) arrow(ctx, cx, roadY - 46, cx + Math.sign(as) * Math.min(60, 8 + Math.abs(as) * 12), roadY - 46, C.acc, 2.5);
      if (Math.abs(vs) > 0.05) label(ctx, 'v', cx - Math.sign(vs) * 10, roadY - 34, C.vel, { it: 1, a: 'center' });
      if (Math.abs(as) > 0.05) label(ctx, 'a', cx - Math.sign(as) * 10, roadY - 47, C.acc, { it: 1, a: 'center' });
      // trije grafi
      const top = roadY + 34, gh = (c.h - top - 8) / 3;
      const N = 120, tt = Array.from({ length: N + 1 }, (_, i) => T * i / N);
      const plots = [
        { f: s, lab: 's [m]', col: C.c4, lo: smin, hi: smax },
        { f: v, lab: 'v [m/s]', col: C.vel, lo: Math.min(0, v(0), v(T)), hi: Math.max(0, v(0), v(T)) },
        { f: () => st.a, lab: 'a [m/s²]', col: C.acc, lo: Math.min(0, st.a), hi: Math.max(0, st.a) }
      ];
      plots.forEach((p, i) => {
        let lo = p.lo, hi = p.hi; const pad = Math.max(0.5, (hi - lo) * 0.15); lo -= pad; hi += pad;
        const box = { x: 44, y: top + i * gh + 6, w: c.w - 58, h: gh - 18 };
        const { X, Y } = axes(ctx, box, { xmin: 0, xmax: T, ymin: lo, ymax: hi, xlabel: 't [s]', ylabel: p.lab });
        polyline(ctx, tt.map(x => [X(x), Y(p.f(x))]), withAlpha(p.col, 0.18), 2);
        polyline(ctx, tt.filter(x => x <= t).concat([t]).map(x => [X(x), Y(p.f(x))]), p.col, 2.5);
        dot(ctx, X(t), Y(p.f(t)), 4.5, p.col);
      });
      const stanje = Math.abs(vs) < 0.05 ? 'trenutno miruje (obrat)' : (Math.abs(as) < 0.05 ? 'enakomerno gibanje' : (Math.sign(vs) === Math.sign(as) ? '<b style="color:var(--green)">pospešuje</b> (v in a enak predznak)' : '<b style="color:var(--orange)">zavira</b> (v in a nasproten predznak)'));
      ro.innerHTML = '<span class="k">t = ' + fmt(t, 2) + ' s</span><span class="k">s = ' + fmt(s(t), 1) + ' m</span><span class="k">v = ' + fmt(vs, 2) + ' m/s</span><span class="k">a = ' + fmt(as, 1) + ' m/s²</span><br>' + stanje;
    }
  });
  bindSliders(host, sp, st, () => { viz.pause(); viz.reset(); });
  viz.reset();
}

/* ---------- (c) vodoravni met in prosti pad hkrati ---------- */
function vizMet(host) {
  const sp = [
    { k: 'v0', lab: 'vodoravna hitrost <i>v</i>₀', min: 0, max: 20, step: 0.5, val: 8, unit: 'm/s', d: 1 },
    { k: 'h', lab: 'višina <i>h</i>', min: 5, max: 50, step: 1, val: 20, unit: 'm', d: 0 }
  ];
  const st = Object.fromEntries(sp.map(x => [x.k, x.val]));
  host.insertAdjacentHTML('beforeend', '<div class="cvh"></div>' + slidersHTML(sp) + '<div class="legend"><span style="--lc:var(--c1)">kamen A – vržen vodoravno</span><span style="--lc:var(--c2)">kamen B – samo spuščen</span></div><div class="readout"></div>');
  const ro = $('.readout', host);
  const tp = () => Math.sqrt(2 * st.h / g);
  const opts = {
    aspect: 0.8, minH: 300, maxH: 480, tMax: Math.sqrt(2 * st.h / g),
    draw(c, t) {
      clear(c);
      const C = colors(), ctx = c.ctx, T = tp();
      const D = st.v0 * T, xmax = Math.max(D, 4) * 1.08, mL = 64, mR = 16, mT = 16, mB = 34;
      const k = Math.min((c.w - mL - mR) / xmax, (c.h - mT - mB) / st.h);
      const X = (x) => mL + x * k, Y = (y) => c.h - mB - y * k;
      // tla in os
      ctx.fillStyle = C.panel; ctx.fillRect(0, Y(0), c.w, mB);
      ctx.strokeStyle = C.axis; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(c.w, Y(0)); ctx.moveTo(mL - 14, Y(0)); ctx.lineTo(mL - 14, Y(st.h) - 6); ctx.stroke();
      label(ctx, 'y', mL - 22, Y(st.h) - 4, C.muted, { it: 1, a: 'center' });
      label(ctx, fmt(st.h, 0) + ' m', mL - 18, Y(st.h), C.muted, { a: 'right', size: 11 }); ctx.strokeStyle = C.muted; ctx.beginPath(); ctx.moveTo(mL - 17, Y(st.h)); ctx.lineTo(mL - 11, Y(st.h)); ctx.stroke();
      // stroboskopski posnetki (vsakih 0,2 s)
      for (let ti = 0; ti <= t + 1e-9; ti += 0.2) {
        const ya = st.h - 0.5 * g * ti * ti;
        dot(ctx, X(st.v0 * ti), Y(ya), 3, withAlpha(C.c1, 0.35));
        dot(ctx, X(0), Y(ya), 3, withAlpha(C.c2, 0.35));
        ctx.save(); ctx.strokeStyle = withAlpha(C.muted, 0.25); ctx.setLineDash([2, 4]); ctx.beginPath(); ctx.moveTo(X(0), Y(ya)); ctx.lineTo(X(st.v0 * ti), Y(ya)); ctx.stroke(); ctx.restore();
      }
      // trenutni legi
      const y = Math.max(0, st.h - 0.5 * g * t * t), xa = st.v0 * t;
      ctx.save(); ctx.strokeStyle = C.muted; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(mL - 14, Y(y)); ctx.lineTo(X(xa), Y(y)); ctx.stroke(); ctx.restore();
      // senci: na tleh (x) in na navpični osi (y)
      dot(ctx, X(xa), Y(0) + 6, 4, withAlpha(C.c1, 0.6));
      dot(ctx, mL - 14, Y(y), 5, C.fg);
      dot(ctx, X(0), Y(y), 8, C.c2, C.bg);
      dot(ctx, X(xa), Y(y), 8, C.c1, C.bg);
      label(ctx, 'B', X(0) + 12, Y(y) - 10, C.c2, { b: 1 }); label(ctx, 'A', X(xa) + 10, Y(y) - 12, C.c1, { b: 1 });
      // hitrost A po komponentah
      const vy = g * t, sc = 2.2;
      if (st.v0 > 0) arrow(ctx, X(xa), Y(y), X(xa) + st.v0 * sc, Y(y), C.vel, 2);
      if (vy > 0.2) { arrow(ctx, X(xa), Y(y), X(xa), Y(y) + vy * sc, C.vel, 2); arrow(ctx, X(0), Y(y), X(0), Y(y) + vy * sc, C.vel, 2); }
      const pristal = t >= T - 1e-6;
      ro.innerHTML = '<span class="k">t = ' + fmt(t, 2) + ' s</span><span class="k">y<sub>A</sub> = y<sub>B</sub> = ' + fmt(y, 1) + ' m</span><span class="k">x<sub>A</sub> = ' + fmt(xa, 1) + ' m</span><br>čas padca <i>t</i><sub>p</sub> = √(2<i>h</i>/<i>g</i>) = <b>' + fmt(T, 2) + ' s</b> – enak za oba' + (pristal ? ' · <b style="color:var(--green)">oba padeta hkrati ✓</b> · domet A: ' + fmt(xa, 1) + ' m' : '');
    }
  };
  const viz = makeViz($('.cvh', host), opts);
  bindSliders(host, sp, st, () => { opts.tMax = tp(); viz.pause(); viz.reset(); });
  viz.reset();
}

registerChapter({
  slug: 'kinematika',
  intuicija: R`<p>Kinematika opisuje, <b>kako</b> se telo giblje – kje je, kako hitro gre in kako se mu hitrost spreminja. Zakaj se giblje (sile), pride šele v naslednjem poglavju.</p>
<p>Predstavljaj si vožnjo z avtom. Števec kilometrov ti pove, kje si (<b>lega</b>). Merilnik hitrosti pove, kako hitro se ta lega spreminja (<b>hitrost</b>). Ko pritisneš plin ali zavoro, se spreminja hitrost – to je <b>pospešek</b>. Pospešek ni »hitro«, ampak »hitrost se spreminja«.</p>
<p>Na premici je vse v <b>predznakih</b>. Najprej izbereš, katera smer je pozitivna. Predznak hitrosti pove, v katero smer se telo giblje. Predznak pospeška pove, v katero smer se hitrost spreminja. Če imata enak predznak, telo pospešuje; če nasprotnega, zavira – in morda se celo ustavi in obrne.</p>
<p>Grafi so najmočnejše orodje: <b>naklon</b> grafa lege je hitrost, naklon grafa hitrosti je pospešek, <b>ploščina</b> pod grafom hitrosti pa je prepotovana pot.</p>
<p>Pri metih velja čudovita poenostavitev: vodoravno in navpično gibanje se ne motita. Kamen, ki ga vržeš vodoravno, pade na tla v istem trenutku kot kamen, ki ga samo spustiš z iste višine.</p>`,
  kolicine: [
    ['lega (koordinata)', R`s,\ x,\ y`, R`\mathrm{m}`, 'kje je telo glede na izbrano izhodišče; lahko je negativna'],
    ['čas', R`t`, R`\mathrm{s}`, 'koliko časa je minilo od začetka opazovanja'],
    ['hitrost', R`v`, R`\mathrm{m/s}`, 'kako hitro se spreminja lega; predznak pove smer gibanja'],
    ['začetna hitrost', R`v_0`, R`\mathrm{m/s}`, 'hitrost ob \\(t=0\\)'],
    ['pospešek', R`a`, R`\mathrm{m/s^2}`, 'kako hitro se spreminja hitrost; predznak pove smer spremembe'],
    ['težni pospešek', R`g`, R`\mathrm{m/s^2}`, '\\(9{,}81\\,\\mathrm{m/s^2}\\), vedno navzdol (pri površju Zemlje)'],
    ['čas padca / leta', R`t_p`, R`\mathrm{s}`, 'koliko časa telo leti, preden pade na tla'],
    ['domet', R`D`, R`\mathrm{m}`, 'vodoravna razdalja, ki jo telo preleti']
  ],
  viz: [
    { title: 'v–t graf: ploščina je pot', opis: 'Graf hitrosti za prvih 10 s. Zelena ploščina je pot naprej, oranžna pot nazaj (ko je hitrost negativna).', build: vizVT,
      poskusi: ['Nastavi <i>v</i>₀ = 12 m/s in <i>a</i> = −2 m/s²: kje se premica dotakne osi <i>t</i>? Takrat se telo ustavi in nato gre nazaj.', 'Nastavi <i>a</i> = 0: graf je vodoraven, ploščina je pravokotnik (<i>s</i> = <i>v</i>·<i>t</i>).', 'Primerjaj »premik« in »prevoženo pot«: kdaj sta enaka in kdaj ne?'] },
    { title: 'Avto in trije grafi hkrati', opis: 'Avto se giblje po premici, grafi lege, hitrosti in pospeška se rišejo sproti. Modra puščica je hitrost, zelena pospešek.', build: vizAvto,
      poskusi: ['Z <i>v</i>₀ = 8 m/s in <i>a</i> = −2 m/s² opazuj: avto zavira, se pri <i>t</i> = 4 s ustavi in pelje nazaj. Kje ima graf <i>s</i>–<i>t</i> takrat vrh?', 'Primerjaj naklon grafa <i>s</i>–<i>t</i> z vrednostjo na grafu <i>v</i>–<i>t</i> v istem trenutku.', 'Nastavi negativno <i>v</i>₀ in negativen <i>a</i>: avto pelje nazaj in pospešuje – predznaka sta enaka.'] },
    { title: 'Vodoravni met in prosti pad', opis: 'Kamen A vržemo vodoravno, kamen B v istem trenutku samo spustimo. Pikice so posnetki vsakih 0,2 s.', build: vizMet,
      poskusi: ['Pritisni ▶ in opazuj črtkano črto: kamna sta ves čas na isti višini.', 'Povečaj <i>v</i>₀: domet se poveča, čas padca pa ostane enak.', 'Povečaj <i>h</i> 4-krat (npr. 10 m → 40 m): čas padca se le podvoji, ker je <i>t</i><sub>p</sub> ∝ √<i>h</i>.'] }
  ],
  formule: [
    [R`v=\frac{ds}{dt}`, 'Hitrost je odvod lege po času – naklon grafa \\(s\\)–\\(t\\). Uporabiš, ko imaš podano \\(s(t)\\).'],
    [R`a=\frac{dv}{dt}`, 'Pospešek je odvod hitrosti – naklon grafa \\(v\\)–\\(t\\). Uporabiš, ko imaš podano \\(v(t)\\), npr. \\(v=k\\sqrt t\\).'],
    [R`s=\int_0^t v\,dt`, 'Pot (premik) je ploščina pod grafom \\(v\\)–\\(t\\). Ploščina pod osjo šteje negativno.'],
    [R`v=v_0+at`, 'Velja le za \\(a=\\) konst. V njej ni poti \\(s\\) – uporabiš, ko poti ne poznaš in je ne iščeš.'],
    [R`s=v_0t+\tfrac12at^2`, 'Velja le za \\(a=\\) konst. V njej ni končne hitrosti \\(v\\).'],
    [R`v^2=v_0^2+2as`, 'Velja le za \\(a=\\) konst. V njej ni časa – idealna za zaviranje na znani poti.'],
    [R`s=\frac{v_0+v}{2}\,t`, 'Velja le za \\(a=\\) konst. V njej ni pospeška; povprečna hitrost je aritmetična sredina.'],
    [R`t_p=\sqrt{\frac{2h}{g}},\qquad v=\sqrt{2gh}`, 'Prosti pad z višine \\(h\\) brez začetne hitrosti: čas padca in velikost hitrosti ob tleh.'],
    [R`t_{vrh}=\frac{v_0}{g},\qquad h_{max}=\frac{v_0^2}{2g}`, 'Met navpično navzgor: v najvišji točki je \\(v=0\\).'],
    [R`x=v_0t,\qquad y=h-\tfrac12gt^2`, 'Vodoravni met s višine \\(h\\): vodoravno enakomerno, navpično prosti pad. Skupen jima je samo čas.'],
    [R`D=v_0\sqrt{\frac{2h}{g}}`, 'Domet vodoravnega meta: vodoravna hitrost krat čas padca.']
  ],
  izpeljave: [
    { id: 'akonst', title: 'Enačbi za enakomerno pospešeno gibanje',
      uvod: 'Iz definicij hitrosti in pospeška izpeljemo \\(v=v_0+at\\) in \\(s=v_0t+\\tfrac12at^2\\). Ob \\(t=0\\) je telo v izhodišču in ima hitrost \\(v_0\\).',
      steps: [
        [R`a=\frac{dv}{dt}=\text{konst.}`, 'Začnemo pri definiciji pospeška; predpostavimo, da je konstanten.'],
        [R`dv=a\,dt\quad\Rightarrow\quad\int_{v_0}^{v}dv'=\int_0^{t}a\,dt'`, 'Ločimo spremenljivki in integriramo od začetka (\\(t=0\\), hitrost \\(v_0\\)) do trenutka \\(t\\).'],
        [R`v-v_0=at\quad\Rightarrow\quad v=v_0+at`, 'Integral konstante \\(a\\) po času je \\(a\\,t\\).'],
        [R`\begin{gathered}\frac{ds}{dt}=v=v_0+at\\ \Rightarrow\quad s=\int_0^{t}(v_0+at')\,dt'\end{gathered}`, 'Lega je integral hitrosti – ploščina pod grafom \\(v\\)–\\(t\\).'],
        [R`s=v_0t+\tfrac12at^2`, 'Integriramo člen za členom: \\(\\int v_0\\,dt=v_0t\\), \\(\\int at\\,dt=\\tfrac12at^2\\); začetna lega je 0.'],
        [R`\begin{aligned}s&=\frac{v_0+v}{2}\,t=\frac{v_0+(v_0+at)}{2}\,t\\&=v_0t+\tfrac12at^2\ \checkmark\end{aligned}`, 'Preverba z grafom: ploščina pod premico \\(v(t)\\) je trapez s stranicama \\(v_0\\) in \\(v\\) ter višino \\(t\\).']
      ], sklep: 'Obe enačbi veljata <b>samo pri konstantnem pospešku</b>.' },
    { id: 'brezcasa', title: 'Enačba brez časa: \\(v^2=v_0^2+2as\\)',
      uvod: 'Ko čas ni znan in ga ne iščemo, ga izločimo iz obeh enačb za \\(a=\\) konst.',
      steps: [
        [R`t=\frac{v-v_0}{a}`, 'Iz \\(v=v_0+at\\) izrazimo čas.'],
        [R`s=v_0\,\frac{v-v_0}{a}+\frac12\,a\left(\frac{v-v_0}{a}\right)^2`, 'Ta čas vstavimo v enačbo za pot \\(s=v_0t+\\tfrac12at^2\\).'],
        [R`2as=2v_0(v-v_0)+(v-v_0)^2`, 'Pomnožimo z \\(2a\\), da se znebimo ulomkov.'],
        [R`\begin{aligned}2as&=2v_0v-2v_0^2+v^2-2v_0v+v_0^2\\&=v^2-v_0^2\end{aligned}`, 'Razvijemo kvadrat; člena \\(\\pm2v_0v\\) se odštejeta.'],
        [R`v^2=v_0^2+2as`, 'Prenesemo \\(v_0^2\\) na drugo stran.']
      ], sklep: 'Pri zaviranju do ustavitve (\\(v=0\\), \\(a\\lt 0\\)) iz tega dobiš zavorno pot \\(s=\\dfrac{v_0^2}{2|a|}\\).' },
    { id: 'navpicni', title: 'Met navpično navzgor: najvišja točka in čas leta',
      uvod: 'Os \\(y\\) usmerimo navzgor, izhodišče je v točki meta. Teža kaže navzdol, zato je \\(a=-g\\).',
      steps: [
        [R`v=v_0-gt,\qquad y=v_0t-\tfrac12gt^2`, 'Enačbi za \\(a=\\) konst. z \\(a=-g\\) (pozitivna smer je navzgor).'],
        [R`v(t_{vrh})=0\quad\Rightarrow\quad t_{vrh}=\frac{v_0}{g}`, 'V najvišji točki se kamen za trenutek ustavi in obrne.'],
        [R`h_{max}=v_0\frac{v_0}{g}-\frac12g\frac{v_0^2}{g^2}=\frac{v_0^2}{g}-\frac{v_0^2}{2g}=\frac{v_0^2}{2g}`, 'Čas \\(t_{vrh}\\) vstavimo v \\(y(t)\\).'],
        [R`0=v_0^2-2g\,h_{max}\quad\Rightarrow\quad h_{max}=\frac{v_0^2}{2g}\ \checkmark`, 'Preverba z enačbo brez časa (\\(v=0\\), \\(a=-g\\)) – isti rezultat hitreje.'],
        [R`\begin{gathered}y=0:\ t\left(v_0-\tfrac12gt\right)=0\\ \Rightarrow\quad t=\frac{2v_0}{g}=2t_{vrh}\end{gathered}`, 'Čas do vrnitve na izhodišče; rešitev \\(t=0\\) je trenutek meta. Pot navzdol traja toliko kot pot navzgor.']
      ] },
    { id: 'vodoravni', title: 'Vodoravni met: čas padca, domet in tir',
      uvod: 'Kamen vržemo vodoravno s hitrostjo \\(v_0\\) z višine \\(h\\). Izhodišče je na tleh pod točko meta, \\(x\\) vodoravno, \\(y\\) navzgor; upor zanemarimo.',
      steps: [
        [R`a_x=0\quad\Rightarrow\quad v_x=v_0,\quad x=v_0t`, 'Vodoravno ne deluje nobena sila, zato je vodoravno gibanje enakomerno.'],
        [R`\begin{gathered}a_y=-g,\ v_{0y}=0\\ \Rightarrow\quad v_y=-gt,\quad y=h-\tfrac12gt^2\end{gathered}`, 'Navpično je to prosti pad, kot da vodoravnega gibanja sploh ne bi bilo.'],
        [R`y=0\quad\Rightarrow\quad t_p=\sqrt{\frac{2h}{g}}`, 'Pogoj, da kamen pade na tla. Čas je neodvisen od \\(v_0\\) – zato vodoravno vržen in spuščen kamen padeta hkrati.'],
        [R`D=x(t_p)=v_0\sqrt{\frac{2h}{g}}`, 'Čas padca vstavimo v vodoravno gibanje.'],
        [R`t=\frac{x}{v_0}\quad\Rightarrow\quad y=h-\frac{g}{2v_0^2}\,x^2`, 'Iz obeh enačb izločimo čas in dobimo tir: parabolo.'],
        [R`\begin{gathered}v=\sqrt{v_0^2+(gt_p)^2}=\sqrt{v_0^2+2gh}\\ \tan\beta=\frac{gt_p}{v_0}\end{gathered}`, 'Hitrost ob tleh sestavimo iz komponent (Pitagora); \\(\\beta\\) je kot pod vodoravnico.']
      ] },
    { id: 'neenakomerno', title: 'Ko pospešek ni konstanten: od \\(v(t)\\) do \\(a(t)\\) in \\(s(t)\\)',
      uvod: 'Če je hitrost podana kot funkcija časa, npr. \\(v=k\\,t^n\\), formule za \\(a=\\) konst. ne veljajo. Uporabimo definiciji.',
      steps: [
        [R`a=\frac{dv}{dt}=\frac{d}{dt}\left(k\,t^n\right)=n\,k\,t^{\,n-1}`, 'Pospešek je odvod hitrosti po času.'],
        [R`n=\tfrac12:\quad a=\frac{k}{2\sqrt t}`, 'Primer korenske odvisnosti \\(v=k\\sqrt t\\): pospešek s časom pada.'],
        [R`s=\int_0^t k\,t'^{\,n}\,dt'=\frac{k\,t^{\,n+1}}{n+1}`, 'Pot je integral hitrosti od začetka (lega 0) do \\(t\\).'],
        [R`n=\tfrac12:\quad s=\tfrac23\,k\,t^{3/2}`, 'Za korensko odvisnost.'],
        [R`n=1:\quad a=k,\quad s=\tfrac12kt^2`, 'Preverba: pri \\(v=kt\\) je pospešek konstanten in dobimo znano formulo z \\(v_0=0\\).']
      ] }
  ],
  napake: [
    'Formule za \\(a=\\) konst. uporabiš, ko pospešek ni konstanten (npr. \\(v=k\\sqrt t\\)). Takrat odvajaj in integriraj.',
    'Predznak: če je pozitivna smer navzgor, je \\(a=-g\\), ne \\(+g\\). Pri zaviranju imata \\(v\\) in \\(a\\) nasprotna predznaka.',
    'Hitrost v km/h pozabiš pretvoriti v m/s (deli s 3,6).',
    'Premik ni isto kot prevožena pot: ko hitrost spremeni predznak, ti \\(s=v_0t+\\tfrac12at^2\\) da premik, pot pa moraš sešteti po delih.'
  ],
  formular: R`\(v=\tfrac{ds}{dt},\ a=\tfrac{dv}{dt},\ s=\int v\,dt\)<br>
\(a=\)konst.: \(v=v_0+at\) (ni \(s\)), \(s=v_0t+\tfrac12at^2\) (ni \(v\)), \(v^2=v_0^2+2as\) (ni \(t\)), \(s=\tfrac{v_0+v}{2}t\) (ni \(a\))<br>
pad: \(t_p=\sqrt{2h/g},\ v=\sqrt{2gh}\) · navzgor (\(a=-g\)): \(t_{vrh}=v_0/g,\ h_{max}=v_0^2/2g\)<br>
vodoravni met: \(x=v_0t,\ y=h-\tfrac12gt^2,\ D=v_0\sqrt{2h/g},\ v=\sqrt{v_0^2+2gh}\)<br>
km/h ÷ 3,6 = m/s · \(g=9{,}81\,\mathrm{m/s^2}\)`,
  izpit: [
    'Hitrost podana kot funkcija časa, npr. \\(v(t)=k\\,t^{1/2}\\) – izračunaj pospešek (odvod) ali pot (integral).',
    'Zaviranje na znani poti (iskanje pojemka ali začetne hitrosti).',
    'Telo prevozi zadnjih 20 m v 1 s – zveza med dvema trenutkoma pri enakomerno pospešenem gibanju.',
    'Prosti pad med dvema višinama (npr. čas, ki ga telo porabi mimo okna).',
    'Vodoravni met s stolpa: čas padca, domet, hitrost in kot ob tleh.'
  ]
});
})();
