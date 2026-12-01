/* Three fixed choices drive a continuous horizontal background rail. */
(() => {
  'use strict';
  const section = document.querySelector('[data-barber-family="dermatology"]')?.shadowRoot
    ?.querySelector('[data-import-number="240"]');
  if (!section) return;

  const desktop = matchMedia('(min-width: 992px)');
  const compactCards = [...section.querySelectorAll('.dermatology-expertise-cards > article')];
  const panel = section.querySelector('.dermatology-expertise-wrap');
  const cardRow = section.querySelector('.dermatology-expertise-cards');
  let dispose;

  function updateSpacing() {
    const panelTop = panel.getBoundingClientRect().top;
    const copies = [...panel.querySelectorAll('.dermatology-expertise-hero > div')]
      .map(copy => copy.getBoundingClientRect());
    const topGap = Math.min(...copies.map(copy => copy.top - panelTop));
    const copyBottom = Math.max(...copies.map(copy => copy.bottom - panelTop));
    const bottomInset = parseFloat(getComputedStyle(cardRow).bottom) || 0;
    const rowBounds = cardRow.getBoundingClientRect();
    const cardTopInset = Math.min(...compactCards.map(card => card.getBoundingClientRect().top)) - rowBounds.top;
    const height = Math.ceil(copyBottom + topGap + rowBounds.height + bottomInset - cardTopInset);
    panel.style.setProperty('--expertise-panel-height', `${height}px`);
  }

  function selectCompact(index) {
    compactCards.forEach((card, slot) => {
      const active = slot === index, button = card.querySelector('button');
      card.classList.toggle('is-current', active);
      button.classList.toggle('dw-button--expertise-dark', active);
      button.classList.toggle('dw-button--expertise-outline', !active);
      button.setAttribute('aria-pressed', String(active));
    });
    section.dataset.expertiseCurrent = String(index);
  }
  compactCards.forEach((card, index) => {
    card.addEventListener('pointerenter', event => {
      if (!desktop.matches && event.pointerType !== 'touch') selectCompact(index);
    });
    card.addEventListener('focusin', () => { if (!desktop.matches) selectCompact(index); });
    card.querySelector('button').addEventListener('click', event => {
      if (desktop.matches) return;
      event.preventDefault();
      event.stopPropagation();
      selectCompact(index);
    });
  });

  function mount() {
    const wrap = section.querySelector('.dermatology-expertise-wrap');
    const original = wrap.querySelector('.dermatology-expertise-hero');
    const originalLoading = original.querySelector('img').getAttribute('loading');
    const cards = [...wrap.querySelectorAll('.dermatology-expertise-cards > article')];
    const buttons = cards.map(card => card.querySelector('button'));
    const events = new AbortController();
    const viewport = document.createElement('div');
    viewport.className = 'agrowoo-expertise-viewport';
    const track = document.createElement('div');
    track.className = 'agrowoo-expertise-track';
    viewport.append(track);

    const content = [null, {
      image: 'assets/images/farmer-field-unsplash.webp',
      alt: 'Smiling farmer wearing a straw hat in the field',
      title: 'Practical Advice.<br>Stronger Crops.',
      description: 'Focused crop planning and practical field advice<br>for a healthier, more productive growing season'
    }, {
      image: 'assets/images/seedling-hands-unsplash.webp',
      alt: 'Hands holding healthy soil and a young seedling',
      title: 'Healthy Soil.<br>Lasting Growth.',
      description: 'Thoughtful soil nutrition and irrigation support<br>to help your farm thrive, season after season'
    }];
    const template = original.cloneNode(true);
    // Repeated panels expose the neighboring slides without empty rail edges.
    const panels = Array.from({length: 7}, (_, slot) => {
      const index = slot % 3;
      const panel = slot === 3 ? original : template.cloneNode(true);
      panel.classList.add('agrowoo-expertise-slide');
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
    wrap.classList.add('agrowoo-expertise-slider');

    let current = 0, position = 3, target = 3, velocity = 0;
    let width = wrap.clientWidth, frame = 0, lastTime = 0;
    const canonical = () => current === 2 ? 2 : current + 3;
    const render = () => { track.style.transform = `translate3d(${-position * width}px,0,0)`; };

    function markCurrent(slot) {
      panels.forEach((panel, index) => {
        panel.setAttribute('aria-hidden', String(index !== slot));
        panel.inert = index !== slot;
      });
      cards.forEach((card, index) => {
        const active = index === current;
        card.classList.toggle('is-current', active);
        buttons[index].classList.toggle('dw-button--expertise-dark', active);
        buttons[index].classList.toggle('dw-button--expertise-outline', !active);
        buttons[index].setAttribute('aria-pressed', String(active));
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
      // Critically damped motion preserves velocity when another card is hovered.
      const response = 9, offset = position - target;
      const momentum = velocity + response * offset, decay = Math.exp(-response * dt);
      position = target + (offset + momentum * dt) * decay;
      velocity = (velocity - response * momentum * dt) * decay;
      render();
      if (Math.abs(position - target) < .0001 && Math.abs(velocity) < .001) settle();
      else frame = requestAnimationFrame(animate);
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
      }, {signal: events.signal});
      card.addEventListener('focusin', () => select(index), {signal: events.signal});
      buttons[index].addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        select(index);
      }, {signal: events.signal});
    });

    function measure() {
      width = wrap.clientWidth;
      wrap.style.setProperty('--expertise-slide-width', `${width}px`);
      wrap.style.setProperty('--expertise-viewport-width', `${document.documentElement.clientWidth}px`);
      render();
    }
    const resize = new ResizeObserver(measure);
    resize.observe(wrap);
    window.addEventListener('resize', measure, {signal: events.signal});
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
      original.classList.remove('agrowoo-expertise-slide');
      const image = original.querySelector('img');
      if (originalLoading === null) image.removeAttribute('loading');
      else image.setAttribute('loading', originalLoading);
      ['role', 'aria-roledescription', 'aria-label', 'aria-hidden', 'inert', 'data-expertise-slide']
        .forEach(attribute => original.removeAttribute(attribute));
      wrap.classList.remove('agrowoo-expertise-slider');
      wrap.style.removeProperty('--expertise-slide-width');
      wrap.style.removeProperty('--expertise-viewport-width');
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
    else if (!desktop.matches && dispose) { dispose(); dispose = null; }
    if (!desktop.matches) selectCompact(0);
    updateSpacing();
  }
  desktop.addEventListener('change', update);
  update();
  const spacingObserver = new ResizeObserver(updateSpacing);
  spacingObserver.observe(panel);
  spacingObserver.observe(cardRow);
  document.fonts.ready.then(updateSpacing);
})();
