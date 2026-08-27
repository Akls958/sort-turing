/* ============================================
   Tim Sort — visualizador didáctico
   FASE 1: ordenar cada RUN con insertion sort
   FASE 2: fusionar runs en pares (tournament)
   ============================================ */

(function () {
  const arrEl = document.getElementById('timArray');
  const bracketEl = document.getElementById('timBracket');
  const phaseLabel = document.getElementById('timPhaseLabel');
  if (!arrEl || !bracketEl || !phaseLabel) return;

  const RUN_COLORS = ['#FFA11A', '#06B6D4', '#A855F7', '#22C55E', '#F472B6', '#FBBF24', '#34D399', '#FB7185'];

  let array = [];
  let runs = [];           // [{ start, end, color }]
  let phase = 'sort-runs'; // sort-runs | merge | done
  let state = 'idle';
  let timer = null;
  let speedLevel = 3;
  let stepInfo = null;     // { runIdx, i, j } para sort-runs
  let mergeInfo = null;    // { level, pairs }

  function genArray(n = 12) {
    const a = [];
    for (let i = 0; i < n; i++) a.push(Math.floor(Math.random() * 90) + 10);
    return a;
  }

  function computeRuns(n) {
    const RUN = Math.max(3, Math.floor(n / 4));
    const runs = [];
    for (let s = 0; s < n; s += RUN) {
      runs.push({ start: s, end: Math.min(s + RUN - 1, n - 1), color: RUN_COLORS[runs.length % RUN_COLORS.length] });
    }
    return runs;
  }

  function renderArray(highlights = {}) {
    arrEl.innerHTML = '';
    runs.forEach((run, idx) => {
      const runEl = document.createElement('div');
      runEl.className = 'tim-run';
      runEl.style.setProperty('--run-color', run.color);
      runEl.dataset.run = idx;

      if (highlights.mergingRun === idx) runEl.classList.add('merging');
      if (highlights.mergedRun === idx) runEl.classList.add('merged');

      const label = document.createElement('div');
      label.className = 'tim-run-label';
      label.textContent = 'RUN ' + (idx + 1);
      runEl.appendChild(label);

      for (let i = run.start; i <= run.end; i++) {
        const c = document.createElement('div');
        c.className = 'tim-cell';
        c.textContent = array[i];
        if (highlights.compare && highlights.compare.includes(i)) c.classList.add('compare');
        if (highlights.move && highlights.move.includes(i)) c.classList.add('move');
        runEl.appendChild(c);
      }
      arrEl.appendChild(runEl);
    });
  }

  function renderBracket() {
    if (phase === 'done') {
      bracketEl.innerHTML = `<div class="tim-bracket-line"><span class="ok">▸ TORNEO COMPLETO</span> · array ordenado en ${runs.length} runs → 1 run final</div>`;
      return;
    }
    if (phase === 'sort-runs') {
      const idx = stepInfo ? stepInfo.runIdx : 0;
      bracketEl.innerHTML = `
        <div class="tim-bracket-line"><span class="working">▸ FASE 1</span> · Ordenando RUN ${idx + 1} de ${runs.length} con insertion sort</div>
        <div class="tim-bracket-line"><span class="pending">○ FASE 2</span> · Fusión de runs pendiente</div>
      `;
    } else if (phase === 'merge') {
      const total = mergeInfo.totalMerges;
      const done = mergeInfo.done;
      bracketEl.innerHTML = `
        <div class="tim-bracket-line"><span class="ok">✓ FASE 1</span> · Runs ordenadas</div>
        <div class="tim-bracket-line"><span class="working">▸ FASE 2</span> · Merge ${done + 1} de ${total} (nivel ${mergeInfo.level})</div>
        <div class="tim-bracket-line"><span class="pending">○ Bracket:</span> ${runs.length} runs → ${Math.ceil(runs.length / 2)} → ${Math.ceil(runs.length / 4)} → 1</div>
      `;
    }
  }

  function setPhaseLabel() {
    if (phase === 'sort-runs') phaseLabel.textContent = 'FASE 1 · INSERTION EN RUNS';
    else if (phase === 'merge') phaseLabel.textContent = 'FASE 2 · FUSIÓN TORNEO';
    else phaseLabel.textContent = 'COMPLETO';
  }

  function shuffle() {
    reset(genArray());
  }

  function reset(arr) {
    if (timer) clearTimeout(timer);
    timer = null;
    state = 'idle';
    phase = 'sort-runs';
    array = (arr || genArray()).slice();
    runs = computeRuns(array.length);
    stepInfo = { runIdx: 0, i: 1 };
    mergeInfo = null;
    setPhaseLabel();
    renderArray();
    renderBracket();
  }

  // ============================================
  // Pasos
  // ============================================
  function nextSortRunStep() {
    // Insertion sort sobre el run actual
    const run = runs[stepInfo.runIdx];
    let i = stepInfo.i;
    if (i > run.end) {
      stepInfo.runIdx++;
      stepInfo.i = 1;
      if (stepInfo.runIdx >= runs.length) {
        // pasar a fase 2
        phase = 'merge';
        // construir pares de merge
        mergeInfo = {
          level: 1,
          done: 0,
          totalMerges: 0,
          workingRun: null,
        };
        // calcular total de merges en todo el torneo
        let count = 0;
        let nRuns = runs.length;
        while (nRuns > 1) {
          count += Math.floor(nRuns / 2);
          nRuns = Math.ceil(nRuns / 2);
        }
        mergeInfo.totalMerges = count;
        setPhaseLabel();
        renderBracket();
        return;
      }
      return;
    }
    let j = i;
    while (j > run.start) {
      if (array[j - 1] > array[j]) {
        [array[j - 1], array[j]] = [array[j], array[j - 1]];
        renderArray({ compare: [j - 1, j] });
        renderBracket();
        return; // mostrar el swap
      } else {
        break;
      }
    }
    stepInfo.i++;
    renderArray();
    renderBracket();
  }

  function nextMergeStep() {
    // Construir pares: i, i+1 (mismo nivel)
    if (!mergeInfo.pairs || mergeInfo.pairs.length === 0) {
      // calcular pares del nivel actual
      mergeInfo.pairs = [];
      let i = 0;
      while (i < runs.length) {
        if (i + 1 < runs.length) {
          mergeInfo.pairs.push({ a: i, b: i + 1 });
          i += 2;
        } else {
          // run sin par: pasa directo
          i++;
        }
      }
      mergeInfo.pairIdx = 0;
    }

    const pair = mergeInfo.pairs[mergeInfo.pairIdx];
    if (!pair) {
      // nivel completo: fusionar runs en un nivel nuevo
      const newRuns = [];
      for (let i = 0; i < runs.length; i += 2) {
        if (i + 1 < runs.length) {
          // fusionar pair
          const merged = mergeTwo(runs[i], runs[i + 1]);
          newRuns.push({
            start: 0, end: 0,
            color: '#22C55E',
            values: merged,
          });
        } else {
          newRuns.push({ ...runs[i], color: '#22C55E' });
        }
      }
      // reescribir el array con los valores fusionados
      let idx = 0;
      newRuns.forEach(r => {
        if (r.values) {
          r.values.forEach(v => { array[idx++] = v; });
        } else {
          for (let i = r.start; i <= r.end; i++) array[idx++] = array[i];
        }
      });
      runs = newRuns;
      mergeInfo.level++;
      mergeInfo.pairs = null;

      if (runs.length <= 1) {
        phase = 'done';
        state = 'done';
        setPhaseLabel();
        renderArray();
        renderBracket();
        return;
      }
      renderArray();
      renderBracket();
      return;
    }

    // ejecutar merge del par actual
    mergeInfo.done++;
    mergeInfo.pairIdx++;
    mergeInfo.workingPair = pair;
    renderArray({ mergingRun: pair.a, mergedRun: pair.b });
    renderBracket();
  }

  function mergeTwo(a, b) {
    // copia valores
    const A = [];
    const B = [];
    for (let i = a.start; i <= a.end; i++) A.push(array[i]);
    for (let i = b.start; i <= b.end; i++) B.push(array[i]);
    const merged = [];
    let i = 0, j = 0;
    while (i < A.length && j < B.length) {
      if (A[i] <= B[j]) merged.push(A[i++]);
      else merged.push(B[j++]);
    }
    while (i < A.length) merged.push(A[i++]);
    while (j < B.length) merged.push(B[j++]);
    return merged;
  }

  function delay() {
    return [800, 500, 320, 180, 80][speedLevel - 1] || 320;
  }

  function tick() {
    if (state !== 'playing') return;
    if (phase === 'sort-runs') nextSortRunStep();
    else if (phase === 'merge') nextMergeStep();
    if (state === 'playing') timer = setTimeout(tick, delay());
  }

  function play() {
    if (state === 'done') return;
    state = 'playing';
    timer = setTimeout(tick, delay());
  }

  function pause() {
    state = 'paused';
    if (timer) clearTimeout(timer);
    timer = null;
  }

  function step() {
    if (state === 'playing') pause();
    if (state === 'done') return;
    if (phase === 'sort-runs') nextSortRunStep();
    else if (phase === 'merge') nextMergeStep();
  }

  function setSpeed(level) { speedLevel = level; }

  function getPhaseLabel() {
    if (state === 'done') return 'COMPLETO';
    if (phase === 'sort-runs') return `FASE 1 · RUNS · ${Math.min(stepInfo.runIdx + 1, runs.length)}/${runs.length}`;
    if (phase === 'merge') return `FASE 2 · MERGE ${(mergeInfo.done || 0) + 1}/${mergeInfo.totalMerges}`;
    return 'IDLE';
  }

  reset(genArray());

  window.AlgoViz = window.AlgoViz || {};
  window.AlgoViz.tim = {
    name: 'tim',
    get phase() { return getPhaseLabel(); },
    get isPlaying() { return state === 'playing'; },
    play, pause, step, reset, shuffle, setSpeed,
  };
})();
