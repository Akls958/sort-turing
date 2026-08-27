/* ============================================
   Boot sequence — Cephalon Turing
   ============================================ */

(function () {
  const screen = document.getElementById('boot-screen');
  const log = document.getElementById('bootLog');
  const bar = document.getElementById('bootBar');
  const status = document.getElementById('bootStatus');
  const hud = document.getElementById('hudBar');

  if (!screen || !log || !bar || !status) {
    if (hud) hud.classList.add('in-view');
    return;
  }

  const LINES = [
    { text: '> Inicializando núcleo neural…', cls: 'dim', t: 220 },
    { text: '> Cargando módulo de cognición TURING-Δ', cls: '', t: 260 },
    { text: '> Verificando enlace con la matriz de datos', cls: 'dim', t: 240 },
    { text: '> [OK] Compiladores de algoritmos cargados', cls: 'ok', t: 300 },
    { text: '> [OK] Visualizador canvas inicializado', cls: 'ok', t: 280 },
    { text: '> [OK] Sistema de telemetría en línea', cls: 'ok', t: 260 },
    { text: '> Sincronizando reloj atómico', cls: 'dim', t: 200 },
    { text: '> [WARN] Detectado alto flujo de datos académicos', cls: 'warn', t: 320 },
    { text: '> Calibrando sensores hápticos…', cls: 'dim', t: 240 },
    { text: '> Enlace neural estable. Bienvenido, operador.', cls: 'ok', t: 360 },
  ];

  const STATUS = [
    'INICIALIZANDO NÚCLEO NEURAL…',
    'CARGANDO MÓDULOS DE PERCEPCIÓN…',
    'VERIFICANDO ENLACE CON LA MATRIZ…',
    'COMPILANDO ALGORITMOS…',
    'CALIBRANDO SENSORES…',
    'ENLACE NEURAL ESTABLE',
  ];

  let i = 0;
  let pct = 0;
  const TOTAL = LINES.reduce((s, l) => s + l.t, 0);
  let elapsed = 0;

  function appendLine(line) {
    if (!log) return;
    const span = document.createElement('span');
    span.className = line.cls;
    span.textContent = line.text;
    log.appendChild(span);
    log.scrollTop = log.scrollHeight;
  }

  function setStatus(text) {
    status.textContent = text;
  }

  function tick() {
    if (i >= LINES.length) {
      bar.style.width = '100%';
      setStatus('ENLACE NEURAL COMPLETO · ACCESO CONCEDIDO');
      finish();
      return;
    }
    const line = LINES[i];
    appendLine(line);
    setStatus(STATUS[i % STATUS.length]);
    pct = Math.min(100, (elapsed / TOTAL) * 100);
    bar.style.width = pct + '%';
    elapsed += line.t;
    i++;
    setTimeout(tick, line.t);
  }

  function finish() {
    setTimeout(() => {
      screen.classList.add('hide');
      if (hud) hud.classList.add('in-view');
      setTimeout(() => {
        screen.remove();
        document.body.classList.remove('booting');
      }, 800);
    }, 500);
  }

  // Bloquear scroll durante el boot
  document.body.classList.add('booting');
  if (document.body.classList.contains('booting')) {
    document.documentElement.style.overflow = 'hidden';
  }

  // Limpiar el overflow al terminar
  const origFinish = finish;
  finish = function () {
    document.documentElement.style.overflow = '';
    origFinish();
  };

  // Permitir saltar el boot con cualquier tecla o click
  function skip() {
    if (screen.classList.contains('hide')) return;
    while (i < LINES.length) {
      appendLine(LINES[i]);
      i++;
    }
    bar.style.width = '100%';
    setStatus('ACCESO CONCEDIDO');
    finish();
    document.removeEventListener('keydown', skip);
    document.removeEventListener('click', skip);
  }
  document.addEventListener('keydown', skip, { once: true });
  document.addEventListener('click', skip, { once: true });

  // Arrancar después de un breve delay
  setTimeout(tick, 250);
})();
