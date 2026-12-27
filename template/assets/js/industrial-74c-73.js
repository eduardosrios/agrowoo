(() => {
  'use strict';

  const sections = document.getElementById('agro-industrial-variants');
  if (!sections) return;

  sections.addEventListener('click', event => {
    const button = event.target.closest('button[data-button-href]');
    if (!button || !sections.contains(button)) return;
    const hash = button.dataset.buttonHref;
    if (!hash?.startsWith('#')) return;
    const target = document.getElementById(hash.slice(1));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({
      block: 'start',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  });
})();
