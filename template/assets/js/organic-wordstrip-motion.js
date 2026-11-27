/* Section 169: a measured sequence with enough copies to cover every loop. */
(() => {
  'use strict';
  const section = document.getElementById('organic-wordstrip-169');
  const viewport = section?.querySelector('.organic-wordstrip-169__line');
  if (!viewport) return;
  const group = document.createElement('div');
  group.className = 'organic-wordstrip-169__group';
  group.append(...viewport.childNodes);
  const track = document.createElement('div');
  track.className = 'organic-wordstrip-169__track';
  track.append(group);
  viewport.append(track);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const startupEvents = ['pointermove', 'pointerover', 'pointerdown', 'scroll', 'wheel', 'touchstart', 'keydown'];
  let interacted = false, visible = false, width = 0, viewportWidth = 0, animation;
  function sync() {
    const running = interacted && visible && !document.hidden;
    viewport.dataset.marqueeRunning = String(running);
    animation?.updatePlaybackRate(reducedMotion.matches ? 0.6 : 1);
    if (running) animation?.play();
    else animation?.pause();
  }
  function measure() {
    const nextWidth = group.getBoundingClientRect().width;
    const nextViewport = viewport.clientWidth;
    if (!nextWidth || !nextViewport || (nextWidth === width && nextViewport === viewportWidth)) return;
    const duration = animation?.effect.getTiming().duration;
    const phase = animation ? (Number(animation.currentTime || 0) % duration) / duration : 0;
    animation?.cancel();
    while (track.children.length > 1) track.lastElementChild.remove();
    const copies = Math.max(2, Math.ceil(nextViewport / nextWidth) + 1);
    for (let i = 1; i < copies; i++) {
      const clone = group.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.inert = true;
      track.append(clone);
    }
    width = nextWidth;
    viewportWidth = nextViewport;
    const nextDuration = width / 42 * 1000;
    animation = track.animate([
      { transform: 'translate3d(0, 0, 0)' },
      { transform: `translate3d(${-width}px, 0, 0)` }
    ], { duration: nextDuration, iterations: Infinity, easing: 'linear' });
    animation.currentTime = phase * nextDuration;
    sync();
  }
  function arm() {
    interacted = true;
    startupEvents.forEach(type => window.removeEventListener(type, arm, true));
    sync();
  }
  startupEvents.forEach(type => window.addEventListener(type, arm, { capture:true, passive:true }));
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    sync();
  }).observe(viewport);
  const resize = new ResizeObserver(measure);
  resize.observe(viewport);
  resize.observe(group);
  measure();
  document.fonts.ready.then(measure);
  document.addEventListener('visibilitychange', sync);
  reducedMotion.addEventListener('change', sync);
})();
