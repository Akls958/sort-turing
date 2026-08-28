/* ============================================
   Controles interactivos
   ============================================ */

(function () {
  const ALGO_NAMES = {
    bubble: 'Burbuja',
    tree: 'Árbol',
    tim: 'Tim',
  };

  const speedToDelay = (speed) => {
    const map = { 1: 80, 2: 40, 3: 15, 4: 5, 5: 0 };
    return map[speed] !== undefined ? map[speed] : 15;
  };

  const speedLabel = (speed) => {
    const map = { 1: 'Muy lenta', 2: 'Lenta', 3: 'Normal', 4: 'Rápida', 5: 'Máxima' };
    return map[speed] !== undefined ? map[speed] : 'Normal';
  };

  const state = {
    algorithm: 'bubble',
    order: 'asc',
    size: 40,
    speed: 3,
    running: false,
    paused: false,
    abort: false,
    array: [],
    onFinishCb: null,
  };

  let currentGen = null;
  let timer = null;
  let startTs = 0;
  let elapsed = 0;

  const $ = (id) => document.getElementById(id);

  const els = {
    algorithm: $('algorithm'),
    size: $('size'),
    sizeValue: $('sizeValue'),
    speed: $('speed'),
    speedValue: $('speedValue'),
    btnStart: $('btnStart'),
    btnPause: $('btnPause'),
    btnReset: $('btnReset'),
    btnShuffle: $('btnShuffle'),
    vizAlgoName: $('vizAlgoName'),
    vizOrder: $('vizOrder'),
    mCompare: $('mCompare'),
    mSwap: $('mSwap'),
    mTime: $('mTime'),
    overlay: $('canvasOverlay'),
    turingStage: document.querySelector('.turing-mini-stage'),
  };

  function updateMetrics(step) {
    if (step && typeof step.comparisons === 'number') {
      els.mCompare.textContent = step.comparisons.toLocaleString();
    }
    if (step && typeof step.swaps === 'number') {
      els.mSwap.textContent = step.swaps.toLocaleString();
    }
    els.mTime.textContent = elapsed + ' ms';
  }

  function updateAlgoLabels() {
    els.vizAlgoName.textContent = ALGO_NAMES[state.algorithm] || state.algorithm;
    els.vizOrder.textContent = state.order === 'asc' ? 'Ascendente' : 'Descendente';
  }

  function setOverlay(show) {
    els.overlay.classList.toggle('hidden', !show);
  }

  function setTuringState(s) {
    if (!els.turingStage) return;
    els.turingStage.classList.remove('idle', 'processing', 'done');
    els.turingStage.classList.add(s);
  }

  function shuffle() {
    state.array = window.Visualizer.randomize(state.size);
    resetMetrics();
  }

  function resetMetrics() {
    els.mCompare.textContent = '0';
    els.mSwap.textContent = '0';
    els.mTime.textContent = '0 ms';
    elapsed = 0;
  }

  function start() {
    if (state.running) return;

    state.array = window.Visualizer.getArray();
    if (state.array.length !== state.size) {
      state.array = window.Visualizer.randomize(state.size);
    }

    const ascending = state.order === 'asc';
    const fn = window.Algorithms[state.algorithm];
    if (!fn) return;

    currentGen = fn(state.array, ascending);
    state.running = true;
    state.paused = false;
    state.abort = false;
    startTs = performance.now();
    elapsed = 0;
    resetMetrics();
    setOverlay(false);
    setTuringState('processing');
    updateAlgoLabels();

    els.btnStart.disabled = true;
    els.btnPause.disabled = false;
    els.btnPause.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg> Pausar';

    scheduleNext();
  }

  function pauseToggle() {
    if (!state.running) return;
    state.paused = !state.paused;
    if (state.paused) {
      els.btnPause.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M8 5v14l11-7z"/></svg> Reanudar';
      clearTimeout(timer);
      timer = null;
    } else {
      els.btnPause.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg> Pausar';
      scheduleNext();
    }
  }

  function scheduleNext() {
    if (state.paused || state.abort) return;
    const delay = speedToDelay(state.speed);
    timer = setTimeout(step, delay);
  }

  function step() {
    if (!currentGen) return;
    if (state.abort) return;

    let r;
    try {
      r = currentGen.next();
    } catch (e) {
      console.error(e);
      finish();
      return;
    }

    if (r.done || !r.value) {
      finish();
      return;
    }

    const stepVal = r.value;
    window.Visualizer.applyStep(stepVal);
    elapsed = Math.round(performance.now() - startTs);
    updateMetrics(stepVal);
    scheduleNext();
  }

  function finish() {
    state.running = false;
    state.paused = false;
    timer && clearTimeout(timer);
    timer = null;
    elapsed = Math.round(performance.now() - startTs);
    els.mTime.textContent = elapsed + ' ms';
    els.btnStart.disabled = false;
    els.btnPause.disabled = true;
    setTuringState('done');

    if (state.onFinishCb) {
      state.onFinishCb({
        algorithm: state.algorithm,
        array: window.Visualizer.getArray(),
        comparisons: parseInt(els.mCompare.textContent.replace(/\D/g, '')) || 0,
        swaps: parseInt(els.mSwap.textContent.replace(/\D/g, '')) || 0,
        time: elapsed,
      });
    }

    setTimeout(() => setTuringState('idle'), 2400);
  }

  function reset() {
    state.abort = true;
    timer && clearTimeout(timer);
    timer = null;
    state.running = false;
    state.paused = false;
    els.btnStart.disabled = false;
    els.btnPause.disabled = true;
    resetMetrics();
    setOverlay(true);
    setTuringState('idle');
    window.Visualizer.reset();
    window.Visualizer.randomize(state.size);
  }

  // Bindings
  els.algorithm.addEventListener('change', (e) => {
    state.algorithm = e.target.value;
    updateAlgoLabels();
    if (!state.running) {
      window.Visualizer.reset();
    }
  });

  els.size.addEventListener('input', (e) => {
    state.size = parseInt(e.target.value);
    els.sizeValue.textContent = state.size;
    if (!state.running) {
      window.Visualizer.randomize(state.size);
      resetMetrics();
    }
  });

  els.speed.addEventListener('input', (e) => {
    state.speed = parseInt(e.target.value);
    els.speedValue.textContent = speedLabel(state.speed);
  });

  document.querySelectorAll('.toggle-group .toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.toggle-group .toggle').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-checked', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-checked', 'true');
      state.order = btn.dataset.order;
      updateAlgoLabels();
    });
  });

  els.btnStart.addEventListener('click', start);
  els.btnPause.addEventListener('click', pauseToggle);
  els.btnReset.addEventListener('click', reset);
  els.btnShuffle.addEventListener('click', () => {
    if (state.running) reset();
    shuffle();
  });

  // Init
  window.addEventListener('DOMContentLoaded', () => {
    updateAlgoLabels();
    els.speedValue.textContent = speedLabel(state.speed);
    window.Visualizer.randomize(state.size);
    resetMetrics();
  });

  window.Controls = {
    state,
    shuffle,
    reset,
    start,
  };
})();
