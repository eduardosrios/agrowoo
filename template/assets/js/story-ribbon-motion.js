/* Section 143: independent, seamless leftward marquees. */
(() => {
  'use strict';
  const section = document.querySelector('.story-ribbon-143');
  if (!section) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const startupEvents = ['pointermove', 'pointerover', 'pointerdown', 'scroll', 'wheel', 'touchstart', 'keydown'];
  let interacted = false;
  const lanes = [...section.querySelectorAll('.story-ribbon-143__row')].map((row, index) => {
    const group = document.createElement('div');
    group.className = 'story-ribbon-143__group';
    group.append(...row.childNodes);
    const track = document.createElement('div');
    track.className = 'story-ribbon-143__track';
    track.append(group);
    row.append(track);
    return { row, group, track, speed: index === 0 ? 42 : 36, visible: false, width: 0, viewport: 0, animation: null };
  });

  function sync(lane) {
    const running = interacted && lane.visible && !document.hidden;
    lane.row.dataset.marqueeRunning = String(running);
    // Keep the requested marquee visible with reduced motion, at a gentler speed.
    lane.animation?.updatePlaybackRate(reducedMotion.matches ? 0.6 : 1);
    if (running) lane.animation?.play();
    else lane.animation?.pause();
  }
  function measure(lane) {
    const width = lane.group.getBoundingClientRect().width;
    const viewport = lane.row.clientWidth;
    if (!width || !viewport || (width === lane.width && viewport === lane.viewport)) return;
    const phase = lane.animation ? (Number(lane.animation.currentTime || 0) % lane.animation.effect.getTiming().duration) / lane.animation.effect.getTiming().duration : 0;
    lane.animation?.cancel();
    while (lane.track.children.length > 1) lane.track.lastElementChild.remove();
    // A whole extra sequence remains beyond the viewport throughout the loop.
    const copies = Math.max(2, Math.ceil(viewport / width) + 1);
    for (let i = 1; i < copies; i++) {
      const clone = lane.group.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.inert = true;
      lane.track.append(clone);
    }
    lane.width = width;
    lane.viewport = viewport;
    const duration = width / lane.speed * 1000;
    lane.animation = lane.track.animate([
      { transform: 'translate3d(0, 0, 0)' },
      { transform: `translate3d(${-width}px, 0, 0)` }
    ], { duration, iterations: Infinity, easing: 'linear' });
    lane.animation.currentTime = phase * duration;
    sync(lane);
  }
  function arm() {
    interacted = true;
    startupEvents.forEach(type => window.removeEventListener(type, arm, true));
    lanes.forEach(sync);
  }
  startupEvents.forEach(type => window.addEventListener(type, arm, { capture: true, passive: true }));
  const visibility = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const lane = lanes.find(item => item.row === entry.target);
      lane.visible = entry.isIntersecting;
      sync(lane);
    });
  });
  const resize = new ResizeObserver(entries => {
    lanes.filter(lane => entries.some(entry => entry.target === lane.row || entry.target === lane.group)).forEach(measure);
  });
  lanes.forEach(lane => {
    measure(lane);
    visibility.observe(lane.row);
    resize.observe(lane.row);
    resize.observe(lane.group);
  });
  document.fonts.ready.then(() => lanes.forEach(measure));
  document.addEventListener('visibilitychange', () => lanes.forEach(sync));
  reducedMotion.addEventListener('change', () => lanes.forEach(sync));
})();
