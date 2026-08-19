(function () {
  var toggle = document.getElementById("soundToggle");

  function renderToggle() {
    if (!toggle) return;
    toggle.classList.toggle("is-off", !CyberAudio.isEnabled());
  }

  function handleClick() {
    var on = CyberAudio.isEnabled();
    CyberAudio.setEnabled(!on);
    renderToggle();
    if (!on) CyberAudio.pick();
  }

  if (toggle) {
    toggle.addEventListener("click", handleClick);
    renderToggle();
  }

  document.addEventListener("click", function (event) {
    var soundTarget = event.target.closest("[data-sound]");
    if (!soundTarget) return;
    var name = soundTarget.getAttribute("data-sound");
    if (CyberAudio[name]) CyberAudio[name]();
  });

  var links = document.querySelectorAll("a[href]");
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener("click", function () {
      if (CyberAudio.isEnabled() && CyberAudio.whoosh) CyberAudio.whoosh();
    });
  }
})();
