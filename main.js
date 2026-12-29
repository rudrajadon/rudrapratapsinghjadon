// Email: every email link and button copies the address and says so, because a
// mailto: link silently does nothing when the visitor has no mail app set up.
(() => {
  const toast = document.querySelector('.toast');
  let timer;
  const show = (msg, email) => {
    if (!toast) return;
    toast.textContent = msg;
    const link = document.createElement('a');
    link.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Write in Gmail ↗';
    toast.append(link);
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 6000);
  };

  const copy = async (email) => {
    try {
      await navigator.clipboard.writeText(email);
      show('Email copied', email);
      return true;
    } catch {
      show(email, email);
      return false;
    }
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const label = btn.querySelector('[data-copy-label]');
      if (await copy(btn.getAttribute('data-copy')) && label) {
        label.textContent = 'Copied';
        setTimeout(() => { label.textContent = 'Copy email'; }, 1800);
      }
    });
  });

  // The mail app still opens where there is one.
  document.querySelectorAll('a[href^="mailto:"]').forEach((a) => {
    a.addEventListener('click', () => { copy(a.getAttribute('href').slice(7)); });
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
