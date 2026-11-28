/* Move the care gallery as one continuous rail before rotating its cards. */
(() => {
  'use strict';
  const section = document.querySelector('[data-barber-family="hospital"]')?.shadowRoot
    ?.querySelector('[data-import-number="288"]');
  const gallery = section?.querySelector('.body-section-100-gallery');
  if (!gallery) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let moving = false, queuedDirection = 0;
  gallery.style.position = 'relative';
  gallery.setAttribute('aria-live', 'polite');
  // Crop and tone belong to the image, independent of its next gallery position.
  [...gallery.children].forEach(card => {
    const image = card.querySelector('img');
    const style = getComputedStyle(image);
    image.style.objectPosition = style.objectPosition;
    image.style.filter = style.filter;
  });

  function move(direction) {
    if (moving) { queuedDirection = direction; return; }
    const cards = [...gallery.children];
    if (cards.length < 2) return;
    const first = cards[0].getBoundingClientRect();
    const last = cards.at(-1).getBoundingClientRect();
    const reorder = () => direction > 0 ? gallery.append(cards[0]) : gallery.prepend(cards.at(-1));
    // The small-screen reference stacks its cards instead of sliding a row.
    if (Math.abs(first.top - last.top) > 1) { reorder(); return; }

    moving = true;
    gallery.setAttribute('aria-busy', 'true');
    const bounds = gallery.getBoundingClientRect();
    const pitch = cards[1].getBoundingClientRect().left - first.left;
    const auxiliary = (direction > 0 ? cards[0] : cards.at(-1)).cloneNode(true);
    auxiliary.removeAttribute('id');
    auxiliary.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
    auxiliary.classList.add('body-section-100-auxiliary');
    auxiliary.setAttribute('aria-hidden', 'true');
    auxiliary.inert = true;
    Object.assign(auxiliary.style, {
      position:'absolute',
      left:`${(direction > 0 ? last.left + pitch : first.left - pitch) - bounds.left}px`,
      top:`${first.top - bounds.top}px`,
      width:`${first.width}px`,
      marginTop:'0',
      pointerEvents:'none'
    });
    gallery.append(auxiliary);
    const animations = [...cards, auxiliary].map(card => card.animate([
      {transform:'translateX(0)'},
      {transform:`translateX(${-direction * pitch}px)`}
    ], {duration:reducedMotion.matches ? 850 : 1100, easing:'cubic-bezier(.65, 0, .35, 1)', fill:'both'}));

    Promise.all(animations.map(animation => animation.finished.catch(() => {}))).then(() => {
      auxiliary.remove();
      reorder();
      animations.forEach(animation => animation.cancel());
      gallery.removeAttribute('aria-busy');
      moving = false;
      if (queuedDirection) {
        const nextDirection = queuedDirection;
        queuedDirection = 0;
        move(nextDirection);
      }
    });
  }

  section.querySelectorAll('header button').forEach((button,index) => {
    button.addEventListener('click', () => move(index ? 1 : -1));
  });
})();
