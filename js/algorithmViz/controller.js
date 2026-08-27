/* ============================================
   Controller — coordina el viz activo según tab
   ============================================ */

(function () {
  const playBtn = document.getElementById('vizPlay');
  const playLabel = document.getElementById('vizPlayLabel');
  const stepBtn = document.getElementById('vizStep');
  const resetBtn = document.getElementById('vizReset');
  const shuffleBtn = document.getElementById('vizShuffle');
  const speedInput = document.getElementById('vizSpeed');
  const phaseEl = document.getElementById('vizStagePhase');
  const nameEl = document.getElementById('vizStageName');

  let currentAlgo = 'bubble';

  function setActive(algo) {
    currentAlgo = algo;
    if (window.AlgoViz) {
      const v = window.AlgoViz[algo];
      if (v) {
        // resetear el viz al cambiar tab
        v.reset();
        v.setSpeed(parseInt(speedInput.value));
      }
    }
    document.querySelectorAll('.viz-pane').forEach(p => {
      p.classList.toggle('active', p.dataset.pane === algo);
    });
    const names = { bubble: 'bubble_sort', tree: 'tree_sort', tim: 'tim_sort' };
    if (nameEl) nameEl.textContent = names[algo] || algo;
    updatePhaseLabel();
    updatePlayButton();
  }

  function updatePhaseLabel() {
    if (!window.AlgoViz || !phaseEl) return;
    const v = window.AlgoViz[currentAlgo];
    if (v) phaseEl.textContent = v.phase.toUpperCase();
  }

  function updatePlayButton() {
    if (!window.AlgoViz || !playLabel) return;
    const v = window.AlgoViz[currentAlgo];
    if (v && v.isPlaying) {
      playLabel.textContent = 'Pausar';
    } else {
      playLabel.textContent = 'Reproducir';
    }
  }

  // Listeners
  if (playBtn) {
    playBtn.addEventListener('click', () => {
      const v = window.AlgoViz[currentAlgo];
      if (!v) return;
      if (v.isPlaying) {
        v.pause();
      } else {
        v.play();
      }
      updatePlayButton();
      updatePhaseLabel();
    });
  }

  if (stepBtn) {
    stepBtn.addEventListener('click', () => {
      const v = window.AlgoViz[currentAlgo];
      if (!v) return;
      v.step();
      updatePlayButton();
      updatePhaseLabel();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      const v = window.AlgoViz[currentAlgo];
      if (!v) return;
      v.reset();
      updatePlayButton();
      updatePhaseLabel();
    });
  }

  if (shuffleBtn) {
    shuffleBtn.addEventListener('click', () => {
      const v = window.AlgoViz[currentAlgo];
      if (!v) return;
      v.shuffle();
      updatePlayButton();
      updatePhaseLabel();
    });
  }

  if (speedInput) {
    speedInput.addEventListener('input', (e) => {
      const v = window.AlgoViz[currentAlgo];
      if (v) v.setSpeed(parseInt(e.target.value));
    });
  }

  // Tabs: cambiar viz
  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const algo = tab.dataset.algo;
      if (!algo) return;
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      setActive(algo);
    });
  });

  // Actualizar label de fase cada 500ms
  setInterval(updatePhaseLabel, 500);

  // Inicializar
  setActive('bubble');
})();
