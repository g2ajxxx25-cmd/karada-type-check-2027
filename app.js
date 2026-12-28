"use strict";
(() => {
  const types = window.BODY_TYPES;
  const questions = Array.from({length: 5}, (_, n) => types.map(type => ({type: type.id, text: type.questions[n]}))).flat();
  const answers = Array(questions.length).fill(null);
  let current = 0;
  let tieChoice = null;
  const area = document.getElementById("question-area");
  const back = document.getElementById("back");
  function scores() {
    return types.map(type => ({...type, score: questions.reduce((sum, question, i) => sum + (question.type === type.id && answers[i] === true ? 1 : 0), 0)}));
  }
  function focusHeading() { area.querySelector("h1").focus(); }
  function render() {
    const answered = answers.filter(value => value !== null).length;
    document.getElementById("progress-text").textContent = `${answered} / 20 回答`;
    document.getElementById("progress-fill").style.width = `${answered / 20 * 100}%`;
    document.querySelector("[role=progressbar]").setAttribute("aria-valuenow", answered);
    back.disabled = current === 0;
    if (current < questions.length) {
      const question = questions[current];
      area.innerHTML = `<p class="question-number">QUESTION <span>${String(current + 1).padStart(2,"0")}</span></p><h1 class="question-title" tabindex="-1">${question.text}</h1><p class="question-hint">普段のあなたに、当てはまりますか？</p><div class="answer-options"><button class="answer" data-answer="yes" aria-pressed="${answers[current] === true}"><span class="answer-symbol">○</span><span>はい<small>当てはまる</small></span><span class="answer-arrow" aria-hidden="true">→</span></button><button class="answer" data-answer="no" aria-pressed="${answers[current] === false}"><span class="answer-symbol">−</span><span>いいえ<small>当てはまらない</small></span><span class="answer-arrow" aria-hidden="true">→</span></button></div><p class="question-footnote">迷ったら、より近いと感じる方を選んでください。</p>`;
      area.querySelectorAll("[data-answer]").forEach(button => button.addEventListener("click", () => {
        answers[current] = button.dataset.answer === "yes";
        tieChoice = null;
        current++;
        render();
      }));
    } else {
      const ranked = scores();
      const max = Math.max(...ranked.map(type => type.score));
      const tied = ranked.filter(type => type.score === max);
      const needsTie = max > 0 && tied.length > 1;
      area.innerHTML = `<p class="complete-mark" aria-hidden="true">✓</p><p class="eyebrow">${needsTie ? "ONE MORE CHECK" : "ALL QUESTIONS COMPLETED"}</p><h1 class="complete-title" tabindex="-1">${needsTie ? "今の自分に、<br>いちばん近いものは？" : "おつかれさまでした。<br>自分を知る準備ができました。"}</h1><p class="completion-copy">${needsTie ? "最後に、今いちばん気になることを選んでください。" : max === 0 ? "今回は当てはまる項目がありませんでした。<br>回答を見直すことができます。" : "20問の回答が完了しました。<br>結果はLINEで、イラスト付きの画像でお届けします。"}</p>${needsTie ? `<fieldset class="tie-options"><legend class="sr-only">今いちばん気になること</legend>${tied.map(type => `<label class="tie-option"><input type="radio" name="tie" value="${type.id}" ${tieChoice === type.id ? "checked" : ""}><span>${type.tie}</span></label>`).join("")}</fieldset>` : ""}<button class="primary result-button" id="show-result" ${needsTie && !tieChoice ? "disabled" : ""}>${max === 0 ? "回答を見直す" : "結果をLINEで受け取る"} <span aria-hidden="true">→</span></button><p class="receive-status" role="status" id="receive-status"></p>`;
      area.querySelectorAll("input[name=tie]").forEach(input => input.addEventListener("change", () => {
        tieChoice = input.value;
        updateReceiveButton();
      }));
      function updateReceiveButton() {
        const chosen = needsTie ? tieChoice : tied[0].id;
        const waitingForChoice = needsTie && !tieChoice;
        const url = waitingForChoice || max === 0 ? null : window.getUtageResultUrl(chosen);
        document.getElementById("show-result").disabled = waitingForChoice || (max > 0 && !url);
        document.getElementById("receive-status").textContent = !waitingForChoice && max > 0 && !url ? "現在、結果のお届けを準備しています。" : "";
      }
      updateReceiveButton();
      document.getElementById("show-result").addEventListener("click", () => {
        if (answers.some(answer => answer === null) || (needsTie && !tied.some(type => type.id === tieChoice))) return;
        if (max === 0) { current = 0; render(); return; }
        const id = needsTie ? tieChoice : tied[0].id;
        const url = window.getUtageResultUrl(id);
        if (url) window.location.assign(url);
      });
    }
    focusHeading();
  }
  document.getElementById("start").addEventListener("click", () => {
    document.getElementById("intro").hidden = true;
    document.getElementById("quiz").hidden = false;
    render();
    window.scrollTo(0, 0);
  });
  back.addEventListener("click", () => { if (current > 0) { current--; tieChoice = null; render(); } });
})();
