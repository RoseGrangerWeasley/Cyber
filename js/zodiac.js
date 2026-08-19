(function () {
  var form = document.getElementById("zodiacForm");
  var birthday = document.getElementById("birthday");
  var inputStep = document.getElementById("inputStep");
  var resultStep = document.getElementById("resultStep");
  var scanner = document.getElementById("scanner");
  var scanPercent = document.getElementById("scanPercent");
  var resultTitle = document.getElementById("resultTitle");
  var signSymbol = document.getElementById("signSymbol");
  var signName = document.getElementById("signName");
  var signDate = document.getElementById("signDate");
  var signElement = document.getElementById("signElement");
  var signPlanet = document.getElementById("signPlanet");
  var signTrait = document.getElementById("signTrait");
  var fortuneList = document.getElementById("fortuneList");
  var fortuneNote = document.getElementById("fortuneNote");
  var zodiacChart = document.getElementById("zodiacChart");
  var resetZodiac = document.getElementById("resetZodiac");
  var busy = false;

  var TRAITS = {
    "白羊座": "行动派，精力充沛，遇到目标会先冲出去再想办法。",
    "金牛座": "稳定派，重视积累与安全感，认定的路会慢慢走到底。",
    "双子座": "信息派，好奇心旺盛，擅长连接人和想法。",
    "巨蟹座": "感受派，敏感而念旧，把在乎的人放在心尖上。",
    "狮子座": "光芒派，大方热烈，需要被看见也乐于照亮别人。",
    "处女座": "秩序派，注重细节与改进，挑剔背后是认真。",
    "天秤座": "平衡派，追求和谐，擅长在关系中找到中间点。",
    "天蝎座": "深度派，直觉锐利，爱憎都带着穿透力。",
    "射手座": "远方派，向往自由与可能性，好奇心没有边界。",
    "摩羯座": "攀登派，务实坚韧，习惯用成果证明自己。",
    "水瓶座": "革新派，独立清醒，总能看到事情的不同解法。",
    "双鱼座": "梦境派，共情力强，容易感知他人的情绪暗流。"
  };

  function hashSeed(str) {
    var h = 1779033703;
    for (var i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    var a = seed;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getSign(month, day) {
    for (var i = 0; i < ZODIAC_SIGNS.length; i++) {
      var s = ZODIAC_SIGNS[i];
      var inRange;
      if (s.startM > s.endM) {
        inRange = (month === s.startM && day >= s.startD) || (month === s.endM && day <= s.endD);
      } else {
        inRange = month === s.startM ? day >= s.startD : month === s.endM ? day <= s.endD : month > s.startM && month < s.endM;
      }
      if (inRange) return s;
    }
    return ZODIAC_SIGNS[9];
  }

  function pick(list, rand) {
    return list[Math.floor(rand() * list.length)];
  }

  function renderFortune(sign, rand) {
    var score = 62 + Math.floor(rand() * 37);
    var careerScore = 58 + Math.floor(rand() * 41);
    var loveScore = 55 + Math.floor(rand() * 44);
    var moneyScore = 56 + Math.floor(rand() * 42);
    var healthScore = 60 + Math.floor(rand() * 39);
    var luckyNum = 1 + Math.floor(rand() * 9);
    var rows = [
      { key: "综合运势", value: score + " 分，能量正在走高，适合把重要的事安排在精力最好的时段。" },
      { key: "事业 / 学业", value: careerScore + " 分。" + pick(ZODIAC_POOLS.career, rand) },
      { key: "情感", value: loveScore + " 分。" + pick(ZODIAC_POOLS.love, rand) },
      { key: "财运", value: moneyScore + " 分。" + pick(ZODIAC_POOLS.money, rand) },
      { key: "健康", value: healthScore + " 分。" + pick(ZODIAC_POOLS.health, rand) },
      { key: "幸运信息", value: "幸运色 " + pick(ZODIAC_POOLS.colors, rand) + "，幸运数字 " + luckyNum + "，幸运方位 " + pick(ZODIAC_POOLS.directions, rand) + "。" }
    ];
    fortuneList.innerHTML = "";
    for (var i = 0; i < rows.length; i++) {
      var row = document.createElement("div");
      row.className = "fortune-row";
      row.innerHTML = '<span class="key">' + rows[i].key + "</span><span class=\"value\">" + rows[i].value + "</span>";
      fortuneList.appendChild(row);
    }
    fortuneNote.innerHTML = "<h4>本周建议</h4><p>" + pick(ZODIAC_POOLS.advice, rand) + "</p>";

    CyberCharts.bars(document.getElementById("fortuneBars"), [
      { label: "综合运势", value: score, color: "#38e1ff" },
      { label: "事业 / 学业", value: careerScore, color: "#ec4899" },
      { label: "情感", value: loveScore, color: "#ff9ecf" },
      { label: "财运", value: moneyScore, color: "#ffd66b" },
      { label: "健康", value: healthScore, color: "#c4b5fd" }
    ]);
    var trend = [];
    var v = 52 + Math.floor(rand() * 30);
    for (var i = 0; i < 7; i++) {
      v = Math.min(98, Math.max(38, v + Math.floor(rand() * 17) - 7));
      trend.push(v);
    }
    CyberCharts.sparkline(document.getElementById("weekTrend"), trend, { id: "zodiacTrend", label: "未来七天能量曲线", color: "#38e1ff" });
    zodiacChart.classList.remove("hidden");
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

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (busy) return;
    var value = birthday.value;
    if (!value) {
      CyberAudio.pick();
      birthday.focus();
      return;
    }
    var parts = value.split("-");
    var sign = getSign(Number(parts[1]), Number(parts[2]));
    var seed = hashSeed(value + sign.name);
    var rand = mulberry32(seed);

    busy = true;
    resultStep.classList.add("hidden");
    inputStep.classList.add("hidden");
    runScanner(function () {
      resultTitle.textContent = sign.name + " · 近期运势报告";
      signSymbol.textContent = sign.symbol;
      signName.textContent = sign.name;
      signDate.textContent = sign.en + " · " + sign.startM + "/" + sign.startD + " - " + sign.endM + "/" + sign.endD;
      signElement.textContent = "元素 " + sign.element;
      signPlanet.textContent = "守护星 " + sign.planet;
      signTrait.textContent = TRAITS[sign.name];
      renderFortune(sign, rand);
      resultStep.classList.remove("hidden");
      resultStep.classList.add("fade-in");
      busy = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  resetZodiac.addEventListener("click", function () {
    inputStep.classList.remove("hidden");
    resultStep.classList.add("hidden");
    birthday.value = "";
  });
})();
