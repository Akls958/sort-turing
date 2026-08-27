/* ============================================
   Visualizador de ordenamiento (Canvas)
   ============================================ */

(function () {
  const canvas = document.getElementById('viz-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const COLORS = {
    idle: '#3B82F6',
    compare: '#FACC15',
    swap: '#EF4444',
    sorted: '#22C55E',
    pivot: '#A855F7',
  };

  let state = {
    array: [],
    highlights: new Set(),
    sorted: new Set(),
    pivots: new Set(),
    highlightsType: 'idle',
    highlightTimer: 0,
  };

  let dpr = window.devicePixelRatio || 1;
  let cssW = 0, cssH = 0;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    cssW = rect.width;
    cssH = rect.height;
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function setArray(arr) {
    state.array = arr.slice();
    state.highlights.clear();
    state.sorted.clear();
    state.pivots.clear();
    draw();
  }

  function applyStep(step) {
    state.array = step.array;
    state.highlights.clear();
    state.sorted.clear();
    state.pivots.clear();
    if (step.indices) {
      step.indices.forEach(i => state.highlights.add(i));
    }
    if (step.type === 'sorted' && typeof step.index === 'number') {
      state.sorted.add(step.index);
    }
    if (step.type === 'done') {
      for (let i = 0; i < state.array.length; i++) state.sorted.add(i);
    }
    state.highlightsType = step.type;
    draw();
  }

  function colorFor(i) {
    if (state.sorted.has(i)) return COLORS.sorted;
    if (state.pivots.has(i)) return COLORS.pivot;
    if (state.highlights.has(i)) {
      if (state.highlightsType === 'swap') return COLORS.swap;
      if (state.highlightsType === 'pivot') return COLORS.pivot;
      if (state.highlightsType === 'compare') return COLORS.compare;
      return COLORS.compare;
    }
    return COLORS.idle;
  }

  function draw() {
    ctx.clearRect(0, 0, cssW, cssH);

    const arr = state.array;
    const n = arr.length;
    if (n === 0) return;

    const max = Math.max(...arr, 1);
    const padding = 14;
    const usableW = cssW - padding * 2;
    const usableH = cssH - padding * 2;
    const barW = Math.max(1, usableW / n - 1);

    for (let i = 0; i < n; i++) {
      const v = arr[i];
      const h = Math.max(2, (v / max) * usableH);
      const x = padding + i * (usableW / n);
      const y = padding + usableH - h;

      const c = colorFor(i);

      // glow
      ctx.shadowColor = c;
      ctx.shadowBlur = state.highlights.has(i) || state.sorted.has(i) ? 14 : 4;

      // cuerpo de la barra con gradiente
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, c);
      grad.addColorStop(1, shade(c, -30));

      ctx.fillStyle = grad;
      roundRect(ctx, x, y, barW, h, Math.min(3, barW / 2));
      ctx.fill();

      ctx.shadowBlur = 0;

      // etiqueta del valor cuando hay pocas barras
      if (n <= 30 && barW > 14) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.font = '500 10px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(v, x + barW / 2, y - 4);
      }
    }
  }

  function shade(hex, amount) {
    const c = hex.replace('#', '');
    const num = parseInt(c, 16);
    let r = (num >> 16) + amount;
    let g = ((num >> 8) & 0xff) + amount;
    let b = (num & 0xff) + amount;
    r = Math.max(0, Math.min(255, r));
    g = Math.max(0, Math.min(255, g));
    b = Math.max(0, Math.min(255, b));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
  }

  function roundRect(ctx, x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  window.Visualizer = {
    init() {
      window.addEventListener('resize', resize);
      resize();
    },
    setArray,
    applyStep,
    draw,
    randomize(n = 40) {
      const a = [];
      for (let i = 0; i < n; i++) a.push(Math.floor(Math.random() * 100) + 5);
      setArray(a);
      return a;
    },
    reset() {
      state.highlights.clear();
      state.sorted.clear();
      state.pivots.clear();
      draw();
    },
    getArray() { return state.array.slice(); },
  };
})();
