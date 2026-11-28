(() => {
  'use strict';
  const form = document.querySelector('#contact-split-91 [data-contact-split-form]');
  if (!form) return;
  const toggle = form.querySelector('.contact-split-91__toggle');
  const extra = form.querySelector('.contact-split-91__extra-fields');
  if (!toggle || !extra) return;
  function setExpanded(expanded) {
    extra.hidden = !expanded;
    extra.disabled = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.setAttribute('aria-label', `${expanded ? 'Hide' : 'Show'} additional contact fields`);
  }
  toggle.addEventListener('click', () => {
    setExpanded(toggle.getAttribute('aria-expanded') !== 'true');
  });
  form.addEventListener('reset', () => setExpanded(false));
  setExpanded(false);
})();
