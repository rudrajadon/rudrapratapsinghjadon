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

/* ---------- stack groups: accordion on phones ---------- */
{
  const phone = matchMedia('(max-width: 640px)');
  const groups = $$('.stack-group');
  groups.forEach((g, i) => {
    const h3 = $('h3', g), list = $('ul', g);
    list.id = 'stack-list-' + (i + 1);
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'stack-toggle';
    btn.setAttribute('aria-controls', list.id);
    btn.innerHTML = h3.innerHTML + `<em class="stack-count">${list.children.length} skills</em><i class="stack-chev" aria-hidden="true"></i>`;
    h3.replaceChildren(btn);
    if (i === 0) g.classList.add('open');
    btn.addEventListener('click', () => { if (!phone.matches) return; g.classList.toggle('open'); sync(); });
  });
  function sync() {
    groups.forEach((g) => {
      const btn = $('.stack-toggle', g);
      if (phone.matches) { btn.setAttribute('aria-expanded', g.classList.contains('open')); btn.removeAttribute('tabindex'); }
      else { btn.removeAttribute('aria-expanded'); btn.tabIndex = -1; }
    });
  }
  if (phone.addEventListener) phone.addEventListener('change', sync);
  sync();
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
      ctx.fillStyle = n.a > 0.05 ? '#b6f24c' : '#f6f7f0';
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
  const TREND = {
    critical: { label: 'Critical', color: '#d9473b' },
    watch: { label: 'Watch', color: '#d9a21b' },
    stable: { label: 'Stable', color: '#3aa655' },
    unknown: { label: 'Unknown', color: '#9aa3a0' },
  };
  const STRESS = [
    { label: 'Low', color: 'rgba(58,166,85,0.38)' },
    { label: 'Moderate', color: 'rgba(217,162,27,0.45)' },
    { label: 'High', color: 'rgba(230,110,40,0.48)' },
    { label: 'Severe', color: 'rgba(217,71,59,0.52)' },
  ];
  // Districts that have monitored wells on the live site, and how their sample wells trend.
  const MONITORED = { Gwalior: 'stable', Indore: 'stressed', Ujjain: 'mixed', Sehore: 'stable', Bhopal: 'mixed', Panna: 'unknown', Jabalpur: 'mixed', Chhatarpur: 'stable', Sagar: 'stable' };
  const MIX = {
    stable: [['stable', 0.9], ['watch', 0.96], ['critical', 1]],
    mixed: [['unknown', 0.3], ['stable', 0.8], ['watch', 0.93], ['critical', 1]],
    stressed: [['stable', 0.5], ['watch', 0.78], ['critical', 0.94], ['unknown', 1]],
    unknown: [['unknown', 0.8], ['stable', 1]],
  };

  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let geo, districts = [], outline, wells = [], focus = [0, 0];
  let ctx, w, h, s, ox, oy, mode = 'wells', selected = null, played = false, raf = 0, ready = false;
  // View: fit scale and area come from layout(); zoom and centre (in map units) are the user's view.
  let fit = 1, area = [0, 0, 0, 0], zoom = 1, baseZoom = 1, cx = 0, cy = 0, drawn = 0, zoomRaf = 0;
  const probe = document.createElement('canvas').getContext('2d');

  function toPath(flat) {
    const p = new Path2D();
    for (let i = 0; i < flat.length; i += 2) { if (i) p.lineTo(flat[i], flat[i + 1]); else p.moveTo(flat[i], flat[i + 1]); }
    p.closePath();
    return p;
  }

  function build(data) {
    geo = data;
    outline = new Path2D(); data.outline.forEach((ring) => outline.addPath(toPath(ring)));
    districts = data.d.map((d) => {
      const path = new Path2D(); d.r.forEach((ring) => path.addPath(toPath(ring)));
      const xs = [], ys = [];
      d.r.forEach((ring) => { for (let i = 0; i < ring.length; i += 2) { xs.push(ring[i]); ys.push(ring[i + 1]); } });
      return { name: d.n, c: d.c, path, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], stress: [0, 0, 0, 1, 1, 2, 3][(rnd() * 7) | 0] };
    });
    // Scatter sample wells inside the monitored districts, denser near each district's centre.
    districts.forEach((d) => {
      const kind = MONITORED[d.name]; if (!kind) return;
      const n = 70 + ((rnd() * 50) | 0); let made = 0, tries = 0;
      while (made < n && tries++ < n * 30) {
        const x = d.box[0] + rnd() * (d.box[2] - d.box[0]), y = d.box[1] + rnd() * (d.box[3] - d.box[1]);
        if (!probe.isPointInPath(d.path, x, y)) continue;
        const far = Math.hypot(x - d.c[0], y - d.c[1]) / Math.max(30, (d.box[2] - d.box[0]) / 2);
        if (rnd() < far * 0.55) continue;
        const q = rnd(), t = MIX[kind].find(([, edge]) => q < edge)[0];
        wells.push({ x, y, t, d: d.name, id: 'W-' + String(1000 + wells.length).slice(1) });
        made++;
      }
    });
    wells.sort((a, b) => a.x - b.x);
    // Centre the default view between the middle of the state and the monitored districts.
    const mx = wells.map((p) => p.x), my = wells.map((p) => p.y);
    focus = [((Math.min(...mx) + Math.max(...mx)) / 2 + geo.w / 2) / 2, ((Math.min(...my) + Math.max(...my)) / 2 + geo.h / 2) / 2];
    ready = true;
  }

  function layout() {
    ({ ctx, w, h } = sizeCanvas(canvas));
    if (!ctx || !geo) return;
    // Hidden (the preview is display:none on phones): nothing to lay out, and a 0-size canvas would give a negative scale.
    if (w < 40 || h < 40) { fit = 0; return; }
    if (w < 560) {
      // Phones: the panel sits on top and the legend at the bottom, so frame the map between them.
      const top = panel.offsetTop + Math.max(panel.offsetHeight, 138) + 8, bottom = legend.offsetTop - 8;
      area = [0, top, w, Math.max(80, bottom - top)];
      fit = Math.min((w - 20) / geo.w, area[3] / geo.h);
      baseZoom = 1;
    } else {
      area = [0, 0, w, h];
      fit = Math.min((w - 48) / geo.w, (h - 88) / geo.h);
      baseZoom = 1;
    }
    if (!played || !cx) { zoom = baseZoom; [cx, cy] = w < 560 ? [geo.w / 2, geo.h / 2] : focus; }
    view();
  }

  function view() {
    // Keep the centre inside the state so the map never drifts off the card.
    cx = Math.max(0, Math.min(geo.w, cx)); cy = Math.max(0, Math.min(geo.h, cy));
    s = fit * zoom;
    ox = area[0] + area[2] / 2 - cx * s; oy = area[1] + area[3] / 2 - cy * s;
    canvas.style.touchAction = zoom > baseZoom + 0.01 ? 'none' : 'pan-y';
  }

  function render(n = drawn) {
    if (!ctx || !ready || !(fit > 0)) return;
    drawn = n;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#f1f3ea'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(120,130,110,0.16)'; ctx.lineWidth = 1;
    for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(0, h * (i / 9) + 8); ctx.bezierCurveTo(w * .3, h * (i / 9) - 30, w * .6, h * (i / 9) + 40, w, h * (i / 9) - 6); ctx.stroke(); }
    ctx.save();
    ctx.translate(ox, oy); ctx.scale(s, s);
    ctx.fillStyle = '#e3edd2'; ctx.fill(outline);
    for (const dist of districts) {
      if (mode === 'stress') { ctx.fillStyle = STRESS[dist.stress].color; ctx.fill(dist.path); }
      ctx.lineWidth = 0.8 / s; ctx.strokeStyle = 'rgba(63,74,60,0.55)'; ctx.stroke(dist.path);
    }
    ctx.lineWidth = 1.8 / s; ctx.strokeStyle = '#3f4a3c'; ctx.stroke(outline);
    let r = 0;
    if (mode === 'wells') {
      r = Math.max(2.2, Math.min(6, 2.9 * Math.sqrt(zoom))) / s;
      for (let i = 0; i < Math.min(n, wells.length); i++) {
        const p = wells[i], col = TREND[p.t].color;
        ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0, r), 0, Math.PI * 2);
        ctx.fillStyle = col + '40'; ctx.fill(); ctx.lineWidth = 1.1 / s; ctx.strokeStyle = col; ctx.stroke();
      }
      if (selected) {
        ctx.beginPath(); ctx.arc(selected.x, selected.y, r + 5 / s, 0, Math.PI * 2); ctx.lineWidth = 2 / s; ctx.strokeStyle = '#8c968a'; ctx.stroke();
        ctx.beginPath(); ctx.arc(selected.x, selected.y, r + 9 / s, 0, Math.PI * 2); ctx.lineWidth = 4 / s; ctx.strokeStyle = 'rgba(182,242,76,0.75)'; ctx.stroke();
      }
    }
    ctx.restore();
    // District names once the map is zoomed in far enough to read them.
    if (s > 0.95) {
      ctx.font = '500 10.5px "JetBrains Mono", ui-monospace, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(241,243,234,0.9)'; ctx.fillStyle = 'rgba(40,50,36,0.85)';
      for (const dist of districts) {
        const x = ox + dist.c[0] * s, y = oy + dist.c[1] * s;
        if (x < 30 || x > w - 30 || y < 10 || y > h - 10) continue;
        ctx.strokeText(dist.name, x, y); ctx.fillText(dist.name, x, y);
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
    panel.innerHTML = `<p class="gw-panel-title">Well ${p.id}</p><p class="gw-panel-sub">${p.d} district</p><span class="gw-pill" style="color:${t.color};background:${t.color}22">${t.label}</span>${forecastSvg(p)}<div class="gw-meta"><span>past 12 mo</span><span>forecast</span></div>`;
  }
  function showDistrict(dist) {
    panel.innerHTML = dist
      ? `<p class="gw-panel-title">${dist.name}</p><p class="gw-panel-sub">Stress: ${STRESS[dist.stress].label.toLowerCase()}</p>`
      : '<p class="gw-panel-title">District stress</p><p class="gw-panel-sub">Click a district to see its stress level</p>';
  }

  /* zoom buttons and drag to pan */
  function zoomTo(target) {
    target = Math.max(1, Math.min(6, target));
    cancelAnimationFrame(zoomRaf);
    if (reduceMotion) { zoom = target; view(); render(); return; }
    const from = zoom, t0 = performance.now();
    (function tick(now) {
      const k = Math.min(1, (now - t0) / 220), e = 1 - (1 - k) ** 3;
      zoom = from + (target - from) * e; view(); render();
      if (k < 1) zoomRaf = requestAnimationFrame(tick);
    })(t0);
  }
  $$('.gw-zoom button', root).forEach((btn) => btn.addEventListener('click', () => {
    if (!ready) return;
    zoomTo(zoom * (btn.dataset.zoom === 'in' ? 1.45 : 1 / 1.45));
  }));

  let drag = null, dragged = false;
  canvas.addEventListener('pointerdown', (e) => {
    if (!ready || (e.pointerType === 'mouse' && e.button !== 0)) return;
    drag = { x: e.clientX, y: e.clientY, cx, cy, id: e.pointerId }; dragged = false;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dragged && Math.hypot(dx, dy) < 5) return;
    if (!dragged) { dragged = true; canvas.setPointerCapture(e.pointerId); canvas.classList.add('dragging'); }
    cx = drag.cx - dx / s; cy = drag.cy - dy / s; view(); render();
  });
  const endDrag = () => { drag = null; canvas.classList.remove('dragging'); };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  canvas.addEventListener('click', (e) => {
    if (!ready) return;
    if (dragged) { dragged = false; return; }
    const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left - ox) / s, y = (e.clientY - b.top - oy) / s;
    if (mode === 'stress') { showDistrict(districts.find((d) => probe.isPointInPath(d.path, x, y))); return; }
    let best = null, bd = (14 / s) ** 2;
    for (const p of wells) { const dx = p.x - x, dy = p.y - y, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = p; } }
    showWell(best); render(wells.length);
  });
  $$('.gw-tabs button', root).forEach((btn) => btn.addEventListener('click', () => {
    mode = btn.dataset.mode;
    $$('.gw-tabs button', root).forEach((o) => o.classList.toggle('on', o === btn));
    if (mode === 'stress') showDistrict(null); else showWell(selected);
    setLegend(); render(wells.length);
  }));

  function animate() {
    cancelAnimationFrame(raf);
    if (reduceMotion) { render(wells.length); return; }
    let n = 0;
    (function step() { n += Math.max(3, wells.length / 60); render(n); if (n < wells.length) raf = requestAnimationFrame(step); })();
  }
  function start() {
    whenVisible(canvas, () => {
      if (played) return; played = true; animate();
      setTimeout(() => {
        if (!selected && mode === 'wells') { showWell(wells.find((p) => p.t === 'watch' && p.d === 'Sagar') || wells.find((p) => p.t === 'watch') || wells[0]); render(wells.length); }
      }, reduceMotion ? 0 : 1600);
    });
  }
  setLegend();
  const load = window.MP_GEO ? Promise.resolve(window.MP_GEO) : fetch('assets/mp-geo.json').then((res) => res.json());
  load.then((data) => { build(data); layout(); render(0); start(); })
    .catch(() => { panel.innerHTML = '<p class="gw-panel-sub">Map data could not load.</p>'; });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { layout(); render(played ? wells.length : 0); }, 150); });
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
    { label: 'Instagram', hint: '@rudrajadon18', run: open('https://www.instagram.com/rudrajadon18/') },
    { label: 'MP Groundwater Monitor (live)', hint: 'rudrajadon.in/mpgroundwater', run: open('/mpgroundwater/') },
    { label: 'IPL with Friends (live)', hint: 'rudrajadon.in/iplwithfriends', run: open('/iplwithfriends') },
    { label: 'InterviewIQ (live)', hint: 'rudrajadon.in/interviewiq', run: open('/interviewiq/') },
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
