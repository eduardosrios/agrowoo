(function () {
  'use strict';

  var root = document.getElementById('smart-solutions-163b');
  if (!root) return;
  var body = root.querySelector('.smart-solutions-163b__body');
  var svg = root.querySelector('.smart-solutions-163b__stair');
  if (!body || !svg) return;
  var path = svg.querySelector('path');
  var columns = Array.prototype.slice.call(root.querySelectorAll('.smart-solutions-163b__column'));
  var desktop = window.matchMedia('(min-width: 1200px)');
  var frame = 0;

  function drawStair() {
    frame = 0;
    if (!desktop.matches || columns.length !== 4) return;
    var bounds = svg.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    var boxes = columns.map(function (column) { return column.getBoundingClientRect(); });
    // Keep the old line centers; a 41px centerline arc gives a 42px outer radius.
    var radius = 41;
    var y = boxes[0].top - bounds.top - 24;
    var d = 'M 0 ' + y;
    for (var i = 1; i < boxes.length; i += 1) {
      var x = boxes[i].left - bounds.left - 12;
      var nextY = boxes[i].top - bounds.top - 24;
      d += ' H ' + (x - radius) +
        ' A ' + radius + ' ' + radius + ' 0 0 0 ' + x + ' ' + (y - radius) +
        ' V ' + (nextY + radius) +
        ' A ' + radius + ' ' + radius + ' 0 0 1 ' + (x + radius) + ' ' + nextY;
      y = nextY;
    }
    d += ' H ' + bounds.width;
    svg.setAttribute('viewBox', '0 0 ' + bounds.width + ' ' + bounds.height);
    path.setAttribute('d', d);
  }

  function scheduleDraw() {
    if (!frame) frame = window.requestAnimationFrame(drawStair);
  }

  var observer = new ResizeObserver(scheduleDraw);
  observer.observe(body);
  observer.observe(svg);
  desktop.addEventListener('change', scheduleDraw);
  document.fonts.ready.then(scheduleDraw);
  scheduleDraw();
}());
