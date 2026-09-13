(function () {
  var root = document.querySelector('.featured-shop-173');
  if (!root) return;
  root.querySelectorAll('.featured-shop-173__tabs button').forEach(function (button) {
    button.addEventListener('click', function () {
      root.querySelectorAll('.featured-shop-173__tabs button').forEach(function (item) { item.classList.remove('is-active'); });
      button.classList.add('is-active');
    });
  });
  root.querySelectorAll('.featured-shop-173__card').forEach(function (card) {
    card.addEventListener('mouseenter', function () { card.classList.add('is-featured'); });
    card.addEventListener('mouseleave', function () { if (!card.hasAttribute('data-default-featured')) card.classList.remove('is-featured'); });
  });
})();
