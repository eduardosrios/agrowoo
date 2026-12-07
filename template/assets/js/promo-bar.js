(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.promo-bar').forEach(bar => {
    const slides = bar.querySelector('.promo-bar__slides');
    if (!slides || slides.children.length < 3) return;

    let finishSlide;
    bar.querySelectorAll('[data-promo-step]').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', () => {
        finishSlide?.();
        const forward = button.dataset.promoStep === '1';
        if (!forward) slides.prepend(slides.lastElementChild);

        const showCurrentPair = () => {
          if (forward) slides.append(slides.firstElementChild);
          Array.from(slides.children).forEach((slide, index) => {
            if (index < 2) slide.removeAttribute('aria-hidden');
            else slide.setAttribute('aria-hidden', 'true');
          });
        };

        if (reducedMotion.matches) {
          showCurrentPair();
          return;
        }

        const positions = ['translateX(0)', 'translateX(-50%)'];
        const animation = slides.animate({ transform: forward ? positions : positions.reverse() }, {
          duration: 240,
          easing: 'ease-out',
          fill: 'both',
        });
        finishSlide = () => {
          animation.onfinish = null;
          animation.cancel();
          showCurrentPair();
          finishSlide = undefined;
        };
        animation.onfinish = finishSlide;
      });
    });
  });
})();
