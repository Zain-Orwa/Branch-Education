// Part 2: The Technological DNA of CPUs (video 1:45 to 3:28).
// The video's dark timeline from 1975 to 2025, the chip family above it, and then the M1 alone
// with the things the DNA is not (transistors, logic gates) and the thing it is (the core's plan).
import * as k from "../../kit3d/stage.mjs";
import * as p from "../props-chips.mjs";

const { C, img, cell, xOf } = p;
const BOTH = "backface-visibility:visible;-webkit-backface-visibility:visible;";

// ---------- a strand of binary digits that twists like DNA ----------
// Each rung is a standing column of digits, turned a little more than the one before.
function helix({ from, to, y, z, step = 90, turn = 30, radius = 110, first = 0, seed = 3 }) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rungs = [];
  for (let x = from, i = first; x <= to; x += step, i += 1) {
    const digits = Array.from({ length: 7 }, () => (rnd() < 0.5 ? "0" : "1")).join("<br>");
    rungs.push(k.group({ at: [x, y, z], rot: [i * turn, 0, 0] }, k.wall({ at: [-24, 0, -radius], size: [48, radius * 2], style: BOTH, html: `<div class="b2-rung"><i></i>${digits}<i></i></div>` })));
  }
  return rungs.join("");
}

// ---------- the chips that float above the timeline ----------
const cap = (a, b, size) => `<div class="c-cap" style="font-size:${size}px;background:linear-gradient(rgba(0,0,0,0),rgba(0,0,0,.86) 30%)">${a}<br>${b}</div>`;
const chip = ({ id, at, size, front, name, print = "", shine = "", color = "#262a33", off = false, side = false, extra = "" }) =>
  k.group({ id, at, off, scale: 1 }, p.card({ at: [0, 0, 0], size, front, print, shine, color }), p.glow({ id: `${id}.name`, at: side ? [size[0] / 2 + 62, 0, size[1] / 2 - 26] : [0, 0, size[1] + 6], text: name }), extra);
const Y = -20;
const Z = 320;
const HOME = {
  g6502: [xOf(1981.6), Y, 290],
  gM1: [xOf(2020), Y, Z],
};
const ROW = {
  gSoc1: [xOf(2017.5), Y, Z + 20],
  gM1: [xOf(2018.9), Y, Z],
  gSoc2: [xOf(2020.05), Y, Z + 14],
  gGPU: [xOf(2021.15), Y, Z],
  gCPU: [xOf(2022.4), Y, Z],
  gAI: [xOf(2023.75), Y, Z],
};
const sparks = `<svg width="420" height="420" viewBox="-210 -210 420 420" style="position:absolute;left:0;top:0;overflow:visible"><circle r="120" fill="url(#b2-fire)"/><defs><radialGradient id="b2-fire"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".9"/><stop offset=".5" stop-color="#ff7a2e" stop-opacity=".45"/><stop offset="1" stop-color="#ff5a1e" stop-opacity="0"/></radialGradient></defs><g stroke="#ff9a4a" stroke-linecap="round">${Array.from({ length: 34 }, (_, i) => {
  const a = (i / 34) * Math.PI * 2 + (i % 3) * 0.07;
  const r1 = 70 + ((i * 37) % 40);
  const r2 = r1 + 30 + ((i * 53) % 70);
  return `<path d="M${(Math.cos(a) * r1).toFixed(0)} ${(Math.sin(a) * r1).toFixed(0)}L${(Math.cos(a) * r2).toFixed(0)} ${(Math.sin(a) * r2).toFixed(0)}" stroke-width="${1.5 + (i % 3)}" opacity="${0.5 + (i % 4) * 0.12}"/>`;
}).join("")}</g></svg>`;
const chips = [
  chip({ id: "g6502", at: HOME.g6502, size: [112, 112], front: img("b01-6502card.jpg"), print: cap("<b>4528</b> Transistors", "<b>430 000</b> Calculations/Sec", 6.6), name: "6502", shine: "rgba(150,190,255,.35)", side: true }),
  chip({ id: "gM1", at: HOME.gM1, size: [116, 96], front: img("b01-m1die.jpg"), print: cap("<b>16</b> Billion Transistors", "<b>3</b> Trillion Calculations/Sec", 6.6), name: "M1", shine: "rgba(170,255,180,.3)" }),
  chip({ id: "gCPU", at: [xOf(2022.3), -10, 110], size: [100, 95], front: cell("b02-family.jpg", 2, 4), name: "CPU", color: "#1d6f66", off: true }),
  chip({ id: "gGPU", at: [xOf(2022.3), -10, 110], size: [84, 92], front: cell("b02-family.jpg", 1, 4), name: "GPU", color: "#8a6d1c", off: true }),
  chip({ id: "gSoc1", at: [xOf(2017), 30, 14], size: [54, 54], front: cell("b01-chips.jpg", 3, 5), name: "SoC", color: "#2f6b52", off: true }),
  chip({ id: "gSoc2", at: [xOf(2021.05), 40, 20], size: [28, 66], front: cell("b02-family.jpg", 0, 4), name: "SoC", color: "#3a3d42", off: true }),
  chip({ id: "gAI", at: [xOf(2026), -80, 200], size: [100, 100], front: cell("b02-family.jpg", 3, 4), name: "AI", color: "#d9d9d6", off: true, extra: k.wall({ id: "sparks", at: [-210, -8, -160], size: [420, 420], off: true, html: sparks, style: BOTH }) }),
].join("");

// ---------- the timeline and what stands on it ----------
const rack = (i) =>
  k.box({ at: [xOf(2025.5) + i * 118, -150, 0.6], size: [110, 130, 330], color: "#2b2c30", front: `<div style="position:absolute;inset:3% 10% 4%;background:repeating-linear-gradient(0deg,#17181b 0 3px,#3a3b40 3px 5px);box-shadow:inset 0 0 0 2px #8a7a5a"></div><i style="position:absolute;left:14%;right:14%;top:8%;height:5%;background:#c9b48a;opacity:.8"></i>`, sideRes: 1 });
const waves = `<svg width="130" height="90" viewBox="0 0 130 90" style="position:absolute;left:0;top:0;overflow:visible" fill="none" stroke="#bfe0ff" stroke-linecap="round">${[14, 34, 54, 74].map((y, i) => `<path d="M6 ${y}C36 ${y - 16} 60 ${y + 14} 124 ${y - 6}" stroke-width="${5 - (i % 2) * 1.5}" opacity="${0.95 - i * 0.12}" style="filter:drop-shadow(0 0 5px #5aa0ff)"/>`).join("")}</svg>`;
const time = k.group(
  { id: "s.time" },
  p.era({ dark: true, towerAt: [xOf(2022.3), -10, 0] }),
  p.phone({ id: "ph", at: [xOf(2021.05), 40, 0] }),
  k.group({ id: "racks", off: true }, [0, 1, 2, 3].map(rack)),
  // "45 Years": a bracket from the 6502 to the M1
  k.group({ id: "span" }, k.wall({ at: [HOME.g6502[0], Y, 500], size: [HOME.gM1[0] - HOME.g6502[0], 40], style: `${BOTH}box-sizing:border-box;border:5px solid #fff;border-bottom:0;` }), p.glow({ at: [xOf(2009), Y, 540], text: "45 Years", cls: "huge" })),
  k.group({ id: "same", at: [xOf(2014.1), Y, 372], off: true }, k.wall({ at: [-65, 0, 0], size: [130, 90], html: waves, style: BOTH })),
  k.group({ id: "dna", off: true }, helix({ from: 640, to: 4500, y: Y, z: 600 })),
  k.group({ id: "dna.tail", off: true }, helix({ from: 4590, to: 4880, y: Y, z: 600, first: 43, seed: 11 })),
  k.wall({ id: "band", at: [xOf(2016.4), Y - 12, 330], size: [xOf(2024.6) - xOf(2016.4), 80], off: true, style: `${BOTH}background:linear-gradient(rgba(60,130,255,0),rgba(80,150,255,.75) 35%,rgba(150,200,255,.9) 50%,rgba(80,150,255,.75) 65%,rgba(60,130,255,0)),repeating-linear-gradient(0deg,rgba(255,255,255,.25) 0 1px,transparent 1px 6px);` }),
  k.group(
    { id: "oregon", at: [xOf(1981.6), Y, 420], off: true },
    p.card({ at: [0, 0, 40], size: [250, 189], front: img("b01-oregon.jpg"), color: "#1c2a24", shine: "rgba(120,255,170,.25)" }),
    k.wall({ at: [-110, 0, 0], size: [220, 40], style: `${BOTH}background:repeating-linear-gradient(90deg,rgba(140,190,255,.8) 0 2px,rgba(70,130,255,.25) 2px 6px);clip-path:polygon(0 0,100% 0,62% 100%,38% 100%);` }),
  ),
);

// ---------- the M1 alone: what the DNA is not, and what it is ----------
const L = [xOf(2020), 0, 0];
const RED = "#b3161b";
const lab = k.group(
  { id: "s.lab", at: L, off: true },
  helix({ from: -660, to: 660, y: -70, z: 500, step: 88, radius: 70, seed: 21 }),
  k.wall({ id: "dash", at: [-166, -8, 96], size: [332, 276], off: true, style: `${BOTH}box-sizing:border-box;border:11px dashed #9fc0ff;border-radius:4px;box-shadow:0 0 14px rgba(120,170,255,.6);` }),
  k.group(
    { id: "tr", at: [0, 0, 0], off: true },
    k.box({ at: [-75, -55, 0.6], size: [150, 110, 14], color: "#4a4d55" }),
    k.box({ at: [-34, -46, 14.6], size: [18, 92, 44], color: RED }),
    k.box({ at: [16, -46, 14.6], size: [18, 92, 44], color: RED }),
    k.box({ at: [-52, -16, 14.6], size: [104, 32, 66], color: RED }),
    p.plate({ at: [0, 60, 96], text: "Transistor" }),
  ),
  k.group(
    { id: "gate", at: [0, 0, 0], off: true },
    k.box({ at: [-150, -100, 0.6], size: [300, 200, 14], color: "#4a4d55" }),
    k.box({ at: [-104, -84, 14.6], size: [18, 168, 40], color: RED }),
    k.box({ at: [-9, -84, 14.6], size: [18, 168, 40], color: RED }),
    k.box({ at: [86, -84, 14.6], size: [18, 168, 40], color: RED }),
    k.box({ at: [-126, -58, 14.6], size: [252, 28, 62], color: RED }),
    k.box({ at: [-126, 30, 14.6], size: [252, 28, 62], color: RED }),
    k.box({ at: [-70, -66, 92], size: [140, 26, 9], color: "#e08a2e" }),
    k.box({ at: [-8, -60, 76.6], size: [16, 14, 15.4], color: RED }),
    p.plate({ at: [0, 110, 110], text: "Logic gate" }),
  ),
  p.card({ id: "core", at: [0, -12, 8], size: [408, 459], thick: 10, front: img("b02-core.jpg"), color: "#16203a", shine: "rgba(90,150,255,.35)", off: true }),
);

const world = [time, chips, lab].join("");

// Where each chip stands beside the plan in the last step.
const AROUND = { g6502: [-330, 0, 330], gSoc1: [-330, 0, 240], gSoc2: [-330, 0, 130], gCPU: [-330, 0, 0], gM1: [330, 0, 330], gGPU: [330, 0, 180], gAI: [330, 0, 30] };
const around = Object.fromEntries(Object.entries(AROUND).map(([id, at]) => [id, { at: [L[0] + at[0], Y + at[1], at[2]], scale: 0.8, show: true }]));
const hideChips = Object.fromEntries(["g6502", "gSoc1", "gSoc2", "gCPU", "gGPU", "gAI"].map((id) => [id, { show: false }]));

const steps = [
  { t: "1:39", head: "45 years apart", cam: "wide", say: "Two chips on one timeline. The <b>6502</b> is far away at the left end. The <b>M1</b> is near us at the right end. They were released around <b>45 years</b> apart." },
  { t: "1:45", head: "Rather similar", cam: "pair", hide: ["span"], show: ["same"], set: { g6502: { at: [xOf(2012.6), Y, 330], scale: 1.25 }, gM1: { at: [xOf(2016.2), Y, 330], scale: 1.6 } }, say: "Put them side by side. One has 4,528 transistors, the other 16 billion. But the underlying principles of how they work are <b>rather similar</b>." },
  { t: "1:49", head: "Shared technological DNA", cam: "wide", hide: ["same"], show: ["dna"], set: { g6502: { at: HOME.g6502, scale: 1 }, gM1: { at: HOME.gM1, scale: 1 } }, say: "You can think of these devices as sharing a common section of <b>technological DNA</b>. The video draws it as a twisting strand of 0s and 1s, running from the 6502 to the M1." },
  { t: "1:53", head: "A desktop computer: the CPU", cam: "now", hide: ["dna"], show: ["gCPU"], set: { gCPU: { at: ROW.gCPU } }, hi: ["era.tower"], say: "Open up a desktop computer and grab its <b>CPU</b>. It rises out of the tower." },
  { t: "1:58", head: "The graphics card: the GPU", cam: "now", show: ["gGPU"], set: { gGPU: { at: ROW.gGPU } }, hi: ["era.tower"], say: "Or grab the <b>GPU</b> inside the graphics card of the same computer." },
  { t: "2:03", head: "Switch and smartphone: the SoC", cam: "now", show: ["gSoc1", "gSoc2"], set: { gSoc1: { at: ROW.gSoc1 }, gSoc2: { at: ROW.gSoc2 }, gM1: { at: ROW.gM1 } }, hi: ["era.switch", "ph"], say: "Or tear down a Nintendo Switch or a smartphone and find the system on a chip: the <b>SoC</b>." },
  { t: "2:08", head: "An AI data center: the AI chip", cam: "dc", show: ["racks", "gAI"], set: { gAI: { at: ROW.gAI } }, say: "Or go into an AI data center, the tall racks at the right, and grab a state of the art <b>AI</b> chip." },
  { t: "2:13", head: "The same underlying principles", cam: "row", show: ["band"], say: "SoC, M1, SoC, GPU, CPU, AI. All of these processors operate using the <b>same underlying principles</b>. The blue band ties them together." },
  { t: "2:22", head: "The Oregon Trail of 50 years ago", cam: "retro", hide: ["band"], show: ["oregon"], set: { "a2.screen": { css: { background: "#16201b" } } }, hi: ["g6502"], say: "At one end: the game <b>Oregon Trail</b> of 50 years ago, running on a 6502." },
  { t: "2:27", head: "And advanced AI", cam: "wide2", show: ["dna", "dna.tail"], say: "At the other end: advanced AI algorithms. Both run on processors with similar <b>technological DNA</b>. The strand now reaches from the 6502 to the AI chip." },
  { t: "2:33", head: "10 billion times more powerful", cam: "ai", hide: ["dna", "dna.tail"], show: ["sparks"], set: { gAI: { at: [ROW.gAI[0], Y, Z + 60], scale: 1.5 } }, flash: ["gAI"], say: "But of course, one of these chips is <b>10 billion times</b> more computationally powerful than the other." },
  { t: "2:41", head: "Take this one apart", cam: "lab", hide: ["s.time", "sparks"], show: ["s.lab", "dash"], set: { ...hideChips, gM1: { at: [L[0], 0, 110], scale: 2.3 }, "a2.screen": { css: { background: img("b01-oregon.jpg") } } }, say: "So the video takes apart this microprocessor, the <b>M1</b>, to find out exactly what the shared technological DNA is. The strand of 0s and 1s now runs across the top." },
  { t: "2:50", head: "It is not transistors", cam: "lab", hide: ["dash", "gM1"], show: ["tr"], say: "To be clear: the technological DNA is <b>not transistors</b>. The red block is one transistor." },
  { t: "2:55", head: "It is not logic gates", cam: "lab", hide: ["tr"], show: ["gate"], say: "And it is <b>not logic gates</b>. The bigger red block is a gate, built from several transistors." },
  { t: "3:01", head: "It is a design", cam: "core", hide: ["gate"], show: ["core"], say: "It is an <b>architectural design</b> and a basic operational principle. This is the plan of one M1 performance core. It looks impossible now. Parts 17 and 18 come back to it." },
  { t: "3:07", head: "What makes a microprocessor", cam: "family", set: around, say: "This design is fundamental to microprocessors. It is what makes all seven of these chips different from other integrated circuits. So let's dive right in." },
];

export default {
  id: "b02",
  part: "Part 2",
  title: "The Technological DNA of CPUs",
  world,
  css: `${p.CHIPS_CSS}
.k3-stage{background:radial-gradient(120% 95% at 50% 35%,#2a3242 0%,${C.night} 55%,#141922 100%)}
.b2-rung{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;font:500 24px/1 ui-monospace,"SF Mono",Menlo,monospace;color:#8fbcff;text-shadow:0 0 8px rgba(70,140,255,.95);text-align:center}
.b2-rung i{display:block;width:12px;height:12px;border-radius:50%;background:#dbeaff;box-shadow:0 0 12px 5px rgba(80,150,255,.9)}
`,
  views: {
    wide: { at: [xOf(2013.5), 0, 250], dist: 1500, pitch: 80, yaw: 68 },
    wide2: { at: [xOf(2015), 0, 280], dist: 1650, pitch: 80, yaw: 68 },
    pair: { at: [xOf(2014.5), 0, 395], dist: 900, pitch: 84, yaw: 12 },
    now: { at: [xOf(2020.6), 0, 235], dist: 1500, pitch: 80, yaw: 10 },
    dc: { at: [xOf(2023.2), 0, 215], dist: 2250, pitch: 80, yaw: 10 },
    row: { at: [xOf(2020.7), 0, 380], dist: 1250, pitch: 84, yaw: 8 },
    retro: { at: [xOf(1981.8), 0, 315], dist: 1950, pitch: 82, yaw: 8 },
    ai: { at: [xOf(2022.6), 0, 400], dist: 1150, pitch: 84, yaw: 8 },
    lab: { at: [L[0], 0, 290], dist: 1700, pitch: 78, yaw: -14 },
    core: { at: [L[0], 0, 255], dist: 1560, pitch: 84, yaw: -8 },
    family: { at: [L[0], 0, 255], dist: 1640, pitch: 84, yaw: 0 },
  },
  steps,
  note: "Redrawn in 3D from the video, with its chip pictures, names and numbers. Added by me: the simple box shapes of the machines, the name plates \"Transistor\" and \"Logic gate\" (the video shows the two red models without a name), and the red models themselves are simplified. In the video the \"45 Years\" line is slanted; here it is a level bracket.",
};
