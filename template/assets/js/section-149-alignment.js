(() => {
  'use strict';
  document.querySelectorAll('.farm-solutions-149:not(#farm-solutions-149d)').forEach(section => {
    const body = section.querySelector('.farm-solutions-149__body');
    const photo = section.querySelector('.farm-solutions-149__visual');
    const icons = [...section.querySelectorAll('.farm-solutions-149__item > i')];
    if (!body || !photo || icons.length !== 6) return;
    const diagonal = Math.SQRT1_2;
    const positions = [
      [-diagonal, -diagonal], [-1, 0], [-diagonal, diagonal],
      [diagonal, -diagonal], [1, 0], [diagonal, diagonal]
    ];
    let previous = '';
    function align() {
      const frame = body.getBoundingClientRect();
      const circle = photo.getBoundingClientRect();
      const x = circle.x + circle.width / 2 - frame.x;
      const y = circle.y + circle.height / 2 - frame.y;
      const radius = Math.min(circle.width, circle.height) / 2;
      if (section.querySelector('.farm-solutions-149__footer')) {
        const row = body.querySelector(':scope > .row');
        const bottom = row ? row.getBoundingClientRect().bottom : circle.bottom;
        body.style.setProperty('--farm-footer-offset', `${circle.bottom - bottom - 50}px`);
      }
      const geometry = `${x},${y},${radius}`;
      if (!radius || geometry === previous) return;
      previous = geometry;
      body.style.setProperty('--farm-orbit-center-x', `${x}px`);
      body.style.setProperty('--farm-orbit-center-y', `${y}px`);
      icons.forEach((icon, index) => {
        icon.style.setProperty('--farm-orbit-x', `${positions[index][0] * radius}px`);
        icon.style.setProperty('--farm-orbit-y', `${positions[index][1] * radius}px`);
      });
      section.dataset.orbitAligned = 'true';
    }
    const observer = new ResizeObserver(align);
    observer.observe(body);
    observer.observe(photo);
    document.fonts.ready.then(align);
    align();
  });
})();
