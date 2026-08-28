/* ============================================
   Boot screen académico (corto y simple)
   ============================================ */

(function () {
  const screen = document.getElementById('boot-screen');
  const log = document.getElementById('bootLog');
  const bar = document.getElementById('bootBar');
  const status = document.getElementById('bootStatus');

  if (!screen || !log || !bar || !status) {
    document.documentElement.style.overflow = '';
    return;
  }

  const LINES = [
    '> Cargando módulos',
    '> Compilando algoritmos',
    '> Inicializando visualizador',
    '> Listo',
  ];

  let i = 0;

  function appendLine(text) {
    const span = document.createElement('span');
    span.textContent = text;
    log.appendChild(span);
    log.scrollTop = log.scrollHeight;
  }

  function tick() {
    if (i >= LINES.length) {
      bar.style.width = '100%';
      status.textContent = 'Listo';
      finish();
      return;
    }
    appendLine(LINES[i]);
    bar.style.width = ((i + 1) / LINES.length * 100) + '%';
    i++;
    setTimeout(tick, 400);
  }

  function finish() {
    setTimeout(() => {
      screen.classList.add('hide');
      document.documentElement.style.overflow = '';
      setTimeout(() => screen.remove(), 700);
    }, 400);
  }

  function skip() {
    while (i < LINES.length) {
      appendLine(LINES[i]);
      i++;
    }
    bar.style.width = '100%';
    status.textContent = 'Listo';
    finish();
    document.removeEventListener('keydown', skip);
    document.removeEventListener('click', skip);
  }

  document.documentElement.style.overflow = 'hidden';
  document.addEventListener('keydown', skip, { once: true });
  document.addEventListener('click', skip, { once: true });

  setTimeout(tick, 200);
})();
