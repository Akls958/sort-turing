/* ============================================
   Main — inicialización global
   ============================================ */

(function () {
  // Cursor personalizado
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  let mx = 0, my = 0;
  let rx = 0, ry = 0;

  if (dot && ring && window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });

    function ringLoop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(ringLoop);
    }
    ringLoop();

    document.querySelectorAll('a, button, .toggle, .tab, select, input[type="range"]').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
    });
  }

  // Navbar scrolled
  const nav = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  });

  // Año
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Scroll cue: fade al hacer scroll y reaparece al volver al inicio
  const scrollCue = document.querySelector('.scroll-cue');
  if (scrollCue) {
    const updateCue = () => scrollCue.classList.toggle('faded', window.scrollY > 32);
    updateCue();
    window.addEventListener('scroll', updateCue, { passive: true });
  }

  // Bump animation en métricas cuando cambian
  document.querySelectorAll('.metric strong').forEach(el => {
    const obs = new MutationObserver(() => {
      el.classList.add('bump');
      setTimeout(() => el.classList.remove('bump'), 200);
    });
    obs.observe(el, { childList: true, characterData: true, subtree: true });
  });

  // Init visualizer
  if (window.Visualizer) window.Visualizer.init();

  // ============================================
  // Cephalon 3D: pupilas siguen el cursor
  // ============================================
  const turingStage = document.querySelector('.turing-mini-stage, .turing-stage-mini');
  if (turingStage) {
    const svg = turingStage.querySelector('.turing-svg, .turing-svg-mini');
    const pupilL = svg && svg.querySelector('.ceph-pupil-l');
    const pupilR = svg && svg.querySelector('.ceph-pupil-r');
    if (pupilL && pupilR && svg) {
      const isLarge = svg.classList.contains('turing-svg');
      const eyeL = { x: isLarge ? 110 : 80, y: isLarge ? 110 : 92, maxOffset: isLarge ? 2.6 : 1.6 };
      const eyeR = { x: isLarge ? 132 : 120, y: isLarge ? 110 : 92, maxOffset: isLarge ? 2.6 : 1.6 };

      function updatePupils(mx, my) {
        const rect = svg.getBoundingClientRect();
        const sx = svg.viewBox.baseVal.width / rect.width;
        const sy = svg.viewBox.baseVal.height / rect.height;
        const cx = (mx - rect.left) * sx;
        const cy = (my - rect.top) * sy;

        [[pupilL, eyeL], [pupilR, eyeR]].forEach(([pupil, eye]) => {
          const dx = cx - eye.x;
          const dy = cy - eye.y;
          const dist = Math.min(Math.hypot(dx, dy), 80);
          const angle = Math.atan2(dy, dx);
          const offset = Math.min(dist * 0.04, eye.maxOffset);
          const px = Math.cos(angle) * offset;
          const py = Math.sin(angle) * offset;
          pupil.style.transform = `translate(${px}px, ${py}px)`;
        });
      }

      let rafId = null;
      let lastX = 0, lastY = 0;
      function throttled(e) {
        lastX = e.clientX;
        lastY = e.clientY;
        if (rafId) return;
        rafId = requestAnimationFrame(() => {
          updatePupils(lastX, lastY);
          rafId = null;
        });
      }

      document.addEventListener('mousemove', throttled);
      document.addEventListener('touchmove', (e) => {
        if (e.touches[0]) throttled(e.touches[0]);
      }, { passive: true });
    }
  }
})();
