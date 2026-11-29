// Part 1: The CPU Inside Your Computer (video 0:00 to 1:45).
// Five places, one after the other, as the video shows them: the row of devices and their chips,
// the laptop's motherboard, the timeline of machines, the Apple IIe's board with the 6502, and
// the M1 with its two big numbers. A step shows one place and hides the others.
import * as k from "../../kit3d/stage.mjs";
import * as p from "../props-chips.mjs";

const { C, img, cell, xOf } = p;
const BOTH = "backface-visibility:visible;-webkit-backface-visibility:visible;";

// ---------- place 1: the devices and the chips that rise out of them ----------
const T = [4310, 0, 0];
const CHIPS = [
  // id, size, where it starts (inside its device), where it ends (in the row)
  ["chip.intel", [104, 104], [-330, 0, 110], [-318, -30, 328]],
  ["chip.a15", [64, 52], [-190, 0, 30], [-166, -30, 354]],
  ["chip.s", [38, 41], [-120, 0, 24], [-62, -30, 360]],
  ["chip.nv", [62, 61], [-20, 0, 20], [44, -30, 350]],
  ["chip.m1", [76, 95], [190, 0, 30], [196, -30, 333]],
];
const title = k.group(
  { id: "s.title", at: T },
  k.group({ id: "t.devs" }, p.tower({ id: "t.tower", at: [-330, 0, 0] }), p.phone({ id: "t.phone", at: [-190, 30, 0] }), p.watch({ id: "t.watch", at: [-120, 30, 0] }), p.handheld({ id: "t.switch", at: [-20, 30, 0] }), p.laptop({ id: "t.mac", at: [190, 20, 0] })),
  CHIPS.map(([id, size, from], i) => p.card({ id, at: from, size, thick: 6, front: cell("b01-chips.jpg", i, 5), color: "#8d8f8c", off: true })),
  k.wall({ at: [-250, -60, 120], size: [470, 190], html: `<div class="b1-title" data-id="t.cpu" data-off><b>C</b>entral<br><b>P</b>rocessing<br><b>U</b>nit</div><div class="b1-title how" data-id="t.how" data-off>How Do <b>CPU</b>s Work?</div>` }),
);

// ---------- place 2: the laptop's motherboard with the M1 ----------
const B = [4500, 0, 0];
const meshes = Array.from({ length: 8 }, (_, i) =>
  k.plane({ at: [-88, -48, 122 + i * 6], size: [176, 131], style: `background:repeating-linear-gradient(${i % 2 ? 0 : 90}deg,${i % 3 ? C.copper : "#d99a4e"} 0 2.6px,transparent 2.6px ${7 + (i % 4) * 2}px);` }),
);
const board = k.group(
  { id: "s.board", at: B, off: true },
  k.box({ at: [-380, -130, 0], size: [760, 260, 6], color: C.board, top: `<div style="position:absolute;inset:0;opacity:.75">${p.tracks(760, 260, 11, { line: "#74756e", dot: "#a3a399", gap: 8 })}</div>`, res: 1 }),
  // the gold frame around the chip, with its four screw holes
  k.plane({ at: [-152, -94, 6.6], size: [304, 188], r: 16, style: `box-sizing:border-box;border:10px solid ${C.frame};box-shadow:0 1px 3px rgba(0,0,0,.6);`, html: [[3, 12], [91, 6], [4, 86], [90, 88]].map(([x, y]) => `<i style="position:absolute;left:${x}%;top:${y}%;width:15px;height:15px;margin:-7px;border-radius:50%;background:#2a2a28;box-shadow:0 0 0 2.5px ${C.frame}"></i>`).join("") }),
  // the chip package: green carrier, two memory blocks, and the die
  k.box({ at: [-98, -58, 6.6], size: [196, 122, 4], color: C.substrate, top: `<i style="position:absolute;left:4%;top:38%;width:4%;height:50%;border-radius:4px;background:#f1f1ec"></i><i style="position:absolute;right:4%;top:38%;width:4%;height:50%;border-radius:4px;background:#f1f1ec"></i><i style="position:absolute;left:12%;right:12%;bottom:5%;height:6%;border-radius:4px;background:#f1f1ec"></i>`, res: 2 }),
  k.box({ at: [-92, -54, 10.6], size: [90, 34, 7], color: "#29292a" }),
  k.box({ at: [2, -54, 10.6], size: [90, 34, 7], color: "#29292a" }),
  k.box({ id: "die", at: [-36, -12, 10.6], size: [72, 59, 3], color: "#5b6b4f", colors: { top: img("b01-m1die.jpg") } }),
  k.plane({ id: "brain", at: [-36, -12, 14.2], size: [72, 59], off: true, style: `background:${img("b01-brain.jpg")};box-shadow:0 0 20px 6px rgba(200,230,255,.85);` }),
  // other parts of the board
  k.box({ at: [-350, -118, 6], size: [78, 46, 2], color: "#c7a68f" }),
  k.box({ at: [-262, -118, 6], size: [78, 46, 2], color: "#c7a68f" }),
  k.box({ at: [176, -116, 6], size: [104, 70, 8], color: "#8d9294", top: `<i style="position:absolute;inset:16% 18%;background:#1f2022;border-radius:2px"></i>`, res: 1 }),
  k.box({ at: [296, -110, 6], size: [70, 150, 8], color: "#83888a", top: `<i style="position:absolute;inset:8% 14% 50%;background:#1f2022;border-radius:2px"></i>`, res: 1 }),
  k.box({ at: [214, 24, 6], size: [42, 38, 17], color: "#7f8b87", top: `<b style="position:absolute;inset:0;display:grid;place-items:center;font:700 13px system-ui;color:#2a302e;transform:rotate(180deg)">2R7</b>`, res: 2 }),
  k.box({ at: [150, 84, 6], size: [84, 30, 10], color: "#d7d7d3" }),
  k.box({ at: [-320, 30, 6], size: [44, 22, 5], color: "#59605f" }),
  // what the video lifts above the chip
  k.group(
    { id: "beam", off: true },
    k.wall({ at: [-88, 17, 14], size: [176, 100], style: `${BOTH}background:linear-gradient(rgba(80,140,255,.55),rgba(80,140,255,.2));clip-path:polygon(0 0,100% 0,70% 100%,30% 100%);` }),
    k.wall({ at: [0, -48, 14], size: [131, 100], dir: "left", style: `${BOTH}background:linear-gradient(rgba(80,140,255,.5),rgba(80,140,255,.16));clip-path:polygon(0 0,100% 0,72% 100%,28% 100%);` }),
  ),
  k.group({ id: "field", off: true }, k.box({ at: [-92, -52, 114], size: [184, 139, 4], color: "#2e5fd2", top: `<div style="position:absolute;inset:4px;background:radial-gradient(circle at 50% 50%,rgba(60,20,10,.9) 0 5%,transparent 9%),radial-gradient(circle,#ffd0c8 0 1.3px,transparent 1.9px) 0 0/6px 6px,radial-gradient(circle,#7bd070 0 1px,transparent 1.5px) 3px 3px/12px 12px,#c9453c"></div>`, res: 2 })),
  k.group({ id: "copper", off: true }, k.box({ at: [-92, -52, 114], size: [184, 139, 3], color: "#2e5fd2" }), meshes),
);

// ---------- place 3: the timeline ----------
const A2X = xOf(1983.2);
const arc = (id, d, n = 15) => {
  const strands = Array.from({ length: n }, (_, i) => `<path d="${d}" transform="translate(${((i * 37) % 23) - 11} ${((i * 53) % 13) - 6})" stroke-width="${1 + (i % 3) * 0.5}" opacity="${0.35 + (i % 4) * 0.15}"/>`).join("");
  return `<g class="b1-arc" data-id="${id}"><path d="${d}" stroke-width="22" opacity=".16"/>${strands}</g>`;
};
// The wall of the pink lines: it starts at x = 150, is 980 wide and 430 high. y in the drawing = 430 - z.
const arcs = `<svg width="980" height="430" viewBox="0 0 980 430" style="position:absolute;left:0;top:0;overflow:visible" fill="none" stroke="${C.pink}" stroke-linecap="round">
${arc("arc.atari", "M436 70C300 -20 110 20 72 400")}
${arc("arc.nes", "M544 70C690 -20 880 20 908 392")}
${arc("arc.c64", "M468 128C462 220 430 250 420 338")}
${arc("arc.a2", "M512 128C520 230 640 190 668 296")}
</svg>`;
const icon = (x, inner) => `<div class="b1-icon" style="left:${x}px">${inner}</div>`;
const icons = [
  icon(0, `<i style="inset:16% 14% 30%;border:2px solid #555;border-radius:3px"></i><b style="left:22%;top:26%">*****</b><i style="left:20%;right:20%;bottom:16%;height:5%;background:#555"></i>`),
  icon(68, `<i style="inset:14% 30% 26% 16%;border:2px solid #555;background:#f4f4f2"></i><i style="inset:26% 16% 14% 30%;border:2px solid #555;background:#f4f4f2"></i><i style="left:38%;right:24%;top:52%;height:5%;background:#555"></i><i style="left:38%;right:24%;top:66%;height:5%;background:#555"></i>`),
  icon(136, `<i style="inset:22% 14% 20%;border:2px solid #555;border-radius:2px;background:#f4f4f2"></i><i style="left:14%;right:14%;top:22%;height:12%;background:#555"></i>`),
  icon(204, `<i style="left:24%;right:24%;top:20%;height:7%;background:#555"></i><i style="left:40%;right:40%;top:12%;height:8%;border:2px solid #555;border-bottom:0"></i><i style="inset:32% 28% 14%;border:2px solid #555;border-radius:0 0 4px 4px;background:repeating-linear-gradient(90deg,transparent 0 5px,#555 5px 7px)"></i>`),
].join("");
const time = k.group(
  { id: "s.time", off: true },
  p.era(),
  k.label({ id: "y1983", at: [A2X + 122, -40, 150], text: "1983", cls: "plain year b1-1983", off: true }),
  k.wall({ id: "icons", at: [xOf(1981.1), -70, 262], size: [264, 60], off: true, html: icons }),
  k.wall({ id: "arcs", at: [150, 0, 0], size: [980, 430], off: true, html: arcs, style: BOTH, res: 2 }),
  k.group({ id: "g6502", at: [xOf(1981.4), 0, 300], off: true }, p.card({ at: [0, 0, 0], size: [114, 114], front: img("b01-6502card.jpg"), shine: "rgba(255,150,140,.7)" }), p.glow({ at: [0, 0, 120], text: "6502" })),
);

// ---------- place 4: the Apple IIe's board, with the 6502 in its socket ----------
const P = [A2X, 0, 0];
const DIE_Y = -188 + 150;
const dip = (at, size, text = "") => k.box({ at, size, color: "#33403b", top: `<i style="position:absolute;left:50%;top:5px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:rgba(0,0,0,.35)"></i>${text ? `<b class="b1-dip">${text}</b>` : ""}`, res: 2 });
const pcb = k.group(
  { id: "s.pcb", at: P, off: true },
  k.shadow({ at: [-424, -280, 0.3], size: [870, 590], blur: 20, strength: 0.32 }),
  k.box({ at: [-430, -290, 1], size: [860, 580, 6], color: C.pcb, top: `${p.tracks(860, 580, 5)}<b class="b1-silk" style="left:250px;top:330px">C50</b>`, res: 2 }),
  // the socket, the white ceramic body with its gold lines, and the die
  k.box({ at: [-66, -200, 7], size: [132, 400, 9], color: "#1c1f1e", top: `<div style="position:absolute;inset:6px 2px;background:repeating-linear-gradient(0deg,transparent 0 6px,#060707 6px 13px,transparent 13px 18.8px) left/9px 100% no-repeat,repeating-linear-gradient(0deg,transparent 0 6px,#060707 6px 13px,transparent 13px 18.8px) right/9px 100% no-repeat"></div>`, res: 2 }),
  k.box({ at: [-52, -188, 16], size: [104, 376, 9], color: C.ceramic, top: p.leadFrame(104, 376, 52, 150), res: 3 }),
  k.box({ id: "die6502", at: [-22, DIE_Y - 22, 25.5], size: [44, 44, 3], color: "#6f6f6f", colors: { top: "url(tex/b01-6502card.jpg) top/100% 145% no-repeat" } }),
  k.box({ id: "lid", at: [-52, -188, 25.6], size: [104, 376, 9], color: "#5f93f2", top: `<b class="b1-lid">R6502</b>`, res: 2 }),
  // its neighbours
  dip([-330, -150, 7], [78, 190, 20]),
  dip([190, -210, 7], [70, 160, 20], "74LS138"),
  dip([250, 60, 7], [78, 190, 20]),
  k.box({ at: [-420, -282, 7], size: [250, 26, 26], color: "#2b2e2d", top: `<i style="position:absolute;inset:8px 10px;background:#0a0b0b"></i>`, res: 1 }),
  k.box({ at: [-140, -282, 7], size: [250, 26, 26], color: "#2b2e2d", top: `<i style="position:absolute;inset:8px 10px;background:#0a0b0b"></i>`, res: 1 }),
  k.box({ at: [140, -282, 7], size: [250, 26, 26], color: "#2b2e2d", top: `<i style="position:absolute;inset:8px 10px;background:#0a0b0b"></i>`, res: 1 }),
  k.box({ at: [100, -70, 7], size: [18, 170, 30], color: "#e58e3f", r: 9, steps: 1 }),
  p.plate({ id: "n.6502", at: [0, DIE_Y - 38, 30], text: "6502", stem: 34, off: true }),
  p.plate({ id: "n.tr", at: [-150, DIE_Y + 10, 8], text: "<b>4528</b><br>Transistors", cls: "two", stem: 34, off: true }),
  p.plate({ id: "n.calc", at: [-150, DIE_Y + 120, 8], text: "<b>430 000</b><br>Calculations/Sec", cls: "two", stem: 34, off: true }),
);

// ---------- place 5: the M1 and its numbers ----------
const m1 = k.group(
  { id: "s.m1", at: B, off: true },
  p.card({ id: "m1die", at: [0, 0, 130], size: [208, 170], front: img("b01-m1die.jpg"), shine: "rgba(170,255,180,.35)" }),
  p.glow({ id: "m1.name", at: [196, 0, 170], text: "M1", cls: "huge" }),
  p.glow({ id: "m1.tr", at: [0, 0, 318], text: "16 000 000 000<br><i>Transistors</i>", cls: "huge two", off: true }),
  p.glow({ id: "m1.calc", at: [0, 0, -18], text: "3 000 000 000 000<br><i>Calculations/Sec</i>", cls: "huge two", off: true }),
  p.card({ id: "train", at: [0, -30, 16], size: [560, 249], thick: 8, front: img("b01-train.jpg"), color: "#141a26", off: true }),
  k.wall({ id: "rays", at: [-270, -6, 262], size: [540, 74], off: true, style: `${BOTH}background:repeating-linear-gradient(90deg,rgba(120,180,255,.75) 0 2px,rgba(70,130,255,.25) 2px 7px);clip-path:polygon(46% 0,54% 0,100% 100%,0 100%);` }),
);

const world = [title, board, time, pcb, m1].join("");
const hud = p.backdrop("night", `radial-gradient(120% 95% at 50% 35%,#2a3242 0%,${C.night} 55%,#141922 100%)`) + p.backdrop("black", "radial-gradient(120% 95% at 50% 40%,#2c2c2e 0%,#1e1e1f 55%,#141415 100%)");

const rise = Object.fromEntries(CHIPS.map(([id, , , to]) => [id, { at: to }]));
const MAC_HOME = [xOf(2020), 10, 0];
const cold = { "arc.atari": { cls: "" }, "arc.nes": { cls: "" }, "arc.c64": { cls: "" } };

const steps = [
  { t: "0:00", head: "Every device", cam: "devices", say: "A desktop computer, a smartphone, a watch, a gaming console and a laptop. Inside every one of them there is the same kind of part." },
  { t: "0:06", head: "The CPU", cam: "rise", show: [...CHIPS.map((c) => c[0]), "t.cpu"], set: rise, say: "That part is the <b>CPU</b>: the Central Processing Unit. One chip rises out of each device." },
  { t: "0:13", head: "How do CPUs work?", cam: "chips", hide: ["t.cpu", "t.devs"], show: ["t.how"], say: "Five real chips, side by side. From the left: the desktop's, the phone's, the watch's, the console's and the laptop's. The video asks one question: <b>how do CPUs work?</b>" },
  { t: "0:17", head: "The laptop's processor", cam: "board", hide: ["s.title"], show: ["s.board", "night"], hi: ["die"], say: "Look inside the laptop. This is its motherboard. The chip in the gold frame is the <b>processor</b>. The coloured square in the middle is the processor itself." },
  { t: "0:20", head: "Billions of transistors", cam: "chip", show: ["beam", "field"], say: "It is built from <b>billions of nanoscopic transistors</b>. The red sheet is a tiny piece of them, made much bigger." },
  { t: "0:24", head: "Dozens of layers of wires", cam: "chip", hide: ["field"], show: ["copper"], say: "The transistors are connected using <b>dozens of layers of wires</b>. The copper block is that wiring, lifted off the chip. Drag to look between the layers." },
  { t: "0:28", head: "The brain of the device", cam: "chip", hide: ["copper", "beam"], show: ["brain"], say: "Transistors plus wires: this chip is essentially the <b>brain</b> of the device." },
  { t: "0:33", head: "Travel back in time", cam: "t2020", hide: ["s.board", "night"], show: ["s.time"], hi: ["mac"], say: "Before we explore this chip, the video travels back in time. The MacBook Pro stands at <b>2020</b> on a timeline. Each tick on the white line is one year." },
  { t: "0:37", head: "Back past 2005", cam: "t2002", say: "The camera moves left, past older and older machines. Here are the years around <b>2000</b>." },
  { t: "0:39", head: "Back past 1990", cam: "t1990", say: "Further back, to around <b>1990</b>. We are getting close to the early days of personal computers and video game consoles." },
  { t: "0:41", head: "The Apple IIe, 1983", cam: "compare", set: { mac: { at: [xOf(1982.9), -40, 268] } }, show: ["y1983"], hi: ["a2"], say: "We stop at the <b>Apple IIe</b> from 1983. The video puts the modern MacBook Pro above it, to compare the two." },
  { t: "0:46", head: "Inside the Apple IIe", cam: "pcb", hide: ["s.time"], show: ["s.pcb", "n.6502"], hi: ["lid"], say: "Open the Apple IIe. On its green board, in a long socket, sits a chip called the <b>6502</b>. It is the blue one." },
  { t: "0:51", head: "The 6502, opened up", cam: "die", set: { lid: { at: [-52, -188, 170] } }, hide: ["lid"], hi: ["die6502"], say: "Take the cover off. The small coloured square is the whole processor. The <b>gold lines</b> carry its signals to the 40 pins, 20 on each side. It is one of the great-grandparents of all modern processors." },
  { t: "0:57", head: "4,528 transistors", cam: "die", show: ["n.tr"], flash: ["n.tr"], say: "The 6502 is built from only <b>4,528 transistors</b>." },
  { t: "1:01", head: "430,000 calculations a second", cam: "die", show: ["n.calc"], flash: ["n.calc"], say: "It can perform around <b>430,000 calculations a second</b>." },
  { t: "1:06", head: "Simple programs and games", cam: "apps", hide: ["s.pcb", "y1983"], show: ["s.time", "icons"], set: { mac: { at: MAC_HOME }, "a2.screen": { css: { background: img("b01-shoot.jpg") } } }, say: "It could only run primitive applications, like the four icons, and video games with simple graphics, like the one on the screen." },
  { t: "1:11", head: "The backbone of a generation", cam: "lines", hide: ["icons"], show: ["g6502", "arcs"], set: { "a2.screen": { css: { background: img("b01-oregon.jpg") } }, "a2.name": { cls: "hot" }, ...cold }, say: "But this chip was the backbone of a whole generation of early computers and consoles. The <b>pink lines</b> run from the 6502 to the machines that used it." },
  { t: "1:15", head: "NES, Commodore 64, Atari", cam: "lines", set: { "nes.name": { cls: "hot" }, "c64.name": { cls: "hot" }, "atari.name": { cls: "hot" }, "arc.atari": { cls: "on" }, "arc.nes": { cls: "on" }, "arc.c64": { cls: "on" } }, say: "Not only the Apple IIe. The same chip was the heart of the <b>NES</b>, the <b>Commodore 64</b> and the <b>Atari</b>." },
  { t: "1:21", head: "Compare: the M1", cam: "m1", hide: ["s.time"], show: ["s.m1", "black"], say: "Now compare that with the MacBook Pro's processor: the <b>M1</b>." },
  { t: "1:26", head: "16,000,000,000 transistors", cam: "m1", show: ["m1.tr"], flash: ["m1.tr"], say: "The M1 is built from <b>16 billion transistors</b>. The 6502 had 4,528." },
  { t: "1:31", head: "3,000,000,000,000 calculations a second", cam: "m1", show: ["m1.calc"], flash: ["m1.calc"], say: "It can perform around <b>3 trillion calculations a second</b>. The 6502 managed around 430,000." },
  { t: "1:36", head: "Whole 3D worlds", cam: "m1world", hide: ["m1.tr", "m1.calc"], show: ["train", "rays"], set: { m1die: { at: [0, 0, 300], scale: 0.42 }, "m1.name": { at: [0, 0, 374] } }, say: "That power lets the M1 generate expansive 3D worlds with immersive graphics, like this train station. The two chips are about 45 years apart. Part 2 asks what they still share." },
];

export default {
  id: "b01",
  part: "Part 1",
  title: "The CPU Inside Your Computer",
  world,
  hud,
  css: `${p.CHIPS_CSS}
.b1-title{position:absolute;left:214px;top:0;font:500 50px/1.12 "Avenir Next","Helvetica Neue",system-ui,sans-serif;letter-spacing:.01em;color:#232221;white-space:nowrap}
.b1-title b{font-weight:500;color:#fafafa;text-shadow:0 1px 2px rgba(0,0,0,.18)}
.b1-title.how{left:-90px;right:0;top:64px;text-align:center;font-size:54px;font-weight:600}
.b1-title.how b{font-weight:600}
.b1-icon{position:absolute;top:0;width:56px;height:56px;border-radius:9px;background:#e9e8e4;box-shadow:inset 0 0 0 2px #7b7a77,0 1px 3px rgba(0,0,0,.25)}
.b1-icon i{position:absolute;box-sizing:border-box}
.b1-icon b{position:absolute;font:700 9px/1 ui-monospace,Menlo,monospace;color:#555}
.bill.b1-1983 .tag{font-size:30px}
.b1-arc path{transition:stroke .4s}
.b1-arc.on path{stroke:#ff6f61}
.b1-silk{position:absolute;font:italic 800 26px system-ui;color:#dfe9dc;letter-spacing:.04em;transform:rotate(-90deg)}
.b1-dip{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-90deg);font:600 13px ui-monospace,Menlo,monospace;color:rgba(230,238,232,.6);white-space:nowrap}
.b1-lid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-90deg);font:600 22px ui-monospace,Menlo,monospace;color:rgba(255,255,255,.55);white-space:nowrap}
.bill.plate.two .tag{text-align:center;font-size:12px;line-height:1.1;padding:5px 12px 6px;color:#fff}
.bill.plate.two .tag b{font-size:21px;font-weight:500;color:${C.ink};letter-spacing:.03em}
.bill.glow.two .tag{text-align:center;line-height:1.02}
.bill.glow.two .tag i{font-style:normal;font-size:.62em;color:#fff;text-shadow:0 0 8px rgba(255,255,255,.5)}
`,
  views: {
    devices: { at: [T[0] - 55, 0, 150], dist: 1380, pitch: 78, yaw: -16 },
    rise: { at: [T[0] - 55, 0, 215], dist: 1620, pitch: 80, yaw: -16 },
    chips: { at: [T[0] - 55, 0, 320], dist: 1250, pitch: 84, yaw: -8 },
    board: { at: [B[0], 10, 20], dist: 1050, pitch: 56, yaw: -10 },
    chip: { at: [B[0], 10, 70], dist: 680, pitch: 62, yaw: -14 },
    t2020: { at: [xOf(2014.6), 0, 120], dist: 2150, pitch: 80, yaw: -8 },
    t2002: { at: [xOf(2002.2), 0, 120], dist: 2150, pitch: 80, yaw: -8 },
    t1990: { at: [xOf(1991), 0, 120], dist: 2150, pitch: 80, yaw: -8 },
    compare: { at: [xOf(1982.4), 0, 200], dist: 1600, pitch: 80, yaw: -8 },
    apps: { at: [xOf(1982.7), 0, 190], dist: 1100, pitch: 80, yaw: -8 },
    lines: { at: [xOf(1981.4), 0, 215], dist: 1850, pitch: 82, yaw: -6 },
    pcb: { at: [P[0], -10, 20], dist: 1350, pitch: 50, yaw: -24 },
    die: { at: [P[0] - 40, -10, 40], dist: 760, pitch: 50, yaw: -24 },
    m1: { at: [B[0], 0, 205], dist: 1800, pitch: 84 },
    m1world: { at: [B[0], 0, 205], dist: 1650, pitch: 84, yaw: -8 },
  },
  steps,
  note: "Redrawn in 3D from the video, with its chips, die pictures, names and numbers. Added by me: the simple box shapes of the machines, the eight flat copper layers that stand for the wiring, and the comparisons \"3.5 million times more\" and \"the 6502 managed around 430,000\". The video shows the board and the chips as detailed models; here they are simplified.",
};
