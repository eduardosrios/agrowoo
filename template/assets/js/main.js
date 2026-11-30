(function ($) {
  'use strict';

  const dialog = document.querySelector('[data-search-dialog]');
  const searchToggle = document.querySelector('[data-search-toggle]');
  const searchInput = document.getElementById('site-search');

  if (dialog && searchToggle) {
    searchToggle.addEventListener('click', function () {
      dialog.showModal();
      window.setTimeout(function () { searchInput.focus(); }, 80);
    });
  }

  $(document).on('click', 'a[href^="#"]', function (event) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      event.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  document.querySelectorAll('[data-service-accordion]').forEach(function (accordion) {
    accordion.querySelectorAll('button').forEach(function (button) {
      button.addEventListener('click', function () {
        accordion.querySelectorAll('article').forEach(function (item) {
          const active = item.contains(button);
          item.classList.toggle('is-active', active);
          item.querySelector('button').setAttribute('aria-expanded', String(active));
        });
      });
    });
  });

  document.querySelectorAll('.solution-panel-82__item').forEach(function (button) {
    button.addEventListener('click', function () {
      document.querySelectorAll('.solution-panel-82__item').forEach(function (item) {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
    });
  });

  document.querySelectorAll('[data-faq-showcase]').forEach(function (faq) {
    faq.querySelectorAll('.faq-showcase-88__question').forEach(function (button) {
      button.addEventListener('click', function () {
        faq.querySelectorAll('.faq-showcase-88__item').forEach(function (item) {
          const active = item.contains(button);
          item.classList.toggle('is-open', active);
          item.querySelector('.faq-showcase-88__question').setAttribute('aria-expanded', String(active));
        });
      });
    });
  });

  document.querySelectorAll('[data-contact-split-form]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      const status = form.querySelector('.contact-split-91__status');
      status.textContent = 'Thank you — your request has been received.';
      form.reset();
    });
  });

  document.querySelectorAll('[data-newsletter-band]').forEach(function (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      form.querySelector('.newsletter-band-92__status').textContent = 'You are subscribed. Thank you!';
      form.reset();
    });
  });

  document.querySelectorAll('.agtech-hero-98').forEach(function (hero) {
    const image = hero.querySelector('[data-agtech-image]');
    const scenes = ['assets/images/tea-hills.jpg', 'assets/images/lush-tea-hills.jpg', 'assets/images/hero-field.jpg'];
    let index = 0;
    function setScene(next) {
      index = (next + scenes.length) % scenes.length;
      image.src = scenes[index];
    }
    hero.querySelector('[data-agtech-prev]').addEventListener('click', function () { setScene(index - 1); });
    hero.querySelector('[data-agtech-next]').addEventListener('click', function () { setScene(index + 1); });
  });

  document.querySelectorAll('.farm-solutions-99').forEach(function (section) {
    const image = section.querySelector('[data-farm-solutions-image]');
    const scenes = ['assets/images/hero-field.jpg', 'assets/images/tea-hills.jpg', 'assets/images/lush-tea-hills.jpg'];
    section.querySelectorAll('[data-farm-solution]').forEach(function (button) {
      button.addEventListener('click', function () {
        const index = Number(button.dataset.farmSolution);
        image.src = scenes[index];
        section.querySelectorAll('.farm-solutions-99__tab').forEach(function (tab) {
          tab.classList.toggle('is-active', tab.contains(button));
        });
      });
    });
  });
document.querySelectorAll('[data-support-faq]').forEach(function(faq){faq.querySelectorAll('.support-faq-100__question').forEach(function(button){button.addEventListener('click',function(){faq.querySelectorAll('.support-faq-100__item').forEach(function(item){var active=item.contains(button);var itemButton=item.querySelector('.support-faq-100__question');var icon=itemButton.querySelector('i');item.classList.toggle('is-open',active);itemButton.setAttribute('aria-expanded',String(active));icon.classList.toggle('fa-minus',active);icon.classList.toggle('fa-plus',!active);});});});});
document.querySelectorAll('[data-partner-rail]').forEach(function (rail) {
  const track = rail.querySelector('.selling-partners-108__track');
  if (!track || track.children.length < 6 || track.children.length % 2 !== 0) return;
  const cards = [...track.children];
  cards.forEach(card => card.querySelectorAll('img').forEach(image => image.loading = 'eager'));
  const columnCount = cards.length / 2;
  const viewport = document.createElement('div');
  viewport.className = 'selling-partners-108__viewport';
  track.before(viewport);
  viewport.append(track);
  track.classList.remove('row', 'g-4');
  // Each slide is one column of the existing three-column, two-row grid.
  for (let i = 0; i < columnCount; i += 1) {
    const column = document.createElement('div');
    column.className = 'selling-partners-108__column';
    [i, i + columnCount].forEach(index => {
      cards[index].dataset.partnerIndex = String(index);
      column.append(cards[index]);
    });
    track.append(column);
  }
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pending = [];
  let busy = false;
  let motion = null;

  async function rotate(direction) {
    const previous = direction === 'previous';
    const incoming = previous ? track.lastElementChild : track.children[3 % columnCount];
    await Promise.all([...incoming.querySelectorAll('img')].map(image => image.decode().catch(() => {})));
    const original = previous ? track.lastElementChild : track.firstElementChild;
    const clone = original.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.inert = true;
    clone.querySelectorAll('img').forEach(image => image.loading = 'eager');
    const step = original.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap);
    if (previous) track.prepend(clone);
    else track.append(clone);

    motion = track.animate([
      { transform: `translateX(${previous ? -step : 0}px)` },
      { transform: `translateX(${previous ? 0 : -step}px)` }
    ], {
      duration: reducedMotion.matches ? 0 : 700,
      easing: 'cubic-bezier(.22, .61, .36, 1)',
      fill: 'both'
    });
    try { await motion.finished; } catch { /* Always settle the requested column order. */ }
    if (previous) track.prepend(original);
    else track.append(original);
    clone.remove();
    motion.cancel();
    motion = null;
  }

  async function drain() {
    if (busy) return;
    busy = true;
    viewport.setAttribute('aria-busy', 'true');
    rail.dataset.partnerAnimating = 'true';
    while (pending.length) await rotate(pending.shift());
    rail.dataset.partnerAnimating = 'false';
    viewport.removeAttribute('aria-busy');
    busy = false;
  }
  rail.querySelectorAll('[data-partner-shift]').forEach(button => {
    button.addEventListener('click', () => {
      pending.push(button.dataset.partnerShift);
      drain();
    });
  });
  let viewportWidth = viewport.clientWidth;
  new ResizeObserver(() => {
    const width = viewport.clientWidth;
    if (width !== viewportWidth) motion?.finish();
    viewportWidth = width;
  }).observe(viewport);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) motion?.finish();
  });
});
document.querySelectorAll('[data-footer-primary-form]').forEach(function(form){form.addEventListener('submit',function(event){event.preventDefault();var status=form.parentElement.querySelector('.footer-section-1__status');status.textContent='You are on the list. Welcome to Agrowoo.';form.reset();});});
document.querySelectorAll('[data-footer-secondary-form]').forEach(function(form){form.addEventListener('submit',function(event){event.preventDefault();var status=form.parentElement.querySelector('.footer-section-2__status');status.textContent='Field updates are on their way.';form.reset();});});
var primaryNav=document.querySelector('[data-primary-nav]');
var navMenuToggle=document.querySelector('[data-nav-menu-toggle]');
if(primaryNav){
  var closeSubmenus=function(exceptItem){primaryNav.querySelectorAll('[data-nav-item]').forEach(function(item){if(item!==exceptItem){item.classList.remove('is-open');var toggle=item.querySelector('[data-nav-submenu-toggle]');if(toggle){toggle.setAttribute('aria-expanded','false');}}});};
  primaryNav.querySelectorAll('[data-nav-item]').forEach(function(item){item.addEventListener('mouseenter',function(){if(!window.matchMedia('(max-width:820px)').matches){closeSubmenus(item);item.classList.add('is-open');item.querySelector('[data-nav-submenu-toggle]').setAttribute('aria-expanded','true');}});item.addEventListener('mouseleave',function(){if(!window.matchMedia('(max-width:820px)').matches){item.classList.remove('is-open');item.querySelector('[data-nav-submenu-toggle]').setAttribute('aria-expanded','false');}});});
  primaryNav.querySelectorAll('[data-nav-submenu-toggle]').forEach(function(toggle){toggle.addEventListener('click',function(event){event.preventDefault();event.stopPropagation();var item=toggle.closest('[data-nav-item]');var opening=!item.classList.contains('is-open');closeSubmenus(item);item.classList.toggle('is-open',opening);toggle.setAttribute('aria-expanded',String(opening));});});
  primaryNav.querySelectorAll('a').forEach(function(link){link.addEventListener('click',function(){if(window.matchMedia('(max-width:820px)').matches){primaryNav.classList.remove('is-open');if(navMenuToggle){navMenuToggle.setAttribute('aria-expanded','false');}closeSubmenus();}});});
  document.addEventListener('click',function(event){if(!primaryNav.contains(event.target)&&(!navMenuToggle||!navMenuToggle.contains(event.target))){closeSubmenus();}});
}
if(navMenuToggle&&primaryNav){navMenuToggle.addEventListener('click',function(){var opening=!primaryNav.classList.contains('is-open');primaryNav.classList.toggle('is-open',opening);navMenuToggle.setAttribute('aria-expanded',String(opening));if(!opening){closeSubmenus();}});}
var siteHeader=document.querySelector('.site-header');
if(siteHeader){var lastScrollY=window.scrollY;var stickyTimer=null;window.addEventListener('scroll',function(){var currentScrollY=window.scrollY;var isMovingUp=currentScrollY<lastScrollY-8;var isMovingDown=currentScrollY>lastScrollY+8;if(isMovingUp&&currentScrollY>120){if(stickyTimer){window.clearTimeout(stickyTimer);stickyTimer=null;}siteHeader.classList.add('is-sticky');siteHeader.classList.remove('is-hiding');}else if((isMovingDown||currentScrollY<=120)&&siteHeader.classList.contains('is-sticky')){siteHeader.classList.add('is-hiding');if(stickyTimer){window.clearTimeout(stickyTimer);}stickyTimer=window.setTimeout(function(){siteHeader.classList.remove('is-sticky','is-hiding');stickyTimer=null;},200);}lastScrollY=currentScrollY;},{passive:true});}
})(jQuery);
