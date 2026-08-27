/* ============================================
   Tim Sort — runs + insertion + merge
   ============================================ */

window.Algorithms = window.Algorithms || {};

window.Algorithms.tim = function* (arr, ascending = true) {
  const a = arr.slice();
  const n = a.length;
  let comparisons = 0;
  let swaps = 0;

  const RUN = Math.max(8, Math.floor(n / 8));

  function* insertionSort(left, right) {
    for (let i = left + 1; i <= right; i++) {
      let j = i;
      while (j > left) {
        comparisons++;
        const shouldSwap = ascending ? a[j - 1] > a[j] : a[j - 1] < a[j];
        if (!shouldSwap) break;
        [a[j - 1], a[j]] = [a[j], a[j - 1]];
        swaps++;
        yield { type: 'swap', indices: [j - 1, j], array: a.slice(), comparisons, swaps };
        j--;
      }
    }
  }

  function* merge(left, mid, right) {
    const L = a.slice(left, mid);
    const R = a.slice(mid, right + 1);
    let i = 0, j = 0, k = left;

    while (i < L.length && j < R.length) {
      comparisons++;
      yield { type: 'compare', indices: [left + i, mid + j], array: a.slice(), comparisons, swaps };

      const takeLeft = ascending ? L[i] <= R[j] : L[i] >= R[j];
      if (takeLeft) {
        a[k] = L[i++];
      } else {
        a[k] = R[j++];
      }
      swaps++;
      yield { type: 'swap', indices: [k], array: a.slice(), comparisons, swaps };
      k++;
    }

    while (i < L.length) {
      a[k] = L[i++];
      swaps++;
      yield { type: 'swap', indices: [k], array: a.slice(), comparisons, swaps };
      k++;
    }

    while (j < R.length) {
      a[k] = R[j++];
      swaps++;
      yield { type: 'swap', indices: [k], array: a.slice(), comparisons, swaps };
      k++;
    }
  }

  // 1. Ordenar cada run con insertion sort
  for (let start = 0; start < n; start += RUN) {
    const end = Math.min(start + RUN - 1, n - 1);
    yield* insertionSort(start, end);
  }

  // 2. Merge runs de menor a mayor
  for (let size = RUN; size < n; size = 2 * size) {
    for (let left = 0; left < n; left += 2 * size) {
      const mid = Math.min(left + size, n);
      const right = Math.min(left + 2 * size - 1, n - 1);
      if (mid < right) {
        yield* merge(left, mid, right);
      }
    }
  }

  for (let i = 0; i < n; i++) {
    yield { type: 'sorted', index: i, array: a.slice(), comparisons, swaps };
  }

  yield { type: 'done', array: a.slice(), comparisons, swaps };
  return a;
};
