(function () {
  var themeStep = document.getElementById("themeStep");
  var selectStep = document.getElementById("selectStep");
  var readingStep = document.getElementById("readingStep");
  var deckEl = document.getElementById("deck");
  var openBtn = document.getElementById("openBtn");
  var reshuffleBtn = document.getElementById("reshuffleBtn");
  var againBtn = document.getElementById("againBtn");
  var readingGrid = document.getElementById("readingGrid");
  var summaryBox = document.getElementById("summaryBox");
  var synergyBox = document.getElementById("synergyBox");
  var chartPanel = document.getElementById("chartPanel");
  var scanner = document.getElementById("scanner");
  var scanPercent = document.getElementById("scanPercent");
  var selectedCount = document.getElementById("selectedCount");

  var theme = "";
  var selected = [];
  var deckCards = [];

  function shuffleArray(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function buildDeck() {
    selected = [];
    deckCards = shuffleArray([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]).slice(0, 12);
    deckEl.innerHTML = "";
    for (var i = 0; i < deckCards.length; i++) {
      var card = document.createElement("button");
      card.type = "button";
      card.className = "tarot-card pickable";
      card.setAttribute("data-index", deckCards[i]);
      card.setAttribute("aria-label", "牌 " + (i + 1));
      card.innerHTML = TAROT_ART.back();
      card.addEventListener("click", function () {
        toggleSelect(this);
      });
      deckEl.appendChild(card);
    }
    updateCount();
    openBtn.disabled = true;
  }

  function toggleSelect(el) {
    if (selectStep.classList.contains("locked")) return;
    var idx = el.getAttribute("data-index");
    var pos = selected.indexOf(idx);
    if (pos >= 0) {
      selected.splice(pos, 1);
      el.classList.remove("is-selected");
    } else {
      if (selected.length >= 3) return;
      selected.push(idx);
      el.classList.add("is-selected");
      CyberAudio.pick();
    }
    updateCount();
  }

  function updateCount() {
    selectedCount.textContent = selected.length;
    openBtn.disabled = selected.length !== 3;
  }

  function showStep(step) {
    themeStep.classList.add("hidden");
    selectStep.classList.add("hidden");
    readingStep.classList.add("hidden");
    step.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderReading() {
    var positions = TAROT_POSITIONS[theme];
    var picks = selected.map(function (idx) {
      return {
        idx: Number(idx),
        card: TAROT_CARDS[Number(idx)],
        reversed: Math.random() < 0.42
      };
    });
    readingGrid.innerHTML = "";
    picks.forEach(function (pick, i) {
      var card = pick.card;
      var orientation = pick.reversed ? "逆位" : "正位";
      var text = card.themes[theme][pick.reversed ? "rev" : "up"];
      var extra = TAROT_EXTRA[pick.idx];
      var tags = extra.keywords.map(function (k) {
        return '<span class="tag">' + k + "</span>";
      }).join("");
      var slot = document.createElement("article");
      slot.className = "reading-slot";
      slot.innerHTML =
        '<span class="slot-pos">' + positions[i].key + " · " + positions[i].sub + "</span>" +
        '<div class="slot-card' + (pick.reversed ? " is-reversed" : "") + '">' +
          TAROT_ART.face(card, extra, pick.reversed) +
        "</div>" +
        '<div class="reading-text">' +
          "<h4>" + card.name + "</h4>" +
          '<p class="orientation">' + orientation + "</p>" +
          "<p>" + text + "</p>" +
        "</div>" +
        '<div class="keyword-tags" style="margin-top:12px;">' + tags + "</div>";
      readingGrid.appendChild(slot);
    });
    summaryBox.innerHTML =
      "<h4>综合牌讯</h4>" +
      "<p>" + TAROT_SUMMARIES[theme] + "</p>";
    synergyBox.innerHTML =
      "<h4>三张牌的互动关系</h4>" +
      "<p>" + buildSynergy(picks, positions) + "</p>";
    synergyBox.classList.remove("hidden");
    renderDashboard(picks);
  }

  function buildSynergy(picks, positions) {
    var names = picks.map(function (p) { return "「" + p.card.name + "」"; });
    var kws = picks.map(function (p) {
      return "「" + TAROT_EXTRA[p.idx].keywords.slice(0, 2).join("、") + "」";
    });
    if (theme === "study") {
      return names[0] + "落在" + positions[0].key + "位，局面带着" + kws[0] + "的底色；" +
        names[1] + "站在" + positions[1].key + "位，把" + kws[1] + "的影响放大；" +
        "走到" + names[2] + "这一步，关键动作是" + kws[2] + "。三张牌连起来看：先接受现状，再绕过阻碍，最后用方法收口。";
    }
    if (theme === "luck") {
      return names[0] + "解释了" + positions[0].key + "的成因，" + kws[0] + "是这段下行的注脚；" +
        names[1] + "指向" + positions[1].key + "，机会正在" + kws[1] + "附近酝酿；" +
        names[2] + "给出的提醒是" + kws[2] + "。整体节奏是：不急着翻盘，先接住转机。";
    }
    return names[0] + "代表关系当下的" + positions[0].key + "，" + kws[0] + "是彼此靠近的方式；" +
      names[1] + "标记出" + positions[1].key + "，小心" + kws[1] + "带来的消耗；" +
      names[2] + "描绘了" + positions[2].key + "，需要" + kws[2] + "来托底。先懂现状，再谈未来。";
  }

  function animateNumber(el, target) {
    var start = Date.now();
    var duration = 900;
    var timer = setInterval(function () {
      var ratio = Math.min(1, (Date.now() - start) / duration);
      el.textContent = Math.round(target * ratio);
      if (ratio >= 1) clearInterval(timer);
    }, 40);
  }

  function renderDashboard(picks) {
    var energyItems = [];
    var elementMap = { "火": 0, "水": 0, "风": 0, "土": 0 };
    var upright = 0;
    picks.forEach(function (p, i) {
      var extra = TAROT_EXTRA[p.idx];
      elementMap[extra.element]++;
      if (!p.reversed) upright++;
      var value = 56 + ((p.idx * 7 + i * 13 + (p.reversed ? 11 : 29)) % 44);
      energyItems.push({
        label: p.card.name + (p.reversed ? "（逆位）" : "（正位）"),
        value: value,
        color: p.reversed ? "#ff9ecf" : "#ec4899"
      });
    });
    CyberCharts.bars(document.getElementById("energyBars"), energyItems);
    var elementItems = ["火", "水", "风", "土"].map(function (e) {
      return {
        label: e + "元素 ×" + elementMap[e],
        value: elementMap[e] * 34,
        color: e === "火" ? "#ff8fb1" : e === "水" ? "#38e1ff" : e === "风" ? "#c4b5fd" : "#ffd66b"
      };
    });
    CyberCharts.bars(document.getElementById("elementBars"), elementItems);
    CyberCharts.bars(document.getElementById("orientationBars"), [
      { label: "正位能量", value: Math.round((upright / 3) * 100), color: "#38e1ff" },
      { label: "逆位能量", value: Math.round(((3 - upright) / 3) * 100), color: "#ff9ecf" }
    ]);
    var total = energyItems.reduce(function (sum, item) { return sum + item.value; }, 0);
    var overall = Math.min(99, Math.round(total / 3 + upright * 2.4));
    var topElement = Object.keys(elementMap).reduce(function (a, b) { return elementMap[a] >= elementMap[b] ? a : b; });
    animateNumber(document.getElementById("overallScore"), overall);
    document.getElementById("uprightCount").textContent = upright;
    document.getElementById("elementCount").textContent = elementMap[topElement] + " · " + topElement;
    var allKeywords = [];
    picks.forEach(function (p) {
      TAROT_EXTRA[p.idx].keywords.forEach(function (k) {
        if (allKeywords.indexOf(k) === -1) allKeywords.push(k);
      });
    });
    document.getElementById("keywordsWrap").innerHTML = allKeywords.slice(0, 8).map(function (k) {
      return '<span class="tag">' + k + "</span>";
    }).join("");
    chartPanel.classList.remove("hidden");
  }

  function runScanner(callback) {
    scanner.classList.remove("hidden");
    scanPercent.textContent = "0%";
    CyberAudio.scan();
    var start = Date.now();
    var duration = 2100;
    var timer = setInterval(function () {
      var elapsed = Date.now() - start;
      var ratio = Math.min(1, elapsed / duration);
      scanPercent.textContent = Math.round(ratio * 100) + "%";
      if (ratio >= 1) {
        clearInterval(timer);
        scanner.classList.add("hidden");
        CyberAudio.reveal();
        callback();
      }
    }, 50);
  }

  function openReading() {
    selectStep.classList.add("locked");
    deckEl.classList.add("shuffling");
    openBtn.disabled = true;
    reshuffleBtn.disabled = true;
    CyberAudio.whoosh();

    setTimeout(function () {
      deckEl.classList.remove("shuffling");
      showStep(readingStep);
      runScanner(function () {
        renderReading();
        var slots = readingGrid.querySelectorAll(".reading-slot");
        for (var i = 0; i < slots.length; i++) {
          slots[i].classList.add("fade-in");
        }
      });
      selectStep.classList.remove("locked");
      reshuffleBtn.disabled = false;
    }, 1400);
  }

  function resetAll() {
    showStep(themeStep);
    buildDeck();
  }

  var themeBtns = document.querySelectorAll("[data-theme]");
  for (var i = 0; i < themeBtns.length; i++) {
    themeBtns[i].addEventListener("click", function () {
      theme = this.getAttribute("data-theme");
      for (var j = 0; j < themeBtns.length; j++) {
        themeBtns[j].classList.toggle("is-active", themeBtns[j] === this);
      }
      buildDeck();
      showStep(selectStep);
      CyberAudio.whoosh();
    });
  }

  openBtn.addEventListener("click", openReading);
  reshuffleBtn.addEventListener("click", function () {
    buildDeck();
    CyberAudio.flip();
  });
  againBtn.addEventListener("click", resetAll);
})();
