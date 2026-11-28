/* Slide all three profile cards together, matching the featured-team motion. */
(() => {
  'use strict';
  const root = document.querySelector('[data-barber-family="hospital"]')?.shadowRoot;
  const team = root?.querySelector('[data-import-number="282"]');
  if (!team) return;
  const people = [
    {name:'Mason Reid', role:'Lead agronomist for crop planning, healthy soil, and seasonal field support', years:'28 years', specialty:'Crop planning'},
    {name:'Olivia Grant', role:'Soil specialist with a practical approach to healthy crops', years:'16 years', specialty:'Soil and crop care'},
    {name:'Ethan Brooks', role:'Senior agronomist for water use, irrigation, and productive harvests', years:'21 years', specialty:'Smart irrigation'}
  ];
  const stage = team.querySelector('.body-section-03-stage');
  const cards = [...stage.querySelectorAll(':scope > article')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0, moving = false, queuedDirection = 0;
  function render() {
    team.querySelector('#section-3-title').textContent = people[current].name;
    team.querySelector('#section-3-role').textContent = people[current].role;
    team.querySelector('#section-3-years').textContent = people[current].years;
    ['left','right'].forEach((side,index) => {
      const preview = people[(current + (index ? 1 : -1) + people.length) % people.length];
      const card = team.querySelector('.body-section-03-side-' + side);
      card.querySelector('.body-section-03-preview-name').textContent = preview.name;
      card.querySelector('.body-section-03-preview-specialty').textContent = preview.specialty;
    });
  }
  function move(direction) {
    if (moving) { queuedDirection = direction; return; }
    moving = true;
    const outgoing = cards.map(card => {
      const content = card.querySelector(':scope > .column-inner');
      const clone = content.cloneNode(true);
      clone.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
      clone.classList.add('body-section-03-outgoing');
      clone.setAttribute('aria-hidden','true');
      clone.inert = true;
      card.classList.add('is-sliding');
      card.append(clone);
      return {card, content, clone};
    });
    current = (current + direction + people.length) % people.length;
    render();
    stage.setAttribute('aria-busy','true');
    const timing = {duration:reducedMotion.matches ? 850 : 1100, easing:'cubic-bezier(.65, 0, .35, 1)', fill:'both'};
    const animations = outgoing.flatMap(slide => [
      slide.clone.animate([{transform:'translateX(0)'},{transform:`translateX(${-direction * 100}%)`}],timing),
      slide.content.animate([{transform:`translateX(${direction * 100}%)`},{transform:'translateX(0)'}],timing)
    ]);
    Promise.all(animations.map(a => a.finished.catch(() => {}))).then(() => {
      outgoing.forEach(slide => {slide.clone.remove();slide.card.classList.remove('is-sliding');});
      animations.forEach(a => a.cancel());
      stage.removeAttribute('aria-busy');
      moving = false;
      if (queuedDirection) {const next=queuedDirection;queuedDirection=0;move(next);}
    });
  }
  team.querySelectorAll('.body-section-03-side-card').forEach(card => {
    const previous = card.classList.contains('body-section-03-side-left');
    card.setAttribute('data-section-03-direction',previous ? 'previous' : 'next');
    card.setAttribute('role','button');
    card.tabIndex = 0;
    card.setAttribute('aria-label',previous ? 'Show previous agronomist' : 'Show next agronomist');
    card.addEventListener('keydown',event => {
      if (event.key === 'Enter' || event.key === ' ') {event.preventDefault();card.click();}
    });
  });
  team.querySelectorAll('[data-section-03-direction]').forEach(button => {
    button.addEventListener('click',() => move(button.getAttribute('data-section-03-direction') === 'next' ? 1 : -1));
  });
  render();
})();
