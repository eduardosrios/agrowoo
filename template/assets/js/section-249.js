/* Partner carousel: one leftward step every three seconds, matching the studio motion. */
(() => {
  'use strict';
  const roots = [document, ...[...document.querySelectorAll('[data-barber-family]')]
    .map(host => host.shadowRoot).filter(Boolean)];
  const section = roots.map(root => root.querySelector('[data-import-number="249"]')).find(Boolean);
  const viewport = section?.querySelector('.partners-slate-viewport');
  const track = viewport?.querySelector('.partners-slate-logos');
  if (!track || track.children.length < 2) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let timer;
  let animation;
  let cellWidth = 0;
  let steps = 0;

  function schedule() {
    clearTimeout(timer);
    if (visible && !document.hidden) timer = setTimeout(advance, 3000);
  }

  function measure() {
    const count = Number(getComputedStyle(viewport).getPropertyValue('--partner-visible')) || 4;
    const width = viewport.getBoundingClientRect().width / count;
    if (!width || Math.abs(width - cellWidth) < 0.01) return;
    animation?.cancel();
    animation = null;
    cellWidth = width;
    viewport.style.setProperty('--partner-cell-width', `${width}px`);
    // Keep two buffered cells beyond the visible marks throughout each slide.
    while (track.children.length < count + 2) {
      const clone = track.firstElementChild.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.inert = true;
      track.append(clone);
    }
    schedule();
  }

  function advance() {
    if (!visible || document.hidden || animation || !cellWidth) return;
    const first = track.firstElementChild;
    animation = track.animate([
      { transform: 'translateX(0)' },
      { transform: `translateX(-${cellWidth}px)` }
    ], {
      duration: reducedMotion.matches ? 1600 : 1200,
      easing: 'cubic-bezier(.65, 0, .35, 1)',
      fill: 'forwards'
    });
    const current = animation;
    // Include the slide in the cadence: starts remain three seconds apart.
    schedule();
    current.onfinish = () => {
      track.append(first);
      current.cancel();
      if (animation === current) animation = null;
      section.dataset.partnerSteps = String(++steps);
    };
  }

  function sync() {
    if (animation) {
      if (visible && !document.hidden) animation.play();
      else animation.pause();
    }
    schedule();
  }

  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    sync();
  }).observe(viewport);
  new ResizeObserver(measure).observe(viewport);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  measure();
})();
