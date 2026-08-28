/* ============================================
   Tree Sort — BST + in-order traversal
   ============================================ */

window.Algorithms = window.Algorithms || {};

window.Algorithms.tree = function* (arr, ascending = true) {
  const a = arr.slice();
  let comparisons = 0;
  let swaps = 0;

  if (a.length === 0) {
    yield { type: 'done', array: [], comparisons, swaps };
    return [];
  }

  // Construir BST (primer elemento como raíz)
  const root = { val: a[0], left: null, right: null, idx: 0 };

  // Insertar el resto iterativamente, emitiendo yields por cada comparación
  for (let i = 1; i < a.length; i++) {
    const newVal = a[i];
    let node = root;
    while (true) {
      comparisons++;
      const goLeft = ascending ? newVal < node.val : newVal > node.val;

      yield {
        type: 'compare',
        indices: [i, node.idx],
        array: a.slice(),
        comparisons,
        swaps,
      };

      if (goLeft) {
        if (!node.left) {
          node.left = { val: newVal, left: null, right: null, idx: i };
          break;
        }
        node = node.left;
      } else {
        if (!node.right) {
          node.right = { val: newVal, left: null, right: null, idx: i };
          break;
        }
        node = node.right;
      }
    }
  }

  // In-order traversal → escribir en array resultado
  const result = new Array(a.length);
  let writeIdx = 0;
  const stack = [];
  let current = root;

  while (current || stack.length) {
    while (current) {
      stack.push(current);
      current = current.left;
    }
    current = stack.pop();

    result[writeIdx] = current.val;
    swaps++;
    yield {
      type: 'swap',
      indices: [writeIdx],
      array: result.slice(0, writeIdx + 1).concat(a.slice(writeIdx + 1)),
      comparisons,
      swaps,
    };
    writeIdx++;
    current = current.right;
  }

  for (let i = 0; i < result.length; i++) {
    yield { type: 'sorted', index: i, array: result.slice(), comparisons, swaps };
  }

  yield { type: 'done', array: result.slice(), comparisons, swaps };
  return result;
};
