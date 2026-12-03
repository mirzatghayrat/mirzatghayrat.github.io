// The Arcade's side of the way between the two versions (src/scripts/poison.ts has the classic side). Loaded before
// three.js, so the arrival starts as soon as the page is parsed.
/* ---------- the way in and the way back (with src/scripts/poison.ts on the classic pages) ---------- */
// Arriving poisoned, the page comes in on the classic side's glitch and settles; the cure goes back to the page the
// visitor came from in the same glitch, in the classic site's mint. The choice is kept (localStorage aralem.version).
(() => {
  const ORANGE = '#ff4d2e', VOID = '#070809', MINT = '#8df0c6';
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (_) {} return null; };
  const ls = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // glitch: hairline noise over everything (1–3 device pixels: the finer, the sharper), from one density to another
  function glitch({ ms, from, to, palette, done }) {
    const c = document.createElement('canvas'); c.className = 'pfx'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr); c.width = W; c.height = H;
    const g = c.getContext('2d'); const t0 = performance.now();
    const tick = (now) => { const u = Math.min(1, (now - t0) / ms), d = from + (to - from) * u; g.clearRect(0, 0, W, H);
      if (d > .82) { g.globalAlpha = Math.min(1, (d - .82) / .15); g.fillStyle = VOID; g.fillRect(0, 0, W, H); }
      // clusters of hairlines, broken into slipping dashes, a colour change partway now and then, the odd vertical tick
      const pick = () => palette[Math.floor(Math.random() * palette.length)];
      for (let k = 0, n = Math.round(d * 120); k < n; k++) {
        const cy = Math.random() * H, spread = (3 + Math.random() * 34) * dpr, count = 2 + Math.floor(Math.random() ** 2 * 12), x0 = -Math.random() * W * .3, len = W * (.15 + Math.random() * .95), base = pick();
        for (let j = 0; j < count; j++) { const r = Math.random(), h = r < .82 ? 1 : r < .96 ? 2 : 3, y = Math.floor(cy + (Math.random() - .5) * 2 * spread);
          let x = x0 + (Math.random() - .5) * 80 * dpr; const segs = 1 + Math.floor(Math.random() ** 2 * 5), total = len * (.4 + Math.random() * .8);
          for (let s = 0; s < segs; s++) { const w = total / segs * (.3 + Math.random() * 1.1); g.globalAlpha = .35 + Math.random() * .65; g.fillStyle = Math.random() < .22 ? pick() : base; g.fillRect(Math.floor(x), y, Math.max(1, Math.floor(w)), h); x += w + Math.random() * 46 * dpr + (Math.random() - .5) * 30 * dpr; } }
        if (Math.random() < .1) { g.globalAlpha = .7; g.fillStyle = base; g.fillRect(Math.floor(Math.random() * W), Math.floor(cy - spread), 1, Math.floor(8 * dpr + Math.random() * 70 * dpr)); }
      }
      g.globalAlpha = 1; if (u < 1) requestAnimationFrame(tick); else { if (to === 0) c.remove(); done && done(); } };
    requestAnimationFrame(tick);
  }
  // the page's pieces out of place, each on its own, calming down until they rest (the classic side's shatter, settling)
  function settle(ms) {
    const els = [...document.querySelectorAll('h1, h2, h3, p, li, button, img, canvas, .chip, .cab, .facts > div, #hd > *, #mega')].filter((e) => {
      const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && !e.closest('.pfx, #cure, #infected, .pop'); }).slice(0, 160);
    const t0 = performance.now();
    const step = () => { const k = (performance.now() - t0) / ms;
      if (k >= 1) { els.forEach((e) => { e.style.transform = ''; e.style.clipPath = ''; }); return; }
      const amp = Math.pow(1 - k, 1.6), calm = Math.random() < .13;
      for (const e of els) { if (calm || Math.random() < .42 + k * .4) { e.style.transform = ''; e.style.clipPath = ''; continue; }
        const dx = (Math.random() - .5) * 150 * amp * (Math.random() < .18 ? 2.4 : 1), dy = Math.random() < .16 ? (Math.random() - .5) * 26 * amp : 0;
        e.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` + (Math.random() < .14 ? ` skewX(${((Math.random() - .5) * 26 * amp).toFixed(1)}deg)` : '');
        const top = Math.random() * 70, bottom = Math.random() * (92 - top); e.style.clipPath = Math.random() < .62 ? `inset(${top.toFixed(0)}% 0 ${bottom.toFixed(0)}% 0)` : ''; }
      setTimeout(step, 32 + Math.random() * 118); };
    step();
  }
  const GLYPHS = '▓▒░█<>/\\|#%&*01ΞΔ+=';
  function decode(ms, delay) {
    const nodes = []; const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement; if (!el || !n.data.trim() || el.closest('script, style, canvas, #cure, #infected, .pfx')) continue;
      const r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      nodes.push({ n, text: n.data, seed: [...n.data].map(() => Math.random()) }); if (nodes.length > 400) break;
    }
    const paint = (u) => { for (const o of nodes) { const ch = [...o.text]; let out = ''; for (let i = 0; i < ch.length; i++) out += ch[i].trim() && o.seed[i] > u ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)] : ch[i]; o.n.data = out; } };
    paint(0); const t0 = performance.now() + delay;
    const tick = (now) => { const u = Math.max(0, Math.min(1, (now - t0) / ms)); paint(u); if (u < 1) requestAnimationFrame(tick); else nodes.forEach((o) => (o.n.data = o.text)); };
    requestAnimationFrame(tick);
  }
  // the cure: a button that is always there, and the "Classic site" links do the same
  let from = ss('aralem.from') || '/';
  const cure = document.createElement('a'); cure.id = 'cure'; cure.href = from;
  cure.innerHTML = '<i aria-hidden="true"></i>Cure<small>back to the classic site</small>';
  cure.setAttribute('aria-label', 'Cure: back to the classic site');
  document.body.appendChild(cure);
  const back = (e) => {
    const a = e.currentTarget; if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault();
    ls('aralem.version', 'classic');
    const r = a.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    if (still) return void (location.href = from);
    ss('aralem.arrive', JSON.stringify({ k: 'cure', x: x / innerWidth, y: y / innerHeight, t: Date.now() }));
    glitch({ ms: 380, from: .15, to: 1, palette: [MINT, '#ffffff', VOID, VOID], done: () => (location.href = from) });
  };
  [cure, ...document.querySelectorAll('#hd nav a.cls, footer a[href="/"]')].forEach((a) => a.addEventListener('click', back));
  // arriving poisoned
  let a = null; try { a = JSON.parse(ss('aralem.arrive') || 'null'); } catch (_) {}
  if (a && a.k === 'poison' && Date.now() - a.t < 15000) {
    ss('aralem.arrive', null);
    if (a.from) { from = a.from; ss('aralem.from', from); cure.href = from; }
    ls('aralem.version', 'arcade');
    document.documentElement.classList.remove('arriving');
    if (still) return;
    const tag = document.createElement('div'); tag.id = 'infected'; tag.textContent = 'Infected · same content, now you play it'; document.body.appendChild(tag);
    // it comes in on the same glitch: the hairlines thin out while the page settles out of a hard colour split and torn
    // slices, and its words decode
    decode(800, 150);
    settle(1000);
    document.documentElement.classList.add('decoding');
    setTimeout(() => document.documentElement.classList.remove('decoding'), 1150);
    glitch({ ms: 620, from: 1, to: 0, palette: [ORANGE, '#00e5ff', '#ffffff', VOID, VOID], done: () => {
      tag.classList.add('on'); cure.classList.add('pulse'); setTimeout(() => tag.classList.remove('on'), 3200); setTimeout(() => tag.remove(), 4000); } });
  } else document.documentElement.classList.remove('arriving');
})();
