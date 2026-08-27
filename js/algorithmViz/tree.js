/* ============================================
   Tree Sort — visualizador didáctico
   Muestra dos fases:
     FASE 1: Insertar elementos en el BST (camino de búsqueda iluminado)
     FASE 2: Recorrido in-orden (linea ámbar visitando cada nodo,
              resultado llenándose en paralelo)
   ============================================ */

(function () {
  const svg = document.getElementById('treeSvg');
  const resultEl = document.getElementById('treeResult');
  if (!svg || !resultEl) return;

  const W = 600, H = 380;
  const NODE_R = 18;
  const VB_X = 30, VB_Y = 30;
  const VB_W = W - 60, VB_H = H - 60;

  let array = [];
  let root = null;
  let nodeId = 0;
  let result = [];
  let phase = 'insert'; // 'insert' | 'traverse' | 'done'
  let state = 'idle';
  let timer = null;
  let speedLevel = 3;

  const nodes = [];   // {id, val, x, y, left, right, parent}
  const edges = [];   // {from, to}
  let activePath = [];     // ids en el camino activo
  let visitedNodes = [];   // ids visitados en in-order
  let lastVisited = null;

  // Layout: BFS para asignar x,y
  function layoutTree() {
    if (!root) return;
    const depth = (n, d = 0) => !n ? d : Math.max(depth(n.left, d + 1), depth(n.right, d + 1));
    const totalDepth = depth(root);

    function place(n, xLeft, xRight, y, depthIdx) {
      if (!n) return;
      n.x = (xLeft + xRight) / 2;
      n.y = VB_Y + depthIdx * 70 + NODE_R;
      const w = (xRight - xLeft) / 2;
      place(n.left, xLeft, xLeft + w, y, depthIdx + 1);
      place(n.right, xLeft + w, xRight, y, depthIdx + 1);
    }

    place(root, VB_X, VB_X + VB_W, 0, 0);
  }

  function renderTree() {
    svg.innerHTML = '';
    layoutTree();

    // Edges primero
    edges.forEach(e => {
      const a = nodes.find(n => n.id === e.from);
      const b = nodes.find(n => n.id === e.to);
      if (!a || !b) return;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', a.x);
      line.setAttribute('y1', a.y);
      line.setAttribute('x2', b.x);
      line.setAttribute('y2', b.y);
      line.classList.add('edge');
      if (activePath.includes(e.from) && activePath.includes(e.to)) {
        line.classList.add('active');
      }
      if (visitedNodes.includes(e.from) && visitedNodes.includes(e.to)) {
        line.classList.add('visited');
      }
      svg.appendChild(line);
    });

    // Nodos
    nodes.forEach(n => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('transform', `translate(${n.x}, ${n.y})`);

      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.classList.add('node-circle');
      circle.setAttribute('r', NODE_R);

      if (n.id === lastVisited) circle.classList.add('active');
      else if (visitedNodes.includes(n.id)) circle.classList.add('visited');
      else if (activePath.includes(n.id)) circle.classList.add('path');

      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.classList.add('node-text');
      text.textContent = n.val;

      g.appendChild(circle);
      g.appendChild(text);
      svg.appendChild(g);
    });
  }

  function renderResult() {
    resultEl.innerHTML = '';
    for (let i = 0; i < array.length; i++) {
      const slot = document.createElement('div');
      slot.className = 'tree-result-slot';
      if (result[i] !== undefined) {
        slot.textContent = result[i];
        slot.classList.add('filled');
      } else {
        slot.textContent = '·';
      }
      resultEl.appendChild(slot);
    }
  }

  // ============================================
  // FASE 1: Inserción
  // ============================================
  function* insertSequence() {
    activePath = [];
    if (!root) {
      root = { id: nodeId++, val: array[0], left: null, right: null };
      nodes.push(root);
      yield { type: 'inserted', id: root.id };
      return;
    }

    let node = root;
    activePath.push(node.id);
    while (true) {
      yield { type: 'compare', from: node.id };
      if (array[/* currentIdx */ 0] < node.val) {
        if (!node.left) {
          node.left = { id: nodeId++, val: array[0], left: null, right: null };
          nodes.push(node.left);
          edges.push({ from: node.id, to: node.left.id });
          yield { type: 'inserted', id: node.left.id, parent: node.id };
          return;
        }
        node = node.left;
      } else {
        if (!node.right) {
          node.right = { id: nodeId++, val: array[0], left: null, right: null };
          nodes.push(node.right);
          edges.push({ from: node.id, to: node.right.id });
          yield { type: 'inserted', id: node.right.id, parent: node.id };
          return;
        }
        node = node.right;
      }
      activePath.push(node.id);
    }
  }

  // ============================================
  // FASE 2: Recorrido in-orden (iterativo)
  // ============================================
  function* inOrderSequence() {
    const stack = [];
    let current = root;

    while (current || stack.length) {
      while (current) {
        stack.push(current);
        current = current.left;
      }
      current = stack.pop();
      activePath = [current.id];
      yield { type: 'visit', id: current.id, val: current.val };
      visitedNodes.push(current.id);
      lastVisited = current.id;
      current = current.right;
    }
  }

  // ============================================
  // Orquestador
  // ============================================
  let insertGen = null;
  let inOrderGen = null;
  let insertIdx = 0;

  function next() {
    if (phase === 'insert') {
      if (insertIdx >= array.length) {
        phase = 'traverse';
        insertIdx = 0;
        activePath = [];
        inOrderGen = inOrderSequence();
        return;
      }
      if (!insertGen) insertGen = insertSequence();
      const r = insertGen.next();
      if (r.done) {
        insertGen = null;
        insertIdx++;
        return;
      }
      if (r.value.type === 'inserted') {
        // animar siguiente
        setTimeout(() => {
          renderTree();
          if (state === 'playing') setTimeout(tick, delay());
        }, 0);
      }
    } else if (phase === 'traverse') {
      if (!inOrderGen) {
        state = 'done';
        return;
      }
      const r = inOrderGen.next();
      if (r.done) {
        state = 'done';
        lastVisited = null;
        activePath = [];
        renderTree();
        renderResult();
        return;
      }
      if (r.value.type === 'visit') {
        result.push(r.value.val);
        // highlight slot
        renderResult();
        const slots = resultEl.querySelectorAll('.tree-result-slot');
        if (slots[result.length - 1]) {
          slots[result.length - 1].classList.add('just-filled');
        }
      }
    }
  }

  function delay() {
    return [800, 500, 320, 180, 80][speedLevel - 1] || 320;
  }

  function tick() {
    if (state !== 'playing') return;
    next();
    if (state === 'playing') timer = setTimeout(tick, delay());
  }

  function play() {
    if (state === 'done') return;
    state = 'playing';
    timer = setTimeout(tick, delay());
  }

  function pause() {
    state = 'paused';
    if (timer) clearTimeout(timer);
    timer = null;
  }

  function step() {
    if (state === 'playing') pause();
    if (state === 'done') return;
    next();
  }

  function reset(arr) {
    if (timer) clearTimeout(timer);
    timer = null;
    state = 'idle';
    phase = 'insert';
    array = (arr || genArray()).slice();
    root = null;
    nodeId = 0;
    nodes.length = 0;
    edges.length = 0;
    activePath = [];
    visitedNodes = [];
    lastVisited = null;
    result = [];
    insertGen = null;
    inOrderGen = null;
    insertIdx = 0;
    // pre-crear todos los nodos del BST
    preBuildTree();
    renderTree();
    renderResult();
  }

  // Construye el árbol completo por adelantado pero sin animar
  function preBuildTree() {
    function insertVal(v) {
      if (!root) {
        root = { id: nodeId++, val: v, left: null, right: null };
        nodes.push(root);
        return;
      }
      let node = root;
      while (true) {
        if (v < node.val) {
          if (!node.left) {
            node.left = { id: nodeId++, val: v, left: null, right: null };
            nodes.push(node.left);
            edges.push({ from: node.id, to: node.left.id });
            return;
          }
          node = node.left;
        } else {
          if (!node.right) {
            node.right = { id: nodeId++, val: v, left: null, right: null };
            nodes.push(node.right);
            edges.push({ from: node.id, to: node.right.id });
            return;
          }
          node = node.right;
        }
      }
    }
    array.forEach(insertVal);
    // ya están todos en nodes/edges, fase insert saltará rápido
    phase = 'insert';
    insertIdx = 0;
  }

  function genArray(n = 8) {
    const a = [];
    const used = new Set();
    while (a.length < n) {
      const v = Math.floor(Math.random() * 80) + 10;
      if (!used.has(v)) { used.add(v); a.push(v); }
    }
    return a;
  }

  function shuffle() {
    reset(genArray());
  }

  function setSpeed(level) {
    speedLevel = level;
  }

  function getPhaseLabel() {
    if (state === 'done') return 'COMPLETO';
    if (phase === 'insert') return `FASE 1: INSERTAR · ${insertIdx}/${array.length}`;
    if (phase === 'traverse') return `FASE 2: IN-ORDEN · ${result.length}/${array.length}`;
    return 'IDLE';
  }

  reset(genArray());

  window.AlgoViz = window.AlgoViz || {};
  window.AlgoViz.tree = {
    name: 'tree',
    get phase() { return getPhaseLabel(); },
    get isPlaying() { return state === 'playing'; },
    play, pause, step, reset, shuffle, setSpeed,
  };
})();
