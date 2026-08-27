/* ============================================
   Bubble Sort — generador animado
   ============================================ */

window.Algorithms = window.Algorithms || {};

window.Algorithms.bubble = function* (arr, ascending = true) {
  const a = arr.slice();
  const n = a.length;
  let comparisons = 0;
  let swaps = 0;

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      yield { type: 'compare', indices: [j, j + 1], array: a.slice(), comparisons, swaps };

      const shouldSwap = ascending ? a[j] > a[j + 1] : a[j] < a[j + 1];
      if (shouldSwap) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        swaps++;
        swapped = true;
        yield { type: 'swap', indices: [j, j + 1], array: a.slice(), comparisons, swaps };
      }
    }
    yield { type: 'sorted', index: n - i - 1, array: a.slice(), comparisons, swaps };
    if (!swapped) break;
  }

  yield { type: 'done', array: a.slice(), comparisons, swaps };
  return a;
};
