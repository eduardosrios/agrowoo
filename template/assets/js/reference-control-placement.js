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

  function place(controls) {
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
    var viewportInset = window.innerWidth <= 700 ? 8 : inset;
    var viewportMaxX = Math.max(viewportInset, document.documentElement.clientWidth - width - viewportInset);
    var maxX = Math.max(inset, parentBox.width - width - inset);
    var maxY = Math.max(inset, parentBox.height - height - inset);
    var protectedSelector = parent.classList.contains('section-repair')
      ? 'a, button, input, select, textarea, summary, h2, h3, p, label, .garden-stats-147__metric, .brand-rail-119__logo'
      : 'a, button, input, select, textarea, summary';
    var actions = Array.prototype.slice.call(parent.querySelectorAll(protectedSelector))
      .filter(function (node) { return !node.closest('.reference-controls') && visible(node); })
      .map(function (node) { return node.getBoundingClientRect(); });
    var candidates = [];

    function add(x, y) {
      var candidate = {
        left: Math.max(viewportInset, Math.min(viewportMaxX, parentBox.left + Math.max(inset, Math.min(maxX, x)))),
        top: parentBox.top + Math.max(inset, Math.min(maxY, y))
      };
      candidate.right = candidate.left + width;
      candidate.bottom = candidate.top + height;
      candidates.push(candidate);
    }

    // Preserve the original right-centred placement whenever it is safe.
    add(maxX, (parentBox.height - height) / 2);
    add(maxX, inset);
    add(maxX, maxY);
    add(inset, (parentBox.height - height) / 2);
    add(inset, inset);
    add(inset, maxY);

    for (var y = inset; y <= maxY; y += 32) {
      for (var x = inset; x <= maxX; x += 32) {
        add(x, y);
      }
    }

    var best = candidates[0];
    var lowest = Infinity;
    candidates.some(function (candidate) {
      var collisions = actions.reduce(function (count, action) {
        return count + (overlaps(candidate, action) ? 1 : 0);
      }, 0);
      if (collisions < lowest) {
        lowest = collisions;
        best = candidate;
      }
      return collisions === 0;
    });

    controls.style.top = Math.round(best.top - parentBox.top) + 'px';
    controls.style.left = Math.round(best.left - parentBox.left) + 'px';
    controls.dataset.controlPlacement = lowest === 0 ? 'clear' : 'least-overlap';
  }

  function placeAll() {
    Array.prototype.forEach.call(document.querySelectorAll('.reference-controls'), place);
  }

  function schedule() {
    window.requestAnimationFrame(placeAll);
  }

  if (document.readyState === 'complete') {
    schedule();
  } else {
    window.addEventListener('load', schedule, { once: true });
  }
  window.addEventListener('resize', schedule);
}());
