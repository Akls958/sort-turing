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

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // Año
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // HUD clock + uplink
  const clockEl = document.getElementById('hudClock');
  const uplinkEl = document.getElementById('hudUplink');
  function pad(n) { return String(n).padStart(2, '0'); }
  function tickClock() {
    if (clockEl) {
      const d = new Date();
      clockEl.textContent = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
    }
    if (uplinkEl) {
      uplinkEl.textContent = (Math.random() * 8 + 1).toFixed(2) + ' ms';
    }
  }
  tickClock();
  setInterval(tickClock, 1000);

  // Init visualizer
  if (window.Visualizer) window.Visualizer.init();
})();
