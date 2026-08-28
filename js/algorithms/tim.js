/* ============================================
   Tim Sort simplificado y fiel a la idea original:
   detecta runs naturales, extiende runs pequeños con
   insertion sort y fusiona solo los bloques necesarios.
   ============================================ */

window.Algorithms = window.Algorithms || {};

window.Algorithms.tim = function* (arr, ascending = true) {
  const a = arr.slice();
  const n = a.length;
  let comparisons = 0;
  let swaps = 0;
  const runs = [];
  const minRun = Math.min(32, Math.max(8, Math.floor(n / 2) || 1));

  function* compareAt(left, right) {
    comparisons++;
    yield { type: 'compare', indices: [left, right], array: a.slice(), comparisons, swaps };
  }

  function* insertionSort(left, right) {
    for (let i = left + 1; i <= right; i++) {
      let j = i;
      while (j > left) {
        yield* compareAt(j - 1, j);
        const outOfOrder = ascending ? a[j - 1] > a[j] : a[j - 1] < a[j];
        if (!outOfOrder) break;
        [a[j - 1], a[j]] = [a[j], a[j - 1]];
        swaps++;
        yield { type: 'swap', indices: [j - 1, j], array: a.slice(), comparisons, swaps };
        j--;
      }
    }
  }

  function* reverse(left, right) {
    while (left < right) {
      [a[left], a[right]] = [a[right], a[left]];
      swaps++;
      yield { type: 'swap', indices: [left, right], array: a.slice(), comparisons, swaps };
      left++;
      right--;
    }
  }

  function* merge(left, mid, right) {
    const L = a.slice(left, mid + 1);
    const R = a.slice(mid + 1, right + 1);
    let i = 0, j = 0, k = left;

    while (i < L.length && j < R.length) {
      comparisons++;
      yield { type: 'compare', indices: [left + i, mid + 1 + j], array: a.slice(), comparisons, swaps };
      const takeLeft = ascending ? L[i] <= R[j] : L[i] >= R[j];
      a[k] = takeLeft ? L[i++] : R[j++];
      swaps++;
      yield { type: 'swap', indices: [k], array: a.slice(), comparisons, swaps };
      k++;
    }

    while (i < L.length) {
      a[k] = L[i++];
      swaps++;
      yield { type: 'swap', indices: [k++], array: a.slice(), comparisons, swaps };
    }

    while (j < R.length) {
      a[k] = R[j++];
      swaps++;
      yield { type: 'swap', indices: [k++], array: a.slice(), comparisons, swaps };
    }
  }

  // Detectar runs naturales. Una secuencia ya ordenada puede quedar
  // en un único run y terminar en O(n), sin merges artificiales.
  let start = 0;
  while (start < n) {
    let end = start;
    if (start < n - 1) {
      yield* compareAt(start, start + 1);
      const descendingRun = ascending ? a[start] > a[start + 1] : a[start] < a[start + 1];
      end = start + 1;

      while (end < n - 1) {
        yield* compareAt(end, end + 1);
        const continues = descendingRun
          ? (ascending ? a[end] > a[end + 1] : a[end] < a[end + 1])
          : (ascending ? a[end] <= a[end + 1] : a[end] >= a[end + 1]);
        if (!continues) break;
        end++;
      }

      if (descendingRun) {
        yield* reverse(start, end);
      }
    }

    // Runs cortos se completan con insertion sort, como en Tim Sort.
    const targetEnd = Math.min(n - 1, Math.max(end, start + minRun - 1));
    if (targetEnd > end) {
      yield* insertionSort(start, targetEnd);
      end = targetEnd;
    }
    runs.push({ left: start, right: end });
    for (let i = start; i <= end; i++) {
      yield { type: 'sorted', index: i, array: a.slice(), comparisons, swaps };
    }
    start = end + 1;
  }

  // Fusionar runs contiguos hasta obtener un solo bloque.
  while (runs.length > 1) {
    const mergedRuns = [];
    for (let i = 0; i < runs.length; i += 2) {
      const left = runs[i];
      const right = runs[i + 1];
      if (!right) {
        mergedRuns.push(left);
        continue;
      }
      yield* merge(left.left, left.right, right.right);
      mergedRuns.push({ left: left.left, right: right.right });
    }
    runs.splice(0, runs.length, ...mergedRuns);
  }

  yield { type: 'done', array: a.slice(), comparisons, swaps };
  return a;
};
