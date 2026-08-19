(function () {
  var canvas = document.getElementById("particles");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  var width = 0;
  var height = 0;
  var stars = [];
  var motes = [];
  var streaks = [];

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStars();
    buildMotes();
    buildStreaks();
  }

  function buildStars() {
    stars = [];
    var count = Math.round((width * height) / 5200);
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.1 + 0.2,
        a: Math.random() * 0.5 + 0.12,
        tw: Math.random() * 0.02 + 0.005
      });
    }
  }

  function buildMotes() {
    motes = [];
    var count = Math.max(42, Math.round(width / 20));
    for (var i = 0; i < count; i++) {
      motes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2 + 0.8,
        vy: Math.random() * 0.75 + 0.22,
        vx: (Math.random() - 0.5) * 0.18,
        hue: Math.random() < 0.72 ? "139,92,246" : (Math.random() < 0.7 ? "236,72,153" : "56,225,255"),
        a: Math.random() * 0.55 + 0.2,
        pulse: Math.random() * Math.PI * 2
      });
    }
  }

  function buildStreaks() {
    streaks = [];
    var count = Math.max(8, Math.round(width / 170));
    for (var i = 0; i < count; i++) {
      streaks.push({
        x: Math.random() * width,
        y: Math.random() * height * 0.7,
        len: Math.random() * 70 + 34,
        speed: Math.random() * 2.4 + 1.2,
        a: Math.random() * 0.28 + 0.08
      });
    }
  }

  function drawStars(now) {
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var alpha = s.a + Math.sin(now * s.tw * 3 + i) * 0.14;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255," + Math.max(0.04, alpha) + ")";
      ctx.fill();
    }
  }

  function drawMotes(now) {
    for (var i = 0; i < motes.length; i++) {
      var m = motes[i];
      m.y += m.vy;
      m.x += m.vx + Math.sin(now * 0.0007 + i) * 0.12;
      if (m.y > height + 8) {
        m.y = -8;
        m.x = Math.random() * width;
      }
      if (m.x < -8) m.x = width + 8;
      if (m.x > width + 8) m.x = -8;
      var alpha = m.a + Math.sin(now * 0.0018 + m.pulse) * 0.18;
      var glow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4.5);
      glow.addColorStop(0, "rgba(" + m.hue + "," + Math.max(0.12, alpha) + ")");
      glow.addColorStop(1, "rgba(" + m.hue + ",0)");
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 4.5, 0, Math.PI * 2);
      ctx.fillStyle = glow;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255," + Math.max(0.14, alpha) + ")";
      ctx.fill();
    }
  }

  function drawStreaks(now) {
    for (var i = 0; i < streaks.length; i++) {
      var st = streaks[i];
      st.y += st.speed;
      if (st.y - st.len > height) {
        st.y = -st.len;
        st.x = Math.random() * width;
      }
      var grad = ctx.createLinearGradient(st.x, st.y - st.len, st.x, st.y);
      grad.addColorStop(0, "rgba(139,92,246,0)");
      grad.addColorStop(1, "rgba(236,72,153," + (st.a + Math.sin(now * 0.002 + i) * 0.06) + ")");
      ctx.beginPath();
      ctx.moveTo(st.x, st.y - st.len);
      ctx.lineTo(st.x + 1.2, st.y);
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = grad;
      ctx.stroke();
    }
  }

  function tick(now) {
    ctx.clearRect(0, 0, width, height);
    drawStars(now);
    drawStreaks(now);
    drawMotes(now);
    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(tick);
})();
