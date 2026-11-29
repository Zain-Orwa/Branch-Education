# kit3d: a 3D stage you step through with clicks

One figure is one page: a 3D picture with real perspective, a caption, and Back / Next / Again
buttons. Nothing plays by itself. The reader clicks for each step, can go back, can play a
step again, and can drag the picture to look around it.

- `stage.mjs`: build-time helpers. They return HTML strings.
- `runtime.js`, `stage.css`: inlined into every page by `page()`.
- `shots.mjs`: screenshots of chosen steps, tiled into one picture.

A figure is a file `parts/bNN.mjs` that default-exports a scene. Read
`../how-cpus-work/parts/b11.mjs` first: it is the reference.

```js
import * as k from "../../kit3d/stage.mjs";
export default { id: "b05", part: "Part 5", title: "…", world, hud, views, steps, css, note };
```

Build and look (run from `figures/how-cpus-work`):

```sh
node build.mjs b05                                   # writes out/b05.html, checks every id
node ../kit3d/shots.mjs out/b05.html all             # every step, small, in one sheet
node ../kit3d/shots.mjs out/b05.html 2,5 --cols 2 --cell 960          # close look
node ../kit3d/shots.mjs out/b05.html 3 --yaw 50 --pitch 15            # as if dragged around
```

`shots.mjs` starts headless Chrome, so it needs the Bash sandbox off. It writes
`out/shots/b05-sheet.jpg`; read that picture.

## The world

Axes: **x right, y toward the viewer (front), z up**. Units are CSS px. A group or face sits
at left/top 0 and is placed only by its transform.

| Helper | What it makes |
|---|---|
| `k.box({ id, at, size: [w, d, h], color, top, front, left, right, back, r, colors, res })` | A solid box. `at` is its back-left-bottom corner. `top`, `front`… are HTML printed on that face. `r` rounds the corners. `colors: { top, front, … }` overrides a face. A colour may be `rgba(…)` for glass. |
| `k.cyl({ id, at, r, h, color, top, n })` | A round post or disc. `at` is the centre of its base. |
| `k.plane({ id, at, size: [w, d], bg, html, r, res })` | A flat sheet lying down. `at` is its back-left corner. |
| `k.wall({ id, at, size: [w, h], dir, bg, html })` | A flat sheet standing up. `at` is its bottom-left corner as you face it. `dir`: `front` (faces the viewer), `back`, `left`, `right`. Seen from one side only: add a second wall with the opposite `dir` if it must show from behind. |
| `k.group({ id, at, rot: [rx, ry, rz], scale }, …children)` | Children are placed relative to `at`. Steps move, turn (degrees), scale, show and hide a group. `rot: [-65, 0, 0]` tips a group's top toward the viewer. |
| `k.label({ id, at, text, cls, stem })` | A name plate that always faces the viewer, standing on the point `at`. `stem` is the height of the thin line under it. Classes: `big`, `small`, `plain`, `dark`, and from `props.mjs` `card`, `green`, `blue`. |
| `k.shadow({ at, size, blur })` | A soft shadow on a surface. Put one under every object. |
| `k.face({ o, u, v, w, h, … })` | Any flat rectangle: `o` its top-left corner, `u` and `v` unit vectors along its width and height. For slanted things. |
| `k.tex(file, crop, full, size)` | CSS that shows a crop of a picture on a face. |
| `k.shade(hex, f)`, `k.mix(a, b, t)` | Colour helpers. |

Rules that keep the 3D true:

1. Only groups and faces live in the world. **Never** put `opacity`, `overflow`, `filter` or
   `clip-path` on a group: the browser flattens its children. To hide a group, use `off: true`
   or a step's `hide`.
2. Print (text, tables, drawings, pictures) goes **inside a face** as ordinary HTML or inline
   SVG. Give inner elements a `data-id` to change them from a step.
3. Two faces must never lie in exactly the same plane. Lift the upper one by 0.5 or more.
4. A face with print is drawn at 2 times its size so text stays sharp (`res: 2`). Use `res: 3`
   for small print the camera comes close to, and `res: 1` for very large planes.
5. Keep a figure under about 450 faces (the build prints the count).

Ids: any helper with `id`, and any inner element with `data-id="…"`. Ids must be unique;
the build fails on a duplicate or on a step that names an unknown id. To start hidden: `off: true`
on a helper, or the attribute `data-off` on an inner element (not a class).

## The camera

`views: { name: { at: [x, y, z], dist, yaw, pitch } }`

- `at`: the point the camera looks at (it lands in the middle of the picture).
- `dist`: 1600 shows 1 unit as 1 px on the 960 × 540 stage. 800 is twice as close.
- `pitch`: 0 looks straight down, 90 looks from the side. 40 to 55 is the usual desk view.
- `yaw`: turns around the vertical axis.

A step's `cam` names a view and stays until another step changes it. Move the camera close to
whatever the step is about, as the video does. The reader's drag is added on top.

## Steps

```js
{ t: "17:32",              // the video time this step matches (shown in the corner)
  head: "Fetch · PC + 1",  // short name
  say: "One or two plain sentences. <b>Bold</b> the key word.",
  cam: "sheet",
  set: { pc: { text: "004" }, "dec.lid": { at: [0, -84, 86], rot: [-62, 0, 0] }, lamp: { cls: "on" }, bar: { css: { width: "20%" } } },
  show: ["card.fn"], hide: ["card.bit"],
  hi: ["pc"],              // highlighted during this step only
  flash: ["pc"],           // blinks once on entry
  run: [{ id: "pkt", via: [[184, -36, 3], [0, -36, 3], [0, 24, 3]], ms: 1500 }] }
```

- `set` changes last until changed again: `at`, `rot`, `scale` (groups and boxes), `show`,
  `cls` (replaces the classes set by earlier steps), `text` (innerHTML), `css` (style
  properties, also custom properties), `ms` (how long this move takes).
- The picture at step k is the start picture plus every `set` up to k. So Back and the dots
  work in any order. Write steps so that this is true: never rely on what an animation did.
- `run` moves a group along points and leaves it at the last one. It plays on a click and on
  Again. One click = one small thing: if a value travels and then is written down, that is
  two steps.
- Groups glide to a new `at` or `rot` by themselves (0.8 s), so "lift the lid" is just a `set`.

## Flat things on top (`hud`)

`hud` is HTML drawn flat over the stage, for the video's big titles and counters. Children are
`position: absolute`; use `%` for places and `calc(28 * var(--u))` for sizes (`--u` is 1/960
of the stage width). They take `data-id` like everything else.

## Checking a figure

Build it, then look at every step in a sheet, then look at the hard steps close up and from a
dragged angle. Fix what is cut off, hidden behind something, unreadable, or floating. The
console must be clean.
