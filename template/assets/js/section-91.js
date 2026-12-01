(() => {
  'use strict';
  const form = document.querySelector('#contact-split-91 [data-contact-split-form]');
  if (!form) return;
  const toggle = form.querySelector('.contact-split-91__toggle');
  const extra = form.querySelector('.contact-split-91__extra-fields');
  const aside = document.querySelector('#contact-split-91 .contact-split-91__aside');
  if (!toggle || !extra) return;
  function preserveAsideHeight() {
    if (!aside) return;
    // Measure the normal joined panels before the extra fields affect their row.
    const wasHidden = extra.hidden;
    extra.hidden = true;
    aside.style.removeProperty('height');
    const height = aside.getBoundingClientRect().height;
    aside.style.setProperty('height', `${height}px`, 'important');
    extra.hidden = wasHidden;
  }
  function setExpanded(expanded) {
    if (expanded) preserveAsideHeight();
    extra.hidden = !expanded;
    extra.disabled = !expanded;
    if (!expanded && aside) aside.style.removeProperty('height');
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.setAttribute('aria-label', `${expanded ? 'Hide' : 'Show'} additional contact fields`);
  }
  toggle.addEventListener('click', () => {
    setExpanded(toggle.getAttribute('aria-expanded') !== 'true');
  });
  form.addEventListener('reset', () => setExpanded(false));
  setExpanded(false);
  let formWidth = form.getBoundingClientRect().width;
  new ResizeObserver(() => {
    const width = form.getBoundingClientRect().width;
    if (Math.abs(width - formWidth) < 0.5) return;
    formWidth = width;
    if (!extra.hidden) preserveAsideHeight();
  }).observe(form);
  if (document.fonts) document.fonts.ready.then(() => {
    if (!extra.hidden) preserveAsideHeight();
  });
})();
