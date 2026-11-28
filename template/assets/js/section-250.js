/* Style signatures: one smooth leftward step every two seconds. */
(() => {
  'use strict';
  const roots = [document, ...[...document.querySelectorAll('[data-barber-family]')]
    .map(host => host.shadowRoot).filter(Boolean)];
  const section = roots.map(root => root.querySelector('[data-import-number="250"]')).find(Boolean);
  const viewport = section?.querySelector('.featured-press-logos');
  if (!viewport) return;

  const desktop = matchMedia('(min-width: 992px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const count = viewport.children.length;
  let track;
  let incoming;
  let animation;
  let timer;
  let visible = false;
  let distance = 0;
  let steps = 0;

  function schedule() {
    clearTimeout(timer);
    if (track && visible && !document.hidden) timer = setTimeout(advance, 2000);
  }

  function cancel() {
    animation?.cancel();
    animation = null;
    incoming?.remove();
    incoming = null;
  }

  function measure() {
    if (!track) return;
    const gap = parseFloat(getComputedStyle(viewport).columnGap) || 0;
    const width = (viewport.clientWidth - gap * (count - 1)) / count;
    if (width <= 0 || Math.abs(width + gap - distance) < 0.01) return;
    cancel();
    track.style.setProperty('--press-cell-width', `${width}px`);
    distance = width + gap;
    schedule();
  }

  function advance() {
    if (!track || !visible || document.hidden || animation || !distance) return;
    const first = track.firstElementChild;
    incoming = first.cloneNode(true);
    incoming.setAttribute('aria-hidden', 'true');
    incoming.inert = true;
    track.append(incoming);
    animation = track.animate([
      { transform: 'translateX(0)' },
      { transform: `translateX(-${distance}px)` }
    ], {
      duration: reducedMotion.matches ? 1400 : 1100,
      easing: 'cubic-bezier(.65, 0, .35, 1)',
      fill: 'forwards'
    });
    const current = animation;
    schedule();
    current.onfinish = () => {
      first.remove();
      incoming.removeAttribute('aria-hidden');
      incoming.inert = false;
      incoming = null;
      current.cancel();
      animation = null;
      section.dataset.pressSteps = String(++steps);
    };
  }

  function sync() {
    if (animation) {
      if (visible && !document.hidden) animation.play();
      else animation.pause();
    }
    schedule();
  }

  function layout() {
    if (desktop.matches && !track) {
      track = document.createElement('div');
      track.className = 'featured-press-track';
      for (const logo of [...viewport.children]) {
        const cell = document.createElement('div');
        cell.className = 'featured-press-cell';
        cell.append(logo);
        track.append(cell);
      }
      viewport.append(track);
      viewport.classList.add('is-carousel');
      distance = 0;
      measure();
    } else if (!desktop.matches && track) {
      clearTimeout(timer);
      cancel();
      viewport.append(...[...track.children].map(cell => cell.firstElementChild));
      track.remove();
      track = null;
      distance = 0;
      viewport.classList.remove('is-carousel');
    }
    sync();
  }

  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    sync();
  }).observe(viewport);
  new ResizeObserver(measure).observe(viewport);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  desktop.addEventListener('change', layout);
  layout();
})();
