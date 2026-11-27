/* Ink-wash ripple on click: one faint, slightly irregular ring spreads like a drop on a still pond.
   Idea from ReactBits "Ripple Distortion", rebuilt in canvas 2D (no WebGL, no library).
   Decoration only: pointer-events none, off with prefers-reduced-motion, idle when no ripple runs. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas');
  cv.className = 'ink-ripple';
  cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  const ctx = cv.getContext('2d');
  const ripples = [];
  let dpr = 1, raf = 0;

  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  };
  size();
  addEventListener('resize', size);

  const SPREAD = 2800, LIFE = 1500;                   // ms: ring widens slowly, but is gone sooner
  const easeOut = t => 1 - Math.pow(1 - t, 3);

  // one soft, wobbly ring; wobble comes from a few fixed sine phases per ripple
  function ring(r, x, y, ph, width, alpha, rgb) {
    const g = ctx.createRadialGradient(x, y, Math.max(0, r - width), x, y, r + width);
    g.addColorStop(0, `rgba(${rgb},0)`);
    g.addColorStop(.5, `rgba(${rgb},${alpha})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) {
      const a = i / 64 * Math.PI * 2;
      const k = 1 + .025 * Math.sin(a * 3 + ph[0]) + .015 * Math.sin(a * 5 + ph[1]);
      const R = (r + width) * k;
      ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * R, y + Math.sin(a) * R);
    }
    ctx.fill();
  }

  function frame(now) {
    ctx.clearRect(0, 0, cv.width, cv.height);
    const light = document.documentElement.dataset.theme === 'light';
    const rgb = light ? '42,29,24' : '251,232,207';   // ink on paper, mist on red
    const peak = light ? .10 : .09;
    for (let i = ripples.length - 1; i >= 0; i--) {
      const p = ripples[i], ms = now - p.t0, t = ms / LIFE;
      if (t >= 1) { ripples.splice(i, 1); continue; }
      const e = easeOut(ms / SPREAD);
      ring(p.max * dpr * e, p.x * dpr, p.y * dpr, p.ph, 7 * dpr + 10 * dpr * e, peak * Math.pow(1 - t, 2.2), rgb);
    }
    raf = ripples.length ? requestAnimationFrame(frame) : 0;
    if (!raf) ctx.clearRect(0, 0, cv.width, cv.height);
  }

  addEventListener('pointerdown', e => {
    if (e.button !== 0 || ripples.length > 3) return;
    const rnd = () => Math.random() * 6.3;
    ripples.push({ x: e.clientX, y: e.clientY, t0: performance.now(),
      max: Math.min(170, Math.max(110, innerWidth * .11)), ph: [rnd(), rnd()] });
    if (!raf) raf = requestAnimationFrame(frame);
  }, { passive: true });
})();
