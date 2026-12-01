(() => {
  'use strict';
  const sections = [...document.querySelectorAll('#mission-mosaic-83, #mission-mosaic-83b')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const durations = [84000, 108000, 96000, 132000, 78000, 116000, 148000, 92000, 124000];
  sections.forEach(section => {
    const gallery = section.querySelector('.mission-mosaic-83__gallery');
    if (!gallery) return;
    const motions = [];
    gallery.querySelectorAll('img').forEach((image, index) => {
      const badge = document.createElement('div');
      badge.className = 'mission-mosaic-83__badge';
      badge.dataset.maskIndex = index;
      image.replaceWith(badge);
      badge.append(image);
    });

    if (section.id === 'mission-mosaic-83b') {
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
      motions.push(motion);
    }

    gallery.querySelectorAll('.mission-mosaic-83__badge').forEach(badge => {
      const index = Number(badge.dataset.maskIndex);
      const rotation = index % 2 ? -360 : 360;
      const timing = { duration: durations[index], iterations: Infinity, easing: 'linear' };
      // Equal opposite transforms rotate the mask while keeping the photo upright.
      const mask = badge.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${rotation}deg)` }], timing);
      const photo = badge.firstElementChild.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${-rotation}deg)` }], timing);
      motions.push(mask, photo);
    });
    motions.forEach(motion => { motion.pause(); motion.currentTime = 0; });
    let visible = false;
    function syncPlayback() {
      motions.forEach(motion => {
        motion.updatePlaybackRate(reducedMotion.matches ? 0.5 : 1);
        if (visible && !document.hidden) motion.play();
        else motion.pause();
      });
    }
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting && entries[0].intersectionRatio > 0;
      syncPlayback();
    }, { threshold: [0, 0.001] });
    observer.observe(section);
    document.addEventListener('visibilitychange', syncPlayback);
    reducedMotion.addEventListener('change', syncPlayback);
  });
})();
