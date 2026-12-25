/* Resolve catalog links within the selected standalone composition. */
(() => {
  'use strict';
  const first = selectors => selectors.map(selector => document.querySelector(selector)).find(Boolean);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank' || link.hasAttribute('download') || link.closest('.reference-controls, .import-reference-controls') || link.hasAttribute('data-bs-toggle')) return;
    const hash = link.getAttribute('href');
    if (hash.length < 2) return;
    let existing;
    try { existing = document.querySelector(hash); } catch { return; }
    if (existing) return;
    const name = hash.toLowerCase();
    let target;
    if (/faq|support|privacy|terms|help/.test(name)) {
      target = first(['#faq-panel-137b', 'body > footer']);
    } else if (/contact|consult|booking|appointment|schedule|callback/.test(name)) {
      target = first(['#layout-consultation', '#section-109', '#z-barber-craft-section-74', 'body > footer']);
    } else if (/shop|product|catalog|cart|store/.test(name)) {
      target = first(['#z-barber-square-products-247b', '#z-barber-featured-catalog-244', '#z-barber-discount-products-248b', '#industry-catalog', '#z-dermatology-signature-treatments', '#industrial-capabilities-114c']);
    } else if (/blog|article|insight|news|event|story|stories/.test(name)) {
      target = first(['#social-gallery', '.story-ribbon-143', '#section-186', 'body > footer']);
    } else if (/team|expert|grower/.test(name)) {
      target = first(['#section-3', '#z-barber-section-158', '#section-109', '#hero-zero']);
    } else if (/about|mission/.test(name)) {
      target = first(['#tech-statement-80b', '#mission-mosaic-83b', '#manufacturing-solutions-c', '#hero-zero']);
    } else if (/service|solution|feature|benefit|treatment|platform/.test(name)) {
      target = first(['#industrial-capabilities-114c', '#manufacturing-solutions-c', '#industry-catalog', '#dermatology-expertise', '#z-dermatology-featured-green-202b']);
    }
    target ||= first(['body > footer', '#hero-zero']);
    if (target) {
      event.preventDefault();
      event.stopImmediatePropagation();
      target.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'});
    }
  }, true);
})();
