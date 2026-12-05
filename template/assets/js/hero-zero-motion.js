(() => {
  'use strict';

  const hero = document.getElementById('hero-zero');
  const slider = hero?.querySelector('.hero-zero__slider');
  const slides = [...hero?.querySelectorAll('.hero-zero__stage') || []];
  if (!slider || !slides.length) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const zoom = 1.12;
  const edge = 0.06;
  const horizontal = { position: 0.5, eased: 0.5, target: 0.5, travel: 0 };
  const vertical = { position: 0.5, eased: 0.5, target: 0.5, travel: 0 };
  const axes = [horizontal, vertical];
  let frame = 0;
  let previousTime = 0;
  let pointer = null;
  let visible = false;
  let slide = null;
  let photo = null;
  let image = null;

  function paint() {
    const x = -horizontal.position * horizontal.travel;
    const y = -vertical.position * vertical.travel;
    image.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  function animate(time) {
    const elapsed = Math.max(0, Math.min(time - previousTime, 64));
    previousTime = time;
    const weight = 1 - Math.exp(-elapsed / (reducedMotion.matches ? 160 : 280));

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
    if (!image?.naturalWidth) return;
    if (horizontal.target === x && vertical.target === y) return;
    horizontal.target = x;
    vertical.target = y;
    if (frame) return;
    previousTime = performance.now();
    frame = requestAnimationFrame(animate);
  }

  function resize() {
    if (!image) return;
    if (!image.naturalWidth) {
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

  function selectCurrent() {
    const bounds = slider.getBoundingClientRect();
    const center = (bounds.left + bounds.right) / 2;
    const next = slides.reduce((closest, candidate) => {
      const candidateBox = candidate.getBoundingClientRect();
      const closestBox = closest.getBoundingClientRect();
      return Math.abs((candidateBox.left + candidateBox.right) / 2 - center) <
        Math.abs((closestBox.left + closestBox.right) / 2 - center) ? candidate : closest;
    });
    if (next === slide) return;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (image) {
      slide.removeAttribute('aria-current');
      image.style.removeProperty('width');
      image.style.removeProperty('height');
      image.style.removeProperty('transform');
      photoSize.disconnect();
    }
    for (const axis of axes) axis.position = axis.eased = axis.target = 0.5;
    slide = next;
    slide.setAttribute('aria-current', 'true');
    photo = slide.querySelector('.hero-zero__photo');
    image = photo.querySelector('.hero-zero__field');
    photoSize.observe(photo);
    resize();
  }

  const photoSize = new ResizeObserver(resize);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updateTarget();
  }).observe(slider);
  document.addEventListener('pointermove', onPointerMove, { capture: true, passive: true });
  document.documentElement.addEventListener('pointerleave', resetPointer);
  document.addEventListener('pointercancel', resetPointer, true);
  window.addEventListener('resize', () => {
    selectCurrent();
    resize();
  });
  slider.addEventListener('scroll', selectCurrent, { passive: true });
  for (const candidate of slides) {
    candidate.removeAttribute('aria-current');
    candidate.querySelector('.hero-zero__field').addEventListener('load', () => {
      if (candidate === slide) resize();
    });
  }
  selectCurrent();
})();
