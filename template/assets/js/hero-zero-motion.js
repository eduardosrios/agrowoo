(() => {
  'use strict';

  const hero = document.getElementById('hero-zero');
  const slide = hero?.querySelector('.hero-zero__stage--featured');
  const photo = slide?.querySelector('.hero-zero__photo');
  const image = photo?.querySelector('.hero-zero__field');
  if (!image) return;

  const enabled = matchMedia('(min-width: 768px) and (any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
  const zoom = 1.08;
  const edge = 0.06;
  const horizontal = { position: 0.5, eased: 0.5, target: 0.5, travel: 0 };
  const vertical = { position: 0.5, eased: 0.5, target: 0.5, travel: 0 };
  const axes = [horizontal, vertical];
  let frame = 0;
  let previousTime = 0;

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
  }

  function pointerPosition(position, start, size) {
    // Reach both ends just inside the slide, even if a nearby control intercepts the pointer.
    return Math.max(0, Math.min(1, ((position - start) / size - edge) / (1 - 2 * edge)));
  }

  function onPointerMove(event) {
    if (event.pointerType === 'touch' || !enabled.matches) return;
    const { left, top, right, bottom, width, height } = slide.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      aim(0.5, 0.5);
      return;
    }
    aim(pointerPosition(event.clientX, left, width), pointerPosition(event.clientY, top, height));
  }

  // The next section's Bootstrap gutter overlaps the visible bottom edge of H0.
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      document.addEventListener('pointermove', onPointerMove, { capture: true, passive: true });
    } else {
      document.removeEventListener('pointermove', onPointerMove, true);
      aim(0.5, 0.5);
    }
  }).observe(slide);
  document.documentElement.addEventListener('pointerleave', () => aim(0.5, 0.5));
  document.addEventListener('pointercancel', () => aim(0.5, 0.5), true);
  image.addEventListener('load', resize);
  enabled.addEventListener('change', resize);
  new ResizeObserver(resize).observe(photo);
  resize();
})();
