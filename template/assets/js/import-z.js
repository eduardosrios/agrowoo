/* Isolated source behaviors for the additional Agrowoo section variants. */
(() => {
  'use strict';
  const nativeDocument = document;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  function scopedDocument(root, prefix) {
    return new Proxy(nativeDocument, {
      get(target, key) {
        if (key === 'body') return root;
        if (key === 'querySelector') return selector => root.querySelector(selector);
        if (key === 'querySelectorAll') return selector => root.querySelectorAll(selector);
        if (key === 'getElementById') return id => root.querySelector('[id="' + CSS.escape(id.startsWith(prefix) ? id : prefix + id) + '"]');
        if (key === 'addEventListener' || key === 'removeEventListener') return (type,...args) => (type === 'DOMContentLoaded' || type === 'visibilitychange' ? nativeDocument : root)[key](type,...args);
        const member = Reflect.get(target, key, target);
        return typeof member === 'function' ? member.bind(target) : member;
      }
    });
  }

{ const root = nativeDocument.getElementById('z-barber-body');
const document = scopedDocument(root,'z-barber-');


root.querySelectorAll('[data-square-product-add],[data-square-product-quote]').forEach(button=>{
 button.addEventListener('click',()=>{
  const added=button.getAttribute('aria-pressed')!=='true';
  const quote=button.hasAttribute('data-square-product-quote');
  const name=button.closest('article').querySelector('h2').textContent;
  button.setAttribute('aria-pressed',String(added));
  button.setAttribute('aria-label',(added?'Remove ':'Add ')+name+(added?' from ':' to ')+(quote?'quote':'cart'));
  const icon=button.querySelector('i');
  const cartIcon=button.querySelector('svg');
  const quotePath=button.querySelector('svg path');
  if(quote){
   quotePath.setAttribute('d',added?'M4 9l5 5L20 3':'M0 6h24M0 12h24');
  }else{
   cartIcon.toggleAttribute('hidden',added);
   icon.hidden=!added;
  }
 });
});

// discount-products.js
(function () {
  'use strict';

  document.querySelectorAll('#discount-products-248, #z-barber-discount-products-248b').forEach(function (section) {
    var countdown = section.querySelector('[data-discount-countdown]');
    var configuredEnd = Date.parse(section.dataset.saleEnds);
    var duration = Number(section.dataset.saleDuration);
    var end = Number.isFinite(configuredEnd) ? configuredEnd : Date.now() + duration * 1000;
    var interval;

    function pad(value) {
      return String(value).padStart(2, '0');
    }

    function update() {
      var remaining = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      var days = Math.floor(remaining / 86400);
      var hours = Math.floor(remaining % 86400 / 3600);
      var minutes = Math.floor(remaining % 3600 / 60);
      var seconds = remaining % 60;
      countdown.textContent = pad(days) + 'd : ' + pad(hours) + 'h : ' + pad(minutes) + 'm : ' + pad(seconds) + 's';
      countdown.setAttribute('aria-label', days + ' days, ' + hours + ' hours, ' + minutes + ' minutes, ' + seconds + ' seconds remaining');
      if (remaining === 0) {
        window.clearInterval(interval);
        countdown.setAttribute('aria-label', 'Sale ended');
      }
    }

    update();
    if (end > Date.now()) interval = window.setInterval(update, 1000);
  });
})();


// featured-catalog.js
(function () {
  'use strict';

  var section = document.getElementById('z-barber-featured-catalog-244');
  if (!section) return;

  var filters = section.querySelector('.zi-barber-barbwoo-featured-catalog__filters');
  if (!filters) return;
  var buttons = filters.querySelectorAll('button');
  var products = section.querySelectorAll('[data-catalog-groups]');
  var status = section.querySelector('[role="status"]');

  filters.addEventListener('click', function (event) {
    var button = event.target.closest('[data-catalog-filter]');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;

    var filter = button.dataset.catalogFilter;
    var count = 0;
    buttons.forEach(function (item) {
      item.setAttribute('aria-pressed', String(item === button));
    });
    products.forEach(function (product) {
      var visible = filter === 'all' || product.dataset.catalogGroups.split(' ').includes(filter);
      product.hidden = !visible;
      count += Number(visible);
    });
    status.textContent = count + (count === 1 ? ' product shown' : ' products shown');
  });

  filters.hidden = false;
})();


// section-158.js
(function () {
  'use strict';

  var section = document.getElementById('z-barber-section-158');
  if (!section) return;

  var revealButton = section.querySelector('.zi-barber-body-section-158-more');
  if (!revealButton) return;

  revealButton.addEventListener('click', function () {
    var extraRows = section.querySelectorAll('.zi-barber-body-section-158-extra');
    extraRows.forEach(function (row) { row.hidden = false; });
    revealButton.setAttribute('aria-expanded', 'true');
    var restoreFocus = document.activeElement === revealButton;
    revealButton.closest('.zi-barber-body-section-158-reveal-row').hidden = true;
    if (restoreFocus && extraRows.length) {
      extraRows[0].querySelector('.zi-barber-body-section-158-read-more').focus({ preventScroll: true });
    }
  });
})();


// barber-craft-sections.js
/* Agrowoo service collections and studio interactions. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const triangleSeparators = [...document.querySelectorAll(':is(#craft-section-140, #craft-section-140c) .zi-barber-body-section-140__benefits li:nth-child(-n+2)')];
  const sizeSeparator = (item, width) => {
    if (width <= 0) return;
    const count = Math.max(1, Math.round(width / 10));
    const points = ['0 0'];
    for (let tooth = 0; tooth < count; tooth++) {
      points.push(`${(tooth + .5) / count * 100}% 100%`, `${(tooth + 1) / count * 100}% 0`);
    }
    item.style.setProperty('--separator-depth', `${width / count * Math.sqrt(3) / 2}px`);
    item.style.setProperty('--separator-path', `polygon(${points.join(', ')})`);
    const zigzag = item.querySelector('.zi-barber-body-section-140__zigzag');
    if (zigzag) {
      const depth = width / count * Math.sqrt(3) / 2;
      const linePoints = ['0,0'];
      for (let tooth = 0; tooth < count; tooth++) {
        linePoints.push(`${(tooth + .5) / count * width},${depth}`, `${(tooth + 1) / count * width},0`);
      }
      zigzag.setAttribute('viewBox', `0 -0.5 ${width} ${depth + 1}`);
      zigzag.querySelector('polyline').setAttribute('points', linePoints.join(' '));
    }
  };
  triangleSeparators.forEach(item => sizeSeparator(item, item.getBoundingClientRect().width));
  if (triangleSeparators.length && 'ResizeObserver' in window) {
    const separatorObserver = new ResizeObserver(entries => entries.forEach(entry => {
      sizeSeparator(entry.target, entry.borderBoxSize?.[0]?.inlineSize ?? entry.target.getBoundingClientRect().width);
    }));
    triangleSeparators.forEach(item => separatorObserver.observe(item, { box: 'border-box' }));
  }
  const serratedCards = [...document.querySelectorAll(':is(#craft-section-136za, #craft-section-136zb) .zi-barber-body-section-136__metrics article')];
  const sizeSerrations = (card, height) => {
    if (height <= 0) return;
    const depthCount = Math.max(1, Math.round(height / 12));
    const count = Math.max(1, Math.round(height / 15));
    const points = ['0 0'];
    for (let tooth = 0; tooth < count; tooth++) {
      points.push(`100% ${(tooth + .5) / count * 100}%`, `0 ${(tooth + 1) / count * 100}%`);
    }
    const depth = height / depthCount * Math.sqrt(3) / 2;
    card.style.setProperty('--serration-width', `${depth}px`);
    card.style.setProperty('--serration-path', `polygon(${points.join(', ')})`);
    if (card.closest('#craft-section-136zb')) {
      const photoPoints = points.map(point => point.replace(/^100% /, `${depth}px `));
      photoPoints.push('100% 100%', '100% 0');
      card.style.setProperty('--photo-serration-path', `polygon(${photoPoints.join(', ')})`);
    }
  };
  serratedCards.forEach(card => sizeSerrations(card, card.getBoundingClientRect().height));
  if (serratedCards.length && 'ResizeObserver' in window) {
    const serrationObserver = new ResizeObserver(entries => entries.forEach(entry => {
      sizeSerrations(entry.target, entry.borderBoxSize?.[0]?.blockSize ?? entry.target.getBoundingClientRect().height);
    }));
    serratedCards.forEach(card => serrationObserver.observe(card, { box: 'border-box' }));
  }
  if (!reduced.matches) {
    const targets = [...document.querySelectorAll('.zi-barber-craft-import > .zi-barber-section-container')];
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, revealObserver) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -10%', threshold: .03 });
      targets.forEach(target => { target.classList.add('zi-barber-craft-section-reveal'); observer.observe(target); });
    }
  }
  document.querySelectorAll('.zi-barber-craft-import button[data-button-href]').forEach(button => {
    button.addEventListener('click', () => {
      const target = document.getElementById(button.dataset.buttonHref.slice(1));
      if (!target) return;
      target.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', button.dataset.buttonHref);
    });
  });
  const previewPhotos = ['farmer-field-unsplash.webp', 'seedling-hands-unsplash.webp', 'garden-plant-unsplash.webp', 'foliage-unsplash.webp', 'seedling-hands-unsplash.webp'];
  document.querySelectorAll('.zi-barber-craft-import.zi-barber-body-section-126').forEach(section => {
    const links = [...section.querySelectorAll('.zi-barber-body-section-126__media a')];
    const images = [...section.querySelectorAll('.zi-barber-body-section-126__preview')];
    const initial = section.querySelector('.zi-barber-body-section-126__iso');
    let letterAnimation = null;
    let letterPhase = 'idle';
    let requestedLetter = '';
    const updateInitial = async (link, animate = true) => {
      if (!initial) return;
      const letter = link.querySelector('span').textContent.trim().charAt(0).toLocaleUpperCase();
      if (letter === requestedLetter) return;
      requestedLetter = letter;
      if (!animate || section.id !== 'z-barber-craft-section-126' || !initial.animate) {
        initial.textContent = letter;
        return;
      }
      // Retarget the pending letter without restarting an exit already in progress.
      if (letterPhase === 'exiting') return;
      const style = getComputedStyle(initial);
      const from = { opacity: style.opacity, transform: style.transform };
      // Keep a barely visible entrance running so rapid input cannot hold it at zero.
      if (letterPhase === 'entering' && Number(from.opacity) < .25) {
        initial.textContent = letter;
        return;
      }
      letterAnimation?.cancel();
      letterPhase = 'exiting';
      initial.style.willChange = 'transform, opacity';
      const exit = initial.animate([
        from,
        { opacity: 0, transform: 'translateX(-110px)' }
      ], { duration: Math.max(45, 180 * Number(from.opacity)), easing: 'ease-out', fill: 'both' });
      letterAnimation = exit;
      try {
        await exit.finished;
        initial.textContent = requestedLetter;
        exit.cancel();
        letterPhase = 'entering';
        const entrance = initial.animate([
          { opacity: 0, transform: 'translateX(0)' },
          { opacity: 1, transform: 'translateX(0)' }
        ], { duration: 220, easing: 'ease-out', fill: 'both' });
        letterAnimation = entrance;
        await entrance.finished;
        entrance.cancel();
        letterAnimation = null;
        letterPhase = 'idle';
        initial.style.removeProperty('will-change');
      } catch (_) {
        // A new selection can interrupt entry; its exit owns the next update.
      }
    };
    updateInitial(links.find(link => link.classList.contains('is-active')) || links[0], false);
    let revision = 0;
    let current = images.find(image => image.classList.contains('is-current')) || images[0];
    let fading = Promise.resolve();
    links.forEach((link, index) => {
      const select = async () => {
        const request = ++revision;
        links.forEach((item, i) => { item.classList.toggle('is-active', i === index); if (i === index) item.setAttribute('aria-current', 'true'); else item.removeAttribute('aria-current'); });
        updateInitial(link);
        const source = new URL(`assets/images/${previewPhotos[index]}`, document.baseURI).href;
        if (current.src === source) return;
        const preload = new Image();
        preload.src = source;
        try { await preload.decode(); } catch (_) { return; }
        await fading;
        if (request !== revision) return;
        const next = images.find(image => image !== current);
        next.src = source;
        try { await next.decode(); } catch (_) { return; }
        if (request !== revision) return;
        getComputedStyle(next).opacity;
        requestAnimationFrame(() => {
          if (request !== revision) return;
          images.forEach(image => {
            const active = image === next;
            image.classList.toggle('is-current', active);
            image.alt = active ? `${link.textContent.trim()} at Agrowoo` : '';
            if (active) image.removeAttribute('aria-hidden'); else image.setAttribute('aria-hidden', 'true');
          });
          current = next;
          fading = Promise.all(next.getAnimations().map(animation => animation.finished.catch(() => {})));
        });
      };
      link.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') select(); });
      link.addEventListener('focus', select);
      link.addEventListener('click', event => { event.preventDefault(); select(); });
    });
  });
  const gallery = document.querySelector('#craft-section-123');
  if (gallery) {
    gallery.querySelectorAll('.zi-barber-body-section-123__cards article').forEach(card => {
      const button = card.querySelector('button[data-button-href]');
      card.setAttribute('role', 'link');
      card.tabIndex = 0;
      card.setAttribute('aria-label', `Explore ${card.querySelector('h3').textContent.trim()}`);
      card.addEventListener('click', event => { if (!event.target.closest('button')) button.click(); });
      card.addEventListener('keydown', event => {
        if (event.target === card && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); button.click(); }
      });
    });
    const image = gallery.querySelector('.zi-barber-body-section-123__hero img');
    const photos = ['seedling-hands-unsplash.webp', 'foliage-unsplash.webp', 'garden-plant-unsplash.webp'];
    let current = 0;
    gallery.querySelectorAll('.zi-barber-body-section-123__arrows button').forEach((button, index) => button.addEventListener('click', () => {
      current = (current + (index ? 1 : -1) + photos.length) % photos.length;
      image.src = `assets/images/${photos[current]}`;
      image.alt = ['The Agrowoo studio', 'Agrowoo barber tools and grooming details', 'A signature Agrowoo haircut'][current];
    }));
  }
  document.querySelectorAll('#craft-section-138 .new-service-toggle').forEach(button => button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(expanded));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !expanded;
    button.closest('article').classList.toggle('is-expanded', expanded);
    const icon = button.querySelector('i');
    icon.classList.toggle('fa-chevron-down', !expanded); icon.classList.toggle('fa-chevron-up', expanded);
  }));
  const visitForm = document.querySelector('#craft-section-151 form');
  if (visitForm) {
    visitForm.querySelectorAll('[data-estimate-step]').forEach(button => button.addEventListener('click', () => {
      const input = visitForm.elements.price;
      input.value = String(Math.max(0, (Number(input.value) || 0) + Number(button.dataset.estimateStep)));
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }));
    visitForm.addEventListener('submit', event => {
      event.preventDefault();
      if (!visitForm.reportValidity()) return;
      const result = visitForm.querySelector('[role="status"]'), values = visitForm.elements;
      result.textContent = `Your visit plan: ${values.service.value}, ${values.style.value}, ${values.date.value}, budget $${Number(values.price.value).toFixed(2)}. Demo only; contact the studio to confirm availability and book.`;
      result.hidden = false;
    });
  }
  const newsletter = document.querySelector('#craft-section-161 form');
  if (newsletter) newsletter.addEventListener('submit', event => {
    event.preventDefault();
    if (!newsletter.reportValidity()) return;
    const result = document.querySelector('#craft-section-161 [role="status"]');
    result.textContent = `Thanks, ${newsletter.elements.name.value}. This demo does not subscribe or send your details; connect an email service to enable studio updates.`;
    result.hidden = false;
  });
})();


// barber-care-sections.js
/* Agrowoo grooming collections and studio interactions. */
(() => {
  document.querySelectorAll('.zi-barber-groom-import button[data-href]').forEach(button => {
    button.addEventListener('click', () => {
      if (button.closest('#groom-section-118 .zi-barber-barbwoo-expertise-slider')) return;
      const target = document.getElementById(button.dataset.href.slice(1));
      if (!target) return;
      target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', button.dataset.href);
    });
  });
})();

/* Section 118: three slide choices, with repeated panels for seamless edges. */
(() => {
  const section = document.querySelector('#groom-section-118');
  if (!section) return;
  const desktop = window.matchMedia('(min-width: 1200px)');
  let dispose;

  function mount() {
    const wrap = section.querySelector('.dermatology-expertise-wrap');
    const original = wrap.querySelector('.dermatology-expertise-hero');
    const originalLoading = original.querySelector('img').getAttribute('loading');
    const cards = [...wrap.querySelectorAll('.dermatology-expertise-cards > article')];
    const buttons = cards.map(card => card.querySelector('button'));
    const events = new AbortController();
    const viewport = document.createElement('div');
    viewport.className = 'zi-barber-barbwoo-expertise-viewport';
    const track = document.createElement('div');
    track.className = 'zi-barber-barbwoo-expertise-track';
    viewport.append(track);

    const content = [null, {
      image: 'assets/images/foliage-unsplash.webp',
      alt: 'Precision haircut and styling at Agrowoo',
      title: 'Precision Cuts.<br>Personal Style.',
      description: 'Thoughtful cuts, clean lines, and expert finishing<br>for a look that feels entirely your own'
    }, {
      image: 'assets/images/seedling-hands-unsplash.webp',
      alt: 'Personal beard care and grooming at Agrowoo',
      title: 'Expert Beard Care.<br>Every Detail.',
      description: 'Tailored beard shaping and traditional shaving<br>with care in every detail'
    }];
    const template = original.cloneNode(true);
    const panels = Array.from({ length: 7 }, (_, slot) => {
      const index = slot % 3;
      const panel = slot === 3 ? original : template.cloneNode(true);
      panel.classList.add('zi-barber-barbwoo-expertise-slide');
      panel.dataset.expertiseSlide = String(index);
      if (panel !== original) panel.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
      if (content[index]) {
        const image = panel.querySelector('img');
        image.src = content[index].image;
        image.alt = content[index].alt;
        panel.querySelector('h2').innerHTML = content[index].title;
        panel.querySelector('.dermatology-expertise-subtitle span').innerHTML = content[index].description;
      }
      panel.querySelector('img').loading = 'eager';
      panel.setAttribute('role', 'group');
      panel.setAttribute('aria-roledescription', 'slide');
      panel.setAttribute('aria-label', `${index + 1} of 3`);
      track.append(panel);
      return panel;
    });
    wrap.prepend(viewport);
    wrap.classList.add('zi-barber-barbwoo-expertise-slider');

    let current = 0;
    let position = 3;
    let target = 3;
    let velocity = 0;
    let width = wrap.clientWidth;
    let frame = 0;
    let lastTime = 0;
    const canonical = () => current === 2 ? 2 : current + 3;
    const render = () => {
      track.style.transform = `translate3d(${-position * width}px, 0, 0)`;
    };
    function markCurrent(slot) {
      panels.forEach((panel, i) => {
        panel.setAttribute('aria-hidden', String(i !== slot));
        panel.inert = i !== slot;
      });
      cards.forEach((card, i) => {
        const active = i === current;
        card.classList.toggle('is-current', active);
        buttons[i].classList.toggle('dw-button--expertise-dark', active);
        buttons[i].classList.toggle('dw-button--expertise-outline', !active);
        buttons[i].setAttribute('aria-pressed', String(active));
      });
      section.dataset.expertiseCurrent = String(current);
    }
    function settle() {
      cancelAnimationFrame(frame);
      frame = 0;
      velocity = 0;
      position = target = canonical();
      track.classList.remove('is-moving');
      markCurrent(target);
      render();
    }
    function animate(time) {
      const dt = Math.min((time - lastTime) / 1000, .05);
      lastTime = time;
      const response = 9;
      // A critically damped spring preserves momentum when hover changes mid-move.
      const offset = position - target;
      const momentum = velocity + response * offset;
      const decay = Math.exp(-response * dt);
      position = target + (offset + momentum * dt) * decay;
      velocity = (velocity - response * momentum * dt) * decay;
      render();
      if (Math.abs(position - target) < .0001 && Math.abs(velocity) < .001) {
        settle();
      } else {
        frame = requestAnimationFrame(animate);
      }
    }
    function select(index) {
      if (current === index) return;
      current = index;
      target = panels.reduce((nearest, panel, slot) => {
        if (+panel.dataset.expertiseSlide !== index) return nearest;
        return nearest === -1 || Math.abs(slot - position) < Math.abs(nearest - position) ? slot : nearest;
      }, -1);
      markCurrent(target);
      track.classList.add('is-moving');
      if (!frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(animate);
      }
    }
    cards.forEach((card, index) => {
      card.addEventListener('pointerenter', event => {
        if (event.pointerType !== 'touch') select(index);
      }, { signal: events.signal });
      card.addEventListener('focusin', () => select(index), { signal: events.signal });
      buttons[index].addEventListener('click', () => select(index), { signal: events.signal });
    });
    function measure() {
      width = wrap.clientWidth;
      wrap.style.setProperty('--barbwoo-expertise-slide-width', `${width}px`);
      wrap.style.setProperty('--barbwoo-expertise-viewport-width', `${document.documentElement.clientWidth}px`);
      render();
    }
    const resize = new ResizeObserver(measure);
    resize.observe(wrap);
    window.addEventListener('resize', measure, { signal: events.signal });
    measure();
    markCurrent(3);
    render();
    const visibility = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting && frame) settle();
    });
    visibility.observe(section);

    return () => {
      events.abort();
      resize.disconnect();
      visibility.disconnect();
      settle();
      viewport.replaceWith(original);
      original.classList.remove('zi-barber-barbwoo-expertise-slide');
      if (originalLoading === null) original.querySelector('img').removeAttribute('loading');
      else original.querySelector('img').setAttribute('loading', originalLoading);
      ['role', 'aria-roledescription', 'aria-label', 'aria-hidden', 'inert', 'data-expertise-slide'].forEach(name => original.removeAttribute(name));
      wrap.classList.remove('zi-barber-barbwoo-expertise-slider');
      wrap.style.removeProperty('--barbwoo-expertise-slide-width');
      wrap.style.removeProperty('--barbwoo-expertise-viewport-width');
      delete section.dataset.expertiseCurrent;
      cards.forEach((card, index) => {
        card.classList.remove('is-current');
        buttons[index].classList.toggle('dw-button--expertise-dark', index === 0);
        buttons[index].classList.toggle('dw-button--expertise-outline', index !== 0);
        buttons[index].removeAttribute('aria-pressed');
      });
    };
  }
  function update() {
    if (desktop.matches && !dispose) dispose = mount();
    else if (!desktop.matches && dispose) {
      dispose();
      dispose = null;
    }
  }
  desktop.addEventListener('change', update);
  update();
})();
(() => {
  const section = document.querySelector('#groom-section-202b');
  if (!section) return;
  const rows = [...section.querySelectorAll('.zi-barber-featured-green-202b__products')];
  rows.forEach(row => {
    const triggers = [...row.querySelectorAll('.zi-barber-featured-green-202b__trigger')];
    const panels = [...row.querySelectorAll('.zi-barber-featured-green-202b__panel')];
    const activate = index => {
      triggers.forEach((trigger, i) => trigger.setAttribute('aria-expanded', String(i === index)));
      panels.forEach((panel, i) => {
        panel.classList.toggle('is-active', i === index);
        panel.setAttribute('aria-hidden', String(i !== index));
        panel.inert = i !== index;
      });
    };
    triggers.forEach((trigger, i) => {
      trigger.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') activate(i); });
      trigger.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') activate(i); });
      trigger.addEventListener('focus', () => activate(i));
      trigger.addEventListener('click', () => activate(i));
    });
    const size = () => row.style.setProperty('--featured-green-202b-panel-width', `${row.getBoundingClientRect().width / 4}px`);
    new ResizeObserver(size).observe(row);
    size(); activate(0);
  });
})();

(() => {
  const section = document.querySelector('#groom-section-150');
  if (!section) return;
  const categories = [...section.querySelectorAll('.bestsellers-category')];
  const cards = [...section.querySelectorAll('.bestsellers-track article')];
  categories.forEach((category, index) => {
    category.tabIndex = 0;
    category.setAttribute('role', 'button');
    category.setAttribute('aria-pressed', String(index === 0));
    const select = () => {
      categories.forEach((item, i) => {
        item.classList.toggle('is-active', i === index);
        item.setAttribute('aria-pressed', String(i === index));
      });
      cards.forEach((card, i) => { card.hidden = index > 0 && index < 5 && i !== index - 1; });
      section.querySelector('.simplebar-content-wrapper').scrollLeft = 0;
      window.dispatchEvent(new Event('resize'));
    };
    category.addEventListener('click', select);
    category.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(); } });
  });
})();

(() => {
  const section = document.querySelector('#groom-section-137');
  if (!section) return;
  const tabs = [...section.querySelectorAll('nav[aria-label="Service categories"] button')];
  const rows = [...section.querySelectorAll('.perfection-pricing-list li')];
  const original = rows.map(row => [row.querySelector('span').textContent, row.querySelector('b').textContent]);
  const menus = [original,
    ['Beard Trim|25','Beard Sculpting|30','Contour Detailing|15','Moustache Trim|10','Traditional Wet Shave|35','Hot Towel Shave|30','Beard Conditioning|15','Beard & Moustache|30','Razor Line Finish|15','Long Beard Shaping|40','Express Beard Tidy|20','Beard Wash & Care|20','Signature Shave|45','Head Shave|30','Full Beard Ritual|50'].map(row => row.split('|')),
    ['Classic Cut & Beard|60','Skin Fade & Beard|70','Restyle & Beard|80','Buzz Cut & Beard|45','Scissor Cut & Shave|75','Fade & Wet Shave|80','Cut & Beard Sculpt|75','Hair & Beard Ritual|90','Express Cut & Tidy|50','Cut & Moustache|45','Long Hair & Beard|85','Clipper Cut & Shave|65','Signature Grooming|95','Full Refresh|100','Premium Hair & Beard|110'].map(row => row.split('|')),
    ['Style Consultation|15','Wash & Finish|20','Scalp Care Ritual|30','Premium Styling|25','Hair Conditioning|20','Hot Towel Finish|15','Restyle Consultation|20','The Classic Ritual|75','The Signature Ritual|95','The Complete Ritual|120','Scalp Massage|25','Hair & Scalp Care|45','Occasion Styling|40','Personal Grooming|85','Premium Studio Ritual|130'].map(row => row.split('|'))];
  tabs.forEach((tab, index) => {
    tab.setAttribute('aria-pressed', String(index === 0));
    tab.addEventListener('click', () => {
      tabs.forEach((item, i) => { item.classList.toggle('is-active', i === index); item.setAttribute('aria-pressed', String(i === index)); });
      rows.forEach((row, i) => { row.querySelector('span').textContent = menus[index][i][0]; row.querySelector('b').textContent = menus[index][i][1].replace(/\$$/, '') + '$'; });
    });
  });
})();

(() => {
  document.querySelectorAll('.zi-barber-groom-import form').forEach(form => {
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const button = form.querySelector('[type="submit"]') || document.querySelector(`[form="${form.id}"]`);
      if (!button) return;
      button.textContent = 'Email ready';
      button.setAttribute('aria-label', 'Demo form complete. Connect an email service to receive submissions.');
    });
  });
})();
(() => {
  const section = nativeDocument.querySelector('#z-barber-groom-section-195');
  if (!section) return;

  const left = section.querySelector('.zi-barber-editorial-testimonial-195__side--left > .zi-barber-bootstrap-column-content');
  const right = section.querySelector('.zi-barber-editorial-testimonial-195__side--right > .zi-barber-bootstrap-column-content');
  const peopleContainer = section.querySelector('.zi-barber-editorial-testimonial-195__people');
  const center = section.querySelector('.zi-barber-editorial-testimonial-195__center > .zi-barber-bootstrap-column-content');
  const rating = left?.querySelector('.zi-barber-editorial-testimonial-195__rating');
  const mobileRating = center?.querySelector('.zi-barber-editorial-testimonial-195__rating--mobile');
  const quote = center?.querySelector('blockquote');
  const counter = section.querySelector('.zi-barber-editorial-testimonial-195__counter');
  const identities = [left?.querySelector('.zi-barber-editorial-testimonial-195__identity'), ...peopleContainer?.querySelectorAll('.zi-barber-editorial-testimonial-195__identity') || []];
  if (!left || !right || !center || !rating || !mobileRating || !quote || !counter || identities.length !== 5 || identities.some(node => !node)) return;

  const testimonials = [
    {
      name: 'Adam J.',
      rating: '4.9',
      quote: "My crops grow stronger, healthier, and easier to manage thanks to Agrowoo’s careful attention and practical growing advice."
    },
    {
      name: 'Alex P.',
      rating: '4.5',
      quote: "The team listened to my goals and shaped a clear, balanced plan that fits my growing season."
    },
    {
      name: 'Miles K.',
      rating: '4.7',
      quote: "A welcoming team, thoughtful soil care, and helpful advice. Every detail of my plan felt considered."
    },
    {
      name: 'Sam L.',
      rating: '4.8',
      quote: "My soil is healthy, the crops are strong, and the growing tips make fieldwork much easier."
    },
    {
      name: 'Noah T.',
      rating: '5.0',
      quote: "From the consultation to the final harvest, Agrowoo makes every growing season feel supported."
    }
  ].map((person, index) => ({ ...person, node: identities[index] }));

  testimonials.forEach(person => {
    if (person.node.querySelector('.zi-barber-editorial-testimonial-195__person-rating')) return;
    const badge = document.createElement('span');
    badge.className = 'zi-barber-editorial-testimonial-195__person-rating';
    badge.setAttribute('role', 'img');
    badge.setAttribute('aria-label', `Rated ${person.rating} out of 5`);
    badge.textContent = person.rating;
    person.node.append(badge);
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrowScreen = window.matchMedia('(max-width: 850px)');
  let current = 0;
  let busy = false;

  function updateRating(node, value) {
    node.querySelector('span').textContent = value;
    node.setAttribute('aria-label', `Rated ${value} out of 5`);
  }

  function updateContent(person) {
    updateRating(rating, person.rating);
    updateRating(mobileRating, person.rating);
    updateQuote(person);
  }

  function updateQuote(person) {
    const quoteMark = quote.querySelector('.zi-barber-editorial-testimonial-195__quote-mark');
    quote.replaceChildren(quoteMark, document.createTextNode(` ${person.quote}`));
  }

  function updateCounter(index) {
    counter.textContent = `${index + 1} of ${testimonials.length}`;
  }

  function updatePeople(index) {
    const active = testimonials[index];
    const following = [testimonials[(index + 1) % testimonials.length], testimonials[(index + 2) % testimonials.length]];
    const queued = testimonials.filter(person => person !== active && !following.includes(person));
    left.insertBefore(active.node, rating);
    peopleContainer.replaceChildren(...following.map(person => person.node), ...queued.map(person => person.node));
    active.node.classList.remove('is-queued');
    active.node.removeAttribute('aria-hidden');
    active.node.removeAttribute('role');
    active.node.removeAttribute('tabindex');
    active.node.removeAttribute('aria-label');
    following.forEach(person => {
      person.node.classList.remove('is-queued');
      person.node.removeAttribute('aria-hidden');
      person.node.setAttribute('role', 'button');
      person.node.setAttribute('tabindex', '0');
      person.node.setAttribute('aria-label', `Show testimonial from ${person.name}`);
    });
    queued.forEach(person => {
      person.node.classList.add('is-queued');
      person.node.setAttribute('aria-hidden', 'true');
      person.node.removeAttribute('role');
      person.node.removeAttribute('tabindex');
      person.node.removeAttribute('aria-label');
    });
  }

  function matchFlightTypography(flight, source) {
    const sourceStyle = getComputedStyle(source.querySelector('strong'));
    const flightText = flight.querySelector('strong');
    ['color', 'font-family', 'font-size', 'font-weight', 'font-style', 'line-height', 'letter-spacing'].forEach(property => {
      flightText.style.setProperty(property, sourceStyle.getPropertyValue(property), 'important');
    });
  }

  const starAnimations = new Set();
  function spinIncomingStars(flight, node, travelDuration) {
    if (!window.matchMedia('(min-width: 992px)').matches) return;
    const startTime = document.timeline.currentTime;
    const duration = travelDuration + 1000;
    const settlingEase = `cubic-bezier(.333333, ${1000 / travelDuration / 3}, .666667, 1)`;
    [flight, node].forEach(target => {
      const animation = target.animate([
        { transform: 'translateX(-50%) rotate(0deg)', offset: 0, easing: 'linear' },
        { transform: 'translateX(-50%) rotate(-360deg)', offset: travelDuration / duration, easing: settlingEase },
        { transform: 'translateX(-50%) rotate(-720deg)', offset: 1 }
      ], { duration, pseudoElement: '::before', fill: 'both' });
      animation.id = 'zi-barber-barbwoo-195-star-spin';
      animation.startTime = startTime;
      starAnimations.add(animation);
      animation.finished.then(() => {
        animation.cancel();
        starAnimations.delete(animation);
      }, () => starAnimations.delete(animation));
    });
  }

  function moveCircles(previousRects, previousQueued, outgoing, incoming, direction, travelDuration) {
    const flights = [];
    if (narrowScreen.matches) return { animations: [], flights };
    const animations = testimonials.map(person => {
      if (direction === 'next' && person === outgoing) return null;
      const node = person.node;
      const from = previousRects.get(node);
      const to = node.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (node.classList.contains('is-queued')) return null;
      if (previousQueued.get(node) && person !== incoming) {
        return node.animate([
          { opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(.9)` },
          { opacity: 1, transform: 'translate(0, 0) scale(1)' }
        ], { duration: 180, delay: 350, easing: 'ease-out', fill: 'both' });
      }
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return null;
      if (person === incoming) {
        const flight = node.cloneNode(true);
        flight.classList.remove('is-queued');
        flight.removeAttribute('aria-hidden');
        flight.querySelector('.zi-barber-editorial-testimonial-195__person-rating')?.remove();
        flight.classList.add('is-flying-active','zi-barber-groom-import');
        Object.assign(flight.style, {
          position: 'fixed', left: `${from.left}px`, top: `${from.top}px`,
          width: `${from.width}px`, height: `${from.height}px`, margin: '0',
          zIndex: '10000', pointerEvents: 'none', border: '0', background: '#0e7933'
        });
        matchFlightTypography(flight, left.querySelector('.zi-barber-editorial-testimonial-195__identity'));
        document.body.append(flight);
        node.style.visibility = 'hidden';
        spinIncomingStars(flight, node, travelDuration);
        flights.push(flight);
        return flight.animate([
          { transform: 'translate(0, 0)' },
          { transform: `translate(${-dx}px, ${-dy}px)` }
        ], { duration: travelDuration, easing: 'cubic-bezier(.45, 0, .55, 1)', fill: 'forwards' });
      }
      return node.animate([
        { transform: `translate(${dx}px, ${dy}px)` },
        { transform: 'translate(0, 0)' }
      ], { duration: travelDuration, easing: 'cubic-bezier(.45, 0, .55, 1)', fill: 'both' });
    }).filter(Boolean);
    return { animations, flights };
  }

  async function replaceContent(node, update, delay, exitDuration, entryDuration) {
    const exit = node.animate([{ opacity: 1 }, { opacity: 0 }], {
      delay, duration: exitDuration, easing: 'ease-in', fill: 'both'
    });
    await exit.finished;
    node.style.opacity = '0';
    exit.cancel();
    update();
    const entry = node.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: entryDuration, easing: 'ease-out', fill: 'both'
    });
    await entry.finished;
    entry.cancel();
    node.style.opacity = '';
  }

  function holdOutgoing(node, rect) {
    const hold = node.cloneNode(true);
    hold.classList.add('is-flying-active','zi-barber-groom-import');
    hold.querySelector('.zi-barber-editorial-testimonial-195__person-rating')?.remove();
    Object.assign(hold.style, {
      position: 'fixed', left: `${rect.left}px`, top: `${rect.top}px`,
      width: `${rect.width}px`, height: `${rect.height}px`, margin: '0',
      zIndex: '10000', pointerEvents: 'none', border: '0', background: '#0e7933'
    });
    matchFlightTypography(hold, node);
    document.body.append(hold);
    return hold;
  }

  async function show(index, direction = 'next') {
    if (busy || index === current) return;
    busy = true;
    starAnimations.forEach(animation => animation.cancel());
    starAnimations.clear();
    const content = [rating, mobileRating, quote];
    const outgoing = testimonials[current];
    const incoming = testimonials[index];
    const animate = !narrowScreen.matches;
    const showOutgoingOnRight = animate && direction === 'next';
    const travelDuration = reducedMotion.matches ? 580 : 680;

    let flights = [];
    try {
      const previousRects = new Map(testimonials.map(person => [person.node, person.node.getBoundingClientRect()]));
      const previousQueued = new Map(testimonials.map(person => [person.node, person.node.classList.contains('is-queued')]));
      if (showOutgoingOnRight) {
        flights.push(holdOutgoing(outgoing.node, previousRects.get(outgoing.node)));
        outgoing.node.style.opacity = '0';
      }
      updatePeople(index);
      current = index;
      if (!animate) {
        updateContent(incoming);
        updateCounter(index);
        return;
      }

      updateRating(mobileRating, incoming.rating);
      const moving = moveCircles(previousRects, previousQueued, outgoing, incoming, direction, travelDuration);
      flights.push(...moving.flights);
      const transitions = [
        replaceContent(quote, () => {
          updateQuote(incoming);
          updateCounter(index);
        }, 270, 110, 180),
        replaceContent(rating, () => updateRating(rating, incoming.rating), 390, 110, 190)
      ];
      if (showOutgoingOnRight) {
        const holdFade = flights[0].animate([{ opacity: 1 }, { opacity: 0 }], {
          delay: 400, duration: 140, easing: 'ease-in', fill: 'both'
        });
        transitions.push(holdFade.finished);
      }
      await Promise.all([...moving.animations.map(animation => animation.finished), ...transitions]);
      moving.animations.forEach(animation => animation.cancel());
      testimonials.forEach(person => { person.node.style.visibility = ''; });
    } finally {
      flights.forEach(flight => {
        flight.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
        flight.remove();
      });
      testimonials.forEach(person => {
        person.node.style.zIndex = '';
        person.node.style.opacity = '';
        person.node.style.visibility = '';
        person.node.classList.remove('is-flying-active');
        person.node.querySelector('strong').style.removeProperty('color');
        person.node.getAnimations().filter(animation => animation.id !== 'zi-barber-barbwoo-195-star-spin').forEach(animation => animation.cancel());
      });
      content.forEach(node => {
        node.style.opacity = '';
        node.getAnimations().forEach(animation => animation.cancel());
      });
      busy = false;
    }
  }

  peopleContainer.addEventListener('click', event => {
    const node = event.target.closest('.zi-barber-editorial-testimonial-195__identity');
    const index = testimonials.findIndex(person => person.node === node);
    if (index >= 0) show(index, 'next');
  });
  peopleContainer.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const node = event.target.closest('.zi-barber-editorial-testimonial-195__identity');
    const index = testimonials.findIndex(person => person.node === node);
    if (index < 0) return;
    event.preventDefault();
    show(index, 'next');
  });

  quote.setAttribute('aria-live', 'polite');
  updatePeople(0);
  updateCounter(0);
})();

(() => {
  const section = document.querySelector('#groom-section-150');
  const track = section?.querySelector('.bestsellers-track');
  const previous = section?.querySelector('[aria-label="Previous services"]');
  const next = section?.querySelector('[aria-label="Next services"]');
  if (!track || !previous || !next) return;

  function init() {
    const scroller = track.querySelector('.simplebar-content-wrapper') || track;
    const cards = [...track.querySelectorAll('article')];
    if (cards.length < 2) return;
    let scrollFrame = 0;
    let scrollTarget = scroller.scrollLeft;

    function limits() {
      return Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    }

    function update() {
      const max = limits();
      const position = Math.max(0, Math.min(scroller.scrollLeft, max));
      previous.disabled = position <= 1;
      next.disabled = position >= max - 1;
    }

    function move(direction) {
      const max = limits();
      const step = cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;
      if (step <= 0 || max <= 0) return;
      const position = scrollFrame ? scrollTarget : scroller.scrollLeft;
      const target = direction > 0
        ? Math.min(max, Math.ceil((position + 1) / step) * step)
        : Math.max(0, Math.floor((position - 1) / step) * step);
      if (scrollFrame && Math.abs(target - scrollTarget) < 1) return;
      if (scrollFrame) cancelAnimationFrame(scrollFrame);
      scrollTarget = target;
      const from = scroller.scrollLeft;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(target - from) < 1) {
        scroller.scrollLeft = target;
        scrollFrame = 0;
        update();
        return;
      }
      const started = performance.now();
      function frame(now) {
        const progress = Math.min((now - started) / 450, 1);
        const eased = (1 - Math.cos(Math.PI * progress)) / 2;
        scroller.scrollLeft = from + (target - from) * eased;
        if (progress < 1) scrollFrame = requestAnimationFrame(frame);
        else {
          scrollFrame = 0;
          update();
        }
      }
      scrollFrame = requestAnimationFrame(frame);
    }

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    scroller.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();

(() => {
document.querySelectorAll('#groom-section-110, #groom-section-110b').forEach(section => {
  const diagonal = section.dataset.referenceNumber === '110b';
  const idSuffix = diagonal ? '-110b' : '';
  const grid = section?.querySelector('.transformation-grid');
  const tabs = [...section?.querySelectorAll('.transformation-tabs [role="tab"]') || []];
  const previous = section?.querySelector('[aria-label="Previous style"]');
  const next = section?.querySelector('[aria-label="Next style"]');
  const template = grid?.querySelector('.transformation-pair');
  if (!grid || tabs.length !== 4 || !previous || !next || !template) return;

  const photos = [
    'assets/images/farmer-field-unsplash.webp',
    'assets/images/seedling-hands-unsplash.webp',
    'assets/images/garden-plant-unsplash.webp',
    'assets/images/foliage-unsplash.webp'
  ];
  const photoOrder = [
    [0, 1, 2, 3],
    [3, 0, 2, 1],
    [1, 2, 0, 3],
    [2, 1, 3, 0]
  ];
  const cardsByCategory = photoOrder.map((order, categoryIndex) => order.map((photoIndex, itemIndex) => {
    const card = template.cloneNode(true);
    const images = card.querySelectorAll('img');
    const name = tabs[categoryIndex].textContent.trim();
    card.removeAttribute('aria-hidden');
    images[0].src = photos[photoIndex];
    images[0].alt = `${name} example ${itemIndex + 1}, before grooming`;
    images[1].src = photos[photoIndex];
    images[1].alt = `${name} example ${itemIndex + 1}, after grooming`;
    card.dataset.category = String(categoryIndex);
    card.dataset.variant = String(itemIndex % 2);
    return card;
  }));

  const track = document.createElement('div');
  track.className = 'transformation-track';
  grid.replaceChildren(track);
  grid.classList.add('is-ready');
  section.classList.add('is-carousel-ready');
  grid.id = `groom-transformation-results${idSuffix}`;
  grid.setAttribute('role', 'tabpanel');
  let activeCategory = 0;
  let current = 0;
  let busy = false;
  let unlockTimer;
  let step = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const maxPosition = () => window.matchMedia('(max-width: 540px)').matches ? 3 : 2;

  function updateNavigation() {
    previous.disabled = current === 0;
    next.disabled = current === maxPosition();
  }

  function clone(card) {
    const copy = card.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    return copy;
  }

  function positionTrack(instant = false) {
    const card = track.querySelector('.transformation-pair');
    if (!card) return;
    const cardWidth = card.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    step = cardWidth + gap;
    if (instant) track.style.transition = 'none';
    track.style.left = `${-3 * step}px`;
    track.style.transform = `translate3d(${-current * step}px, 0, 0)`;
    if (instant) {
      void track.offsetWidth;
      track.style.transition = '';
    }
  }

  function renderCategory(index) {
    track.querySelectorAll('.transformation-pair').forEach(card => {
      revealResets.get(card)?.();
      revealSizes?.unobserve(card);
    });
    const cards = cardsByCategory[index];
    track.replaceChildren(
      clone(cards[1]), clone(cards[2]), clone(cards[3]),
      ...cards,
      clone(cards[0]), clone(cards[1]), clone(cards[2])
    );
    track.querySelectorAll('.transformation-pair').forEach(initializeReveal);
    activeCategory = index;
    current = 0;
    positionTrack(true);
    updateNavigation();
    grid.setAttribute('aria-labelledby', tabs[index].id);
  }

  const revealResets = new WeakMap();
  const revealSizes = diagonal ? new ResizeObserver(entries => entries.forEach(({ target, contentRect }) => {
    const { width, height } = contentRect;
    target.style.setProperty('--transformation-diagonal-length', `${Math.hypot(width, height)}px`);
    target.style.setProperty('--transformation-diagonal-angle', `${-Math.atan2(height, width)}rad`);
  })) : null;

  function initializeDiagonalReveal(card) {
    const handle = card.querySelector('.zi-barber-bootstrap-column-content > span i');
    if (!handle) return;
    handle.className = 'fa-solid fa-arrows-up-down';
    card.querySelectorAll('img').forEach(image => { image.draggable = false; });
    if (!card.querySelector('.transformation-reveal__label')) {
      ['Before', 'After'].forEach(text => {
        const label = document.createElement('span');
        label.className = `transformation-reveal__label transformation-reveal__label--${text.toLowerCase()}`;
        label.textContent = text;
        card.append(label);
      });
    }
    card.setAttribute('role', 'slider');
    card.setAttribute('aria-label', 'Before and after grooming diagonal image reveal');
    card.setAttribute('aria-orientation', 'vertical');
    card.setAttribute('aria-valuemin', '0');
    card.setAttribute('aria-valuemax', '100');
    card.tabIndex = card.getAttribute('aria-hidden') === 'true' ? -1 : 0;
    let split = 50;
    let target = 50;
    let velocity = 0;
    let frame = 0;
    let lastTime = 0;
    let elastic = false;
    function draw() {
      card.style.setProperty('--transformation-split', `${split}%`);
      const diagonalShare = split / 100;
      const beforeShare = diagonalShare <= .5
        ? .5 * (diagonalShare + .5) ** 2
        : 1 - .5 * (1.5 - diagonalShare) ** 2;
      card.style.setProperty('--transformation-before-scale', String(1 + .08 * beforeShare));
      card.style.setProperty('--transformation-after-scale', String(1 + .08 * (1 - beforeShare)));
      const value = Math.round((150 - split) / 2);
      card.setAttribute('aria-valuenow', String(value));
      card.setAttribute('aria-valuetext', `${value}% after image revealed`);
    }
    function reset() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      velocity = 0;
      split = target = 50;
      elastic = false;
      draw();
    }
    function tick(time) {
      if (!card.isConnected) return reset();
      const elapsed = lastTime ? Math.min(64, time - lastTime) : 16;
      lastTime = time;
      if (reducedMotion.matches && !elastic) {
        split = target;
        velocity = 0;
      } else if (elastic) {
        const seconds = elapsed / 1000;
        const damping = 3.4;
        const stiffness = 65;
        const frequency = Math.sqrt(stiffness - damping ** 2);
        const displacement = split - target;
        const sine = Math.sin(frequency * seconds);
        const cosine = Math.cos(frequency * seconds);
        const decay = Math.exp(-damping * seconds);
        split = target + decay * (displacement * cosine + (velocity + damping * displacement) / frequency * sine);
        velocity = decay * (velocity * cosine - (damping * velocity + stiffness * displacement) / frequency * sine);
      } else {
        split += (target - split) * (1 - Math.exp(-elapsed / 95));
      }
      if (Math.abs(target - split) < .02 && (!elastic || Math.abs(velocity) < .08)) {
        split = target;
        velocity = 0;
      }
      draw();
      if (split !== target || velocity !== 0) frame = requestAnimationFrame(tick);
      else { frame = 0; lastTime = 0; }
    }
    function revealTo(value, springReturn = false) {
      elastic = springReturn;
      velocity = 0;
      target = Math.max(-50, Math.min(150, value));
      if (reducedMotion.matches && !elastic) { split = target; draw(); }
      else if (!frame) frame = requestAnimationFrame(tick);
    }
    function followPointer(event) {
      if (event.pointerType === 'touch') return;
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      revealTo(100 * (x + y) - 50);
    }
    card.addEventListener('pointermove', followPointer, { passive:true });
    card.addEventListener('pointerdown', event => { if (event.button === 0) followPointer(event); });
    card.addEventListener('pointerleave', event => { if (event.pointerType !== 'touch') revealTo(50, true); });
    card.addEventListener('pointercancel', () => revealTo(50, true));
    card.addEventListener('blur', () => revealTo(50, true));
    card.addEventListener('keydown', event => {
      if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      revealTo(event.key === 'Home' ? 150 : event.key === 'End' ? -50 : target + (event.key === 'ArrowUp' ? 10 : -10));
    });
    revealResets.set(card, reset);
    reset();
  }

  function initializeReveal(card) {
    revealSizes?.observe(card);
    if (revealResets.has(card)) return revealResets.get(card)();
    if (diagonal) return initializeDiagonalReveal(card);
    const handle = card.querySelector('.zi-barber-bootstrap-column-content > span i');
    if (!handle) return;
    handle.className = 'fa-solid fa-arrows-left-right';
    card.querySelectorAll('img').forEach(image => { image.draggable = false; });
    card.setAttribute('role', 'slider');
    card.setAttribute('aria-label', 'Before and after grooming image reveal');
    card.setAttribute('aria-orientation', 'horizontal');
    card.setAttribute('aria-valuemin', '0');
    card.setAttribute('aria-valuemax', '100');
    card.tabIndex = card.getAttribute('aria-hidden') === 'true' ? -1 : 0;
    let split = 50;
    let velocity = 0;
    let frame = 0;
    let lastTime = 0;
    function draw() {
      card.style.setProperty('--transformation-split', `${split}%`);
      card.setAttribute('aria-valuenow', String(Math.round(split)));
      card.setAttribute('aria-valuetext', `${Math.round(split)}% before image revealed`);
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      lastTime = 0;
      velocity = 0;
    }
    function reset() {
      stop();
      split = 50;
      draw();
    }
    function setSplit(value) {
      stop();
      split = Math.max(0, Math.min(100, value));
      draw();
    }
    function spring(time) {
      if (!card.isConnected) return stop();
      const seconds = (lastTime ? Math.min(64, time - lastTime) : 16) / 1000;
      lastTime = time;
      const damping = 3.4;
      const stiffness = 65;
      const frequency = Math.sqrt(stiffness - damping ** 2);
      const displacement = split - 50;
      const sine = Math.sin(frequency * seconds);
      const cosine = Math.cos(frequency * seconds);
      const decay = Math.exp(-damping * seconds);
      split = 50 + decay * (displacement * cosine + (velocity + damping * displacement) / frequency * sine);
      velocity = decay * (velocity * cosine - (damping * velocity + stiffness * displacement) / frequency * sine);
      if (Math.abs(split - 50) < .02 && Math.abs(velocity) < .08) {
        reset();
        return;
      }
      draw();
      frame = requestAnimationFrame(spring);
    }
    function returnToCenter() {
      stop();
      if (split !== 50) frame = requestAnimationFrame(spring);
    }
    function followPointer(event) {
      if (event.pointerType === 'touch' && !event.buttons) return;
      const bounds = card.getBoundingClientRect();
      setSplit(100 * (event.clientX - bounds.left) / bounds.width);
    }
    card.addEventListener('pointermove', followPointer, { passive:true });
    card.addEventListener('pointerdown', event => {
      if (event.button === 0) followPointer(event);
    });
    card.addEventListener('pointerleave', returnToCenter);
    card.addEventListener('pointercancel', returnToCenter);
    card.addEventListener('blur', returnToCenter);
    card.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      setSplit(event.key === 'Home' ? 0 : event.key === 'End' ? 100 : split + (event.key === 'ArrowRight' ? 5 : -5));
    });
    revealResets.set(card, reset);
    reset();
  }

  function selectCategory(index, instant = false) {
    if (!instant && (busy || index === activeCategory)) return;
    tabs.forEach((tab, tabIndex) => {
      const active = tabIndex === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    if (instant || reducedMotion.matches) {
      renderCategory(index);
      return;
    }
    busy = true;
    const distance = Math.min(step, 240);
    const outgoing = track.animate([
      { opacity: 1, translate: '0px' },
      { opacity: 0, translate: `-${distance}px` }
    ], { duration: 220, easing: 'ease-in', fill: 'forwards' });
    outgoing.finished.then(() => {
      renderCategory(index);
      const incoming = track.animate([
        { opacity: 0, translate: `${distance}px` },
        { opacity: 1, translate: '0px' }
      ], { duration: 320, easing: 'ease-out', fill: 'forwards' });
      incoming.finished.then(() => {
        outgoing.cancel();
        incoming.cancel();
        busy = false;
      });
    });
  }

  function navigate(direction) {
    if (busy) return;
    const target = current + direction;
    if (target < 0 || target > maxPosition()) return;
    busy = true;
    current = target;
    positionTrack();
    updateNavigation();
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(unlockTimer);
      track.removeEventListener('transitionend', onEnd);
      busy = false;
    };
    const onEnd = event => {
      if (event.target === track && event.propertyName === 'transform') finish();
    };
    track.addEventListener('transitionend', onEnd);
    unlockTimer = setTimeout(finish, reducedMotion.matches ? 600 : 1150);
  }

  tabs.forEach((tab, index) => {
    tab.id = `groom-transformation-tab-${index}${idSuffix}`;
    tab.setAttribute('aria-controls', grid.id);
    tab.addEventListener('click', () => selectCategory(index));
    tab.addEventListener('keydown', event => {
      const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
      const target = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : step ? (index + step + tabs.length) % tabs.length : -1;
      if (target < 0) return;
      event.preventDefault();
      selectCategory(target);
      tabs[target].focus();
    });
  });
  previous.addEventListener('click', () => navigate(-1));
  next.addEventListener('click', () => navigate(1));
  window.addEventListener('resize', () => {
    if (!busy) {
      current = Math.min(current, maxPosition());
      positionTrack(true);
      updateNavigation();
    }
  });
  selectCategory(0, true);
});
})();


// h1-category-motion.js
/* Arm on first interaction; animate only while the category row is visible and moving. */
(() => {
  'use strict';
  const track = document.querySelector('[data-z-fidelity="H1"] .zi-barber-hero-section__category-track');
  if (!track) return;
  const viewport = track.closest('.zi-barber-hero-section__looks');
  const hero = track.closest('[data-z-fidelity="H1"]');
  const cards = [...track.querySelectorAll('.zi-barber-hero-section__category')];
  track.style.setProperty('--category-card-count', cards.length);
  if (cards.length <= 4) return;

  const desktop = matchMedia('(min-width: 992px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const pointerEvent = 'PointerEvent' in window ? 'pointermove' : 'mousemove';
  const startupEvents = [pointerEvent, 'pointerdown', 'scroll', 'wheel', 'touchstart', 'keydown'];
  let visible = false;
  let pointerX = null;
  let position = 0;
  let velocity = 0;
  let leftLimit = 0;
  let rightLimit = 0;
  let screenWidth = 0;
  let needsMeasure = true;
  let frame = 0;
  let previousTime = 0;

  function paint() {
    const renderedPosition = Math.round(position * 1000) / 1000;
    if (position === 0) track.style.removeProperty('transform');
    else track.style.transform = `translate3d(${renderedPosition}px, 0, 0)`;
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    velocity = 0;
    track.style.removeProperty('will-change');
  }

  function measure() {
    const first = cards[0].getBoundingClientRect();
    const last = cards[cards.length - 1].getBoundingClientRect();
    const bounds = hero.getBoundingClientRect();
    const edgeInset = 90;
    screenWidth = document.documentElement.clientWidth;
    leftLimit = Math.max(0, Math.max(0, bounds.left) + edgeInset - first.left + position);
    rightLimit = Math.min(0, Math.min(screenWidth, bounds.right) - edgeInset - last.right + position);
    needsMeasure = false;
  }

  function destination() {
    const middle = screenWidth / 2;
    const x = pointerX === null ? middle : Math.max(0, Math.min(screenWidth - 1, pointerX));
    return x <= middle
      ? leftLimit * (1 - x / middle)
      : rightLimit * ((x - middle) / Math.max(1, screenWidth - 1 - middle));
  }

  function motionAllowed() {
    return !desktop.matches || cards.length > 5;
  }

  function tick(time) {
    frame = 0;
    if (!visible || document.hidden || !motionAllowed()) { stop(); return; }
    if (needsMeasure) measure();
    const target = destination();
    const distance = target - position;
    if (Math.abs(distance) <= .05 && Math.abs(velocity) <= .05) {
      position = target;
      paint();
      stop();
      return;
    }
    const elapsed = previousTime ? Math.min(64, time - previousTime) / 1000 : 0;
    previousTime = time;
    // Keep user-driven easing in both modes; reduced motion settles sooner.
    const response = reducedMotion.matches ? 12 : 7.5;
    // A critically damped spring preserves momentum across pointer updates.
    // Its exact time-step solution eases in from rest and coasts to a gentle stop.
    const offset = position - target;
    const decay = Math.exp(-response * elapsed);
    const momentum = (velocity + response * offset) * elapsed;
    position = target + (offset + momentum) * decay;
    velocity = (velocity - response * momentum) * decay;
    const boundedPosition = Math.max(rightLimit, Math.min(leftLimit, position));
    if (boundedPosition !== position) velocity = 0;
    position = boundedPosition;
    paint();
    frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (!visible || document.hidden || frame || !motionAllowed()) return;
    track.style.willChange = 'transform';
    frame = requestAnimationFrame(tick);
  }

  function rememberPointer(event) {
    if (event.pointerType && !['mouse', 'pen'].includes(event.pointerType)) return;
    pointerX = event.clientX;
    wake();
  }

  function resized() {
    needsMeasure = true;
    if (!motionAllowed()) {
      stop();
      position = 0;
      paint();
      return;
    }
    wake();
  }

  function setVisible(next) {
    visible = next;
    if (visible) { needsMeasure = true; wake(); }
    else stop();
  }

  function activate(event) {
    startupEvents.forEach(type => window.removeEventListener(type, activate));
    if (event.type === pointerEvent || event.type === 'pointerdown') rememberPointer(event);
    window.addEventListener(pointerEvent, rememberPointer, { passive: true });
    window.addEventListener('resize', resized, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else resized();
    });
    reducedMotion.addEventListener('change', wake);
    desktop.addEventListener('change', resized);

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        const entry = entries[entries.length - 1];
        setVisible(entry.isIntersecting && entry.intersectionRect.height > 0);
      });
      observer.observe(viewport);
    } else {
      const checkVisibility = () => {
        const bounds = viewport.getBoundingClientRect();
        setVisible(bounds.bottom > 0 && bounds.top < innerHeight);
      };
      window.addEventListener('scroll', checkVisibility, { passive: true });
      checkVisibility();
    }
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(resized);
      observer.observe(viewport);
    }
  }

  if (track.dataset.categoryMotionPaused === 'true') {
    const holdFirstCards = () => {
      if (motionAllowed()) {
        measure();
        position = leftLimit;
      } else position = 0;
      paint();
    };
    holdFirstCards();
    window.addEventListener('resize', holdFirstCards, { passive: true });
    return;
  }

  startupEvents.forEach(type => window.addEventListener(type, activate, { passive: true }));
})();


}

for (const root of nativeDocument.querySelectorAll('[data-z-family="dermatology"]')) {
const document = scopedDocument(root,'z-dermatology-');

// section-145.js
(() => {
  const section = document.querySelector('#z-dermatology-signature-treatments');
  const figure = section?.querySelector('.zi-dermatology-signature-treatments-layout figure');
  const firstPhoto = figure?.querySelector('img');
  const topCards = [...section?.querySelectorAll('.zi-dermatology-signature-treatment-categories > a:not(.zi-dermatology-signature-treatments-shop)') || []];
  const priceRows = [...section?.querySelectorAll('.zi-dermatology-signature-treatment-prices li') || []];
  const targets = [...topCards, ...priceRows];
  if (!figure || !firstPhoto || targets.length !== 8) return;

  const photos = [
    { src: firstPhoto.getAttribute('src'), description: 'Growing solutions from Agrowoo' },
    { src: 'assets/images/seedling-hands-unsplash.webp', description: 'Growing solutions from Agrowoo' },
    { src: 'assets/images/garden-plant-unsplash.webp', description: 'Growing solutions from Agrowoo' },
    { src: 'assets/images/farmer-field-unsplash.webp', description: 'Growing solutions from Agrowoo' },
    { src: 'assets/images/farmer-field-unsplash.webp', description: 'Growing solutions from Agrowoo' },
    { src: 'assets/images/seedling-hands-unsplash.webp', description: 'Growing solutions from Agrowoo' },
    { src: 'assets/images/hero-grower.jpg', description: 'Growing solutions from Agrowoo' },
    { src: 'assets/images/garden-plant-unsplash.webp', description: 'Growing solutions from Agrowoo' }
  ];

  figure.classList.add('zi-dermatology-signature-treatments-deck');
  figure.setAttribute('role', 'img');
  figure.setAttribute('aria-live', 'polite');
  const cards = photos.map((photo, index) => {
    const image = index === 0 ? firstPhoto : document.createElement('img');
    if (index !== 0) {
      image.src = photo.src;
      image.loading = 'eager';
      image.decoding = 'async';
      figure.append(image);
    }
    image.alt = '';
    image.setAttribute('aria-hidden', 'true');
    image.classList.add('zi-dermatology-signature-treatments-deck__photo');
    image.style.zIndex = String(index + 1);
    return image;
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let weights = photos.map((_, index) => index === 0 ? 1 : 0);
  let scales = photos.map((_, index) => index === 0 ? 1 : 1.035);
  let requested = 0;
  let frame = 0;
  let ready = false;

  function render() {
    let coverage = 0;
    cards.forEach((image, index) => {
      coverage += weights[index];
      // Preserve an opaque image beneath the dissolve, including interrupted hovers.
      image.style.opacity = String(coverage > 0 ? weights[index] / coverage : 0);
      image.style.transform = reducedMotion.matches ? 'none' : `scale(${scales[index]})`;
    });
  }

  function settle(index) {
    frame = 0;
    weights = photos.map((_, photoIndex) => photoIndex === index ? 1 : 0);
    scales = photos.map((_, photoIndex) => photoIndex === index ? 1 : 1.035);
    render();
    figure.dataset.activeImage = String(index);
    figure.setAttribute('aria-label', photos[index].description);
  }

  function moveTo(index) {
    cancelAnimationFrame(frame);
    // Start from the current blend so rapid hovering never queues old transitions.
    const startWeights = weights.slice();
    const startScales = scales.slice();
    const duration = reducedMotion.matches ? 300 : 900;
    let startedAt;
    function animate(now) {
      startedAt ??= now;
      const progress = Math.min(1, (now - startedAt) / duration);
      if (progress === 1) {
        settle(index);
        return;
      }
      const eased = progress * progress * (3 - 2 * progress);
      weights = startWeights.map((weight, photoIndex) => weight * (1 - eased) + (photoIndex === index ? eased : 0));
      scales = startScales.map((scale, photoIndex) => {
        const destination = photoIndex === index ? 1 : 1.015;
        return scale + (destination - scale) * eased;
      });
      render();
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  function activate(index) {
    if (index === requested) return;
    requested = index;
    if (ready) moveTo(index);
  }

  targets.forEach((target, index) => {
    target.addEventListener('pointerenter', () => activate(index));
    target.addEventListener('focus', () => activate(index));
    if (index < topCards.length) return;
    target.tabIndex = 0;
    target.setAttribute('role', 'button');
    target.setAttribute('aria-label', `Show photo for ${target.textContent.trim().replace(/\s+/g, ' ')}`);
    target.addEventListener('click', () => activate(index));
    target.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      activate(index);
    });
  });

  settle(0);
  Promise.allSettled(cards.map(image => image.decode())).then(() => {
    ready = true;
    if (requested !== 0) moveTo(requested);
  });
})();


// section-202b.js
(function () {
  const section = document.getElementById('z-dermatology-featured-green-202b');
  if (!section) return;

  const rowStates = [...section.querySelectorAll('.zi-dermatology-featured-green-202b__products')].map((row) => {
    const firstPanel = row.querySelector('.zi-dermatology-featured-green-202b__panel');
    const triggers = [...row.querySelectorAll('.zi-dermatology-featured-green-202b__trigger')];
    if (!firstPanel || triggers.length !== 3) return null;

    const panels = [firstPanel];
    triggers.slice(1).forEach((trigger, index) => {
      const panel = firstPanel.cloneNode(true);
      panel.id = `${firstPanel.id}-${index + 2}`;
      panel.classList.remove('is-active');
      panel.setAttribute('aria-labelledby', trigger.id);
      panel.setAttribute('aria-hidden', 'true');
      panel.inert = true;
      trigger.setAttribute('aria-controls', panel.id);
      trigger.closest('article').after(panel);
      panels.push(panel);
    });

    const setPanelWidth = () => {
      row.style.setProperty('--featured-green-202b-panel-width', `${row.getBoundingClientRect().width / 4}px`);
    };
    setPanelWidth();
    new ResizeObserver(setPanelWidth).observe(row);

    return { row, triggers, panels };
  }).filter(Boolean);

  function activate(rowIndex, cardIndex) {
    rowStates.forEach(({ row, triggers, panels }, index) => {
      const activeRow = index === rowIndex;
      row.classList.toggle('is-row-active', activeRow);
      triggers.forEach((trigger, position) => {
        const active = activeRow && position === cardIndex;
        const panel = panels[position];
        trigger.setAttribute('aria-expanded', String(active));
        panel.classList.toggle('is-active', active);
        panel.setAttribute('aria-hidden', String(!active));
        panel.inert = !active;
      });
    });
  }

  rowStates.forEach(({ triggers }, rowIndex) => {
    triggers.forEach((trigger, cardIndex) => {
      trigger.addEventListener('pointerenter', (event) => {
        if (event.pointerType !== 'touch') activate(rowIndex, cardIndex);
      });
      trigger.addEventListener('pointerdown', (event) => {
        if (event.pointerType === 'touch') activate(rowIndex, cardIndex);
      });
      trigger.addEventListener('focus', () => activate(rowIndex, cardIndex));
    });
  });

  activate(0, 0);
})();


}

{ const root=nativeDocument.querySelector('[data-z-family="Gym"]'); const document=scopedDocument(root,'z-gym-');

function bindHeroFeatureCardToggles() {
    document.querySelectorAll(".zi-gym-hero-feature-more").forEach(function (button) {
      const grid = button.closest(".zi-gym-hero-feature-cards");
      const cards = [...grid.querySelectorAll(".zi-gym-hero-feature-card--extra")];
      const allCards = [...grid.querySelectorAll(".zi-gym-hero-feature-card")];
      let cardWidth = 0;

      function layoutExpandedCards() {
        const availableWidth = grid.parentElement.getBoundingClientRect().width;
        const columns = Math.min(5, Math.max(1, Math.floor((availableWidth + 0.5) / cardWidth)));

        grid.style.setProperty("--hero-feature-columns", String(columns));
        allCards.forEach(function (card, index) {
          card.classList.toggle("is-row-start", index % columns === 0);
          card.classList.toggle("is-first-row", index < columns);
        });
        grid.dispatchEvent(new CustomEvent("zi-gym-hero-feature-layout"));
      }

      button.addEventListener("click", function () {
        cardWidth = parseFloat(getComputedStyle(grid).getPropertyValue("--hero-feature-card-width")) || 260;
        button.setAttribute("aria-expanded", "true");
        cards.forEach(function (card) {
          card.hidden = false;
        });
        grid.classList.add("is-expanded");
        button.hidden = true;
        layoutExpandedCards();

        if ("ResizeObserver" in window) {
          const observer = new ResizeObserver(layoutExpandedCards);
          observer.observe(grid.parentElement);
        } else {
          window.addEventListener("resize", layoutExpandedCards);
        }
      }, { once: true });
    });
  }
function bindHeroFeatureCardHighlights() {
    document.querySelectorAll(".zi-gym-hero-feature-cards").forEach(function (grid) {
      const targets = [...grid.querySelectorAll(".zi-gym-hero-feature-card, .zi-gym-hero-feature-more")];
      const firstCard = grid.querySelector(".zi-gym-hero-feature-card");
      let activeTarget = firstCard;
      let staticFrame = 0;

      function isVisible(target) {
        return target && !target.hidden && target.offsetParent !== null;
      }

      function setHighlight(target, animate) {
        const nextTarget = isVisible(target) ? target : firstCard;

        if (!nextTarget) {
          return;
        }

        grid.classList.toggle("is-highlight-static", !animate);
        grid.style.setProperty("--hero-feature-highlight-x", nextTarget.offsetLeft + "px");
        grid.style.setProperty("--hero-feature-highlight-y", nextTarget.offsetTop + "px");
        grid.style.setProperty("--hero-feature-highlight-width", nextTarget.offsetWidth + "px");
        grid.style.setProperty("--hero-feature-highlight-height", nextTarget.offsetHeight + "px");
        grid.classList.add("has-feature-highlight");

        targets.forEach(function (item) {
          item.classList.toggle("is-feature-highlight-active", item === nextTarget);
        });

        activeTarget = nextTarget;

        if (!animate) {
          cancelAnimationFrame(staticFrame);
          staticFrame = requestAnimationFrame(function () {
            staticFrame = requestAnimationFrame(function () {
              grid.classList.remove("is-highlight-static");
            });
          });
        }
      }

      targets.forEach(function (target) {
        target.addEventListener("pointerenter", function () {
          if (target !== activeTarget && isVisible(target)) {
            setHighlight(target, true);
          }
        });
        target.addEventListener("focus", function () {
          if (isVisible(target)) {
            setHighlight(target, true);
          }
        });
        target.addEventListener("pointerleave", function (event) {
          const nextTarget = event.relatedTarget instanceof Element
            ? event.relatedTarget.closest(".zi-gym-hero-feature-card, .zi-gym-hero-feature-more")
            : null;

          if (!nextTarget || !grid.contains(nextTarget)) {
            setHighlight(firstCard, true);
          }
        });
      });

      grid.addEventListener("pointerleave", function () {
        setHighlight(firstCard, true);
      });

      grid.addEventListener("focusout", function (event) {
        if (!grid.contains(event.relatedTarget)) {
          setHighlight(firstCard, true);
        }
      });

      grid.addEventListener("zi-gym-hero-feature-layout", function () {
        setHighlight(activeTarget, false);
      });

      setHighlight(firstCard, false);

      if ("ResizeObserver" in window) {
        new ResizeObserver(function () {
          setHighlight(activeTarget, false);
        }).observe(grid);
      } else {
        window.addEventListener("resize", function () {
          setHighlight(activeTarget, false);
        }, { passive: true });
      }
    });
  }
function fitHeroTitles() {
    const titles = [...document.querySelectorAll(".zi-gym-hero-title")];
    const copy = titles[0]?.closest(".zi-gym-hero__copy");

    if (!titles.length || !copy) {
      return;
    }

    let lastWidth = -1;
    const fit = function (force) {
      const availableWidth = Math.max(copy.clientWidth - 1, 1);

      if (!force && Math.abs(availableWidth - lastWidth) < 0.5) {
        return;
      }

      lastWidth = availableWidth;
      titles.forEach(function (title) {
        title.style.removeProperty("--hero-title-fit");

        const baseSize = parseFloat(window.getComputedStyle(title).fontSize);
        const range = document.createRange();
        range.selectNodeContents(title);
        const textWidth = range.getBoundingClientRect().width;
        range.detach?.();

        if (!baseSize || !textWidth) {
          return;
        }

        const fittedSize = baseSize * availableWidth / textWidth * 1.00470051;
        const fittedSizeValue = fittedSize.toFixed(2) + "px";
        const titleStyle = window.getComputedStyle(title);
        const hero = title.closest(".zi-gym-hero");

        title.style.setProperty("--hero-title-fit", fittedSizeValue);
        if (hero && title === hero.querySelector(".zi-gym-hero-title")) {
          hero.style.setProperty("--hero-slogan-font-size", fittedSizeValue);
          hero.style.setProperty("--hero-slogan-font-weight", titleStyle.fontWeight);
        }
      });
    };

    fit(true);

    if ("ResizeObserver" in window) {
      new ResizeObserver(function () {
        fit(false);
      }).observe(copy);
    } else {
      window.addEventListener("resize", function () {
        fit(true);
      }, { passive: true });
    }

    if (document.fonts?.ready) {
      document.fonts.ready.then(function () {
        fit(true);
      });
    }
  }
bindHeroFeatureCardToggles();bindHeroFeatureCardHighlights();fitHeroTitles();
}


  const mediaRoot=nativeDocument.querySelector('[data-z-family="Gym"]');
  mediaRoot.insertAdjacentHTML('beforeend',`
  <div class="zi-gym-media-modal" id="z-gym-mediaModal" hidden>
    <button class="zi-gym-media-modal__backdrop" type="button" tabindex="-1" data-z-modal-close aria-label="Close media viewer"></button>
    <div class="zi-gym-media-modal__dialog" role="dialog" aria-modal="true" aria-labelledby="z-gym-mediaModalTitle" aria-describedby="z-gym-mediaModalCopy">
      <button class="zi-gym-media-modal__close" type="button" data-z-modal-close aria-label="Close"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
      <figure><img id="z-gym-mediaModalImage" alt=""><figcaption><span>Agrowoo</span><h2 id="z-gym-mediaModalTitle">Inside the growing season</h2><p id="z-gym-mediaModalCopy">Practical care, healthy crops, lasting growth.</p></figcaption></figure>
      <div class="zi-gym-media-modal__controls"><button type="button" data-z-modal-direction="prev" aria-label="Previous image"><i class="fa-solid fa-arrow-left" aria-hidden="true"></i></button><span id="z-gym-mediaModalCount">1 / 4</span><button type="button" data-z-modal-direction="next" aria-label="Next image"><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></button></div>
    </div>
  </div>`);
  const modal=mediaRoot.querySelector('.zi-gym-media-modal');
  const mediaImages=[...mediaRoot.querySelectorAll('.zi-gym-nf-service-mosaic__image img')];
  let mediaIndex=0,mediaTrigger=null,previousOverflow='';
  function renderMedia(){
    const image=mediaImages[mediaIndex];
    modal.querySelector('figure>img').src=image.src;
    modal.querySelector('figure>img').alt=image.alt;
    modal.querySelector('h2').textContent=image.alt;
    modal.querySelector('#z-gym-mediaModalCount').textContent=(mediaIndex+1)+' / '+mediaImages.length;
  }
  function openMedia(index,trigger){
    mediaIndex=index;mediaTrigger=trigger;renderMedia();modal.hidden=false;
    previousOverflow=nativeDocument.documentElement.style.overflow;
    nativeDocument.documentElement.style.overflow='hidden';
    modal.querySelector('.zi-gym-media-modal__close').focus();
  }
  function closeMedia(){modal.hidden=true;nativeDocument.documentElement.style.overflow=previousOverflow;mediaTrigger?.focus({preventScroll:true});}
  mediaImages.forEach((image,index)=>{
    image.tabIndex=0;image.setAttribute('role','button');image.setAttribute('aria-label','Open '+image.alt+' in media viewer');
    image.addEventListener('click',()=>openMedia(index,image));
    image.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openMedia(index,image);}});
  });
  const heroVideoCta=mediaRoot.querySelector('.zi-gym-hero-video-cta');
  if(heroVideoCta){
    heroVideoCta.setAttribute('aria-label','Explore the Agrowoo growing gallery');
    if(mediaImages.length)heroVideoCta.addEventListener('click',event=>openMedia(0,event.currentTarget));
  }
  modal.querySelectorAll('[data-z-modal-close]').forEach(button=>button.addEventListener('click',closeMedia));
  function moveMedia(direction){mediaIndex=(mediaIndex+direction+mediaImages.length)%mediaImages.length;renderMedia();}
  modal.querySelectorAll('[data-z-modal-direction]').forEach(button=>button.addEventListener('click',()=>moveMedia(button.dataset.zModalDirection==='next'?1:-1)));
  nativeDocument.addEventListener('keydown',event=>{
    if(modal.hidden)return;
    if(event.key==='Escape'){event.preventDefault();closeMedia();}
    if(event.key==='ArrowLeft')moveMedia(-1);
    if(event.key==='ArrowRight')moveMedia(1);
    if(event.key==='Tab'){
      const buttons=[...modal.querySelectorAll('.zi-gym-media-modal__dialog button')];
      const first=buttons[0],last=buttons[buttons.length-1];
      if(event.shiftKey&&nativeDocument.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&nativeDocument.activeElement===last){event.preventDefault();first.focus();}
    }
  });


  // Source navigation stays within the imported collection or reaches existing Agrowoo sections.
  const families = [...nativeDocument.querySelectorAll('[data-z-family]')];
  const destinations = {
    contact: nativeDocument.querySelector('[data-barber-import="barber:59"]'),
    products: nativeDocument.getElementById('z-barber-square-products-247b'),
    services: nativeDocument.getElementById('z-barber-groom-section-80'),
    team: nativeDocument.getElementById('z-barber-section-158'),
    about: nativeDocument.getElementById('mission-mosaic-83b'),
    news: nativeDocument.getElementById('newsletter-band-92'),
    spaces: nativeDocument.querySelector('[data-z-source="Gym:78"]')
  };
  function resolveDestination(id, root) {
    return nativeDocument.getElementById(id)
      || (/top$|^z-gym-$/.test(id) ? root
      : /contact|book|appointment|schedule|plan|sign|guide|enrol/.test(id) ? destinations.contact
      : /team|barber|profile/.test(id.replace(/^z-barber-/, '')) ? destinations.team
      : /shop|product|cart|categor|catalog|collection|membership|bestseller/.test(id) ? destinations.products
      : /news|blog|journal/.test(id) ? destinations.news
      : /spaces/.test(id) ? destinations.spaces
      : /about|story|portfolio|journey/.test(id) ? destinations.about : destinations.services);
  }
  families.forEach(root => {
    root.querySelectorAll('a[href^="#"],button[data-href],button[data-button-href]').forEach(trigger => {
      if (trigger.closest('.z-reference-controls')) return;
      const attr = trigger.hasAttribute('href') ? 'href' : trigger.hasAttribute('data-href') ? 'data-href' : 'data-button-href';
      const hash = trigger.getAttribute(attr);
      if (!hash?.startsWith('#')) return;
      const target = resolveDestination(hash.slice(1), root);
      if (target?.id) trigger.setAttribute(attr, '#' + target.id);
    });
    root.addEventListener('click', event => {
      const trigger = event.target.closest('a[href^="#"],button[data-href],button[data-button-href]');
      if (!trigger || trigger.closest('.z-reference-controls')) return;
      const hash = trigger.getAttribute('href') || trigger.dataset.href || trigger.dataset.buttonHref;
      if (!hash?.startsWith('#')) return;
      const id = hash.slice(1);
      const target = resolveDestination(id, root);
      if (!target) return;
      event.preventDefault();
      if (trigger.closest('[class*="body-section-126__media"]')) return;
      target.scrollIntoView({block:'start',behavior:reduceMotion.matches?'auto':'smooth'});
    });
    root.querySelectorAll('form').forEach(form=>form.addEventListener('submit',event=>event.preventDefault()));
  });
})();
