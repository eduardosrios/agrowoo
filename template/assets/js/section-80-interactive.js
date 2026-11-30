(() => {
  'use strict';
  const root = document.getElementById('tech-statement-80');
  if (!root) return;
  const buttons = [...root.querySelectorAll('.tech-statement-80__badge-option')];
  const detail = root.querySelector('.tech-statement-80__detail');
  if (buttons.length !== 4 || !detail) return;
  const title = detail.querySelector('h3');
  const description = detail.querySelector('p');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let animation = null;
  let version = 0;

  function writeCopy(button) {
    title.textContent = button.dataset.title;
    description.textContent = button.dataset.description;
  }

  function select(index) {
    buttons.forEach((button, i) => {
      button.classList.toggle('is-current', i === index);
      button.setAttribute('aria-pressed', String(i === index));
    });
  }

  async function activate(index) {
    if (index === current) return;
    current = index;
    const turn = ++version;
    select(index);
    const previous = getComputedStyle(detail);
    const opacity = previous.opacity;
    const transform = previous.transform;
    animation?.cancel();
    if (reducedMotion.matches) {
      writeCopy(buttons[index]);
      animation = null;
      detail.removeAttribute('aria-busy');
      return;
    }
    detail.setAttribute('aria-busy', 'true');
    animation = detail.animate([
      { opacity, transform },
      { opacity: 0, transform: 'translateX(12px)' }
    ], { duration: 140, easing: 'ease-out', fill: 'forwards' });
    try { await animation.finished; } catch { return; }
    if (turn !== version) return;
    writeCopy(buttons[index]);
    animation.cancel();
    animation = detail.animate([
      { opacity: 0, transform: 'translateX(12px)' },
      { opacity: 1, transform: 'translateX(0)' }
    ], { duration: 220, easing: 'ease-out' });
    try { await animation.finished; } catch { return; }
    if (turn === version) {
      animation = null;
      detail.removeAttribute('aria-busy');
    }
  }

  select(0);
  writeCopy(buttons[0]);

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
