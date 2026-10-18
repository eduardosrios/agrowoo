(function () {
  'use strict';

  // Stable labels live on the HTML section, never on its current DOM index.
  var groups = [];
  document.querySelectorAll('[data-comparison-group]').forEach(function (section) {
    var controls = section.querySelector(':scope > .reference-controls');
    var label = section.getAttribute('data-comparison-group');
    if (!controls || !/^E[1-9]\d*$/.test(label)) return;

    var badge = document.createElement('span');
    badge.className = 'reference-controls__equivalence';
    badge.textContent = label;
    badge.setAttribute('aria-label', 'Similar section group ' + label);
    badge.title = 'Similar section group ' + label;
    controls.classList.add('reference-controls--grouped');
    controls.appendChild(badge);
    groups.push(controls);
  });

  function sizeGroups() {
    groups.forEach(function (controls) {
      var size = window.innerWidth <= 700 ? 45 : 60;
      var compact = controls.parentElement.getBoundingClientRect().height < size * 2 + 40 ||
        controls.parentElement.classList.contains('newsletter-strip-120');
      controls.classList.toggle('reference-controls--compact', compact);
      if (compact) size = 36;
      // Keep the four existing controls in their original two-by-two layout.
      // The fifth circle occupies a separate column without increasing height.
      controls.style.setProperty('--comparison-control-size', size + 'px');
      controls.style.setProperty('--comparison-control-font', (compact ? 12 : window.innerWidth <= 700 ? 16 : 22) + 'px');
      var columns = compact ? 5 : 3;
      controls.style.setProperty('grid-template-columns', 'repeat(' + columns + ',' + size + 'px)', 'important');
      controls.style.setProperty('grid-template-rows', 'repeat(' + (compact ? 1 : 2) + ',' + size + 'px)', 'important');
      Array.prototype.forEach.call(controls.children, function (button) {
        ['width', 'height', 'min-width', 'min-height'].forEach(function (property) {
          button.style.setProperty(property, size + 'px', 'important');
        });
        if (button.classList.contains('reference-controls__button')) {
          button.style.setProperty('font-size', (compact ? 12 : window.innerWidth <= 700 ? 16 : 22) + 'px', 'important');
        }
      });
    });
  }

  sizeGroups();
  window.addEventListener('resize', sizeGroups, { passive: true });
}());
