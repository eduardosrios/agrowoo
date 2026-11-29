(() => {
  'use strict';

  const root = document.querySelector('[data-barber-family="childcare"]')?.shadowRoot;
  const section = root?.querySelector('[data-import-number="226"]');
  if (!section) return;

  const cards = [...section.querySelectorAll('.safe-space__grid article')];
  const select = current => {
    cards.forEach(card => card.classList.toggle('is-current', card === current));
  };

  select(cards[1]);
  cards.forEach(card => {
    card.addEventListener('pointerenter', () => select(card));
    card.addEventListener('focusin', () => select(card));
  });
})();
