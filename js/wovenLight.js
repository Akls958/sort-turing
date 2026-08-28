/* ============================================
   Woven Light — Three.js torus knot de partículas
   Adaptado a paleta amber/cyan del proyecto
   ============================================ */

(function () {
  const mount = document.getElementById('woven-canvas');
  const headline = document.getElementById('wovenHeadline');
  const tagline = document.getElementById('wovenTagline');
  const actions = document.getElementById('wovenActions');
  const stats = document.getElementById('wovenStats');

  if (!mount) return;

  // ============================================
  // Three.js scene
  // ============================================
  let scene, camera, renderer, points, geometry, material;
  let positions, originalPositions, velocities, colors;
  let particleCount;
  const mouse = new THREE.Vector2(0, 0);
  const clock = new THREE.Clock();
  let raf;

  const isMobile = window.matchMedia('(max-width: 720px)').matches;
  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init() {
    if (typeof THREE === 'undefined') {
      console.warn('Three.js no cargó');
      return;
    }

    particleCount = isMobile ? 6000 : isReducedMotion ? 3000 : 18000;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5.2;

    renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    positions = new Float32Array(particleCount * 3);
    originalPositions = new Float32Array(particleCount * 3);
    velocities = new Float32Array(particleCount * 3);
    colors = new Float32Array(particleCount * 3);

    const torusKnot = new THREE.TorusKnotGeometry(1.5, 0.45, isMobile ? 80 : 200, 24);

    // Paleta amber/cyan/blanco
    const palette = [
      new THREE.Color('#FFA11A'),  // gold
      new THREE.Color('#FFC83D'),  // gold bright
      new THREE.Color('#FFE89C'),  // gold pale
      new THREE.Color('#22D3EE'),  // cyan
      new THREE.Color('#06B6D4'),  // cyan deep
      new THREE.Color('#FFFFFF'),  // white spark
    ];

    for (let i = 0; i < particleCount; i++) {
      const vIdx = i % torusKnot.attributes.position.count;
      const x = torusKnot.attributes.position.getX(vIdx);
      const y = torusKnot.attributes.position.getY(vIdx);
      const z = torusKnot.attributes.position.getZ(vIdx);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      originalPositions[i * 3] = x;
      originalPositions[i * 3 + 1] = y;
      originalPositions[i * 3 + 2] = z;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    material = new THREE.PointsMaterial({
      size: isMobile ? 0.04 : 0.025,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });

    points = new THREE.Points(geometry, material);
    scene.add(points);

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('resize', onResize);

    if (!isReducedMotion) {
      animate();
    } else {
      // Solo rotación lenta sin interacción
      reducedLoop();
    }
  }

  function onMouseMove(e) {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  }

  function onTouchMove(e) {
    if (e.touches.length > 0) {
      mouse.x = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
    }
  }

  function onResize() {
    if (!camera || !renderer) return;
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function animate() {
    raf = requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    const mouseWorld = new THREE.Vector3(mouse.x * 3, mouse.y * 3, 0);

    for (let i = 0; i < particleCount; i++) {
      const ix = i * 3, iy = i * 3 + 1, iz = i * 3 + 2;

      const cx = positions[ix], cy = positions[iy], cz = positions[iz];
      const ox = originalPositions[ix], oy = originalPositions[iy], oz = originalPositions[iz];
      let vx = velocities[ix], vy = velocities[iy], vz = velocities[iz];

      // Mouse repulsion
      const dx = cx - mouseWorld.x;
      const dy = cy - mouseWorld.y;
      const dz = cz - mouseWorld.z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dist < 1.5) {
        const force = (1.5 - dist) * 0.012;
        const inv = 1 / (dist || 0.0001);
        vx += dx * inv * force;
        vy += dy * inv * force;
        vz += dz * inv * force;
      }

      // Return to original
      vx += (ox - cx) * 0.0015;
      vy += (oy - cy) * 0.0015;
      vz += (oz - cz) * 0.0015;

      // Damping
      vx *= 0.94;
      vy *= 0.94;
      vz *= 0.94;

      positions[ix] = cx + vx;
      positions[iy] = cy + vy;
      positions[iz] = cz + vz;
      velocities[ix] = vx;
      velocities[iy] = vy;
      velocities[iz] = vz;
    }
    geometry.attributes.position.needsUpdate = true;

    points.rotation.y = elapsedTime * 0.06;
    points.rotation.x = Math.sin(elapsedTime * 0.2) * 0.05;

    renderer.render(scene, camera);
  }

  function reducedLoop() {
    raf = requestAnimationFrame(reducedLoop);
    if (!points) return;
    points.rotation.y += 0.002;
    renderer.render(scene, camera);
  }

  // ============================================
  // Letter-by-letter text animation
  // ============================================
  function animateText() {
    if (!headline) return;
    const letters = headline.querySelectorAll('.letter');
    letters.forEach((letter, idx) => {
      setTimeout(() => letter.classList.add('in'), 600 + idx * 50);
    });

    if (tagline) {
      setTimeout(() => tagline.classList.add('in'), 600 + letters.length * 50 + 200);
    }
    if (actions) {
      setTimeout(() => actions.classList.add('in'), 600 + letters.length * 50 + 400);
    }
    if (stats) {
      setTimeout(() => stats.classList.add('in'), 600 + letters.length * 50 + 600);
    }
  }

  // ============================================
  // Stats counter
  // ============================================
  function animateCounters() {
    if (!stats) return;
    stats.querySelectorAll('[data-count]').forEach(el => {
      const target = parseInt(el.dataset.count);
      const dur = 1500;
      const start = performance.now();
      function step(now) {
        const t = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = String(Math.floor(eased * target)).padStart(2, '0');
        if (t < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // ============================================
  // Boot
  // ============================================
  function start() {
    init();
    animateText();
    setTimeout(animateCounters, 800);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  // Cleanup al cambiar de página
  window.addEventListener('beforeunload', () => {
    if (raf) cancelAnimationFrame(raf);
    if (renderer) renderer.dispose();
    if (geometry) geometry.dispose();
    if (material) material.dispose();
  });
})();