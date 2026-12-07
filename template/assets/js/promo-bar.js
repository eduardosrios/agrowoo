(() => {
  'use strict';

  const bar = document.querySelector('.promo-bar');
  if (!bar) return;

  const ticker = bar.querySelector('.promo-bar__ticker');
  ticker.addEventListener('keydown', event => {
    const positions = {
      ArrowLeft: ticker.scrollLeft - ticker.clientWidth,
      ArrowRight: ticker.scrollLeft + ticker.clientWidth,
      Home: 0,
      End: ticker.scrollWidth,
    };
    const left = positions[event.key];
    if (typeof left !== 'number') return;
    event.preventDefault();
    ticker.scrollTo({ left });
  });

  const slides = [...bar.querySelectorAll('[data-promo-slide]')];
  if (slides.length < 2) return;

  let current = 0;
  bar.querySelectorAll('[data-promo-step]').forEach(button => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const step = Number(button.dataset.promoStep);
      slides[current].hidden = true;
      current = (current + step + slides.length) % slides.length;
      slides[current].hidden = false;
    });
  });
})();
