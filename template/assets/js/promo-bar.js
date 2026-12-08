(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.promo-bar').forEach(bar => {
    const slides = bar.querySelector('.promo-bar__slides');
    const controls = bar.querySelector('.promo-bar__controls');
    if (!controls || !slides || slides.children.length < 2) return;

    const offers = Array.from(slides.children);
    const markers = controls.querySelectorAll('.promo-bar__marker');
    controls.hidden = false;
    let finishSlide;
    const placeControls = () => {
      if (finishSlide) return;
      const offer = slides.firstElementChild.firstElementChild;
      const badge = offer.querySelector('.promo-bar__price-badge-background');
      const right = Math.max(offer.getBoundingClientRect().right, badge?.getBoundingClientRect().right ?? 0);
      const bounds = bar.getBoundingClientRect();
      const left = Math.min(right - bounds.left + 8, bounds.width - controls.offsetWidth - 4);
      bar.style.setProperty('--promo-controls-left', `${left}px`);
    };

    controls.querySelectorAll('[data-promo-step]').forEach(button => {
      button.addEventListener('click', () => {
        finishSlide?.();
        const forward = button.dataset.promoStep === '1';
        if (!forward) slides.prepend(slides.lastElementChild);

        const showCurrentOffer = () => {
          if (forward) slides.append(slides.firstElementChild);
          Array.from(slides.children).forEach((slide, index) => {
            if (index === 0) slide.removeAttribute('aria-hidden');
            else slide.setAttribute('aria-hidden', 'true');
          });
          markers.forEach((marker, index) => {
            marker.toggleAttribute('data-current', offers[index] === slides.firstElementChild);
          });
          placeControls();
        };

        if (reducedMotion.matches) {
          showCurrentOffer();
          return;
        }

        const positions = ['translateX(0)', 'translateX(-100%)'];
        const animation = slides.animate({ transform: forward ? positions : positions.reverse() }, {
          duration: 240,
          easing: 'ease-out',
          fill: 'both',
        });
        finishSlide = () => {
          animation.onfinish = null;
          animation.cancel();
          finishSlide = undefined;
          showCurrentOffer();
        };
        animation.onfinish = finishSlide;
      });
    });

    placeControls();
    const observer = new ResizeObserver(placeControls);
    observer.observe(bar);
    offers.forEach(slide => observer.observe(slide.firstElementChild));
  });
})();
