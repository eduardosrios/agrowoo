/* Independent, synchronized testimonial tracks for the section 136 variants. */
(() => {
  'use strict';
  if (!matchMedia('(min-width: 1001px)').matches) return;
  const prefix = 'expert-testimonial-136__';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  ['136', '136b', '136c', '136d'].forEach(number => {
    const section = document.getElementById(`expert-testimonial-${number}`);
    if (!section) return;
    const stage = section.querySelector(`.${prefix}stage`);
    const rail = stage.querySelector(`.${prefix}rail`);
    const portrait = stage.querySelector(`.${prefix}portrait--lead`);
    const quote = stage.querySelector(`.${prefix}quote`);
    const images = [...rail.querySelectorAll('img')].map(img => img.getAttribute('src'));
    const captions = number === '136c' || number === '136d';
    const curvedLabels = number === '136b';
    const entries = [
      { name: quote.querySelector('strong').textContent, role: quote.querySelector('span').textContent,
        image: portrait.getAttribute('src'), copy: quote.querySelector('p').textContent },
      { name: 'Olivia Grant', role: 'Soil and Crop Care', image: images[2],
        copy: 'Clear soil insights help us choose the right nutrients, care for our crops, and use water wisely throughout the season.' },
      { name: 'Ethan Brooks', role: 'Senior Agronomist', image: images[3],
        copy: 'Practical advice and timely field reviews help our team plan ahead and keep every growing season on track.' },
      { name: 'Mason Reid', role: 'Crop Planning Specialist', image: images[0],
        copy: 'From crop planning to harvest, clear advice helps us turn field observations into practical actions for our farm.' }
    ];
    let current = 0;
    let moving = false;
    let queued = 0;
    const entryAt = offset => entries[(current + offset + entries.length * 2) % entries.length];
    const make = suffix => {
      const element = document.createElement('div');
      element.className = prefix + suffix;
      return element;
    };
    const viewport = make('main-window');
    const track = make('main-track');
    viewport.setAttribute('role', 'region');
    viewport.setAttribute('aria-label', 'Grower testimonials');
    viewport.setAttribute('aria-live', 'polite');
    viewport.append(track);
    const slides = [-1, 0, 1].map(() => {
      const slide = make('slide');
      slide.append(portrait.cloneNode(true), quote.cloneNode(true));
      track.append(slide);
      return slide;
    });
    portrait.remove();
    quote.remove();
    stage.append(viewport);
    rail.removeAttribute('aria-hidden');
    rail.replaceChildren();
    const sides = [-1, 1].map(direction => {
      const window = make('side-window');
      window.classList.add(`${prefix}side-window--${direction < 0 ? 'previous' : 'next'}`);
      const strip = make('side-track');
      const buttons = Array.from({ length: 4 }, (_, index) => {
        const button = document.createElement('button');
        button.className = prefix + 'thumb';
        button.type = 'button';
        const img = document.createElement('img');
        img.alt = '';
        if (captions) {
          const figure = document.createElement('figure');
          figure.className = prefix + 'person';
          const caption = document.createElement('figcaption');
          caption.append(document.createElement('strong'), document.createElement('span'));
          figure.append(img, caption);
          button.append(figure);
        } else button.append(img);
        if (curvedLabels) {
          const label = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          const id = `testimonial-${number}-${direction < 0 ? 'previous' : 'next'}-${index}`;
          label.classList.add(prefix + 'curved-label');
          label.setAttribute('aria-hidden', 'true');
          label.innerHTML = `<defs><path id="${id}-name" class="${prefix}name-arc"/><path id="${id}-role" class="${prefix}role-arc"/></defs><text><textPath class="${prefix}curved-name" href="#${id}-name" startOffset="50%" text-anchor="middle"></textPath></text><text><textPath class="${prefix}curved-role" href="#${id}-role" startOffset="50%" text-anchor="middle"></textPath></text>`;
          button.append(label);
        }
        const arrow = document.createElement('span');
        arrow.className = prefix + 'thumb-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.innerHTML = `<i class="fa-solid fa-chevron-${direction < 0 ? 'left' : 'right'}"></i>`;
        button.append(arrow);
        button.addEventListener('click', () => move(direction));
        strip.append(button);
        return button;
      });
      window.append(strip);
      rail.append(window);
      return { strip, buttons, direction };
    });

    function render() {
      slides.forEach((slide, i) => {
        const entry = entryAt(i - 1);
        const img = slide.querySelector('img');
        img.src = entry.image;
        img.alt = entry.name;
        slide.querySelector('p').textContent = entry.copy;
        slide.querySelector('strong').textContent = entry.name;
        slide.querySelector(`.${prefix}quote span`).textContent = entry.role;
        slide.setAttribute('aria-hidden', String(i !== 1));
        slide.inert = i !== 1;
      });
      sides.forEach(({ buttons, direction }) => buttons.forEach((button, i) => {
        const entry = entryAt(i + (direction < 0 ? -3 : 0));
        button.querySelector('img').src = entry.image;
        if (captions) {
          button.querySelector('strong').textContent = entry.name;
          button.querySelector('figcaption span').textContent = entry.role;
        }
        if (curvedLabels) {
          button.querySelector(`.${prefix}curved-name`).textContent = entry.name;
          button.querySelector(`.${prefix}curved-role`).textContent = entry.role;
        }
        button.setAttribute('aria-label', `${direction < 0 ? 'Previous' : 'Next'} testimonial: ${entry.name}${curvedLabels ? ', ' + entry.role : ''}`);
        button.tabIndex = i === 1 || i === 2 ? 0 : -1;
      }));
      section.dataset.testimonialIndex = String(current);
    }

    async function move(direction) {
      if (moving) { queued = direction; return; }
      moving = true;
      section.dataset.carouselMoving = 'true';
      const timing = {
        duration: reducedMotion.matches ? 600 : 1100,
        easing: 'cubic-bezier(.65, 0, .35, 1)', fill: 'forwards'
      };
      const animations = [track.animate([
        { transform: 'translateX(-100%)' },
        { transform: `translateX(${-100 * (1 + direction)}%)` }
      ], timing)];
      sides.forEach(({ strip }) => {
        const pitch = strip.querySelector('button').getBoundingClientRect().width + parseFloat(getComputedStyle(strip).columnGap);
        animations.push(strip.animate([
          { transform: `translateX(${-pitch}px)` },
          { transform: `translateX(${-pitch * (1 + direction)}px)` }
        ], timing));
      });
      await Promise.all(animations.map(animation => animation.finished.catch(() => {})));
      current = (current + direction + entries.length) % entries.length;
      render();
      animations.forEach(animation => animation.cancel());
      moving = false;
      section.dataset.carouselMoving = 'false';
      if (queued) { const next = queued; queued = 0; move(next); }
    }
    render();
    // Reserve the tallest quote at each width, including the variant's author bar.
    // Navigation then changes neither the stage height nor its text padding.
    let fittedWidth = 0;
    function fitStage() {
      const width = stage.getBoundingClientRect().width;
      if (width === fittedWidth) return;
      fittedWidth = width;
      if (curvedLabels) {
        sides.forEach(({ buttons }) => buttons.forEach(button => {
          const diameter = button.getBoundingClientRect().width;
          const size = diameter + 72;
          const center = size / 2;
          const nameRadius = diameter / 2 + 16;
          const roleRadius = diameter / 2 + 24;
          const label = button.querySelector('svg');
          label.setAttribute('viewBox', `0 0 ${size} ${size}`);
          label.querySelector(`.${prefix}name-arc`).setAttribute('d', `M ${center - nameRadius} ${center} A ${nameRadius} ${nameRadius} 0 0 1 ${center + nameRadius} ${center}`);
          label.querySelector(`.${prefix}role-arc`).setAttribute('d', `M ${center - roleRadius} ${center} A ${roleRadius} ${roleRadius} 0 0 0 ${center + roleRadius} ${center}`);
        }));
      }
      const panel = slides[1].querySelector('article');
      const copy = panel.querySelector('p');
      const name = panel.querySelector('strong');
      const role = panel.querySelector('span');
      const original = [copy.textContent, name.textContent, role.textContent];
      const style = getComputedStyle(panel);
      const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      let height = width * 830 / 1530;
      entries.forEach(entry => {
        [copy.textContent, name.textContent, role.textContent] = [entry.copy, entry.name, entry.role];
        const contentHeight = [...panel.children].reduce((total, child) => {
          const childStyle = getComputedStyle(child);
          return total + child.getBoundingClientRect().height + parseFloat(childStyle.marginTop) + parseFloat(childStyle.marginBottom);
        }, 0);
        height = Math.max(height, contentHeight + padding);
      });
      [copy.textContent, name.textContent, role.textContent] = original;
      stage.style.setProperty('--testimonial-height', `${Math.ceil(height)}px`);
    }
    fitStage();
    new ResizeObserver(fitStage).observe(stage);
    document.fonts.ready.then(() => { fittedWidth = 0; fitStage(); });
  });
})();
