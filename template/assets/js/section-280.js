/* Measure one complete sequence; repeat enough copies for a seamless wrap. */
(() => {
  'use strict';
  const root = document.querySelector('[data-barber-family="hospital"]')?.shadowRoot;
  const viewport = root?.querySelector('[data-import-number="280"] .bootstrap-row-209');
  if (!viewport) return;

  const group = document.createElement('div');
  group.className = 'topic-marquee__group';
  group.append(...viewport.childNodes);
  const track = document.createElement('div');
  track.className = 'topic-marquee__track';
  track.append(group);
  viewport.append(track);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, sequenceWidth = 0, viewportWidth = 0, animation;
  function sync() {
    const running = visible && !document.hidden && !viewport.matches(':focus-within');
    animation?.updatePlaybackRate(reducedMotion.matches ? 0.6 : 1);
    if (running) animation?.play();
    else animation?.pause();
  }
  function measure() {
    const width = group.getBoundingClientRect().width;
    const available = viewport.clientWidth;
    if (!width || !available || (width === sequenceWidth && available === viewportWidth)) return;
    const duration = animation?.effect.getTiming().duration;
    const phase = animation ? (Number(animation.currentTime || 0) % duration) / duration : 0;
    animation?.cancel();
    while (track.children.length > 1) track.lastElementChild.remove();
    const copies = Math.max(2, Math.ceil(available / width) + 1);
    for (let i = 1; i < copies; i++) {
      const clone = group.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.inert = true;
      track.append(clone);
    }
    sequenceWidth = width;
    viewportWidth = available;
    const nextDuration = width / 42 * 1000;
    animation = track.animate([
      {transform:'translate3d(0, 0, 0)'},
      {transform:`translate3d(${-width}px, 0, 0)`}
    ], {duration:nextDuration, iterations:Infinity, easing:'linear'});
    animation.currentTime = phase * nextDuration;
    sync();
  }
  const resize = new ResizeObserver(measure);
  resize.observe(viewport);
  resize.observe(group);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    sync();
  }).observe(viewport);
  viewport.addEventListener('focusin', sync);
  viewport.addEventListener('focusout', () => queueMicrotask(sync));
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
  measure();
  document.fonts.ready.then(measure);
})();
