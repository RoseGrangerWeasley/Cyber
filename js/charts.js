window.CyberCharts = (function () {
  function bars(el, items) {
    if (!el) return;
    el.innerHTML = "";
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var row = document.createElement("div");
      row.className = "chart-row";
      row.innerHTML =
        '<div class="chart-row-head">' +
          '<span class="chart-label">' + item.label + "</span>" +
          '<span class="chart-value">' + item.value + "</span>" +
        "</div>" +
        '<div class="chart-track">' +
          '<i class="chart-fill" style="--w:' + item.value + "%;--c:" + (item.color || "#ec4899") + '"></i>' +
        "</div>";
      el.appendChild(row);
    }
  }

  function sparkline(el, points, opts) {
    if (!el) return;
    opts = opts || {};
    var id = opts.id || "spark" + Math.floor(Math.random() * 10000);
    var w = opts.width || 320;
    var h = opts.height || 92;
    var pad = 10;
    var min = Math.min.apply(null, points);
    var max = Math.max.apply(null, points);
    var range = max - min || 1;
    var step = (w - pad * 2) / (points.length - 1);
    var pts = points.map(function (p, i) {
      var x = pad + i * step;
      var y = h - pad - ((p - min) / range) * (h - pad * 2);
      return [x.toFixed(1), y.toFixed(1)];
    });
    var line = pts.map(function (p, i) {
      return (i === 0 ? "M" : "L") + p[0] + " " + p[1];
    }).join(" ");
    var area = line + " L" + (w - pad) + " " + (h - pad) + " L" + pad + " " + (h - pad) + " Z";
    el.innerHTML =
      '<svg class="spark" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + (opts.label || "趋势图") + '">' +
        '<defs>' +
          '<linearGradient id="' + id + 'Fill" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="' + (opts.color || "#38e1ff") + '" stop-opacity="0.55"/>' +
            '<stop offset="1" stop-color="' + (opts.color || "#38e1ff") + '" stop-opacity="0"/>' +
          "</linearGradient>" +
        "</defs>" +
        '<path class="spark-area" d="' + area + '" fill="url(#' + id + "Fill)\"></path>" +
        '<path class="spark-line" d="' + line + '" pathLength="1"></path>' +
        pts.map(function (p) {
          return '<circle class="spark-dot" cx="' + p[0] + '" cy="' + p[1] + '" r="3.2"></circle>';
        }).join("") +
      "</svg>";
  }

  return { bars: bars, sparkline: sparkline };
})();
