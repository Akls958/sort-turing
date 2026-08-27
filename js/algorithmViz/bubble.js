/* ============================================
   Bubble Sort — visualizador didáctico
   Cada "pasada" se renderiza como una fila.
   Animamos comparación e intercambio dentro
   de la pasada activa.
   ============================================ */

(function () {
  const board = document.getElementById('bubbleBoard');
  const strip = document.getElementById('bubblePassStrip');
  if (!board || !strip) return;

  const PASS_LIMIT = 8;

  let baseArray = [];
  let passes = [];     // [{ array, events: [{type, indices}] }]
  let currentPass = 0;
  let eventIdx = 0;
  let state = 'idle';  // idle | playing | paused | done
  let timer = null;
  let speedLevel = 3;

  function genArray(n = 9) {
    const a = [];
    for (let i = 0; i < n; i++) a.push(Math.floor(Math.random() * 90) + 10);
    return a;
  }

  // Construye todas las pasadas a partir del array
  function buildPasses(arr) {
    const a = arr.slice();
    const out = [];
    const n = a.length;

    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      const events = [];
      for (let j = 0; j < n - i - 1; j++) {
        events.push({ type: 'compare', indices: [j, j + 1] });
        if (a[j] > a[j + 1]) {
          [a[j], a[j + 1]] = [a[j + 1], a[j]];
          swapped = true;
          events.push({ type: 'swap', indices: [j, j + 1] });
        }
      }
      events.push({ type: 'sorted-tail', index: n - i - 1 });
      out.push({ array: a.slice(), events });
      if (!swapped) break;
    }
    return out;
  }

  function renderPasses() {
    board.innerHTML = '';
    passes.forEach((pass, idx) => {
      const row = document.createElement('div');
      row.className = 'bubble-pass';
      row.dataset.pass = idx;
      if (idx < currentPass) row.classList.add('done');
      if (idx === currentPass) row.classList.add('active');

      const label = document.createElement('div');
      label.className = 'pass-label';
      label.textContent = 'PASADA ' + idx;
      row.appendChild(label);

      const cells = document.createElement('div');
      cells.className = 'pass-cells';
      pass.array.forEach((v, j) => {
        const c = document.createElement('div');
        c.className = 'bubble-cell';
        c.dataset.passIdx = idx;
        c.dataset.cellIdx = j;
        c.textContent = v;
        // marcar las celdas que ya están ordenadas en el tail
        if (j >= pass.array.length - idx) c.classList.add('sorted');
        cells.appendChild(c);
      });
      row.appendChild(cells);
      board.appendChild(row);
    });
    renderActiveEvents();
    renderStrip();
  }

  function renderActiveEvents() {
    // limpiar highlights de la pasada activa
    const passRow = board.querySelector(`.bubble-pass[data-pass="${currentPass}"]`);
    if (!passRow) return;
    passRow.querySelectorAll('.bubble-cell').forEach(c => {
      c.classList.remove('compare', 'swap');
    });

    const pass = passes[currentPass];
    if (!pass) return;
    const ev = pass.events[eventIdx];
    if (!ev) return;

    const cells = passRow.querySelectorAll('.bubble-cell');
    if (ev.type === 'compare' || ev.type === 'swap') {
      ev.indices.forEach(i => {
        if (cells[i]) cells[i].classList.add(ev.type);
      });
    } else if (ev.type === 'sorted-tail') {
      const tailStart = ev.index;
      for (let i = tailStart; i < cells.length; i++) {
        cells[i].classList.add('sorted');
      }
    }
  }

  function renderStrip() {
    const total = passes.length;
    const pass = passes[currentPass];
    let html = '';

    if (state === 'done') {
      html = `<span class="ok">▸ COMPLETO</span> — ${total} pasada${total === 1 ? '' : 's'} ejecutadas. Array ordenado.`;
    } else if (pass) {
      const ev = pass.events[eventIdx];
      if (!ev) {
        html = `<span class="note">PASADA ${currentPass}</span> · sin eventos pendientes`;
      } else if (ev.type === 'compare') {
        html = `<span class="note">PASADA ${currentPass}</span> · comparando posiciones ${ev.indices[0]} ↔ ${ev.indices[1]}`;
      } else if (ev.type === 'swap') {
        html = `<span class="note">PASADA ${currentPass}</span> · <span style="color:#EF4444">intercambiando</span> posiciones ${ev.indices[0]} ↔ ${ev.indices[1]}`;
      } else if (ev.type === 'sorted-tail') {
        html = `<span class="note">PASADA ${currentPass}</span> · <span class="ok">elemento ${ev.index} fijado en posición final</span>`;
      }
    }

    strip.innerHTML = html;
  }

  function tick() {
    if (state !== 'playing') return;
    const pass = passes[currentPass];
    if (!pass) { stop(true); return; }
    eventIdx++;
    if (eventIdx >= pass.events.length) {
      currentPass++;
      eventIdx = 0;
      if (currentPass >= passes.length) {
        renderPasses();
        state = 'done';
        stop(false);
        return;
      }
    }
    renderPasses();
    timer = setTimeout(tick, delay());
  }

  function delay() {
    return [600, 380, 220, 120, 50][speedLevel - 1] || 220;
  }

  function play() {
    if (state === 'done') return;
    state = 'playing';
    if (eventIdx === 0 && currentPass === 0) renderPasses();
    timer = setTimeout(tick, delay());
  }

  function pause() {
    state = 'paused';
    if (timer) clearTimeout(timer);
    timer = null;
  }

  function stop(done) {
    if (timer) clearTimeout(timer);
    timer = null;
    state = done ? 'done' : 'paused';
  }

  function step() {
    if (state === 'playing') pause();
    const pass = passes[currentPass];
    if (!pass) { state = 'done'; renderStrip(); return; }
    eventIdx++;
    if (eventIdx >= pass.events.length) {
      currentPass++;
      eventIdx = 0;
      if (currentPass >= passes.length) { state = 'done'; }
    }
    renderPasses();
  }

  function reset(arr) {
    if (timer) clearTimeout(timer);
    timer = null;
    state = 'idle';
    currentPass = 0;
    eventIdx = 0;
    baseArray = arr || genArray();
    passes = buildPasses(baseArray).slice(0, PASS_LIMIT);
    renderPasses();
  }

  function shuffle() {
    reset(genArray());
  }

  function setSpeed(level) {
    speedLevel = level;
  }

  function getInfo() {
    return {
      name: 'bubble',
      phase: state === 'done' ? 'COMPLETO' :
             `PASADA ${currentPass + 1} / ${passes.length}`,
      isPlaying: state === 'playing',
      play, pause, step, reset, shuffle, setSpeed,
    };
  }

  // Inicializar al cargar
  reset(genArray());

  window.AlgoViz = window.AlgoViz || {};
  window.AlgoViz.bubble = getInfo();
})();
