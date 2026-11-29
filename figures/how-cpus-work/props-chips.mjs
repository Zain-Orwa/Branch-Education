// The chips, computers and timeline from the video's opening (parts 1, 2 and 10),
// as 3D objects for the kit3d stage. Colours were sampled from the video's frames and
// every name plate is the video's own text.
//
// A device's `at` is the middle of its footprint on the floor (z = 0). x right, y toward the viewer.
import * as k from "../kit3d/stage.mjs";

export const C = {
  grey: "#bfbdb9", night: "#1c222e", black: "#1b1b1c",
  beige: "#d9c9a8", beigeD: "#b8a784", silver: "#b9babf", lid: "#8f9096",
  gold: "#c9a652", ceramic: "#ece6d8", pcb: "#17713c", trace: "#3aa457",
  board: "#5f605b", frame: "#dcc59e", substrate: "#86906f", copper: "#c2772e",
  plate: "#0f1626", ink: "#cfe1ff", year: "#8dff97", pink: "#ff9d93",
};

// A picture on a face: the whole file, or cell i of n cells that sit side by side in one file.
export const img = (file, fit = "100% 100%") => `url(tex/${file}) center/${fit} no-repeat`;
export const cell = (file, i, n) => `url(tex/${file}) ${n > 1 ? (i / (n - 1)) * 100 : 0}% 0/${n * 100}% 100% no-repeat`;
const fill = (style, id) => `<div${id ? ` data-id="${id}"` : ""} style="position:absolute;inset:0;${style}"></div>`;
const BOTH = "backface-visibility:visible;-webkit-backface-visibility:visible;";

// A name plate like the video's: dark blue with light glowing text. `sub` is a small second line.
export function plate({ id, at, text, sub = "", cls = "", off, stem = 0 }) {
  return k.label({ id, at, text: sub ? `${text}<small>${sub}</small>` : text, cls: `plate ${cls}`, off, stem });
}
// Glowing text with no plate, as the video writes "6502", "M1", "CPU".
export function glow({ id, at, text, cls = "", off }) {
  return k.label({ id, at, text, cls: `plain glow ${cls}`, off });
}

// ---------- a chip that stands up and faces the viewer ----------
// `at` is the middle of its bottom edge. `front` is a CSS background (use img or cell).
// `print` is HTML on top of the picture. The picture's inner element has the id "<id>.face".
export function card({ id, at, size, thick = 7, front, print = "", color = "#2a2d33", off, rot, scale, shine = "" }) {
  const [w, h] = size;
  return k.group(
    { id, at, rot, scale, off },
    k.box({ at: [-w / 2, -thick / 2, 0], size: [w, thick, h], color, colors: { front: "#111" }, front: fill(`background:${front};${shine ? `box-shadow:0 0 22px 3px ${shine};` : ""}`, id && `${id}.face`) + print, sideRes: 2 }),
  );
}

// ---------- the MacBook Pro ----------
// ids: <id> (the whole laptop), <id>.screen (the picture on the screen).
export function laptop({ id = "mac", at = [0, 0, 0], scale, rot, off, screen = img("b01-wallpaper.jpg"), body = C.silver, keys = "#26262a", label = "", shadow = true } = {}) {
  const W = 180;
  const D = 122;
  const deck = `<div style="position:absolute;left:7%;right:7%;top:9%;height:50%;border-radius:2px;background:repeating-linear-gradient(90deg,rgba(0,0,0,.55) 0 1px,transparent 1px 10.3px),repeating-linear-gradient(0deg,rgba(0,0,0,.55) 0 1px,transparent 1px 10.2px),${keys}"></div><div style="position:absolute;left:31%;right:31%;top:65%;bottom:5%;border-radius:3px;box-shadow:inset 0 0 0 .7px rgba(0,0,0,.28)"></div>`;
  return k.group(
    { id, at, scale, rot, off },
    shadow ? k.shadow({ at: [-W / 2 - 2, -D / 2 + 6, 0.3], size: [W + 8, D + 2], blur: 9, strength: 0.3 }) : "",
    k.box({ at: [-W / 2, -D / 2, 0.6], size: [W, D, 5], color: body, top: deck, res: 2 }),
    k.group({ at: [-W / 2, -D / 2 + 2, 5.6], rot: [14, 0, 0] }, k.box({ at: [0, 0, 0], size: [W, 3, 116], color: k.shade(body, 0.8), colors: { front: "#0b0b0d" }, front: `<div data-id="${id}.screen" style="position:absolute;inset:4px 4px 7px;border-radius:2px;background:${screen}"></div>`, sideRes: 2 })),
    label ? plate({ id: `${id}.name`, at: [0, -D / 2, 150], text: label }) : "",
  );
}

// ---------- the Apple IIe with its two disk drives ----------
// ids: <id>, <id>.screen (the picture on the monitor), <id>.name (the plate, if `label`).
export function appleIIe({ id = "a2", at = [0, 0, 0], scale, rot, off, screen = img("b01-oregon.jpg"), label = "", drives = true } = {}) {
  const B = C.beige;
  const keys = `<div style="position:absolute;left:8%;right:8%;top:14%;bottom:22%;border-radius:2px;background:repeating-linear-gradient(90deg,rgba(90,70,40,.5) 0 1.2px,transparent 1.2px 8.4px),repeating-linear-gradient(0deg,rgba(90,70,40,.5) 0 1.2px,transparent 1.2px 8.4px),#efe6cf"></div>`;
  const tube = `<div style="position:absolute;inset:7% 8% 12% 8%;border-radius:5px;background:#a7997c;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)"><div data-id="${id}.screen" style="position:absolute;inset:6%;border-radius:7px/9px;background:${screen};box-shadow:inset 0 0 8px 2px rgba(0,0,0,.6)"></div></div>`;
  const drive = `<div style="position:absolute;inset:10% 5% 12% 5%;background:#2d2b2a;border-radius:1px"><i style="position:absolute;left:8%;right:8%;top:46%;height:9%;background:#0c0c0c"></i><i style="position:absolute;right:6%;top:10%;width:30%;height:20%;background:#d4495c"></i><i style="position:absolute;right:14%;bottom:12%;width:9%;height:22%;border-radius:50%;background:linear-gradient(#6cc04a,#f5b62e 40%,#e0483e 70%,#7a4fb0)"></i></div>`;
  return k.group(
    { id, at, scale, rot, off },
    k.shadow({ at: [-80, -70, 0.3], size: [drives ? 238 : 166, 150], blur: 10, strength: 0.3 }),
    k.box({ at: [-76, -78, 0.6], size: [152, 96, 34], color: B, sideRes: 2, front: `<i style="position:absolute;left:10%;top:22%;width:26%;height:16%;background:#8b7d62;border-radius:1px"></i>` }),
    k.box({ at: [-76, 18, 0.6], size: [152, 56, 20], color: B, top: keys, res: 2 }),
    k.box({ at: [-58, -74, 34.6], size: [116, 86, 92], color: k.mix(B, "#ffffff", 0.06), front: tube, sideRes: 2 }),
    drives ? k.box({ at: [84, -78, 0.6], size: [66, 100, 30], color: k.mix(B, "#9a928e", 0.25), front: drive, sideRes: 2 }) : "",
    drives ? k.box({ at: [84, -78, 31], size: [66, 100, 30], color: k.mix(B, "#9a928e", 0.25), front: drive, sideRes: 2 }) : "",
    label ? plate({ id: `${id}.name`, at: [0, -40, 140], text: label, cls: "it" }) : "",
  );
}

// ---------- the other early machines that used the 6502 ----------
export function commodore64({ id = "c64", at = [0, 0, 0], off, label = true } = {}) {
  const body = "#cfc6b6";
  const keys = `<div style="position:absolute;left:6%;right:14%;top:16%;bottom:16%;border-radius:2px;background:repeating-linear-gradient(90deg,rgba(0,0,0,.5) 0 1.2px,transparent 1.2px 7.6px),repeating-linear-gradient(0deg,rgba(0,0,0,.5) 0 1.2px,transparent 1.2px 8px),#4d4038"></div>`;
  const tube = `<div style="position:absolute;inset:8% 8% 16% 8%;border-radius:5px;background:#2c2b2a"><div style="position:absolute;inset:7%;border-radius:8px/10px;background:radial-gradient(circle at 45% 40%,#f1f3f0,#b9bdb9)"></div></div>`;
  return k.group(
    { id, at, off },
    k.shadow({ at: [-112, -62, 0.3], size: [232, 140], blur: 10, strength: 0.28 }),
    k.box({ at: [-46, -70, 0.6], size: [104, 90, 88], color: body, front: tube, sideRes: 2 }),
    k.box({ at: [-62, 26, 0.6], size: [136, 54, 18], color: "#c7b9a2", top: keys, res: 2 }),
    k.box({ at: [-118, -30, 0.6], size: [62, 96, 22], color: "#cdc5b6", sideRes: 2, front: `<i style="position:absolute;left:8%;right:8%;top:38%;height:22%;background:#3a3633"></i>` }),
    label ? plate({ id: `${id}.name`, at: [8, -40, 124], text: "Commodore 64", sub: "Released in 1982" }) : "",
  );
}
export function atari({ id = "atari", at = [0, 0, 0], off, label = true } = {}) {
  const top = `<div style="position:absolute;left:0;right:0;top:0;height:46%;background:repeating-linear-gradient(0deg,#1a1a1a 0 2px,#2c2c2c 2px 4px)"></div><div style="position:absolute;left:0;right:0;top:50%;height:10%;background:#d9843a"></div>`;
  const stick = (x, y) => [k.box({ at: [x, y, 0.6], size: [22, 22, 7], color: "#222" }), k.box({ at: [x + 8.5, y + 8.5, 7.6], size: [5, 5, 22], color: "#2b2b2b" })];
  return k.group(
    { id, at, off },
    k.shadow({ at: [-90, -34, 0.3], size: [184, 84], blur: 9, strength: 0.28 }),
    k.box({ at: [-54, -36, 0.6], size: [108, 70, 15], color: "#2a2a2a", colors: { front: "linear-gradient(#a05a2c,#7a4220)" }, top, res: 2 }),
    stick(-92, 6),
    stick(66, 10),
    label ? plate({ id: `${id}.name`, at: [-40, -20, 96], text: "Atari" }) : "",
  );
}
export function nes({ id = "nes", at = [0, 0, 0], off, label = true } = {}) {
  const front = `<div style="position:absolute;left:0;right:0;top:46%;bottom:0;background:#55565b"></div><i style="position:absolute;left:8%;top:60%;width:20%;height:22%;background:#2a2a2c"></i><i style="position:absolute;left:34%;top:64%;width:16%;height:10%;background:#c8393b"></i>`;
  return k.group(
    { id, at, off },
    k.shadow({ at: [-52, -38, 0.3], size: [112, 92], blur: 9, strength: 0.28 }),
    k.box({ at: [-50, -42, 0.6], size: [100, 80, 30], color: "#d8d5d1", front, sideRes: 2, top: `<div style="position:absolute;left:0;right:0;top:0;height:30%;background:rgba(0,0,0,.08)"></div>`, res: 1 }),
    k.box({ at: [20, 48, 0.6], size: [30, 14, 5], color: "#c9c6c2", top: `<i style="position:absolute;left:10%;top:25%;width:25%;height:50%;background:#333"></i><i style="position:absolute;right:10%;top:30%;width:28%;height:40%;border-radius:3px;background:#c8393b"></i>`, res: 2 }),
    label ? plate({ id: `${id}.name`, at: [10, -30, 84], text: "NES" }) : "",
  );
}

// ---------- today's devices ----------
export function tower({ id = "tower", at = [0, 0, 0], off, scale } = {}) {
  const fans = "radial-gradient(circle at 50% 27%,rgba(120,200,255,.85) 0 9%,rgba(60,140,220,.5) 16%,transparent 24%),radial-gradient(circle at 50% 72%,rgba(120,200,255,.85) 0 9%,rgba(60,140,220,.5) 16%,transparent 24%),repeating-linear-gradient(90deg,#141518 0 3px,#2d2f34 3px 5.5px)";
  const glass = "radial-gradient(circle at 42% 30%,rgba(190,225,255,.9) 0 10%,rgba(90,150,210,.45) 22%,transparent 40%),linear-gradient(120deg,#4a4640,#23211f 70%)";
  return k.group(
    { id, at, off, scale },
    k.shadow({ at: [-66, -92, 0.3], size: [144, 196], blur: 14, strength: 0.34 }),
    k.box({ at: [-62, -95, 0.6], size: [124, 190, 236], color: "#232427", colors: { front: fans, left: glass, top: "repeating-linear-gradient(90deg,#17181b 0 3px,#2a2c30 3px 6px)" } }),
  );
}
export function phone({ id = "phone", at = [0, 0, 0], off, scale, screen = "linear-gradient(160deg,#0b1030 20%,#27409a 55%,#b9d2ff 60%,#1a2a78 66%,#0b1030)" } = {}) {
  return k.group({ id, at, off, scale }, k.shadow({ at: [-20, -6, 0.3], size: [42, 18], blur: 6, strength: 0.3 }), k.box({ at: [-18, -3, 0.6], size: [36, 6, 74], color: "#3a4a6b", colors: { front: "#0a0a0c" }, front: `<div style="position:absolute;inset:2px;border-radius:3px;background:${screen}"></div>`, sideRes: 2 }));
}
export function watch({ id = "watch", at = [0, 0, 0], off } = {}) {
  return k.group({ id, at, off }, k.shadow({ at: [-12, -6, 0.3], size: [26, 16], blur: 5, strength: 0.3 }), k.box({ at: [-8, -5, 0.6], size: [16, 10, 46], color: "#6a4bc4" }), k.box({ at: [-11, -6.5, 14], size: [22, 13, 24], color: "#2b2b31", colors: { front: "#0a0a0c" }, front: `<div style="position:absolute;inset:2px;border-radius:3px;background:radial-gradient(circle at 50% 50%,#5a4a8a,#17131f 70%)"></div>`, sideRes: 2 }));
}
// The Nintendo Switch: one slab, its two controllers painted on the front and the top.
export function handheld({ id = "switch", at = [0, 0, 0], off, scale } = {}) {
  const ends = "linear-gradient(90deg,#7fe0c4 0 16%,#1b1b1d 16% 84%,#ff7a70 84%)";
  const front = `<div style="position:absolute;inset:0;background:${ends}"></div><div style="position:absolute;left:18%;right:18%;top:7%;bottom:7%;border-radius:1px;background:linear-gradient(135deg,#3a6fb5,#58b06a 40%,#e2b84a 62%,#c9503c)"></div>`;
  return k.group({ id, at, off, scale }, k.shadow({ at: [-56, -8, 0.3], size: [114, 22], blur: 6, strength: 0.3 }), k.box({ at: [-54, -4, 0.6], size: [108, 8, 46], color: "#1b1b1d", colors: { top: ends, left: "#7fe0c4", right: "#ff7a70" }, front, sideRes: 2 }));
}

// One plain box with a plate over it: the machines the video only flies past.
function simple({ id, x, y = 0, size, color, colors, front = "", top = "", name, sub = "", z = 0, plateZ }) {
  const [w, d, h] = size;
  return k.group({ id, at: [x, y, 0] }, k.box({ at: [-w / 2, -d / 2, 0.6 + z], size, color, colors, front, top, sideRes: 2, res: 2 }), plate({ at: [0, -d / 2, plateZ ?? h + z + 34], text: name, sub }));
}

// ---------- the timeline ----------
export const YEAR = 100;
export const xOf = (year) => (year - 1975) * YEAR;
// The white rail with a tick for every year and a number every five years.
// `dark: true` writes the numbers in the green of the video's dark scenes.
export function rail({ from = 1975, to = 2020, z = 250, y = -70, dark = false } = {}) {
  const length = (to - from) * YEAR;
  const ticks = `${BOTH}background:repeating-linear-gradient(90deg,#fff 0 3px,transparent 3px ${YEAR}px);filter:drop-shadow(0 0 1.5px rgba(0,0,0,${dark ? 0 : 0.45}));`;
  const years = [];
  for (let year = from; year <= to; year += 5) years.push(k.label({ at: [xOf(year), y, z + 12], text: String(year), cls: `plain year${dark ? " green" : ""}` }));
  return [
    k.box({ at: [xOf(from), y - 2, z], size: [length + 3, 4, 4], color: "#ffffff", colors: { front: "#ffffff" } }),
    k.wall({ at: [xOf(from), y, z - 18], size: [length + 3, 18], style: ticks }),
    years,
  ].flat().join("");
}

// Every machine the video stands on its timeline, each at its year. ids: atari, c64, a2, nes, mac
// (the detailed ones) and era.<name> for the rest.
export function era({ dark = false, towerAt = null } = {}) {
  const black = "#232326";
  const lap = (id, year, name, body, screen) => k.group({ id, at: [xOf(year), 0, 0] }, laptop({ id: `${id}.l`, scale: 0.72, body, screen, keys: body === black ? "#111" : "#26262a", shadow: false }), plate({ at: [0, -40, 122], text: name }));
  return [
    atari({ at: [xOf(1977.2), 20, 0] }),
    commodore64({ at: [xOf(1980.6), 0, 0] }),
    appleIIe({ at: [xOf(1983.2), 0, 0], label: "Apple IIe" }),
    nes({ at: [xOf(1985.6), 20, 0] }),
    simple({ id: "era.sega", x: xOf(1989), size: [104, 76, 13], color: black, top: `<div style="position:absolute;left:10%;top:12%;width:46%;height:76%;border-radius:50%;box-shadow:inset 0 0 0 2px #3a3a40"></div>`, name: "Sega Genesis" }),
    lap("era.ibm", 1992, "IBM Thinkpad", black, "repeating-linear-gradient(0deg,#0c1a0c 0 4px,#103a16 4px 5px),#0a120a"),
    simple({ id: "era.ps1", x: xOf(1995), size: [88, 66, 14], color: "#a9aaad", top: `<div style="position:absolute;left:18%;top:10%;width:54%;height:74%;border-radius:50%;box-shadow:inset 0 0 0 1.5px #808287"></div>`, name: "Playstation" }),
    simple({ id: "era.n64", x: xOf(1996.6), y: 50, size: [84, 62, 16], color: "#3d3d42", name: "N64", plateZ: 74 }),
    simple({ id: "era.ps2", x: xOf(2000), size: [96, 66, 20], color: "#1c1c20", front: `<i style="position:absolute;left:6%;top:42%;width:34%;height:10%;background:#2f5fb8"></i>`, name: "Playstation" }),
    simple({ id: "era.ipod", x: xOf(2001.6), y: 40, size: [22, 6, 38], color: "#eeeeee", front: `<i style="position:absolute;left:14%;right:14%;top:8%;height:36%;background:#9aa7a0"></i><i style="position:absolute;left:22%;right:22%;bottom:10%;height:32%;border-radius:50%;box-shadow:inset 0 0 0 1.5px #bdbdbd"></i>`, name: "Apple Ipod", plateZ: 76 }),
    k.group(
      { id: "era.dell", at: [xOf(2003.3), 0, 0] },
      k.box({ at: [-78, -20, 26], size: [112, 14, 92], color: "#1d1d20", front: `<div style="position:absolute;inset:6% 5% 9%;background:linear-gradient(140deg,#3c5a5c,#6f8a88 45%,#22393c)"></div>`, sideRes: 2 }),
      k.box({ at: [-34, -22, 0.6], size: [24, 20, 26], color: "#1d1d20" }),
      k.box({ at: [44, -60, 0.6], size: [50, 110, 116], color: "#1f1f22", front: `<i style="position:absolute;left:14%;right:14%;top:10%;height:3%;background:#555"></i><i style="position:absolute;left:14%;right:14%;top:22%;height:3%;background:#555"></i><i style="position:absolute;left:38%;top:62%;width:24%;height:10%;border-radius:50%;background:#8a8f96"></i>`, sideRes: 2 }),
      plate({ at: [0, -40, 150], text: `Dell<br><span style="font-size:.62em">Dimension 2400</span>` }),
    ),
    simple({ id: "era.wii", x: xOf(2006.2), y: 30, size: [22, 70, 62], color: "#f0f0f0", front: `<i style="position:absolute;left:36%;width:12%;top:12%;height:60%;background:#b7c6d6"></i>`, name: "Nintendo<br>Wii", plateZ: 104 }),
    lap("era.air", 2008.2, "Macbook Air", C.silver, "radial-gradient(circle at 20% 30%,#e46 0 5%,transparent 6%),radial-gradient(circle at 50% 30%,#4ae 0 5%,transparent 6%),radial-gradient(circle at 80% 30%,#fb3 0 5%,transparent 6%),radial-gradient(circle at 35% 62%,#5c6 0 5%,transparent 6%),radial-gradient(circle at 65% 62%,#c6e 0 5%,transparent 6%),linear-gradient(#2a1c44,#141a3c)"),
    simple({ id: "era.ipad", x: xOf(2010.2), y: 30, size: [58, 6, 76], color: "#17171a", front: `<div style="position:absolute;inset:8% 9%;background:radial-gradient(circle at 25% 25%,#fb3 0 6%,transparent 7%),radial-gradient(circle at 75% 25%,#4ae 0 6%,transparent 7%),radial-gradient(circle at 25% 60%,#5c6 0 6%,transparent 7%),radial-gradient(circle at 75% 60%,#e46 0 6%,transparent 7%),linear-gradient(#27405e,#101c2e)"></div>`, name: "Ipad", plateZ: 112 }),
    simple({ id: "era.xbox", x: xOf(2012.6), y: 10, size: [104, 76, 20], color: "#1b1b1e", top: `<div style="position:absolute;left:50%;right:0;top:0;bottom:0;background:repeating-linear-gradient(45deg,#1b1b1e 0 3px,#26262a 3px 6px)"></div>`, front: `<i style="position:absolute;left:8%;top:45%;width:40%;height:8%;background:#2b3f6a"></i>`, name: "Xbox One", plateZ: 86 }),
    k.group({ id: "era.lg", at: [xOf(2015), 20, 0] }, phone({ id: "era.lg.p", scale: 0.8, screen: "linear-gradient(170deg,#274a6e,#7aa5c8 40%,#3b5a48 62%,#1a2a22)" }), plate({ at: [0, 0, 100], text: "LGV10" })),
    k.group({ id: "era.switch", at: [xOf(2017), 30, 0] }, handheld({ id: "era.switch.h", at: [0, 0, 0], scale: 0.8 }), plate({ at: [0, 0, 84], text: `Nintendo<br><span style="font-size:.8em">Switch</span>` })),
    laptop({ id: "mac", at: [xOf(2020), 10, 0], label: "MacBook Pro" }),
    towerAt ? tower({ id: "era.tower", at: towerAt, scale: 0.9 }) : "",
    rail({ dark, to: towerAt ? 2025 : 2020 }),
  ].join("");
}

// ---------- the 6502's gold lead frame, seen from above ----------
// 40 gold lines: 20 pads on each long side, each line runs to the square in the middle where
// the die sits. w and h are the size of the white ceramic top; (cx, cy) is the die's centre.
export function leadFrame(w, h, cx, cy) {
  const pitch = h / 20;
  const gold = C.gold;
  const near = Math.round(cy / pitch - 0.5);
  const one = (i) => {
    const y = (i + 0.5) * pitch;
    const pad = `<rect x="0" y="${(y - pitch * 0.32).toFixed(1)}" width="17" height="${(pitch * 0.64).toFixed(1)}" fill="${gold}"/>`;
    const d = i - near;
    let path;
    if (d >= -1 && d <= 2) path = `M16 ${y.toFixed(1)}H24L${cx - 27} ${(cy + (d - 0.5) * 9).toFixed(1)}`;
    else if (d < -1) {
      const j = -d - 2;
      const x = 23 + j * 4.3;
      path = `M16 ${y.toFixed(1)}H${(x - 4).toFixed(1)}l4 4V${(cy - 44 + j * 1.5).toFixed(1)}L${(cx - 22 + j * 3.4).toFixed(1)} ${cy - 27}`;
    } else {
      const j = d - 3;
      const x = 21 + j * 2.9;
      path = `M16 ${y.toFixed(1)}H${(x - 4).toFixed(1)}l4 -4V${(cy + 48 - j * 1.2).toFixed(1)}L${(cx - 24 + j * 2.3).toFixed(1)} ${cy + 27}`;
    }
    return `${pad}<path d="${path}" fill="none" stroke="${gold}" stroke-width="2.3" stroke-linejoin="round"/>`;
  };
  const half = Array.from({ length: 20 }, (_, i) => one(i)).join("");
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0"><rect width="${w}" height="${h}" fill="${C.ceramic}"/>${half}<g transform="translate(${w} 0) scale(-1 1)">${half}</g><rect x="${cx - 28}" y="${cy - 28}" width="56" height="56" fill="#8a6a1e" stroke="${gold}" stroke-width="2.5"/></svg>`;
}

// Green circuit board print: bundles of thin tracks with small bends and round solder points.
export function tracks(w, h, seed = 7, { line = C.trace, dot = "#cfd8c8", gap = 9 } = {}) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const paths = [];
  const dots = [];
  for (let y = 12; y < h - 8; y += gap) {
    let x = rnd() * 50;
    while (x < w - 50) {
      const x2 = Math.min(w - 8, x + 70 + rnd() * 260);
      const jog = rnd() < 0.45 ? 0 : rnd() < 0.5 ? -gap / 2 : gap / 2;
      const mid = x + (x2 - x) * (0.3 + rnd() * 0.4);
      paths.push(jog ? `M${x.toFixed(0)} ${y}H${mid.toFixed(0)}l${Math.abs(jog)} ${jog}H${x2.toFixed(0)}` : `M${x.toFixed(0)} ${y}H${x2.toFixed(0)}`);
      if (rnd() < 0.5) dots.push(`<circle cx="${x.toFixed(0)}" cy="${y}" r="2.6"/>`);
      if (rnd() < 0.5) dots.push(`<circle cx="${x2.toFixed(0)}" cy="${y + jog}" r="2.6"/>`);
      x = x2 + 16 + rnd() * 60;
    }
  }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0"><path d="${paths.join("")}" fill="none" stroke="${line}" stroke-width="2.2"/><g fill="${dot}">${dots.join("")}</g></svg>`;
}

// A night backdrop that a step can show or hide (the stage itself cannot change).
// Put it in `hud`. `id` is shown with show / hide.
export const backdrop = (id, css, off = true) => `<div data-id="${id}"${off ? " data-off" : ""} style="inset:0;z-index:-1;background:${css}"></div>`;

export const CHIPS_CSS = `
.k3-stage{background:radial-gradient(120% 95% at 50% 40%,#c9c7c3 0%,${C.grey} 55%,#aeaca8 100%)}
.k3-hud [data-id]{transition:opacity .6s}
.bill.plate .tag{font-size:24px;line-height:1.08;text-align:left;font-weight:600;letter-spacing:.05em;padding:3px 11px 4px;border-radius:2px;background:${C.plate};color:${C.ink};text-shadow:0 0 8px rgba(130,190,255,.75);box-shadow:0 0 0 1px #38445e,0 1px 6px rgba(0,0,0,.3);transition:background-color .4s,color .4s,box-shadow .4s}
.bill.plate .tag small{display:block;font-size:11px;font-weight:600;letter-spacing:.04em;text-align:right;margin-top:-3px}
.bill.plate.it .tag{font-style:italic}
.bill.plate.hot .tag{background:#3a1216;color:#ffd9d2;text-shadow:0 0 9px rgba(255,120,110,.95);box-shadow:0 0 0 1.5px ${C.pink},0 0 16px 2px rgba(255,130,120,.8)}
.bill.plate.big .tag{font-size:28px;padding:3px 13px 5px}
.bill.year .tag{font-size:40px;font-weight:300;letter-spacing:.03em;color:#2c2b2a;text-shadow:none;padding:0 4px}
.bill.year.green .tag{color:${C.year};text-shadow:0 0 10px rgba(110,255,130,.7)}
.bill.glow .tag{font-size:44px;font-weight:600;letter-spacing:.03em;color:#d9e8ff;text-shadow:0 0 12px rgba(120,170,255,.95),0 0 3px rgba(40,70,160,.9);padding:0 6px}
.bill.glow.small .tag{font-size:24px}
.bill.glow.huge .tag{font-size:72px;font-weight:500}
.bill.glow.white .tag{color:#fff;text-shadow:0 0 10px rgba(255,255,255,.55)}
.bill.note .tag{font-size:13px;font-weight:500;background:rgba(250,250,248,.9);color:#222;text-shadow:none;box-shadow:0 0 0 1px rgba(0,0,0,.2);white-space:normal;width:230px;line-height:1.35}
.c-cap{position:absolute;left:0;right:0;bottom:0;padding:3% 5% 4%;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.72) 35%);color:#fff;font-weight:600;line-height:1.25;white-space:nowrap}
.c-cap b{font-size:1.5em;font-weight:600}
`;
