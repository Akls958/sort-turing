/* ============================================
   ScrollFX — sistema unificado de animaciones
   al scroll, con magnetic, tilt, counters,
   word reveal, parallax y ripple
   ============================================ */

(function () {
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, ctx = document) { return ctx.querySelector(sel); }
  function $$(sel, ctx = document) { return Array.from(ctx.querySelectorAll(sel)); }

  /* ---------- 1. Reveal por IntersectionObserver ---------- */
  function setupReveals() {
    let lastScrollY = window.scrollY;
    let scrollDirection = 'down';

    window.addEventListener('scroll', () => {
      const nextScrollY = window.scrollY;
      scrollDirection = nextScrollY < lastScrollY ? 'up' : 'down';
      lastScrollY = nextScrollY;
    }, { passive: true });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const el = entry.target;
        if (!entry.isIntersecting) {
          // Repetimos la entrada al volver a subir o bajar: la salida
          // devuelve el elemento a su estado inicial con la misma física.
          el.classList.remove('fx-in');
          if (el.dataset.stagger) {
            $$(el.dataset.stagger, el).forEach(child => child.classList.remove('fx-in'));
          }
          return;
        }

        el.classList.toggle('fx-return', scrollDirection === 'up');
        const baseDelay = parseFloat(el.dataset.delay || 0);
        const staggerSel = el.dataset.stagger;
        const staggerStep = parseFloat(el.dataset.staggerStep || 0.08);
        const staggerFrom = parseInt(el.dataset.staggerFrom || 0, 10);

        if (staggerSel) {
          // Stagger children
          const children = $$(staggerSel, el);
          children.forEach((child, i) => {
            const delay = baseDelay + (i + staggerFrom) * staggerStep;
            child.style.transitionDelay = delay + 's';
            child.classList.add('fx-in');
          });
        } else {
          el.style.transitionDelay = baseDelay + 's';
          el.classList.add('fx-in');
        }

      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -50px 0px',
    });

    $$('[data-fx], [data-words]').forEach(el => {
      // Excluir cosas dentro del hero (ya animadas al cargar)
      if (REDUCED) {
        el.classList.add('fx-in');
        if (el.dataset.stagger) {
          $$(el.dataset.stagger, el).forEach(c => c.classList.add('fx-in'));
        }
        return;
      }
      observer.observe(el);
    });
  }

  /* ---------- 2. Magnetic ---------- */
  function setupMagnetic() {
    if (REDUCED) return;

    $$('[data-magnetic]').forEach(el => {
      const strength = parseFloat(el.dataset.magnetic) || 0.3;
      let raf = null;
      let target = { x: 0, y: 0 };
      let current = { x: 0, y: 0 };
      let active = false;

      function loop() {
        current.x += (target.x - current.x) * 0.18;
        current.y += (target.y - current.y) * 0.18;
        if (active || Math.abs(current.x) > 0.1 || Math.abs(current.y) > 0.1) {
          el.style.transform = `translate(${current.x}px, ${current.y}px)`;
          raf = requestAnimationFrame(loop);
        } else {
          el.style.transform = '';
          raf = null;
        }
      }

      function startLoop() {
        if (!raf) raf = requestAnimationFrame(loop);
      }

      el.addEventListener('mouseenter', () => {
        active = true;
        startLoop();
      });

      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        target.x = (e.clientX - rect.left - rect.width / 2) * strength;
        target.y = (e.clientY - rect.top - rect.height / 2) * strength;
      });

      el.addEventListener('mouseleave', () => {
        active = false;
        target.x = 0;
        target.y = 0;
        startLoop();
      });
    });
  }

  /* ---------- 3. Tilt 3D ---------- */
  function setupTilt() {
    if (REDUCED) return;

    $$('[data-tilt]').forEach(el => {
      const max = parseFloat(el.dataset.tilt) || 6;
      let raf = null;
      let target = { rx: 0, ry: 0 };
      let current = { rx: 0, ry: 0 };
      let lastMove = 0;

      function loop() {
        const idle = performance.now() - lastMove > 250;
        if (idle) {
          target.rx *= 0.92;
          target.ry *= 0.92;
        }
        current.rx += (target.rx - current.rx) * 0.18;
        current.ry += (target.ry - current.ry) * 0.18;
        el.style.transform = `perspective(1100px) rotateX(${current.rx}deg) rotateY(${current.ry}deg) scale3d(1.02, 1.02, 1.02)`;
        if (Math.abs(current.rx) > 0.05 || Math.abs(current.ry) > 0.05 || idle) {
          raf = requestAnimationFrame(loop);
        } else {
          el.style.transform = '';
          raf = null;
        }
      }

      function startLoop() {
        if (!raf) raf = requestAnimationFrame(loop);
      }

      el.addEventListener('mouseenter', startLoop);
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        target.ry = (x / rect.width) * max * 2;
        target.rx = -(y / rect.height) * max * 2;
        lastMove = performance.now();
      });
      el.addEventListener('mouseleave', () => {
        target.rx = 0;
        target.ry = 0;
        lastMove = 0;
      });
    });
  }

  /* ---------- 4. Counter ---------- */
  function setupCounters() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        const el = entry.target;
        const target = parseFloat(el.dataset.counter);
        const dur = parseFloat(el.dataset.duration || 1.4) * 1000;
        const prefix = el.dataset.prefix || '';
        const suffix = el.dataset.suffix || '';
        const decimals = parseInt(el.dataset.decimals || 0, 10);

        if (!entry.isIntersecting) {
          el.textContent = prefix + '0' + suffix;
          el.dataset.counterRunning = 'false';
          return;
        }

        if (el.dataset.counterRunning === 'true') return;
        el.dataset.counterRunning = 'true';

        if (REDUCED) {
          el.textContent = prefix + target.toFixed(decimals) + suffix;
          return;
        }

        const start = performance.now();
        function step(now) {
          const t = Math.min(1, (now - start) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          const val = eased * target;
          el.textContent = prefix + val.toFixed(decimals) + suffix;
          if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });

    $$('[data-counter]').forEach(el => observer.observe(el));
  }

  /* ---------- 5. Word reveal: envuelve palabras en spans ---------- */
  function setupWords() {
    $$('[data-words]').forEach(el => {
      const text = el.textContent.trim();
      // Evita lookbehind para mantener compatibilidad con navegadores antiguos.
      const sentences = text.match(/[^.!?]+[.!?]*\s*/g) || [text];

      if (sentences.length > 1) {
        el.innerHTML = sentences.map((sentence, i) => {
          return `<span class="word-sentence" style="display:block"><span class="word-sentence-text">${wrapWords(sentence)}</span></span>`;
        }).join('');
      } else {
        el.innerHTML = wrapWords(text);
      }
    });

    function wrapWords(text) {
      return text.split(/(\s+)/).map((token, i) => {
        if (/^\s+$/.test(token)) return token;
        return `<span class="word-reveal" style="transition-delay:${i * 0.018}s">${token}</span>`;
      }).join('');
    }
  }

  /* ---------- 6. Parallax ---------- */
  function setupParallax() {
    if (REDUCED) return;

    const items = [];
    $$('[data-parallax]').forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0.25;
      items.push({ el, speed, offset: 0 });
    });

    let raf = null;
    function update() {
      const scroll = window.scrollY;
      items.forEach(({ el, speed }) => {
        const rect = el.getBoundingClientRect();
        const elemCenter = rect.top + rect.height / 2 + scroll;
        const distance = (scroll + window.innerHeight / 2 - elemCenter) * speed;
        el.style.transform = `translate3d(0, ${-distance}px, 0)`;
      });
      raf = null;
    }

    window.addEventListener('scroll', () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    }, { passive: true });

    if (items.length) update();
  }

  /* ---------- 7. Ripple en click ---------- */
  function setupRipple() {
    $$('[data-ripple]').forEach(el => {
      el.addEventListener('click', (e) => {
        const rect = el.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'ripple';
        const size = Math.max(rect.width, rect.height) * 1.2;
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
        ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
        el.appendChild(ripple);
        setTimeout(() => ripple.remove(), 800);
      });
    });
  }

  /* ---------- 8. Hover glow que sigue el cursor (sutil) ---------- */
  function setupCursorGlow() {
    if (REDUCED) return;
    const glow = document.createElement('div');
    glow.className = 'glow-follow';
    glow.style.opacity = '0';
    document.body.appendChild(glow);

    let raf = null;
    let mx = 0, my = 0, gx = 0, gy = 0;
    document.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (glow.style.opacity === '0') glow.style.opacity = '1';
      if (!raf) raf = requestAnimationFrame(loop);
    });

    function loop() {
      gx += (mx - gx) * 0.12;
      gy += (my - gy) * 0.12;
      glow.style.transform = `translate(${gx}px, ${gy}px) translate(-50%, -50%)`;
      if (Math.abs(mx - gx) > 0.5 || Math.abs(my - gy) > 0.5) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = null;
      }
    }
  }

  /* ---------- 9. Table row stagger ---------- */
  function setupTableStagger() {
    const tables = $$('.cmp-table');
    tables.forEach(table => {
      const rows = $$('tbody tr', table);
      rows.forEach((row, i) => {
        row.style.opacity = '0';
        row.style.transform = 'translateX(-12px)';
        row.style.transition = `opacity 0.5s ${i * 0.06}s var(--ease-out), transform 0.5s ${i * 0.06}s var(--ease-out), background 0.2s`;
      });

      const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          rows.forEach(row => {
            row.style.opacity = '1';
            row.style.transform = 'translateX(0)';
          });
        } else {
          rows.forEach(row => {
            row.style.opacity = '0';
            row.style.transform = 'translateX(-12px)';
          });
        }
      });
      observer.observe(table);
    });
  }

  /* ---------- Init ---------- */
  function init() {
    setupReveals();
    setupMagnetic();
    setupTilt();
    setupCounters();
    setupWords();
    setupParallax();
    setupRipple();
    setupCursorGlow();
    setupTableStagger();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
