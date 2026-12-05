(() => {
  'use strict';

  const hero = document.getElementById('hero-zero');
  const slide = hero?.querySelector('.hero-zero__stage--featured');
  const photo = slide?.querySelector('.hero-zero__photo');
  const image = photo?.querySelector('.hero-zero__field');
  if (!image) return;

  const enabled = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  const zoom = 1.12;
  const edge = 0.06;
  const horizontal = { position: 0.5, eased: 0.5, target: 0.5, travel: 0 };
  const vertical = { position: 0.5, eased: 0.5, target: 0.5, travel: 0 };
  const axes = [horizontal, vertical];
  let frame = 0;
  let previousTime = 0;
  let pointer = null;
  let visible = false;

  function paint() {
    const x = -horizontal.position * horizontal.travel;
    const y = -vertical.position * vertical.travel;
    image.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  function animate(time) {
    const elapsed = Math.max(0, Math.min(time - previousTime, 64));
    previousTime = time;
    const weight = 1 - Math.exp(-elapsed / 80);

    // Ease twice for a gradual start and stop. Both values stay inside the available travel.
    let moving = false;
    for (const axis of axes) {
      axis.eased += (axis.target - axis.eased) * weight;
      axis.position += (axis.eased - axis.position) * weight;
      if (Math.abs(axis.target - axis.position) < 0.00025 && Math.abs(axis.target - axis.eased) < 0.00025) {
        axis.position = axis.eased = axis.target;
      } else {
        moving = true;
      }
    }
    paint();
    frame = moving ? requestAnimationFrame(animate) : 0;
  }

  function aim(x, y) {
    if (!enabled.matches || !image.naturalWidth) return;
    if (horizontal.target === x && vertical.target === y) return;
    horizontal.target = x;
    vertical.target = y;
    if (frame) return;
    previousTime = performance.now();
    frame = requestAnimationFrame(animate);
  }

  function resize() {
    if (!enabled.matches || !image.naturalWidth) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      for (const axis of axes) axis.position = axis.eased = axis.target = 0.5;
      image.style.removeProperty('width');
      image.style.removeProperty('height');
      image.style.removeProperty('transform');
      return;
    }

    const { width, height } = photo.getBoundingClientRect();
    const scale = zoom * Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const imageWidth = Math.ceil(image.naturalWidth * scale);
    const imageHeight = Math.ceil(image.naturalHeight * scale);
    horizontal.travel = imageWidth - width;
    vertical.travel = imageHeight - height;
    image.style.width = `${imageWidth}px`;
    image.style.height = `${imageHeight}px`;
    paint();
    updateTarget();
  }

  function pointerPosition(position, size) {
    // Keep the full range reachable near the viewport edge.
    return Math.max(0, Math.min(1, (position / size - edge) / (1 - 2 * edge)));
  }

  function updateTarget() {
    if (!visible) return;
    if (!pointer) {
      aim(0.5, 0.5);
      return;
    }
    aim(
      pointerPosition(pointer.x, document.documentElement.clientWidth),
      pointerPosition(pointer.y, document.documentElement.clientHeight)
    );
  }

  function onPointerMove(event) {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    pointer = { x: event.clientX, y: event.clientY };
    updateTarget();
  }

  function resetPointer() {
    pointer = null;
    updateTarget();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateTarget();
  }).observe(slide);
  document.addEventListener('pointermove', onPointerMove, { capture: true, passive: true });
  document.documentElement.addEventListener('pointerleave', resetPointer);
  document.addEventListener('pointercancel', resetPointer, true);
  window.addEventListener('resize', updateTarget);
  image.addEventListener('load', resize);
  enabled.addEventListener('change', resize);
  new ResizeObserver(resize).observe(photo);
  resize();
})();
