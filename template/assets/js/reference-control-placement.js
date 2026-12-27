(function () {
  'use strict';

  function visible(node) {
    var style = window.getComputedStyle(node);
    var box = node.getBoundingClientRect();
    return style.display !== 'none' && style.visibility !== 'hidden' && box.width > 0 && box.height > 0;
  }

  function overlaps(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  function place(controls, compactAttempt) {
    var parent = controls.parentElement;
    if (!parent || !visible(parent)) return;

    controls.style.top = '0px';
    controls.style.right = 'auto';
    controls.style.bottom = 'auto';
    controls.style.left = '0px';
    controls.style.transform = 'none';

    var parentBox = parent.getBoundingClientRect();
    var controlBox = controls.getBoundingClientRect();
    var width = controlBox.width;
    var height = controlBox.height;
    var inset = 16;
    // Its tablet-height strip has only a shallow clear band above the title.
    if (parent.classList.contains('newsletter-strip-120') &&
        controls.classList.contains('reference-controls--compact') && parentBox.height < 120) inset = 4;
    var viewportInset = window.innerWidth <= 700 ? 8 : inset;
    var viewportMaxX = Math.max(viewportInset, document.documentElement.clientWidth - width - viewportInset);
    var landscape = null;
    if (parent.matches('#hero-zero, #hero-zero-b')) {
      var slider = parent.querySelector('.hero-zero__slider');
      var sliderBox = slider.getBoundingClientRect();
      var header = parent.querySelector('.hero-zero__header');
      var guideBox = (header || slider.querySelector('.hero-zero__track')).getBoundingClientRect();
      var guideLeft = header ? guideBox.left : sliderBox.left + (sliderBox.width - guideBox.width) / 2;
      landscape = { left: guideLeft, right: guideLeft + guideBox.width, top: sliderBox.top, height: sliderBox.height };
    }
    var minX = landscape ? Math.max(inset, landscape.left - parentBox.left) : inset;
    var maxX = Math.max(minX, (landscape ? landscape.right - parentBox.left : parentBox.width - inset) - width);
    var maxY = Math.max(inset, parentBox.height - height - inset);
    var protectedSelector = parent.classList.contains('section-repair') || controls.classList.contains('reference-controls--grouped')
      ? 'a, button, input, select, textarea, summary, h1, h2, h3, p, label, .faq-panel-137__answer, .garden-stats-147__metric, .brand-rail-119__logo'
      : 'a, button, input, select, textarea, summary';
    if (parent.id === 'smart-solutions-163') protectedSelector += ', .smart-solutions-163__card > div';
    if (parent.id === 'smart-solutions-163b') protectedSelector += ', .smart-solutions-163b__card > div, .smart-solutions-163b__metrics .template-column__inner';
    if (['eco-transition-2b', 'eco-transition-2c', 'eco-transition-2d'].includes(parent.id)) protectedSelector += ', .eco-stat';
    if (parent.classList.contains('organic-hero-122')) protectedSelector += ', .organic-hero-122__benefits';
    if (['innovation-panel-81', 'innovation-panel-81c', 'innovation-panel-81e', 'innovation-panel-81f'].includes(parent.id)) protectedSelector += ', .innovation-panel-81__stats article';
    if (parent.id === 'service-gallery') protectedSelector += ', .service-gallery__values';
    if (parent.matches('#hero-zero, #hero-zero-b')) protectedSelector += ', h1, h2, p';
    if (parent.id === 'innovation-rail-190') protectedSelector += ', .innovation-rail-190__vertical, .innovation-rail-190__lead-copy';
    var actions = Array.prototype.slice.call(parent.querySelectorAll(protectedSelector))
      .filter(function (node) { return !node.closest('.reference-controls') && visible(node); })
      .map(function (node) { return { box: node.getBoundingClientRect(), weight: node.matches('a, button, input, select, textarea, summary') ? 1000 : 1 }; });
    if (parent.matches('#hero-zero, #hero-zero-b')) {
      var stripControls = parent.querySelector(':scope > #hero-strip > .reference-controls');
      if (stripControls && visible(stripControls)) actions.push({ box: stripControls.getBoundingClientRect(), weight: 1000 });
    }
    var candidates = [];

    function add(x, y) {
      var candidate = {
        left: Math.max(viewportInset, Math.min(viewportMaxX, parentBox.left + Math.max(minX, Math.min(maxX, x)))),
        top: parentBox.top + Math.max(inset, Math.min(maxY, y))
      };
      candidate.right = candidate.left + width;
      candidate.bottom = candidate.top + height;
      candidates.push(candidate);
    }

    if (landscape) {
      // Center the controls in H0's third step, below the right-hand photo.
      var offset = window.innerWidth < 768
        ? landscape.height - height - inset
        : landscape.height * 0.625 - height / 2;
      add(maxX, landscape.top - parentBox.top + offset);
    }

    // Preserve the original right-centred placement whenever it is safe.
    add(maxX, (parentBox.height - height) / 2);
    add(maxX, inset);
    add(maxX, maxY);
    add(minX, (parentBox.height - height) / 2);
    add(minX, inset);
    add(minX, maxY);

    // Native gutters leave a precise mobile slot beside this section's CTA.
    // Its answer is a div, so protect that text as well as paragraphs/buttons.
    if (parent.id === 'faq-panel-137' || parent.id === 'faq-panel-137b') {
      var intro = parent.querySelector('.faq-panel-137__intro p');
      if (intro) add(maxX, intro.getBoundingClientRect().bottom - parentBox.top + 8);
    }

    for (var y = inset; y <= maxY; y += 32) {
      for (var x = minX; x <= maxX; x += 32) {
        add(x, y);
      }
    }

    var best = candidates[0];
    var lowest = Infinity;
    candidates.some(function (candidate) {
      var collisions = actions.reduce(function (count, action) {
        return count + (overlaps(candidate, action.box) ? action.weight : 0);
      }, 0);
      if (collisions < lowest) {
        lowest = collisions;
        best = candidate;
      }
      return collisions === 0;
    });

    if (lowest > 0 && controls.classList.contains('reference-controls--grouped') &&
        !controls.classList.contains('reference-controls--compact') && !compactAttempt) {
      controls.classList.add('reference-controls--compact');
      controls.style.setProperty('--comparison-control-size', '36px');
      controls.style.setProperty('grid-template-columns', 'repeat(5,36px)', 'important');
      controls.style.setProperty('grid-template-rows', '36px', 'important');
      Array.prototype.forEach.call(controls.children, function (button) {
        ['width', 'height', 'min-width', 'min-height'].forEach(function (property) { button.style.setProperty(property, '36px', 'important'); });
      });
      return place(controls, true);
    }

    if (lowest >= 1000 && controls.classList.contains('reference-controls--compact') && compactAttempt !== 2) {
      // A narrow gap between links can fit the small two-row arrangement.
      controls.classList.remove('reference-controls--compact');
      controls.style.setProperty('grid-template-columns', 'repeat(3,36px)', 'important');
      controls.style.setProperty('grid-template-rows', 'repeat(2,36px)', 'important');
      return place(controls, 2);
    }

    controls.style.top = Math.round(best.top - parentBox.top) + 'px';
    if (landscape) {
      controls.style.left = 'auto';
      controls.style.right = parentBox.right - best.right + 'px';
    } else {
      controls.style.left = Math.round(best.left - parentBox.left) + 'px';
    }
    controls.dataset.controlPlacement = lowest === 0 ? 'clear' : 'least-overlap';
  }

  function placeAll() {
    Array.prototype.forEach.call(document.querySelectorAll('.reference-controls'), function (controls) { place(controls, false); });
  }

  function schedule() {
    // Layout adapters also run on resize. Measure after their frame has settled.
    window.requestAnimationFrame(function () { window.requestAnimationFrame(placeAll); });
  }

  if (document.readyState === 'complete') {
    schedule();
  } else {
    window.addEventListener('load', schedule, { once: true });
  }
  window.addEventListener('resize', schedule);
  var accordionScheduled = false;
  document.addEventListener('agrowoo:accordion-change', function (event) {
    if (event.target.id !== 'innovation-rail-190' || accordionScheduled) return;
    accordionScheduled = true;
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        accordionScheduled = false;
        var controls = event.target.querySelector(':scope > .reference-controls');
        if (controls) place(controls, false);
      });
    });
  });
}());
