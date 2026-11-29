// kit3d runtime: steps on a click, a camera you can drag, and nothing that plays by itself.
//
// A step is { head, say, t, cam, set, show, hide, hi, flash, run }:
//   head   short name of the step            say   one or two plain sentences
//   t      the video time this step matches  cam   the name of a view (stays until changed)
//   set    { id: { at, rot, scale, show, cls, text, css, ms } }   lasting changes
//   show / hide   [ids]   short for set: { id: { show: true / false } }
//   hi     [ids]  highlighted in this step only
//   flash  [ids]  blink once when the step is entered or played again
//   run    [{ id, via: [[x, y, z], ...], ms, delay }]  a group travels along points, ends at the last
// The picture at step k is always the start picture plus every `set` up to k, so Back,
// the dots and Again all work, in any order.
(() => {
  const S = window.STAGE;
  const P = 1600;
  const W = 960;
  const H = 540;
  const root = document.querySelector(".k3");
  const stage = root.querySelector(".k3-stage");
  const world = root.querySelector(".k3-world");
  const part = (name) => root.querySelector(`[data-${name}]`);
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- elements and their start state ----------
  const els = new Map();
  root.querySelectorAll("[data-id]").forEach((el) => els.set(el.dataset.id, el));
  const textIds = new Set();
  for (const step of S.steps) for (const id in step.set || {}) if ("text" in step.set[id]) textIds.add(id);
  const numbers = (text) => text.split(",").map(Number);
  const base = {};
  els.forEach((el, id) => {
    const state = { show: !el.hasAttribute("data-off"), cls: el.dataset.cls || "" };
    if (el.dataset.at) state.at = numbers(el.dataset.at);
    if (el.dataset.rot) state.rot = numbers(el.dataset.rot);
    if (el.dataset.scale) state.scale = Number(el.dataset.scale);
    if (textIds.has(id)) state.text = el.innerHTML;
    base[id] = state;
  });

  function fold(index) {
    const state = {};
    for (const id in base) state[id] = { ...base[id] };
    let cam = S.start;
    const put = (id, change) => {
      if (!state[id]) return console.warn(`kit3d: step uses unknown id "${id}"`);
      state[id] = { ...state[id], ...change, css: { ...(state[id].css || {}), ...(change.css || {}) } };
    };
    for (let i = 0; i <= index; i += 1) {
      const step = S.steps[i];
      if (step.cam) cam = step.cam;
      for (const id of step.show || []) put(id, { show: true });
      for (const id of step.hide || []) put(id, { show: false });
      for (const id in step.set || {}) put(id, step.set[id]);
      for (const run of step.run || []) put(run.id, { at: run.via[run.via.length - 1] });
    }
    return { state, cam };
  }

  const transformOf = (a) =>
    `translate3d(${a.at[0]}px,${a.at[1]}px,${a.at[2] || 0}px)${a.rot ? ` rotateZ(${a.rot[2]}deg) rotateY(${a.rot[1]}deg) rotateX(${a.rot[0]}deg)` : ""}${a.scale != null && a.scale !== 1 ? ` scale3d(${a.scale},${a.scale},${a.scale})` : ""}`;

  function paint(state, step) {
    const hi = new Set(step.hi || []);
    els.forEach((el, id) => {
      const a = state[id];
      if (a.at) el.style.transform = transformOf(a);
      el.classList.toggle("off", a.show === false);
      el.classList.toggle("hi", hi.has(id));
      if ((el._cls || "") !== (a.cls || "")) {
        for (const name of (el._cls || "").split(" ")) if (name) el.classList.remove(name);
        for (const name of (a.cls || "").split(" ")) if (name) el.classList.add(name);
        el._cls = a.cls || "";
      }
      if (a.text !== undefined && el._text !== a.text) {
        el.innerHTML = a.text;
        el._text = a.text;
      }
      const css = a.css || {};
      for (const name of el._css || []) if (!(name in css)) el.style.removeProperty(name);
      for (const name in css) el.style.setProperty(name, css[name]);
      el._css = Object.keys(css);
      if (a.ms) el.style.setProperty("--ms", `${a.ms}ms`);
      else el.style.removeProperty("--ms");
    });
  }

  function play(state, step) {
    for (const run of step.run || []) {
      const el = els.get(run.id);
      if (!el) continue;
      el.getAnimations().forEach((animation) => animation.cancel());
      if (still) continue;
      const frames = run.via.map((point) => ({ transform: transformOf({ ...state[run.id], at: point }) }));
      el.animate(frames, { duration: run.ms || 900, delay: run.delay || 0, easing: "ease-in-out", fill: "backwards" });
    }
    for (const id of step.flash || []) {
      const el = els.get(id);
      if (!el) continue;
      el.classList.remove("flash");
      void el.offsetWidth;
      el.classList.add("flash");
    }
  }

  // ---------- the camera ----------
  const user = { yaw: 0, pitch: 0, zoom: 1 };
  let camName = S.start;
  let cam = null;
  let frame = 0;
  let last = 0;
  let dragging = false;
  const viewOf = (name) => (typeof name === "string" ? S.views[name] : name) || S.views[S.start];
  function goal() {
    const view = viewOf(camName);
    return {
      x: view.at[0],
      y: view.at[1],
      z: view.at[2] || 0,
      dist: (view.dist || P) / user.zoom,
      yaw: (view.yaw || 0) + user.yaw,
      pitch: clamp((view.pitch ?? 55) + user.pitch, 3, 88),
    };
  }
  function draw() {
    const s = stage.clientWidth / W;
    stage.style.perspective = `${P * s}px`;
    stage.style.setProperty("--u", `${s}px`);
    world.style.setProperty("--yaw", `${cam.yaw}deg`);
    world.style.setProperty("--pitch", `${cam.pitch}deg`);
    world.style.transform = `translate3d(${(W / 2) * s}px,${(H / 2) * s}px,0) scale3d(${s},${s},${s}) translateZ(${P - cam.dist}px) rotateX(${cam.pitch}deg) rotateZ(${cam.yaw}deg) translate3d(${-cam.x}px,${-cam.y}px,${-cam.z}px)`;
  }
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const to = goal();
    const k = still ? 1 : 1 - Math.exp(-dt / (dragging ? 0.05 : 0.3));
    let far = 0;
    for (const key in to) {
      const gap = to[key] - cam[key];
      cam[key] += gap * k;
      far = Math.max(far, Math.abs(gap) / (key === "yaw" || key === "pitch" ? 60 : 800));
    }
    if (far < 0.0004) {
      cam = to;
      frame = 0;
    } else {
      frame = requestAnimationFrame(tick);
    }
    draw();
  }
  function wake() {
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  // ---------- steps ----------
  let index = 0;
  const dots = part("dots");
  S.steps.forEach((step, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.title = `Step ${i + 1}${step.head ? `: ${step.head}` : ""}`;
    dot.addEventListener("click", () => go(i));
    dots.append(dot);
  });
  function words() {
    const step = S.steps[index];
    part("count").textContent = `Step ${index + 1} of ${S.steps.length}`;
    part("head").textContent = step.head || "";
    part("say").innerHTML = step.say || "";
    const time = part("time");
    time.textContent = step.t ? `Video ${step.t}` : "";
    time.hidden = !step.t;
    [...dots.children].forEach((dot, i) => {
      dot.classList.toggle("done", i < index);
      dot.classList.toggle("now", i === index);
    });
    root.querySelector('[data-do="back"]').disabled = index === 0;
    root.querySelector('[data-do="next"]').textContent = index === S.steps.length - 1 ? "Start again ⟲" : "Next ▶";
  }
  function go(to, snap) {
    index = clamp(to, 0, S.steps.length - 1);
    const { state, cam: name } = fold(index);
    camName = name;
    if (snap) root.classList.add("k3-snap");
    paint(state, S.steps[index]);
    if (snap) {
      void root.offsetWidth;
      root.classList.remove("k3-snap");
      cam = goal();
      draw();
    } else {
      play(state, S.steps[index]);
      wake();
    }
    words();
  }
  const next = () => go(index === S.steps.length - 1 ? 0 : index + 1);
  const back = () => go(index - 1);
  const again = () => {
    const { state } = fold(index);
    play(state, S.steps[index]);
  };
  const zoom = (factor) => {
    user.zoom = clamp(user.zoom * factor, 0.45, 5);
    wake();
  };
  const resetView = () => {
    user.yaw = 0;
    user.pitch = 0;
    user.zoom = 1;
    wake();
  };
  const actions = { back, next, again, view: resetView, in: () => zoom(1.25), out: () => zoom(0.8) };
  root.querySelectorAll("[data-do]").forEach((button) => button.addEventListener("click", () => actions[button.dataset.do]()));

  // ---------- pointer and keys ----------
  let press = null;
  stage.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    press = { x: event.clientX, y: event.clientY, yaw: user.yaw, pitch: user.pitch, id: event.pointerId };
  });
  stage.addEventListener("pointermove", (event) => {
    if (!press || event.pointerId !== press.id) return;
    const dx = event.clientX - press.x;
    const dy = event.clientY - press.y;
    if (!dragging && Math.hypot(dx, dy) > 5) {
      dragging = true;
      stage.setPointerCapture(press.id);
      stage.classList.add("dragging");
    }
    if (!dragging) return;
    user.yaw = press.yaw - dx * 0.3;
    user.pitch = press.pitch - dy * 0.25;
    wake();
  });
  const release = (event) => {
    if (!press || event.pointerId !== press.id) return;
    const wasDrag = dragging;
    press = null;
    dragging = false;
    stage.classList.remove("dragging");
    if (!wasDrag && event.type === "pointerup") next();
  };
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);
  stage.addEventListener(
    "wheel",
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      zoom(Math.exp(-event.deltaY * 0.01));
    },
    { passive: false },
  );
  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key;
    const map = { ArrowRight: next, " ": next, Enter: next, ArrowLeft: back, Backspace: back, r: again, R: again, v: resetView, V: resetView, Home: () => go(0), End: () => go(S.steps.length - 1), "+": actions.in, "=": actions.in, "-": actions.out };
    if (!map[key]) return;
    if (event.target.closest("button") && (key === " " || key === "Enter")) return;
    event.preventDefault();
    map[key]();
  });
  new ResizeObserver(() => cam && draw()).observe(stage);

  // ---------- inside the study page ----------
  let host = null;
  try {
    host = window.frameElement;
  } catch {
    host = null;
  }
  if (host) {
    document.documentElement.classList.add("k3-embed");
    const fit = () => {
      host.style.height = `${Math.ceil(root.getBoundingClientRect().height) + 4}px`;
    };
    new ResizeObserver(fit).observe(root);
    let el = host.parentElement;
    let colour = "";
    while (el && !colour) {
      const bg = getComputedStyle(el).backgroundColor;
      if (bg && !/rgba\(.*,\s*0\)$|transparent/.test(bg)) colour = bg;
      el = el.parentElement;
    }
    const rgb = (colour.match(/[\d.]+/g) || [20, 20, 20]).map(Number);
    if (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2] > 150) document.documentElement.dataset.theme = "light";
  }

  go(0, true);
  window.__k3 = { go, next, back, again, user, wake, get index() { return index; }, get cam() { return cam; } };
})();
