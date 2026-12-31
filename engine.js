const NOMO_ENGINE = (() => {
  const state = {
    chapterIndex: 0,
    investigated: new Set(),
    clues: new Set(),
    queue: [],
    typing: false,
    currentTyping: null,
    allObjectsDone: false,
    deductionAnswers: {},
    score: 0,
    gameStarted: false
  };

  let els = {};

  function init() {
    els = {
      log: document.getElementById('log'),
      logWrap: document.getElementById('log-wrap'),
      objects: document.getElementById('objects'),
      clues: document.getElementById('clues'),
      clueCount: document.getElementById('clue-count'),
      btnNext: document.getElementById('btn-next'),
      hudLocation: document.getElementById('hud-location'),
      hudChapter: document.getElementById('hud-chapter')
    };

    els.logWrap.addEventListener('click', () => {
      if (state.typing && state.currentTyping) {
        finishCurrentTyping();
      }
    });

    els.btnNext.addEventListener('click', () => {
      if (els.btnNext.disabled) return;
      nextChapter();
    });
  }

  function showScreen(name) {
    ['title', 'game', 'deduction', 'ending'].forEach(s => {
      const el = document.getElementById('screen-' + s);
      if (el) el.classList.toggle('is-active', s === name);
    });
  }

  function reset() {
    state.chapterIndex = 0;
    state.investigated = new Set();
    state.clues = new Set();
    state.queue = [];
    state.typing = false;
    state.currentTyping = null;
    state.allObjectsDone = false;
    state.deductionAnswers = {};
    state.score = 0;
    state.gameStarted = false;

    if (els.log) els.log.innerHTML = '';
    if (els.objects) els.objects.innerHTML = '';
    if (els.clues) els.clues.innerHTML = '';
    if (els.clueCount) els.clueCount.textContent = '0';
    if (els.btnNext) {
      els.btnNext.disabled = true;
      els.btnNext.textContent = '继续';
    }

    const dedQ = document.getElementById('ded-questions');
    if (dedQ) dedQ.innerHTML = '';
    const btnSubmit = document.getElementById('btn-submit');
    if (btnSubmit) btnSubmit.disabled = true;
  }

  function startGame() {
    reset();
    state.gameStarted = true;
    showScreen('game');
    enterChapter(0);
  }

  function enterChapter(index) {
    const chapter = NOMO_DATA.chapters[index];
    if (!chapter) return;

    state.chapterIndex = index;
    state.investigated = new Set();
    state.allObjectsDone = false;
    state.queue = [];
    state.typing = false;
    state.currentTyping = null;

    if (els.log) els.log.innerHTML = '';
    if (els.btnNext) {
      els.btnNext.disabled = true;
      els.btnNext.textContent = '继续';
    }

    els.hudLocation.textContent = chapter.location;
    els.hudChapter.textContent = chapter.title;

    renderObjects();
    renderClues();

    if (chapter.intro) enqueue(chapter.intro);

    if (chapter.objects.length === 0) {
      state.allObjectsDone = true;
      checkChapterComplete();
    }
  }

  function renderObjects() {
    const chapter = NOMO_DATA.chapters[state.chapterIndex];
    els.objects.innerHTML = '';

    chapter.objects.forEach(obj => {
      const btn = document.createElement('button');
      btn.className = 'object-btn';
      btn.dataset.id = obj.id;
      btn.innerHTML = `<span class="obj-name">${obj.name}</span><span class="obj-state">未调查</span>`;

      if (state.investigated.has(obj.id)) {
        btn.classList.add('done');
        btn.querySelector('.obj-state').textContent = '已调查';
        btn.disabled = true;
      }

      btn.addEventListener('click', () => investigate(obj));
      els.objects.appendChild(btn);
    });
  }

  function investigate(obj) {
    if (state.investigated.has(obj.id)) return;

    state.investigated.add(obj.id);

    const btn = els.objects.querySelector(`[data-id="${obj.id}"]`);
    if (btn) {
      btn.classList.add('done');
      btn.querySelector('.obj-state').textContent = '已调查';
      btn.disabled = true;
    }

    if (obj.clueId && NOMO_DATA.clues[obj.clueId] && !state.clues.has(obj.clueId)) {
      state.clues.add(obj.clueId);
      renderClues();
    }

    enqueue(obj.desc);

    const chapter = NOMO_DATA.chapters[state.chapterIndex];
    if (state.investigated.size >= chapter.objects.length) {
      state.allObjectsDone = true;
      enqueue(chapter.outro);
    }
  }

  function enqueue(text) {
    if (!text) return;
    state.queue.push(text);
    if (!state.typing) {
      processQueue();
    }
  }

  function processQueue() {
    if (state.queue.length === 0) {
      state.typing = false;
      state.currentTyping = null;
      checkChapterComplete();
      return;
    }

    const text = state.queue.shift();
    state.typing = true;
    typeText(text);
  }

  function typeText(text) {
    const p = document.createElement('div');
    p.className = 'log-entry';
    els.log.appendChild(p);
    els.logWrap.scrollTop = els.logWrap.scrollHeight;

    let index = 0;
    const speed = 28;

    const timer = setInterval(() => {
      if (!state.currentTyping) {
        clearInterval(timer);
        return;
      }

      if (index < text.length) {
        p.textContent += text[index];
        index++;
        els.logWrap.scrollTop = els.logWrap.scrollHeight;

        if (index >= text.length) {
          clearInterval(timer);
          state.currentTyping = null;
          state.typing = false;
          processQueue();
        }
      } else {
        clearInterval(timer);
        state.currentTyping = null;
        state.typing = false;
        processQueue();
      }
    }, speed);

    state.currentTyping = { el: p, text, index: 0, timer };
  }

  function finishCurrentTyping() {
    if (!state.currentTyping) return;

    clearInterval(state.currentTyping.timer);
    state.currentTyping.el.textContent = state.currentTyping.text;
    state.currentTyping = null;
    state.typing = false;
    els.logWrap.scrollTop = els.logWrap.scrollHeight;
    processQueue();
  }

  function checkChapterComplete() {
    const chapter = NOMO_DATA.chapters[state.chapterIndex];
    if (!chapter) return;

    if (state.allObjectsDone && state.queue.length === 0 && !state.typing) {
      els.btnNext.disabled = false;
      if (state.chapterIndex === NOMO_DATA.chapters.length - 1) {
        els.btnNext.textContent = '进入最终判断';
      } else {
        els.btnNext.textContent = '继续';
      }
    }
  }

  function nextChapter() {
    if (state.chapterIndex < NOMO_DATA.chapters.length - 1) {
      enterChapter(state.chapterIndex + 1);
    } else {
      showScreen('deduction');
      if (window.NOMO_DEDUCTION) {
        NOMO_DEDUCTION.render();
      }
    }
  }

  function renderClues() {
    els.clues.innerHTML = '';

    state.clues.forEach(id => {
      const clue = NOMO_DATA.clues[id];
      if (!clue) return;

      const div = document.createElement('div');
      div.className = 'clue-item';
      div.innerHTML = `<div class="clue-name">${clue.name}</div><div class="clue-text">${clue.text}</div>`;
      els.clues.appendChild(div);
    });

    els.clueCount.textContent = state.clues.size;
  }

  function getState() {
    return state;
  }

  return {
    init,
    startGame,
    reset,
    showScreen,
    getState,
    renderClues,
    enterChapter,
    nextChapter,
    finishCurrentTyping
  };
})();