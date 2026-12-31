const NOMO_DEDUCTION = (() => {
  let els = {};
  let questions = [];
  let answers = {};

  function init() {
    els.questions = document.getElementById('ded-questions');
    els.btnSubmit = document.getElementById('btn-submit');
    els.btnSubmit.addEventListener('click', submit);
  }

  function render() {
    questions = NOMO_DATA.deduction.questions;
    answers = {};
    els.questions.innerHTML = '';

    questions.forEach((q, qi) => {
      const card = document.createElement('div');
      card.className = 'question-card';
      card.innerHTML = `<div class="q-index">Q${qi + 1} / ${questions.length}</div><div class="q-text">${q.text}</div>`;

      const opts = document.createElement('div');
      opts.className = 'q-options';

      q.options.forEach(opt => {
        const label = document.createElement('label');
        label.className = 'q-option';

        const input = document.createElement('input');
        input.type = 'radio';
        input.name = `q-${q.id}`;
        input.value = opt.value;

        input.addEventListener('change', () => {
          answers[q.id] = opt.value;
          checkComplete();
        });

        const span = document.createElement('span');
        span.textContent = opt.text;

        label.appendChild(input);
        label.appendChild(span);
        opts.appendChild(label);
      });

      card.appendChild(opts);
      els.questions.appendChild(card);
    });

    els.btnSubmit.disabled = true;
  }

  function checkComplete() {
    const allAnswered = questions.every(q => answers[q.id] !== undefined);
    els.btnSubmit.disabled = !allAnswered;
  }

  function submit() {
    if (els.btnSubmit.disabled) return;

    let score = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.answer) score++;
    });

    const state = NOMO_ENGINE.getState();
    state.score = score;

    if (window.NOMO_ENDINGS) {
      NOMO_ENDINGS.show(score);
    }
  }

  return { init, render };
})();