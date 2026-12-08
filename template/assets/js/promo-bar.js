(() => {
  'use strict';

  const rotationInterval = 4000;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.promo-bar').forEach(bar => {
    const offers = Array.from(bar.querySelectorAll('.promo-bar__slides > li'));
    if (offers.length < 2) return;

    let current = 0;
    let started = false;
    let inViewport = false;
    let hovered = window.matchMedia('(hover: hover)').matches && bar.matches(':hover');
    let timer;
    let cancelTransition;

    function canRotate() {
      if (!started || !inViewport || hovered || document.hidden) return false;

      const { top, bottom } = bar.getBoundingClientRect();
      return bottom > 0 && top < window.innerHeight;
    }

    function syncRotation() {
      window.clearTimeout(timer);
      if (canRotate()) {
        timer = window.setTimeout(advance, rotationInterval);
      } else {
        cancelTransition?.();
      }
    }

    function spinBadge(offer, from, to, duration, easing) {
      if (reducedMotion.matches) return;

      return offer.querySelector('.promo-bar__price-badge-background')?.animate(
        { rotate: [from, to] },
        { duration, easing }
      );
    }

    function advance() {
      if (!canRotate()) return;
      timer = window.setTimeout(advance, rotationInterval);

      const next = (current + 1) % offers.length;
      const outgoing = offers[current];
      const incoming = offers[next];
      const distance = Math.min(360, bar.clientWidth * 0.75);
      const options = { duration: 600, easing: 'ease-in-out', fill: 'both' };

      const exit = outgoing.animate({
        opacity: [1, 0],
        transform: ['translateX(0)', `translateX(-${distance}px)`]
      }, options);
      const enter = incoming.animate({
        visibility: 'visible',
        opacity: [0, 1],
        transform: [`translateX(${distance}px)`, 'translateX(0)']
      }, options);
      const exitSpin = spinBadge(outgoing, '0deg', '-360deg', options.duration, 'ease-in');
      const enterSpin = spinBadge(incoming, '360deg', '0deg', 1000, 'ease-out');

      function finishSlideMotion() {
        enter.onfinish = null;
        exit.cancel();
        enter.cancel();
        cancelTransition = undefined;
      }

      cancelTransition = () => {
        finishSlideMotion();
        exitSpin?.cancel();
        enterSpin?.cancel();
      };

      enter.onfinish = () => {
        if (!canRotate()) {
          cancelTransition();
          return;
        }

        outgoing.setAttribute('aria-hidden', 'true');
        incoming.removeAttribute('aria-hidden');
        current = next;
        finishSlideMotion();
      };
    }

    const firstInteraction = new AbortController();
    const interactionOptions = { signal: firstInteraction.signal, passive: true };

    function startRotation(event) {
      if (!event.isTrusted) return;
      firstInteraction.abort();
      started = true;
      syncRotation();
    }

    for (const type of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'click']) {
      window.addEventListener(type, startRotation, { ...interactionOptions, capture: true });
    }
    document.addEventListener('scroll', startRotation, interactionOptions);

    for (const type of ['pointerenter', 'pointerleave']) {
      bar.addEventListener(type, event => {
        if (event.pointerType === 'touch') return;
        hovered = type === 'pointerenter';
        syncRotation();
      });
    }

    document.addEventListener('visibilitychange', syncRotation);

    const observer = new IntersectionObserver(([entry]) => {
      inViewport = entry.isIntersecting;
      syncRotation();
    });
    observer.observe(bar);
  });
})();
