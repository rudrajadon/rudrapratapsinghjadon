// Small enhancements only: copy email with a toast.
(() => {
  const toast = document.querySelector('.toast');
  let timer;
  const show = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 1800);
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.querySelector('[data-copy-label]');
      try {
        await navigator.clipboard.writeText(value);
        show('Email copied');
        if (label) {
          label.textContent = 'Copied';
          setTimeout(() => { label.textContent = 'Copy email'; }, 1800);
        }
      } catch {
        window.location.href = `mailto:${value}`;
      }
    });
  });
})();

(() => {
  const btn = document.querySelector('[data-stack-toggle]');
  const list = document.querySelector('[data-stack-more]');
  if (!btn || !list) return;
  btn.addEventListener('click', () => {
    const open = list.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Show less' : 'Show full stack';
  });
})();

// Side art dissolves gradually as the closing painting scrolls up, tied to scroll position.
(() => {
  const end = document.querySelector('.closing');
  const root = document.documentElement;
  if (!end) return;
  let queued = false;
  const update = () => {
    queued = false;
    const top = end.getBoundingClientRect().top;
    const vh = window.innerHeight;
    const t = Math.min(1, Math.max(0, (top - vh * 0.1) / (vh * 0.9)));
    root.style.setProperty('--art-fade', t.toFixed(3));
  };
  const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
