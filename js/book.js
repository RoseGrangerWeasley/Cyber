(function () {
  var form = document.getElementById("askForm");
  var questionInput = document.getElementById("questionInput");
  var askBtn = document.getElementById("askBtn");
  var askAgainBtn = document.getElementById("askAgainBtn");
  var book = document.getElementById("book");
  var pageNumber = document.getElementById("pageNumber");
  var bookStatus = document.getElementById("bookStatus");
  var answerReveal = document.getElementById("answerReveal");
  var answerPage = document.getElementById("answerPage");
  var answerText = document.getElementById("answerText");
  var answerTag = document.getElementById("answerTag");
  var matrixPanel = document.getElementById("matrixPanel");
  var pageMatrix = document.getElementById("pageMatrix");
  var flipTimer = null;
  var busy = false;

  function classifyAnswer(answer) {
    if (/做|行动|出发|主动|说|开始|投资|庆祝|尝试|改变/.test(answer)) return "行动指引";
    if (/等|时机|稍安|时间|慢|耐心/.test(answer)) return "耐心等待";
    if (/是|否|应该|不要|别|必须/.test(answer)) return "明确判断";
    return "自我调整";
  }

  function renderMatrix(page) {
    pageMatrix.innerHTML = "";
    for (var i = 1; i <= 100; i++) {
      var cell = document.createElement("span");
      cell.className = "page-cell" + (i === page ? " is-hit" : "");
      cell.textContent = i;
      pageMatrix.appendChild(cell);
    }
  }

  function randomPage() {
    return String(Math.floor(Math.random() * 100) + 1).padStart(3, "0");
  }

  function resetBook() {
    book.classList.remove("is-open");
    answerReveal.classList.add("hidden");
    matrixPanel.classList.add("hidden");
    askAgainBtn.classList.add("hidden");
    questionInput.value = "";
    questionInput.disabled = false;
    bookStatus.textContent = "闭上眼，许下你的问题。";
    pageNumber.textContent = "001";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (busy) return;
    var question = questionInput.value.trim();
    if (!question) {
      CyberAudio.pick();
      questionInput.focus();
      bookStatus.textContent = "先写下你的问题，再翻开书页。";
      return;
    }

    busy = true;
    askBtn.disabled = true;
    questionInput.disabled = true;
    answerReveal.classList.add("hidden");
    askAgainBtn.classList.add("hidden");
    bookStatus.textContent = "书页翻动中…";
    book.classList.remove("is-open");
    void book.offsetWidth;
    book.classList.add("is-open");

    var finalPage = Math.floor(Math.random() * 100) + 1;
    var ticks = 0;
    flipTimer = setInterval(function () {
      ticks++;
      pageNumber.textContent = randomPage();
      CyberAudio.flip();
      if (ticks >= 10) {
        clearInterval(flipTimer);
        flipTimer = null;
        pageNumber.textContent = String(finalPage).padStart(3, "0");
        bookStatus.textContent = "书页已停在第 " + finalPage + " 页";
        setTimeout(function () {
          answerPage.textContent = "第 " + String(finalPage).padStart(3, "0") + " 页";
          answerText.textContent = BOOK_ANSWERS[finalPage - 1];
          answerTag.textContent = classifyAnswer(BOOK_ANSWERS[finalPage - 1]);
          answerReveal.classList.remove("hidden");
          answerReveal.classList.add("fade-in");
          renderMatrix(finalPage);
          matrixPanel.classList.remove("hidden");
          askAgainBtn.classList.remove("hidden");
          askBtn.disabled = false;
          busy = false;
          CyberAudio.reveal();
        }, 420);
      }
    }, 170);
  });

  askAgainBtn.addEventListener("click", resetBook);
})();
