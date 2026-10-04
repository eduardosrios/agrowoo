(function () {
  'use strict';

  var surfaces = document.querySelectorAll('main > section, footer.footer-section-1, footer.footer-section-2');
  if (!surfaces.length) return;

  var skipped = '.reference-controls,.simplebar-wrapper,.simplebar-mask,.simplebar-offset,.simplebar-content-wrapper,.simplebar-content';
  var groups = [];

  function columnClasses(count) {
    if (count === 2) return ['col-12', 'col-md-6'];
    if (count === 3) return ['col-12', 'col-md-6', 'col-xl-4'];
    if (count === 4) return ['col-12', 'col-sm-6', 'col-xl-3'];
    return ['col-12', 'col-sm-6', 'col-xl-3'];
  }

  function isLayoutGroup(node) {
    if (node.matches(skipped) || node.closest(skipped)) return false;
    if (node.children.length < 2 || getComputedStyle(node).display !== 'grid') return false;
    return Array.prototype.some.call(node.children, function (child) {
      return /^(ARTICLE|ASIDE|DIV|FIGURE|LI)$/.test(child.tagName) && !child.matches(skipped);
    });
  }

  Array.prototype.forEach.call(surfaces, function (section) {
    // Source-specific grids retain their measured geometry and responsive rules.
    if (section.hasAttribute('data-source-layout')) return;
    section.classList.add('container-fluid', 'agrowoo-bootstrap-section');
    if (!section.classList.contains('service-label-strip-73') && !section.classList.contains('category-shelf-75') && !section.classList.contains('honey-benefits-78') && !section.classList.contains('tech-statement-80') && !section.classList.contains('innovation-panel-81') && !section.classList.contains('solution-panel-82') && !section.classList.contains('offer-cards-84') && !section.classList.contains('season-tips-87') && !section.classList.contains('faq-showcase-88') && !section.classList.contains('commitment-story-89') && !section.classList.contains('impact-checklist-90') && !section.classList.contains('newsletter-band-92') && !section.classList.contains('drone-offers-93') && !section.classList.contains('produce-hero-94') && !section.classList.contains('service-awards-95') && !section.classList.contains('projects-grid-96') && !section.classList.contains('latest-blog-97') && !section.classList.contains('agtech-hero-98') && !section.classList.contains('farm-solutions-99') && !section.classList.contains('support-faq-100') && !section.classList.contains('world-services-101') && !section.classList.contains('agri-process-102') && !section.classList.contains('organic-leader-103') && !section.classList.contains('connection-gallery-104') && !section.classList.contains('partner-banner-105') && !section.classList.contains('upcoming-events-106') && !section.classList.contains('fresh-features-107') && !section.classList.contains('selling-partners-108') && !section.classList.contains('guest-testimonials-109') && !section.classList.contains('poultry-services-110') && !section.classList.contains('harvest-process-111') && !section.classList.contains('regenerative-hero-112') && !section.classList.contains('impact-measures-113') && !section.classList.contains('global-impact-114') && !section.classList.contains('cta-band-115') && !section.classList.contains('category-rail-116') && !section.classList.contains('produce-mosaic-117') && !section.classList.contains('best-seller-118') && !section.classList.contains('brand-rail-119') && !section.classList.contains('newsletter-strip-120') && !section.classList.contains('customer-story-121') && !section.classList.contains('organic-hero-122') && !section.classList.contains('offer-grid-123') && !section.classList.contains('quality-cards-124') && !section.classList.contains('program-grid-125') && !section.classList.contains('testimonial-mosaic-126') && !section.classList.contains('review-cards-127') && !section.classList.contains('drone-tabs-128') && !section.classList.contains('farmer-support-129') && !section.classList.contains('performance-stats-130') && !section.classList.contains('trusted-reviews-131') && !section.classList.contains('mission-statement-132') && !section.classList.contains('service-list-133') && !section.classList.contains('technology-values-134') && !section.classList.contains('product-gallery-135') && !section.classList.contains('expert-testimonial-136') && !section.classList.contains('faq-panel-137') && !section.classList.contains('projects-carousel-138') && !section.classList.contains('blog-mosaic-139') && !section.classList.contains('smart-solutions-140') && !section.classList.contains('quote-form-141') && !section.classList.contains('insights-cards-142') && !section.classList.contains('story-ribbon-143') && !section.classList.contains('agri-gallery-144') && !section.classList.contains('agri-ticker-145') && !section.classList.contains('garden-benefits-146') && !section.classList.contains('garden-stats-147') && !section.classList.contains('hydro-services-148') && !section.classList.contains('farm-solutions-149') && !section.classList.contains('growing-impact-150') && !section.classList.contains('fresh-produce-151') && !section.classList.contains('fields-carousel-152') && !section.classList.contains('mission-rail-153') && !section.classList.contains('insights-carousel-154') && !section.classList.contains('category-market-155') && !section.classList.contains('garden-manifesto-156') && !section.classList.contains('landscape-services-157') && !section.classList.contains('egg-products-158') && !section.classList.contains('category-orbs-159') && !section.classList.contains('agri-partner-160') && !section.classList.contains('field-metrics-161') && !section.classList.contains('harvest-intro-162') && !section.classList.contains('smart-solutions-163') && !section.classList.contains('tractor-categories-164') && !section.classList.contains('farm-market-165') && !section.classList.contains('weekly-favorites-166') && !section.classList.contains('recipe-rail-167') && !section.classList.contains('family-produce-168') && !section.classList.contains('organic-wordstrip-169') && !section.classList.contains('vision-banner-170') && !section.classList.contains('trending-produce-171') && !section.classList.contains('deal-countdown-172') && !section.classList.contains('featured-shop-173') && !section.classList.contains('top-rated-174') && !section.classList.contains('service-icons-175') && !section.classList.contains('farming-practices-176') && !section.classList.contains('support-partners-177') && !section.classList.contains('design-process-178') && !section.classList.contains('operations-cards-179') && !section.classList.contains('trust-band-180') && !section.classList.contains('contact-metrics-181') && !section.classList.contains('organic-benefits-182') && !section.classList.contains('industry-trust-183') && !section.classList.contains('shop-options-184') && !section.classList.contains('farming-projects-185') && !section.classList.contains('product-carousel-186') && !section.classList.contains('pastoral-hero-187') && !section.classList.contains('agriculture-map-188') && !section.classList.contains('possibilities-grid-189') && !section.classList.contains('innovation-rail-190') && !section.classList.contains('faq-191') && !section.classList.contains('insights-192') && !section.classList.contains('partner-story-193') && !section.classList.contains('future-statement-194') && !section.classList.contains('questions-195') && !section.classList.contains('testimonials-196')) {
      section.classList.add('px-0');
    }
    Array.prototype.forEach.call(section.querySelectorAll('*'), function (node) {
      if (!isLayoutGroup(node)) return;
      groups.push({
        node: node,
        children: Array.prototype.filter.call(node.children, function (child) {
          return !child.matches(skipped);
        }),
        columns: []
      });
    });
  });

  var geometryProperties = ['width', 'max-width', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding-left', 'padding-right'];

  function geometry(node) {
    var style = getComputedStyle(node);
    return geometryProperties.reduce(function (values, property) {
      values[property] = style.getPropertyValue(property);
      return values;
    }, {});
  }

  function copyGeometry(node, values) {
    geometryProperties.forEach(function (property) {
      node.style.setProperty(property, values[property], 'important');
    });
  }

  function clearBootstrapGeometry(group) {
    group.node.classList.remove('row', 'g-4', 'd-grid', 'agrowoo-bootstrap-grid');
    ['width', 'max-width', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding-left', 'padding-right'].forEach(function (property) {
      group.node.style.removeProperty(property);
    });
    group.children.forEach(function (child, index) {
      group.columns[index].forEach(function (className) { child.classList.remove(className); });
      child.classList.remove('agrowoo-bootstrap-col');
      ['width', 'max-width', 'margin-top', 'padding-left', 'padding-right', 'flex'].forEach(function (property) {
        child.style.removeProperty(property);
      });
    });
  }

  function applyBootstrapLayout() {
    groups.forEach(function (group) {
      if (group.columns.length) clearBootstrapGeometry(group);
      var groupStyle = geometry(group.node);
      var childStyles = group.children.map(function (child) { return geometry(child); });
      group.columns = group.children.map(function () { return columnClasses(group.children.length); });

      group.node.classList.add('row', 'g-4', 'd-grid', 'agrowoo-bootstrap-grid');
      copyGeometry(group.node, groupStyle);
      group.children.forEach(function (child, index) {
        group.columns[index].forEach(function (className) { child.classList.add(className); });
        child.classList.add('agrowoo-bootstrap-col');
        copyGeometry(child, childStyles[index]);
        child.style.setProperty('flex', '0 0 auto', 'important');
      });
    });
  }

  var pending = false;
  window.addEventListener('resize', function () {
    if (pending) return;
    pending = true;
    window.requestAnimationFrame(function () {
      pending = false;
      applyBootstrapLayout();
    });
  }, { passive: true });

  applyBootstrapLayout();
}());
