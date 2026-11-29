// Rudra Jadon — portfolio interactions. No dependencies.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;

/* ---------- header, progress, active nav ---------- */
const header = $('.site-header');
const progress = $('.progress span');
function onScroll() {
  const y = scrollY;
  header.classList.toggle('scrolled', y > 12);
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const navLinks = $$('.nav a');
if ('IntersectionObserver' in window) {
  const spy = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      navLinks.forEach((a) => a.classList.toggle('active', a.hash === '#' + e.target.id));
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  ['top', 'work', 'experience', 'lab', 'stack', 'about', 'contact'].forEach((id) => { const el = document.getElementById(id); if (el) spy.observe(el); });
}

/* ---------- typed prompt ---------- */
const typed = $('.typed');
if (typed && !reduceMotion) {
  const text = typed.dataset.text;
  typed.textContent = '';
  let i = 0;
  setTimeout(function tick() {
    typed.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(tick, 55 + Math.random() * 60);
  }, 450);
}

/* ---------- reveal + counters ---------- */
const revealTargets = $$('.section-head, .card, .log-item, .repo-list li, .stack-group, .about-photo, .about-copy, .eval');
function countUp(el) {
  const end = Number(el.dataset.count), suffix = el.dataset.suffix || '';
  const t0 = performance.now(), dur = 1400;
  (function step(t) {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
    const v = Math.round(end * e);
    el.textContent = ('raw' in el.dataset ? String(v) : v.toLocaleString('en-US')) + suffix;
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}
if ('IntersectionObserver' in window && !reduceMotion) {
  revealTargets.forEach((el) => el.classList.add('reveal'));
  const staggered = (el) => el.classList.contains('eval') || el.classList.contains('stack-group') || el.parentElement?.classList.contains('repo-list');
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      if (staggered(el)) el.style.transitionDelay = [...el.parentElement.children].indexOf(el) * 60 + 'ms';
      el.classList.add('in');
      $$('[data-count]', el).forEach(countUp);
      io.unobserve(el);
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
  revealTargets.forEach((el) => io.observe(el));
}

/* ---------- card spotlight ---------- */
if (finePointer) {
  $$('.card').forEach((card) => card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
}

/* ---------- canvas helpers ---------- */
function sizeCanvas(c) {
  const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  c.width = Math.max(1, Math.round(r.width * d));
  c.height = Math.max(1, Math.round(r.height * d));
  const ctx = c.getContext('2d');
  if (ctx) ctx.setTransform(d, 0, 0, d, 0, 0);
  return { ctx, w: r.width, h: r.height };
}
function whenVisible(el, on, off) {
  if (!('IntersectionObserver' in window)) { on(); return; }
  new IntersectionObserver(([e]) => (e.isIntersecting ? on() : off && off()), { threshold: 0.05 }).observe(el);
}

/* ---------- hero neural network ---------- */
(function heroNet() {
  const canvas = $('.hero-net');
  const hero = $('.hero');
  if (!canvas || !canvas.getContext) return;
  let ctx, w, h, nodes = [], edges = [], pulses = [], raf = 0, running = false;
  const mouse = { x: -1e4, y: -1e4 };

  function build() {
    ({ ctx, w, h } = sizeCanvas(canvas));
    if (!ctx) return;
    const narrow = w < 960;
    const layers = narrow ? [4, 6, 6, 3] : [5, 8, 9, 8, 4];
    const x0 = narrow ? w * 0.08 : w * 0.46, x1 = narrow ? w * 0.92 : w * 0.97;
    const y0 = narrow ? h * 0.05 : h * 0.14, y1 = narrow ? h * 0.36 : h * 0.84;
    nodes = []; edges = []; pulses = [];
    layers.forEach((n, l) => {
      for (let i = 0; i < n; i++) {
        const jitter = Math.sin(l * 13.7 + i * 7.1) * 10;
        nodes.push({ l, x: x0 + (x1 - x0) * (l / (layers.length - 1)) + jitter, y: y0 + (y1 - y0) * ((i + 0.5) / n), a: 0 });
      }
    });
    for (const a of nodes) for (const b of nodes) if (b.l === a.l + 1 && Math.abs(a.y - b.y) < (y1 - y0) * 0.6) edges.push({ a, b, glow: 0 });
  }

  function spawn() {
    const starts = edges.filter((e) => e.a.l === 0);
    const e = starts[(Math.random() * starts.length) | 0];
    if (e) pulses.push({ e, t: 0, v: 0.012 + Math.random() * 0.01 });
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const n of nodes) {
      const d = Math.hypot(n.x - mouse.x, n.y - mouse.y);
      n.a += ((d < 150 ? 1 - d / 150 : 0) - n.a) * 0.12;
    }
    for (const e of edges) {
      const lit = Math.max(e.glow, (e.a.a + e.b.a) / 2);
      ctx.strokeStyle = lit > 0.02 ? `rgba(59,125,16,${0.12 + lit * 0.6})` : 'rgba(31,66,9,0.1)';
      ctx.lineWidth = 0.6 + lit * 1.2;
      ctx.beginPath(); ctx.moveTo(e.a.x, e.a.y); ctx.lineTo(e.b.x, e.b.y); ctx.stroke();
      e.glow *= 0.94;
    }
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.t += p.v;
      const { a, b } = p.e;
      const x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t;
      ctx.fillStyle = '#1f4209';
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
      if (p.t >= 1) {
        p.e.glow = 1; b.a = Math.max(b.a, 0.7);
        pulses.splice(i, 1);
        const next = edges.filter((e) => e.a === b);
        if (next.length && pulses.length < 60) {
          pulses.push({ e: next[(Math.random() * next.length) | 0], t: 0, v: p.v });
          if (Math.random() < 0.35) pulses.push({ e: next[(Math.random() * next.length) | 0], t: 0, v: p.v * 1.1 });
        }
      }
    }
    for (const n of nodes) {
      if (n.a > 0.15) { ctx.beginPath(); ctx.arc(n.x, n.y, 7 + n.a * 9, 0, Math.PI * 2); ctx.fillStyle = `rgba(182,242,76,${n.a * 0.45})`; ctx.fill(); }
      ctx.beginPath(); ctx.arc(n.x, n.y, 3 + n.a * 2.6, 0, Math.PI * 2);
      ctx.fillStyle = n.a > 0.05 ? '#b6f24c' : '#f7fbef';
      ctx.fill();
      ctx.lineWidth = 1.4; ctx.strokeStyle = n.a > 0.05 ? '#121b0e' : 'rgba(31,66,9,0.45)'; ctx.stroke();
    }
  }

  let last = 0;
  function loop(t) {
    if (t - last > 650) { spawn(); last = t; }
    draw();
    raf = requestAnimationFrame(loop);
  }
  function start() { if (running || reduceMotion) return; running = true; raf = requestAnimationFrame(loop); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  build();
  if (!ctx) return;
  draw();
  hero.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
  hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; });
  whenVisible(hero, start, stop);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { build(); draw(); }, 150); });
})();

/* ---------- groundwater monitor (UI recreation, sample data) ---------- */
(function groundwater() {
  const canvas = $('[data-wells]');
  if (!canvas || !canvas.getContext) return;
  const root = canvas.closest('.viz-gw');
  const panel = $('[data-gw-panel]', root), legend = $('[data-gw-legend]', root);
  // Simplified outline of Madhya Pradesh in a 500 x 250 design space.
  const outline = [38,143,63,128,82,100,119,103,128,83,151,85,170,48,190,34,213,47,224,69,245,65,265,92,296,89,315,109,346,105,364,119,399,115,426,131,456,126,468,148,456,163,470,183,435,192,416,211,383,202,355,218,324,200,290,213,259,192,233,201,217,184,187,194,157,181,128,191,107,170,78,181,68,159,42,162];
  const TREND = {
    critical: { label: 'Critical', color: '#d9473b' },
    watch: { label: 'Watch', color: '#d9a21b' },
    stable: { label: 'Stable', color: '#3aa655' },
    unknown: { label: 'Unknown', color: '#9aa3a0' },
  };
  const STRESS = [
    { label: 'Low', color: 'rgba(58,166,85,0.35)' },
    { label: 'Moderate', color: 'rgba(217,162,27,0.42)' },
    { label: 'High', color: 'rgba(230,110,40,0.45)' },
    { label: 'Severe', color: 'rgba(217,71,59,0.5)' },
  ];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;

  // District seeds (Voronoi cells inside the outline) and well clusters.
  const districts = [];
  for (let i = 0; i < 46; i++) districts.push({ x: 40 + rnd() * 430, y: 40 + rnd() * 175, stress: [0, 0, 0, 1, 1, 2, 3][(rnd() * 7) | 0] });
  const clusters = [
    { x: 150, y: 60, n: 70, mix: 'stable' }, { x: 205, y: 100, n: 120, mix: 'stable' }, { x: 255, y: 105, n: 70, mix: 'stable' },
    { x: 280, y: 125, n: 80, mix: 'unknown' }, { x: 118, y: 135, n: 70, mix: 'stable' }, { x: 62, y: 158, n: 90, mix: 'stable' },
    { x: 215, y: 150, n: 85, mix: 'stable' }, { x: 300, y: 175, n: 55, mix: 'mixed' }, { x: 142, y: 160, n: 30, mix: 'stable' },
  ];
  const wells = [];
  clusters.forEach((c) => {
    for (let i = 0; i < c.n; i++) {
      const r = rnd();
      let t = c.mix === 'unknown' ? (r < 0.75 ? 'unknown' : 'stable') : c.mix === 'mixed' ? (r < 0.45 ? 'unknown' : r < 0.9 ? 'stable' : 'watch') : (r < 0.9 ? 'stable' : r < 0.95 ? 'watch' : 'critical');
      wells.push({ x: c.x + gauss() * 26, y: c.y + gauss() * 20, t, id: 'W-' + String(1000 + wells.length).slice(1) });
    }
  });

  let ctx, w, h, s, ox, oy, path, cellCanvas, mode = 'wells', selected = null, inside = [], played = false, raf = 0;
  const toX = (x) => ox + x * s, toY = (y) => oy + y * s;

  function setup() {
    ({ ctx, w, h } = sizeCanvas(canvas));
    if (!ctx) return;
    s = Math.min((w - 40) / 440, (h - 40) / 190); ox = (w - 440 * s) / 2 - 34 * s; oy = (h - 190 * s) / 2 - 30 * s;
    if (w < 420) ox -= 10;
    path = new Path2D();
    for (let i = 0; i < outline.length; i += 2) { const X = toX(outline[i]), Y = toY(outline[i + 1]); i ? path.lineTo(X, Y) : path.moveTo(X, Y); }
    path.closePath();
    const probe = document.createElement('canvas').getContext('2d');
    inside = wells.filter((p) => probe.isPointInPath(path, toX(p.x), toY(p.y))).sort((a, b) => a.x - b.x);
    buildCells();
  }

  // Rasterise district cells once: nearest seed per pixel, edges where the owner changes.
  function buildCells() {
    const d = Math.min(devicePixelRatio || 1, 2);
    const cw = Math.ceil(w), ch = Math.ceil(h);
    cellCanvas = document.createElement('canvas'); cellCanvas.width = cw; cellCanvas.height = ch;
    const c2 = cellCanvas.getContext('2d');
    const img = c2.createImageData(cw, ch);
    const own = new Int16Array(cw * ch);
    const pts = districts.map((p) => [toX(p.x), toY(p.y)]);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      let best = 0, bd = 1e9;
      for (let k = 0; k < pts.length; k++) { const dx = x - pts[k][0], dy = y - pts[k][1], dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = k; } }
      own[y * cw + x] = best;
    }
    for (let y = 1; y < ch; y++) for (let x = 1; x < cw; x++) {
      const i = y * cw + x;
      if (own[i] !== own[i - 1] || own[i] !== own[i - cw]) { img.data[i * 4] = 70; img.data[i * 4 + 1] = 78; img.data[i * 4 + 2] = 72; img.data[i * 4 + 3] = 150; }
    }
    c2.putImageData(img, 0, 0);
    cellCanvas.own = own; cellCanvas.cw = cw; void d;
  }

  function stressLayer() {
    const cw = cellCanvas.cw, ch = cellCanvas.height, own = cellCanvas.own;
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const c2 = c.getContext('2d'); const img = c2.createImageData(cw, ch);
    const cols = STRESS.map((st) => st.color.match(/[\d.]+/g).map(Number));
    for (let i = 0; i < own.length; i++) { const col = cols[districts[own[i]].stress]; img.data[i * 4] = col[0]; img.data[i * 4 + 1] = col[1]; img.data[i * 4 + 2] = col[2]; img.data[i * 4 + 3] = col[3] * 255; }
    c2.putImageData(img, 0, 0);
    return c;
  }
  let stressCache = null;

  function render(n) {
    ctx.clearRect(0, 0, w, h);
    // neighbouring states and a few faint "roads"
    ctx.fillStyle = '#f1f3ea'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(120,130,110,0.18)'; ctx.lineWidth = 1;
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(0, h * (i / 9) + 8); ctx.bezierCurveTo(w * .3, h * (i / 9) - 30, w * .6, h * (i / 9) + 40, w, h * (i / 9) - 6); ctx.stroke(); }
    ctx.save(); ctx.clip(path);
    ctx.fillStyle = '#e3edd2'; ctx.fillRect(0, 0, w, h);
    if (mode === 'stress') { stressCache = stressCache || stressLayer(); ctx.drawImage(stressCache, 0, 0, w, h); }
    ctx.drawImage(cellCanvas, 0, 0, w, h);
    ctx.restore();
    ctx.strokeStyle = '#3f4a3c'; ctx.lineWidth = 1.6; ctx.stroke(path);
    if (mode === 'wells') {
      const r = Math.max(2.4, s * 2.1);
      for (let i = 0; i < Math.min(n, inside.length); i++) {
        const p = inside[i], col = TREND[p.t].color, X = toX(p.x), Y = toY(p.y);
        ctx.beginPath(); ctx.arc(X, Y, r, 0, Math.PI * 2);
        ctx.fillStyle = col + '40'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = col; ctx.stroke();
      }
      if (selected) {
        const X = toX(selected.x), Y = toY(selected.y);
        ctx.beginPath(); ctx.arc(X, Y, r + 5, 0, Math.PI * 2); ctx.lineWidth = 2; ctx.strokeStyle = '#121b0e'; ctx.stroke();
        ctx.beginPath(); ctx.arc(X, Y, r + 9, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(182,242,76,0.7)'; ctx.stroke();
      }
    }
  }

  function setLegend() {
    legend.innerHTML = mode === 'wells'
      ? '<b>Trend</b>' + Object.values(TREND).map((t) => `<span><i style="color:${t.color}"></i>${t.label}</span>`).join('')
      : '<b>Stress</b>' + STRESS.map((t) => `<span><i class="sq" style="color:${t.color.replace(/[\d.]+\)$/, '0.9)')}"></i>${t.label}</span>`).join('');
  }

  function forecastSvg(p) {
    let k = parseInt(p.id.slice(2), 10) + 3; const r2 = () => (k = (k * 48271) % 2147483647) / 2147483647;
    const drift = p.t === 'critical' ? 0.9 : p.t === 'watch' ? 0.45 : p.t === 'stable' ? 0.05 : 0.2;
    const pts = []; let v = 8 + r2() * 4;
    for (let m = 0; m < 24; m++) { v += drift * 0.18 + Math.sin((m / 12) * Math.PI * 2 + 1) * 0.55 + (r2() - .5) * 0.4; pts.push(v); }
    const min = Math.min(...pts) - .5, max = Math.max(...pts) + .5;
    const X = (i) => (i / 23) * 200, Y = (v2) => 4 + ((v2 - min) / (max - min)) * 48;
    const hist = pts.slice(0, 13).map((v2, i) => `${X(i).toFixed(1)},${Y(v2).toFixed(1)}`).join(' ');
    const fc = pts.slice(12).map((v2, i) => `${X(i + 12).toFixed(1)},${Y(v2).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 200 56" preserveAspectRatio="none"><line x1="${X(12)}" y1="0" x2="${X(12)}" y2="56" stroke="#c9d3bb" stroke-dasharray="3 3"/><polyline points="${hist}" fill="none" stroke="#3f4a3c" stroke-width="1.6"/><polyline points="${fc}" fill="none" stroke="${TREND[p.t].color}" stroke-width="2" stroke-dasharray="4 3"/></svg>`;
  }

  function showWell(p) {
    selected = p;
    if (!p) { panel.innerHTML = '<p class="gw-panel-title">Select a district or well</p><p class="gw-panel-sub">Click a well to view its forecast</p>'; return; }
    const t = TREND[p.t];
    panel.innerHTML = `<p class="gw-panel-title">Well ${p.id}</p><span class="gw-pill" style="color:${t.color};background:${t.color}22">${t.label}</span>${forecastSvg(p)}<div class="gw-meta"><span>past 12 mo</span><span>forecast</span></div>`;
  }

  canvas.addEventListener('click', (e) => {
    if (mode !== 'wells') return;
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let best = null, bd = 196;
    for (const p of inside) { const dx = toX(p.x) - x, dy = toY(p.y) - y, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = p; } }
    showWell(best); render(inside.length);
  });
  $$('.gw-tabs button', root).forEach((b) => b.addEventListener('click', () => {
    mode = b.dataset.mode;
    $$('.gw-tabs button', root).forEach((o) => o.classList.toggle('on', o === b));
    if (mode === 'stress') { showWell(null); panel.innerHTML = '<p class="gw-panel-title">District stress</p><p class="gw-panel-sub">Coloured by forecast groundwater stress</p>'; }
    else showWell(selected);
    setLegend(); render(inside.length);
  }));

  function animate() {
    cancelAnimationFrame(raf);
    if (reduceMotion) { render(inside.length); return; }
    let drawn = 0;
    (function step() { drawn += Math.max(3, inside.length / 60); render(drawn); if (drawn < inside.length) raf = requestAnimationFrame(step); })();
  }
  setup(); if (!ctx) return; setLegend(); render(0);
  whenVisible(canvas, () => {
    if (played) return; played = true; animate();
    // Pick a sample well after the plot-in so the panel shows what the app does.
    setTimeout(() => { if (!selected && mode === 'wells') { showWell(inside.find((p) => p.t === 'watch' && p.x > 180 && p.x < 300) || inside[(inside.length / 2) | 0]); render(inside.length); } }, reduceMotion ? 0 : 1600);
  });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { stressCache = null; setup(); render(played ? inside.length : 0); }, 150); });
})();

/* ---------- InterviewIQ sample score ---------- */
(function score() {
  const box = $('.score'); const num = $('[data-score]');
  if (!box || !num) return;
  const target = 82;
  whenVisible(box, () => {
    if (box.dataset.done) return; box.dataset.done = 1;
    box.style.setProperty('--score', target);
    if (reduceMotion) { num.textContent = target; return; }
    const t0 = performance.now();
    (function step(t) { const k = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - k, 3); num.textContent = Math.round(target * e); if (k < 1) requestAnimationFrame(step); })(t0);
  });
})();

/* ---------- IPL sample auction feed ---------- */
(function auction() {
  const feed = $('[data-feed]'), bidEl = $('[data-bid]'), timer = $('[data-timer]'), lotName = $('.lot-name');
  const baseEl = $('[data-base]'), bidsEl = $('[data-bids]'), leadEl = $('[data-lead]');
  let bids = 0;
  if (!feed || !bidEl) return;
  const teams = ['team_north', 'team_south', 'team_east', 'team_west'];
  const roles = ['Batter', 'Bowler', 'All-rounder', 'Wicketkeeper'];
  let bid = 2.0, lot = 17, iv = 0, last = '';
  const fmt = (v) => `₹${v.toFixed(2)} Cr`;
  function push(html) {
    const li = document.createElement('li'); li.innerHTML = html; feed.appendChild(li);
    while (feed.children.length > 6) feed.firstElementChild.remove();
  }
  function restartTimer() {
    if (!timer) return;
    timer.style.transition = 'none'; timer.style.transform = 'scaleX(1)';
    void timer.offsetWidth;
    timer.style.transition = 'transform 1.9s linear'; timer.style.transform = 'scaleX(0)';
  }
  function tick() {
    if (last && (bid >= 6 || Math.random() < 0.1)) {
      push(`<em>lot:sold</em> → <b>${last}</b> at ${fmt(bid)}`);
      lot += 1; bid = 1 + Math.round(Math.random() * 4) * 0.25; last = '';
      lotName.textContent = `${roles[lot % 4]} · Lot ${lot}`;
      bidEl.textContent = fmt(bid); baseEl.textContent = fmt(bid); bids = 0; bidsEl.textContent = '0'; leadEl.textContent = 'none yet';
      restartTimer(); return;
    }
    let who; do { who = teams[(Math.random() * teams.length) | 0]; } while (who === last);
    last = who; bid += [0.2, 0.25, 0.5][(Math.random() * 3) | 0];
    push(`<em>bid:placed</em> <b>${who}</b> ${fmt(bid)}`);
    bidEl.textContent = fmt(bid); bidsEl.textContent = String(++bids); leadEl.textContent = who;
    bidEl.classList.remove('bump'); void bidEl.offsetWidth; bidEl.classList.add('bump');
    restartTimer();
  }
  push('<em>room:joined</em> <b>4 players</b> connected');
  push(`<em>lot:open</em> base price ${fmt(bid)}`);
  if (reduceMotion) { tick(); tick(); return; }
  whenVisible(feed, () => { if (!iv) { restartTimer(); iv = setInterval(tick, 1900); } }, () => { clearInterval(iv); iv = 0; });
})();

/* ---------- toast + copy ---------- */
const toast = $('.toast'); let toastTimer;
function showToast(msg) { toast.textContent = msg; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2200); }
const emailEl = $('.email');
const emailAddress = emailEl ? emailEl.textContent.trim() : '';
async function copyEmail() {
  try { await navigator.clipboard.writeText(emailAddress); showToast('Email copied'); }
  catch {
    const r = document.createRange(); r.selectNodeContents(emailEl);
    const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    showToast('Selected. Press Ctrl+C to copy');
  }
}
$$('[data-copy]').forEach((b) => b.addEventListener('click', copyEmail));

/* ---------- command palette ---------- */
(function palette() {
  const dlg = $('.palette'), input = $('#palette-input'), list = $('#palette-list');
  if (!dlg || typeof dlg.showModal !== 'function') { $$('[data-palette-open]').forEach((b) => (b.hidden = true)); return; }
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  $$('kbd[data-mod]').forEach((k) => (k.textContent = isMac ? '⌘' : 'Ctrl'));
  const go = (id) => () => document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  const open = (url) => () => window.open(url, '_blank', 'noopener');
  const cmds = [
    { label: 'Projects', hint: '#work', run: go('work') },
    { label: 'Experience', hint: '#experience', run: go('experience') },
    { label: 'Lab: more repos', hint: '#lab', run: go('lab') },
    { label: 'Stack', hint: '#stack', run: go('stack') },
    { label: 'About', hint: '#about', run: go('about') },
    { label: 'Contact', hint: '#contact', run: go('contact') },
    { label: 'Copy email address', hint: 'action', run: copyEmail },
    { label: 'Open resume (PDF)', hint: 'file', run: open('assets/rudra-jadon-resume.pdf') },
    { label: 'GitHub', hint: 'github.com/rudrajadon', run: open('https://github.com/rudrajadon') },
    { label: 'LinkedIn', hint: 'linkedin', run: open('https://www.linkedin.com/in/rudrajadon18/') },
    { label: 'Groundwater Forecasting repo', hint: 'repo', run: open('https://github.com/rudrajadon/Groundwater-Madhya-Pradesh') },
    { label: 'InterviewIQ repo', hint: 'repo', run: open('https://github.com/rudrajadon/InterviewIQ') },
    { label: 'IPL with Friends repo', hint: 'repo', run: open('https://github.com/rudrajadon/IPL-with-friends') },
  ];
  let shown = cmds, sel = 0;
  function render() {
    const q = input.value.trim().toLowerCase();
    shown = cmds.filter((c) => !q || (c.label + ' ' + c.hint).toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length
      ? shown.map((c, i) => `<li role="option" id="cmd-${i}" aria-selected="${i === sel}"><span>${c.label}</span><small>${c.hint}</small></li>`).join('')
      : '<li class="empty" role="option" aria-disabled="true">No matches</li>';
    if (shown.length) input.setAttribute('aria-activedescendant', `cmd-${sel}`); else input.removeAttribute('aria-activedescendant');
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }
  function run(i) { const c = shown[i]; if (!c) return; dlg.close(); c.run(); }
  function show() { if (dlg.open) return; input.value = ''; sel = 0; render(); dlg.showModal(); input.focus(); }
  $$('[data-palette-open]').forEach((b) => b.addEventListener('click', show));
  input.addEventListener('input', () => { sel = 0; render(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); render(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
  });
  list.addEventListener('click', (e) => { const li = e.target.closest('li[id]'); if (li) run(Number(li.id.slice(4))); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  document.addEventListener('keydown', (e) => {
    const t = document.activeElement;
    const typing = t && (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); dlg.open ? dlg.close() : show(); }
    else if (e.key === '/' && !typing && !dlg.open) { e.preventDefault(); show(); }
  });
})();
