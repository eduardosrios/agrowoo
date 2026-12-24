/* Keep only the service price tags as wide as the largest displayed price. */
(() => {
  const list = document.querySelector(
    '#z-dermatology-signature-treatments .zi-dermatology-signature-treatment-prices'
  );
  if (!list) return;

  const desktop = window.matchMedia('(min-width: 992px)');
  let frame = 0;

  function updateWidths() {
    if (!desktop.matches) return;

    const tags = [...list.querySelectorAll('li > span:last-child')];
    if (!tags.length) return;

    const widest = Math.max(...tags.map(tag => {
      const range = document.createRange();
      range.selectNodeContents(tag);
      return range.getBoundingClientRect().width;
    }));
    const width = Math.max(68, Math.ceil(widest) + 48) + 'px';

    tags.forEach(tag => {
      tag.style.setProperty('--signature-treatment-price-tag-width', width);
    });
  }

  function scheduleUpdate() {
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(updateWidths);
  }

  document.fonts.ready.then(scheduleUpdate);
  document.fonts.addEventListener('loadingdone', scheduleUpdate);
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  new MutationObserver(scheduleUpdate).observe(list, {
    childList: true,
    characterData: true,
    subtree: true
  });
  scheduleUpdate();
})();
