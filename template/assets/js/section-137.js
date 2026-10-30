(function () {
  'use strict';

  var section = document.getElementById('faq-panel-137');
  if (!section) return;

  var entries = Array.from(section.querySelectorAll('.faq-panel-137__item')).map(function (item, index) {
    var button = item.querySelector('.faq-panel-137__question');
    var answer = item.querySelector('.faq-panel-137__answer');
    var icon = button.querySelector('i');

    button.id = button.id || 'faq-panel-137-question-' + (index + 1);
    answer.id = answer.id || 'faq-panel-137-answer-' + (index + 1);
    button.setAttribute('aria-controls', answer.id);
    answer.setAttribute('aria-labelledby', button.id);
    answer.setAttribute('role', 'region');

    if (icon) {
      var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      var chevron = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      svg.setAttribute('viewBox', '0 0 640 512');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      chevron.setAttribute('points', '96,160 320,384 544,160');
      svg.appendChild(chevron);
      icon.classList.add('faq-panel-137__chevron');
      icon.replaceChildren(svg);
    }

    return { item: item, button: button, answer: answer, icon: icon };
  });

  function setOpen(entry, open) {
    entry.item.classList.toggle('is-open', open);
    entry.button.setAttribute('aria-expanded', String(open));
    entry.answer.hidden = !open;
    if (entry.icon) {
      entry.icon.classList.toggle('fa-chevron-up', open);
      entry.icon.classList.toggle('fa-chevron-down', !open);
    }
  }

  var initial = entries.find(function (entry) { return entry.item.classList.contains('is-open'); });
  entries.forEach(function (entry) {
    setOpen(entry, entry === initial);
    entry.button.addEventListener('click', function () {
      var open = entry.button.getAttribute('aria-expanded') !== 'true';
      entries.forEach(function (other) { setOpen(other, other === entry && open); });
    });
  });
}());
