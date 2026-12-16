(() => {
  const $ = (id) => document.getElementById(id);
  const css = getComputedStyle(document.documentElement);
  const colour = Object.fromEntries(["bar", "cmp", "set", "done"].map((c) => [c, css.getPropertyValue(`--${c}`).trim()]));
  const ORDINAL = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th"];

  const lanes = Object.values(SORTS).map((sort) => {
    const el = document.createElement("section");
    el.className = "lane";
    el.innerHTML = `<h2>${sort.name}<small>about ${sort.cost}</small></h2><p><span></span><span class="place"></span></p><canvas></canvas>`;
    $("lanes").append(el);
    return { sort, canvas: el.querySelector("canvas"), steps: el.querySelector("p span"), place: el.querySelector(".place") };
  });

  let running = false, finished = 0, credit = 0;

  function reset() {
    const start = INPUTS[$("input").value](Number($("size").value));
    running = false;
    finished = credit = 0;
    for (const lane of lanes) Object.assign(lane, { a: [...start], it: null, count: 0, last: null, done: false });
    for (const lane of lanes) { lane.it = lane.sort.run(lane.a); lane.place.textContent = ""; draw(lane); }
    label();
  }

  const label = () => {
    $("go").textContent = running ? "Pause" : finished === lanes.length ? "Race again" : lanes[0].count ? "Carry on" : "Start the race";
  };

  function draw(lane) {
    const { canvas, a, last, done } = lane;
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const slot = w / a.length, gap = slot > 4 ? 1 : 0;
    for (let i = 0; i < a.length; i++) {
      const bar = (a[i] / a.length) * h;
      ctx.fillStyle = done ? colour.done : last && (last[1] === i || last[2] === i) ? colour[last[0]] : colour.bar;
      ctx.fillRect(i * slot, h - bar, slot - gap, bar);
    }
    lane.steps.textContent = `${lane.count.toLocaleString()} steps`;
  }

  function step(times) {
    for (const lane of lanes) {
      if (lane.done) continue;
      for (let k = 0; k < times; k++) {
        const { value, done } = lane.it.next();
        if (done) {
          lane.done = true;
          lane.place.textContent = ORDINAL[++finished];
          break;
        }
        lane.last = value;
        lane.count++;
      }
      draw(lane);
    }
    if (finished === lanes.length) { running = false; label(); }
  }

  let previous = 0;
  function frame(now) {
    const dt = Math.min(50, now - previous);
    previous = now;
    if (running) {
      // 8 to 4,000 steps a second, spread evenly to the eye along the slider.
      credit += (8 * 500 ** (Number($("speed").value) / 100) * dt) / 1000;
      const whole = Math.floor(credit);
      credit -= whole;
      if (whole) step(whole);
    }
    requestAnimationFrame(frame);
  }

  $("go").onclick = () => { if (finished === lanes.length) reset(); running = !running; label(); };
  $("reset").onclick = reset;
  $("input").onchange = reset;
  $("size").oninput = () => { $("sizeOut").textContent = $("size").value; reset(); };
  addEventListener("resize", () => lanes.forEach(draw));

  // Used for the README screenshots: jump part of the way through a race.
  window.__demo = (portion) => { for (let i = 0; i < 2400 * portion; i++) step(1); label(); };

  reset();
  requestAnimationFrame(frame);
})();
