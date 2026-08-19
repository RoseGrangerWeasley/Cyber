(function () {
  var form = document.getElementById("matchForm");
  var modeReal = document.getElementById("modeReal");
  var modeCp = document.getElementById("modeCp");
  var cpStep = document.getElementById("cpStep");
  var cpResult = document.getElementById("cpResult");
  var cpForm = document.getElementById("cpForm");
  var cpA = document.getElementById("cpA");
  var cpB = document.getElementById("cpB");
  var cpAgainBtn = document.getElementById("cpAgainBtn");
  var scanner = document.getElementById("scanner");
  var scanPercent = document.getElementById("scanPercent");
  var resultStep = document.getElementById("resultStep");
  var inputStep = document.getElementById("inputStep");
  var againBtn = document.getElementById("againBtn");
  var busy = false;

  function normName(s) {
    return String(s || "").trim().toLowerCase().replace(/\s+/g, "");
  }

  function hashStr(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) {
      h = (h * 31 + s.charCodeAt(i)) >>> 0;
    }
    return h;
  }

  function parseBirth(value) {
    var parts = value.split("-");
    return { y: Number(parts[0]), m: Number(parts[1]), d: Number(parts[2]) };
  }

  function getZodiac(date) {
    var month = date.m;
    var day = date.d;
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

  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }

  function baziProfile(date, hourIdx) {
    var M = MATCH_DATA;
    var yearGan = (date.y - 4) % 10;
    var yearZhi = (date.y - 4) % 12;
    var monthBranches = ["寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥", "子", "丑"];
    var monthIdx = (date.m + 10) % 12;
    var monthGan = ((yearGan % 5) * 2 + monthIdx + 2) % 10;
    var dayIdx = (jdn(date.y, date.m, date.d) + 49) % 60;
    var dayGan = dayIdx % 10;
    var dayZhi = dayIdx % 12;
    var hourGan = ((dayGan % 5) * 2 + hourIdx) % 10;
    var pillars = {
      year: M.stems[yearGan] + M.branches[yearZhi],
      month: M.stems[monthGan] + monthBranches[monthIdx],
      day: M.stems[dayGan] + M.branches[dayZhi],
      hour: M.stems[hourGan] + M.branches[hourIdx]
    };
    var elements = { "金": 0, "木": 0, "水": 0, "火": 0, "土": 0 };
    Object.keys(pillars).forEach(function (key) {
      var p = pillars[key];
      elements[M.stemElements[p[0]]]++;
      elements[M.branchElements[p[1]]]++;
    });
    return { pillars: pillars, elements: elements };
  }

  function zodiacScore(signA, signB) {
    var M = MATCH_DATA;
    var elA = signA.element;
    var elB = signB.element;
    var bonus = 8;
    if (elA === elB) bonus = 18;
    else if (M.generate[elA] === elB || M.generate[elB] === elA) bonus = 30;
    else if (M.clash[elA] === elB || M.clash[elB] === elA) bonus = -14;
    var opposite = [
      ["白羊座", "天秤座"], ["金牛座", "天蝎座"], ["双子座", "射手座"],
      ["巨蟹座", "摩羯座"], ["狮子座", "水瓶座"], ["处女座", "双鱼座"]
    ];
    var isOpposite = opposite.some(function (pair) {
      return (pair[0] === signA.name && pair[1] === signB.name) || (pair[1] === signA.name && pair[0] === signB.name);
    });
    if (isOpposite) bonus -= 10;
    return Math.max(45, Math.min(98, 62 + bonus));
  }

  function baziScore(pa, pb) {
    var M = MATCH_DATA;
    var diff = 0;
    ["金", "木", "水", "火", "土"].forEach(function (e) {
      diff += Math.abs(pa.elements[e] - pb.elements[e]);
    });
    var score = 62 - diff * 2.1;
    ["金", "木", "水", "火", "土"].forEach(function (e) {
      if (pa.elements[e] > 0 && pb.elements[M.generate[e]] > 0) score += 2;
      if (pa.elements[e] > 0 && pb.elements[M.clash[e]] > 0) score -= 2.2;
    });
    return Math.max(45, Math.min(96, Math.round(score)));
  }

  function mbtiScore(a, b) {
    var M = MATCH_DATA;
    if (!a || !b) return 60;
    var score = 52;
    score += a[0] === b[0] ? 5 : 10;
    score += a[1] === b[1] ? 12 : 3;
    score += a[2] === b[2] ? 12 : 3;
    score += a[3] === b[3] ? 4 : 9;
    var isGolden = M.goldenPairs.some(function (pair) {
      return (pair[0] === a && pair[1] === b) || (pair[1] === a && pair[0] === b);
    });
    if (isGolden) score += 12;
    return Math.max(45, Math.min(98, score));
  }

  function dominantElement(elements) {
    return Object.keys(elements).reduce(function (a, b) {
      return elements[a] >= elements[b] ? a : b;
    });
  }

  function buildProblems(personA, personB, result) {
    var problems = [];
    if (personA.profile && personB.profile) {
      var pa = personA.profile.personality.slice(0, 2).join("、");
      var pb = personB.profile.personality.slice(0, 2).join("、");
      var friction = personA.mbti[1] !== personB.mbti[1]
        ? "一个偏现实、一个偏抽象，讨论计划时容易频道错位。"
        : personA.mbti[2] !== personB.mbti[2]
          ? "一个偏理性、一个偏感性，安慰和分析容易互相错位。"
          : "两人底层节奏相近，反而容易在细节决策上反复拉扯。";
      problems.push({
        title: personA.name + " 与 " + personB.name + " 的模式差异",
        text: "根据资料库档案，我推测 " + personA.name + " 为 " + personA.mbti + "，以「" + pa + "」立身；" +
          personB.name + " 为 " + personB.mbti + "，以「" + pb + "」行事。" + friction
      });
    }
    if (result.aspects.zodiac && result.scores.zodiac < 72) {
      var signA = personA.sign;
      var signB = personB.sign;
      problems.push({
        title: signA.name + " × " + signB.name + " 节奏差",
        text: signA.element + "元素与" + signB.element + "元素的互动偏紧张，一个想冲、一个想稳时，容易在“谁先说、谁先动”上卡住。"
      });
    }
    if (result.aspects.bazi && result.scores.bazi < 74) {
      var da = dominantElement(personA.bazi.elements);
      var db = dominantElement(personB.bazi.elements);
      problems.push({
        title: "五行能量" + da + "×" + db + "摩擦",
        text: "双方的命盘能量不够互补，压力大的时候容易把情绪投射到对方身上，先耗精力再谈事情。"
      });
    }
    if (result.aspects.mbti && result.scores.mbti < 74) {
      var ma = personA.mbti;
      var mb = personB.mbti;
      var sameSN = ma[1] === mb[1];
      var sameTF = ma[2] === mb[2];
      if (!sameSN) {
        problems.push({
          title: "信息接收方式不同",
          text: ma[1] === "S" ? "一方关注眼前事实，另一方却总在谈可能性，讨论计划时容易觉得对方“不在同一频道”。" : "一方更看重长期蓝图，另一方更在意眼前细节，落地时容易互相嫌弃。"
        });
      }
      if (!sameTF) {
        problems.push({
          title: "决策标准不同",
          text: ma[2] === "T" ? "一方先讲逻辑和结果，另一方先照顾感受，冲突时容易被误会成“冷血”或“情绪化”。" : "一方先共情，另一方先分析，安慰不到位时容易积累委屈。"
        });
      }
    }
    if (personA.mbti[0] !== personB.mbti[0]) {
      problems.push({
        title: "社交电量不同步",
        text: "外向的一方想要更多共同活动，内向的一方需要独处回血，安排周末时最容易出现分歧。"
      });
    }
    if (personA.mbti[3] !== personB.mbti[3]) {
      problems.push({
        title: "计划与随性之争",
        text: "计划型一方希望提前安排，随性型一方觉得临时起意才有意思，旅行和约会细节容易反复拉扯。"
      });
    }
    problems.push({
      title: "表达密度不对等",
      text: "压力越大，双方越容易退回各自的默认模式，一个说得更多，一个藏得更深，需要主动校准表达频率。"
    });
    return problems.slice(0, 5);
  }

  function buildAdvice(result) {
    var pool = MATCH_DATA.advicePool.slice();
    var seed = result.overall * 7;
    for (var i = pool.length - 1; i > 0; i--) {
      var j = (seed + i * 3) % (i + 1);
      var tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    return pool.slice(0, 4);
  }

  function buildTags(personA, personB, result) {
    var tags = [];
    if (personA.profile && personB.profile) {
      if (personA.profile.category === personB.profile.category) {
        tags.push(personA.profile.category + "同圈");
      } else {
        tags.push(personA.profile.category + "×" + personB.profile.category);
      }
    }
    var signA = personA.sign;
    var signB = personB.sign;
    if (signA.element === signB.element) tags.push("同元素共鸣");
    else if (MATCH_DATA.generate[signA.element] === signB.element || MATCH_DATA.generate[signB.element] === signA.element) tags.push("元素相生");
    else tags.push("元素磨合");
    var da = dominantElement(personA.bazi.elements);
    var db = dominantElement(personB.bazi.elements);
    if (MATCH_DATA.generate[da] === db || MATCH_DATA.generate[db] === da) tags.push(da + db + "相生");
    else if (MATCH_DATA.clash[da] === db || MATCH_DATA.clash[db] === da) tags.push(da + db + "相冲");
    else tags.push(da + "与" + db + "共存");
    if (personA.mbti[1] === personB.mbti[1]) tags.push("同频观察");
    if (personA.mbti[2] !== personB.mbti[2]) tags.push("理性×感性");
    if (personA.mbti[3] !== personB.mbti[3]) tags.push("计划×随性");
    if (personA.mbti[0] !== personB.mbti[0]) tags.push("外向×内省");
    return tags.slice(0, 6);
  }

  function computeMatch(personA, personB, use) {
    var scores = {};
    var aspects = {};
    var items = [];
    if (use.zodiac) {
      scores.zodiac = zodiacScore(personA.sign, personB.sign);
      aspects.zodiac = true;
      items.push({ label: "星座契合", value: scores.zodiac, color: "#ffd66b" });
    }
    if (use.bazi) {
      scores.bazi = baziScore(personA.bazi, personB.bazi);
      aspects.bazi = true;
      items.push({ label: "八字五行", value: scores.bazi, color: "#38e1ff" });
    }
    if (use.mbti) {
      scores.mbti = mbtiScore(personA.mbti, personB.mbti);
      aspects.mbti = true;
      items.push({ label: "MBTI 性格", value: scores.mbti, color: "#ec4899" });
    }
    var total = 0;
    items.forEach(function (item) { total += item.value; });
    var overall = Math.round(total / items.length);
    if (items.length >= 3 && overall >= 72) overall = Math.min(99, overall + 3);
    var result = { scores: scores, aspects: aspects, items: items, overall: overall };
    result.problems = buildProblems(personA, personB, result);
    result.advice = buildAdvice(result);
    result.tags = buildTags(personA, personB, result);
    return result;
  }

  function readPerson(prefix) {
    var rawName = document.getElementById(prefix + "Name").value.trim();
    var profile = lookupPerson(rawName);
    var name = rawName || (prefix === "a" ? "TA 1" : "TA 2");
    var date;
    var mbti;
    if (profile) {
      name = profile.name;
      date = parseBirth(profile.birth);
      mbti = profile.mbti;
    } else {
      var dateVal = document.getElementById(prefix + "Date").value;
      if (!dateVal) return null;
      date = parseBirth(dateVal);
      var mbtiVal = document.getElementById(prefix + "Mbti").value;
      if (mbtiVal === "random") {
        var codes = Object.keys(MBTI_TYPES);
        mbtiVal = codes[Math.floor(Math.random() * codes.length)];
      }
      mbti = mbtiVal;
    }
    var hourIdx = Number(document.getElementById(prefix + "Hour").value);
    return {
      name: name,
      date: date,
      profile: profile,
      sign: getZodiac(date),
      bazi: baziProfile(date, hourIdx),
      mbti: mbti
    };
  }

  function lookupPerson(rawName) {
    var target = normName(rawName);
    if (!target) return null;
    for (var i = 0; i < PERSON_DB.length; i++) {
      var p = PERSON_DB[i];
      var names = [p.name].concat(p.aliases || []);
      for (var j = 0; j < names.length; j++) {
        if (normName(names[j]) === target) return p;
      }
    }
    return null;
  }

  function ringLength(score) {
    return 2 * Math.PI * 62;
  }

  function renderResult(personA, personB, result) {
    function personHtml(p, side) {
      var type = MBTI_TYPES[p.mbti];
      var cat = p.profile ? p.profile.category + " · " + p.profile.field : "手动档案";
      var mbtiNote = p.profile ? "性格模型推测" : "手动填写";
      return (
        '<div class="persona-mini">' +
          '<div class="persona-mini-art">' + PERSONA_ART.render(p.mbti, p.name) + "</div>" +
          '<h4>' + p.name + '</h4>' +
          '<p class="profile-cat">' + cat + "</p>" +
          '<p>' + p.sign.name + " · " + p.sign.element + "元素</p>" +
          '<p class="mbti-line"><strong>' + p.mbti + "</strong> " + type.name + " · " + mbtiNote + "</p>" +
          '<p class="pillars">' + p.bazi.pillars.year + " " + p.bazi.pillars.month + " " + p.bazi.pillars.day + " " + p.bazi.pillars.hour + "</p>" +
        "</div>"
      );
    }
    document.getElementById("personaA").innerHTML = personHtml(personA, "a");
    document.getElementById("personaB").innerHTML = personHtml(personB, "b");
    document.getElementById("baziTitleA").textContent = personA.name + " 五行分布";
    document.getElementById("baziTitleB").textContent = personB.name + " 五行分布";
    document.getElementById("profileCardA").innerHTML = profileHtml(personA);
    document.getElementById("profileCardB").innerHTML = profileHtml(personB);
    var ring = document.getElementById("scoreRing");
    var len = ringLength(result.overall);
    ring.style.strokeDasharray = len;
    var scoreEl = document.getElementById("matchScore");
    var start = Date.now();
    var timer = setInterval(function () {
      var ratio = Math.min(1, (Date.now() - start) / 1400);
      var v = Math.round(result.overall * ratio);
      scoreEl.textContent = v;
      ring.style.strokeDashoffset = len * (1 - v / 100);
      if (ratio >= 1) clearInterval(timer);
    }, 35);
    var tagline = document.getElementById("matchTagline");
    tagline.textContent =
      result.overall >= 85 ? "高度合拍，是彼此的能量补给站" :
      result.overall >= 72 ? "互补明显，磨合后会越来越顺" :
      result.overall >= 58 ? "存在张力，需要主动校准频道" : "课题较多，先学会尊重差异";
    CyberCharts.bars(document.getElementById("aspectBars"), result.items);
    CyberCharts.bars(document.getElementById("baziBarsA"), ["金", "木", "水", "火", "土"].map(function (e) {
      return { label: e + " " + personA.bazi.elements[e] + " 次", value: personA.bazi.elements[e] * 14, color: "#38e1ff" };
    }));
    CyberCharts.bars(document.getElementById("baziBarsB"), ["金", "木", "水", "火", "土"].map(function (e) {
      return { label: e + " " + personB.bazi.elements[e] + " 次", value: personB.bazi.elements[e] * 14, color: "#ff9ecf" };
    }));
    var wave = [];
    var v = result.overall;
    for (var i = 0; i < 7; i++) {
      v = Math.max(35, Math.min(99, v + Math.round(Math.sin(i * 1.7) * 7) + ((result.overall * 3 + i * 11) % 9) - 4));
      wave.push(v);
    }
    CyberCharts.sparkline(document.getElementById("energySpark"), wave, { id: "matchWave", label: "关系能量波动", color: "#ec4899" });
    var problemList = document.getElementById("problemList");
    problemList.innerHTML = "";
    result.problems.forEach(function (p, i) {
      var item = document.createElement("div");
      item.className = "problem-item";
      item.innerHTML = '<span class="problem-n">0' + (i + 1) + "</span><div><h5>" + p.title + '</h5><p>' + p.text + "</p></div>";
      problemList.appendChild(item);
    });
    var adviceList = document.getElementById("adviceList");
    adviceList.innerHTML = "";
    result.advice.forEach(function (a) {
      var item = document.createElement("div");
      item.className = "advice-item";
      item.innerHTML = "<p>" + a + "</p>";
      adviceList.appendChild(item);
    });
    document.getElementById("matchTags").innerHTML = result.tags.map(function (t) {
      return '<span class="tag">' + t + "</span>";
    }).join("");
    renderPrototype(personA, personB, result);
  }

  function profileHtml(p) {
    if (!p.profile) {
      return (
        '<div class="profile-empty">' +
          "<h5>" + p.name + "</h5>" +
          '<p class="mbti-line">性格模型：<strong>' + p.mbti + "</strong>（手动填写）</p>" +
          "<p>资料库暂未收录该人物，当前按你填写的信息分析。</p>" +
        "</div>"
      );
    }
    var tags = p.profile.personality.map(function (t) {
      return '<span class="tag">' + t + "</span>";
    }).join("");
    return (
      "<h5>" + p.name + "</h5>" +
      '<p class="profile-meta">' + p.profile.category + " · " + p.profile.field + " · 出生 " + (p.profile.birth || "设定推算") + "</p>" +
      '<p class="mbti-line">性格模型：<strong>' + p.mbti + "</strong>（" + (p.profile.birth ? "公开资料推测" : "设定推测") + "）</p>" +
      '<p class="profile-exp">' + p.profile.experience + "</p>" +
      '<div class="keyword-tags">' + tags + "</div>"
    );
  }

  function renderPrototype(personA, personB, result) {
    var best = null;
    var bestScore = 0;
    FAMOUS_CP.forEach(function (cp) {
      var s = cpSimilarity(personA, personB, result, cp);
      if (s > bestScore) {
        bestScore = s;
        best = cp;
      }
    });
    var missing = document.getElementById("cpProtoMissing");
    var body = document.getElementById("cpProtoBody");
    if (best && bestScore >= 55) {
      missing.classList.add("hidden");
      body.classList.remove("hidden");
      var similarity = Math.max(72, Math.min(98, Math.round(bestScore * 0.62 + result.overall * 0.38)));
      var why = "数据比对发现，你们的相处模式与「" + best.nameA + " × " + best.nameB + "」最接近：" +
        best.desc + " 你们身上的「" + (result.tags.slice(0, 3).join("、") || "默契") +
        "」，恰好对应这对CP的「" + best.keywords.slice(0, 2).join("与") + "」。";
      document.getElementById("cpProtoSub").textContent = "仅供参考，主分析基于双方个人档案";
      document.getElementById("cpProtoNames").textContent = best.nameA + " × " + best.nameB;
      document.getElementById("cpProtoSource").textContent = best.source;
      document.getElementById("cpProtoSimilarity").textContent = "原型相似度 " + similarity + "%";
      document.getElementById("cpProtoDesc").textContent = best.desc;
      document.getElementById("cpProtoWhy").textContent = why;
    } else {
      body.classList.add("hidden");
      missing.classList.remove("hidden");
      missing.textContent = "没有找到足够相似的经典 CP 原型。补充更完整的生日、时辰或 MBTI 信息后再试一次，匹配会更准确。";
      document.getElementById("cpProtoSub").textContent = "仅供参考，未找到足够相似的经典 CP 原型";
    }
    document.getElementById("cpPrototype").classList.remove("hidden");
  }

  function searchCp(a, b) {
    var na = normName(a);
    var nb = normName(b);
    for (var i = 0; i < FAMOUS_CP.length; i++) {
      var cp = FAMOUS_CP[i];
      var listA = [cp.nameA].concat((cp.aliases && cp.aliases.A) || []).map(normName);
      var listB = [cp.nameB].concat((cp.aliases && cp.aliases.B) || []).map(normName);
      if ((listA.indexOf(na) >= 0 && listB.indexOf(nb) >= 0) || (listA.indexOf(nb) >= 0 && listB.indexOf(na) >= 0)) {
        return { cp: cp, exact: true, score: cp.score };
      }
    }
    return null;
  }

  function cpSimilarity(personA, personB, result, cp) {
    var fp = CP_FINGERPRINTS[cp.id] || {};
    var mbtiA = fp.mbtiA || "XXXX";
    var mbtiB = fp.mbtiB || "XXXX";
    var mbtiScore = 0;
    for (var i = 0; i < 4; i++) {
      if (personA.mbti[i] === mbtiA[i]) mbtiScore += 2;
      if (personB.mbti[i] === mbtiB[i]) mbtiScore += 2;
      if (personA.mbti[i] === mbtiB[i]) mbtiScore += 1;
      if (personB.mbti[i] === mbtiA[i]) mbtiScore += 1;
    }
    var mbtiSim = Math.min(50, mbtiScore * 2.08);
    var elA = fp.elementA || "";
    var elB = fp.elementB || "";
    function rel(x, y) {
      if (!x || !y) return "";
      if (x === y) return "same";
      if (MATCH_DATA.generate[x] === y || MATCH_DATA.generate[y] === x) return "gen";
      if (MATCH_DATA.clash[x] === y || MATCH_DATA.clash[y] === x) return "clash";
      return "normal";
    }
    var elSim = rel(personA.sign.element, personB.sign.element) === rel(elA, elB) ? 12 : 4;
    if (elA === personA.sign.element) elSim += 2;
    if (elB === personB.sign.element) elSim += 2;
    var scoreSim = Math.max(0, 12 - Math.abs(result.overall - cp.score) * 0.3);
    var joined = result.tags.join("");
    var kw = 0;
    cp.keywords.forEach(function (k) {
      if (joined.indexOf(k) >= 0) kw += 6;
    });
    var listA = [cp.nameA].concat((cp.aliases && cp.aliases.A) || []);
    var listB = [cp.nameB].concat((cp.aliases && cp.aliases.B) || []);
    var na = normName(personA.name);
    var nb = normName(personB.name);
    var nameBonus = 0;
    if (listA.some(function (x) { return normName(x) === na; })) nameBonus += 12;
    if (listB.some(function (x) { return normName(x) === nb; })) nameBonus += 12;
    if (listA.some(function (x) { return normName(x) === nb; })) nameBonus += 8;
    if (listB.some(function (x) { return normName(x) === na; })) nameBonus += 8;
    return Math.round(mbtiSim + elSim + scoreSim + kw + nameBonus);
  }

  function animateCpScore(el, ring, target) {
    var len = 2 * Math.PI * 62;
    ring.style.strokeDasharray = len;
    var start = Date.now();
    var timer = setInterval(function () {
      var ratio = Math.min(1, (Date.now() - start) / 1400);
      var v = Math.round(target * ratio);
      el.textContent = v;
      ring.style.strokeDashoffset = len * (1 - v / 100);
      if (ratio >= 1) clearInterval(timer);
    }, 35);
  }

  function renderCpResult(a, b, found) {
    var cp = found.cp;
    var score = found.score;
    var seed = hashStr(a + b);
    document.getElementById("cpReportBody").classList.remove("hidden");
    document.getElementById("cpNotFound").classList.add("hidden");
    document.getElementById("cpTitle").textContent = found.exact ? cp.nameA + " × " + cp.nameB + " · CP 报告" : "最接近原型 · " + cp.nameA + " × " + cp.nameB;
    document.getElementById("cpNotice").classList.toggle("hidden", found.exact);
    document.getElementById("cpNotice").textContent = "资料库未精确收录这一对，已为你匹配最接近的经典 CP 原型。";
    document.getElementById("cpSource").textContent = cp.source + " · " + cp.type;
    document.getElementById("cpNames").textContent = cp.nameA + " × " + cp.nameB;
    document.getElementById("cpType").textContent = cp.era + " · " + cp.type;
    document.getElementById("cpDesc").textContent = cp.desc;
    document.getElementById("cpTags").innerHTML = cp.keywords.map(function (k) {
      return '<span class="tag">' + k + "</span>";
    }).join("");
    document.getElementById("cpTagline").textContent =
      score >= 90 ? "天作之合，默契几乎写在剧本里" :
      score >= 80 ? "很配的一对，故事感拉满" :
      score >= 70 ? "有火花也有课题，需要用心经营" : "张力十足，相爱相杀也是羁绊";
    CyberCharts.bars(document.getElementById("cpBars"), [
      { label: "默契度", value: score, color: "#38e1ff" },
      { label: "戏剧性", value: 58 + (seed % 40), color: "#ec4899" },
      { label: "长久度", value: 52 + (cp.score % 42), color: "#ffd66b" },
      { label: "互补度", value: 62 + (seed % 36), color: "#c4b5fd" }
    ]);
    var wave = [];
    var v = score;
    for (var i = 0; i < 7; i++) {
      v = Math.max(35, Math.min(99, v + Math.round(Math.sin(i * 1.3 + (seed % 5)) * 8) + ((seed + i * 17) % 9) - 4));
      wave.push(v);
    }
    CyberCharts.sparkline(document.getElementById("cpSpark"), wave, { id: "cpWave", label: "情感能量曲线", color: "#38e1ff" });
    var problemList = document.getElementById("cpProblems");
    problemList.innerHTML = "";
    cp.problems.forEach(function (p, i) {
      var item = document.createElement("div");
      item.className = "problem-item";
      item.innerHTML = '<span class="problem-n">0' + (i + 1) + "</span><div><h5>课题 " + (i + 1) + '</h5><p>' + p + "</p></div>";
      problemList.appendChild(item);
    });
    var adviceList = document.getElementById("cpAdvice");
    adviceList.innerHTML = "";
    cp.advice.forEach(function (a) {
      var item = document.createElement("div");
      item.className = "advice-item";
      item.innerHTML = "<p>" + a + "</p>";
      adviceList.appendChild(item);
    });
    document.getElementById("cpStyleTags").innerHTML = [cp.source, cp.type, cp.era].map(function (t) {
      return '<span class="tag">' + t + "</span>";
    }).join("");
    animateCpScore(document.getElementById("cpScore"), document.getElementById("cpScoreRing"), score);
    cpResult.classList.remove("hidden");
    cpResult.classList.add("fade-in");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function showCpNotFound(a, b) {
    document.getElementById("cpTitle").textContent = "未找到这对 CP";
    document.getElementById("cpNotFoundText").textContent = "资料库暂未收录「" + a + " × " + b + "」。请检查名字拼写，或换一对已收录的经典 CP 试试。";
    document.getElementById("cpReportBody").classList.add("hidden");
    document.getElementById("cpNotFound").classList.remove("hidden");
    cpResult.classList.remove("hidden");
    cpResult.classList.add("fade-in");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function personFromProfile(profile) {
    var date = profile.birth ? parseBirth(profile.birth) : fictionalDate(profile.name);
    return {
      name: profile.name,
      date: date,
      profile: profile,
      sign: getZodiac(date),
      bazi: baziProfile(date, 6),
      mbti: profile.mbti
    };
  }

  function fictionalDate(name) {
    var h = hashStr(name);
    return { y: 1985 + (h % 30), m: 1 + (h % 12), d: 1 + (h % 28) };
  }

  function renderProfileCpResult(a, b) {
    var pa = lookupPerson(a);
    var pb = lookupPerson(b);
    if (!pa || !pb) return false;
    var personA = personFromProfile(pa);
    var personB = personFromProfile(pb);
    var result = computeMatch(personA, personB, { zodiac: true, bazi: true, mbti: true });
    var paTags = pa.personality.slice(0, 2).join("、");
    var pbTags = pb.personality.slice(0, 2).join("、");
    document.getElementById("cpReportBody").classList.remove("hidden");
    document.getElementById("cpNotFound").classList.add("hidden");
    document.getElementById("cpTitle").textContent = "人物档案分析 · " + personA.name + " × " + personB.name;
    document.getElementById("cpNotice").classList.remove("hidden");
    document.getElementById("cpNotice").textContent = "这对组合不在经典 CP 资料库中，已根据双方个人档案（星座 / 八字 / MBTI / 性格经历）生成匹配分析。";
    document.getElementById("cpSource").textContent = pa.category + " · " + pa.field + "  ×  " + pb.category + " · " + pb.field;
    document.getElementById("cpNames").textContent = personA.name + " × " + personB.name;
    document.getElementById("cpType").textContent = personA.mbti + " × " + personB.mbti + " · 性格模型推测";
    document.getElementById("cpDesc").textContent = "根据双方档案：" + personA.name + "（" + personA.mbti + "）以「" + paTags + "」立身；" +
      personB.name + "（" + personB.mbti + "）以「" + pbTags + "」行事。两人的星座元素、五行能量与性格维度共同决定了这段关系的走向。";
    var allTags = pa.personality.slice(0, 3).concat(pb.personality.slice(0, 3));
    document.getElementById("cpTags").innerHTML = allTags.map(function (t) {
      return '<span class="tag">' + t + "</span>";
    }).join("");
    document.getElementById("cpTagline").textContent =
      result.overall >= 85 ? "双方档案高度同频，是彼此的能量补给站" :
      result.overall >= 72 ? "互补明显，磨合后会越来越顺" :
      result.overall >= 58 ? "存在张力，需要主动校准频道" : "课题较多，先学会尊重差异";
    CyberCharts.bars(document.getElementById("cpBars"), result.items);
    var wave = [];
    var v = result.overall;
    for (var i = 0; i < 7; i++) {
      v = Math.max(35, Math.min(99, v + Math.round(Math.sin(i * 1.3 + 2) * 8) + ((result.overall * 3 + i * 17) % 9) - 4));
      wave.push(v);
    }
    CyberCharts.sparkline(document.getElementById("cpSpark"), wave, { id: "cpProfileWave", label: "情感能量曲线", color: "#38e1ff" });
    var problemList = document.getElementById("cpProblems");
    problemList.innerHTML = "";
    result.problems.forEach(function (p, i) {
      var item = document.createElement("div");
      item.className = "problem-item";
      item.innerHTML = '<span class="problem-n">0' + (i + 1) + "</span><div><h5>" + p.title + '</h5><p>' + p.text + "</p></div>";
      problemList.appendChild(item);
    });
    var adviceList = document.getElementById("cpAdvice");
    adviceList.innerHTML = "";
    result.advice.forEach(function (a) {
      var item = document.createElement("div");
      item.className = "advice-item";
      item.innerHTML = "<p>" + a + "</p>";
      adviceList.appendChild(item);
    });
    document.getElementById("cpStyleTags").innerHTML = [pa.category, pb.category, personA.mbti, personB.mbti].map(function (t) {
      return '<span class="tag">' + t + "</span>";
    }).join("");
    animateCpScore(document.getElementById("cpScore"), document.getElementById("cpScoreRing"), result.overall);
    cpResult.classList.remove("hidden");
    cpResult.classList.add("fade-in");
    window.scrollTo({ top: 0, behavior: "smooth" });
    return true;
  }

  function switchMode(mode) {
    var isReal = mode === "real";
    modeReal.classList.toggle("is-active", isReal);
    modeCp.classList.toggle("is-active", !isReal);
    cpStep.classList.add("hidden");
    cpResult.classList.add("hidden");
    inputStep.classList.remove("hidden");
    resultStep.classList.add("hidden");
    if (!isReal) {
      inputStep.classList.add("hidden");
      resultStep.classList.add("hidden");
      cpStep.classList.remove("hidden");
    }
  }

  function runScanner(callback) {
    scanner.classList.remove("hidden");
    scanPercent.textContent = "0%";
    CyberAudio.scan();
    var start = Date.now();
    var duration = 2200;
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
    var use = {
      zodiac: document.getElementById("useZodiac").checked,
      bazi: document.getElementById("useBazi").checked,
      mbti: document.getElementById("useMbti").checked
    };
    if (!use.zodiac && !use.bazi && !use.mbti) {
      document.getElementById("dimHint").textContent = "至少选择一个分析维度。";
      return;
    }
    document.getElementById("dimHint").textContent = "";
    var personA = readPerson("a");
    var personB = readPerson("b");
    if (!personA || !personB) {
      CyberAudio.pick();
      document.getElementById("dimHint").textContent = !personA && !personB
        ? "两位人物均未被资料库收录，请至少为一方填写出生日期。"
        : !personA
          ? "「第一人」未被资料库收录，请填写其出生日期。"
          : "「第二人」未被资料库收录，请填写其出生日期。";
      return;
    }
    busy = true;
    inputStep.classList.add("hidden");
    runScanner(function () {
      var result = computeMatch(personA, personB, use);
      renderResult(personA, personB, result);
      resultStep.classList.remove("hidden");
      resultStep.classList.add("fade-in");
      busy = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  againBtn.addEventListener("click", function () {
    inputStep.classList.remove("hidden");
    resultStep.classList.add("hidden");
    document.getElementById("scoreRing").style.strokeDashoffset = ringLength(100);
  });

  modeReal.addEventListener("click", function () { switchMode("real"); });
  modeCp.addEventListener("click", function () { switchMode("cp"); });

  cpForm.addEventListener("submit", function (event) {
    event.preventDefault();
    if (busy) return;
    var a = cpA.value.trim();
    var b = cpB.value.trim();
    if (!a || !b) {
      CyberAudio.pick();
      (a ? cpB : cpA).focus();
      return;
    }
    busy = true;
    cpStep.classList.add("hidden");
    runScanner(function () {
      var found = searchCp(a, b);
      if (found) {
        renderCpResult(a, b, found);
      } else if (renderProfileCpResult(a, b)) {
        // 已根据双方个人档案生成分析
      } else {
        showCpNotFound(a, b);
      }
      busy = false;
    });
  });

  cpAgainBtn.addEventListener("click", function () {
    cpResult.classList.add("hidden");
    cpStep.classList.remove("hidden");
    cpA.value = "";
    cpB.value = "";
  });

  var sampleChips = document.querySelectorAll(".sample-chip");
  for (var si = 0; si < sampleChips.length; si++) {
    sampleChips[si].addEventListener("click", function () {
      cpA.value = this.getAttribute("data-a");
      cpB.value = this.getAttribute("data-b");
      CyberAudio.pick();
    });
  }
})();
