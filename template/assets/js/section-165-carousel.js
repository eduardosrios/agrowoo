/* Continuous, direction-aware category movement for both farm market variants. */
(() => {
  'use strict';
  document.querySelectorAll('.farm-market-165').forEach(section => {
    const rail = section.querySelector('.farm-market-165__cards');
    const carousel = section.querySelector('.farm-market-165__carousel');
    if (!rail || !carousel || rail.children.length < 2) return;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const pending = [];
    let moving = false;
    let animations = [];
    let width = rail.getBoundingClientRect().width;

    async function move(direction) {
      if (moving) { pending.push(direction); return; }
      moving = true;
      carousel.setAttribute('aria-busy', 'true');
      const cards = [...rail.children];
      const first = cards[0].getBoundingClientRect();
      const last = cards.at(-1).getBoundingClientRect();
      const bounds = rail.getBoundingClientRect();
      const pitch = cards[1].getBoundingClientRect().left - first.left;
      const auxiliary = (direction > 0 ? cards[0] : cards.at(-1)).cloneNode(true);
      auxiliary.removeAttribute('id');
      auxiliary.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      auxiliary.inert = true;
      auxiliary.setAttribute('aria-hidden', 'true');
      auxiliary.dataset.carouselAuxiliary = '';
      Object.assign(auxiliary.style, {
        position: 'absolute',
        left: `${(direction > 0 ? last.left + pitch : first.left - pitch) - bounds.left}px`,
        top: `${first.top - bounds.top}px`,
        width: `${first.width}px`,
        height: `${first.height}px`,
        marginTop: '0',
        pointerEvents: 'none'
      });
      rail.append(auxiliary);
      animations = [...cards, auxiliary].map(card => card.animate([
        { transform: 'translateX(0)' },
        { transform: `translateX(${-direction * pitch}px)` }
      ], {
        duration: reducedMotion.matches ? 180 : 700,
        easing: 'cubic-bezier(.65, 0, .35, 1)',
        fill: 'both'
      }));
      await Promise.all(animations.map(animation => animation.finished.catch(() => {})));
      auxiliary.remove();
      if (direction > 0) rail.append(cards[0]);
      else rail.prepend(cards.at(-1));
      animations.forEach(animation => animation.cancel());
      animations = [];
      carousel.removeAttribute('aria-busy');
      moving = false;
      if (pending.length) move(pending.shift());
    }

    section.querySelector('.farm-market-165__arrow--previous')?.addEventListener('click', () => move(-1));
    section.querySelector('.farm-market-165__arrow--next')?.addEventListener('click', () => move(1));
    new ResizeObserver(() => {
      const nextWidth = rail.getBoundingClientRect().width;
      if (Math.abs(nextWidth - width) > .5) animations.forEach(animation => animation.cancel());
      width = nextWidth;
    }).observe(rail);
  });
})();
