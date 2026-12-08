(() => {
  'use strict';

  const strip = document.getElementById('hero-strip');
  const categoriesToggle = strip?.querySelector('.hero-strip__card--all-categories');
  if (categoriesToggle) {
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const collapsed = { height: '0px', paddingBlockStart: '0px', paddingBlockEnd: '0px', opacity: 0 };
    let sectionAnimation = null;
    let scrollFrame = 0;

    function sectionFrame(section) {
      const { height, paddingBlockStart, paddingBlockEnd, opacity } = getComputedStyle(section);
      return { height, paddingBlockStart, paddingBlockEnd, opacity };
    }

    function finishSectionToggle(section, open) {
      section.hidden = !open;
      if (!open) return;

      const start = window.scrollY;
      const inset = Math.min(120, window.innerHeight * 0.2);
      const { scrollHeight, clientHeight } = document.scrollingElement;
      const target = Math.max(0, Math.min(
        start + section.getBoundingClientRect().top - inset,
        scrollHeight - clientHeight
      ));
      if (reducedMotion.matches) {
        window.scrollTo({ top: target, behavior: 'instant' });
        return;
      }
      if (target === start) return;

      const started = performance.now();
      const duration = 560;
      function scrollStep(now) {
        const progress = Math.min(1, (now - started) / duration);
        const eased = 1 - (1 - progress) ** 3;
        window.scrollTo({ top: start + (target - start) * eased, behavior: 'instant' });
        scrollFrame = progress < 1 ? requestAnimationFrame(scrollStep) : 0;
      }
      scrollFrame = requestAnimationFrame(scrollStep);
    }

    function stopSectionScroll() {
      cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
    }

    for (const type of ['wheel', 'pointerdown', 'keydown']) {
      window.addEventListener(type, stopSectionScroll, { passive: true });
    }

    categoriesToggle.addEventListener('click', () => {
      const section = document.getElementById(categoriesToggle.getAttribute('aria-controls'));
      if (!section) return;

      stopSectionScroll();
      const open = categoriesToggle.getAttribute('aria-expanded') !== 'true';
      const from = section.hidden ? collapsed : sectionFrame(section);
      sectionAnimation?.cancel();
      sectionAnimation = null;

      categoriesToggle.setAttribute('aria-expanded', String(open));
      if (!open && section.contains(document.activeElement)) {
        categoriesToggle.focus({ preventScroll: true });
      }
      section.inert = !open;

      if (typeof section.animate !== 'function') {
        finishSectionToggle(section, open);
        return;
      }

      section.hidden = false;
      const fadeOnly = reducedMotion.matches;
      const to = open ? sectionFrame(section) : collapsed;
      const frames = fadeOnly ? [{ opacity: from.opacity }, { opacity: to.opacity }] : [
        { ...from, clipPath: 'inset(0)' },
        { ...to, clipPath: 'inset(0)' }
      ];
      const animation = section.animate(frames, {
        duration: fadeOnly ? 220 : 620,
        easing: fadeOnly ? 'linear' : 'ease-in-out',
        fill: 'both'
      });

      sectionAnimation = animation;
      animation.onfinish = () => {
        if (sectionAnimation !== animation) return;
        animation.cancel();
        sectionAnimation = null;
        finishSectionToggle(section, open);
      };
    });
  }

  strip?.querySelectorAll('.hero-strip__count').forEach(counter => {
    const quantity = counter.textContent.trim();
    if (/^[0-9]$/.test(quantity)) counter.textContent = quantity.padStart(2, '0');
  });
  const track = strip?.querySelector('.hero-strip__track');
  const cards = track?.querySelectorAll('.hero-strip__card');
  if (!cards || cards.length < 2) return;

  const accentUpdaters = [...track.querySelectorAll('.hero-strip__group')].map(group => {
    const title = group.querySelector('.hero-strip__group-title');
    const label = title.querySelector('.hero-strip__group-label');
    let hovered = null;
    let focused = null;

    function updateAccent() {
      const current = hovered || focused;
      if (!current) {
        group.style.removeProperty('--hero-strip-group-accent-width');
        return;
      }
      const titleBounds = title.getBoundingClientRect();
      const end = current.getBoundingClientRect().right - titleBounds.left;
      const width = Math.max(label.getBoundingClientRect().width, Math.min(titleBounds.width, end));
      group.style.setProperty('--hero-strip-group-accent-width', `${width}px`);
    }

    group.querySelectorAll('.hero-strip__card').forEach(card => {
      card.addEventListener('pointerenter', event => {
        if (event.pointerType === 'touch') return;
        hovered = card;
        updateAccent();
      });
      card.addEventListener('pointerleave', () => {
        hovered = null;
        updateAccent();
      });
      card.addEventListener('focusin', () => {
        focused = card;
        updateAccent();
      });
      card.addEventListener('focusout', () => {
        focused = null;
        updateAccent();
      });
    });
    return updateAccent;
  });

  const viewport = strip.querySelector('.hero-strip__viewport');
  const first = cards[0];
  const last = cards[cards.length - 1];
  const motion = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const leftEdgeInset = 115;
  const rightEdgeInset = 87;
  let pointerX = null;
  let position = 0;
  let velocity = 0;
  let minimum = 0;
  let maximum = 0;
  let viewportWidth = 0;
  let visible = false;
  let frame = 0;
  let previousTime = 0;

  function paint() {
    track.style.transform = position ? `translate3d(${position}px, 0, 0)` : '';
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previousTime = velocity = 0;
    track.style.removeProperty('will-change');
  }

  function measure() {
    viewportWidth = document.documentElement.clientWidth;
    // Read the card edges at their untransformed positions.
    maximum = Math.max(0, leftEdgeInset - first.getBoundingClientRect().left + position);
    minimum = Math.min(0, viewportWidth - rightEdgeInset - last.getBoundingClientRect().right + position);
  }

  function destination() {
    if (pointerX === null) return 0;
    const middle = viewportWidth / 2;
    const x = Math.max(0, Math.min(viewportWidth - 1, pointerX));
    return x <= middle
      ? maximum * (1 - x / middle)
      : minimum * (x - middle) / Math.max(1, viewportWidth - 1 - middle);
  }

  function tick(time) {
    frame = 0;
    if (!visible || document.hidden || !motion.matches) { stop(); return; }
    const target = destination();
    const offset = position - target;
    if (Math.abs(offset) <= .05 && Math.abs(velocity) <= .05) {
      position = target;
      paint();
      stop();
      return;
    }

    // Barber's critically damped spring keeps momentum when the mouse changes direction.
    const elapsed = previousTime ? Math.min(64, time - previousTime) / 1000 : 0;
    previousTime = time;
    const response = 2.5;
    const decay = Math.exp(-response * elapsed);
    const momentum = (velocity + response * offset) * elapsed;
    const next = target + (offset + momentum) * decay;
    position = Math.max(minimum, Math.min(maximum, next));
    velocity = position === next ? (velocity - response * momentum) * decay : 0;
    paint();
    frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (!visible || document.hidden || frame || !motion.matches) return;
    track.style.willChange = 'transform';
    frame = requestAnimationFrame(tick);
  }

  function onPointerMove(event) {
    if (event.pointerType === 'touch') return;
    pointerX = event.clientX;
    wake();
  }

  function resize() {
    accentUpdaters.forEach(update => update());
    if (!motion.matches) {
      stop();
      position = 0;
      paint();
      return;
    }
    measure();
    wake();
  }

  track.addEventListener('focusin', event => {
    if (!motion.matches || !event.target.matches(':focus-visible')) return;
    const card = event.target.closest('.hero-strip__card');
    if (!card) return;
    const { left, right } = card.getBoundingClientRect();
    const inset = 12;
    if (left >= inset && right <= viewportWidth - inset) return;
    stop();
    const shift = left < inset ? inset - left : viewportWidth - inset - right;
    position = Math.max(minimum, Math.min(maximum, position + shift));
    paint();
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) {
      document.addEventListener('pointermove', onPointerMove, { capture: true, passive: true });
      resize();
    } else {
      document.removeEventListener('pointermove', onPointerMove, true);
      stop();
    }
  }).observe(viewport);
  new ResizeObserver(resize).observe(viewport);
  motion.addEventListener('change', resize);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : resize());
})();
