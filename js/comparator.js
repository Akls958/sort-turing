/* ============================================
   Comparativa experimental
   Usa datos reales del navegador. No muestra
   valores de ejemplo como si fueran mediciones.
   ============================================ */

(function () {
  const ALGOS = ['bubble', 'tree', 'tim'];
  const NAMES = { bubble: 'Burbuja', tree: 'Árbol', tim: 'Tim Sort' };
  const COLORS = { bubble: '#EF4444', tree: '#22C55E', tim: '#06B6D4' };
  const REPETITIONS = 7;
  let chart = null;

  const $ = id => document.getElementById(id);

  function makeData(n) {
    const data = [];
    let seed = 20260827;
    // PRNG determinista: todos los algoritmos reciben exactamente los mismos datos.
    for (let i = 0; i < n; i++) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      data.push((seed % 100000) + 1);
    }
    return data;
  }

  function runOne(algo, input) {
    const started = performance.now();
    const generator = window.Algorithms[algo](input.slice(), true);
    let lastStep = null;
    let result = null;

    while (true) {
      const next = generator.next();
      if (next.done) {
        result = next.value || (lastStep && lastStep.array) || [];
        break;
      }
      if (next.value) lastStep = next.value;
    }

    return {
      time: performance.now() - started,
      comparisons: lastStep ? lastStep.comparisons : 0,
      swaps: lastStep ? lastStep.swaps : 0,
      sorted: isSorted(result, true),
    };
  }

  function isSorted(arr, ascending) {
    for (let i = 1; i < arr.length; i++) {
      if (ascending ? arr[i - 1] > arr[i] : arr[i - 1] < arr[i]) return false;
    }
    return true;
  }

  function summarize(samples) {
    const times = samples.map(sample => sample.time);
    const mean = times.reduce((sum, value) => sum + value, 0) / times.length;
    const variance = times.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / times.length;
    return {
      mean,
      min: Math.min(...times),
      max: Math.max(...times),
      std: Math.sqrt(variance),
      comparisons: samples.reduce((sum, sample) => sum + sample.comparisons, 0) / samples.length,
      swaps: samples.reduce((sum, sample) => sum + sample.swaps, 0) / samples.length,
      valid: samples.every(sample => sample.sorted),
    };
  }

  async function runAll() {
    const size = parseInt($('cmpSize').value, 10);
    const data = makeData(size);
    const results = {};
    const progress = $('cmpProgress');
    const bar = $('cmpProgressBar');
    const button = $('btnCompare');

    progress.classList.add('active');
    button.disabled = true;

    for (let i = 0; i < ALGOS.length; i++) {
      const algo = ALGOS[i];
      const samples = [];
      // Calentamiento separado: reduce el efecto de la primera ejecución del motor.
      runOne(algo, data);
      for (let repetition = 0; repetition < REPETITIONS; repetition++) {
        samples.push(runOne(algo, data));
        await new Promise(resolve => setTimeout(resolve, 0));
      }
      results[algo] = summarize(samples);
      bar.style.width = (((i + 1) / ALGOS.length) * 100) + '%';
    }

    updateChart(results);
    updateBenchmark(results, size);
    progress.classList.remove('active');
    bar.style.width = '0%';
    button.disabled = false;
  }

  function formatMs(value) {
    return value < 0.01 ? '<0.01' : value.toFixed(2);
  }

  function formatCount(value) {
    return Math.round(value).toLocaleString('es-PE');
  }

  function updateBenchmark(results, size) {
    const body = $('benchmarkBody');
    const status = $('benchmarkStatus');
    if (!body || !status) return;

    body.innerHTML = ALGOS.map(algo => {
      const r = results[algo];
      return `<tr>
        <td>${NAMES[algo]}</td>
        <td>${formatMs(r.mean)} ms</td>
        <td>${formatMs(r.min)} ms</td>
        <td>${formatMs(r.max)} ms</td>
        <td>${formatMs(r.std)} ms</td>
        <td>${formatCount(r.comparisons)}</td>
      </tr>`;
    }).join('');
    status.textContent = `n = ${size.toLocaleString('es-PE')} · k = ${REPETITIONS} ejecuciones`;
  }

  function updateChart(results) {
    const canvas = $('cmpChart');
    const empty = $('chartEmpty');
    if (!canvas || typeof Chart === 'undefined') return;
    if (empty) empty.hidden = true;

    const labels = ALGOS.map(algo => NAMES[algo]);
    const values = ALGOS.map(algo => Number(results[algo].mean.toFixed(4)));
    const colors = ALGOS.map(algo => COLORS[algo]);

    if (!chart) {
      chart = new Chart(canvas, {
        type: 'bar',
        data: { labels, datasets: [{ label: 'Media (ms)', data: values, backgroundColor: colors, borderColor: colors, borderWidth: 2, borderRadius: 8, maxBarThickness: 80 }] },
        options: chartOptions(),
      });
    } else {
      chart.data.labels = labels;
      chart.data.datasets[0].data = values;
      chart.data.datasets[0].backgroundColor = colors;
      chart.data.datasets[0].borderColor = colors;
      chart.update();
    }
  }

  function chartOptions() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 900, easing: 'easeOutQuart' },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(20,8,6,0.95)',
          borderColor: '#FFA11A',
          borderWidth: 1,
          titleColor: '#FFE89C',
          bodyColor: '#F5E9D9',
          padding: 12,
          callbacks: { label: context => ` Media: ${context.parsed.y.toFixed(2)} ms` },
        },
      },
      scales: {
        x: { ticks: { color: '#C8B89E', font: { family: 'Space Mono', size: 12 } }, grid: { display: false } },
        y: { beginAtZero: true, ticks: { color: '#8A7560', font: { family: 'Space Mono', size: 11 }, callback: value => value + ' ms' }, grid: { color: 'rgba(255,161,26,0.08)' } },
      },
    };
  }

  function runCorrectnessTests() {
    const cases = [
      [],
      [42],
      [1, 2, 3, 4, 5],
      [5, 4, 3, 2, 1],
      [7, 3, 7, 1, 3, 9, 1],
      [18, 2, 41, 7, 13, 5, 29, 11],
    ];
    const results = {};
    let total = 0;
    let passed = 0;

    ALGOS.forEach(algo => {
      results[algo] = true;
      cases.forEach(input => {
        [true, false].forEach(ascending => {
          total++;
          const generator = window.Algorithms[algo](input, ascending);
          let final = [];
          while (true) {
            const next = generator.next();
            if (next.done) { final = next.value || []; break; }
          }
          const valid = isSorted(final, ascending) && final.length === input.length;
          results[algo] = results[algo] && valid;
          if (valid) passed++;
        });
      });
    });

    const status = $('testStatus');
    const list = $('validationList');
    if (status) {
      status.textContent = passed === total ? `${passed}/${total} correctas` : `${passed}/${total} correctas`;
      status.classList.toggle('pass', passed === total);
      status.classList.toggle('fail', passed !== total);
    }
    if (list) {
      list.innerHTML = ALGOS.map(algo => `<span class="validation-item ${results[algo] ? 'pass' : 'fail'}">${results[algo] ? '✓' : '×'} ${NAMES[algo]}</span>`).join('');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const cmpSize = $('cmpSize');
    const cmpSizeValue = $('cmpSizeValue');
    if (cmpSize && cmpSizeValue) {
      cmpSize.addEventListener('input', () => { cmpSizeValue.textContent = cmpSize.value; });
    }
    const button = $('btnCompare');
    if (button) button.addEventListener('click', runAll);
    const testButton = $('btnRunTests');
    if (testButton) testButton.addEventListener('click', runCorrectnessTests);
    runCorrectnessTests();
  });
})();
