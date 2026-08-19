window.PERSONA_ART = (function () {
  var GROUPS = {
    analyst: { label: "分析家", c1: "#1d1740", c2: "#5a3f9e", accent: "#c4b5fd" },
    diplomat: { label: "外交家", c1: "#2a1038", c2: "#7a2d63", accent: "#ff9ecf" },
    sentinel: { label: "守护者", c1: "#0b243f", c2: "#145d78", accent: "#38e1ff" },
    explorer: { label: "探险家", c1: "#0d2f2b", c2: "#147a68", accent: "#2dd4bf" }
  };

  function groupOf(code) {
    if (code[1] === "N" && code[2] === "T") return "analyst";
    if (code[1] === "N" && code[2] === "F") return "diplomat";
    if (code[1] === "S" && code[2] === "J") return "sentinel";
    return "explorer";
  }

  function hash(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) {
      h = (h * 31 + str.charCodeAt(i)) >>> 0;
    }
    return h;
  }

  function render(code, name) {
    var group = groupOf(code);
    var g = GROUPS[group];
    var seed = hash(code);
    var lines = "";
    for (var i = 0; i < 5; i++) {
      var x1 = 40 + ((seed >> (i * 3)) % 90);
      var y1 = 40 + ((seed >> (i * 5)) % 80);
      var x2 = 220 + ((seed >> (i * 7)) % 60);
      var y2 = 90 + ((seed >> (i * 9)) % 100);
      lines += '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#fff" stroke-opacity="0.08"></line>';
    }
    var visor =
      group === "analyst"
        ? '<path d="M88 152h56l26 18H62z" fill="rgba(8,11,32,0.75)" stroke="#fff" stroke-opacity="0.9" stroke-width="2"></path><path d="M114 152v-6h12v6" fill="none" stroke="#fff" stroke-opacity="0.7" stroke-width="2"></path>'
        : group === "diplomat"
        ? '<path d="M78 158q42-26 84 0" fill="none" stroke="#fff" stroke-opacity="0.95" stroke-width="3"></path><circle cx="120" cy="164" r="12" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="2"></circle>'
        : group === "sentinel"
        ? '<path d="M88 168h64l8-18h-80z" fill="rgba(8,11,32,0.75)" stroke="#fff" stroke-opacity="0.9" stroke-width="2"></path><line x1="120" y1="150" x2="120" y2="168" stroke="#fff" stroke-opacity="0.7" stroke-width="2"></line>'
        : '<path d="M82 158h76l-18 22H100z" fill="rgba(8,11,32,0.75)" stroke="#fff" stroke-opacity="0.9" stroke-width="2"></path><path d="M96 168l24 12" stroke="#fff" stroke-opacity="0.6" stroke-width="2"></path>';
    return (
      '<svg viewBox="0 0 300 380" role="img" aria-label="' + (name || code) + '人格形象" style="display:block;width:100%;height:100%;color:' + g.accent + '">' +
        '<defs>' +
          '<linearGradient id="pg' + code + '" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0" stop-color="' + g.c1 + '"/>' +
            '<stop offset="1" stop-color="' + g.c2 + '"/>' +
          "</linearGradient>" +
          '<radialGradient id="pgHalo' + code + '" cx="0.5" cy="0.36" r="0.6">' +
            '<stop offset="0" stop-color="' + g.accent + '" stop-opacity="0.35"/>' +
            '<stop offset="1" stop-color="' + g.accent + '" stop-opacity="0"/>' +
          "</radialGradient>" +
        "</defs>" +
        '<rect width="300" height="380" fill="url(#pg' + code + ')"></rect>' +
        '<rect width="300" height="380" fill="url(#pgHalo' + code + ')"></rect>' +
        '<circle cx="150" cy="150" r="118" fill="none" stroke="' + g.accent + '" stroke-opacity="0.3" stroke-dasharray="4 8"></circle>' +
        '<circle cx="150" cy="150" r="94" fill="none" stroke="' + g.accent + '" stroke-opacity="0.2"></circle>' +
        lines +
        '<circle cx="150" cy="126" r="44" fill="rgba(8,11,32,0.62)" stroke="' + g.accent + '" stroke-opacity="0.75" stroke-width="2"></circle>' +
        '<path d="M84 176c6-40 34-58 66-58s60 18 66 58l10 46c-42 36-110 36-152 0z" fill="rgba(10,14,39,0.85)" stroke="' + g.accent + '" stroke-opacity="0.7" stroke-width="2"></path>' +
        '<path d="M78 214c0 46 34 74 72 74s72-28 72-74l-22 30h-100z" fill="rgba(10,14,39,0.9)" stroke="' + g.accent + '" stroke-opacity="0.55" stroke-width="1.5"></path>' +
        visor +
        '<text x="150" y="330" text-anchor="middle" fill="#fff" font-size="34" font-weight="900">' + code + "</text>" +
        '<text x="150" y="352" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-size="12">' + g.label + "</text>" +
      "</svg>"
    );
  }

  return { render: render, groupOf: groupOf, groups: GROUPS };
})();
