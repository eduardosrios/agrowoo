(() => {
  'use strict';

  const families = [...document.querySelectorAll('[data-barber-family]')];
  const roots = families.map(host => host.shadowRoot).filter(Boolean);
  const sections = roots.flatMap(root => [...root.querySelectorAll('[data-barber-import]')]);
  const queryAll = selector => [document, ...roots].flatMap(root => [...root.querySelectorAll(selector)]);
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

  function go(section, hash) {
    if (!hash || !hash.startsWith('#')) return;
    const id = decodeURIComponent(hash.slice(1));
    const root = section.getRootNode();
    let target = root.getElementById(id);
    if (!target) {
      const booking = /contact|book|appoint|consult|estimate|plan|enroll|sign|guide/i.test(id);
      const team = /team|doctor|staff|barber/i.test(id);
      const shop = /shop|product|cart|categor|catalog|collection/i.test(id);
      target = find(booking ? 'barber:59' : team ? 'childcare:144' : shop ? 'dermatology:150:1' : 'barber:57');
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
      if (href?.startsWith('#')) { event.preventDefault(); go(section, href); }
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
          ? 'For shop updates and grooming advice, contact hello@agrowoo.com.'
          : 'Please call +1 (800) 123 456 789 to confirm your service and appointment time.';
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
      });
    });
  });

  ['childcare:155', 'childcare:155b'].forEach(key => {
    const section = find(key);
    const accordion = section?.querySelector('.parent-progress__accordion');
    if (!accordion) return;
    const panels = [...accordion.children];
    panels.forEach((panel, index) => {
      const button = panel.querySelector('.parent-progress__toggle');
      const activate = () => panels.forEach((item, i) => {
        item.classList.toggle('col-lg-7', i === index);
        item.classList.toggle('col-lg', i !== index);
        item.querySelector('article').classList.toggle('is-open', i === index);
        item.querySelector('article').classList.toggle('parent-progress-main', i === index);
        item.querySelector('.parent-progress__toggle').setAttribute('aria-expanded', String(i === index));
        item.querySelector('.parent-progress__footer').hidden = i !== index;
      });
      button.addEventListener('click', activate);
      panel.addEventListener('pointerenter', () => { if (matchMedia('(min-width:992px) and (hover:hover)').matches) activate(); });
    });
  });

  ['childcare:176', 'childcare:176b'].forEach(key => {
    const section = find(key);
    if (!section) return;
    const panels = [...section.querySelectorAll('[role="tabpanel"]')];
    tabs(section, [...section.querySelectorAll('[role="tab"]')], index => panels.forEach((panel, i) => { panel.hidden = i !== index; }));
  });

  const party = find('childcare:58');
  if (party) {
    const photos = [...party.querySelectorAll('.party-carousel__photo')];
    const viewport = party.querySelector('.party-carousel__viewport');
    let center = 2;
    function place(direction = 0) {
      const size = Math.min(320, viewport.clientWidth * .221);
      photos.forEach(photo => {
        let position = Number(photo.dataset.partyPosition) - direction;
        if (position < -3) position += 7;
        if (position > 3) position -= 7;
        photo.dataset.partyPosition = position;
        if (matchMedia('(min-width:992px)').matches) photo.style.transform = `translate(${position * (size + 24) - size / 2}px,${14 + 34 * position * position}px)`;
        else photo.style.removeProperty('transform');
      });
      center = wrap(center + direction, 5);
      const status = party.querySelector('[role="status"]');
      if (status) status.textContent = `Photo ${center + 1} of 5`;
    }
    party.querySelectorAll('nav button').forEach((button, i) => button.addEventListener('click', () => place(i ? 1 : -1)));
    new ResizeObserver(() => place()).observe(viewport);
  }

  ['childcare:231','childcare:231b','childcare:231c','childcare:231d'].forEach(key => {
    const section = find(key);
    const tracks = [...section.querySelectorAll('.learning-mosaic__track')];
    const phases = [0, 0];
    function place(direction = 0) {
      tracks.forEach((track, i) => {
        const count = track.children.length / 4;
        phases[i] = wrap(phases[i] + (i ? -direction : direction), count);
        const step = track.firstElementChild.getBoundingClientRect().width;
        const half = i === 0 || key.endsWith('231b') ? track.querySelector('img').getBoundingClientRect().width / 2 : 0;
        track.style.transform = `translate3d(${-(count + phases[i]) * step - half}px,0,0)`;
      });
    }
    section.querySelectorAll('[data-gallery-direction]').forEach(button => button.addEventListener('click', () => place(button.dataset.galleryDirection === 'next' ? 1 : -1)));
    new ResizeObserver(() => place()).observe(section);
  });

  const story = find('childcare:81');
  story?.querySelectorAll('.parent-testimonials__controls button').forEach((button, i) => button.addEventListener('click', () => rotate(story.querySelector('.parent-testimonials__rail'), i ? 1 : -1)));

  const editorial = find('childcare:187');
  if (editorial) {
    const treatments = [...editorial.querySelectorAll('.transformation-editorial-187__treatments a')];
    const portraits = [...editorial.querySelectorAll('.transformation-editorial-187__portrait-mask img')];
    treatments.forEach((button, index) => button.addEventListener('click', () => {
      treatments.forEach((item, i) => item.classList.toggle('is-active', i === index));
      portraits.forEach((portrait, i) => {
        portrait.classList.toggle('is-visible', i === index);
        portrait.setAttribute('aria-hidden', String(i !== index));
      });
    }));
  }

  const estimate = find('industrial:151');
  estimate?.querySelectorAll('[data-estimate-step]').forEach(button => button.addEventListener('click', () => {
    const budget = estimate.querySelector('input[name="price"]');
    const minimum = Number(budget.min) || 0;
    budget.value = String(Math.max(minimum, (Number(budget.value) || 0) + Number(button.dataset.estimateStep)));
    budget.dispatchEvent(new Event('input', { bubbles: true }));
  }));

  const featured = find('dermatology:202b');
  if (featured) {
    const row = featured.querySelector('.featured-green-202b__products');
    const buttons = [...featured.querySelectorAll('.featured-green-202b__trigger')];
    const panels = [...featured.querySelectorAll('.featured-green-202b__panel')];
    const activate = index => {
      buttons.forEach((button, i) => button.setAttribute('aria-expanded', String(i === index)));
      panels.forEach((panel, i) => { panel.classList.toggle('is-active', i === index); panel.setAttribute('aria-hidden', String(i !== index)); panel.inert = i !== index; });
    };
    buttons.forEach((button, i) => { button.addEventListener('click', () => activate(i)); button.addEventListener('focus', () => activate(i)); });
    new ResizeObserver(() => row.style.setProperty('--featured-green-202b-panel-width', row.getBoundingClientRect().width / 4 + 'px')).observe(row);
  }

  function scrollCarousel(section, trackSelector, controlsSelector) {
    if (!section) return;
    const track = section.querySelector(trackSelector);
    if (!track) return;
    const scroller = track.querySelector('.simplebar-content-wrapper') || track;
    section.querySelectorAll(controlsSelector).forEach((button, i) => button.addEventListener('click', () => {
      const cards = [...track.querySelectorAll('article')];
      const step = cards.length > 1 ? cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left : scroller.clientWidth * .8;
      scroller.scrollBy({ left: (i ? 1 : -1) * Math.abs(step), behavior: 'smooth' });
    }));
  }
  scrollCarousel(find('dermatology:150:1'), '.bestsellers-track', '[aria-label="Previous products"],[aria-label="Next products"]');

  const priceMenu=find('dermatology:137');
  if(priceMenu){
    const buttons=[...priceMenu.querySelectorAll('nav[aria-label="Service categories"] button')];
    const items=[...priceMenu.querySelectorAll('li')];
    const menus=[
      ['First Cut & Consultation','Regular Haircut','Hair & Beard Consultation','Skin Fade','Beard Trim','Beard Design','Hot Towel Prep','Traditional Razor Shave','Cut & Beard','Signature Grooming','Scalp Care Ritual','Wash, Cut & Style','Texture & Finishing','Personal Styling','Complete Grooming Ritual'],
      ['Beard Consultation','Short Beard Trim','Full Beard Design','Cheek Line Detail','Neckline Refresh','Beard Wash','Beard Conditioning','Traditional Lather','Hot Towel Shave','Razor Outline','Beard Oil Finish','Shape & Balance','Beard Balm Finish','Cut & Beard','Complete Shave Ritual'],
      ['Scalp Consultation','Refreshing Hair Wash','Scalp Care Ritual','Wash & Condition','Scalp Refresh','Hair Conditioning','Texture Consultation','Scalp Massage','Wash & Style','Product Advice','Styling Cream Finish','Matte Clay Finish','Classic Pomade Finish','Texture Spray Finish','Complete Scalp Ritual'],
      ['Complete Consultation','Signature Haircut','Skin Fade & Style','Beard Shape & Finish','Hot Towel Shave','Scalp Refresh','Wash & Condition','Cut & Beard','Grooming Gift Visit','Event Styling','Regular Maintenance','Personal Styling','Membership Visit','Signature Finish','Complete Grooming Ritual']
    ];
    tabs(priceMenu,buttons,index=>items.forEach((item,i)=>{
      const label=[...item.childNodes].find(node=>node.nodeType===Node.TEXT_NODE&&node.textContent.trim());
      if(label)label.textContent=menus[index][i%menus[index].length];
      else if(item.firstElementChild)item.firstElementChild.textContent=menus[index][i%menus[index].length];
    }));
  }

  const transformations = find('dermatology:110');
  if (transformations) {
    const track = transformations.querySelector('.transformation-track');
    let position = 0;
    const place = () => {
      const card = track.querySelector('.transformation-pair');
      const step = card.getBoundingClientRect().width + (parseFloat(getComputedStyle(track).gap) || 0);
      track.style.left = `${-3 * step}px`;
      track.style.transform = `translate3d(${-position * step}px,0,0)`;
    };
    tabs(transformations, [...transformations.querySelectorAll('[role="tab"]')], index => {
      position = 0;
      [...track.children].forEach((card, i) => { card.dataset.category = index; card.querySelectorAll('img').forEach(img => { img.src = `assets/images/${['farmer-field-unsplash.webp','seedling-hands-unsplash.webp','garden-plant-unsplash.webp','hero-grower.jpg'][(index+i)%4]}`; }); });
      place();
    });
    transformations.querySelectorAll('.transformation-arrow').forEach((button, i) => {
      button.disabled = false;
      button.addEventListener('click', () => { position = wrap(position + (i ? 1 : -1), 4); place(); });
    });
    new ResizeObserver(place).observe(transformations);
  }

  const testimonial = find('dermatology:195');
  if (testimonial) {
    const people = [...testimonial.querySelectorAll('.editorial-testimonial-195__identity')];
    const left = testimonial.querySelector('.editorial-testimonial-195__side--left > .bootstrap-column-content');
    const queue = testimonial.querySelector('.editorial-testimonial-195__people');
    const quote = testimonial.querySelector('blockquote');
    const counter = testimonial.querySelector('.editorial-testimonial-195__counter');
    const quotes = [
      'My hair and beard feel sharper and easier to style thanks to Agrowoo’s thoughtful service and simple grooming advice.',
      'The whole visit felt relaxed. My barber listened carefully and gave me a cut that works with my everyday routine.',
      'A precise beard shape, a clean finish, and helpful product advice. I look forward to every appointment.',
      'My daily styling feels effortless now. The team pays attention to the details that make a real difference.',
      'Agrowoo helped me find a look that feels my own. Great conversation and careful craft, every time.'
    ];
    let current = 0;
    function show(index) {
      current = wrap(index, people.length);
      const active = people[current];
      left.prepend(active);
      people.forEach((person, i) => {
        const distance = wrap(i-current, people.length);
        person.classList.toggle('is-queued', distance > 2);
        if (distance) queue.append(person);
      });
      const mark = quote.querySelector('.editorial-testimonial-195__quote-mark');
      quote.replaceChildren(...(mark ? [mark] : []), document.createTextNode(' '+quotes[current]));
      counter.textContent = `${current+1} of ${people.length}`;
      const rating = active.querySelector('.editorial-testimonial-195__person-rating')?.textContent || '4.9';
      testimonial.querySelectorAll('.editorial-testimonial-195__rating > span').forEach(span => { span.textContent = rating; });
    }
    testimonial.querySelectorAll('.editorial-testimonial-195__controls button').forEach((button,i) => { button.disabled=false;button.addEventListener('click',()=>show(current+(i?1:-1))); });
    people.forEach((person,i)=>person.addEventListener('click',()=>show(i)));
  }

  const industrialPartners = find('industrial:76');
  if (industrialPartners) {
    const slides = [...industrialPartners.querySelectorAll('.body-section-76__slide')];
    let current = 0;
    industrialPartners.querySelectorAll('.body-section-76__carousel-nav button').forEach((button,i)=>button.addEventListener('click',()=>{
      current=wrap(current+(i?1:-1),slides.length);
      slides.forEach((slide,j)=>{slide.classList.toggle('is-active',j===current);slide.inert=j!==current;slide.setAttribute('aria-hidden',String(j!==current));});
    }));
  }

  const locations = find('hospital:148');
  if (locations) {
    const viewport=locations.querySelector('.location-carousel-viewport');
    const track=locations.querySelector('.location-carousel-track');
    let current=track.querySelector('.is-current') || track.children[Math.floor(track.children.length/2)];
    function place() {
      const slides=[...track.children];
      const index=slides.indexOf(current);
      const narrow=slides.find(slide=>slide!==current).getBoundingClientRect().width;
      const wide=current.getBoundingClientRect().width;
      const gap=parseFloat(getComputedStyle(track).gap)||0;
      track.style.transform=`translateX(${viewport.clientWidth/2-index*(narrow+gap)-wide/2}px)`;
    }
    locations.querySelectorAll('.location-carousel-nav button').forEach((button,i)=>button.addEventListener('click',()=>{
      const next=i?current.nextElementSibling:current.previousElementSibling;
      if (!next) return;
      current.classList.remove('is-current');current=next;current.classList.add('is-current');current.inert=false;current.removeAttribute('aria-hidden');place();
    }));
    new ResizeObserver(place).observe(viewport);
  }

  const clinician=find('hospital:3');
  if(clinician){
    const people=[['Mason Reid','Master Barber and Personal Styling Specialist','28 years'],['Olivia Grant','Classic Barbering and Beard Design Specialist','16 years'],['Ethan Brooks','Senior Barber and Shaving Specialist','21 years']];
    let current=0;
    clinician.querySelectorAll('[data-section-03-direction]').forEach(button=>button.addEventListener('click',()=>{
      current=wrap(current+(button.dataset.section03Direction==='next'?1:-1),people.length);
      ['#section-3-title','#section-3-role','#section-3-years'].forEach((selector,i)=>{const node=clinician.querySelector(selector);if(node)node.textContent=people[current][i];});
    }));
  }

  // Preserve the source carousels' card structures and cycle their existing content.
  [['hospital:100','.body-section-100-gallery'],['hospital:138','.body-section-138-departments > div'],['industrial:123','.body-section-123__hero']].forEach(([key,selector])=>{
    const section=find(key);const track=section?.querySelector(selector);
    if(!track)return;
    const buttons=[...section.querySelectorAll('button')].filter(button=>!button.textContent.trim()&&!button.closest('.import-reference-controls'));
    buttons.forEach((button,i)=>button.addEventListener('click',()=>rotate(track,i?1:-1)));
  });

  const departmentSection=find('hospital:153');
  if(departmentSection){
    const viewport=departmentSection.querySelector('.body-section-153-viewport');
    const track=departmentSection.querySelector('.body-section-153-track');
    const container=departmentSection.querySelector('.section-container');
    const columns=[...track.children];
    let first=columns.findIndex(column=>!column.hasAttribute('inert'));
    if(first<0)first=14;
    let step=240,count=6;
    const position=()=>{
      track.style.transform=`translateX(${(viewport.clientWidth-count*step)/2-first*step}px)`;
      [...track.children].forEach((column,index)=>{const visible=index>=first&&index<first+count;column.inert=!visible;column.setAttribute('aria-hidden',String(!visible));});
    };
    const resize=()=>{
      const style=getComputedStyle(track.firstElementChild);
      const gutter=parseFloat(style.paddingLeft)+parseFloat(style.paddingRight);
      count=Math.max(1,Math.ceil(viewport.clientWidth/(container.clientWidth/5)));
      step=viewport.clientWidth/count;
      track.style.setProperty('--department-card-width',`${step-gutter}px`);
      track.style.setProperty('--department-slot-width',`${step}px`);
      position();
    };
    departmentSection.querySelectorAll('nav button').forEach((button,i)=>button.addEventListener('click',()=>{
      if(i)track.append(track.firstElementChild);else track.prepend(track.lastElementChild);
      position();
    }));
    new ResizeObserver(resize).observe(viewport);
  }

  const feedback=find('hospital:155');
  feedback?.querySelectorAll('.body-section-155-feedback nav button').forEach((button,i)=>button.addEventListener('click',()=>{
    feedback.querySelectorAll('.body-section-155-feedback nav button').forEach((item,j)=>item.classList.toggle('is-active',i===j));
    feedback.querySelector('blockquote').textContent=i?'“A relaxed appointment, a careful consultation, and a haircut that is easy to style at home. The team makes every visit feel personal.”':'“Booking was easy, my barber listened carefully, and every detail of my cut and beard was considered. I left feeling fresh and confident.”';
  }));

  find('barber:116')?.querySelectorAll('[data-membership-plan]').forEach(button=>button.addEventListener('click',()=>{
    const booking=find('barber:59');
    booking.dataset.selectedMembership=button.dataset.membershipPlan;
    go(booking,'#appointment-form');
  }));
})();
