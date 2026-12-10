// Tiny interaction layer: reveal on scroll, click ripples, card spotlight.
// Does nothing when the visitor prefers reduced motion.
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduce) {
  const root = document.documentElement;
  const targets = document.querySelectorAll<HTMLElement>('[data-reveal]');

  if ('IntersectionObserver' in window && targets.length) {
    // Anything already on screen shows immediately; the rest reveals as it scrolls in.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    targets.forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in');
      else io.observe(el);
    });
    root.classList.add('motion');
  }

  document.addEventListener('pointerdown', (ev) => {
    const btn = (ev.target as Element).closest<HTMLElement>('.btn');
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const dot = document.createElement('span');
    dot.className = 'ripple';
    dot.style.left = `${ev.clientX - r.left}px`;
    dot.style.top = `${ev.clientY - r.top}px`;
    btn.appendChild(dot);
    dot.addEventListener('animationend', () => dot.remove());
  });

  document.addEventListener(
    'pointermove',
    (ev) => {
      const card = (ev.target as Element).closest<HTMLElement>('.card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${ev.clientX - r.left}px`);
      card.style.setProperty('--my', `${ev.clientY - r.top}px`);
    },
    { passive: true },
  );
}
