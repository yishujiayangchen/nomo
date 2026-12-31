const NOMO_ENDINGS = (() => {
  let els = {};

  function init() {
    els.rank = document.getElementById('ending-rank');
    els.title = document.getElementById('ending-title');
    els.text = document.getElementById('ending-text');
    els.btnRestart = document.getElementById('btn-restart');
    els.btnRestart.addEventListener('click', restart);
  }

  function show(score) {
    let key = 'C';
    if (score === 3) key = 'A';
    else if (score === 2) key = 'B';

    const ending = NOMO_DATA.endings[key];

    els.rank.textContent = ending.rank;
    els.title.textContent = ending.title;
    els.text.innerHTML = '';

    ending.text.split('\n\n').forEach(par => {
      const p = document.createElement('p');
      p.textContent = par;
      els.text.appendChild(p);
    });

    NOMO_ENGINE.showScreen('ending');
  }

  function restart() {
    NOMO_ENGINE.reset();

    const dedQ = document.getElementById('ded-questions');
    if (dedQ) dedQ.innerHTML = '';

    const btnSubmit = document.getElementById('btn-submit');
    if (btnSubmit) btnSubmit.disabled = true;

    NOMO_ENGINE.showScreen('title');
  }

  return { init, show };
})();