(function () {
  'use strict';

  var root = document.getElementById('innovation-rail-190');
  if (!root) return;
  var cards = Array.prototype.slice.call(root.querySelectorAll('.innovation-rail-190__card'));
  var buttons = cards.map(function (card) { return card.querySelector('.innovation-rail-190__icon-circle'); });
  var hoverMode = window.matchMedia('(min-width:992px) and (hover:hover) and (pointer:fine)');
  var selectedCard;
  root.querySelector('.innovation-rail-190__cards').style.setProperty('--innovation-collapsed-count', cards.length - 1);

  function openCard(card) {
    if (card === selectedCard) return;
    selectedCard = card;
    cards.forEach(function (item) {
      var active = item === card;
      item.classList.toggle('is-active', active);
      item.closest('.innovation-rail-190__column').classList.toggle('is-active', active);
      item.querySelector('.innovation-rail-190__icon-circle').setAttribute('aria-expanded', String(active));
      var panel = item.querySelector('.innovation-rail-190__lead-copy');
      panel.inert = !active;
      panel.setAttribute('aria-hidden', String(!active));
    });
    root.dispatchEvent(new Event('agrowoo:accordion-change', { bubbles: true }));
  }

  cards.forEach(function (card, index) {
    var button = buttons[index];
    var panel = card.querySelector('.innovation-rail-190__lead-copy');
    button.id = panel.id + '-toggle';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', button.id);
    card.addEventListener('pointerenter', function (event) {
      if (hoverMode.matches && event.pointerType !== 'touch' && !card.classList.contains('is-active')) openCard(card);
    });
    button.addEventListener('focus', function () { openCard(card); });
    card.addEventListener('click', function (event) {
      if (!event.target.closest('a')) openCard(card);
    });
    button.addEventListener('keydown', function (event) {
      var target;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = (index + 1) % buttons.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') target = (index + buttons.length - 1) % buttons.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = buttons.length - 1;
      if (target !== undefined) {
        event.preventDefault();
        buttons[target].focus();
      }
    });
  });
  root.addEventListener('transitionend', function (event) {
    if (event.propertyName === 'min-height' || event.propertyName === 'flex-basis') {
      root.dispatchEvent(new Event('agrowoo:accordion-change', { bubbles: true }));
    }
  });
  openCard(cards.filter(function (card) { return card.classList.contains('is-active'); })[0] || cards[0]);
}());
