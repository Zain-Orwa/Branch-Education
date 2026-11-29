// Part 13: Uncovering the Technological DNA: Fetch Decode Execute (video 22:53 to 23:47).
// The video's studio: a row of devices, the processor inside one of them, then the coloured
// spiral above them all. One loop of the spiral is one instruction: fetch, decode, execute.
import * as k from "../../kit3d/stage.mjs";
import * as d from "../props.mjs";
import * as s from "../props-misc.mjs";

const C = d.C;
const TAU = Math.PI * 2;
const rad = (deg) => (deg * Math.PI) / 180;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};
const f1 = (n) => Math.round(n * 10) / 10;

// ---------- the spiral ----------
// Its axis runs along x above the devices. At the top of each loop is Fetch (blue), it comes
// down the front to Decode (orange), goes up the back through Execute (green), and is blue again
// at the next top. The video's colours.
const HX = { x0: -560, len: 1120, yc: -70, zc: 438, r: 54 };
const AT = { fetch: 0, decode: 130, execute: 250 };
const STOPS = [[0, C.fetch], [130, C.decode], [250, C.execute], [360, C.fetch]];
function phaseColour(deg) {
  const a = ((deg % 360) + 360) % 360;
  for (let i = 0; i < 3; i += 1) if (a <= STOPS[i + 1][0]) return k.mix(STOPS[i][1], STOPS[i + 1][1], (a - STOPS[i][0]) / (STOPS[i + 1][0] - STOPS[i][0]));
  return C.fetch;
}
const onHelix = (pitch, deg, r = HX.r) => [HX.x0 + (pitch * deg) / 360, HX.yc + r * Math.sin(rad(deg)), HX.zc + r * Math.cos(rad(deg))];

// A spiral is drawn twice, so it never goes thin when you look around it: as stripes on twelve
// long panels around the axis (seen from the side), and as flat arcs (seen along the axis).
function spiral({ id, pitch, width = 5, arcs = 4, off }) {
  const loops = Math.round(HX.len / pitch);
  const N = 12;
  const wp = 2 * HX.r * Math.tan(Math.PI / N);
  const pad = 8;
  const out = [];
  for (let j = 0; j < N; j += 1) {
    const th = (j * TAU) / N;
    const tau = [0, Math.cos(th), -Math.sin(th)];
    const centre = [HX.x0 - pad, HX.yc + HX.r * Math.sin(th), HX.zc + HX.r * Math.cos(th)];
    const o = [centre[0], centre[1] - (tau[1] * wp) / 2, centre[2] - (tau[2] * wp) / 2];
    const colour = phaseColour((j * 360) / N);
    let lines = "";
    for (let m = 0; m <= loops; m += 1) {
      const x = pitch * (j / N + m);
      if (x > HX.len + 0.01) continue;
      lines += `M${f1(x - pitch / (2 * N) + pad)} 0L${f1(x + pitch / (2 * N) + pad)} ${f1(wp)}`;
    }
    out.push(k.face({ o, u: [1, 0, 0], v: tau, w: HX.len + pad * 2, h: wp, cls: "hx", res: 2, html: `<svg width="${HX.len + pad * 2}" height="${f1(wp)}" style="position:absolute;left:0;top:0;overflow:visible"><path d="${lines}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round"/></svg>` }));
  }
  const span = 360 / arcs;
  const bits = Math.max(4, Math.round(span / 8));
  for (let m = 0; m < loops; m += 1) {
    for (let a = 0; a < arcs; a += 1) {
      const from = m * 360 + a * span;
      const pa = onHelix(pitch, from);
      const pm = onHelix(pitch, from + span / 2);
      const pb = onHelix(pitch, from + span);
      const e1 = unit(sub(pb, pa));
      const normal = unit(cross(e1, sub(pm, pa)));
      const e2 = cross(normal, e1);
      const points = [];
      for (let i = 0; i <= bits; i += 1) {
        const p = sub(onHelix(pitch, from + (span * i) / bits), pa);
        points.push([dot(p, e1), dot(p, e2)]);
      }
      const m0 = width + 2;
      const minA = Math.min(...points.map((p) => p[0])) - m0;
      const minB = Math.min(...points.map((p) => p[1])) - m0;
      const w = Math.max(...points.map((p) => p[0])) + m0 - minA;
      const h = Math.max(...points.map((p) => p[1])) + m0 - minB;
      let paths = "";
      for (let i = 0; i < bits; i += 1) {
        paths += `<path d="M${f1(points[i][0] - minA)} ${f1(points[i][1] - minB)}L${f1(points[i + 1][0] - minA)} ${f1(points[i + 1][1] - minB)}" stroke="${phaseColour(from + (span * (i + 0.5)) / bits)}"/>`;
      }
      const o = [pa[0] + e1[0] * minA + e2[0] * minB, pa[1] + e1[1] * minA + e2[1] * minB, pa[2] + e1[2] * minA + e2[2] * minB];
      out.push(k.face({ o, u: e1, v: e2, w, h, cls: "hx", res: 2, html: `<svg width="${f1(w)}" height="${f1(h)}" style="position:absolute;left:0;top:0;overflow:visible" fill="none" stroke-width="${width}" stroke-linecap="round">${paths}</svg>` }));
    }
  }
  return k.group({ id, off }, out);
}

// So tight that it is one band of colour (the video at 23:36).
function band({ id, off }) {
  const N = 12;
  const r = HX.r + 1;
  const wp = 2 * r * Math.tan(Math.PI / N) + 0.6;
  const out = [];
  for (let j = 0; j < N; j += 1) {
    const th = (j * TAU) / N;
    const tau = [0, Math.cos(th), -Math.sin(th)];
    const o = [HX.x0, HX.yc + r * Math.sin(th) - (tau[1] * wp) / 2, HX.zc + r * Math.cos(th) - (tau[2] * wp) / 2];
    const colour = phaseColour((j * 360) / N);
    const [cr, cg, cb] = k.rgbOf(colour);
    out.push(k.face({ o, u: [1, 0, 0], v: tau, w: HX.len, h: wp, cls: "hx", bg: `repeating-linear-gradient(90deg,rgba(${cr},${cg},${cb},.92) 0 2px,rgba(${cr},${cg},${cb},.6) 2px 4px)` }));
  }
  return k.group({ id, off }, out);
}

const LOOSE = 112; // one loop of the slow spiral is 112 wide: 10 loops
const TIGHT = 35; // 32 loops
const LOOP = 6; // the loop the reader steps around
const mark = (m, name, text) => k.label({ id: `m${m}.${name}`, at: onHelix(LOOSE, m * 360 + AT[name]), text, cls: `ph ${name}` });
const marks = [];
for (let m = 0; m < 10; m += 1) marks.push(mark(m, "fetch", "Fetch"), mark(m, "decode", "Decode"), mark(m, "execute", "Execute"));
const along = (from, to) => {
  const points = [];
  for (let a = from; a < to; a += 10) points.push(onHelix(LOOSE, LOOP * 360 + a).map(f1));
  points.push(onHelix(LOOSE, LOOP * 360 + to).map(f1));
  return points;
};

// ---------- the devices ----------
const DEV = "tex/b13-devices.jpg"; // 1060 x 450, cut from the frame at 22:55
const ROW = "tex/b13-row.jpg"; // 1400 x 300, cut from the frame at 23:23
const row = (crop, size) => s.cut(ROW, crop, [1400, 300], size);
const plate = (id, at, text, stem = 26) => k.label({ id, at, text, cls: "plate", stem });

const tower = k.group(
  { id: "tower", at: [30, -36, 0], rot: [0, 0, -28] },
  k.shadow({ at: [-14, -128, 0.4], size: [116, 150], blur: 16, strength: 0.4 }),
  k.box({ at: [0, -124, 0.8], size: [86, 124, 340], color: "#232324", front: s.img("tex/b13-tower-front.jpg"), left: s.img("tex/b13-tower-side.jpg"), right: s.img("tex/b13-tower-side.jpg", "transform:scaleX(-1);"), sideRes: 2 }),
);
const macbook = s.laptop({ id: "mac", at: [-58, 6, 0], w: 116, d: 78, screenH: 76, screen: s.cut(DEV, [330, 183, 308, 187], [1060, 450], [111, 70]) });
const phone = k.group(
  { id: "phone", at: [-204, 30, 96], rot: [0, 14, 0] },
  k.box({ at: [-14, -2.5, 0], size: [28, 5, 56], color: "#2c3328", r: 2, colors: { front: "#0c0f0c" }, front: `<div class="p-phone"><b>12:43</b></div>`, sideRes: 3 }),
);
const ps5 = k.group(
  { id: "ps5", at: [92, 0, 0] },
  k.shadow({ at: [-8, -8, 0.4], size: [96, 50], blur: 9, strength: 0.3 }),
  k.cyl({ at: [38, 14, 0.8], r: 20, h: 4, color: "#1b1b1f", n: 14 }),
  k.box({ at: [0, 0, 4.8], size: [76, 8, 110], color: "#e9e9ec", back: "", sideRes: 3 }),
  k.box({ at: [4, 8.4, 4.8], size: [70, 12, 113], color: "#15161c", colors: { right: "#3a55c8" } }),
  k.box({ at: [0, 20.8, 4.8], size: [76, 8, 110], color: "#ececef", front: `<span style="position:absolute;left:5px;top:4px;font:italic 700 6px Georgia,serif;color:#33333c">PS</span>`, sideRes: 3 }),
);
const gpu = k.group(
  { id: "gpu", at: [-180, 14, 0] },
  k.shadow({ at: [-4, -4, 0.4], size: [112, 44], blur: 8, strength: 0.32 }),
  k.box({ at: [0, 0, 5], size: [104, 30, 48], color: "#3c3d40", front: s.img("tex/b13-gpu.jpg"), sideRes: 3 }),
);
const old = k.group(
  { id: "old", off: true },
  // an early desktop computer with its screen
  k.shadow({ at: [-566, -6, 0.4], size: [136, 60], blur: 9, strength: 0.3 }),
  k.box({ at: [-561, 4, 0.8], size: [60, 40, 58], color: "#3a3b3d", front: row([38, 143, 70, 68], [60, 58]), sideRes: 3 }),
  k.box({ at: [-498, 0, 0.8], size: [60, 46, 63], color: "#252526", front: row([108, 138, 72, 75], [60, 63]), sideRes: 3 }),
  // an early game console
  k.shadow({ at: [-436, -4, 0.4], size: [136, 78], blur: 8, strength: 0.3 }),
  k.box({ at: [-432, 0, 0.8], size: [126, 70, 28], color: "#77787b", r: 4, front: row([190, 188, 148, 34], [126, 28]), sideRes: 3 }),
  // an early laptop
  s.laptop({ at: [-292, 8, 0], w: 94, d: 60, h: 9, screenH: 62, color: "#2a2b2c", keys: "#161617", screen: row([373, 143, 92, 70], [89, 56]) }),
  // newer consoles
  k.shadow({ at: [188, -4, 0.4], size: [128, 78], blur: 8, strength: 0.3 }),
  k.box({ at: [192, 0, 0.8], size: [120, 70, 28], color: "#4b4d53", front: row([924, 189, 140, 33], [120, 28]), sideRes: 3 }),
  k.shadow({ at: [326, 6, 0.4], size: [76, 40], blur: 8, strength: 0.3 }),
  k.box({ at: [330, 12, 0.8], size: [66, 26, 87], color: "#e4e4e6", front: row([1068, 118, 78, 102], [66, 87]), sideRes: 3 }),
  k.shadow({ at: [428, 14, 0.4], size: [88, 36], blur: 6, strength: 0.3 }),
  k.box({ at: [432, 18, 0.8], size: [80, 26, 9], color: "#3b3c3f", r: 6 }),
);

// ---------- inside: the processor on its board ----------
const LIST = ["LDR — Load register", "LDRB — Load register byte", "LDRH — Load register half-word", "LDRSB — Load register sign-extend byte", "LDRSH — Load register sign-extend half-word", "LDRSW — Load register sign-extend word", "LDSET — Atomic bit set and return", "LDSMAX — Atomic signed maximum and return", "LDSMIN — Atomic signed minimum and return", "LDTR — Load register unprivileged", "LDUR — Load register unscaled", "LDXR — Load exclusive register", "LDXP — Load exclusive pair", "LSE — Link stack extension", "LSL — Logical shift left", "LSLS — Logical shift left and set flags", "LSR — Logical shift right", "LSRS — Logical shift right and set flags", "MADD — Multiply and add", "MNEG — Multiply and negate", "MOV — Move", "MOVK — Move wide with keep"];
const word = (name, text, z) => k.label({ id: `w.${name}`, at: [128, 0, z], text: `<i class="ptr">▶</i>${text}`, cls: `word ${name}` });
const chip = k.group(
  { id: "chip", at: [-760, 60, 0], off: true },
  k.shadow({ at: [-78, -34, 0.4], size: [176, 60], blur: 12, strength: 0.4 }),
  k.group({ at: [0, 0, 0.8], rot: [7, 0, 0] }, k.box({ at: [-72, -9, 0], size: [144, 9, 222], color: "#2b2e2a", front: s.img("tex/b13-board.jpg"), sideRes: 2 })),
  k.group({ id: "words", at: [0, 0, 0] }, word("fetch", "Fetch", 150), word("decode", "Decode", 105), word("execute", "Execute", 60)),
  k.wall({ id: "list", off: true, at: [88, 0, 6], size: [196, 216], res: 3, html: `<div class="p-list">${LIST.map((line) => `<div>${line.replace(" — ", " <i>—</i> ")}</div>`).join("")}</div>` }),
  k.group({ id: "clk", at: [176, 20, 0], scale: 1.5, off: true }, d.clock({ at: [0, 0, 0] })),
);

const world = [
  s.floor({ w: 2600, d: 1500 }),
  tower,
  gpu,
  phone,
  macbook,
  ps5,
  old,
  plate("n.phone", [-204, 30, 156], "Smartphone", 12),
  plate("n.gpu", [-110, 30, 54], "GPU", 16),
  plate("n.ps5", [150, 30, 118], "Gaming console", 30),
  plate("n.tower", [40, -80, 342], "AI server", 14),
  chip,
  k.group({ id: "hx.loose", off: true }, spiral({ pitch: LOOSE, width: 5, arcs: 4 }), marks),
  spiral({ id: "hx.tight", pitch: TIGHT, width: 3, arcs: 2, off: true }),
  band({ id: "hx.band", off: true }),
  k.label({ id: "bead", at: onHelix(LOOSE, LOOP * 360).map(f1), text: "", cls: "bead", off: true }),
  k.label({ id: "q", at: [455, 40, 150], text: "?", cls: "q", off: true }),
].join("");

const hud = `<div class="p-count" data-id="count" data-off><span data-id="count.n">2 168 126 400 136 357 906</span></div>`;

const words = (on) => Object.fromEntries(["fetch", "decode", "execute"].map((name) => [`w.${name}`, { cls: on === name ? "on" : on ? "dim" : "" }]));
const loopMarks = [`m${LOOP}.fetch`, `m${LOOP}.decode`, `m${LOOP}.execute`];
const names = ["n.phone", "n.gpu", "n.ps5", "n.tower"];

const steps = [
  { t: "22:53", head: "From on to off", cam: "five", say: "A smartphone, a laptop, a gaming console, a graphics card (GPU) and an AI server. From the second you turn one on to the second you shut it off, its <b>processor</b> does the same thing." },
  { t: "23:01", head: "Inside: the processor", cam: "chip", hide: names, show: ["chip"], say: "Look inside one of them. This is the laptop's board with its processor chip. The processor is continuously cycling through three steps: <b>Fetch</b>, <b>Decode</b>, <b>Execute</b>." },
  { t: "23:02", head: "Fetch", set: words("fetch"), say: "First it does <b>Fetch</b>: it gets the next instruction." },
  { t: "23:03", head: "Decode", set: words("decode"), say: "Then <b>Decode</b>: it works out what the instruction means." },
  { t: "23:04", head: "Execute", set: words("execute"), say: "Then <b>Execute</b>: it does what the instruction says. Then it starts at Fetch again, over and over." },
  { t: "23:06", head: "Programs", hide: ["words"], show: ["list"], say: "The cycle uses <b>programs</b> filled with instructions and data. The list shows some of the instructions this chip knows, like LDR, load register, and MOV, move." },
  { t: "23:10", head: "The clock", hide: ["list"], show: ["clk"], set: { "clock.hand": { css: { "--a": "120deg" } } }, flash: ["clock.face"], say: "The CPU's <b>clock</b> regulates the pace of the cycle. Every tick moves it one step on." },
  { t: "23:13", head: "The common DNA", cam: "wide", hide: ["chip"], show: ["hx.loose"], say: "This Fetch, Decode, Execute cycle is the common section of <b>technological DNA</b>. The video draws it as a coloured spiral above all the devices. Drag the picture to look along it." },
  { t: "23:16", head: "One loop · Fetch", cam: "loop", show: ["bead"], hi: [loopMarks[0]], flash: ["bead"], say: "Look at one loop. The white ball is the processor. At the top of the loop, in blue, it does <b>Fetch</b>." },
  { t: "23:17", head: "One loop · Decode", hi: [loopMarks[1]], run: [{ id: "bead", via: along(0, AT.decode), ms: 1300 }], say: "It comes down the front of the loop to the orange mark: <b>Decode</b>." },
  { t: "23:18", head: "One loop · Execute", hi: [loopMarks[2]], run: [{ id: "bead", via: along(AT.decode, AT.execute), ms: 1300 }], say: "It goes around the back to the green mark: <b>Execute</b>. The instruction is done." },
  { t: "23:19", head: "The next loop", hi: [`m${LOOP + 1}.fetch`], run: [{ id: "bead", via: along(AT.execute, 360), ms: 1300 }], say: "It rises to the next top: Fetch again, for the next instruction. <b>One loop is one instruction.</b> The spiral never ends while the device is on." },
  { t: "23:20", head: "50 years of processors", cam: "wide", hide: ["bead"], show: ["old"], say: "More devices join the row: early computers and consoles, and newer ones. This cycle has powered <b>every single processor</b> built over the past 50 years." },
  { t: "23:25", head: "Faster", cam: "top", hide: ["hx.loose"], show: ["hx.tight"], say: "Now speed it up. The loops come closer together: more cycles in the same time. This cycle of steps is incredibly powerful." },
  { t: "23:32", head: "Counting the operations", show: ["count"], set: { "count.n": { text: "3 305 264 839 287 749 190" } }, flash: ["count"], say: "A counter shows the mathematical operations done so far. A single chip can do <b>trillions to quadrillions</b> of them every second. A trillion is a 1 with 12 zeros." },
  { t: "23:36", head: "Too fast to see", hide: ["hx.tight"], show: ["hx.band"], set: { "count.n": { text: "5 534 495 157 537 140 356" } }, flash: ["count"], say: "Faster again. The loops are now so close that the spiral looks like one band of colour, and the counter keeps climbing." },
  { t: "23:38", head: "Are there alternatives?", cam: "wide", hide: ["hx.band", "count"], show: ["hx.loose", "q"], say: "The spiral slows down again. But you may be wondering: are there <b>alternatives</b> to the Fetch, Decode, Execute cycle? The next part answers this." },
];

const css = `${d.DESK_CSS}${s.STUDIO_CSS}
.hx{backface-visibility:visible;-webkit-backface-visibility:visible;pointer-events:none}
.bill.ph .tag{background:none;box-shadow:none;padding:0 0 13px;font-family:"Avenir Next","Century Gothic","Segoe UI",system-ui,sans-serif;font-size:15px;font-weight:600;letter-spacing:.01em;text-shadow:0 0 5px rgba(255,255,255,.7);transition:font-size .3s}
.bill.ph .tag::after{content:"";position:absolute;left:50%;top:100%;width:11px;height:11px;margin:-5.5px 0 0 -5.5px;border-radius:50%;background:currentColor;box-shadow:0 0 0 2px rgba(255,255,255,.55)}
.bill.ph.fetch .tag{color:#3f9cc4}
.bill.ph.decode .tag{color:#d9742c}
.bill.ph.execute .tag{color:#2fa544}
.bill.ph.decode .tag-text{position:relative;top:40px}
.bill.ph.hi .tag{font-size:23px;font-weight:800}
.bill.ph.execute .tag-text{position:relative;left:-36px;top:16px}
.bill.ph.hi .tag::after{width:17px;height:17px;margin:-8.5px 0 0 -8.5px;box-shadow:0 0 0 3px #fff,0 0 14px 4px currentColor}
.bill.bead .tag{padding:0;width:17px;height:17px;border-radius:50%;transform:translate(-50%,-50%);background:radial-gradient(circle at 35% 30%,#fff,#f4f4f4 45%,#b9bcc4);box-shadow:0 0 0 2px rgba(20,20,20,.75),0 0 16px 5px rgba(255,255,255,.9)}
.bill.word .tag{background:none;box-shadow:none;width:150px;text-align:left;font-family:"Avenir Next","Century Gothic","Segoe UI",system-ui,sans-serif;font-size:30px;font-weight:400;text-shadow:0 0 8px rgba(255,255,255,.8);transition:opacity .3s}
.bill.word .ptr{display:inline-block;width:30px;font-style:normal;font-size:22px;color:#fff;text-shadow:0 0 3px #333,0 0 8px rgba(0,0,0,.5);opacity:0;transition:opacity .3s}
.bill.word.fetch .tag{color:#3f9cc4}
.bill.word.decode .tag{color:#d9742c}
.bill.word.execute .tag{color:#2fa544}
.bill.word.on .ptr{opacity:1}
.bill.word.on .tag{font-weight:600}
.bill.word.dim .tag{opacity:.35}
.bill.q .tag{background:none;box-shadow:none;font-size:150px;line-height:1;font-weight:700;color:#8b62d6;text-shadow:0 0 18px rgba(160,120,255,.9),0 0 40px rgba(160,120,255,.5)}
.p-phone{position:absolute;inset:1.5px;border-radius:3px;background:linear-gradient(165deg,#3b4a36,#a9b08a 45%,#55603f 70%,#1f281e);color:#eef2e2;text-align:center;font:300 8px "Avenir Next",system-ui,sans-serif;padding-top:6px}
.p-phone b{font-weight:300}
.p-list{position:absolute;inset:0;padding:2px 0 0 4px;color:#1a1a1a;font:400 8.6px/9.8px "Avenir Next","Century Gothic","Segoe UI",system-ui,sans-serif;white-space:nowrap}
.p-list i{font-style:normal;opacity:.6}
.p-count{left:0;right:0;top:9%;text-align:center;color:#0d0d0d;font-family:"Avenir Next","DIN Alternate","Segoe UI",system-ui,sans-serif;font-weight:300;font-size:calc(58 * var(--u));letter-spacing:.04em;font-variant-numeric:tabular-nums;text-shadow:0 0 calc(10 * var(--u)) rgba(255,255,255,.75);white-space:nowrap}
`;

export default {
  id: "b13",
  part: "Part 13",
  title: "The Technological DNA: Fetch, Decode, Execute",
  world,
  hud,
  css,
  views: {
    five: { at: [-20, 0, 178], dist: 1560, pitch: 80, yaw: 0 },
    chip: { at: [-670, 60, 112], dist: 880, pitch: 82 },
    wide: { at: [45, -30, 240], dist: 1960, pitch: 80, yaw: 22 },
    loop: { at: [HX.x0 + LOOSE * (LOOP + 0.55), HX.yc, HX.zc - 4], dist: 720, pitch: 80, yaw: 32 },
    top: { at: [-10, -30, 250], dist: 2050, pitch: 82, yaw: 0 },
  },
  steps,
  note: "Redrawn in 3D from the video with its devices, colours, words and numbers. Added: the four name plates at the start, the white ball that steps around one loop, and the pointer stopping on each word for one click. The counter numbers are three moments of the video's running counter.",
};
