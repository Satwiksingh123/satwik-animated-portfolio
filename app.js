/* Boy par click -> ice cream seedha screen par aake chipak jata hai */
(() => {
  const hero   = document.querySelector('.hero');
  const kid    = document.querySelector('.kid');
  const hit    = document.querySelector('.boy-hit');
  const tpl    = document.getElementById('tpl-cone');
  if (!hero || !kid || !hit || !tpl) return;

  const SVG_NS   = 'http://www.w3.org/2000/svg';
  const MAX_SPLATS = 6;
  const reduced  = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* boy-cat.png ke andar ice cream kahan hai (sprite 260x286 ka fraction) */
  const HAND_X = 180 / 260;
  const HAND_Y = 105 / 286;

  let busy = false;
  const splats = [];

  const rand = (a, b) => a + Math.random() * (b - a);

  const P  = (cx, cy, a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const fx = p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

  /* beech ka gol-mol blob — halka sa uneven, patthar jaisa nahi */
  function blobPath(cx, cy, base) {
    const n = 26, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      pts.push(P(cx, cy, a, base * rand(0.9, 1.1)));
    }
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let d = 'M' + fx(mid(pts[n - 1], pts[0]));
    for (let i = 0; i < n; i++) d += ` Q${fx(pts[i])} ${fx(mid(pts[i], pts[(i + 1) % n]))}`;
    return d + 'Z';
  }

  /* splat ki nukili baahein — yahi se "chipka hua" feel aata hai */
  function armPath(cx, cy, base, a, len, halfW) {
    const A  = P(cx, cy, a - halfW, base * 0.92);
    const B  = P(cx, cy, a + halfW, base * 0.92);
    const T  = P(cx, cy, a, base * len);
    const cA = P(cx, cy, a - halfW * 0.62, base * len * 0.86);
    const cB = P(cx, cy, a + halfW * 0.62, base * len * 0.86);
    return `M${fx(A)} Q${fx(cA)} ${fx(T)} Q${fx(cB)} ${fx(B)} Z`;
  }

  function el(name, attrs) {
    const n = document.createElementNS(SVG_NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  function makeSplat(x, y) {
    const wrap = document.createElement('div');
    wrap.className = 'splat';
    wrap.style.left = x + 'px';
    wrap.style.top  = y + 'px';

    const svg  = el('svg', { viewBox: '0 0 200 200' });
    const g    = el('g', { filter: 'url(#wobble)' });
    const base = 52, cx = 100, cy = 98;

    /* drips sabse peeche — body inke sire dhak leti hai, to jod nahi dikhta */
    for (let i = 0; i < 3; i++) {
      const dx = cx - 32 + i * 30 + rand(-7, 7);
      g.appendChild(el('path', {
        class: 'sp-drip',
        d: `M${dx} ${cy + 18} v42 a8.5 8.5 0 0 0 17 0 v-42 z`
      }));
    }

    /* chaudi lobes — nukile spike nahi, cream ke chhinte */
    const armCount = 5 + Math.floor(rand(0, 3));
    const start = rand(0, Math.PI * 2);
    for (let i = 0; i < armCount; i++) {
      const a = start + (i / armCount) * Math.PI * 2 + rand(-0.2, 0.2);
      const len = rand(1.2, 1.55);
      g.appendChild(el('path', { class: 'sp-body', d: armPath(cx, cy, base, a, len, rand(0.32, 0.5)) }));
      /* kuch lobes ke aage chhoti boond */
      if (Math.random() < 0.6) {
        const t = P(cx, cy, a + rand(-0.12, 0.12), base * (len + rand(0.25, 0.5)));
        g.appendChild(el('circle', { class: 'sp-drop', cx: t[0].toFixed(1), cy: t[1].toFixed(1), r: rand(3, 7).toFixed(1) }));
      }
    }

    g.appendChild(el('path', { class: 'sp-body', d: blobPath(cx, cy, base) }));

    /* cone kinare par adha ghusa hua */
    const ca = rand(0.6, 2.5);
    const cp = P(cx, cy, ca, base * 0.88);
    const cg = el('g', { transform: `translate(${cp[0].toFixed(1)} ${cp[1].toFixed(1)}) rotate(${(ca * 180 / Math.PI - 90).toFixed(0)})` });
    cg.appendChild(el('path', { class: 'sp-cone', d: 'M-12 -15 L12 -15 L3 22 Q0 27 -3 22 Z' }));
    cg.appendChild(el('path', { class: 'sp-cone-line', d: 'M-8 -5 L8 -5 M-6 4 L6 4 M-4 13 L4 13' }));
    g.appendChild(cg);

    /* geeli cream ki chamak */
    g.appendChild(el('path', {
      class: 'sp-shine',
      d: `M${cx - 30} ${cy - 16} q13 -14 29 -9`
    }));

    svg.appendChild(g);
    wrap.appendChild(svg);

    wrap.addEventListener('click', () => {
      wrap.classList.add('wipe');
      wrap.addEventListener('animationend', () => wrap.remove(), { once: true });
      const i = splats.indexOf(wrap);
      if (i > -1) splats.splice(i, 1);
    });

    document.body.appendChild(wrap);
    splats.push(wrap);
    while (splats.length > MAX_SPLATS) splats.shift().remove();
  }

  function throwCone() {
    if (busy) return;
    busy = true;

    const r  = kid.getBoundingClientRect();
    const sx = r.left + r.width  * HAND_X;
    const sy = r.top  + r.height * HAND_Y;

    /* screen ke beech ke aas-paas, har baar thoda alag */
    const tx = innerWidth  / 2 + rand(-innerWidth  * 0.14, innerWidth  * 0.14);
    const ty = innerHeight / 2 + rand(-innerHeight * 0.12, innerHeight * 0.10);

    const node = tpl.content.firstElementChild.cloneNode(true);
    node.style.left = sx + 'px';
    node.style.top  = sy + 'px';
    document.body.appendChild(node);

    const dur = reduced ? 120 : 620;
    const anim = node.animate([
      { transform: 'translate(0px,0px) scale(.5) rotate(0deg)' },
      { transform: `translate(${(tx - sx) * 0.55}px, ${(ty - sy) * 0.35 - 60}px) scale(1.6) rotate(140deg)`,
        offset: 0.45 },
      /* end scale splat ki width se match karta hai, taki impact par size na kude */
      { transform: `translate(${tx - sx}px, ${ty - sy}px) scale(6) rotate(320deg)` }
    ], { duration: dur, easing: 'cubic-bezier(.5,0,.85,.35)', fill: 'forwards' });

    anim.finished.then(() => {
      node.remove();
      makeSplat(tx, ty);
      if (!reduced) {
        hero.classList.add('shake');
        setTimeout(() => hero.classList.remove('shake'), 320);
      }
      busy = false;
    });
  }

  hit.addEventListener('click', throwCone);
})();
