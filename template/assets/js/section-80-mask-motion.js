(() => {
  'use strict';
  const namespace = 'http://www.w3.org/2000/svg';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const moving = new Set();
  const speeds = [65, -78, 56, -70];
  let frame = 0;
  let previousTime = 0;

  function element(name, attributes) {
    const node = document.createElementNS(namespace, name);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  }

  function schedule() {
    if (frame && (!moving.size || document.hidden)) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    if (!frame && moving.size && !document.hidden) {
      previousTime = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function tick(time) {
    const seconds = Math.min((time - previousTime) / 1000, 0.064);
    previousTime = time;
    moving.forEach(state => {
      const target = state.engaged ? state.speed * (reducedMotion.matches ? 0.3 : 1) : 0;
      const ramp = state.engaged ? 0.22 : 0.4;
      const decay = Math.exp(-seconds / ramp);
      // Integrate the velocity ramp: no jump in angle or speed on enter/re-entry/leave.
      state.angle = (state.angle + target * seconds + (state.velocity - target) * ramp * (1 - decay)) % 360;
      state.velocity = target + (state.velocity - target) * decay;
      state.mask.setAttribute('transform', `rotate(${state.angle.toFixed(4)} 50 50)`);
      if (!state.engaged && Math.abs(state.velocity) < 0.02) {
        state.velocity = 0;
        moving.delete(state);
      }
    });
    frame = moving.size ? requestAnimationFrame(tick) : 0;
  }

  document.querySelectorAll('#tech-statement-80, #tech-statement-80b').forEach(section => {
    let visible = false;
    const refresh = [];
    section.querySelectorAll('.tech-statement-80__badge-option').forEach((button, index) => {
      const original = button.querySelector('.tech-statement-80__badge-photo');
      if (!original) return;
      const id = `${section.id}-rotating-mask-${index}`;
      const scene = element('svg', {
        class: 'tech-statement-80__mask-scene', viewBox: '0 0 100 100',
        'aria-hidden': 'true', focusable: 'false'
      });
      const definitions = element('defs', {});
      const mask = element('mask', {
        id, maskUnits: 'userSpaceOnUse', maskContentUnits: 'userSpaceOnUse',
        x: 0, y: 0, width: 100, height: 100, 'mask-type': 'alpha'
      });
      // Reuse the exact existing silhouette and crop. Only this mask asset rotates.
      const silhouette = element('image', {
        href: new URL('assets/images/8648586.svg', document.baseURI).href,
        x: -9.75, y: -9.75, width: 119.5, height: 119.5
      });
      const photo = element('image', {
        href: original.currentSrc || original.src, x: 0, y: 0, width: 100, height: 100,
        preserveAspectRatio: 'xMidYMid slice', mask: `url(#${id})`
      });
      mask.append(silhouette);
      definitions.append(mask);
      scene.append(definitions, photo);
      original.replaceWith(scene);

      const state = { mask: silhouette, speed: speeds[index % speeds.length], angle: 0, velocity: 0, engaged: false };
      let hovered = false;
      let focused = false;
      function engage() {
        state.engaged = button.classList.contains('is-current') || hovered || focused;
        if (!visible) {
          // Freeze the phase offscreen; resume with the same smooth speed ramp.
          state.velocity = 0;
          moving.delete(state);
        } else if (state.engaged || state.velocity) moving.add(state);
        schedule();
      }
      refresh.push(engage);
      button.addEventListener('pointerenter', event => {
        if (event.pointerType === 'touch') return;
        hovered = true;
        engage();
      });
      button.addEventListener('pointerleave', () => { hovered = false; engage(); });
      button.addEventListener('focus', () => { focused = button.matches(':focus-visible'); engage(); });
      button.addEventListener('blur', () => { focused = false; engage(); });
    });
    const visibility = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting && entries[0].intersectionRatio > 0;
      refresh.forEach(engage => engage());
    }, { threshold: [0, 0.001] });
    visibility.observe(section);
    // Selection can change through pointer, keyboard, or click in either layout.
    const selection = new MutationObserver(records => {
      if (records.some(record => record.target.matches('.tech-statement-80__badge-option'))) {
        refresh.forEach(engage => engage());
      }
    });
    selection.observe(section, { subtree: true, attributes: true, attributeFilter: ['class'] });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
    else schedule();
  });
})();
