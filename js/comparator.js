/* ============================================
   Comparativa — ejecuta todos los algoritmos
   ============================================ */

(function () {
  const ALGOS = ['bubble', 'tree', 'tim'];
  const NAMES = {
    bubble: 'Burbuja',
    tree: 'Árbol',
    tim: 'Tim',
  };
  const COLORS = {
    bubble: '#EF4444',
    tree: '#22C55E',
    tim: '#06B6D4',
  };

  let chart = null;

  function makeData(n) {
    const a = [];
    for (let i = 0; i < n; i++) a.push(Math.floor(Math.random() * 1000) + 1);
    return a;
  }

  function runOne(algo, arr) {
    const t0 = performance.now();
    const gen = window.Algorithms[algo](arr, true);
    let result;
    while (true) {
      const r = gen.next();
      if (r.done) { result = r.value; break; }
    }
    return { ms: performance.now() - t0, sorted: result };
  }

  async function runAll() {
    const size = parseInt(document.getElementById('cmpSize').value);
    const data = makeData(size);

    const progress = document.getElementById('cmpProgress');
    const bar = document.getElementById('cmpProgressBar');
    progress.classList.add('active');

    const btn = document.getElementById('btnCompare');
    btn.disabled = true;

    const results = {};
    for (let i = 0; i < ALGOS.length; i++) {
      const algo = ALGOS[i];
      bar.style.width = ((i / ALGOS.length) * 100) + '%';
      // cede el hilo para que la UI actualice
      await new Promise(r => setTimeout(r, 30));
      const r = runOne(algo, data.slice());
      results[algo] = r.ms;
    }
    bar.style.width = '100%';

    setTimeout(() => {
      progress.classList.remove('active');
      bar.style.width = '0%';
      btn.disabled = false;
      updateChart(results);
    }, 400);
  }

  function updateChart(results) {
    const ctx = document.getElementById('cmpChart');
    if (!ctx) return;

    const labels = ALGOS.map(a => NAMES[a]);
    const data = ALGOS.map(a => Number(results[a].toFixed(3)));
    const colors = ALGOS.map(a => COLORS[a]);

    if (chart) {
      chart.data.labels = labels;
      chart.data.datasets[0].data = data;
      chart.data.datasets[0].backgroundColor = colors;
      chart.update();
      return;
    }

    chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Tiempo (ms)',
          data,
          backgroundColor: colors,
          borderColor: colors,
          borderWidth: 2,
          borderRadius: 8,
          maxBarThickness: 60,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
          duration: 1100,
          easing: 'easeOutQuart',
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(20,8,6,0.95)',
            borderColor: '#FFA11A',
            borderWidth: 1,
            titleColor: '#FFE89C',
            bodyColor: '#F5E9D9',
            padding: 12,
            cornerRadius: 8,
            callbacks: {
              label: (ctx) => ` ${ctx.parsed.y.toFixed(3)} ms`,
            },
          },
        },
        scales: {
          x: {
            ticks: { color: '#C8B89E', font: { family: 'Orbitron', size: 12 } },
            grid: { display: false },
          },
          y: {
            beginAtZero: true,
            ticks: {
              color: '#8A7560',
              font: { family: 'JetBrains Mono', size: 11 },
              callback: (v) => v + ' ms',
            },
            grid: { color: 'rgba(255,161,26,0.08)' },
          },
        },
      },
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const cmpSize = document.getElementById('cmpSize');
    const cmpSizeVal = document.getElementById('cmpSizeValue');
    if (cmpSize && cmpSizeVal) {
      cmpSize.addEventListener('input', () => {
        cmpSizeVal.textContent = cmpSize.value;
      });
    }
    const btn = document.getElementById('btnCompare');
    if (btn) btn.addEventListener('click', runAll);

    // gráfico inicial con valores placeholder para que se vea desde el inicio
    updateChart({
      bubble: 12.4, tree: 1.1, tim: 0.9,
    });
  });
})();
