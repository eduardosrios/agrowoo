(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function addRevealMotion() {
    if (reducedMotion || !('IntersectionObserver' in window)) return;
    var targets = document.querySelectorAll([
      '.hero-section', '.hero-section-2', '.impact-map-67', '.dronex-72',
      '.fields-carousel-152', '.product-carousel-186', '.partner-story-193',
      '.testimonials-196', '.footer-section-1', '.footer-section-2'
    ].join(','));
    if (!targets.length) return;
    document.documentElement.classList.add('stage-five-motion');
    targets.forEach(function (target) { target.classList.add('stage-five-reveal'); });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    targets.forEach(function (target) { observer.observe(target); });
  }

  function rotateFields() {
    var root = document.querySelector('.fields-carousel-152');
    if (!root) return;
    var track = root.querySelector('.fields-carousel-152__track');
    var controls = root.querySelectorAll('.fields-carousel-152__controls button');
    if (!track || controls.length < 2) return;
    var locked = false;
    function shift(direction) {
      if (locked) return;
      locked = true;
      track.classList.add('is-shifting');
      window.setTimeout(function () {
        if (direction === 'next') track.appendChild(track.firstElementChild);
        else track.insertBefore(track.lastElementChild, track.firstElementChild);
        window.requestAnimationFrame(function () {
          track.classList.remove('is-shifting');
          locked = false;
        });
      }, reducedMotion ? 0 : 170);
    }
    controls[0].addEventListener('click', function () { shift('previous'); });
    controls[1].addEventListener('click', function () { shift('next'); });
  }

  function rotateExistingRails() {
    [
      { root: '.category-rail-116', rail: '.category-rail-116__grid', item: '.category-rail-116__item', controls: '.category-rail-116__controls button' },
      { root: '.best-seller-118', rail: '.best-seller-118__grid', item: '.best-seller-118__item', controls: '.best-seller-118__controls button' },
      { root: '.brand-rail-119', rail: '.brand-rail-119__logos', item: '.brand-rail-119__logo', controls: '.brand-rail-119__controls button' },
      { root: '.projects-carousel-138', rail: '.projects-carousel-138__grid', item: '.projects-carousel-138__card', controls: '.projects-carousel-138__controls button' },
      { root: '.agri-gallery-144', rail: '.agri-gallery-144__gallery', item: '.agri-gallery-144__tile', controls: '.agri-gallery-144__controls button' },
      { root: '.insights-carousel-154', rail: '.insights-carousel-154__track', item: '.insights-carousel-154__card', controls: '.insights-carousel-154__controls button' },
      { root: '.produce-catalog', rail: '.produce-catalog__grid', item: '.produce-catalog__grid > article', controls: '.produce-catalog__tabs span button' },
      { root: '.farm-market-165', rail: '.farm-market-165__cards', item: '.farm-market-165__card', controls: '.farm-market-165__arrow' }
    ].forEach(function (config) {
      var root = document.querySelector(config.root);
      if (!root) return;
      var rail = root.querySelector(config.rail);
      var controls = root.querySelectorAll(config.controls);
      if (!rail || controls.length < 2 || rail.querySelectorAll(config.item).length < 2) return;
      var locked = false;
      rail.classList.add('stage-five-rail');
      function shift(direction) {
        if (locked) return;
        locked = true;
        rail.classList.add('is-shifting');
        window.setTimeout(function () {
          if (direction === 'next') rail.appendChild(rail.querySelector(config.item));
          else rail.insertBefore(rail.querySelectorAll(config.item)[rail.querySelectorAll(config.item).length - 1], rail.querySelector(config.item));
          window.requestAnimationFrame(function () {
            rail.classList.remove('is-shifting');
            locked = false;
          });
        }, reducedMotion ? 0 : 170);
      }
      controls[0].addEventListener('click', function () { shift('previous'); });
      controls[1].addEventListener('click', function () { shift('next'); });
    });
  }

  function rotateProducts() {
    var root = document.querySelector('.product-carousel-186');
    if (!root) return;
    var cards = Array.prototype.slice.call(root.querySelectorAll('.product-carousel-186__card'));
    var track = root.querySelector('.product-carousel-186__track');
    var previous = root.querySelector('.product-carousel-186__arrow--prev');
    var next = root.querySelector('.product-carousel-186__arrow--next');
    if (!cards.length || !track || !previous || !next) return;
    var active = cards.findIndex(function (card) { return card.classList.contains('product-carousel-186__card--active'); });
    var locked = false;
    function select(nextIndex) {
      if (locked) return;
      locked = true;
      root.classList.add('is-shifting');
      window.setTimeout(function () {
        active = (nextIndex + cards.length) % cards.length;
        cards.forEach(function (card, index) {
          var current = index === active;
          card.classList.toggle('product-carousel-186__card--active', current);
          card.classList.toggle('product-carousel-186__card--muted', !current);
          card.setAttribute('aria-current', current ? 'true' : 'false');
        });
        [
          cards[(active + cards.length - 1) % cards.length],
          cards[active],
          cards[(active + 1) % cards.length]
        ].forEach(function (card) { track.appendChild(card); });
        window.requestAnimationFrame(function () {
          root.classList.remove('is-shifting');
          locked = false;
        });
      }, reducedMotion ? 0 : 170);
    }
    previous.addEventListener('click', function () { select(active - 1); });
    next.addEventListener('click', function () { select(active + 1); });
  }

  function rotatePastoralHero() {
    var root = document.querySelector('.pastoral-hero-187');
    if (!root) return;
    var title = root.querySelector('.pastoral-hero-187__title-row h2');
    var hero = root.querySelector('.pastoral-hero-187__hero');
    var message = root.querySelector('.pastoral-hero-187__hero h3');
    var action = root.querySelector('.pastoral-hero-187__hero a');
    var buttons = root.querySelectorAll('.pastoral-hero-187__arrows button');
    if (!title || !hero || !message || !action || buttons.length < 2) return;
    var slides = [
      { title: 'Animal feed components', message: 'Better feed starts with stronger field decisions.', action: 'Explore feed solutions', image: 'assets/images/hero-field.jpg' },
      { title: 'Field nutrition systems', message: 'Put precise nutrition where every crop needs it most.', action: 'Explore nutrition systems', image: 'assets/images/hand-wheat-unsplash.webp' },
      { title: 'Harvest-ready planning', message: 'Connect practical planning to every season ahead.', action: 'Plan your next harvest', image: 'assets/images/harvest-combine.jpg' }
    ];
    var index = 0;
    var locked = false;
    function setSlide(nextIndex) {
      if (locked) return;
      locked = true;
      hero.classList.add('is-changing');
      window.setTimeout(function () {
        index = (nextIndex + slides.length) % slides.length;
        var slide = slides[index];
        title.textContent = slide.title;
        message.textContent = slide.message;
        action.textContent = slide.action;
        hero.style.backgroundImage = 'url("' + slide.image + '")';
        hero.setAttribute('aria-label', slide.title);
        window.requestAnimationFrame(function () {
          hero.classList.remove('is-changing');
          locked = false;
        });
      }, reducedMotion ? 0 : 150);
    }
    buttons[0].addEventListener('click', function () { setSlide(index - 1); });
    buttons[1].addEventListener('click', function () { setSlide(index + 1); });
  }

  function animateDronexMetrics() {
    if (reducedMotion || !('IntersectionObserver' in window)) return;
    var root = document.querySelector('.dronex-72');
    if (!root) return;
    var values = root.querySelectorAll('.dronex-72__metrics b');
    if (!values.length) return;
    var observer = new IntersectionObserver(function (entries) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
      values.forEach(function (node) {
        var source = node.textContent.trim();
        var match = source.match(/^(\d+)(.*)$/);
        if (!match) return;
        var target = Number(match[1]);
        var suffix = match[2];
        var started = performance.now();
        var duration = 800;
        function frame(now) {
          var progress = Math.min(1, (now - started) / duration);
          node.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3))) + suffix;
          if (progress < 1) window.requestAnimationFrame(frame);
        }
        node.textContent = '0' + suffix;
        window.requestAnimationFrame(frame);
      });
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(root);
  }

  document.addEventListener('DOMContentLoaded', function () {
    addRevealMotion();
    rotateFields();
    rotateExistingRails();
    rotateProducts();
    rotatePastoralHero();
    animateDronexMetrics();
  });
}());
