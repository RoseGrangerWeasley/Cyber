window.TAROT_ART = (function () {
  var ELEMENTS = {
    "火": { c1: "#3a102c", c2: "#8f2f5d", accent: "#ff8fb1" },
    "水": { c1: "#0b243f", c2: "#145d78", accent: "#38e1ff" },
    "风": { c1: "#1d1740", c2: "#5a3f9e", accent: "#c4b5fd" },
    "土": { c1: "#2e2415", c2: "#6e5426", accent: "#ffd66b" }
  };

  function starPoints(cx, cy, spikes, outer, inner, rot) {
    var step = Math.PI / spikes;
    var pts = [];
    for (var i = 0; i < spikes * 2; i++) {
      var r = i % 2 === 0 ? outer : inner;
      var a = rot + i * step - Math.PI / 2;
      pts.push((cx + Math.cos(a) * r).toFixed(1) + "," + (cy + Math.sin(a) * r).toFixed(1));
    }
    return pts.join(" ");
  }

  function sigil(index, cx, cy) {
    var spikes = 5 + (index % 6);
    var rot = (index * 23 * Math.PI) / 180;
    var outer = 58 - (index % 3) * 4;
    var inner = 24 + (index % 4) * 3;
    var star = starPoints(cx, cy, spikes, outer, inner, rot);
    var dots = "";
    for (var i = 0; i < 7; i++) {
      var a = rot + (i * 51 * Math.PI) / 180;
      var r = 42 + (i % 3) * 14;
      dots += '<circle cx="' + (cx + Math.cos(a) * r).toFixed(1) + '" cy="' + (cy + Math.sin(a) * r).toFixed(1) + '" r="' + (1.3 + (i % 2)) + '" fill="currentColor" opacity="0.75"></circle>';
    }
    return (
      '<circle cx="' + cx + '" cy="' + cy + '" r="74" fill="rgba(8,11,32,0.6)" stroke="currentColor" stroke-opacity="0.35"></circle>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="66" fill="none" stroke="currentColor" stroke-opacity="0.3" stroke-dasharray="5 9"></circle>' +
      '<polygon points="' + star + '" fill="none" stroke="currentColor" stroke-opacity="0.9" stroke-width="1.6"></polygon>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="17" fill="none" stroke="currentColor" stroke-opacity="0.5"></circle>' +
      dots
    );
  }

  function face(card, extra, reversed) {
    var idx = Number(card.no === "0" ? 0 : card.no);
    if (isNaN(idx)) idx = TAROT_CARDS.indexOf(card);
    var el = ELEMENTS[extra.element] || ELEMENTS["风"];
    var id = "tf" + idx;
    var glyphs = ["✦", "☉", "☽", "✧", "♛", "✠", "∞", "☄", "✺", "☯", "◈", "⚖", "↯", "✞", "☍", "✶", "▲", "✴", "☾", "✸", "⚡", "◉"];
    var glyph = glyphs[idx % glyphs.length];
    var flip = reversed ? ' transform="rotate(180 120 172)"' : "";
    return (
      '<svg viewBox="0 0 240 384" role="img" aria-label="' + card.name + '" style="display:block;width:100%;height:100%;color:' + el.accent + '">' +
        '<defs>' +
          '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="' + el.c1 + '"/>' +
            '<stop offset="1" stop-color="' + el.c2 + '"/>' +
          "</linearGradient>" +
          '<radialGradient id="' + id + 'Glow" cx="0.5" cy="0.45" r="0.65">' +
            '<stop offset="0" stop-color="' + el.accent + '" stop-opacity="0.28"/>' +
            '<stop offset="1" stop-color="' + el.accent + '" stop-opacity="0"/>' +
          "</radialGradient>" +
        "</defs>" +
        '<rect width="240" height="384" fill="url(#' + id + ')"></rect>' +
        '<rect width="240" height="384" fill="url(#' + id + 'Glow)"></rect>' +
        '<path d="M0 40h240M0 344h240M40 0v384M200 0v384" stroke="#fff" stroke-opacity="0.05"></path>' +
        '<rect x="9" y="9" width="222" height="366" fill="none" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.5"></rect>' +
        '<rect x="17" y="17" width="206" height="350" fill="none" stroke="currentColor" stroke-opacity="0.28"></rect>' +
        '<rect x="17" y="17" width="16" height="16" fill="none" stroke="currentColor" stroke-opacity="0.7"></rect>' +
        '<rect x="207" y="17" width="16" height="16" fill="none" stroke="currentColor" stroke-opacity="0.7"></rect>' +
        '<rect x="17" y="351" width="16" height="16" fill="none" stroke="currentColor" stroke-opacity="0.7"></rect>' +
        '<rect x="207" y="351" width="16" height="16" fill="none" stroke="currentColor" stroke-opacity="0.7"></rect>' +
        '<text x="120" y="34" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700" opacity="0.9">' + card.no + "</text>" +
        '<text x="34" y="34" text-anchor="middle" fill="currentColor" font-size="11" opacity="0.8">' + extra.element + "</text>" +
        '<g' + flip + ">" +
          sigil(idx, 120, 172) +
          '<text x="120" y="184" text-anchor="middle" fill="currentColor" font-size="42" opacity="0.95">' + glyph + "</text>" +
        "</g>" +
        '<text x="120" y="320" text-anchor="middle" fill="#fff" font-size="25" font-weight="800">' + card.name + "</text>" +
        '<text x="120" y="345" text-anchor="middle" fill="rgba(255,255,255,0.6)" font-size="10" letter-spacing="0">' + card.en + "</text>" +
        '<text x="120" y="366" text-anchor="middle" fill="currentColor" font-size="8" opacity="0.75">' + (reversed ? "REVERSED · 逆位" : "UPRIGHT · 正位") + "</text>" +
      "</svg>"
    );
  }

  function back() {
    return (
      '<svg viewBox="0 0 240 384" role="img" aria-label="塔罗牌背" style="display:block;width:100%;height:100%;color:#c4b5fd">' +
        '<defs>' +
          '<linearGradient id="tb" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="#151a45"/>' +
            '<stop offset="0.55" stop-color="#221a52"/>' +
            '<stop offset="1" stop-color="#3a215f"/>' +
          "</linearGradient>" +
        "</defs>" +
        '<rect width="240" height="384" fill="url(#tb)"></rect>' +
        '<circle cx="120" cy="184" r="120" fill="#ec4899" opacity="0.06"></circle>' +
        '<rect x="10" y="10" width="220" height="364" fill="none" stroke="#ec4899" stroke-opacity="0.55" stroke-width="1.5"></rect>' +
        '<rect x="18" y="18" width="204" height="348" fill="none" stroke="#c4b5fd" stroke-opacity="0.35"></rect>' +
        '<circle cx="120" cy="184" r="86" fill="none" stroke="#8b5cf6" stroke-opacity="0.8" stroke-dasharray="3 7"></circle>' +
        '<circle cx="120" cy="184" r="70" fill="none" stroke="#ec4899" stroke-opacity="0.65"></circle>' +
        '<polygon points="' + starPoints(120, 184, 8, 62, 34, 0.2) + '" fill="none" stroke="#38e1ff" stroke-opacity="0.7" stroke-width="1.2"></polygon>' +
        '<circle cx="120" cy="184" r="26" fill="none" stroke="#c4b5fd" stroke-opacity="0.9"></circle>' +
        '<circle cx="120" cy="184" r="8" fill="#fff" opacity="0.85"></circle>' +
        '<g stroke="#ec4899" stroke-opacity="0.75" stroke-width="1.2">' +
          '<path d="M120 40v288M40 184h160M63 63l114 114M177 63 63 177"></path>' +
        "</g>" +
        '<text x="120" y="362" text-anchor="middle" fill="#cfd3ff" font-size="9" opacity="0.8">CYBER TAROT</text>' +
      "</svg>"
    );
  }

  return { face: face, back: back };
})();
