<p align="center"><img src="assets/banner.svg" alt="sorting-visualizer" width="100%"></p>

[![CI](https://github.com/oyedelemartins480-lab/sorting-visualizer/actions/workflows/ci.yml/badge.svg)](https://github.com/oyedelemartins480-lab/sorting-visualizer/actions/workflows/ci.yml) ![HTML CSS JS](https://img.shields.io/badge/HTML%20CSS%20JS-a78bfa?style=flat&labelColor=0e131b) ![canvas](https://img.shields.io/badge/canvas-a78bfa?style=flat&labelColor=0e131b) ![zero dependencies](https://img.shields.io/badge/zero%20dependencies-a78bfa?style=flat&labelColor=0e131b) [![MIT](https://img.shields.io/badge/licence-MIT-8b98a9?style=flat)](LICENSE)

Seven algorithms get the same shuffled bars and take one step each, in turn. You don't have to be told that merge sort scales better than bubble sort. You can see it win.

<p align="center"><img src="assets/screenshot.png" alt="Seven sorting lanes part way through a race; merge, heap and quick sort have finished" width="100%"></p>

## Run it

Download the repo and open `index.html`. No build step and no dependencies. It works on a phone too.

## Things to try

| Set it to | Watch |
| --- | --- |
| Shuffled, 120 bars | The gap between n log n and n² opens up |
| **Nearly sorted** | Insertion sort beats almost everyone |
| Backwards | The worst day of insertion sort's life |
| Many repeats | How each one copes with equal values |

"Nearly sorted" is the interesting one. It is why real libraries, Python's included, switch to insertion sort for small or almost ordered pieces.

## What counts as a step

Every comparison and every write is one step, and each lane gets the same number per frame. So the finishing order shows work done, not how well each one was coded. Real speed also depends on memory access, which is why quick sort often beats merge sort in practice even when its step count is similar.

## How it's built

Each algorithm is a **generator** that pauses after every step:

```js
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
```

It reads like the textbook version, with no timers or callbacks mixed in. The page pulls steps at whatever speed you choose, and Node pulls them all at once to test that every algorithm really sorts.

```
sorts.js    the algorithms and starting orders, no page code
app.js      lanes, drawing and speed
test/       node --test
```

**Add your own:** write a generator in `sorts.js`, add a line to `SORTS`, and it gets a lane and the full set of tests.

## Licence

MIT. See [LICENSE](LICENSE).

---

Built by [Martins Oyedele](https://wmars.live) in Lagos, Nigeria.
