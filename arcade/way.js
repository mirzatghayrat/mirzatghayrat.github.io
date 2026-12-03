// The Arcade's side of the way between the two versions (src/scripts/poison.ts has the classic side). Loaded before
// three.js, so the arrival starts as soon as the page is parsed.
// Arriving poisoned, the page comes in on the classic side's glitch: the noise thins out while the page assembles in
// no order (each piece flickers in on its own, the name letter by letter) and its words decode. The cure (a button in the
// header, always there) goes back to the page the visitor came from in the same glitch, in the classic site's mint. The
// choice is kept (localStorage aralem.version).
(() => {
  const ORANGE = '#ff4d2e', VOID = '#070809', MINT = '#8df0c6', CYAN = '#00e5ff';
  const root = document.documentElement;
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (_) {} return null; };
  const ls = (k, v) => { try { localStorage.setItem(k, v); } catch (_) {} };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the other old faults mixed into the hairlines (as in poison.ts): a VHS tracking band, datamosh runs, interlace, smears
  function retro(g, W, H, dpr, d, t, band, pick) {
    g.globalAlpha = .1 + .12 * d; g.fillStyle = '#000';
    for (let y = (Math.floor(t / 40) % 2) * 2; y < H; y += 4) g.fillRect(0, y, W, 2);
    const bh = band.h * dpr, by = ((band.y * H + (t / 1000) * band.speed * H) % (H + bh)) - bh;
    if (d > .08) {
      g.globalAlpha = .22; g.fillStyle = '#000'; g.fillRect(0, by, W, bh);
      for (let k = 0, n = Math.round(60 + 160 * d); k < n; k++) { g.globalAlpha = .3 + Math.random() * .6; g.fillStyle = Math.random() < .7 ? '#e9e7e2' : pick(); g.fillRect(Math.random() * W, by + Math.random() * bh, 1 + Math.random() * 3 * dpr, 1); }
      for (let k = 0; k < 4; k++) { g.globalAlpha = .5; g.fillStyle = pick(); g.fillRect(Math.random() * W * .4, by + Math.random() * bh, W * (.2 + Math.random() * .6), 1); }
    }
    for (let k = 0, n = Math.round(d * 18); k < n; k++) {
      const sz = Math.round((5 + Math.random() * 12) * dpr), x0 = Math.floor(Math.random() * W / sz) * sz, y0 = Math.floor(Math.random() * H / sz) * sz, run = 1 + Math.floor(Math.random() * 6), col = pick();
      for (let j = 0; j < run; j++) { g.globalAlpha = .45 + Math.random() * .45; g.fillStyle = Math.random() < .8 ? col : pick(); g.fillRect(x0 + j * sz, y0 + (Math.random() < .2 ? sz : 0), sz, sz); }
    }
    for (let k = 0, n = Math.round(1 + d * 5); k < n; k++) {
      const y = Math.floor(Math.random() * H), x = Math.random() * W * .5, len = W * (.15 + Math.random() * .45), gr = g.createLinearGradient(x, 0, x + len, 0);
      gr.addColorStop(0, pick()); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = .55; g.fillStyle = gr; g.fillRect(x, y, len, Math.random() < .7 ? 1 : 2);
    }
  }
  // glitch: hairline noise over everything (1–3 device pixels: the finer, the sharper), from one density to another
  function glitch({ ms, from, to, palette, done }) {
    const c = document.createElement('canvas'); c.className = 'pfx'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    const dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr); c.width = W; c.height = H;
    const g = c.getContext('2d'), t0 = performance.now(), band = { y: Math.random(), speed: .6 + Math.random() * .9, h: 26 + Math.random() * 60 };
    const pick = () => palette[Math.floor(Math.random() * palette.length)];
    const tick = (now) => { const u = Math.min(1, (now - t0) / ms), d = from + (to - from) * u; g.clearRect(0, 0, W, H);
      if (d > .82) { g.globalAlpha = Math.min(1, (d - .82) / .15); g.fillStyle = VOID; g.fillRect(0, 0, W, H); }
      for (let k = 0, n = Math.round(d * 120); k < n; k++) {
        const cy = Math.random() * H, spread = (3 + Math.random() * 34) * dpr, count = 2 + Math.floor(Math.random() ** 2 * 12), x0 = -Math.random() * W * .3, len = W * (.15 + Math.random() * .95), base = pick();
        for (let j = 0; j < count; j++) { const r = Math.random(), h = r < .82 ? 1 : r < .96 ? 2 : 3, y = Math.floor(cy + (Math.random() - .5) * 2 * spread);
          let x = x0 + (Math.random() - .5) * 80 * dpr; const segs = 1 + Math.floor(Math.random() ** 2 * 5), total = len * (.4 + Math.random() * .8);
          for (let s = 0; s < segs; s++) { const w = total / segs * (.3 + Math.random() * 1.1); g.globalAlpha = .35 + Math.random() * .65; g.fillStyle = Math.random() < .22 ? pick() : base; g.fillRect(Math.floor(x), y, Math.max(1, Math.floor(w)), h); x += w + Math.random() * 46 * dpr + (Math.random() - .5) * 30 * dpr; } }
        if (Math.random() < .1) { g.globalAlpha = .7; g.fillStyle = base; g.fillRect(Math.floor(Math.random() * W), Math.floor(cy - spread), 1, Math.floor(8 * dpr + Math.random() * 70 * dpr)); }
      }
      retro(g, W, H, dpr, d, now - t0, band, pick);
      g.globalAlpha = 1; if (u < 1) requestAnimationFrame(tick); else { if (to === 0) c.remove(); done && done(); } };
    requestAnimationFrame(tick);
  }
  const GLYPHS = '▓▒░█<>/\\|#%&*01ΞΔ+=';
  // the words on screen start as glyphs and settle letter by letter (a glitchy 20 fps: each change re-lays the page out)
  function decode(ms, delay) {
    const nodes = []; const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement; if (!el || !n.data.trim() || el.closest('script, style, canvas, #cure, #infected, .pfx')) continue;
      const r = el.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      nodes.push({ n, text: n.data, seed: [...n.data].map(() => Math.random()) }); if (nodes.length > 220) break;
    }
    const paint = (u) => { for (const o of nodes) { const ch = [...o.text]; let out = ''; for (let i = 0; i < ch.length; i++) out += ch[i].trim() && o.seed[i] > u ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)] : ch[i]; o.n.data = out; } };
    paint(0); const t0 = performance.now() + delay; let last = 0;
    const tick = (now) => { if (now - last < 48) { requestAnimationFrame(tick); return; } last = now;
      const u = Math.max(0, Math.min(1, (now - t0) / ms)); paint(u); if (u < 1) requestAnimationFrame(tick); else nodes.forEach((o) => (o.n.data = o.text)); };
    requestAnimationFrame(tick);
  }
  // the page assembles in no order: every piece on screen starts hidden and flickers in at a moment of its own (on, off,
  // on again, a strip of itself and off to one side first), then rests; all of it within ms
  function assemble(ms) {
    const els = [...document.querySelectorAll('#hd > *, #hero .copy > *, #hero .facts > *, #hero .cab, #hero .ring-lab, h1, h2, p, li, .chip, canvas:not(.pfx)')]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && !e.closest('.pfx, #infected, .pop'); })
      .filter((e, i, all) => !all.some((o) => o !== e && o.contains(e))).slice(0, 70);
    els.forEach((e) => { e.style.opacity = '0'; });
    for (const e of els) {
      const at = Math.random() * ms * .78, dx = (Math.random() - .5) * 60, top = Math.random() * 60, bottom = Math.random() * (90 - top);
      const set = (o, x, clip) => { e.style.opacity = o; e.style.transform = x ? `translateX(${x}px)` : ''; e.style.clipPath = clip; };
      setTimeout(() => set('1', dx, `inset(${top.toFixed(0)}% 0 ${bottom.toFixed(0)}% 0)`), at);
      setTimeout(() => set('0', 0, ''), at + 45);
      setTimeout(() => set('1', -dx * .4, Math.random() < .5 ? `inset(0 0 ${(bottom * .5).toFixed(0)}% 0)` : ''), at + 95);
      setTimeout(() => set('', 0, ''), at + 170 + Math.random() * 90);
    }
    // the big name, letter by letter in no order (its own rise, with a random start for each letter)
    addEventListener('DOMContentLoaded', () => document.querySelectorAll('#mega span').forEach((s) => { s.style.transitionDelay = `${Math.round(80 + Math.random() * ms * .8)}ms`; s.style.transitionDuration = '.42s'; }), { once: true });
  }

  // the cure: in the header, always there (phones too), never over the page's own words; the footer's link does the same
  let from = ss('aralem.from') || '/';
  const cure = document.createElement('a'); cure.id = 'cure'; cure.href = from;
  cure.innerHTML = '<i aria-hidden="true"></i><b>Cure</b><small>back to classic</small>';
  cure.setAttribute('aria-label', 'Cure: back to the classic site');
  const hd = document.getElementById('hd'), arcb = document.getElementById('arcb');
  if (hd) hd.insertBefore(cure, arcb || null); else document.body.appendChild(cure);
  let leaving = false;
  addEventListener('pagehide', () => { leaving = true; });
  // Back or Forward can bring this page back from the cache under the cure's noise: it reloads clean
  addEventListener('pageshow', (e) => { leaving = false; if (e.persisted && document.querySelector('.pfx')) location.reload(); });
  const back = (e) => {
    const a = e.currentTarget; if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault();
    ls('aralem.version', 'classic');
    const r = a.getBoundingClientRect(), x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    if (still) return void (location.href = from);
    ss('aralem.arrive', JSON.stringify({ k: 'cure', x: x / innerWidth, y: y / innerHeight, t: Date.now() }));
    glitch({ ms: 380, from: .15, to: 1, palette: [MINT, '#ffffff', VOID, VOID], done: () => { location.href = from; setTimeout(() => { if (!leaving) location.reload(); }, 9000); } });
  };
  [cure, ...document.querySelectorAll('footer a[href="/"]')].forEach((a) => a.addEventListener('click', back));

  // arriving poisoned
  let a = null; try { a = JSON.parse(ss('aralem.arrive') || 'null'); } catch (_) {}
  if (a && a.k === 'poison' && Date.now() - a.t < 15000) {
    ss('aralem.arrive', null);
    if (a.from) { from = a.from; ss('aralem.from', from); cure.href = from; }
    ls('aralem.version', 'arcade');
    if (still) { root.classList.remove('arriving'); return; }
    assemble(900);
    root.classList.remove('arriving');
    const tag = document.createElement('div'); tag.id = 'infected'; tag.textContent = 'Infected · same content, now you play it'; document.body.appendChild(tag);
    decode(760, 120);
    root.classList.add('decoding');
    setTimeout(() => root.classList.remove('decoding'), 1000);
    glitch({ ms: 560, from: 1, to: 0, palette: [ORANGE, CYAN, '#ffffff', VOID, VOID], done: () => {
      tag.classList.add('on'); cure.classList.add('pulse'); setTimeout(() => tag.classList.remove('on'), 3200); setTimeout(() => tag.remove(), 4000); } });
  } else root.classList.remove('arriving');
})();
