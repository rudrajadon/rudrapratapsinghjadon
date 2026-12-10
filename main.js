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
  const list = document.querySelector('.stack');
  if (!btn || !list) return;
  btn.addEventListener('click', () => {
    const open = list.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Show less' : 'Show full stack';
  });
})();

// Fade the side art out when the closing painting scrolls into view.
(() => {
  const end = document.querySelector('.closing');
  if (!end || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([e]) => {
    document.body.classList.toggle('art-hidden', e.isIntersecting);
  }, { rootMargin: '0px 0px -10% 0px' }).observe(end);
})();
