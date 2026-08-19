(function () {
  var context = null;
  var master = null;
  var musicGain = null;
  var musicTimer = null;
  var enabled = localStorage.getItem("cyber-sound") !== "off";
  var started = false;

  function ensureContext() {
    if (context) return;
    var AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    context = new AudioCtor();
    master = context.createGain();
    master.gain.value = 0.55;
    master.connect(context.destination);
  }

  function noiseBuffer() {
    if (!context) return null;
    var length = context.sampleRate * 1.2;
    var buffer = context.createBuffer(1, length, context.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  function startMusic() {
    if (!context || started || !enabled) return;
    started = true;
    musicGain = context.createGain();
    musicGain.gain.value = 0.0;
    musicGain.connect(master);

    var filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 720;
    filter.connect(musicGain);

    var notes = [82.41, 98, 123.47, 164.81];
    var oscillators = [];
    for (var i = 0; i < notes.length; i++) {
      var osc = context.createOscillator();
      osc.type = i < 3 ? "sine" : "triangle";
      osc.frequency.value = notes[i];
      osc.detune.value = i === 2 ? 6 : -4;
      var g = context.createGain();
      g.gain.value = i < 3 ? 0.07 : 0.018;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      oscillators.push(osc);
    }

    var lfo = context.createOscillator();
    lfo.frequency.value = 0.09;
    var lfoGain = context.createGain();
    lfoGain.gain.value = 0.045;
    lfo.connect(lfoGain);
    lfoGain.connect(musicGain.gain);
    lfo.start();

    var shimmer = context.createOscillator();
    shimmer.type = "sine";
    shimmer.frequency.value = 987.77;
    var shimmerGain = context.createGain();
    shimmerGain.gain.value = 0.008;
    var shimmerFilter = context.createBiquadFilter();
    shimmerFilter.type = "bandpass";
    shimmerFilter.frequency.value = 990;
    shimmerFilter.Q.value = 9;
    shimmer.connect(shimmerFilter);
    shimmerFilter.connect(shimmerGain);
    shimmerGain.connect(master);
    shimmer.start();

    var now = context.currentTime;
    musicGain.gain.setValueAtTime(0.0001, now);
    musicGain.gain.linearRampToValueAtTime(0.34, now + 2.4);
    musicGain.gain.setTargetAtTime(0.34, now + 2.4, 3);

    var step = 0;
    var pattern = [0, 2, 3, 1];
    musicTimer = setInterval(function () {
      if (!context || !enabled) return;
      var freq = notes[pattern[step % pattern.length]] * 2;
      var blip = context.createOscillator();
      blip.type = "sine";
      blip.frequency.value = freq;
      var bg = context.createGain();
      bg.gain.setValueAtTime(0.0001, context.currentTime);
      bg.gain.exponentialRampToValueAtTime(0.016, context.currentTime + 0.12);
      bg.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 2.1);
      blip.connect(bg);
      bg.connect(master);
      blip.start();
      blip.stop(context.currentTime + 2.2);
      step++;
    }, 2700);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    if (context && musicGain) {
      try {
        musicGain.gain.setTargetAtTime(0.0001, context.currentTime, 0.3);
      } catch (e) {}
    }
    started = false;
  }

  function unlock() {
    ensureContext();
    if (enabled) startMusic();
  }

  function playTone(freq, endFreq, duration, volume, type) {
    if (!context || !enabled) return;
    var osc = context.createOscillator();
    var g = context.createGain();
    var t = context.currentTime;
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume || 0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }

  function playNoise(duration, filterFreq, filterEnd, volume, type) {
    if (!context || !enabled) return;
    var buffer = noiseBuffer();
    if (!buffer) return;
    var src = context.createBufferSource();
    src.buffer = buffer;
    var filter = context.createBiquadFilter();
    filter.type = type || "bandpass";
    filter.Q.value = 1.4;
    var t = context.currentTime;
    filter.frequency.setValueAtTime(filterFreq, t);
    filter.frequency.exponentialRampToValueAtTime(filterEnd || filterFreq, t + duration);
    var g = context.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume || 0.08, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t);
    src.stop(t + duration + 0.05);
  }

  var API = {
    isEnabled: function () { return enabled; },
    unlock: unlock,
    setEnabled: function (on) {
      enabled = on;
      localStorage.setItem("cyber-sound", on ? "on" : "off");
      if (on) {
        ensureContext();
        startMusic();
      } else {
        stopMusic();
      }
      return enabled;
    },
    chime: function () {
      if (!enabled) return;
      playTone(880, 880, 0.7, 0.07);
      setTimeout(function () { playTone(1318.5, 1318.5, 0.9, 0.05); }, 110);
    },
    pick: function () {
      playTone(660, 660, 0.35, 0.09, "triangle");
    },
    whoosh: function () {
      playNoise(0.7, 300, 3400, 0.05, "bandpass");
    },
    flip: function () {
      playNoise(0.22, 1900, 700, 0.07, "bandpass");
    },
    scan: function () {
      playTone(220, 1180, 1.3, 0.045, "triangle");
    },
    reveal: function () {
      playTone(523.25, 523.25, 0.5, 0.07);
      setTimeout(function () { playTone(783.99, 783.99, 0.7, 0.06); }, 90);
      setTimeout(function () { playTone(1046.5, 1046.5, 1.1, 0.05); }, 190);
    }
  };

  function firstUnlock() {
    unlock();
    document.removeEventListener("pointerdown", firstUnlock);
    document.removeEventListener("keydown", firstUnlock);
  }

  document.addEventListener("pointerdown", firstUnlock);
  document.addEventListener("keydown", firstUnlock);
  window.CyberAudio = API;
})();
