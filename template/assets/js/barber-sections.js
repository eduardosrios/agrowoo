(() => {
  'use strict';

  const sections = [...document.querySelectorAll('[data-barber-import]')];
  const queryAll = selector => [...document.querySelectorAll(selector)];
  const find = key => sections.find(section => section.dataset.barberImport === key);
  const wrap = (index, count) => (index + count) % count;
  const rotate = (track, direction) => {
    if (!track || track.children.length < 2) return;
    if (direction > 0) track.append(track.firstElementChild);
    else track.prepend(track.lastElementChild);
  };

  // One selection shared by the original page and every isolated section family.
  window.agrowooReferenceSelection = [];
  let multiple = false;
  function copy(value) {
    const fallback = () => {
      const field = document.createElement('textarea');
      field.value = value;
      field.style.cssText = 'position:fixed;left:-10000px;top:0';
      document.body.append(field);
      field.select();
      document.execCommand('copy');
      field.remove();
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(value).catch(fallback);
    else fallback();
  }
  document.addEventListener('click', event => {
    const button = event.composedPath().find(node => node instanceof Element && node.matches('.reference-controls__button--number,.reference-controls__button--multi'));
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (button.classList.contains('reference-controls__button--multi')) {
      multiple = !multiple;
      window.agrowooReferenceSelection = [];
      document.documentElement.classList.toggle('reference-multi-copy', multiple);
      queryAll('.reference-controls__button--multi').forEach(control => {
        control.classList.toggle('is-enabled', multiple);
        control.setAttribute('aria-pressed', String(multiple));
        control.style.setProperty('transition', multiple ? 'none' : '', multiple ? 'important' : '');
        control.style.setProperty('background-color', multiple ? '#c8f359' : '', multiple ? 'important' : '');
        control.style.setProperty('color', multiple ? '#0e7933' : '', multiple ? 'important' : '');
      });
      return;
    }
    const number = button.dataset.copyNumber || button.dataset.sectionNumber || button.getAttribute('aria-label')?.replace(/^Copy section /, '') || button.textContent.trim();
    button.dataset.copyNumber = number;
    if (!multiple) window.agrowooReferenceSelection = [number];
    else if (!window.agrowooReferenceSelection.includes(number)) window.agrowooReferenceSelection.push(number);
    copy(window.agrowooReferenceSelection.join(','));
    clearTimeout(button.referenceFeedbackTimer);
    button.textContent = '✓';
    button.classList.add('is-copied');
    button.referenceFeedbackTimer = setTimeout(() => {
      button.textContent = number;
      button.classList.remove('is-copied');
    }, 1100);
  }, true);

  function go(hash) {
    if (!hash || !hash.startsWith('#')) return;
    const id = decodeURIComponent(hash.slice(1));
    let target = document.getElementById(id);
    if (!target) {
      const booking = /contact|book|appoint|consult|estimate|plan|enroll|sign|guide/i.test(id);
      const team = /team|doctor|staff|barber/i.test(id);
      const shop = /shop|product|cart|categor|catalog|collection/i.test(id);
      target = find(booking ? 'barber:59' : team ? 'childcare:144' : shop ? 'dermatology:150:1' : 'industrial:123');
    }
    target?.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  function tabs(section, buttons, select) {
    buttons.forEach((button, index) => {
      button.addEventListener('click', () => {
        buttons.forEach((item, i) => {
          item.classList.toggle('is-active', i === index);
          item.setAttribute('aria-selected', String(i === index));
          if (item.getAttribute('role') === 'tab') item.tabIndex = i === index ? 0 : -1;
        });
        select(index);
      });
      button.addEventListener('keydown', event => {
        const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : event.key === 'ArrowRight' ? wrap(index + 1, buttons.length) : event.key === 'ArrowLeft' ? wrap(index - 1, buttons.length) : -1;
        if (next < 0) return;
        event.preventDefault();
        buttons[next].focus();
        buttons[next].click();
      });
    });
  }

  sections.forEach(section => {
    section.addEventListener('click', event => {
      const link = event.target.closest('a,button');
      if (!link || link.closest('.import-reference-controls')) return;
      const href = link.getAttribute('href') || link.dataset.buttonHref || link.dataset.href;
      if (href?.startsWith('#')) { event.preventDefault(); go(section, href, link.classList.contains('consultation-callout__showcases')); }
    });
    section.querySelectorAll('form').forEach(form => {
      form.addEventListener('submit', event => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        let status = form.querySelector('[data-form-status]');
        if (!status) {
          status = document.createElement('p');
          status.dataset.formStatus = '';
          status.setAttribute('role', 'status');
          form.append(status);
        }
        status.textContent = /subscribe|newsletter/i.test(section.textContent)
          ? 'For farm updates and growing advice, contact hello@agrowoo.com.'
          : 'Please call +1 (800) 123 456 789 to confirm your farm service and consultation time.';
        if (section.dataset.barberImport === 'barber:133') form.querySelector('button[type="submit"]')?.classList.add('is-booked');
      });
    });
    section.querySelectorAll('[aria-expanded][aria-controls]').forEach(button => {
      if (button.matches('.parent-progress__toggle,.featured-green-202b__trigger')) return;
      const panel = section.querySelector(`[id="${CSS.escape(button.getAttribute('aria-controls'))}"]`);
      if (!panel) return;
      button.addEventListener('click', () => {
        const open = button.getAttribute('aria-expanded') !== 'true';
        button.setAttribute('aria-expanded', String(open));
        panel.hidden = !open;
        panel.classList.toggle('is-open', open);
        if (button.matches('.new-service-toggle')) {
          button.closest('article').classList.toggle('is-expanded', open);
          button.querySelector('i')?.classList.toggle('fa-chevron-up', open);
          button.querySelector('i')?.classList.toggle('fa-chevron-down', !open);
        }
      });
    });
  });

  sections.filter(section => ['childcare:81', 'childcare:81b'].includes(section.dataset.barberImport)).forEach(story => {
    story.querySelectorAll('.parent-testimonials__controls button').forEach((button, i) => button.addEventListener('click', () => rotate(story.querySelector('.parent-testimonials__rail'), i ? 1 : -1)));
  });

  const estimate = find('industrial:151');
  estimate?.querySelectorAll('[data-estimate-step]').forEach(button => button.addEventListener('click', () => {
    const budget = estimate.querySelector('input[name="price"]');
    const minimum = Number(budget.min) || 0;
    budget.value = String(Math.max(minimum, (Number(budget.value) || 0) + Number(button.dataset.estimateStep)));
    budget.dispatchEvent(new Event('input', { bubbles: true }));
  }));

  const priceMenu=find('dermatology:137');
  if(priceMenu){
    const buttons=[...priceMenu.querySelectorAll('nav[aria-label="Service categories"] button')];
    const items=[...priceMenu.querySelectorAll('li')];
    const menus=[
      ['Soil Testing & Consultation','Crop Planning','Crop & Soil Consultation','Seed Selection','Soil Review','Nutrient Planning','Water Use Review','Drip Irrigation','Crop & Soil Care','Seasonal Farm Plan','Crop Health Review','Plant, Grow & Harvest','Quality & Harvesting','Farm Consulting','Whole-Farm Review'],
      ['Soil Consultation','Soil Sampling','Nutrient Analysis','Soil Structure Review','Root Zone Review','Soil Conditioning','Compost Planning','Cover Crop Planning','Soil Moisture Review','Field Mapping','Organic Matter Review','Soil pH Review','Fertilizer Planning','Crop & Soil Care','Complete Soil Plan'],
      ['Crop Consultation','Field Assessment','Crop Health Review','Planting & Nutrition','Crop Monitoring','Plant Nutrition','Pest Monitoring','Disease Monitoring','Crop Rotation','Seed Selection','Variety Planning','Field Records','Seasonal Field Review','Harvest Timing','Complete Crop Plan'],
      ['Farm Consultation','Soil Assessment','Crop Planning','Nutrient Planning','Irrigation Review','Crop Monitoring','Planting & Nutrition','Crop & Soil Care','Grower Workshop','Harvest Planning','Seasonal Field Review','Farm Consulting','Grower Support Visit','Seasonal Review','Whole-Farm Review']
    ];
    tabs(priceMenu,buttons,index=>items.forEach((item,i)=>{
      const label=[...item.childNodes].find(node=>node.nodeType===Node.TEXT_NODE&&node.textContent.trim());
      if(label)label.textContent=menus[index][i%menus[index].length];
      else if(item.firstElementChild)item.firstElementChild.textContent=menus[index][i%menus[index].length];
    }));
  }

  // Preserve the source carousels' card structures and cycle their existing content.
  [['industrial:123','.body-section-123__hero'],['industrial:123:b','.body-section-123__hero'],['industrial:123:c','.body-section-123__hero']].forEach(([key,selector])=>{
    const section=find(key);const track=section?.querySelector(selector);
    if(!track)return;
    const buttons=[...section.querySelectorAll('button')].filter(button=>!button.textContent.trim()&&!button.closest('.import-reference-controls'));
    buttons.forEach((button,i)=>button.addEventListener('click',()=>rotate(track,i?1:-1)));
  });

  const feedback=find('hospital:155');
  feedback?.querySelectorAll('.body-section-155-feedback nav button').forEach((button,i)=>button.addEventListener('click',()=>{
    feedback.querySelectorAll('.body-section-155-feedback nav button').forEach((item,j)=>item.classList.toggle('is-active',i===j));
    feedback.querySelector('blockquote').textContent=i?'“The field review gave us a clear crop plan and practical advice we could use right away. The team supports us through every season.”':'“The team listened to our growing goals, explained our soil results, and helped us plan our next crop with confidence.”';
  }));

  find('barber:116')?.querySelectorAll('[data-membership-plan]').forEach(button=>button.addEventListener('click',()=>{
    const booking=find('barber:59');
    booking.dataset.selectedMembership=button.dataset.membershipPlan;
    find('barber:116').querySelectorAll('[data-membership-plan]').forEach(item => {
      const selected = item === button;
      item.classList.toggle('is-selected', selected);
      item.setAttribute('aria-pressed', String(selected));
      item.textContent = selected ? `${item.dataset.membershipPlan} Farm Consultation Selected` : 'Farm Plan Consultation';
    });
    go('#appointment-form');
  }));

  // Similar layouts in different families can share selectors.
  function initializeMotion(family, initialize) {
    const inFamily = element => element?.closest('[data-barber-import]')?.dataset.barberImport.startsWith(family + ':');
    const querySelectorAll = selector => [...document.querySelectorAll(selector)].filter(inFamily);
    const querySelector = selector => querySelectorAll(selector)[0] ?? null;
    const getElementById = id => {
      const element = document.getElementById(id);
      return inFamily(element) ? element : null;
    };
    initialize({ querySelector, querySelectorAll, getElementById });
  }

  // Measured accordion width interpolation.
  initializeMotion('childcare', ({ querySelector, querySelectorAll, getElementById }) => {
(() => {
  'use strict';
  querySelectorAll(':is([data-reference-section="155"], [data-reference-section="155b"]) .parent-progress__accordion').forEach(accordion => {
  const panels = Array.from(accordion.children);
  const buttons = panels.map(panel => panel.querySelector('.parent-progress__toggle'));
  const desktopHover = window.matchMedia('(min-width: 992px) and (hover: hover)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = -1;
  let animations = [];
  const openPanel = (index, animate = true) => {
    if (index === activeIndex) return;
    const startWidths = panels.map(panel => panel.getBoundingClientRect().width);
    animations.forEach(animation => animation.cancel());
    animations = [];
    activeIndex = index;
    panels.forEach((panel, position) => {
      const open = position === index;
      panel.classList.toggle('col-lg-7', open);
      panel.classList.toggle('col-lg', !open);
      panel.querySelector('article').classList.toggle('is-open', open);
      panel.querySelector('article').classList.toggle('parent-progress-main', open);
      buttons[position].setAttribute('aria-expanded', String(open));
      panel.querySelector('.parent-progress__footer').hidden = !open;
    });
    if (!animate || !desktopHover.matches) return;
    const endWidths = panels.map(panel => panel.getBoundingClientRect().width);
    // Interpolate measured Bootstrap widths; native column sizing resumes afterward.
    animations = panels.map((panel, position) => panel.animate([
      { width: `${startWidths[position]}px`, flex: '0 0 auto' },
      { width: `${endWidths[position]}px`, flex: '0 0 auto' }
    ], {
      // Keep the requested width interpolation visible, with a shorter reduced-motion transition.
      duration: reducedMotion.matches ? 300 : 600,
      easing: 'cubic-bezier(.22, .61, .36, 1)'
    }));
  };
  buttons.forEach((button, index) => {
    panels[index].addEventListener('pointerenter', () => {
      if (desktopHover.matches) openPanel(index);
    });
    button.addEventListener('click', () => openPanel(index));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % buttons.length;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + buttons.length - 1) % buttons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = buttons.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      buttons[next].focus();
    });
  });
  openPanel(0, false);
  });
})();
  });

  // Opposing gallery-track animation.
  initializeMotion('childcare', ({ querySelector, querySelectorAll, getElementById }) => {
(() => {
  'use strict';
  querySelectorAll(':is([data-reference-section="231"], [data-reference-section="231b"], [data-reference-section="231c"], [data-reference-section="231d"])').forEach(section => {
  const tracks = Array.from(section.querySelectorAll('.learning-mosaic__track'));
  const buttons = Array.from(section.querySelectorAll('[data-gallery-direction]'));
  if (tracks.length !== 2 || buttons.length !== 2) return;
  const counts = tracks.map(track => track.children.length / 4);
  const phases = [0, 0];
  let moving = false;
  const stride = track => track.firstElementChild.getBoundingClientRect().width;
  const offset = (track, index, phase) => {
    const step = stride(track);
    const photoWidth = track.querySelector('img').getBoundingClientRect().width;
    return -(counts[index] + phase) * step - (index === 0 || section.dataset.referenceSection === '231b' ? photoWidth / 2 : 0);
  };
  const place = () => tracks.forEach((track, index) => {
    track.style.transform = `translate3d(${offset(track, index, phases[index])}px, 0, 0)`;
  });
  // Imported markup already contains the four populated source cycles.
  const move = async direction => {
    if (moving) return;
    moving = true;
    section.setAttribute('aria-busy', 'true');
    buttons.forEach(button => { button.disabled = true; });
    const nextPhases = phases.map((phase, index) => phase + (index === 0 ? direction : -direction));
    const animations = tracks.map((track, index) => track.animate([
      {transform: `translate3d(${offset(track, index, phases[index])}px, 0, 0)`},
      {transform: `translate3d(${offset(track, index, nextPhases[index])}px, 0, 0)`}
    ], {duration: 650, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards'}));
    await Promise.all(animations.map(animation => animation.finished));
    nextPhases.forEach((phase, index) => { phases[index] = (phase + counts[index]) % counts[index]; });
    place();
    animations.forEach(animation => animation.cancel());
    buttons.forEach(button => { button.disabled = false; });
    section.removeAttribute('aria-busy');
    moving = false;
  };
  buttons.forEach(button => button.addEventListener('click', () => move(button.dataset.galleryDirection === 'next' ? 1 : -1)));
  new ResizeObserver(() => { if (!moving) place(); }).observe(section);
  place();
  });
})();
  });

  // Curved gallery travel and counter-rotating photo masks.
  initializeMotion('childcare', ({ querySelector, querySelectorAll, getElementById }) => {
(function () {
  "use strict";

  const gallery = querySelector('[data-reference-section="58"] .party-moments__gallery');
  if (!gallery || !window.matchMedia("(min-width: 992px)").matches) return;

  const viewport = gallery.querySelector(".party-carousel__viewport");
  const track = gallery.querySelector(".party-carousel__track");
  const buttons = Array.from(gallery.querySelectorAll("nav button"));
  const sources = Array.from(track.children).filter(photo => Math.abs(Number(photo.dataset.partyPosition)) <= 2).sort(function (a, b) {
    return Number(a.dataset.partyPosition) - Number(b.dataset.partyPosition);
  }).map(function (photo) {
    const img = photo.querySelector("img");
    return { src: img.getAttribute("src"), alt: img.alt, angle: parseFloat(photo.querySelector(".party-carousel__mask").style.transform.match(/[-\d.]+/)?.[0]) || 0 };
  });
  const status = gallery.querySelector('[role="status"]');
  let center = 2;
  let rotation = 0;
  let moving = false;
  let pending = 0;
  const items = [];

  function sourceAt(index) {
    return sources[(index % sources.length + sources.length) % sources.length];
  }

  function transformAt(position) {
    const size = Math.min(320, viewport.clientWidth * .221);
    const gutter = parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.5;
    return "translate(" + (position * (size + gutter) - size / 2) + "px, " +
      (14 + 34 * position * position) + "px)";
  }

  function updateItem(item) {
    item.node.style.transform = transformAt(item.position);
    item.mask.style.transform = "rotate(" + item.angle + "deg)";
    item.img.style.transform = "rotate(" + (-item.angle) + "deg)";
    item.node.dataset.partyPosition = item.position;
    item.node.setAttribute("aria-hidden", Math.abs(item.position) > 1 ? "true" : "false");
  }

  function addItem(position) {
    const photo = sourceAt(center + position);
    const node = document.createElement("figure");
    const mask = document.createElement("div");
    const img = document.createElement("img");
    node.className = "party-carousel__photo";
    mask.className = "party-carousel__mask";
    img.src = photo.src;
    img.alt = photo.alt;
    img.draggable = false;
    mask.append(img);
    node.append(mask);
    const item = { node: node, mask: mask, img: img, position: position, angle: photo.angle + rotation };
    updateItem(item);
    track.append(node);
    items.push(item);
  }

  track.replaceChildren();
  for (let position = -3; position <= 3; position += 1) addItem(position);

  async function move(direction) {
    if (moving) {
      pending = direction;
      return;
    }
    moving = true;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 250 : 720;
    const turn = -direction * 90;
    const animations = items.flatMap(function (item) {
      const frames = Array.from({ length: 25 }, function (_, index) {
        return { transform: transformAt(item.position - direction * index / 24) };
      });
      const timing = {
        duration: duration,
        easing: "cubic-bezier(.22,.61,.36,1)",
        fill: "forwards"
      };
      const spinTiming = { duration: 500, easing: "cubic-bezier(.22,.61,.36,1)", fill: "forwards" };
      return [item.node.animate(frames, timing), item.mask.animate([
        { transform: "rotate(" + item.angle + "deg)" },
        { transform: "rotate(" + (item.angle + turn) + "deg)" }
      ], spinTiming), item.img.animate([
        { transform: "rotate(" + (-item.angle) + "deg)" },
        { transform: "rotate(" + (-item.angle - turn) + "deg)" }
      ], spinTiming)];
    });
    await Promise.all(animations.map(function (animation) { return animation.finished; }));
    center = (center + direction + sources.length) % sources.length;
    rotation += turn;
    items.forEach(function (item) {
      item.position -= direction;
      item.angle += turn;
      updateItem(item);
    });
    animations.forEach(function (animation) { animation.cancel(); });
    const removed = items.findIndex(function (item) { return Math.abs(item.position) > 3; });
    items[removed].node.remove();
    items.splice(removed, 1);
    addItem(direction > 0 ? 3 : -3);
    status.textContent = "Photo " + (center + 1) + " of " + sources.length;
    moving = false;
    if (pending) {
      const next = pending;
      pending = 0;
      move(next);
    }
  }

  buttons.forEach(function (button, index) {
    button.addEventListener("click", function () { move(index === 0 ? -1 : 1); });
  });
  new ResizeObserver(function () {
    if (!moving) items.forEach(updateItem);
  }).observe(viewport);
})();
  });

  // Academic panel exit and entry transitions.
  initializeMotion('childcare', ({ querySelector, querySelectorAll, getElementById }) => {
querySelectorAll('#academic-path-176, #academic-path-176b').forEach(section => {
 const tabs=[...section.querySelectorAll('.academic-tabs [role="tab"]')];
 const panels=[...section.querySelectorAll('[role="tabpanel"]')];
  let visibleIndex = 2;
  let selectedIndex = 2;
  let revision = 0;
  let running = [];
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const animate = (panel, frames) => {
    const animation = panel.animate(frames, {
      duration: motion.matches ? 0 : 300,
      easing: 'ease-in-out'
    });
    running.push(animation);
    return animation.finished.catch(() => {});
  };
  async function select(index) {
    if (index === selectedIndex) return;
    selectedIndex = index;
    const currentRevision = ++revision;
    running.forEach(animation => animation.cancel());
    running = [];
    tabs.forEach((tab, i) => {
      tab.classList.toggle('is-active', i === index);
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    if (visibleIndex !== index) {
      await animate(panels[visibleIndex], [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(12px)' }
      ]);
      if (revision !== currentRevision) return;
      panels[visibleIndex].hidden = true;
      panels[index].hidden = false;
      visibleIndex = index;
    }
    await animate(panels[index], [
      { opacity: 0, transform: 'translateY(12px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ]);
    if (revision === currentRevision) running = [];
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index));
    tab.addEventListener('keydown', event => {
      let target;
      if (event.key === 'ArrowRight') target = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') target = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = tabs.length - 1;
      if (target === undefined) return;
      event.preventDefault();
      tabs[target].focus();
      select(target);
    });
  });

});
  });

  // Treatment hover widths, badge turns, and portrait-mask rotation.
  initializeMotion('childcare', ({ querySelector, querySelectorAll, getElementById }) => {
(() => {
  const nav = querySelector('#transformation-editorial-187 .transformation-editorial-187__treatments');
  const portraitMaskRotor = querySelector('#transformation-editorial-187-mask-rotor');
  const links = [...(nav?.querySelectorAll('a') || [])];
  const images = [...(querySelectorAll('#transformation-editorial-187 .transformation-editorial-187__hero-image img'))];
  if (!links.length || images.length !== links.length || !portraitMaskRotor) return;

  const step = parseFloat(getComputedStyle(nav).getPropertyValue('--step')) || 37;
  const widthAnimations = new WeakMap();
  const badgeTurns = new WeakMap();
  let renderedPortraitTurn = 0;
  let portraitBurstStart = 0;
  let portraitBurstCount = 0;
  let portraitAnimationFrom = 0;
  let portraitAnimationTo = 0;
  let portraitAnimationStart = 0;
  let portraitFrame = 0;
  let lastPointerPosition = '';
  function renderPortraitMask(now) {
    const progress = Math.max(0, Math.min((now - portraitAnimationStart) / 700, 1));
    const eased = (1 - Math.cos(Math.PI * progress)) / 2;
    renderedPortraitTurn = portraitAnimationFrom + (portraitAnimationTo - portraitAnimationFrom) * eased;
    portraitMaskRotor.setAttribute('transform', `rotate(${renderedPortraitTurn} .5 .5)`);
    // The current template uses its existing external mask; rotate that mask
    // while counter-rotating the photograph, as the source SVG rotor does.
    const mask = querySelector('.transformation-editorial-187__portrait-mask');
    mask.style.transform = `rotate(${renderedPortraitTurn}deg)`;
    images.forEach(image => { image.style.transform = `rotate(${-renderedPortraitTurn}deg)`; });
    return progress;
  }
  function portraitStep(now) {
    if (renderPortraitMask(now) < 1) portraitFrame = requestAnimationFrame(portraitStep);
    else portraitFrame = 0;
  }
  function rotatePortraitMask() {
    const now = performance.now();
    if (portraitFrame && renderPortraitMask(now) >= 1) {
      cancelAnimationFrame(portraitFrame);
      portraitFrame = 0;
    }
    if (!portraitFrame) {
      portraitBurstStart = renderedPortraitTurn;
      portraitBurstCount = 0;
    }
    if (portraitBurstCount >= 3) return;
    portraitBurstCount += 1;
    if (portraitFrame) cancelAnimationFrame(portraitFrame);
    portraitAnimationFrom = renderedPortraitTurn;
    portraitAnimationTo = portraitBurstStart + portraitBurstCount * 45;
    portraitAnimationStart = now;
    portraitFrame = requestAnimationFrame(portraitStep);
  }
  function activate(index, animate = true) {
    nav.dataset.active = String(index);
    links.forEach((link, position) => {
      const distance = Math.abs(position - index);
      const fromWidth = link.getBoundingClientRect().width;
      widthAnimations.get(link)?.cancel();
      link.style.width = `calc(100% - ${distance * step}px)`;
      const toWidth = nav.getBoundingClientRect().width - distance * step;
      if (animate && Math.abs(fromWidth - toWidth) > 0.5) {
        widthAnimations.set(link, link.animate(
          [{ width: `${fromWidth}px` }, { width: `${toWidth}px` }],
          { duration: 300, easing: 'ease-in-out' }
        ));
      }
      link.style.zIndex = String(links.length - 1 - distance);
      link.classList.toggle('is-active', position === index);
    });
    images.forEach((image, position) => {
      image.classList.toggle('is-visible', position === index);
      image.setAttribute('aria-hidden', String(position !== index));
    });
  }

  links.forEach((link, index) => {
    link.addEventListener('pointerenter', (event) => {
      activate(index);
      const pointerPosition = `${event.clientX},${event.clientY}`;
      if (event.pointerType === 'touch' || lastPointerPosition === pointerPosition) return;
      lastPointerPosition = pointerPosition;
      rotatePortraitMask();
      const badge = link.querySelector('.transformation-editorial-187__arrow-badge');
      if (!badge) return;
      badge.classList.add('is-expanded');
      const nextTurn = (badgeTurns.get(badge) || 0) + 180;
      badgeTurns.set(badge, nextTurn);
      badge.style.setProperty('--badge-turn', `${nextTurn}deg`);
    });
    link.addEventListener('focus', () => activate(index));
  });
  nav.addEventListener('pointerleave', () => {
    lastPointerPosition = '';
  });
  activate(0, false);
})();
  });

  // Capability hover icon positioning.
  initializeMotion('childcare', ({ querySelector, querySelectorAll, getElementById }) => {
(function () {
  "use strict";
  const cards = Array.from(querySelectorAll(':is([data-reference-section="114b"], [data-reference-section="114c"]) article'));
  if (!cards.length) return;

  function positionIcons() {
    const positions = cards.map(function (card) {
      const image = card.querySelector("img");
      const photo = image.closest(".capability-photo") || image;
      const imageFirst = card.firstElementChild === photo;
      const upper = imageFirst ? photo : card.querySelector("p");
      const lower = imageFirst ? card.querySelector("h3") : photo;
      return (upper.getBoundingClientRect().bottom + lower.getBoundingClientRect().top) / 2 - card.getBoundingClientRect().top;
    });
    cards.forEach(function (card, index) {
      card.style.setProperty("--capability-icon-y", positions[index] + "px");
    });
  }

  const observer = new ResizeObserver(positionIcons);
  cards.forEach(function (card) { observer.observe(card); });
  document.fonts.ready.then(positionIcons);
  positionIcons();
})();
  });

  // Hover and focus product-panel activation.
  initializeMotion('dermatology', ({ querySelector, querySelectorAll, getElementById }) => {
(function () {
  const section = getElementById('featured-green-202b');
  if (!section) return;

  const rowStates = [...section.querySelectorAll('.featured-green-202b__products')].map((row) => {
    const firstPanel = row.querySelector('.featured-green-202b__panel');
    const triggers = [...row.querySelectorAll('.featured-green-202b__trigger')];
    if (!firstPanel || triggers.length !== 3) return null;

    // Panels were populated before import; retain their adapted content.
    const panels = [...row.querySelectorAll(".featured-green-202b__panel")];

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
  });

  // Eased product scrolling and navigation bounds.
  initializeMotion('dermatology', ({ querySelector, querySelectorAll, getElementById }) => {
(() => {
  const section = querySelector('#bestsellers-150');
  const track = section?.querySelector('.bestsellers-track');
  const previous = section?.querySelector('[aria-label="Previous products"]');
  const next = section?.querySelector('[aria-label="Next products"]');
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
  });

  // Transformation category fades and bounded carousel transitions.
  initializeMotion('dermatology', ({ querySelector, querySelectorAll, getElementById }) => {
querySelectorAll('#transformations, #transformations-244b').forEach(section => {
  const diagonal = section.dataset.importNumber === '244b';
  const idSuffix = diagonal ? '-244b' : '';
  const grid = section?.querySelector('.transformation-grid');
  const tabs = [...section?.querySelectorAll('.transformation-tabs [role="tab"]') || []];
  const previous = section?.querySelector('[aria-label="Previous transformation"]');
  const next = section?.querySelector('[aria-label="Next transformation"]');
  const template = grid?.querySelector('.transformation-pair');
  if (!grid || tabs.length !== 4 || !previous || !next || !template) return;

  const photos = [
    'assets/images/hand-wheat-unsplash.webp',
    'assets/images/foliage-unsplash.webp',
    'assets/images/garden-plant-unsplash.webp',
    'assets/images/hand-wheat-unsplash.webp'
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
    images[0].alt = `${name} example ${itemIndex + 1}, before farm support`;
    images[1].src = photos[photoIndex];
    images[1].alt = `${name} example ${itemIndex + 1}, after farm support`;
    card.dataset.category = String(categoryIndex);
    card.dataset.variant = String(itemIndex % 2);
    return card;
  }));

  const track = document.createElement('div');
  track.className = 'transformation-track';
  grid.replaceChildren(track);
  grid.classList.add('is-ready');
  section.classList.add('is-carousel-ready');
  grid.id = `transformation-results${idSuffix}`;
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
    const handle = card.querySelector('.bootstrap-column-content > span i');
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
    card.setAttribute('aria-label', 'Before and after farm support diagonal image reveal');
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
    const handle = card.querySelector('.bootstrap-column-content > span i');
    if (!handle) return;
    handle.className = 'fa-solid fa-arrows-left-right';
    card.querySelectorAll('img').forEach(image => { image.draggable = false; });
    card.setAttribute('role', 'slider');
    card.setAttribute('aria-label', 'Before and after farm support image reveal');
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
      // The same underdamped spring used by the client case reveal.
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
    tab.id = `transformation-tab-${index}${idSuffix}`;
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
  });

  // Travelling testimonial identities and sequenced quote fades.
  initializeMotion('dermatology', ({ querySelector, querySelectorAll, getElementById }) => {
(() => {
  const section = querySelector('.editorial-testimonial-195');
  if (!section) return;

  const left = section.querySelector('.editorial-testimonial-195__side--left > .bootstrap-column-content');
  const right = section.querySelector('.editorial-testimonial-195__side--right > .bootstrap-column-content');
  const peopleContainer = section.querySelector('.editorial-testimonial-195__people');
  const center = section.querySelector('.editorial-testimonial-195__center > .bootstrap-column-content');
  const rating = left?.querySelector('.editorial-testimonial-195__rating');
  const mobileRating = center?.querySelector('.editorial-testimonial-195__rating--mobile');
  const quote = center?.querySelector('blockquote');
  const counter = section.querySelector('.editorial-testimonial-195__counter');
  const controls = section.querySelector('.editorial-testimonial-195__controls');
  const previousButton = controls?.querySelector('[aria-label="Previous testimonial"]');
  const nextButton = controls?.querySelector('[aria-label="Next testimonial"]');
  const identities = [left?.querySelector('.editorial-testimonial-195__identity'), ...peopleContainer?.querySelectorAll('.editorial-testimonial-195__identity') || []];
  if (!left || !right || !center || !rating || !mobileRating || !quote || !counter || !controls || identities.length !== 5 || identities.some(node => !node)) return;

  const growingQuotes = [
      'Our crops are healthier and our growing plan is clearer thanks to Agrowoo’s practical field support and soil care advice.',
      'The team reviewed our land carefully and helped us build a crop plan suited to our soil and growing season.',
      'Clear soil results, practical recommendations, and reliable advice. We feel better prepared for every season.',
      'Our irrigation schedule is easier to manage now. The team pays attention to the field details that matter.',
      'Agrowoo helped us plan our next season with confidence. Practical advice and dependable support, every time.'
    ];

  const testimonials = identities.map((node,index) => ({node, name:node.querySelector('strong').textContent.trim(), rating:node.querySelector('.editorial-testimonial-195__person-rating')?.textContent.trim() || '4.9', quote:growingQuotes[index]}));

  testimonials.forEach(person => {
    if (person.node.querySelector('.editorial-testimonial-195__person-rating')) return;
    const badge = document.createElement('span');
    badge.className = 'editorial-testimonial-195__person-rating';
    badge.setAttribute('role', 'img');
    badge.setAttribute('aria-label', `Rated ${person.rating} out of 5`);
    badge.textContent = person.rating;
    person.node.append(badge);
  });

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const narrowScreen = window.matchMedia('(max-width: 850px)');
  let current = 0;
  let busy = false;
  let navigationUnlocked = false;

  function placeControls() {
    if (narrowScreen.matches) center.insertBefore(controls, mobileRating);
    else right.insertBefore(controls, peopleContainer);
  }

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
    const quoteMark = quote.querySelector('.editorial-testimonial-195__quote-mark');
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
    if (previousButton) previousButton.disabled = !navigationUnlocked;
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
      animation.id = 'agrowoo-241-star-spin';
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
        flight.querySelector('.editorial-testimonial-195__person-rating')?.remove();
        flight.classList.add('is-flying-active');
        Object.assign(flight.style, {
          position: 'fixed', left: `${from.left}px`, top: `${from.top}px`,
          width: `${from.width}px`, height: `${from.height}px`, margin: '0',
          zIndex: '10000', pointerEvents: 'none', border: '0', background: '#0e7933'
        });
        matchFlightTypography(flight, left.querySelector('.editorial-testimonial-195__identity'));
        section.append(flight);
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
    hold.classList.add('is-flying-active');
    hold.querySelector('.editorial-testimonial-195__person-rating')?.remove();
    Object.assign(hold.style, {
      position: 'fixed', left: `${rect.left}px`, top: `${rect.top}px`,
      width: `${rect.width}px`, height: `${rect.height}px`, margin: '0',
      zIndex: '10000', pointerEvents: 'none', border: '0', background: '#0e7933'
    });
    matchFlightTypography(hold, node);
    section.append(hold);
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
        person.node.getAnimations().filter(animation => animation.id !== 'agrowoo-241-star-spin').forEach(animation => animation.cancel());
      });
      content.forEach(node => {
        node.style.opacity = '';
        node.getAnimations().forEach(animation => animation.cancel());
      });
      busy = false;
    }
  }

  nextButton?.addEventListener('click', () => {
    if (busy) return;
    navigationUnlocked = true;
    if (previousButton) previousButton.disabled = false;
    show((current + 1) % testimonials.length, 'next');
  });
  previousButton?.addEventListener('click', () => {
    if (navigationUnlocked && !busy) show((current - 1 + testimonials.length) % testimonials.length, 'previous');
  });
  peopleContainer.addEventListener('click', event => {
    const node = event.target.closest('.editorial-testimonial-195__identity');
    const index = testimonials.findIndex(person => person.node === node);
    if (index >= 0) show(index, 'next');
  });
  peopleContainer.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const node = event.target.closest('.editorial-testimonial-195__identity');
    const index = testimonials.findIndex(person => person.node === node);
    if (index < 0) return;
    event.preventDefault();
    show(index, 'next');
  });

  quote.setAttribute('aria-live', 'polite');
  updatePeople(0);
  updateCounter(0);
  placeControls();
  narrowScreen.addEventListener('change', placeControls);
})();
  });

  // Sliding partner carousel.
  initializeMotion('industrial', ({ querySelector, querySelectorAll, getElementById }) => {
function initPartnerCarousel() {
    const section = querySelector(".body-section-76");
    const viewport = section && section.querySelector(".body-section-76__carousel");
    if (!viewport) {
      return;
    }

    const slides = Array.from(viewport.querySelectorAll(".body-section-76__slide"));
    const buttons = Array.from(section.querySelectorAll(".body-section-76__carousel-nav button"));
    let current = 0;
    let busy = false;

    buttons.forEach(function (button) {
      button.addEventListener("click", async function () {
        if (busy || slides.length < 2) {
          return;
        }

        busy = true;
        viewport.setAttribute("aria-busy", "true");
        buttons.forEach(function (control) { control.disabled = true; });
        const direction = button.classList.contains("body-section-76__carousel-next") ? 1 : -1;
        const next = (current + direction + slides.length) % slides.length;
        const outgoing = slides[current];
        const incoming = slides[next];
        outgoing.inert = true;
        outgoing.setAttribute("aria-hidden", "true");
        incoming.inert = false;
        incoming.removeAttribute("aria-hidden");
        incoming.classList.add("is-active");

        const options = {
          duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 550,
          easing: "cubic-bezier(.22,.61,.36,1)"
        };
        const animations = [
          outgoing.animate([
            { transform: "translateX(0)" },
            { transform: "translateX(" + (-direction * 100) + "%)" }
          ], options),
          incoming.animate([
            { transform: "translateX(" + (direction * 100) + "%)" },
            { transform: "translateX(0)" }
          ], options)
        ];

        try {
          await Promise.all(animations.map(function (animation) { return animation.finished; }));
        } finally {
          outgoing.classList.remove("is-active");
          animations.forEach(function (animation) { animation.cancel(); });
          current = next;
          viewport.setAttribute("aria-busy", "false");
          buttons.forEach(function (control) { control.disabled = false; });
          busy = false;
        }
      });
    });
  }



initPartnerCarousel();
  });

  // Hover-driven crossfading service previews.
  initializeMotion('industrial', ({ querySelector, querySelectorAll, getElementById }) => {
const previewPhotos = ['assets/images/hero-grower.jpg','assets/images/seedling-hands-unsplash.webp','assets/images/hand-wheat-unsplash.webp','assets/images/garden-plant-unsplash.webp','assets/images/farmer-field-unsplash.webp'];
  querySelectorAll(".body-section-126").forEach(function (section) {
    const video = section.querySelector(".body-section-126__video");
    const initial = video && video.querySelector("img");
    const links = [...section.querySelectorAll(".body-section-126__media a")];
    if (!initial || !links.length) return;
    const selected = links.find(function (link) { return link.classList.contains("is-active"); });
    const backdrop = section.querySelector(".body-section-126__iso");
    const updateInitial = function (link) {
      if (backdrop) backdrop.textContent = link.querySelector("span").textContent.trim().charAt(0).toLocaleUpperCase();
    };
    updateInitial(selected || links[0]);
    if (selected) initial.alt = selected.querySelector("span").textContent.trim() + " at Agrowoo";
    const alternate = video.querySelectorAll("img")[1] || initial.cloneNode();
    initial.classList.add("body-section-126__preview", "is-current");
    alternate.classList.add("body-section-126__preview");
    alternate.alt = "";
    alternate.setAttribute("aria-hidden", "true");
    if (!alternate.parentElement) video.insertBefore(alternate, initial.nextSibling);
    alternate.classList.remove("is-current");
    let current = initial;
    let request = 0;
    let fading = Promise.resolve();

    async function select(link) {
      const label = link.querySelector("span").textContent.trim();
      const source = previewPhotos[links.indexOf(link)];
      if (!source) return;
      const revision = ++request;
      links.forEach(function (item) {
        item.classList.toggle("is-active", item === link);
        if (item === link) item.setAttribute("aria-current", "true");
        else item.removeAttribute("aria-current");
      });
      updateInitial(link);
      if (current.src === new URL(source, document.baseURI).href) return;
      const preload = new Image();
      preload.src = source;
      try { await preload.decode(); } catch (_) { return; }
      await fading;
      if (revision !== request) return;
      const next = current === initial ? alternate : initial;
      next.src = source;
      try { await next.decode(); } catch (_) { return; }
      if (revision !== request) return;
      initial.alt = label + " at Agrowoo";
      // Resolve the hidden layer's style before starting its fade.
      getComputedStyle(next).opacity;
      requestAnimationFrame(function () {
        if (revision !== request) return;
        current.classList.remove("is-current");
        next.classList.add("is-current");
        current = next;
        fading = Promise.all(next.getAnimations().map(function (animation) {
          return animation.finished.catch(function () {});
        }));
      });
    }
    links.forEach(function (link) {
      if (link.classList.contains("is-active")) link.setAttribute("aria-current", "true");
      link.addEventListener("mouseenter", function () { select(link); });
      link.addEventListener("focus", function () { select(link); });
      link.addEventListener("click", function (event) { event.preventDefault(); select(link); });
    });
  });
  });

  // Source scroll-entry reveal.
  initializeMotion('industrial', ({ querySelector, querySelectorAll, getElementById }) => {
function initStageFiveMotion() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const targets = Array.from(querySelectorAll("main > section, .footer-section, .footer-section-2"));
    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (target) {
        target.classList.add("stage-five-reveal", "is-revealed");
      });
      return;
    }

    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -10%", threshold: 0.03 });

    targets.forEach(function (target) {
      target.classList.add("stage-five-reveal");
      revealObserver.observe(target);
    });
  }


initStageFiveMotion();
  });

  // Continuous location carousel with animated width changes.
  initializeMotion('hospital', ({ querySelector, querySelectorAll, getElementById }) => {
(function () {
  'use strict';

  var section = getElementById('section-148');
  if (!section) return;
  var viewport = section.querySelector('.location-carousel-viewport');
  var track = section.querySelector('.location-carousel-track');
  if (!viewport || !track) return;

  // Imported cards already contain captions and neighboring cycles.
  var slides = Array.from(track.children);
  var current = slides.find(slide => slide.classList.contains('is-current'));
  var wideWidth = current.offsetWidth;
  var narrowWidth = slides.find(slide => slide !== current).offsetWidth;
  var gap = parseFloat(getComputedStyle(track).gap) || 0;
  var pending = 0;
  var timer;

  function position() {
    var slides = Array.from(track.children);
    var index = slides.indexOf(current);
    var offset = viewport.clientWidth / 2 - index * (narrowWidth + gap) - wideWidth / 2;
    track.style.transform = 'translateX(' + offset + 'px)';
    slides.forEach(function (slide, position) {
      var left = offset + position * (narrowWidth + gap) + (position > index ? wideWidth - narrowWidth : 0);
      var visible = left < viewport.clientWidth && left + (slide === current ? wideWidth : narrowWidth) > 0;
      slide.toggleAttribute('inert', !visible);
      if (visible) slide.removeAttribute('aria-hidden');
      else slide.setAttribute('aria-hidden', 'true');
      if (slide === current) slide.setAttribute('aria-current', 'true');
      else slide.removeAttribute('aria-current');
      var direction = position < index ? -1 : 1;
      var isControl = visible && slide !== current;
      slide.setAttribute('role', isControl ? 'button' : 'group');
      slide.tabIndex = isControl ? 0 : -1;
      slide.setAttribute('aria-label', isControl
        ? (direction < 0 ? 'Previous farm: ' : 'Next farm: ') + slide.querySelector('.location-carousel-caption-text strong').textContent
        : (Number(slide.dataset.locationIndex) + 1) + ' of 5');
      if (isControl) {
        slide.dataset.carouselDirection = String(direction);
        slide.setAttribute('aria-controls', viewport.id);
        slide.removeAttribute('aria-roledescription');
      } else {
        delete slide.dataset.carouselDirection;
        slide.removeAttribute('aria-controls');
        slide.setAttribute('aria-roledescription', 'slide');
      }
    });
  }

  function settle() {
    if (!pending) return;
    window.clearTimeout(timer);
    track.classList.add('is-resetting');
    if (pending > 0) track.appendChild(track.firstElementChild);
    else track.prepend(track.lastElementChild);
    pending = 0;
    position();
    void track.offsetWidth;
    track.classList.remove('is-resetting');
  }

  function move(direction) {
    if (pending) return;
    var next = direction > 0 ? current.nextElementSibling : current.previousElementSibling;
    pending = direction;
    current.classList.remove('is-current');
    next.classList.add('is-current');
    current = next;
    position();
    // Manual navigation always completes the visible slide and width transitions.
    timer = window.setTimeout(settle, 700);
  }

  track.addEventListener('transitionend', function (event) {
    if (event.target === track && event.propertyName === 'transform') settle();
  });
  track.addEventListener('click', function (event) {
    var card = event.target.closest('[data-carousel-direction]');
    if (card && track.contains(card)) move(Number(card.dataset.carouselDirection));
  });
  viewport.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
      return;
    }
    var card = event.target.closest('[data-carousel-direction]');
    if (card && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      move(Number(card.dataset.carouselDirection));
    }
  });
  var width = 0;
  new ResizeObserver(function () {
    if (viewport.clientWidth === width) return;
    width = viewport.clientWidth;
    settle();
    track.classList.add('is-resetting');
    position();
    void track.offsetWidth;
    track.classList.remove('is-resetting');
  }).observe(viewport);
  track.classList.add('is-resetting');
  position();
  void track.offsetWidth;
  track.classList.remove('is-resetting');
})();
  });

  // Animated department navigation and smooth hover-description collapse.
  initializeMotion('hospital', ({ querySelector, querySelectorAll, getElementById }) => {
(() => {
 const section = getElementById('section-153');
 if (!section) return;
 const viewport = section.querySelector('.body-section-153-viewport');
 const track = section.querySelector('.body-section-153-track');
 const container = section.querySelector('.section-container');
 const originals = [...track.children].filter((column,index,all) => all.findIndex(other => other.dataset.departmentIndex === column.dataset.departmentIndex) === index);
 const containerRatio = 1 / 5;
 const columnStyle = getComputedStyle(track.firstElementChild);
 const gutter = parseFloat(columnStyle.paddingLeft) + parseFloat(columnStyle.paddingRight);
 const cycles = 2;
    track.querySelectorAll('a').forEach(function (card) {
      var description = card.querySelector('.department-card-description');
      var collapseTimer;
      function finishCollapse() {
        if (card.matches(':hover, :focus-visible')) return;
        window.clearTimeout(collapseTimer);
        card.classList.remove('is-description-collapsing');
      }
      function collapseDescription() {
        if (card.matches(':hover, :focus-visible')) return;
        // Keep the text's natural height until the CSS height transition finishes.
        card.classList.add('is-description-collapsing');
        window.clearTimeout(collapseTimer);
        collapseTimer = window.setTimeout(finishCollapse, 350);
      }
      function expandDescription() {
        window.clearTimeout(collapseTimer);
        card.classList.remove('is-description-collapsing');
      }
      card.addEventListener('pointerleave', collapseDescription);
      card.addEventListener('blur', collapseDescription);
      card.addEventListener('pointerenter', expandDescription);
      card.addEventListener('focus', expandDescription);
      description.addEventListener('transitionend', function (event) {
        if (event.target === description && event.propertyName === 'max-height') finishCollapse();
      });
    });
    var count = 0;
    var step = 0;
    var first = 0;
    var direction = 0;
    var timer;
    var lastWidth = 0;
    viewport.setAttribute('role', 'region');
    viewport.setAttribute('aria-roledescription', 'carousel');
    viewport.setAttribute('aria-label', 'Healthcare departments');
    viewport.tabIndex = 0;
    track.classList.add('is-carousel-ready');

    function position() {
      var offset = (viewport.clientWidth - count * step) / 2;
      track.style.transform = 'translateX(' + (offset - first * step) + 'px)';
      Array.from(track.children).forEach(function (column, index) {
        var visible = index >= first && index < first + count;
        column.toggleAttribute('inert', !visible);
        if (visible) column.removeAttribute('aria-hidden');
        else column.setAttribute('aria-hidden', 'true');
      });
    }
    function settle() {
      if (!direction) return;
      window.clearTimeout(timer);
      track.classList.add('is-resetting');
      if (direction > 0) {
        track.appendChild(track.firstElementChild);
        first--;
      } else {
        track.prepend(track.lastElementChild);
        first++;
      }
      direction = 0;
      position();
      void track.offsetWidth;
      track.classList.remove('is-resetting');
    }
    function move(nextDirection) {
      if (direction) return;
      direction = nextDirection;
      first += direction;
      position();
      // Keep requested manual prev/next navigation visibly animated.
      timer = window.setTimeout(settle, 700);
    }
    function resize() {
      if (viewport.clientWidth === lastWidth) return;
      lastWidth = viewport.clientWidth;
      settle();
      var columns = Array.from(track.children);
      var selected = count ? columns[first + Math.floor(count / 2)] : null;
      var baseWidth = container.clientWidth * containerRatio;
      count = Math.max(1, Math.ceil(viewport.clientWidth / baseWidth));
      // Fit complete columns across the viewport; only Bootstrap supplies the gutter.
      step = viewport.clientWidth / count;
      var cardWidth = step - gutter;
      track.style.setProperty('--department-card-width', cardWidth + 'px');
      track.style.setProperty('--department-slot-width', step + 'px');
      first = selected ? columns.indexOf(selected) - Math.floor(count / 2) : cycles * originals.length + 3 - Math.floor(count / 2);
      track.classList.add('is-resetting');
      position();
      void track.offsetWidth;
      track.classList.remove('is-resetting');
    }
    track.addEventListener('transitionend', function (event) {
      if (event.target === track && event.propertyName === 'transform') settle();
    });
    var buttons = Array.from(section.querySelectorAll('nav button'));
    // Replace the earlier jQuery navigation before assigning the animated carousel owner.
    if (window.jQuery) window.jQuery(buttons).off('click');
    buttons.forEach(function (button, index) {
      button.addEventListener('click', function () { move(index === 0 ? -1 : 1); });
    });
    viewport.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    });
    new ResizeObserver(resize).observe(viewport);
    resize();

})();
  });

  // Card-rail entry animation.
  initializeMotion('hospital', ({ querySelector, querySelectorAll, getElementById }) => {
[
 ['#section-138','.body-section-138-departments > button','.body-section-138-departments > div']
].forEach(([selector,controls,railSelector]) => {
 const section=querySelector(selector);
 if (!section) return;
 const rail=section.querySelector(railSelector);
 if (!rail) return;
 section.querySelectorAll(controls).forEach((button,index) => button.addEventListener('click',() => {
  if(index) rail.append(rail.firstElementChild); else rail.prepend(rail.lastElementChild);
  rail.classList.remove('is-rotating');
  requestAnimationFrame(() => {rail.classList.add('is-rotating');setTimeout(() => rail.classList.remove('is-rotating'),240);});
 }));
});
  });
})();
