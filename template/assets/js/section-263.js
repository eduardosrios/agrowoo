/* Keep half the desktop service-card row on each side of the color boundary. */
(() => {
  'use strict';
  const section = document.querySelector('[data-import-number="263"]');
  const rail = section?.querySelector('.body-section-118__rail');
  if (!rail) return;
  const cards = [...rail.querySelectorAll('article')];

  function align() {
    const height = Math.max(...cards.map(card => card.getBoundingClientRect().height));
    if (height > 0 && rail.style.getPropertyValue('--service-card-height') !== `${height}px`) {
      rail.style.setProperty('--service-card-height', `${height}px`);
    }
  }

  const observer = new ResizeObserver(align);
  cards.forEach(card => observer.observe(card));
  document.fonts.ready.then(align);
  align();
})();
