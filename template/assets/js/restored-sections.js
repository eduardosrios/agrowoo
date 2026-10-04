(function () {
  'use strict';

  var cart = window.agrowooCart = window.agrowooCart || [];
  function addToCart(button, name, status) {
    cart.push({ name: name, quantity: 1 });
    if (status) status.textContent = name + ' added to cart. ' + cart.length + ' items.';
    var icon = button.querySelector('i');
    if (icon) { icon.classList.remove('fa-plus'); icon.classList.add('fa-check'); }
    else button.textContent = 'ADDED TO CART';
    window.setTimeout(function () {
      if (icon) { icon.classList.remove('fa-check'); icon.classList.add('fa-plus'); }
      else button.textContent = 'ADD TO CART';
    }, 1400);
  }

  var section = document.querySelector('.fresh-products');
  if (section) {
    var grid = section.querySelector('.fresh-products__grid');
    var products = Array.prototype.slice.call(grid.children);
    var filter = 'all';
    var search = section.querySelector('input[type="search"]');
    var status = section.querySelector('[data-produce-status]');
    var catalog = {
      'Organic Strawberries': { tags: 'organic season', price: 4.99 },
      'Pink Guava': { tags: 'season', price: 3.45 },
      'Tropical Pineapples': { tags: 'preorder', price: 2.89 },
      'Passion Fruits': { tags: 'season', price: 23.75 }
    };

    products.forEach(function (product) {
      var name = product.querySelector('h2').textContent;
      if (catalog[name]) {
        product.dataset.produceTags = catalog[name].tags;
        product.dataset.price = String(catalog[name].price);
      }
      product.querySelector('button').addEventListener('click', function () {
        addToCart(this, name, status);
      });
    });

    function showProducts() {
      var query = search.value.trim().toLowerCase();
      var visible = 0;
      products.forEach(function (product) {
        var matchesFilter = filter === 'all' || product.dataset.produceTags.split(' ').indexOf(filter) !== -1;
        var matchesSearch = product.querySelector('h2').textContent.toLowerCase().indexOf(query) !== -1;
        product.hidden = !(matchesFilter && matchesSearch);
        if (!product.hidden) visible += 1;
      });
      section.querySelector('.fresh-products__empty').hidden = visible !== 0;
      status.textContent = visible + ' products shown.';
      window.dispatchEvent(new Event('resize'));
    }

    section.querySelectorAll('[data-produce-filter]').forEach(function (button) {
      button.addEventListener('click', function () {
        filter = button.dataset.produceFilter;
        section.querySelectorAll('[data-produce-filter]').forEach(function (item) {
          item.setAttribute('aria-pressed', String(item === button));
        });
        showProducts();
      });
    });
    section.querySelector('[data-produce-search-toggle]').addEventListener('click', function () {
      var box = section.querySelector('.fresh-products__search');
      box.hidden = !box.hidden;
      this.setAttribute('aria-expanded', String(!box.hidden));
      if (!box.hidden) search.focus();
      else { search.value = ''; showProducts(); }
    });
    search.addEventListener('input', showProducts);
    section.querySelector('[data-produce-sort]').addEventListener('click', function () {
      var sorted = this.getAttribute('aria-pressed') !== 'true';
      this.setAttribute('aria-pressed', String(sorted));
      var ordered = sorted ? products.slice().sort(function (a,b) { return Number(a.dataset.price) - Number(b.dataset.price); }) : products;
      ordered.forEach(function (product) { grid.appendChild(product); });
      status.textContent = sorted ? 'Products sorted by ascending price.' : 'Original product order restored.';
    });
  }

  document.querySelectorAll('[data-restored-cart]').forEach(function (button) {
    button.addEventListener('click', function () {
      addToCart(button, button.dataset.restoredCart, button.parentElement.querySelector('[data-cart-status]'));
    });
  });
}());
