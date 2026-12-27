(($) => {
  'use strict';

  const header = document.querySelector('.storefront-menu');
  if (!header) return;

  const disclosures = [...header.querySelectorAll('details')];
  const articlesPanel = header.querySelector('.storefront-menu__articles-panel');
  if (articlesPanel) {
    // Keep the open menu clear of the template's floating section controls.
    new ResizeObserver(([entry]) => {
      const height = entry.borderBoxSize[0]?.blockSize ?? articlesPanel.getBoundingClientRect().height;
      header.style.setProperty('--storefront-articles-height', `${height}px`);
    }).observe(articlesPanel);
  }
  const search = header.querySelector('.storefront-menu__search');
  const filterButton = search.querySelector('.storefront-menu__filter');
  const filters = search.querySelector('.storefront-menu__filters');
  const priceRange = filters.querySelector('.storefront-menu__price-range');
  const minPrice = search.elements['min-price'];
  const maxPrice = search.elements['max-price'];
  const minValue = filters.querySelector('[data-price-value="min"]');
  const maxValue = filters.querySelector('[data-price-value="max"]');
  const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const results = search.querySelector('.storefront-menu__results');
  const message = results.querySelector('[role="status"]');
  const list = results.querySelector('ul');
  const categories = [...filters.querySelectorAll('input[name="category"]')].map(input => {
    const name = input.labels[0].textContent.trim();
    return { id: input.value, href: input.dataset.target, name, searchText: `${name} ${input.dataset.search ?? ''}` };
  });
  const categoryById = new Map(categories.map(category => [category.id, category]));
  const products = [...document.querySelectorAll('[data-storefront-category]')].map(card => {
    const price = card.querySelector('.bestsellers-card-price data');
    return {
      categories: card.dataset.storefrontCategory.trim().split(/\s+/),
      name: card.querySelector('h3').textContent.trim(),
      href: `#${card.id}`,
      price: Number(price.value),
      priceLabel: price.textContent.trim(),
    };
  });

  function setFiltersOpen(open) {
    filters.hidden = !open;
    filterButton.setAttribute('aria-expanded', String(open));
  }

  function syncPriceRange(event) {
    if (minPrice.valueAsNumber > maxPrice.valueAsNumber) {
      if (event?.currentTarget === maxPrice) maxPrice.value = minPrice.value;
      else minPrice.value = maxPrice.value;
    }

    const low = minPrice.valueAsNumber;
    const high = maxPrice.valueAsNumber;
    const first = Number(minPrice.min);
    const last = Number(maxPrice.max);
    const span = last - first;
    priceRange.style.setProperty('--price-start', `${(low - first) / span * 100}%`);
    priceRange.style.setProperty('--price-end', `${(high - first) / span * 100}%`);
    // At the upper endpoint, keep the minimum handle available to drag back.
    priceRange.classList.toggle('storefront-menu__price-range--at-maximum', low === last);
    minValue.textContent = currency.format(low);
    maxValue.textContent = currency.format(high);
    minPrice.setAttribute('aria-valuetext', minValue.textContent);
    maxPrice.setAttribute('aria-valuetext', maxValue.textContent);
  }

  $([minPrice, maxPrice]).on('input change', syncPriceRange);
  syncPriceRange();

  filterButton.addEventListener('click', event => {
    const open = filters.hidden;
    results.hidden = true;
    setFiltersOpen(open);
    if (open && event.detail === 0) minPrice.focus();
  });

  search.addEventListener('submit', event => {
    event.preventDefault();

    const form = new FormData(search);
    const selected = form.getAll('category');
    const terms = form.get('query').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const low = minPrice.valueAsNumber;
    const high = maxPrice.valueAsNumber;
    const usePricing = low > Number(minPrice.min) || high < Number(maxPrice.max);
    const matchesCategory = category => !selected.length || selected.includes(category);
    const matchesTerms = text => terms.every(term => text.toLowerCase().includes(term));
    const matches = usePricing
      ? products.filter(product => product.price >= low && product.price <= high &&
        product.categories.some(category => matchesCategory(category) &&
          matchesTerms(`${product.name} ${categoryById.get(category)?.searchText ?? ''}`)))
        .map(product => ({ href: product.href, text: `${product.name} – ${product.priceLabel}` }))
      : categories.filter(category => matchesCategory(category.id) && matchesTerms(category.searchText))
        .map(category => ({ href: category.href, text: category.name }));

    disclosures.forEach(disclosure => { disclosure.open = false; });
    setFiltersOpen(false);
    list.replaceChildren(...matches.map(link => {
      const item = document.createElement('li');
      const result = document.createElement('a');
      result.href = link.href;
      result.textContent = link.text;
      item.append(result);
      return item;
    }));
    results.hidden = false;
    const singular = usePricing ? 'product' : 'category';
    const plural = usePricing ? 'products' : 'categories';
    message.textContent = matches.length
      ? `${matches.length} matching ${matches.length === 1 ? singular : plural}`
      : `No ${plural} match your search.`;
  });

  disclosures.forEach(disclosure => {
    disclosure.addEventListener('toggle', () => {
      if (disclosure.open) {
        results.hidden = true;
        setFiltersOpen(false);
      }
    });
  });

  document.addEventListener('click', event => {
    disclosures.forEach(disclosure => {
      if (!disclosure.contains(event.target) || event.target.closest('a')) disclosure.open = false;
    });
    if (!search.contains(event.target)) setFiltersOpen(false);
    if (!search.contains(event.target) || results.contains(event.target) && event.target.closest('a')) {
      results.hidden = true;
    }
  });

  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;

    const open = disclosures.find(disclosure => disclosure.open);
    if (open) {
      open.open = false;
      open.querySelector('summary').focus();
    } else if (!filters.hidden) {
      setFiltersOpen(false);
      filterButton.focus();
    } else if (!results.hidden) {
      results.hidden = true;
      search.elements.query.focus();
    }
  });
})(window.jQuery);
