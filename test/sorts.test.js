const assert = require("node:assert/strict");
const { test } = require("node:test");
const { SORTS, INPUTS } = require("../sorts.js");

const run = (sort, input) => {
  const a = [...input];
  let steps = 0;
  for (const [kind, i, j = i] of sort.run(a)) {
    steps++;
    assert.ok(["cmp", "set"].includes(kind));
    assert.ok(i >= 0 && i < a.length && j >= 0 && j < a.length, "step points outside the array");
  }
  return { a, steps };
};

for (const [id, sort] of Object.entries(SORTS)) {
  test(`${id} sorts every kind of input`, () => {
    const cases = [[], [1], [2, 1], [3, 3, 3], ...Object.values(INPUTS).flatMap((make) => [5, 16, 61].map(make))];
    for (const input of cases) {
      assert.deepEqual(run(sort, input).a, [...input].sort((x, y) => x - y));
    }
  });
}

test("insertion and bubble are quick on nearly sorted data", () => {
  const input = INPUTS.nearly(60);
  assert.ok(run(SORTS.insertion, input).steps < run(SORTS.heap, input).steps);
  assert.ok(run(SORTS.bubble, input).steps < run(SORTS.selection, input).steps / 2);
});

test("n log n beats n² on shuffled data", () => {
  const input = INPUTS.random(120);
  for (const fast of ["merge", "heap", "quick"]) {
    assert.ok(run(SORTS[fast], input).steps < run(SORTS.selection, input).steps);
  }
});
