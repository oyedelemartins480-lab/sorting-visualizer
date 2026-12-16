/*
 * Each algorithm is a generator. It pauses at every comparison and every write:
 *   yield ["cmp", i, j]   looked at positions i and j
 *   yield ["set", i]      wrote to position i
 * The page decides how fast to pull steps, so the algorithms know nothing about
 * animation, and the same code can be tested in Node.
 */
(function (root) {
  function* swap(a, i, j) {
    [a[i], a[j]] = [a[j], a[i]];
    yield ["set", i];
    yield ["set", j];
  }

  function* bubble(a) {
    for (let end = a.length - 1; end > 0; ) {
      let last = 0;
      for (let i = 0; i < end; i++) {
        yield ["cmp", i, i + 1];
        if (a[i] > a[i + 1]) { yield* swap(a, i, i + 1); last = i; }
      }
      end = last; // everything after the last swap is already in place
    }
  }

  function* selection(a) {
    for (let i = 0; i < a.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < a.length; j++) {
        yield ["cmp", min, j];
        if (a[j] < a[min]) min = j;
      }
      if (min !== i) yield* swap(a, i, min);
    }
  }

  function* insertion(a) {
    for (let i = 1; i < a.length; i++) {
      const card = a[i];
      let j = i;
      while (j > 0) {
        yield ["cmp", j - 1, j];
        if (a[j - 1] <= card) break;
        a[j] = a[j - 1];
        yield ["set", j];
        j--;
      }
      if (j !== i) { a[j] = card; yield ["set", j]; }
    }
  }

  function* shell(a) {
    let gap = 1;
    while (gap < a.length / 3) gap = gap * 3 + 1;
    for (; gap >= 1; gap = Math.floor(gap / 3)) {
      for (let i = gap; i < a.length; i++) {
        for (let j = i; j >= gap; j -= gap) {
          yield ["cmp", j - gap, j];
          if (a[j - gap] <= a[j]) break;
          yield* swap(a, j, j - gap);
        }
      }
    }
  }

  function* merge(a, lo = 0, hi = a.length) {
    if (hi - lo < 2) return;
    const mid = (lo + hi) >> 1;
    yield* merge(a, lo, mid);
    yield* merge(a, mid, hi);
    const left = a.slice(lo, mid), right = a.slice(mid, hi);
    let i = 0, j = 0;
    for (let k = lo; k < hi; k++) {
      if (i < left.length && j < right.length) yield ["cmp", lo + i, mid + j];
      a[k] = j >= right.length || (i < left.length && left[i] <= right[j]) ? left[i++] : right[j++];
      yield ["set", k];
    }
  }

  function* heap(a) {
    function* sink(i, n) {
      for (;;) {
        let big = i;
        for (const c of [2 * i + 1, 2 * i + 2]) {
          if (c < n) { yield ["cmp", big, c]; if (a[c] > a[big]) big = c; }
        }
        if (big === i) return;
        yield* swap(a, i, big);
        i = big;
      }
    }
    for (let i = (a.length >> 1) - 1; i >= 0; i--) yield* sink(i, a.length);
    for (let end = a.length - 1; end > 0; end--) { yield* swap(a, 0, end); yield* sink(0, end); }
  }

  function* quick(a, lo = 0, hi = a.length - 1) {
    if (lo >= hi) return;
    const p = a[(lo + hi) >> 1];
    let i = lo, j = hi;
    while (i <= j) {
      while (yield* look(a, i, (x) => x < p)) i++;
      while (yield* look(a, j, (x) => x > p)) j--;
      if (i <= j) { if (i < j) yield* swap(a, i, j); i++; j--; }
    }
    yield* quick(a, lo, j);
    yield* quick(a, i, hi);
  }
  function* look(a, i, test) { yield ["cmp", i, i]; return test(a[i]); }

  const SORTS = {
    bubble: { name: "Bubble", cost: "n²", run: bubble },
    selection: { name: "Selection", cost: "n²", run: selection },
    insertion: { name: "Insertion", cost: "n²", run: insertion },
    shell: { name: "Shell", cost: "n√n", run: shell },
    merge: { name: "Merge", cost: "n log n", run: merge },
    heap: { name: "Heap", cost: "n log n", run: heap },
    quick: { name: "Quick", cost: "n log n", run: quick },
  };

  const shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const ordered = (n) => Array.from({ length: n }, (_, i) => i + 1);

  const INPUTS = {
    random: (n) => shuffle(ordered(n)),
    nearly: (n) => {
      const a = ordered(n);
      for (let k = 0; k < Math.max(1, n / 12); k++) {
        const i = Math.floor(Math.random() * (n - 1));
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
      }
      return a;
    },
    reversed: (n) => ordered(n).reverse(),
    few: (n) => shuffle(ordered(n).map((x) => Math.ceil((x / n) * 5) * (n / 5))),
  };

  const api = { SORTS, INPUTS };
  if (typeof module !== "undefined") module.exports = api;
  else Object.assign(root, api);
})(globalThis);
