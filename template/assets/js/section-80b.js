(() => {
  'use strict';
  const root = document.getElementById('tech-statement-80b');
  if (!root) return;
  const items = [...root.querySelectorAll('.tech-statement-80b__item')];
  const buttons = items.map(item => item.querySelector('button'));
  let current = -1;
  function activate(index) {
    if (index === current) return;
    current = index;
    items.forEach((item, i) => {
      const active = i === index;
      item.classList.toggle('is-current', active);
      buttons[i].classList.toggle('is-current', active);
      buttons[i].setAttribute('aria-pressed', String(active));
      const detail = item.querySelector('.tech-statement-80__detail');
      detail.inert = !active;
      detail.setAttribute('aria-hidden', String(!active));
    });
  }
  activate(0);

  buttons.forEach((button, index) => {
    // Layout movement alone must not select a badge beneath a stationary pointer.
    button.addEventListener('pointermove', () => activate(index));
    button.addEventListener('focus', () => activate(index));
    button.addEventListener('click', () => activate(index));
    button.addEventListener('keydown', event => {
      let target;
      if (event.key === 'ArrowRight') target = (index + 1) % buttons.length;
      if (event.key === 'ArrowLeft') target = (index + buttons.length - 1) % buttons.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = buttons.length - 1;
      if (target === undefined) return;
      event.preventDefault();
      buttons[target].focus();
    });
  });
})();
