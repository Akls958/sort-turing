/* ============================================
   Render 3D del cefalón Turing
   El efecto recursivo se limita al interior del
   cefalón: profundidad, erosión expansiva y respuesta
   al puntero. No ocupa el fondo de la sección.
   ============================================ */

(function () {
  const mount = document.getElementById('cephalon-3d');
  const stage = document.querySelector('.turing-mini-stage');
  if (!mount || !stage || typeof THREE === 'undefined') return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = window.matchMedia('(max-width: 640px)').matches;
  const pointer = { x: 0, y: 0 };
  const clock = new THREE.Clock();

  let scene;
  let camera;
  let renderer;
  let material;
  let points;
  let geometry;
  let raf = 0;
  let positions;
  let original;
  let velocity;
  let visible = true;

  const palette = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#d9faff'),
    new THREE.Color('#8eeeff'),
    new THREE.Color('#3b82ff'),
    new THREE.Color('#22d3ee'),
  ];

  function init() {
    const width = Math.max(1, mount.clientWidth);
    const height = Math.max(1, mount.clientHeight);
    const particleCount = mobile ? 1800 : reducedMotion ? 1200 : 4200;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.z = 3.6;

    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !mobile });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    positions = new Float32Array(particleCount * 3);
    original = new Float32Array(particleCount * 3);
    velocity = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const sizes = new Float32Array(particleCount);

    const source = new THREE.IcosahedronGeometry(1.36, mobile ? 3 : 4);
    const sourceCount = source.attributes.position.count;

    for (let i = 0; i < particleCount; i++) {
      const sourceIndex = i % sourceCount;
      const jitter = (Math.random() - 0.5) * 0.035;
      const x = source.attributes.position.getX(sourceIndex) + jitter;
      const y = source.attributes.position.getY(sourceIndex) + jitter;
      const z = source.attributes.position.getZ(sourceIndex) + jitter;
      const index = i * 3;

      positions[index] = x;
      positions[index + 1] = y;
      positions[index + 2] = z;
      original[index] = x;
      original[index + 1] = y;
      original[index + 2] = z;

      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[index] = color.r;
      colors[index + 1] = color.g;
      colors[index + 2] = color.b;
      sizes[i] = Math.random() > 0.92 ? 1.8 : 0.85 + Math.random() * 0.7;
    }

    geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    // PointsMaterial mantiene compatibilidad amplia; el brillo se consigue
    // con additive blending y la capa de halo CSS.
    material = new THREE.PointsMaterial({
      size: mobile ? 0.045 : 0.035,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    points = new THREE.Points(geometry, material);
    points.rotation.x = -0.12;
    scene.add(points);

    mount.addEventListener('pointermove', handlePointerMove, { passive: true });
    mount.addEventListener('pointerleave', resetPointer, { passive: true });
    window.addEventListener('resize', handleResize);

    if (reducedMotion) renderStatic();
    else animate();
    startSpeechMotion();

    const visibilityObserver = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible && !raf && !reducedMotion) animate();
    }, { threshold: 0.05 });
    visibilityObserver.observe(stage);
  }

  function handlePointerMove(event) {
    const rect = mount.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    stage.classList.add('engaged');
  }

  function resetPointer() {
    pointer.x = 0;
    pointer.y = 0;
    stage.classList.remove('engaged');
  }

  function handleResize() {
    if (!camera || !renderer) return;
    const width = Math.max(1, mount.clientWidth);
    const height = Math.max(1, mount.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }

  function animate() {
    if (!visible) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(animate);
    const time = clock.getElapsedTime();
    const total = positions.length;

    for (let index = 0; index < total; index += 3) {
      const i = index / 3;
      const x = positions[index];
      const y = positions[index + 1];
      const z = positions[index + 2];
      const ox = original[index];
      const oy = original[index + 1];
      const oz = original[index + 2];
      let vx = velocity[index];
      let vy = velocity[index + 1];
      let vz = velocity[index + 2];

      const radius = Math.sqrt(ox * ox + oy * oy + oz * oz) || 1;
      // Pulso expansivo: la esfera parece emitir energía en oleadas.
      const pulse = (Math.sin(time * 1.7 - radius * 2.3 + i * 0.035) + 1) * 0.5;
      const erosion = 0.025 + pulse * 0.085;
      const targetX = ox + (ox / radius) * erosion;
      const targetY = oy + (oy / radius) * erosion;
      const targetZ = oz + (oz / radius) * erosion;

      const dx = x - pointer.x * 1.15;
      const dy = y - pointer.y * 0.9;
      const distanceSquared = dx * dx + dy * dy + z * z;
      if (distanceSquared < 1.55 * 1.55) {
        const distance = Math.sqrt(distanceSquared) || 0.001;
        const force = (1.55 - distance) * 0.018;
        vx += (dx / distance) * force;
        vy += (dy / distance) * force;
        vz += (z / distance) * force;
      }

      vx += (targetX - x) * 0.008;
      vy += (targetY - y) * 0.008;
      vz += (targetZ - z) * 0.008;
      vx *= 0.91;
      vy *= 0.91;
      vz *= 0.91;

      positions[index] = x + vx;
      positions[index + 1] = y + vy;
      positions[index + 2] = z + vz;
      velocity[index] = vx;
      velocity[index + 1] = vy;
      velocity[index + 2] = vz;
    }

    geometry.attributes.position.needsUpdate = true;
    points.rotation.y = time * 0.14 + pointer.x * 0.08;
    points.rotation.z = Math.sin(time * 0.5) * 0.035 + pointer.y * 0.04;
    renderer.render(scene, camera);
  }

  function renderStatic() {
    points.rotation.y = -0.2;
    renderer.render(scene, camera);
  }

  function startSpeechMotion() {
    if (reducedMotion) return;
    const pulse = () => {
      stage.classList.add('speaking');
      window.setTimeout(() => stage.classList.remove('speaking'), 720);
      window.setTimeout(pulse, 2500 + Math.random() * 1400);
    };
    window.setTimeout(pulse, 950);
  }

  // Turing funciona como una ayuda contextual, no como un adorno.
  function setupVoiceInteraction() {
    const bubble = document.getElementById('speechBubble');
    const status = document.getElementById('voiceStatus');
    const select = document.getElementById('algorithm');
    const hint = document.getElementById('voiceHint');
    const algorithms = ['bubble', 'tree', 'tim'];
    const names = { bubble: 'Burbuja', tree: 'Árbol', tim: 'Tim Sort' };
    let typingTimer = 0;

    if (!bubble || !select) return;

    const messages = {
      intro: 'Hola. Soy Turing. Pulsa sobre mí y cambiaré el algoritmo que estamos estudiando.',
      bubble: 'Vamos con Burbuja. Observa cómo cada comparación empuja el valor mayor hacia el final.',
      tree: 'Ahora probemos Árbol. Cada valor busca su lugar antes del recorrido in-orden.',
      tim: 'Este es Tim Sort. Aprovecha los grupos que ya vienen ordenados para trabajar menos.',
    };

    function speak(text) {
      window.clearInterval(typingTimer);
      stage.classList.add('speaking');
      bubble.classList.add('typing');
      bubble.textContent = '';
      let index = 0;
      typingTimer = window.setInterval(() => {
        bubble.textContent += text[index];
        index += 1;
        if (index >= text.length) {
          window.clearInterval(typingTimer);
          bubble.classList.remove('typing');
          if (status) status.textContent = text;
          window.setTimeout(() => stage.classList.remove('speaking'), 500);
        }
      }, reducedMotion ? 0 : 22);
    }

    function changeAlgorithm() {
      const current = algorithms.indexOf(select.value);
      const next = algorithms[(current + 1) % algorithms.length];
      select.value = next;
      select.dispatchEvent(new Event('change', { bubbles: true }));

      const tab = document.querySelector(`.tab[data-algo="${next}"]`);
      if (tab) tab.click();
      speak(messages[next]);

      if (hint) hint.textContent = `Algoritmo seleccionado: ${names[next]}`;
    }

    stage.addEventListener('click', changeAlgorithm);
    stage.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        changeAlgorithm();
      }
    });
    stage.addEventListener('focus', () => stage.classList.add('engaged'));
    stage.addEventListener('blur', resetPointer);

    speak(messages.intro);
  }

  init();
  setupVoiceInteraction();

  window.addEventListener('beforeunload', () => {
    if (raf) cancelAnimationFrame(raf);
    if (renderer) renderer.dispose();
    if (geometry) geometry.dispose();
    if (material) material.dispose();
  });
})();
