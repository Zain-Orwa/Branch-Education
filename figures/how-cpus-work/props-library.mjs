// The library from the video, as 3D objects for the kit3d stage: the hall with its floor and
// its two walls of bookshelves, the legs of the table, the lamp, the white cart, the robot,
// books that move, and the video's dark glass plates and glowing signs.
//
// It is made to stand around the desk of props.mjs. The green mat is z = 0 and the desk is
// centred on the origin, so the hall floor is LIB.floor (z = -700) and the hall runs along y:
// the far end is at -y, the viewer stands at +y, the shelves are the walls at x = -1700 and +1700.
//
// Exports (keep them stable, other parts import them):
//   LIB         standard places and sizes
//   LIB_CSS     the CSS for everything here; add it after DESK_CSS
//   hall()      floor + bookshelves        ids: <id>, <id>.floor, <id>.shelves
//   tableLegs() the apron and four legs under props.mat()
//   lamp()      the green desk lamp        cpuPlate()  the brass "CPU" plate
//   cart()      the white cart (DRAM)      ids: <id>, <id>.books, <id>.glow
//   robot()     the controller             ids: <id>, <id>.body
//   closedBook() a closed book that a step can move
//   plate()     a dark glass plate lying over the desk, with the video's words on it
//   plateText() the usual title + lines for a plate
import * as k from "../kit3d/stage.mjs";
import { C } from "./props.mjs";

export const LIB = {
  floor: -700, // z of the hall floor
  wall: 1700, // the shelf fronts are at x = -wall and x = +wall
  storey: 1500, // height of one storey of shelves
  far: -7140, // y of the far end of the hall
  near: 5520, // y of the near end
  cart: [1010, -60, -700], // the cart's place: the centre of its footprint, on the floor
  robot: [-1010, -200, -700], // the robot's place: the point on the floor under it
  shelfSpot: [1640, -200, -60], // where a book leaves the right-hand shelves (book centre)
  cartSpot: [1010, 0, -80], // on the cart's top shelf (book centre, book lying flat)
  white: "#ecebee",
  green: "#6cf08a",
};

// ---------- small helpers ----------
// The four standing sides of a box, without a top: cheaper than k.box where the top is never seen.
function tube(at, size, colour) {
  const [x, y, z] = at;
  const [w, d, h] = size;
  const tone = (normal) => `linear-gradient(${k.shade(colour, k.lit(normal) * 1.03)},${k.shade(colour, k.lit(normal) * 0.88)})`;
  return [
    k.wall({ at: [x, y + d, z], size: [w, h], dir: "front", bg: tone([0, 1, 0]) }),
    k.wall({ at: [x + w, y, z], size: [w, h], dir: "back", bg: tone([0, -1, 0]) }),
    k.wall({ at: [x, y, z], size: [d, h], dir: "left", bg: tone([-1, 0, 0]) }),
    k.wall({ at: [x + w, y + d, z], size: [d, h], dir: "right", bg: tone([1, 0, 0]) }),
  ].join("");
}

// A round shape turned on a lathe. `profile` is [[z, radius], ...] from the bottom up; `n` is the
// number of flat strips around, `turn` turns the strips (0.5 puts a seam at the front instead of
// the middle of a strip). `paint(band, strip, normal)` returns the CSS background of a strip.
function lathe(profile, n, paint, turn = 0) {
  const out = [];
  const half = Math.PI / n;
  for (let band = 0; band < profile.length - 1; band += 1) {
    const [z0, r0] = profile[band];
    const [z1, r1] = profile[band + 1];
    const chord0 = 2 * r0 * Math.sin(half);
    const chord1 = 2 * r1 * Math.sin(half);
    const m0 = r0 * Math.cos(half);
    const m1 = r1 * Math.cos(half);
    const slant = Math.hypot(m1 - m0, z1 - z0);
    const width = Math.max(chord0, chord1) + 1.2;
    for (let strip = 0; strip < n; strip += 1) {
      const a = ((strip + turn) / n) * Math.PI * 2;
      const [ca, sa] = [Math.cos(a), Math.sin(a)];
      const u = [sa, -ca, 0];
      const v = [((m0 - m1) * ca) / slant, ((m0 - m1) * sa) / slant, (z0 - z1) / slant];
      const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const o = [m1 * ca - (u[0] * width) / 2, m1 * sa - (u[1] * width) / 2, z1];
      const x = (c) => [((width - c) / 2 - 0.6).toFixed(2), ((width + c) / 2 + 0.6).toFixed(2)];
      const [a1, b1] = x(chord1);
      const [a0, b0] = x(chord0);
      out.push(k.face({ o, u, v, w: width, h: slant + 0.6, bg: paint(band, strip, normal), style: `clip-path:polygon(${a1}px 0,${b1}px 0,${b0}px 100%,${a0}px 100%);`, cls: "lathe" }));
    }
  }
  return out.join("");
}

// ---------- the hall: floor and bookshelves ----------
// Built at a quarter of its size inside a group that is scaled 4 times, so that the very large
// faces stay small for the browser. Two storeys of shelves on each side, white pillars every
// three bookcases, a balcony ledge between the storeys. The book spines are tex/lib-shelf.jpg, a
// straightened crop of the video's shelves (three bookcases wide).
//
// The walls are like a doll's house: every face looks into the hall, so a wall disappears when
// the reader drags the camera behind it, and the table stays in view from every side.
// ids: <id> (everything), <id>.floor, <id>.shelves, <id>.glow.left / <id>.glow.right (a green
// light over the shelves, hidden until shown: the video lights the shelves green for the SSD).
export function hall({ id = "hall", shelves = true } = {}) {
  const S = 4;
  const q = (value) => value / S;
  const { wall: X, storey: H, far: Y0, near: Y1 } = LIB;
  const long = Y1 - Y0;
  const module = 2110; // three bookcases and one pillar
  const ledge = 110;
  const top = H * 2 + ledge;
  const stone = "#d9d4ce";
  const floorW = 5200;
  const mid = q(floorW / 2);
  const inlay = (x) => `linear-gradient(90deg,transparent ${mid + q(x) - 4}px,#26221f ${mid + q(x) - 4}px,#26221f ${mid + q(x) + 4}px,transparent ${mid + q(x) + 4}px)`;
  const floor = k.plane({
    at: [q(-floorW / 2), q(Y0), 0],
    size: [q(floorW), q(long)],
    cls: "lib-floor",
    style: `background:${[-1500, -1400, 1400, 1500].map(inlay).join(",")},linear-gradient(90deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.55) 50%,rgba(255,255,255,0) 70%),linear-gradient(#e4e6ea,#c9ccd2);`,
  });
  const side = (sign) => {
    const front = sign * q(X);
    const dir = sign > 0 ? "left" : "right"; // the way the wall looks: into the hall
    const y = sign > 0 ? q(Y0) : q(Y1); // where a face of this wall starts
    const inward = (out, z, h, extra) => k.wall({ at: [front - sign * q(out), y, z], size: [q(long), h], dir, ...extra });
    const books = (z, res) => inward(0, z, q(H), { res, cls: "lib-books", style: `background:#3a2014 url(tex/lib-shelf.jpg) 0 0/${q(module)}px 100% repeat-x;` });
    const flat = (x0, x1, z, up, colour) => (up ? k.plane({ at: [Math.min(x0, x1), q(Y0), z], size: [Math.abs(x1 - x0), q(long)], bg: colour }) : k.face({ o: [Math.min(x0, x1), q(Y1), z], u: [1, 0, 0], v: [0, -1, 0], w: Math.abs(x1 - x0), h: q(long), bg: colour }));
    const parts = [
      books(0, 2),
      books(q(H + ledge), 1),
      // The balcony ledge: its front, its top and its underside.
      inward(120, q(H), q(ledge), { bg: `linear-gradient(${stone},${k.shade(stone, 0.86)})` }),
      flat(front - sign * q(120), front, q(H + ledge), true, k.shade(stone, 1.04)),
      flat(front - sign * q(120), front, q(H), false, k.shade(stone, 0.62)),
      // The cornice on top, and the top of the wall.
      inward(60, q(top), q(70), { bg: k.shade(stone, 0.95) }),
      flat(front - sign * q(60), front + sign * q(400), q(top + 70), true, k.shade(stone, 1.02)),
    ];
    // The pillars: a front and two slanted sides, all looking into the hall.
    const r2 = Math.SQRT1_2;
    for (let py = Y1 - module; py > Y0 + 10; py -= module) {
      const px = front - sign * q(60);
      const slant = (o, u) => k.face({ o: [o[0], o[1], q(top)], u, v: [0, 0, -1], w: q(60) / r2 + 0.3, h: q(top), bg: k.shade(stone, u[1] * sign > 0 ? 0.9 : 0.74) });
      parts.push(
        k.wall({ at: [px, q(sign > 0 ? py - 110 : py + 110), 0], size: [q(220), q(top)], dir, bg: `linear-gradient(${stone},${k.shade(stone, 0.9)})` }),
        sign > 0 ? slant([px, q(py + 110)], [r2, r2, 0]) : slant([front, q(py + 170)], [r2, -r2, 0]),
        sign > 0 ? slant([front, q(py - 170)], [-r2, r2, 0]) : slant([px, q(py - 110)], [-r2, -r2, 0]),
      );
    }
    parts.push(k.wall({ id: `${id}.glow.${sign > 0 ? "right" : "left"}`, at: [front - sign * q(8), y, 0], size: [q(long), q(top)], dir, off: true, cls: "lib-glow" }));
    return parts.join("");
  };
  // The far end: the glass vault of the video, as one flat wall.
  const end = k.wall({ at: [q(-X - 400), q(Y0), 0], size: [q(X * 2 + 800), q(top + 70)], dir: "front", cls: "lib-end" });
  return k.group(
    { id },
    k.group({ id: `${id}.floor`, at: [0, 0, LIB.floor], scale: S }, floor),
    k.group({ id: `${id}.shelves`, at: [0, 0, LIB.floor], scale: S, off: !shelves }, side(-1), side(1), end),
  );
}

// ---------- the table's legs ----------
// props.mat() is only the table top. This adds the apron, four legs and the shadow on the floor.
export function tableLegs({ id = "legs" } = {}) {
  const wood = "#6f3a22";
  const F = LIB.floor;
  const leg = (x, y) => tube([x - 34, y - 34, -190], [68, 68, 166], wood) + tube([x - 22, y - 22, F + 46], [44, 44, -190 - F - 46], k.mix(wood, "#000000", 0.08)) + tube([x - 30, y - 30, F], [60, 60, 46], wood);
  return k.group(
    { id },
    k.shadow({ at: [-660, -400, F + 1.5], size: [1320, 900], blur: 46, strength: 0.3, r: 40 }),
    tube([-590, -390, -110], [1180, 780, 86], wood),
    leg(-560, -360),
    leg(560, -360),
    leg(-560, 360),
    leg(560, 360),
  );
}

// ---------- the lamp and the brass plate ----------
// The green lamp at the back of the table. `at` is the centre of its foot, on the mat.
export function lamp({ id = "lamp", at = [0, -352, 0] } = {}) {
  const brass = "#b9974f";
  return k.group(
    { id, at },
    k.shadow({ at: [-44, -22, 0.4], size: [96, 60], blur: 8, strength: 0.3 }),
    k.box({ at: [-40, -26, 0.8], size: [80, 52, 12], color: brass }),
    k.cyl({ at: [0, 0, 12.8], r: 5, h: 196, color: brass, n: 6 }),
    k.box({ at: [-125, -34, 200], size: [250, 68, 46], color: "#35b34a", front: '<div class="lib-shade"></div>', back: '<div class="lib-shade"></div>' }),
  );
}
// The brass plate with "CPU" that lies next to the lamp from part 6 on. `at` is its back-left corner.
export function cpuPlate({ id = "cpuplate", at = [70, -372, 0], off = false } = {}) {
  return k.group({ id, at, off }, k.shadow({ at: [2, 3, 0.4], size: [118, 40], blur: 4, strength: 0.3 }), k.box({ at: [0, 0, 0.8], size: [116, 38, 5], color: "#c2a35c", r: 5, steps: 1, top: '<div class="lib-cpu">CPU</div>', res: 3 }));
}

// ---------- the cart: the DRAM ----------
// The white cart that carries a small stack of books between the shelves and the table.
// `at` is the centre of its footprint, on the floor; it is long along y and floats above the floor.
// ids: <id>, <id>.books (the row of books on its middle shelf), <id>.glow (the green light under it).
export function cart({ id = "cart", at = LIB.cart, rot, books = true, off = false } = {}) {
  const white = LIB.white;
  const spines = (x) => `<div style="position:absolute;inset:0;${k.tex("tex/lib-shelf.jpg", [x, 136, 250, 96], [1000, 800], [236, 178])}"></div>`;
  // An end of the cart: a slab with a round top. It is a flat box with round corners, stood up.
  const end = (y, sign) =>
    k.group(
      { at: [0, y, 130], rot: [-90 * sign, 0, 0] },
      k.box({ at: [-150, sign > 0 ? -740 : 0, 0], size: [300, 740, 96], color: white, r: 128, steps: 2, cls: "lib-up", top: `<div class="lib-badge${sign > 0 ? "" : " flip"}"><i></i></div>` }),
      k.face({ o: [150, sign > 0 ? -740 : 0, 0], u: [-1, 0, 0], v: [0, 1, 0], w: 300, h: 740, bg: "#dcdbe0", r: 128 }),
    );
  return k.group(
    { id, at, rot, off },
    k.plane({ id: `${id}.glow`, at: [-190, -400, 1], size: [380, 800], cls: "lib-hover" }),
    k.shadow({ at: [-170, -380, 1.6], size: [340, 760], blur: 30, strength: 0.22, r: 60 }),
    tube([-45, -245, 44], [90, 90, 46], "#7df59a"),
    tube([-45, 155, 44], [90, 90, 46], "#7df59a"),
    k.box({ at: [-150, -360, 90], size: [300, 720, 70], color: white, r: 36, steps: 1 }),
    end(264, 1),
    end(-264, -1),
    k.box({ at: [-138, -264, 380], size: [276, 528, 18], color: white }),
    k.box({ at: [-138, -264, 600], size: [276, 528, 18], color: white }),
    k.group({ id: `${id}.books`, at: [0, 0, 398], off: !books }, k.box({ at: [-118, -250, 0], size: [236, 190, 178], color: "#3a3f55", left: spines(402), right: spines(712), front: spines(60), back: spines(402), top: '<div class="lib-pages"></div>' })),
  );
}

// ---------- the robot: the control unit ----------
// The white egg that floats over the floor, with a black face and green eyes.
// `at` is the point on the floor under it. ids: <id>, <id>.body (lift or turn it), <id>.glow.
export function robot({ id = "robot", at = LIB.robot, rot, off = false } = {}) {
  const n = 10;
  const profile = [[0, 96], [56, 190], [210, 250], [370, 228], [500, 150], [580, 30]];
  const paint = (band, strip, normal) => {
    // The two strips at the front are the black face, on the middle bands.
    const face = band >= 1 && band <= 3 && (strip === 2 || strip === 3);
    if (face) return `linear-gradient(${k.shade("#1b1f21", k.lit(normal) * 1.2)},#050606)`;
    return `linear-gradient(${k.shade(LIB.white, Math.min(1.04, k.lit(normal) * 1.1))},${k.shade(LIB.white, Math.min(1, k.lit(normal) * 0.98))})`;
  };
  const eyes = '<div class="lib-eyes"><i></i><i></i></div>';
  return k.group(
    { id, at, rot, off },
    k.plane({ id: `${id}.glow`, at: [-210, -210, 1], size: [420, 420], cls: "lib-hover round" }),
    k.shadow({ at: [-200, -190, 1.6], size: [400, 400], blur: 40, strength: 0.2, r: 200 }),
    k.group(
      { id: `${id}.body`, at: [0, 0, 330] },
      k.cyl({ at: [0, 0, -36], r: 84, h: 36, color: "#7df59a", n: 10 }),
      lathe(profile, n, paint),
      k.wall({ at: [-70, 252, 236], size: [140, 56], dir: "front", html: eyes, res: 2 }),
    ),
  );
}

// ---------- a closed book that can move ----------
// `at` is the centre of its underside. `cover` is HTML printed on the cover (the top).
export function closedBook({ id, at = [0, 0, 0], size = [150, 200, 26], color = C.cover, cover = "", rot, off = false, res = 2 } = {}) {
  const [w, d, h] = size;
  const pages = "#e9e6df";
  return k.group({ id, at, rot, off }, k.box({ at: [-w / 2, -d / 2, 0], size, color, colors: { front: pages, right: pages, back: pages }, top: cover, res }));
}

// ---------- the video's glass plates ----------
// The dark glass plate with four screws that the video lays over the desk to show a list or a sum.
// `at` is its back-left corner on the mat (z = 0); it floats a little above it. `html` is its print.
// ids: <id>. Give the lines inside their own data-id to change them from a step.
export function plate({ id, at = [0, 0, 0], size = [230, 150], html = "", off = false, lift = 16, res = 3 } = {}) {
  const [w, d] = size;
  const screws = '<i class="lib-screw" style="left:5px;top:5px"></i><i class="lib-screw" style="right:5px;top:5px"></i><i class="lib-screw" style="left:5px;bottom:5px"></i><i class="lib-screw" style="right:5px;bottom:5px"></i>';
  return k.group({ id, at, off }, k.shadow({ at: [6, 10, 0.5], size: [w, d], blur: 9, strength: 0.28 }), k.box({ at: [0, 0, lift], size: [w, d, 3], color: "rgba(20,30,32,.86)", top: `<div class="lib-plate">${screws}${html}</div>`, res }));
}
// The usual print of a plate: a light blue title and white lines. `lines` are HTML strings or
// [id, html] pairs; a line with an id starts hidden unless `shown` includes the id.
export function plateText(title, lines = [], shown = []) {
  const one = (line) => (Array.isArray(line) ? `<div class="lib-line" data-id="${line[0]}"${shown.includes(line[0]) ? "" : " data-off"}>${line[1]}</div>` : `<div class="lib-line">${line}</div>`);
  return `<div class="lib-ptitle">${title}</div>${lines.map(one).join("")}`;
}

// The CSS for everything above. Add it after DESK_CSS: css: DESK_CSS + LIB_CSS + "...".
// Label classes for k.label: "sign red", "sign pink" (the video's neon words Memory and Writeback),
// "info" (a dark card with a title in <b> and white lines), "info blue" (the same with a blue title).
// A group with the class "dark" (set it from a step) is dimmed: the computer is off.
export const LIB_CSS = `
.k3-stage{background:linear-gradient(#f1f2f5 0%,#e6e8ec 40%,#cfd2d8 100%)}
.f{transition:opacity .45s,visibility .45s,filter .6s}
.g.dark .f{filter:brightness(.3) saturate(.7)}
.lib-end{background:repeating-linear-gradient(90deg,rgba(170,178,190,.38) 0 1.5px,transparent 1.5px 30px),repeating-linear-gradient(0deg,rgba(170,178,190,.38) 0 1.5px,transparent 1.5px 30px),linear-gradient(#ffffff,#f1f3f6)}
.lib-glow{background:rgba(70,255,110,.42);box-shadow:0 0 40px 10px rgba(70,255,110,.5)}
.lib-hover{background:radial-gradient(closest-side at 50% 28%,rgba(90,255,130,.75),rgba(90,255,130,0)),radial-gradient(closest-side at 50% 72%,rgba(90,255,130,.75),rgba(90,255,130,0))}
.lib-hover.round{background:radial-gradient(closest-side,rgba(90,255,130,.8),rgba(90,255,130,0))}
.lib-shade{position:absolute;inset:0;background:linear-gradient(rgba(255,255,255,.35),rgba(255,255,255,0) 45%,rgba(0,0,0,.18)),repeating-linear-gradient(100deg,rgba(255,255,255,.14) 0 9px,transparent 9px 22px)}
.lib-cpu{position:absolute;inset:0;text-align:center;font:800 21px/38px system-ui,sans-serif;letter-spacing:.06em;color:#6b5220;text-shadow:0 1px 0 rgba(255,240,200,.6)}
.lib-badge{position:absolute;left:27%;top:10%;width:46%;height:36%;border-radius:46% 46% 40% 40%/30% 30% 22% 22%;background:linear-gradient(#f7f7f9,#e2e1e6);box-shadow:inset 0 2px 5px rgba(0,0,0,.16),0 1px 0 #fff}
.lib-badge.flip{transform:rotate(180deg)}
.lib-up>.f.side{background:linear-gradient(#f3f3f6,#dddce1)!important}
.lib-badge i{position:absolute;left:22%;right:22%;top:12%;height:26%;border:3px solid #6cf08a;border-bottom:none;border-radius:50% 50% 0 0/100% 100% 0 0;box-shadow:0 -2px 8px rgba(108,240,138,.8)}
.lib-pages{position:absolute;inset:0;background:repeating-linear-gradient(0deg,#ece9e2 0 7px,#3d425a 7px 9px,#e4e0d6 9px 15px,#7b2f2a 15px 17px,#efece6 17px 24px,#2f4a3a 24px 26px)}
.lib-eyes{position:absolute;inset:0}
.lib-eyes i{position:absolute;top:36%;width:27%;height:17%;border-radius:40%;background:#7dff9a;box-shadow:0 0 12px 4px rgba(90,255,130,.85)}
.lib-eyes i:first-child{left:12%;transform:rotate(7deg)}
.lib-eyes i:last-child{right:12%;transform:rotate(-7deg)}
.lib-plate{position:absolute;inset:0;padding:11px 14px;color:#f4f8fa;font-size:10px;line-height:1.55;white-space:nowrap;background:linear-gradient(115deg,rgba(255,255,255,0) 52%,rgba(255,255,255,.2) 64%,rgba(255,255,255,.07) 100%)}
.lib-screw{position:absolute;width:5px;height:5px;border-radius:50%;background:radial-gradient(#d9dde0,#6e7477);box-shadow:0 0 0 1px rgba(0,0,0,.5)}
.lib-ptitle{text-align:center;font-size:13.5px;color:#a9d6ff;text-shadow:0 0 8px rgba(120,190,255,.8);margin-bottom:5px}
.lib-line b{font-weight:inherit;outline:1.5px solid #6cf08a;outline-offset:1px;border-radius:1px}
.lib-line .g{color:#9dffb0}
.bill.sign .tag{font-size:30px;font-weight:500;padding:4px 16px 6px;border-radius:3px;background:rgba(34,22,24,.9);box-shadow:0 0 0 1px rgba(255,255,255,.18)}
.bill.sign.red .tag{color:#ff9a8f;text-shadow:0 0 12px rgba(255,70,60,.95)}
.bill.sign.pink .tag{color:#ffb4f4;text-shadow:0 0 12px rgba(240,80,230,.95);background:rgba(40,20,42,.9)}
.bill.info .tag{white-space:nowrap;text-align:left;font-size:14px;font-weight:500;line-height:1.55;padding:8px 14px 9px;border-radius:3px;background:rgba(26,32,30,.88);color:#f1f5f2;text-shadow:none;box-shadow:0 0 0 1px rgba(255,255,255,.2)}
.bill.info .tag b{display:block;font-size:17px;font-weight:600;color:#8dff97;text-shadow:0 0 8px rgba(110,255,130,.7)}
.bill.info.blue .tag b{color:#a9d6ff;text-shadow:0 0 8px rgba(120,190,255,.8)}
.bill.info .tag .stem,.bill.sign .tag .stem{background:rgba(40,50,60,.7)}
.lib-note{right:1.2%;top:8%;text-align:right;font-size:calc(12.5 * var(--u,1px));line-height:1.4;color:#fff;background:rgba(18,22,28,.72);padding:.5% 1.1%;border-radius:calc(5 * var(--u,1px));transition:opacity .4s}
`;

// ---------- the pages of the program book, read from the video ----------
// Rows for props.tablePage(). PAGE1 is page 1 (the first sixteen instructions), PAGE10 is page 10
// (instructions 145 to 160) and PAGE11 is page 11 (the data at addresses 161 to 176).
export const INS_COLS = ["Address", "Instruction", "Operand 1", "Operand 2"];
export const INS_WIDTHS = [0.8, 1.5, 2, 2];
export const PAGE1 = [
  [1, "load", "Register[0]", "Address[161]"],
  [2, "increment+1", "Register[0]", ""],
  [3, "store", "Accumulator", "Address[161]"],
  [4, "load", "Register[1]", "Address[162]"],
  [5, "multiply", "Register[0]", "Register[1]"],
  [6, "store", "Accumulator", "integerValue[3]"],
  [7, "jump", "", "Address[42]"],
  [8, "store", "Register[0]", "Address[165]"],
  [9, "store", "Register[0]", "Address[163]"],
  [10, "load", "Register[0]", "Address[163]"],
  [11, "compare", "Register[0]", "integerValue[4]"],
  [12, "branch.less.or.equal", "", "Address[22]"],
  [13, "load", "Register[0]", "Address[169]"],
  [14, "add", "Register[0]", "integerValue[1]"],
  [15, "move", "Register[0]", "Accumulator"],
  [16, "store", "Register[0]", "Address[169]"],
];
export const PAGE10 = [
  [145, "increment+1", "Register[0]", ""],
  [146, "store", "Register[0]", "Address[161]"],
  [147, "load", "Register[1]", "Address[162]"],
  [148, "multiply", "Register[0]", "Register[1]"],
  [149, "move", "Register[2]", "integerValue[2]"],
  [150, "store", "Register[2]", "Address[168]"],
  [151, "jump", "", "Address[42]"],
  [152, "store", "Register[0]", "Address[164]"],
  [153, "store", "integerValue[0]", "Address[162]"],
  [154, "load", "Register[0]", "Address[162]"],
  [155, "compare", "Register[0]", "integerValue[4]"],
  [156, "branch.less.or.equal", "", "Address[21]"],
  [157, "load", "Register[0]", "Address[168]"],
  [158, "add", "Register[0]", "integerValue[1]"],
  [159, "move", "Register[0]", "Accumulator"],
  [160, "store", "Register[0]", "Address[168]"],
];
export const PAGE11 = [174, 115, 49, 152, 243, 28, 73, 215, 13, 13, 13, 243, 28, 73, 215, 13].map((value, i) => [161 + i, String(value)]);
