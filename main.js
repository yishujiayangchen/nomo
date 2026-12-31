document.addEventListener('DOMContentLoaded', () => {
  NOMO_ENGINE.init();
  NOMO_DEDUCTION.init();
  NOMO_ENDINGS.init();

  document.getElementById('btn-start').addEventListener('click', () => {
    NOMO_ENGINE.startGame();
  });

  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');

      const target = tab.dataset.tab;
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('is-active'));

      const panel = document.getElementById('tab-' + target);
      if (panel) panel.classList.add('is-active');
    });
  });
});