(function () {
  var startStep = document.getElementById("startStep");
  var quizStep = document.getElementById("quizStep");
  var resultStep = document.getElementById("resultStep");
  var startBtn = document.getElementById("startBtn");
  var qIndex = document.getElementById("qIndex");
  var progressBar = document.getElementById("progressBar");
  var qText = document.getElementById("qText");
  var optionsEl = document.getElementById("options");
  var scanner = document.getElementById("scanner");
  var scanPercent = document.getElementById("scanPercent");
  var retakeBtn = document.getElementById("retakeBtn");
  var copyBtn = document.getElementById("copyBtn");
  var copyNote = document.getElementById("copyNote");

  var current = 0;
  var scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };

  function showStep(step) {
    startStep.classList.add("hidden");
    quizStep.classList.add("hidden");
    resultStep.classList.add("hidden");
    step.classList.remove("hidden");
  }

  function renderQuestion() {
    var q = MBTI_QUESTIONS[current];
    qIndex.textContent = current + 1;
    progressBar.style.width = ((current / MBTI_QUESTIONS.length) * 100) + "%";
    qText.textContent = q.text;
    optionsEl.innerHTML = "";

    var options = [q.a, q.b];
    for (var i = 0; i < options.length; i++) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.setAttribute("data-letter", options[i].letter);
      btn.innerHTML = '<span class="option-key">' + (i === 0 ? "A" : "B") + "</span><span>" + options[i].label + "</span>";
      btn.addEventListener("click", function () {
        answer(this.getAttribute("data-letter"));
      });
      optionsEl.appendChild(btn);
    }
  }

  function answer(letter) {
    scores[letter]++;
    CyberAudio.pick();
    current++;
    if (current < MBTI_QUESTIONS.length) {
      renderQuestion();
    } else {
      showResult();
    }
  }

  function runScanner(callback) {
    scanner.classList.remove("hidden");
    scanPercent.textContent = "0%";
    CyberAudio.scan();
    var start = Date.now();
    var duration = 1900;
    var timer = setInterval(function () {
      var ratio = Math.min(1, (Date.now() - start) / duration);
      scanPercent.textContent = Math.round(ratio * 100) + "%";
      if (ratio >= 1) {
        clearInterval(timer);
        scanner.classList.add("hidden");
        CyberAudio.reveal();
        callback();
      }
    }, 50);
  }

  function pairScore(first, second) {
    var total = scores[first] + scores[second];
    var firstPct = Math.round((scores[first] / total) * 100);
    return { first: first, second: second, pct: firstPct };
  }

  function renderResult() {
    var dims = [
      pairScore("E", "I"),
      pairScore("S", "N"),
      pairScore("T", "F"),
      pairScore("J", "P")
    ];
    var code = dims.map(function (d) {
      return d.pct >= 50 ? d.first : d.second;
    }).join("");
    var type = MBTI_TYPES[code];
    var tagMap = { E: "外向", I: "内省", S: "务实", N: "洞察", T: "理性", F: "共情", J: "计划", P: "灵活" };
    var tags = code.split("").map(function (letter) {
      return tagMap[letter];
    });

    document.getElementById("typeCode").textContent = code;
    document.getElementById("typeName").textContent = code + " " + type.name;
    document.getElementById("personaPortrait").innerHTML = PERSONA_ART.render(code, type.name);
    document.getElementById("typeDesc").textContent = type.desc;
    document.getElementById("strengths").textContent = type.strengths;
    document.getElementById("career").textContent = type.career;
    document.getElementById("love").textContent = type.love;
    document.getElementById("typeTags").innerHTML = tags.map(function (t) {
      return '<span class="tag">' + t + "</span>";
    }).join("");

    var dimEl = document.getElementById("dimensions");
    dimEl.innerHTML = "";
    for (var i = 0; i < dims.length; i++) {
      var d = dims[i];
      var item = document.createElement("div");
      item.className = "dim-item";
      var left = d.pct >= 50 ? d.first : d.second;
      var leftPct = d.pct >= 50 ? d.pct : 100 - d.pct;
      var right = left === d.first ? d.second : d.first;
      var rightPct = 100 - leftPct;
      item.innerHTML =
        '<div class="dim-name">' + d.first + " / " + d.second + "</div>" +
        "<p>" + left + " 倾向 " + leftPct + "%" + (d.pct === 50 ? "（刚好持平）" : "") + "</p>" +
        '<div class="dim-bars"></div>';
      dimEl.appendChild(item);
      CyberCharts.bars(item.querySelector(".dim-bars"), [
        { label: left + " " + leftPct + "%", value: leftPct, color: "#38e1ff" },
        { label: right + " " + rightPct + "%", value: rightPct, color: "#ff9ecf" }
      ]);
    }
  }

  function showResult() {
    showStep(resultStep);
    renderResult();
    runScanner(function () {
      resultStep.classList.add("fade-in");
    });
  }

  function resetTest() {
    current = 0;
    scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
    copyNote.textContent = "";
    progressBar.style.width = "0%";
    showStep(startStep);
  }

  startBtn.addEventListener("click", function () {
    showStep(quizStep);
    renderQuestion();
  });

  retakeBtn.addEventListener("click", resetTest);

  copyBtn.addEventListener("click", function () {
    var type = document.getElementById("typeCode").textContent;
    var text = "我的 MBTI 人格是 " + type + " " + document.getElementById("typeName").textContent.replace(type + " ", "") + "。来自赛博占卜局。";
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (e) {}
      document.body.removeChild(ta);
      copyNote.textContent = "结果已复制";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        copyNote.textContent = "结果已复制";
      }, fallback);
    } else {
      fallback();
    }
  });
})();
