(() => {
  'use strict';
  const section = document.getElementById('mission-mosaic-83b');
  const gallery = section?.querySelector('.mission-mosaic-83__gallery');
  if (!gallery) return;

  const group = document.createElement('div');
  group.className = 'mission-mosaic-83__marquee-group';
  group.append(...gallery.children);
  const repeated = group.cloneNode(true);
  repeated.setAttribute('aria-hidden', 'true');
  repeated.querySelectorAll('img').forEach(image => image.alt = '');
  const track = document.createElement('div');
  track.className = 'mission-mosaic-83__marquee-track';
  track.append(group, repeated);
  gallery.append(track);

  // Two identical groups move exactly one group width: no empty end or reset jump.
  const motion = track.animate([
    { transform: 'translateX(0)' },
    { transform: 'translateX(-50%)' }
  ], { duration: 90000, iterations: Infinity, easing: 'linear' });
  motion.pause();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  function syncPlayback() {
    if (visible && !document.hidden && !reducedMotion.matches) motion.play();
    else motion.pause();
  }
  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    syncPlayback();
  }, { threshold: 0 });
  observer.observe(section);
  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', syncPlayback);
})();
