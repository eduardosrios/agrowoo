(() => {
  'use strict';

  function initializeHero(hero) {
  const slider = hero?.querySelector('.hero-zero__slider');
  const slides = [...hero?.querySelectorAll('.hero-zero__stage') || []];
  if (!slider || !slides.length) return;

  const autoplayEnabled = false; // Temporarily paused at the user's request.
  const panResponse = 650;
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
  let autoplay = 0;
  let slideFrame = 0;
  let badgeSlide = null;
  let badgeAnimation = null;

  function spinBadge(candidate) {
    if (!visible || !candidate || candidate === badgeSlide) return;
    // Stop the outgoing badge; only the newly current slide gets an entry spin.
    badgeAnimation?.cancel();
    badgeSlide = candidate;
    badgeAnimation = candidate.querySelector('.hero-zero__badge').animate(
      [{ transform: 'rotate(360deg)' }, { transform: 'rotate(0deg)' }],
      { duration: 900, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)', composite: 'add' }
    );
  }

  function stopSlideMotion() {
    if (slideFrame) cancelAnimationFrame(slideFrame);
    slideFrame = 0;
    slider.style.removeProperty('scroll-snap-type');
  }

  function followingSlide() {
    return slide.nextElementSibling || slide.parentElement.firstElementChild;
  }

  function prepareFollowingSlides() {
    const track = slide.parentElement;
    if (!slideFrame && slides.length > 2 && !slide.nextElementSibling?.nextElementSibling) {
      // Keep the next preview in place before the current card reaches the end of the row.
      const before = slide.getBoundingClientRect().left;
      const snapping = slider.style.scrollSnapType;
      slider.style.scrollSnapType = 'none';
      while (!slide.nextElementSibling?.nextElementSibling) track.append(track.firstElementChild);
      slider.scrollBy({ left: slide.getBoundingClientRect().left - before, behavior: 'instant' });
      if (snapping) slider.style.scrollSnapType = snapping;
      else slider.style.removeProperty('scroll-snap-type');
    }
    let upcoming = slide;
    for (let index = 0; index < Math.min(2, slides.length - 1); index++) {
      upcoming = upcoming.nextElementSibling || track.firstElementChild;
      const upcomingImage = upcoming.querySelector('.hero-zero__field');
      if (upcomingImage.loading !== 'eager') upcomingImage.loading = 'eager';
    }
  }

  function advanceSlide() {
    if (!visible || document.hidden || slides.length < 2 || slideFrame) return;
    // Native smooth scrolling can be disabled by the browser or system settings.
    // Animate the scroll position directly, with snapping suspended until the card lands.
    slider.style.scrollSnapType = 'none';
    const next = followingSlide();
    if (next === slide.parentElement.firstElementChild) {
      // Move the first card behind the last without changing the visible composition.
      const before = slide.getBoundingClientRect().left;
      slide.parentElement.append(next);
      slider.scrollBy({ left: slide.getBoundingClientRect().left - before, behavior: 'instant' });
    }
    const bounds = slider.getBoundingClientRect();
    const nextBounds = next.getBoundingClientRect();
    const from = slider.scrollLeft;
    const distance = (nextBounds.left + nextBounds.right - bounds.left - bounds.right) / 2;
    const started = performance.now();
    function step(time) {
      const progress = Math.min(1, (time - started) / 1000);
      const eased = progress * progress * (3 - 2 * progress);
      slider.scrollTo({ left: from + distance * eased, behavior: 'instant' });
      if (progress < 1) {
        slideFrame = requestAnimationFrame(step);
      } else {
        stopSlideMotion();
        selectCurrent();
      }
    }
    slideFrame = requestAnimationFrame(step);
  }

  function updateAutoplay() {
    clearInterval(autoplay);
    if (!visible || document.hidden) stopSlideMotion();
    autoplay = autoplayEnabled && visible && !document.hidden ? setInterval(advanceSlide, 3000) : 0;
  }

  function paint() {
    const x = -horizontal.position * horizontal.travel;
    const y = -vertical.position * vertical.travel;
    image.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  function animate(time) {
    const elapsed = Math.max(0, Math.min(time - previousTime, 64));
    previousTime = time;
    const weight = 1 - Math.exp(-elapsed / panResponse);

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
    if (next === slide) {
      prepareFollowingSlides();
      return;
    }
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
    spinBadge(slide);
    photo = slide.querySelector('.hero-zero__photo');
    image = photo.querySelector('.hero-zero__field');
    photoSize.observe(photo);
    resize();
    prepareFollowingSlides();
  }

  const photoSize = new ResizeObserver(resize);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) spinBadge(slide);
    updateTarget();
    updateAutoplay();
  }).observe(slider);
  document.addEventListener('visibilitychange', updateAutoplay);
  document.addEventListener('pointermove', onPointerMove, { capture: true, passive: true });
  document.documentElement.addEventListener('pointerleave', resetPointer);
  document.addEventListener('pointercancel', resetPointer, true);
  window.addEventListener('resize', () => {
    stopSlideMotion();
    selectCurrent();
    resize();
  });
  slider.addEventListener('scroll', selectCurrent, { passive: true });
  slider.addEventListener('pointerdown', stopSlideMotion, { passive: true });
  slider.addEventListener('wheel', stopSlideMotion, { passive: true });
  slider.addEventListener('keydown', stopSlideMotion);
  for (const candidate of slides) {
    candidate.removeAttribute('aria-current');
    candidate.querySelector('.hero-zero__field').addEventListener('load', () => {
      if (candidate === slide) resize();
    });
  }
  selectCurrent();
  }

  document.querySelectorAll('#hero-zero, #hero-zero-b').forEach(initializeHero);
})();
