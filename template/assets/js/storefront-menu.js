(() => {
  'use strict';

  const header = document.querySelector('.storefront-menu');
  if (!header) return;

  const disclosures = [...header.querySelectorAll('details')];
  const search = header.querySelector('.storefront-menu__search');
  const results = search.querySelector('.storefront-menu__results');
  const message = results.querySelector('[role="status"]');
  const list = results.querySelector('ul');
  const categories = [...header.querySelectorAll('.storefront-menu__categories a[data-category]')];

  search.addEventListener('submit', event => {
    event.preventDefault();

    const form = new FormData(search);
    const category = form.get('category');
    const terms = form.get('query').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const matches = categories.filter(link => {
      const text = (link.textContent + ' ' + link.dataset.search).toLowerCase();
      return (!category || category === link.dataset.category) && terms.every(term => text.includes(term));
    });

    disclosures.forEach(disclosure => { disclosure.open = false; });
    list.replaceChildren(...matches.map(link => {
      const item = document.createElement('li');
      const result = document.createElement('a');
      result.href = link.hash;
      result.textContent = link.textContent;
      item.append(result);
      return item;
    }));
    results.hidden = false;
    message.textContent = matches.length
      ? `${matches.length} matching ${matches.length === 1 ? 'category' : 'categories'}`
      : 'No categories match your search.';
  });

  disclosures.forEach(disclosure => {
    disclosure.addEventListener('toggle', () => {
      if (disclosure.open) results.hidden = true;
    });
  });

  document.addEventListener('click', event => {
    disclosures.forEach(disclosure => {
      if (!disclosure.contains(event.target) || event.target.closest('a')) disclosure.open = false;
    });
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
    } else if (!results.hidden) {
      results.hidden = true;
      search.elements.query.focus();
    }
  });
})();
