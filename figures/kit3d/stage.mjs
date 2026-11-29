// kit3d: a small CSS 3D stage for study figures.
//
// World axes: x to the right, y toward the viewer (the front), z up. Units are CSS px.
// Every helper returns an HTML string. Anything with an `id` can be changed by a step:
// moved, turned, shown, hidden, given a class, or given new text.
//
// Rules that keep the 3D true:
// - Only `.g` groups and `.f` faces live in the world. Never put opacity, overflow,
//   filter or clip-path on a group: the browser would flatten its children.
// - Print (text, tables, drawings) goes inside a face as ordinary HTML or SVG.
// - Two faces must never lie in exactly the same plane. Lift the upper one by 0.5.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const n2 = (value) => String(Math.round(value * 100) / 100);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v) => {
  const length = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
};

// ---------- colour ----------
export function rgbOf(colour) {
  const hex = colour.replace("#", "");
  const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}
export function shade(colour, factor) {
  if (!colour.startsWith("#")) return colour;
  const [r, g, b] = rgbOf(colour).map((c) => Math.max(0, Math.min(255, Math.round(c * factor))));
  return `rgb(${r},${g},${b})`;
}
export function mix(a, b, t) {
  const [x, y] = [rgbOf(a), rgbOf(b)];
  const out = x.map((c, i) => Math.round(c + (y[i] - c) * t));
  return `#${out.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}
const LIGHT = unit([-0.4, 0.5, 0.77]);
// How bright a face with this normal is: the top is 1, the front about 0.85, the dark side 0.56.
export const lit = (normal) => 0.56 + (0.44 * Math.max(0, dot(unit(normal), LIGHT))) / LIGHT[2];

// ---------- the one real primitive ----------
// A flat rectangle anywhere in space. `o` is its top-left corner, `u` the direction of its
// width and `v` the direction of its height (both unit vectors, at right angles).
export function face({ o, u, v, w, h, bg, html = "", cls = "", id, style = "", r, off, res }) {
  // `res` draws the face's print at 2 or 3 times the size and shrinks it back, so small
  // text stays sharp when the camera comes close. Faces with print default to 2.
  const K = res || (html ? 2 : 1);
  const n = cross(u, v);
  const m = [u[0] / K, u[1] / K, u[2] / K, 0, v[0] / K, v[1] / K, v[2] / K, 0, n[0], n[1], n[2], 0, o[0], o[1], o[2], 1].map((x) => String(Math.round(x * 10000) / 10000)).join(",");
  const radius = (scale) => (r ? `border-radius:${typeof r === "number" ? `${n2(r * scale)}px` : r};` : "");
  const look = `${bg ? `background:${bg};` : ""}${style}`;
  const head = `<div class="f${cls ? ` ${cls}` : ""}"${id ? ` data-id="${id}"` : ""}${off ? " data-off" : ""} style="width:${n2(w * K)}px;height:${n2(h * K)}px;transform:matrix3d(${m});${radius(K)}`;
  if (K === 1) return `${head}${look}">${html}</div>`;
  return `${head}"><div class="z" style="zoom:${K};width:${n2(w)}px;height:${n2(h)}px;${radius(1)}${look}">${html}</div></div>`;
}

// A flat sheet lying down, seen from above. `at` is its back-left corner.
export function plane({ at = [0, 0, 0], size, bg, html = "", cls = "", id, style = "", r, off, res }) {
  return face({ o: at, u: [1, 0, 0], v: [0, 1, 0], w: size[0], h: size[1], bg, html, cls, id, style, r, off, res });
}

const WALLS = { front: [1, 0, 0], back: [-1, 0, 0], left: [0, 1, 0], right: [0, -1, 0] };
// A flat sheet standing up. `at` is its bottom-left corner as you face it, `size` is [width, height].
// dir "front" faces the viewer, "back" faces away, "left" and "right" face the sides.
export function wall({ at = [0, 0, 0], size, dir = "front", bg, html = "", cls = "", id, style = "", r, off, res }) {
  return face({ o: [at[0], at[1], at[2] + size[1]], u: WALLS[dir], v: [0, 0, -1], w: size[0], h: size[1], bg, html, cls, id, style, r, off, res });
}

// ---------- groups ----------
const attrs = ({ id, at, rot, scale, off, dyn }) =>
  `${id ? ` data-id="${id}"` : ""}${at ? ` data-at="${at.map(n2).join(",")}"` : ""}${rot ? ` data-rot="${rot.map(n2).join(",")}"` : ""}${scale != null ? ` data-scale="${scale}"` : ""}${off ? " data-off" : ""}${dyn ? ` data-cls="${dyn}"` : ""}`;
const transformOf = ({ at = [0, 0, 0], rot, scale }) =>
  `translate3d(${n2(at[0])}px,${n2(at[1])}px,${n2(at[2])}px)${rot ? ` rotateZ(${n2(rot[2])}deg) rotateY(${n2(rot[1])}deg) rotateX(${n2(rot[0])}deg)` : ""}${scale != null && scale !== 1 ? ` scale3d(${scale},${scale},${scale})` : ""}`;

// A group: its children are placed relative to `at`. Steps can move it (`at`), turn it
// (`rot`, degrees about x, y, z), scale it, show or hide it.
export function group(options, ...children) {
  const { cls = "" } = options;
  return `<div class="g${cls ? ` ${cls}` : ""}"${attrs(options)} style="transform:${transformOf(options)}">${children.flat(9).join("")}</div>`;
}

// ---------- solids ----------
const sideFill = (colour, factor) => `linear-gradient(${shade(colour, factor * 1.03)},${shade(colour, factor * 0.9)})`;

function roundedOutline(w, d, r, steps) {
  // Clockwise seen from above, starting on the back edge.
  if (!r) return [[0, 0], [w, 0], [w, d], [0, d]];
  const points = [];
  const corners = [
    [w - r, r, -90],
    [w - r, d - r, 0],
    [r, d - r, 90],
    [r, r, 180],
  ];
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= steps; i += 1) {
      const a = ((start + (90 * i) / steps) * Math.PI) / 180;
      points.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  }
  return points;
}

// The standing sides of a shape drawn on the floor (outline clockwise seen from above).
function sides(outline, z, h, colour, extra = {}) {
  const out = [];
  for (let i = 0; i < outline.length; i += 1) {
    const a = outline[i];
    const b = outline[(i + 1) % outline.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 0.01) continue;
    // The face is seen from outside, so its width runs from b back to a.
    const u = [(a[0] - b[0]) / length, (a[1] - b[1]) / length, 0];
    const normal = cross(u, [0, 0, -1]);
    const key = Math.abs(normal[1]) > 0.99 ? (normal[1] > 0 ? "front" : "back") : Math.abs(normal[0]) > 0.99 ? (normal[0] > 0 ? "right" : "left") : "";
    const wide = length > 8;
    out.push(
      face({
        o: [b[0], b[1], z + h],
        u,
        v: [0, 0, -1],
        w: length + (key ? 0.3 : 0.8),
        h,
        bg: (key && extra.colors?.[key]) || (extra.smooth ? shade(colour, lit(normal)) : sideFill(colour, lit(normal))),
        html: key && wide ? extra[key] || "" : "",
        cls: `side${key ? ` flat ${key}` : ""}`,
        res: extra.res,
      }),
    );
  }
  return out.join("");
}

// A box. `at` is its back-left-bottom corner, `size` is [width, depth, height].
// `top`, `front`, `left`, `right`, `back` are HTML printed on those faces. `r` rounds the corners.
// `colors` overrides a face colour: { top, front, back, left, right }.
export function box({ id, at = [0, 0, 0], size, color = "#888", colors = {}, top = "", front = "", left = "", right = "", back = "", r = 0, cls = "", topCls = "", topStyle = "", rot, scale, off, dyn, steps = 3, res, sideRes }) {
  const [w, d, h] = size;
  const radius = Math.min(r, w / 2, d / 2);
  const body =
    sides(roundedOutline(w, d, radius, steps), 0, h, color, { front, left, right, back, colors, res: sideRes }) +
    face({ o: [0, 0, h], u: [1, 0, 0], v: [0, 1, 0], w, h: d, bg: colors.top || color, html: top, cls: `top${topCls ? ` ${topCls}` : ""}`, r: radius, style: topStyle, res });
  return group({ id, at, rot, scale, cls: `box${cls ? ` ${cls}` : ""}`, off, dyn }, body);
}

// A round post or disc standing on z. `at` is the centre of its base.
export function cyl({ id, at = [0, 0, 0], r, h, color = "#888", colors = {}, top = "", n = 20, cls = "", topCls = "", rot, scale, off, dyn, res }) {
  const outline = [];
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2;
    outline.push([r * Math.cos(a), r * Math.sin(a)]);
  }
  const body =
    sides(outline, 0, h, colors.side || color, { smooth: true }) +
    face({ o: [-r, -r, h], u: [1, 0, 0], v: [0, 1, 0], w: r * 2, h: r * 2, bg: colors.top || color, html: top, cls: `top${topCls ? ` ${topCls}` : ""}`, r: "50%", res });
  return group({ id, at, rot, scale, cls: `cyl${cls ? ` ${cls}` : ""}`, off, dyn }, body);
}

// A soft shadow on a surface, under an object. `at` is its back-left corner.
export function shadow({ at, size, blur = 10, strength = 0.35, r = 6, id }) {
  return plane({ at, size, id, cls: "shadow", r, style: `background:rgba(0,0,0,${strength});filter:blur(${blur}px);` });
}

// A label that always faces the viewer. `at` is the point it stands on. `stem` is the height
// of the thin line under it (0 for none). The text is HTML.
export function label({ id, at, text, cls = "", stem = 0, off, dyn, scale }) {
  return `<div class="g bill${cls ? ` ${cls}` : ""}"${attrs({ id, at, off, dyn, scale })} style="transform:${transformOf({ at, scale })}"><div class="g face-me"><div class="f tag" style="--stem:${stem}px"><span class="tag-text"${id ? ` data-id="${id}.text"` : ""}>${text}</span>${stem ? '<i class="stem"></i>' : ""}</div></div></div>`;
}

// A picture cut from a video frame, as CSS for a face of size [w, h].
// `crop` is [x, y, width, height] in the picture's own pixels, `full` is the picture's [width, height].
export function tex(file, crop, full, size) {
  const sx = size[0] / crop[2];
  const sy = size[1] / crop[3];
  return `background-image:url(${file});background-size:${n2(full[0] * sx)}px ${n2(full[1] * sy)}px;background-position:${n2(-crop[0] * sx)}px ${n2(-crop[1] * sy)}px;background-repeat:no-repeat;`;
}

// ---------- the page ----------
const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// scene: { id, part, title, world, hud, views, start, steps, css, note }
// - world: HTML of the 3D world. hud: flat HTML on top of the stage (titles and counters).
// - views: { name: { at: [x, y, z], dist, yaw, pitch } }. dist 1600 shows 1 unit as 1 px
//   on a 960 px wide stage; pitch 0 looks straight down, 90 looks from the side.
// - steps: [{ head, say, t, cam, set, show, hide, hi, flash, run }]. See runtime.js.
// - note: one sentence under the figure saying what was added that the video does not show.
export function page(scene) {
  const css = readFileSync(join(HERE, "stage.css"), "utf8");
  const runtime = readFileSync(join(HERE, "runtime.js"), "utf8");
  const data = { views: scene.views, start: scene.start || Object.keys(scene.views)[0], steps: scene.steps };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(scene.part)} · ${esc(scene.title)}</title>
<style>${css}${scene.css || ""}</style>
</head>
<body>
<figure class="k3" data-figure="${scene.id}">
  <header class="k3-top"><span class="k3-part">${esc(scene.part)}</span><span class="k3-title">${esc(scene.title)}</span><span class="k3-hint">Click the picture or press → for the next step · drag to look around</span></header>
  <div class="k3-stage" tabindex="0" aria-label="${esc(scene.title)}: a 3D picture you step through">
    <div class="k3-world">${scene.world}</div>
    <div class="k3-hud">${scene.hud || ""}</div>
    <div class="k3-time" data-time></div>
  </div>
  <div class="k3-panel">
    <div class="k3-say" aria-live="polite"><span class="k3-count" data-count></span><b class="k3-head" data-head></b><p class="k3-text" data-say></p></div>
    <div class="k3-controls">
      <button type="button" data-do="back" title="One step back (←)">◀ Back</button>
      <button type="button" data-do="next" class="k3-main" title="Next step (→ or Space)">Next ▶</button>
      <button type="button" data-do="again" title="Play this step again (R)">↻ Again</button>
      <div class="k3-dots" data-dots></div>
      <button type="button" data-do="out" title="Further away (−)">−</button>
      <button type="button" data-do="in" title="Closer (+)">+</button>
      <button type="button" data-do="view" title="Put the picture back where it was (V)">Reset view</button>
    </div>
  </div>
  ${scene.note ? `<figcaption class="k3-note">${scene.note}</figcaption>` : ""}
</figure>
<script>window.STAGE=${JSON.stringify(data).replace(/</g, "\\u003c")};</script>
<script>${runtime}</script>
</body>
</html>`;
}
