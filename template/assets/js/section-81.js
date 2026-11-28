(() => {
  'use strict';

  document.querySelectorAll('.innovation-panel-81').forEach(section => {
  if (section.dataset.innovationReady) return;
  const panels = [...section.querySelectorAll('[data-innovation-panel]')];
  const images = new Map([...section.querySelectorAll('[data-innovation-image]')]
    .map(image => [image.dataset.innovationImage, image]));
  const navigation = section.querySelector('.innovation-panel-81__arrows');
  const status = section.querySelector('[data-innovation-status]');
  if (panels.length < 2 || panels.some(panel => !images.has(panel.dataset.innovationPanel))) return;
  section.dataset.innovationReady = 'true';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pending = [];
  let index = 0;
  let busy = false;
  let animations = [];

  const desktopLayout = window.matchMedia('(min-width: 992px)');
  const hero = section.querySelector('.innovation-panel-81__hero');
  const card = section.querySelector('.innovation-panel-81__card');
  const cardTitle = card.querySelector('h2');
  const stage = section.querySelector('.innovation-panel-81__content-stage');

  function alignDesktopLayout() {
    if (!desktopLayout.matches) return;
    panels.forEach(panel => {
      const heading = panel.querySelector('h2');
      // The short navigation button is centered 24 + 30px below the image top.
      const offset = Math.max(0, 54 - parseFloat(getComputedStyle(heading).lineHeight) / 2);
      panel.style.setProperty('--innovation-title-offset', `${offset}px`);
    });
    const badge = panels[index].querySelector('.innovation-panel-81__badge');
    const badgeBox = badge.getBoundingClientRect();
    const titleBox = cardTitle.getBoundingClientRect();
    const cardBox = card.getBoundingClientRect();
    const cardOffset = Math.max(0, badgeBox.top + badgeBox.height / 2
      - hero.getBoundingClientRect().top - (titleBox.top - cardBox.top) - titleBox.height / 2);
    hero.style.setProperty('--innovation-card-offset', `${cardOffset}px`);
  }

  const layoutObserver = new ResizeObserver(alignDesktopLayout);
  layoutObserver.observe(stage);
  layoutObserver.observe(card);
  desktopLayout.addEventListener('change', alignDesktopLayout);
  document.fonts.ready.then(alignDesktopLayout);

  function activate(next) {
    panels.forEach((panel, position) => {
      const active = position === next;
      panel.classList.toggle('is-active', active);
      panel.classList.remove('is-entering');
      panel.inert = !active;
      panel.setAttribute('aria-hidden', String(!active));
      const image = images.get(panel.dataset.innovationPanel);
      image.classList.toggle('is-active', active);
      image.classList.remove('is-entering');
    });
    index = next;
    section.dataset.innovationSlide = panels[next].dataset.innovationPanel;
    section.setAttribute('aria-labelledby', panels[next].querySelector('h2').id);
    alignDesktopLayout();
  }

  async function advance() {
    if (busy || !pending.length) return;
    busy = true;
    section.setAttribute('aria-busy', 'true');
    const direction = pending.shift();
    const next = (index + direction + panels.length) % panels.length;
    const outgoing = panels[index];
    const incoming = panels[next];
    const outgoingImage = images.get(outgoing.dataset.innovationPanel);
    const incomingImage = images.get(incoming.dataset.innovationPanel);

    incomingImage.loading = 'eager';
    try {
      await incomingImage.decode();
      incoming.classList.add('is-entering');
      incomingImage.classList.add('is-entering');
      const reduced = reducedMotion.matches;
      const options = { duration: reduced ? 120 : 780, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'both' };
      const fadeOut = [{ opacity: 1 }, { opacity: 0 }];
      const fadeIn = [{ opacity: 0 }, { opacity: 1 }];
      const exitX = direction > 0 ? 'calc(-100% - 24px)' : 'calc(100% + 24px)';
      const enterX = direction > 0 ? 'calc(100% + 24px)' : 'calc(-100% - 24px)';
      animations = [
        outgoingImage.animate(reduced ? fadeOut : [
          { transform: 'translateY(0)' }, { transform: `translateY(${-direction * 100}%)` }
        ], options),
        incomingImage.animate(reduced ? fadeIn : [
          { transform: `translateY(${direction * 100}%)` }, { transform: 'translateY(0)' }
        ], options),
        outgoing.animate(reduced ? fadeOut : [
          { transform: 'translateX(0)', opacity: 1 },
          { transform: `translateX(${exitX})`, opacity: 0 }
        ], options),
        incoming.animate(reduced ? fadeIn : [
          { transform: `translateX(${enterX})`, opacity: 0 },
          { transform: 'translateX(0)', opacity: 1 }
        ], options)
      ];
      await Promise.all(animations.map(animation => animation.finished));
      activate(next);
      if (status) status.textContent = `Slide ${next + 1} of ${panels.length}: ${incoming.querySelector('h2').textContent}`;
    } catch (error) {
      // Keep the current complete slide if an incoming image cannot be decoded.
      activate(index);
    } finally {
      animations.forEach(animation => animation.cancel());
      animations = [];
      section.removeAttribute('aria-busy');
      busy = false;
      advance();
    }
  }

  function enqueue(direction) {
    pending.push(direction);
    advance();
  }
  navigation.querySelectorAll('[data-innovation-direction]').forEach(button => {
    button.addEventListener('click', () => enqueue(Number(button.dataset.innovationDirection)));
  });
  navigation.addEventListener('keydown', event => {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
    event.preventDefault();
    enqueue(event.key === 'ArrowUp' ? -1 : 1);
  });
  reducedMotion.addEventListener('change', () => animations.forEach(animation => animation.finish()));
  activate(0);
  });
})();
