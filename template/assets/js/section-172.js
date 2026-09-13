(function () {
  var root = document.querySelector('.deal-countdown-172');
  if (!root) return;
  var target = Date.now() + 147528000;
  function update() {
    var remaining = Math.max(0, target - Date.now());
    var seconds = Math.floor(remaining / 1000);
    var values = [
      Math.floor(seconds / 86400),
      Math.floor(seconds % 86400 / 3600),
      Math.floor(seconds % 3600 / 60),
      seconds % 60
    ];
    root.querySelectorAll('[data-deal-time]').forEach(function (node, index) {
      node.textContent = String(values[index]).padStart(2, '0');
    });
  }
  update();
  window.setInterval(update, 1000);
})();
