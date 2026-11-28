/* Advance one brand, expanding its photo/details while the neighboring card contracts. */
(() => {
  'use strict';
  const roots = [document, ...[...document.querySelectorAll('[data-barber-family]')]
    .map(host => host.shadowRoot).filter(Boolean)];
  const section = roots.map(root => root.querySelector('[data-import-number="261"]')).find(Boolean);
  const viewport = section?.querySelector('.quality-brands__viewport');
  if (!viewport) return;
  const track = viewport.querySelector('.quality-brands__track');
  const templates = [...track.children].map(card => card.cloneNode(true));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 991.98px)');
  const stacked = matchMedia('(max-width: 575.98px)');
  const status = section.querySelector('.quality-brands__status');
  let current = 0;
  let busy = false;
  let queued = 0;
  let animations = [];
  let measuredWidth = 0;
  const indexAt = offset => (current + offset + templates.length * 2) % templates.length;

  function render() {
    track.replaceChildren(...[-1, 0, 1, 2, 3].map(offset => {
      const card = templates[indexAt(offset)].cloneNode(true);
      const hidden = offset < 0 || offset > (compact.matches ? 0 : 2);
      card.classList.toggle('is-current', offset === 0);
      card.setAttribute('aria-hidden', String(hidden));
      card.inert = hidden;
      card.querySelector('.quality-brand__details').setAttribute('aria-hidden', String(offset !== 0));
      card.querySelector('.quality-brand__photo').setAttribute('aria-hidden', String(offset !== 0));
      card.querySelector('.quality-brand__compact').setAttribute('aria-hidden', String(offset === 0));
      return card;
    }));
    section.dataset.currentBrand = templates[current].dataset.brand;
    status.textContent = `${templates[current].dataset.brand}: brand ${current + 1} of ${templates.length}`;
  }

  function measure() {
    const width = viewport.clientWidth;
    if (busy && width !== measuredWidth) animations.forEach(animation => animation.finish());
    measuredWidth = width;
    viewport.style.setProperty('--brand-column-px', `${width / (compact.matches ? 2 : 4)}px`);
    const contentHeight = Math.max(...[...track.querySelectorAll('.quality-brand__content')]
      .map(content => content.getBoundingClientRect().height));
    const height = window.innerWidth >= 1200 ? 375
      : Math.ceil(Math.max(375, contentHeight + (stacked.matches ? 300 : 50)));
    if (viewport.style.getPropertyValue('--brand-height') !== `${height}px`) {
      viewport.style.setProperty('--brand-height', `${height}px`);
    }
  }

  async function move(direction) {
    if (busy) { queued = direction; return; }
    busy = true;
    viewport.setAttribute('aria-busy', 'true');
    const outgoing = track.children[1];
    const incoming = track.children[1 + direction];
    const step = compact.matches ? 50 : 25;
    const palette = getComputedStyle(section);
    const surface = palette.getPropertyValue('--brand-surface').trim();
    const detail = palette.getPropertyValue('--brand-detail').trim();
    const accent = palette.getPropertyValue('--brand-accent').trim();
    const border = stacked.matches ? 'borderTopColor' : 'borderLeftColor';
    const timing = { duration: reduced.matches ? 600 : 1100, easing: 'cubic-bezier(.65, 0, .35, 1)', fill: 'both' };
    outgoing.classList.remove('is-current');
    incoming.classList.add('is-current');
    animations = [
      track.animate([{ transform: `translateX(${-step}%)` }, { transform: `translateX(${direction > 0 ? -2 * step : 0}%)` }], timing),
      outgoing.animate([{ width: `${2 * step}%` }, { width: `${step}%` }], timing),
      incoming.animate([{ width: `${step}%` }, { width: `${2 * step}%` }], timing)
    ];
    for (const [card, entering] of [[outgoing, false], [incoming, true]]) {
      animations.push(card.querySelector('.quality-brand__photo').animate([{ opacity: 1 }, { opacity: 1 }], timing));
      animations.push(card.querySelector('.quality-brand__details').animate([
        { opacity: 1, backgroundColor: entering ? surface : detail, [border]: entering ? 'rgba(200,243,89,0)' : accent },
        { opacity: 1, backgroundColor: entering ? detail : surface, [border]: entering ? accent : 'rgba(200,243,89,0)' }
      ], timing));
      animations.push(card.querySelector('.quality-brand__content').animate(entering ? [
        { opacity: 0, transform: `translateX(${direction * 16}px)`, offset: 0 },
        { opacity: 0, transform: `translateX(${direction * 16}px)`, offset: .25 },
        { opacity: 1, transform: 'translateX(0)', offset: 1 }
      ] : direction > 0 ? [
        { opacity: 1, transform: 'translateX(0)', offset: 0 },
        { opacity: 1, transform: 'translateX(0)', offset: .7 },
        { opacity: 0, transform: 'translateX(-16px)', offset: 1 }
      ] : [
        { opacity: 1, transform: 'translateX(0)', offset: 0 },
        { opacity: 0, transform: `translateX(${-direction * 16}px)`, offset: .5 },
        { opacity: 0, transform: `translateX(${-direction * 16}px)`, offset: 1 }
      ], timing));
      animations.push(card.querySelector('.quality-brand__compact').animate([
        { opacity: entering ? 1 : 0, transform: `translateY(${entering ? 0 : 12}px)`, offset: 0 },
        { opacity: 0, transform: `translateY(${entering ? -12 : 12}px)`, offset: entering ? .2 : .6 },
        { opacity: entering || direction > 0 ? 0 : 1, transform: `translateY(${entering ? -12 : 0}px)`, offset: 1 }
      ], timing));
    }
    await Promise.all(animations.map(animation => animation.finished.catch(() => {})));
    current = indexAt(direction);
    render();
    animations.forEach(animation => animation.cancel());
    animations = [];
    measure();
    viewport.setAttribute('aria-busy', 'false');
    busy = false;
    if (queued) { const next = queued; queued = 0; move(next); }
  }

  render();
  viewport.dataset.enhanced = 'true';
  measure();
  new ResizeObserver(measure).observe(viewport);
  document.fonts.ready.then(measure);
  compact.addEventListener('change', () => {
    animations.forEach(animation => animation.finish());
    if (!busy) render();
    measure();
  });
  section.querySelector('.body-section-76__carousel-prev').addEventListener('click', () => move(-1));
  section.querySelector('.body-section-76__carousel-next').addEventListener('click', () => move(1));
})();
