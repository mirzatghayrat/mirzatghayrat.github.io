// The Arcade (/arcade/): the ring, the pop-ups and the three games. Its content is the JSON in #data, built by
// src/pages/arcade/index.astro from the site's own data.
(() => {
const D = JSON.parse(document.getElementById('data').textContent);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, TOUCH = matchMedia('(hover: none)').matches;
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PR = D.projects, P = Object.fromEntries(PR.map((p) => [p.id, p]));
const OUT = new Set(['arslan', 'hundred-masks', 'unmapped']);
const short = (s) => s.split(' · ')[0];
const pageOf = (p) => p.id === 'arslan' ? 'https://github.com/mirzatghayrat/arslan' : (p.links.store || `/projects/${p.id}/`);
const SHOTS = { 'hundred-masks': ['01', '02', '03'], unmapped: ['01', '03'], nume: ['01', '02', '03'], lull: ['01', '02', '03'], worldline: ['01', '02'], linguajourney: ['01', '02', '03'], cairn: ['01', '02'], still: ['01', '02', '03'], murmur: ['01', '02', '03'], honeyledger: ['01', '02', '03'], bower: ['01', '02'], financeapp: ['01'], arslan: ['mac-work', 'island'], indexwise: ['01'] };
const WIDE = (id) => id === 'unmapped' || id === 'arslan' || id === 'indexwise';
const shot = (id, n) => `/screens/${id}/${n}.webp`;
const icon = (p) => p.icon || null;
const imgs = {}; for (const p of PR) if (icon(p)) { const im = new Image(); im.src = icon(p); imgs[p.id] = im; }
const avatar = new Image(); avatar.src = '/space/aralem-avatar.webp';
const ICONED = PR.filter((p) => p.icon);

const hd = $('#hd');
addEventListener('scroll', () => hd.classList.toggle('solid', scrollY > 40), { passive: true });
const tick = () => { $('#clock').textContent = new Date(Date.now() + 8 * 3600e3).toISOString().slice(11, 19) + ' UTC+8'; }; tick(); setInterval(tick, 1000);
const cur = $('#cur');
addEventListener('pointermove', (e) => { cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; });
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.classList.add('in'); }), { threshold: .15 });
$$('.reveal').forEach((el) => io.observe(el)); io.observe($('#strip'));
const markNav = (id) => { $('#where').textContent = `reading · ${id === 'hero' ? 'intro' : id}`; $$('#hd nav a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + id)); };
$$('main > section').forEach((s) => new IntersectionObserver(([e]) => { if (e.isIntersecting) markNav(s.id); }, { threshold: .35 }).observe(s));

/* ---------- hero: a ring of the app icons ---------- */
const canvas = $('#gl');
try {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x070809); scene.fog = new THREE.Fog(0x070809, 14, 34);
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 120);
  const ring = new THREE.Group(); scene.add(ring);
  const VS = `uniform float uHover; varying vec2 vUv; varying float vFace;
  void main(){ vUv = uv; vec3 p = position; p.z += (1. - length(uv - .5) * 1.6) * uHover * .25;
    vec4 mv = modelViewMatrix * vec4(p, 1.0); vFace = dot(normalize(normalMatrix * vec3(0., 0., 1.)), -mv.xyz); gl_Position = projectionMatrix * mv; }`;
  const FS = `uniform sampler2D uTex; uniform float uHover; uniform float uA; uniform float uT; varying vec2 vUv; varying float vFace;
  float rb(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
  void main(){ vec2 uv = vFace >= 0. ? vUv : vec2(1. - vUv.x, vUv.y); float d = rb(vUv - .5, vec2(.5), .225); if (d > 0.) discard;
    float sh = uHover * .008; vec3 c = vec3(texture2D(uTex, uv + vec2(sh, 0.)).r, texture2D(uTex, uv).g, texture2D(uTex, uv - vec2(sh, 0.)).b);
    float edge = smoothstep(-.02, 0., d); c = mix(c, vec3(1.), edge * .18); c += vec3(1., .3, .18) * edge * uHover * .7;
    c += smoothstep(0., .5, uv.y - uv.x * .35 - .35 + sin(uT * .6) * .12) * .07;
    if (vFace < 0.) c *= .45; gl_FragColor = vec4(c, uA); }`;
  const loader = new THREE.TextureLoader(), meshes = [], N = ICONED.length, LAPS = 2;
  for (let k = 0; k < N * LAPS; k++) {
    const p = ICONED[(k * 5) % N], mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, side: THREE.DoubleSide, uniforms: { uTex: { value: null }, uHover: { value: 0 }, uA: { value: 0 }, uT: { value: 0 } } });
    loader.load(icon(p), (t) => { t.anisotropy = 4; mat.uniforms.uTex.value = t; });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55, 10, 10), mat), a = k / (N * LAPS) * Math.PI * 2, r = 6.6, row = k % 2;
    m.position.set(Math.sin(a) * r, row ? 1.05 : -1.05, Math.cos(a) * r); m.lookAt(0, m.position.y, 0); m.rotateY(Math.PI);
    m.userData = { p, h: 0, born: k * .03, bob: Math.random() * 6, y0: row ? 1.05 : -1.05 }; ring.add(m); meshes.push(m);
  }
  let yaw = 0, yawGoal = 0, drag = null, moved = 0, hovered = null, mx = 0, my = 0, visible = true; const t0 = performance.now();
  const ray = new THREE.Raycaster(), mp = new THREE.Vector2(-9, -9), hlab = $('#hlab');
  const resize = () => { const r = canvas.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.fov = r.width < 860 ? 56 : 34; camera.updateProjectionMatrix(); };
  addEventListener('resize', resize); resize();
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: yawGoal }; moved = 0; const r = canvas.getBoundingClientRect(); mp.set(((e.clientX - r.left) / r.width - .5) * 2, -((e.clientY - r.top) / r.height - .5) * 2); });
  addEventListener('pointerup', () => { if (drag && moved < 6) { ray.setFromCamera(mp, camera); const h = hovered || (ray.intersectObjects(meshes, false)[0] || {}).object; if (h) openDet(h.userData.p.id); } drag = null; });
  canvas.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; mp.set(mx * 2, -my * 2);
    hlab.style.left = e.clientX - r.left + 'px'; hlab.style.top = e.clientY - r.top + 'px'; if (drag) { moved = Math.max(moved, Math.abs(e.clientX - drag.x)); yawGoal = drag.y + (e.clientX - drag.x) * .005; } });
  canvas.addEventListener('pointerleave', () => { mp.set(-9, -9); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
  let last = performance.now(), fN = 0, fT = 0;
  const frame = (now) => { requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000); last = now; fT += dt; fN++; if (fT > .5) { $('#fps').textContent = Math.round(fN / fT); fN = fT = 0; }
    if (!visible) return; const t = (now - t0) / 1000;
    if (!drag && !RM && !hovered) yawGoal += dt * .08; yaw += (yawGoal - yaw) * .07; ring.rotation.y = yaw;
    const wide = canvas.clientWidth >= 860;
    ring.position.x = wide ? (innerWidth < 1360 ? 8.8 : 7.4) : 0; camera.position.set(wide ? 3.2 + mx * 1.2 : mx, 2.4 - my * 1.1, wide ? 16 : 19); camera.lookAt(wide ? 3.6 : 0, wide ? .3 : -4.2, 0);
    let hit = null; if (!TOUCH && !drag) { ray.setFromCamera(mp, camera); const hs = ray.intersectObjects(meshes, false); hit = hs.length ? hs[0].object : null; }
    if (hit !== hovered) { hovered = hit; cur.classList.toggle('big', !!hit); if (hit) { const p = hit.userData.p; $('b', hlab).textContent = p.name; $('span', hlab).textContent = `${short(p.stage)} · ${p.cat}`; } hlab.classList.toggle('on', !!hit); }
    for (const m of meshes) { const u = m.userData; u.h += ((hovered && hovered.userData.p === u.p ? 1 : 0) - u.h) * .14; const k = Math.min(1, Math.max(0, (t - .2 - u.born) / .8));
      m.material.uniforms.uHover.value = u.h; m.material.uniforms.uA.value = k; m.material.uniforms.uT.value = t; m.scale.setScalar((.5 + .5 * k) * (1 + u.h * .14));
      if (!RM) m.position.y = u.y0 + Math.sin(t * .9 + u.bob) * .08; }
    renderer.render(scene, camera); };
  requestAnimationFrame(frame);
} catch (e) { canvas.style.background = '#070809'; }
const mega = $('#mega');
function fitMega() { mega.style.fontSize = '200px'; const w = mega.scrollWidth || 1; mega.style.fontSize = Math.min(innerWidth < 860 ? 130 : 330, 200 * (innerWidth - 48) / w) + 'px'; }
mega.innerHTML = 'Mirzat Ghayrat'.split('').map((c, i) => `<span style="transition-delay:${200 + i * 30}ms">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
fitMega(); addEventListener('resize', fitMega); document.fonts?.ready.then(fitMega);
requestAnimationFrame(() => requestAnimationFrame(() => mega.classList.add('in')));

/* ---------- pop-ups: empty space closes ---------- */
const pops = { det: $('#det'), game: $('#game'), arc: $('#arc') };
function showPop(el) { el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); document.body.style.overflow = 'hidden'; }
function hidePop(el) { el.classList.remove('on'); if (!Object.values(pops).some((p) => p.classList.contains('on'))) document.body.style.overflow = ''; }
for (const el of Object.values(pops)) el.addEventListener('pointerdown', (e) => { if (e.target === el || e.target.id === 'dstage') { if (el === pops.game) closeGame(); else if (el === pops.det) closeDet(); else hidePop(el); } });

/* ---------- work ---------- */
const cats = [['All', () => true], ['Out', (p) => OUT.has(p.id)], ['Games', (p) => p.cat === 'Games'], ['Apps', (p) => p.cat === 'Apps'], ['AI tools', (p) => p.cat === 'AI tools']];
$('#filters').innerHTML = cats.map(([n, f], i) => `<button type="button" data-f="${i}" aria-pressed="${i === 0}">${n}<small>${PR.filter(f).length}</small></button>`).join('');
$('#plist').innerHTML = PR.map((p) => `<li><button class="prow" type="button" data-id="${p.id}"><span class="ic">${icon(p) ? `<img src="${icon(p)}" alt="" loading="lazy">` : esc(p.name[0])}</span><span class="nm">${esc(p.name)}</span><span class="st"><span class="tagc${OUT.has(p.id) ? ' out' : ''}">${esc(short(p.stage))}</span><small>${esc(p.cat)} · ${esc(p.platform.split(' · ')[0])}</small></span><span class="ln">${esc(p.line)}</span><span class="ar">→</span></button></li>`).join('');
$('#filters').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const f = cats[+b.dataset.f][1]; $$('#filters button').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); $$('#plist li').forEach((li) => li.classList.toggle('hide', !f(P[$('.prow', li).dataset.id]))); });
$('#plist').addEventListener('click', (e) => { const b = e.target.closest('.prow'); if (b) openDet(b.dataset.id); });
const peek = $('#peek'), pk = { x: 0, y: 0, tx: 0, ty: 0, on: false };
$('#plist').addEventListener('mouseover', (e) => { const b = e.target.closest('.prow'); if (!b) return; const p = P[b.dataset.id], s = SHOTS[p.id];
  peek.innerHTML = s ? `<img class="${WIDE(p.id) ? 'w' : ''}" src="${shot(p.id, s[0])}" alt="">` : ''; peek.classList.toggle('on', !!s); pk.on = true; cur.classList.add('big'); });
$('#plist').addEventListener('mouseleave', () => { peek.classList.remove('on'); pk.on = false; cur.classList.remove('big'); });
addEventListener('mousemove', (e) => { pk.tx = e.clientX + 220; pk.ty = e.clientY; });
(function f() { pk.x += (pk.tx - pk.x) * .14; pk.y += (pk.ty - pk.y) * .14; if (pk.on) peek.style.cssText = `left:${pk.x}px;top:${pk.y}px`; requestAnimationFrame(f); })();

/* ---------- detail ---------- */
const dev = $('#ddev');
function openDet(id) {
  const p = P[id], s = SHOTS[id] || []; let li = 0;
  $('#dk').innerHTML = `<i>${esc(short(p.stage))}</i><span>${esc(p.cat)}</span><span>${esc(p.platform)}</span>`;
  $('#dn').innerHTML = p.name.split(' ').map((w) => `<span class="w">${w.split('').map((ch) => `<span style="transition-delay:${li++ * 28}ms">${esc(ch)}</span>`).join('')}</span>`).join(' ');
  $('#dl').textContent = p.line;
  // what it is for, the figures behind it (verified and dated), what it is made of
  $('#dg').textContent = p.goal || '';
  $('#df').innerHTML = (p.facts || []).map((f) => `<div><b>${esc(f.value)}</b><span>${esc(f.label)}</span></div>`).join('');
  $('#dm').textContent = p.facts && p.facts.length && p.asOf ? `Figures as of ${new Date(p.asOf + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : '';
  $('#ds').innerHTML = (p.stack || []).map((s) => `<span>${esc(s)}</span>`).join('');
  $('#da').innerHTML = `<a class="chip hot" href="${pageOf(p)}" target="_blank" rel="noopener">${p.links.store ? 'App Store ↗' : id === 'arslan' ? 'GitHub ↗' : 'Project page ↗'}</a>${p.links.store || id === 'arslan' ? `<a class="chip" href="/projects/${id}/">Project page ↗</a>` : ''}`;
  const show = (i) => { dev.innerHTML = s.length ? `<img class="${WIDE(id) ? 'w' : ''}" src="${shot(id, s[i])}" alt="${esc(p.name)} screenshot">` : `<div class="ph">${icon(p) ? `<img src="${icon(p)}" alt="">` : esc(p.name[0])}</div>`; $$('#dt button').forEach((b, j) => b.setAttribute('aria-pressed', String(j === i))); };
  $('#dt').innerHTML = s.length > 1 ? s.map((n, i) => `<button type="button" aria-label="Screenshot ${i + 1}"><img src="${shot(id, n)}" alt=""></button>`).join('') : '';
  $('#dt').onclick = (e) => { const b = e.target.closest('button'); if (b) show($$('#dt button').indexOf(b)); };
  show(0); showPop(pops.det); fitDet(); if (G && G.hold) G.hold(true); setTimeout(() => $('#dx').focus({ preventScroll: true }), 60);
}
// a long one-word name (UNMAPPED, WORLDLINE) must shrink to its column, never run under the screenshot
function fitDet() { const h = $('#dn'); h.style.fontSize = ''; const room = h.clientWidth; if (!room) return;
  const need = Math.max(...$$('#dn .w').map((w) => w.scrollWidth)); if (need > room) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * room / need * .97) + 'px'; }
addEventListener('resize', () => { if (pops.det.classList.contains('on')) fitDet(); });
function closeDet() { hidePop(pops.det); if (G && G.hold) G.hold(false); }
$('#dx').addEventListener('click', closeDet);
pops.det.addEventListener('pointermove', (e) => { if (RM) return; const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; dev.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 12}deg) translateZ(20px)`; });

/* ---------- the game window ---------- */
let G = null;
const GDEF = { quiz: ['Game 1 of 3 · About', 'Higher or lower?'], snake: ['Game 2 of 3 · Work', 'Snake the work'], run: ['Game 3 of 3 · Career', 'Run the career'] };
function openGame(id) { if (G) G.stop(); hidePop(pops.arc); invHide(); $('#gk').textContent = GDEF[id][0]; $('#gt').textContent = GDEF[id][1]; $('#gs').innerHTML = ''; $('#gbody').innerHTML = ''; showPop(pops.game);
  requestAnimationFrame(() => { G = { quiz: quizStart, snake: snakeStart, run: runStart }[id](); }); }
function closeGame() { if (G) G.stop(); G = null; hidePop(pops.game); $('#gbody').innerHTML = ''; }
$('#gx').addEventListener('click', closeGame);

/* ---------- Game 1: Higher or lower? ---------- */
const QZ = [
  { q: 'Years in sales and growth', g: 5, n: 9, u: 'years', d: 'Since <b>July 2017</b>, from F&amp;B supply to app retargeting.', ans: '9 years in sales' },
  { q: 'Core tests behind Unmapped 1.0', g: 100, n: 372, u: 'core tests', d: 'Unmapped 1.0 went on sale with <b>372 core tests</b> behind it, across 10 connected chapters.', ans: '372 core tests' },
  { q: 'Personal annual sales at SocialPeta', g: 1, n: 2.5, u: 'million CNY', f: (v) => v.toFixed(1) + 'M', d: 'CNY 2.5M a year, renewal and upsell at 160% of the previous period, and <b>Top Sales in Q1 2023</b>.', ans: 'CNY 2.5M a year' },
  { q: 'Personal sales in one quarter at QuestMobile', g: 3, n: 1.95, u: 'million CNY', f: (v) => v.toFixed(2) + 'M', d: 'CNY 1.95M in one quarter, and managed-account revenue <b>up 73%</b>.', ans: 'CNY 1.95M a quarter' },
  { q: 'Projects he has built with AI', g: 10, n: 17, u: 'projects', d: 'Apps, games and AI tools, each labelled for what it is: out, prototype or exploration.', ans: '17 projects' },
  { q: 'Of those, how many can you use today?', g: 5, n: 3, u: 'out today', d: '<b>Arslan</b> (open source), <b>Hundred Masks</b> and <b>Unmapped</b> (App Store, free).', ans: '3 out today' },
  { q: 'Arslan releases in its first 16 weeks', g: 40, n: 70, u: 'releases', d: 'From v0.1.0 on 26 July to <b>v0.1.64 on 18 November 2026</b>, all public on GitHub.', ans: '70 Arslan releases' },
  { q: 'Commits to Arslan', g: 5000, n: 3690, u: 'commits', f: (v) => Math.round(v).toLocaleString('en-US'), d: '3,690 commits, counted on 29 November 2026, and <b>8,466 backend tests</b> at v0.1.61.', ans: '3,690 commits' },
];
function quizStart() {
  $('#gbody').innerHTML = `<div class="gframe qzw"><div class="qz" id="qz"></div><aside class="sofar" aria-live="polite"><span class="mono">What you know so far</span><ol id="qso"></ol></aside></div><div class="ghint mono"><span>↑ higher · ↓ lower · enter next</span><span>click outside or esc to leave</span></div>`;
  const S = { i: 0, score: 0, res: [], wait: false, stopped: false }, box = $('#qz'), fmt = (r, v) => r.f ? r.f(v) : String(Math.round(v));
  const score = () => { $('#gs').innerHTML = `<b>${S.score}</b> / ${QZ.length} right`; };
  const sofar = () => { const so = $('#qso'); if (!so) return; so.innerHTML = S.res.map(({ r, ok }, i) => `<li class="${ok ? 'ok' : ''}"><i>${String(i + 1).padStart(2, '0')}</i><div><b>${esc(r.ans)}</b><span>${esc(r.q)}</span></div></li>`).join('') + (S.i < QZ.length && !S.wait ? `<li class="next"><i>${String(S.i + 1).padStart(2, '0')}</i><div><b>?</b><span>${esc(QZ[S.i].q)}</span></div></li>` : ''); };
  function round() { const r = QZ[S.i]; S.wait = false;
    box.innerHTML = `<div class="rd mono"><span>Round ${S.i + 1} of ${QZ.length}</span><span>${esc(r.u)}</span></div><div class="bar"><i style="width:${S.i / QZ.length * 100}%"></i></div>
      <p class="q">${esc(r.q)} <em>· higher or lower than</em></p><div class="vs"><span class="n" id="qn">${fmt(r, r.g)}</span><span class="unit mono">${esc(r.u)}</span></div><p class="note" id="qnote"></p><div class="verdict mono" id="qv"></div>
      <div class="ans" id="qa"><button type="button" data-a="hi">▲ Higher <kbd>↑</kbd></button><button type="button" data-a="lo">▼ Lower <kbd>↓</kbd></button></div>`;
    $('#qa').onclick = (e) => { const b = e.target.closest('button'); if (b) b.dataset.a === 'next' ? next() : answer(b.dataset.a); }; score(); sofar(); }
  function answer(a) { if (S.wait) return; S.wait = true; const r = QZ[S.i], ok = (a === 'hi') === (r.n > r.g); if (ok) S.score++; S.res.push({ r, ok });
    const el = $('#qn'), t0 = performance.now(); const step = (t) => { if (S.stopped) return; const k = Math.min(1, (t - t0) / 700), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(r, r.g + (r.n - r.g) * e); if (k < 1) requestAnimationFrame(step); else el.classList.add(ok ? 'right' : 'wrong'); };
    requestAnimationFrame(step); const v = $('#qv'); v.textContent = `${ok ? 'Right' : 'Not quite'} · it is ${r.n > r.g ? 'higher' : 'lower'}`; v.className = 'verdict mono ' + (ok ? 'right' : 'wrong');
    $('#qnote').innerHTML = r.d; $('#qa').innerHTML = `<button type="button" class="next" data-a="next">${S.i + 1 < QZ.length ? 'Next round' : 'See what you learned'} <kbd>↵</kbd></button>`; score(); sofar(); }
  function next() { S.i++; if (S.i < QZ.length) round(); else end(); }
  function end() { S.wait = true; S.i = QZ.length; $('.sofar').style.display = 'none'; box.innerHTML = `<div class="rd mono"><span>${S.score} of ${QZ.length} right</span><span>what you now know</span></div><div class="bar"><i style="width:100%"></i></div>
      <p class="q">${S.score >= 6 ? 'You know Mirzat better than most recruiters.' : S.score >= 3 ? 'Not bad. Here is the whole picture.' : 'Now you know. Here is the whole picture.'}</p>
      <ul class="learned">${S.res.map(({ r, ok }) => `<li class="${ok ? 'ok' : ''}"><b>${esc(r.ans)}</b><span>${esc(r.q)}</span></li>`).join('')}</ul>
      <div class="ans"><button type="button" class="next" id="qagain">Play again</button><button type="button" id="qwork">See the work →</button></div>`;
    $('#qagain').onclick = () => { Object.assign(S, { i: 0, score: 0, res: [] }); $('.sofar').style.display = ''; round(); }; $('#qwork').onclick = () => { closeGame(); $('#work').scrollIntoView({ behavior: 'smooth' }); }; }
  round();
  return { stop() { S.stopped = true; }, key(e) { if (S.i >= QZ.length) return; if (e.key === 'ArrowUp') { e.preventDefault(); answer('hi'); } else if (e.key === 'ArrowDown') { e.preventDefault(); answer('lo'); } else if ((e.key === 'Enter' || e.key === ' ') && S.wait) { e.preventDefault(); next(); } } };
}

/* ---------- Game 2: Snake the work ---------- */
function snakeStart() {
  $('#gbody').innerHTML = `<div class="gframe" id="snf"><canvas id="snc"></canvas><div class="gover on" id="sno"><div><b id="snb">Snake</b><span id="snt">Eat the app icons. Each catch shows you the app, then drops it in your bag.</span><button class="chip hot" id="sng" type="button">Start</button></div></div></div>
    <div class="dpad" id="snpad"><button type="button" data-d="L">←</button><button type="button" data-d="U">↑</button><button type="button" data-d="D">↓</button><button type="button" data-d="R">→</button></div>
    <div class="loot" id="loot"><span class="empty">Your bag · nothing caught yet</span></div><div class="ghint mono"><span>arrows / wasd / swipe · space to start</span><span>click outside or esc to leave</span></div>`;
  const c = $('#snc'), fr = $('#snf'), W = fr.clientWidth, H = Math.min(680, Math.max(320, innerHeight - 330)), dpr = Math.min(2, devicePixelRatio || 1); c.width = W * dpr; c.height = H * dpr; c.style.height = H + 'px';
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cs = W < 600 ? 24 : 36, S = { cols: Math.floor(W / cs), rows: Math.floor(H / cs), running: false, paused: false, caught: new Set(), body: null, food: null, acc: 0, raf: 0, last: 0, gone: false, queue: [], dir: { x: 1, y: 0 } };
  const POOL = ICONED, ox = (W - S.cols * cs) / 2, oy = (H - S.rows * cs) / 2;
  const score = () => { $('#gs').innerHTML = `<b>${S.caught.size}</b> / ${POOL.length} caught`; };
  function reset() { const y = Math.floor(S.rows / 2); S.body = [{ x: 5, y }, { x: 4, y }, { x: 3, y }]; S.dir = { x: 1, y: 0 }; S.queue = []; S.acc = -.25; S.running = true; S.paused = false; food(); document.activeElement?.blur?.(); $('#sno').classList.remove('on'); score(); }
  function food() { const left = POOL.filter((p) => !S.caught.has(p.id)), pool = left.length ? left : POOL; S.food = { p: pool[Math.floor(Math.random() * pool.length)], x: 0, y: 0 };
    do { S.food.x = 1 + Math.floor(Math.random() * (S.cols - 2)); S.food.y = 1 + Math.floor(Math.random() * (S.rows - 2)); } while (S.body.some((b) => b.x === S.food.x && b.y === S.food.y)); }
  function over(t, m) { S.running = false; $('#snb').textContent = t; $('#snt').textContent = m; $('#sng').textContent = 'Again'; $('#sno').classList.add('on'); }
  function step(dt) { if (!S.running || S.paused || S.held) return; S.acc += dt; if (S.acc < .12 - Math.min(.045, S.caught.size * .003)) return; S.acc = 0; if (S.queue.length) S.dir = S.queue.shift();
    const h = { x: S.body[0].x + S.dir.x, y: S.body[0].y + S.dir.y };
    const eats = S.food && h.x === S.food.x && h.y === S.food.y;
    if (h.x < 0 || h.y < 0 || h.x >= S.cols || h.y >= S.rows || S.body.some((b, i) => (eats || i < S.body.length - 1) && b.x === h.x && b.y === h.y)) { over('Game over', `${S.caught.size} of ${POOL.length} caught. They stay in your bag below.`); return; }
    S.body.unshift(h);
    if (eats) { const p = S.food.p, fx = ox + S.food.x * cs, fy = oy + S.food.y * cs; S.food = null; const isNew = !S.caught.has(p.id); S.caught.add(p.id); score(); reward(p, fr.getBoundingClientRect(), fx, fy, isNew); }
    else S.body.pop(); }
  // the reward: the app grows out of its icon, holds, then flies into the bag
  function reward(p, fb, fx, fy, isNew) { S.paused = true; const s = SHOTS[p.id], el = document.createElement('div'); el.className = 'reward';
    el.innerHTML = `<div class="rc">${s ? `<img class="${WIDE(p.id) ? 'w' : ''}" src="${shot(p.id, s[0])}" alt="">` : `<img src="${icon(p)}" alt="" style="height:min(30vh,240px)">`}<div class="rt"><span class="mono">${isNew ? `Caught · ${S.caught.size} of ${POOL.length}` : 'Caught again'}</span><b>${esc(p.name)}</b><span>${esc(p.line)}</span><span class="mono" style="color:var(--mute);margin-top:12px">${esc(short(p.stage))} · ${esc(p.cat)}</span></div></div>`;
    document.body.appendChild(el); const img = $('img', el);
    const go = () => { if (S.gone) { el.remove(); return; } const r = el.getBoundingClientRect(), w = r.width, h = r.height;
      const at = (x, y) => `translate(${x - w / 2}px,${y - h / 2}px)`, mx = innerWidth / 2, my = innerHeight / 2, sx = fb.left + fx + cs / 2, sy = fb.top + fy + cs / 2;
      el.classList.add('go');
      el.animate([{ transform: `${at(sx, sy)} scale(.05)`, opacity: 0 }, { transform: `${at(mx, my)} scale(1.04)`, opacity: 1, offset: .72 }, { transform: `${at(mx, my)} scale(1)`, opacity: 1 }], { duration: RM ? 1 : 540, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'forwards' });
      setTimeout(() => { if (S.gone) { el.remove(); return; } const chip = isNew ? lootAdd(p) : $$('#loot button').find((b) => b.dataset.id === p.id); const cr = (chip || $('#loot')).getBoundingClientRect();
        el.animate([{ transform: `${at(mx, my)} scale(1)`, opacity: 1 }, { transform: `${at(cr.left + cr.width / 2, cr.top + cr.height / 2)} scale(${Math.max(.04, cr.height / h)})`, opacity: .3 }], { duration: RM ? 1 : 560, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' });
        setTimeout(() => { el.remove(); if (S.gone) return; if (chip) { chip.style.visibility = ''; chip.animate([{ transform: 'scale(1.4)' }, { transform: 'scale(1)' }], { duration: 400, easing: 'cubic-bezier(.2,1.5,.4,1)' }); }
          if (S.caught.size === POOL.length) over('All caught', 'Every app is in your bag. Click any of them to open it.'); else { food(); S.paused = false; S.acc = -.2; } }, RM ? 10 : 580);
      }, RM ? 700 : 1500); };
    if (img.complete) go(); else { img.onload = go; img.onerror = go; } }
  function lootAdd(p) { $('#loot .empty')?.remove(); const b = document.createElement('button'); b.type = 'button'; b.dataset.id = p.id; b.style.visibility = 'hidden'; b.innerHTML = `<img src="${icon(p)}" alt="">${esc(p.name)}`; b.addEventListener('click', () => openDet(p.id)); $('#loot').appendChild(b); return b; }
  function draw() { g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(239,237,232,.07)'; for (let x = 0; x < S.cols; x++) for (let y = 0; y < S.rows; y++) g.fillRect(ox + x * cs + cs / 2 - 1, oy + y * cs + cs / 2 - 1, 2, 2);
    if (S.food) { const f = S.food, im = imgs[f.p.id], x = ox + f.x * cs, y = oy + f.y * cs, k = 1.25 + Math.sin(performance.now() / 170) * .08; g.save(); g.translate(x + cs / 2, y + cs / 2); g.scale(k, k);
      g.shadowColor = 'rgba(255,77,46,.75)'; g.shadowBlur = 18; g.beginPath(); g.roundRect(-cs / 2, -cs / 2, cs, cs, cs * .24); g.fillStyle = '#000'; g.fill(); g.shadowBlur = 0; g.clip(); if (im && im.complete) g.drawImage(im, -cs / 2, -cs / 2, cs, cs); g.restore(); }
    if (S.body) S.body.forEach((b, i) => { g.fillStyle = i === 0 ? '#FF4D2E' : `rgba(239,237,232,${Math.max(.22, 1 - i * .045)})`; g.beginPath(); g.roundRect(ox + b.x * cs + 3, oy + b.y * cs + 3, cs - 6, cs - 6, 7); g.fill();
      if (i === 0) { g.fillStyle = '#150A06'; const ex = S.dir.x, ey = S.dir.y, cx = ox + b.x * cs + cs / 2, cy = oy + b.y * cs + cs / 2; g.fillRect(cx + ex * 6 - ey * 6 - 2, cy + ey * 6 - ex * 6 - 2, 4, 4); g.fillRect(cx + ex * 6 + ey * 6 - 2, cy + ey * 6 + ex * 6 - 2, 4, 4); } }); }
  const loop = (t) => { const dt = Math.min(.1, (t - S.last) / 1000); S.last = t; step(dt); draw(); S.raf = requestAnimationFrame(loop); }; S.last = performance.now(); S.raf = requestAnimationFrame(loop);
  const turn = (d) => { if (!S.running) return; const m = { L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[d], ref = S.queue.length ? S.queue.at(-1) : S.dir; if ((m[0] === -ref.x && m[1] === -ref.y) || (m[0] === ref.x && m[1] === ref.y) || S.queue.length >= 3) return; S.queue.push({ x: m[0], y: m[1] }); };
  $('#sng').onclick = reset; $('#snpad').onclick = (e) => { const b = e.target.closest('button'); if (b) turn(b.dataset.d); };
  let sw = null; c.addEventListener('pointerdown', (e) => { sw = { x: e.clientX, y: e.clientY }; }); c.addEventListener('pointerup', (e) => { if (!sw) return; const dx = e.clientX - sw.x, dy = e.clientY - sw.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); sw = null; });
  score(); draw();
  window.__snake = () => S;
  return { hold(on) { if (on) { S.held = true; } else if (S.held) { S.held = false; S.acc = -.35; } }, stop() { S.gone = true; cancelAnimationFrame(S.raf); S.running = false; $$('.reward').forEach((r) => r.remove()); }, key(e) { const d = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', a: 'L', d: 'R', w: 'U', s: 'D' }[e.key]; if (d) { e.preventDefault(); turn(d); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!S.running) reset(); } } };
}

/* ---------- Game 3: Run the career ---------- */
const MO = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const ym = (s) => /Present/.test(s) ? 2026 + 11 / 12 : +s.trim().split(' ')[1] + MO[s.trim().split(' ')[0]] / 12;
const FIG = { SocialPeta: [['CNY 2.5M', 'personal annual sales'], ['160%', 'renewal and upsell vs the previous period'], ['Top Sales', 'Q1 2023']], QuestMobile: [['CNY 1.95M', 'personal sales in one quarter'], ['+73%', 'managed-account revenue vs the previous period']], 'FB Solution': [['Best Key Account', '2017']], 'BigOne Lab': [['Speaker', 'Morgan Stanley virtual Asia-Pacific Summit']], Remerge: [['ChinaJoy 2025', 'represented Remerge'], ['Greater China', 'app retargeting and incremental growth']] };
function runStart() {
  const C = [...D.career].reverse();
  $('#gbody').innerHTML = `<div class="gframe" id="ruf"><canvas id="ruc"></canvas><div class="gover on" id="ruo"><div><b id="rub">2017 → now</b><span id="rut">From F&amp;B supply to app retargeting. Jump the deadlines; each company you reach opens below.</span><button class="chip hot" id="rug" type="button">Run</button></div></div></div>
    <div class="rinfo" id="rinfo"><div><span class="mono">First stop · Jul 2017</span><h4>FB Solution</h4><div class="rl">Run to reach it. Each company opens here.</div><div class="trail">${C.map(() => '<i></i>').join('')}</div></div><div class="rf"></div></div>
    <div class="ghint mono"><span>space / ↑ / tap to jump</span><span>click outside or esc to leave</span></div>`;
  const c = $('#ruc'), W = $('#ruf').clientWidth, H = Math.min(400, Math.max(240, innerHeight - 520)), dpr = Math.min(2, devicePixelRatio || 1); c.width = W * dpr; c.height = H * dpr; c.style.height = H + 'px';
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const PX = 820, X0 = 2017.45, signs = C.map((j) => ({ j, x: (ym(j.period.split('—')[0]) - X0) * PX + 420, seen: false }));
  const end = (2026.95 - X0) * PX + 420, LBL = ['deadline', 'quota', 'churn', 'Q4 target', 'cold call', 'budget cut', 'pitch', 'renewal'], obs = [];
  for (let x = 760; x < end - 200; x += 380 + Math.random() * 340) if (!signs.some((s) => Math.abs(s.x - x) < 170)) obs.push({ x, w: 24 + Math.random() * 14, h: 24 + Math.random() * 20, t: LBL[Math.floor(Math.random() * LBL.length)], hit: false });
  const R = { running: false, cam: 0, y: 0, vy: 0, speed: 330, stumble: 0, raf: 0, last: 0, hits: 0, slow: 0 }, run = 130, info = $('#rinfo');
  function show(j, k) { const f = FIG[j.company] || [];
    info.innerHTML = `<div><span class="mono">${esc(j.period)}</span><h4>${esc(j.company)}</h4><div class="rl">${esc(j.roles.map((r) => r.title).join(' · '))}</div><div class="bz">${esc(j.business)}</div><div class="trail">${C.map((_, i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</div></div>
      <div class="rf">${f.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}${j.result ? `<div class="rr">${esc(j.result)}</div>` : ''}</div>`;
    info.classList.remove('flash'); void info.offsetWidth; info.classList.add('flash'); setTimeout(() => info.classList.remove('flash'), 700); }
  function reset() { Object.assign(R, { running: true, cam: 0, y: 0, vy: 0, speed: 330, stumble: 0, hits: 0, slow: 0 }); signs.forEach((s) => s.seen = false); obs.forEach((o) => o.hit = false); $('#ruo').classList.remove('on'); }
  const jump = () => { if (R.running && R.y === 0) R.vy = 700; };
  function step(dt) { if (!R.running) return; R.speed = Math.min(560, R.speed + dt * 12); R.slow = Math.max(0, R.slow - dt); const sp = R.stumble > 0 ? R.speed * .4 : R.slow > 0 ? R.speed * .5 : R.speed;
    R.cam += sp * dt; R.stumble = Math.max(0, R.stumble - dt); R.vy -= 2100 * dt; R.y = Math.max(0, R.y + R.vy * dt); if (R.y === 0) R.vy = 0;
    const px = R.cam + run;
    for (const o of obs) if (!o.hit && px + 18 > o.x && px - 18 < o.x + o.w && R.y < o.h) { o.hit = true; R.stumble = .6; R.hits++; }
    signs.forEach((s, k) => { if (!s.seen && px > s.x) { s.seen = true; show(s.j, k); R.slow = 1.1; } });
    const yr = Math.min(2026, Math.max(2017, Math.floor(X0 + (px - 420) / PX))); $('#gs').innerHTML = `<b>${yr}</b> · ${esc((signs.filter((s) => s.seen).at(-1) || { j: { company: 'starting out' } }).j.company)}`;
    if (px > end) { R.running = false; $('#rub').textContent = 'Now: Remerge'; $('#rut').textContent = `Nine years, from F&B supply to app retargeting${R.hits ? `, ${R.hits} deadlines hit` : ', no deadline missed'}. The last card stays open below.`; $('#rug').textContent = 'Run again'; $('#ruo').classList.add('on'); } }
  function draw() { const gy = H - 44; g.clearRect(0, 0, W, H);
    g.font = `900 ${Math.min(190, H * .7)}px Archivo`; g.fillStyle = 'rgba(239,237,232,.045)'; g.textBaseline = 'alphabetic';
    for (let y = 2017; y <= 2026; y++) { const x = (y - X0) * PX + 420 - R.cam * .55; if (x > -500 && x < W + 100) g.fillText(String(y), x, gy - 6); }
    g.fillStyle = 'rgba(239,237,232,.4)'; g.fillRect(0, gy, W, 1.5); for (let x = -(R.cam % 36); x < W; x += 36) { g.fillStyle = 'rgba(239,237,232,.14)'; g.fillRect(x, gy + 10, 14, 2); }
    signs.forEach((s) => { const x = s.x - R.cam; if (x < -300 || x > W + 40) return; g.fillStyle = s.seen ? '#FF4D2E' : '#EFEDE8'; g.fillRect(x, gy - 104, 3, 104);
      g.font = '850 21px Archivo'; const t = s.j.company.toUpperCase(), tw = g.measureText(t).width; g.fillRect(x, gy - 138, tw + 22, 36); g.fillStyle = s.seen ? '#150A06' : '#070809'; g.textBaseline = 'middle'; g.fillText(t, x + 11, gy - 119); g.textBaseline = 'alphabetic';
      g.font = '500 10px "Geist Mono"'; g.fillStyle = 'rgba(239,237,232,.55)'; g.fillText(s.j.period.split('—')[0].trim().toUpperCase(), x + 8, gy - 88); });
    for (const o of obs) { const x = o.x - R.cam; if (x < -80 || x > W + 40) continue; g.fillStyle = o.hit ? 'rgba(255,77,46,.4)' : '#34343A'; g.beginPath(); g.roundRect(x, gy - o.h, o.w, o.h, 4); g.fill(); g.font = '500 9px "Geist Mono"'; g.fillStyle = 'rgba(239,237,232,.5)'; g.fillText(o.t.toUpperCase(), x - 4, gy - o.h - 7); }
    const ry = gy - 44 - R.y, wob = R.running && R.y === 0 ? -Math.abs(Math.sin(R.cam / 16)) * 4 : 0; g.save(); if (R.stumble > 0) g.globalAlpha = .5 + Math.sin(R.stumble * 40) * .3;
    g.fillStyle = 'rgba(0,0,0,.5)'; g.beginPath(); g.ellipse(run, gy + 2, Math.max(6, 18 - R.y * .03), 4, 0, 0, 7); g.fill();
    g.beginPath(); g.arc(run, ry + 22 + wob, 22, 0, 7); g.save(); g.clip(); if (avatar.complete) g.drawImage(avatar, run - 22, ry + wob, 44, 44); g.restore(); g.strokeStyle = '#FF4D2E'; g.lineWidth = 2; g.stroke(); g.restore(); }
  const loop = (t) => { const dt = Math.min(.05, (t - R.last) / 1000); R.last = t; step(dt); draw(); R.raf = requestAnimationFrame(loop); }; R.last = performance.now(); R.raf = requestAnimationFrame(loop);
  $('#rug').onclick = reset; c.addEventListener('pointerdown', jump);
  $('#gs').innerHTML = '<b>2017</b> · starting out';
  return { stop() { cancelAnimationFrame(R.raf); R.running = false; }, key(e) { if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); R.running ? jump() : reset(); } } };
}

/* ---------- live previews for the cabinets, the menu and the invite ---------- */
function drawDemo(d, t) { const { g, w, h } = d; g.clearRect(0, 0, w, h);
  if (d.k === 'quiz') { const r = QZ[Math.floor(t / 2.4) % QZ.length], k = (t % 2.4) / 2.4, f = r.f || ((v) => String(Math.round(v))); const v = k < .45 ? r.g : r.g + (r.n - r.g) * Math.min(1, (k - .45) / .25);
    const txt = f(v); let fs = h * .64; g.font = `900 ${fs}px Archivo`; while (fs > 10 && g.measureText(txt).width > w - 24) { fs -= 2; g.font = `900 ${fs}px Archivo`; } g.fillStyle = k > .7 ? (r.n > r.g ? '#B6F36A' : '#FF4D2E') : '#EFEDE8'; g.textBaseline = 'middle'; g.fillText(txt, 12, h * .58);
    g.font = '600 10px "Geist Mono"'; g.fillStyle = '#FF4D2E'; g.textAlign = 'right'; g.fillText(k < .45 ? '▲ ▼ ?' : r.n > r.g ? '▲ HIGHER' : '▼ LOWER', w - 10, 16); g.textAlign = 'left'; }
  if (d.k === 'snake') { const cs2 = Math.max(8, h / 9), L = 8; for (let i = 0; i < L; i++) { const p = t * 7 - i, x = 10 + ((p * cs2) % (w - cs2 * 4)), y = h / 2 + Math.sin(p * .4) * h * .22; g.fillStyle = i === 0 ? '#FF4D2E' : `rgba(239,237,232,${1 - i * .1})`; g.beginPath(); g.roundRect(x, y - cs2 / 2, cs2 - 2, cs2 - 2, 3); g.fill(); }
    const keys = Object.keys(imgs), ic = imgs[keys[Math.floor(t / 1.6) % keys.length]], s = h * .42; if (ic && ic.complete) { g.save(); g.shadowColor = 'rgba(255,77,46,.6)'; g.shadowBlur = 12; g.beginPath(); g.roundRect(w - s - 12, h / 2 - s / 2, s, s, s * .24); g.fillStyle = '#000'; g.fill(); g.shadowBlur = 0; g.clip(); g.drawImage(ic, w - s - 12, h / 2 - s / 2, s, s); g.restore(); } }
  if (d.k === 'run') { const gy = h - 14; g.fillStyle = 'rgba(239,237,232,.35)'; g.fillRect(0, gy, w, 1); const off = (t * 140) % 200; for (let x = w - off; x > -30; x -= 200) { g.fillStyle = '#34343A'; g.fillRect(x, gy - 14, 14, 14); }
    const jy = Math.max(0, Math.sin(((t * 140) % 200) / 200 * Math.PI * 2 + 1.25)) * h * .3, rr = Math.min(13, h * .16); g.save(); g.beginPath(); g.arc(30, gy - rr - jy, rr, 0, 7); g.clip(); if (avatar.complete) g.drawImage(avatar, 30 - rr, gy - 2 * rr - jy, 2 * rr, 2 * rr); g.restore();
    g.font = `850 ${Math.min(17, h * .2)}px Archivo`; g.fillStyle = '#EFEDE8'; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.fillText(['FB SOLUTION', 'OKEX', 'QUESTMOBILE', 'BIGONE LAB', 'SOCIALPETA', 'REMERGE'][Math.floor(t / 1.4) % 6], w - 10, 22); g.textAlign = 'left'; } }
const demos = $$('canvas[data-demo]').map((c) => ({ c, k: c.dataset.demo, on: false }));
const demoIO = new IntersectionObserver((es) => es.forEach((e) => { const d = demos.find((x) => x.c === e.target); if (d) d.on = e.isIntersecting; }));
demos.forEach((d) => demoIO.observe(d.c));
function sizeDemo(d) { const r = d.c.getBoundingClientRect(); if (r.width < 2) return false; const dp = Math.min(2, devicePixelRatio || 1); if (d.w !== r.width || d.h !== r.height) { d.c.width = r.width * dp; d.c.height = r.height * dp; d.g = d.c.getContext('2d'); d.g.setTransform(dp, 0, 0, dp, 0, 0); d.w = r.width; d.h = r.height; } return true; }
(function dloop(now) { const t = now / 1000; if (!RM) for (const d of demos) if (d.on && sizeDemo(d)) drawDemo(d, t); requestAnimationFrame(dloop); })(performance.now());

/* ---------- arcade menu and the corner invite ---------- */
$('#arcb').addEventListener('click', () => showPop(pops.arc)); $('#arcx').addEventListener('click', () => hidePop(pops.arc));
const inv = $('#invite'); let invDone = false;
try { invDone = sessionStorage.getItem('arcade.invite') === 'x'; } catch (_) {}
function invHide() { if (!inv.classList.contains('on')) return; inv.classList.remove('on'); invDone = true; try { sessionStorage.setItem('arcade.invite', 'x'); } catch (_) {} }
const invTry = () => { if (!invDone && !G && innerWidth > 860 && !pops.arc.classList.contains('on') && scrollY > innerHeight * .7) { inv.classList.add('on'); removeEventListener('scroll', invTry); setTimeout(invHide, 9000); } }; addEventListener('scroll', invTry, { passive: true });
$('#invx').addEventListener('click', invHide); $('#invgo').addEventListener('click', () => { invHide(); showPop(pops.arc); });
$$('[data-g]').forEach((b) => b.addEventListener('click', () => openGame(b.dataset.g)));

/* ---------- career: read ---------- */
(function careerRead() { const a0 = 2017.4, a1 = 2027.1, pct = (v) => (v - a0) / (a1 - a0) * 100;
  $('#axis').innerHTML = [2018, 2020, 2022, 2024, 2026].map((y) => `<span style="left:${pct(y)}%">${y}</span>`).join('');
  const J = D.career; $('#jobs').innerHTML = J.map((j, i) => { const [s, e] = j.period.split('—'); return `<button class="job${/Present/.test(e) ? ' now' : ''}" type="button" data-i="${i}" aria-pressed="${i === 1}"><span class="co">${esc(j.company)}</span><span class="tr"><span class="br" style="left:${pct(ym(s))}%;width:${Math.max(1.4, pct(ym(e)) - pct(ym(s)))}%"></span></span></button>`; }).join('');
  const show = (i) => { const j = J[i]; $$('.job').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === i))); const f = FIG[j.company];
    $('#ccard').innerHTML = `<div class="mono" style="color:var(--mute)">${esc(j.period)}</div><h3>${esc(j.company)}</h3><p class="biz">${esc(j.business)}</p><ul class="roles">${j.roles.map((r) => `<li><span>${esc(r.title)}</span><span>${esc(r.period)}</span></li>`).join('')}</ul>${f ? `<div class="figs">${f.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>` : ''}${j.result ? `<p class="res">${esc(j.result)}</p>` : ''}`; };
  $('#jobs').addEventListener('click', (e) => { const b = e.target.closest('.job'); if (b) show(+b.dataset.i); }); show(1);
  const ed = D.education[0]; $('#edu').innerHTML = `<span class="mono" style="color:var(--mute)">Education</span> &nbsp;${esc(ed.school)} · ${esc(ed.program)} · ${esc(ed.when)}`; })();

/* ---------- Arslan ---------- */
(function strip() { const R = D.releases, pre = R.filter((r) => r.pre).length, t0 = Date.parse(R[0].date), t1 = Date.parse(R.at(-1).date), X = (d) => 8 + (Date.parse(d) - t0) / (t1 - t0) * 984;
  let o = ''; for (const [m, d] of [['AUG', '2026-08-01'], ['SEP', '2026-09-01'], ['OCT', '2026-10-01'], ['NOV', '2026-11-01']]) o += `<line x1="${X(d)}" x2="${X(d)}" y1="10" y2="108" stroke="rgba(239,237,232,.12)" stroke-dasharray="2 4"/><text x="${X(d) + 6}" y="126" fill="#6E6C68" font-family="Geist Mono, monospace" font-size="10">${m}</text>`;
  o += `<line x1="8" x2="992" y1="108.5" y2="108.5" stroke="rgba(239,237,232,.4)"/>`; const by = {};
  R.forEach((r, i) => { const n = by[r.date] = (by[r.date] || 0) + 1, last = i === R.length - 1; o += `<rect class="r" data-i="${i}" x="${X(r.date) - 4}" y="${108 - n * 11}" width="8" height="9" rx="1.5" fill="${r.pre ? 'none' : last ? '#FF4D2E' : '#EFEDE8'}" stroke="${r.pre ? '#AAA7A1' : 'none'}" stroke-width="1.2" style="animation-delay:${i * 22}ms"/>`; });
  R.forEach((r, i) => { o += `<rect data-i="${i}" x="${X(r.date) - 6}" y="0" width="12" height="108" fill="transparent"/>`; });
  const svg = $('#ssvg'); svg.innerHTML = o; $('#sk').textContent = `■ stable ${R.length - pre}  □ pre-release ${pre}`;
  const cap = $('#scap'), rest = () => cap.textContent = `${R.length} releases · latest ${R.at(-1).tag} · 18 Nov 2026`; rest();
  svg.addEventListener('mousemove', (e) => { const h = e.target.closest('[data-i]'); if (!h) return; const r = R[+h.dataset.i]; cap.textContent = `${r.date} · ${R.filter((q) => q.date === r.date).map((q) => q.tag).join(', ')}${r.pre ? ' · pre-release' : ''}`; });
  svg.addEventListener('mouseleave', rest); })();

const TAGN = { design: 'Product design', work: 'Industry', building: 'Building' };
$('#nlist').innerHTML = D.notes.map((n) => `<li><a href="/journal/${n.slug}/"><h3>${esc(n.title)}</h3><p>${esc(n.summary)}</p><span class="mono">${esc(TAGN[n.tag] || 'Note')}</span></a></li>`).join('');

$('#copy').addEventListener('click', async (e) => { try { await navigator.clipboard.writeText('hello@aralem.dev'); e.target.textContent = 'Copied'; } catch (_) { const r = document.createRange(); r.selectNodeContents($('#contact .big')); getSelection().removeAllRanges(); getSelection().addRange(r); e.target.textContent = 'Selected · ⌘C'; } setTimeout(() => e.target.textContent = 'Copy address', 1800); });
const tout = $('#tout'), tin = $('#tin');
const say = (h) => { tout.insertAdjacentHTML('beforeend', h + '\n'); tout.scrollTop = tout.scrollHeight; };
const CMD = {
  help: () => say(`<b>commands</b>\n  whoami      who this is\n  projects    all ${D.projects.length}, out first\n  open NAME   open a project\n  career      the work since 2017\n  arslan      the open-source agent\n  notes       ${D.notes.length} notes\n  contact     how to reach Mirzat\n  play quiz | play snake | play run\n  clear`),
  whoami: () => say('<b>Mirzat Ghayrat</b> · I build to understand.\nAccount Executive, Greater China · Remerge · mobile ad-tech.\nBuilds apps, games and AI tools of his own.'),
  projects: () => say(PR.map((p, i) => `${String(i + 1).padStart(2, '0')}  <b>${esc(p.name.padEnd(22))}</b>${OUT.has(p.id) ? '<em>' + esc(short(p.stage)) + '</em>' : esc(short(p.stage))}`).join('\n')),
  career: () => say(D.career.map((j) => `<b>${esc(j.company.padEnd(13))}</b>${esc(j.period.padEnd(22))}${esc(j.roles[0].title)}`).join('\n')),
  arslan: () => say(`<b>Arslan</b> · open-source personal agent for the Mac\n${D.releases.length} releases · v0.1.0 (26 Jul) → ${D.releases.at(-1).tag} (18 Nov 2026)\n3,690 commits · 8,466 backend tests at v0.1.61 · Apache 2.0`),
  notes: () => say(D.notes.map((n) => `· <b>${esc(n.title)}</b>`).join('\n')),
  contact: () => say('email     <b>hello@aralem.dev</b>\nlinkedin  /in/mirzatghayrat\ngithub    mirzatghayrat'),
  clear: () => { tout.innerHTML = ''; },
};
function runCmd(line) { const raw = line.trim(); if (!raw) return; say(`<em>›</em> ${esc(raw)}`); const [c, ...rest] = raw.toLowerCase().split(/\s+/), arg = rest.join(' ');
  if (c === 'open') { const p = PR.find((x) => x.name.toLowerCase().startsWith(arg) || x.id.startsWith(arg)); if (p) { say(`<span class="ok">opening ${esc(p.name)}</span>`); openDet(p.id); } else say(`no project called "${esc(arg)}". try: projects`); return; }
  if (c === 'play') { const id = { quiz: 'quiz', bio: 'quiz', snake: 'snake', run: 'run' }[arg]; if (!id) { say('play quiz | play snake | play run'); return; } say(`<span class="ok">loading ${esc(arg)}…</span>`); openGame(id); return; }
  (CMD[c] || (() => say(`command not found: ${esc(c)}. type help`)))(); }
tin.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runCmd(tin.value); tin.value = ''; } });
say('<b>aralem.dev</b> · last login ' + new Date().toUTCString().slice(0, 16)); say('type <b>help</b>, or try <b>open unmapped</b> or <b>play snake</b>');

addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (pops.det.classList.contains('on')) closeDet(); else if (pops.game.classList.contains('on')) closeGame(); else if (pops.arc.classList.contains('on')) hidePop(pops.arc); return; }
  if (G && pops.game.classList.contains('on') && !pops.det.classList.contains('on') && !e.target.matches('input')) G.key(e);
});
window.__game = () => G;
})();

