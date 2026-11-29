// Part 14: ASICs and FPGAs (video 23:47 to 24:35).
// The video's studio. Left: a Bitcoin mining computer and one of its boards of ASIC chips.
// Right: a car and a camera, where FPGAs are the main chips. Middle: one chip opened, with data
// flowing through its fixed pattern of logic gates. Far right: a quantum computer.
import * as k from "../../kit3d/stage.mjs";
import * as s from "../props-misc.mjs";

// ---------- the Bitcoin mining computer ----------
// Its case is turned a little, as in the video. One board of chips stands inside, along the case.
const SLOTS = `<div class="a-slots"><i></i><i></i><i></i></div>`;
const miner = k.group(
  { id: "miner", at: [-340, 20, 0], rot: [0, 0, -24] },
  k.shadow({ at: [-12, -196, 0.4], size: [136, 214], blur: 16, strength: 0.38 }),
  k.box({ at: [0, -190, 0.8], size: [110, 190, 172], color: "#b9babd", front: s.img("tex/b14-miner-front.jpg"), top: SLOTS, sideRes: 2, res: 2 }),
  k.group(
    { id: "hb", at: [38, -95, 16], rot: [0, 0, 90] },
    k.box({ at: [-75, -1.5, 0], size: [150, 3, 134], color: "#1f7a3a", front: s.img("tex/b14-board.jpg"), back: `<div class="a-pcb"></div>`, sideRes: 3 }),
  ),
);

// ---------- the car and the camera, drawn as the video's blue x-ray models ----------
const wheel = (x, front) => k.cyl({ at: [x, front ? 87 : 13, 21], r: 20, h: 13, n: 14, rot: [front ? -90 : 90, 0, 0], color: "rgba(22,80,126,.72)" });
const car = k.group(
  { id: "car", at: [176, -10, 0], rot: [0, 0, -16], off: true },
  k.shadow({ at: [-10, -8, 0.4], size: [240, 116], blur: 16, strength: 0.3 }),
  wheel(46, false), wheel(46, true), wheel(170, false), wheel(170, true),
  k.box({ at: [0, 4, 16], size: [220, 92, 36], r: 16, color: "rgba(46,124,176,.3)", cls: "holo" }),
  k.box({ at: [62, 10, 52.5], size: [112, 80, 32], r: 16, color: "rgba(46,124,176,.26)", cls: "holo" }),
  k.box({ id: "car.chip", at: [48, 40, 30], size: [24, 18, 9], color: "#6f9fc4", cls: "fchip" }),
);
const camera = k.group(
  { id: "cam", at: [140, 40, 138], rot: [0, 0, -16], off: true },
  k.box({ at: [0, 0, 0], size: [58, 26, 36], r: 4, color: "rgba(46,124,176,.32)", cls: "holo" }),
  k.box({ at: [18, 3, 36.5], size: [22, 20, 9], r: 3, color: "rgba(46,124,176,.32)", cls: "holo" }),
  k.cyl({ at: [34, 26, 18], r: 15, h: 22, n: 14, rot: [-90, 0, 0], color: "rgba(28,92,140,.42)", cls: "holo" }),
  k.box({ id: "cam.chip", at: [6, 9, 14], size: [14, 9, 9], color: "#6f9fc4", cls: "fchip" }),
);

// ---------- one chip, opened: a set pattern of logic gates ----------
const dashes = (n, colour, seed) => {
  let out = "";
  for (let i = 0; i < n; i += 1) {
    const x = 6 + ((i * 37 + seed * 13) % (PANEL.w - 12));
    const y = (i * 53 + seed * 29) % 44;
    const h = 12 + ((i * 7 + seed) % 16);
    out += `<i style="left:${x}px;top:${y}px;height:${h}px;background:${colour};box-shadow:0 0 5px 1px ${colour}"></i>`;
  }
  return `<div class="a-dash">${out}</div>`;
};
const PANEL = { w: 124, h: 160, z: 90 };
const fp = k.group(
  { id: "fp", at: [-10, 30, 0], rot: [0, 0, 8], off: true },
  k.shadow({ at: [-72, -30, 0.4], size: [144, 54], blur: 14, strength: 0.3 }),
  k.box({ at: [-PANEL.w / 2, -8, PANEL.z], size: [PANEL.w, 8, PANEL.h], color: "#5a3216", front: `${s.img("tex/b14-gates.jpg")}<div data-id="fp.lit" data-off style="position:absolute;inset:0;background:url(tex/b14-gates-lit.jpg) center/100% 100%"></div>`, back: s.img("tex/b14-gates.jpg", "transform:scaleX(-1);"), sideRes: 2 }),
  k.box({ id: "fp.cover", at: [-PANEL.w / 2 - 3, 0.6, PANEL.z - 3], size: [PANEL.w + 6, 3, PANEL.h + 6], color: "#56575b", r: 0, front: `<div class="a-cover"><span></span></div>`, sideRes: 2 }),
  k.group({ id: "din", at: [0, 5, PANEL.z + PANEL.h + 10], off: true }, k.wall({ at: [-PANEL.w / 2, 0, 0], size: [PANEL.w, 70], cls: "both", html: dashes(16, "#ff6a4d", 1) })),
  k.group({ id: "dout", at: [0, 5, PANEL.z - 4], off: true }, k.wall({ at: [-PANEL.w / 2, 0, -70], size: [PANEL.w, 70], cls: "both", html: dashes(18, "#5cf06c", 5) })),
);

// ---------- the quantum computer ----------
const Q = [1000, 0, 0];
const gold = "#c98a4a";
const plate = (z, r) => k.cyl({ at: [0, 0, z], r, h: 4, n: 16, color: gold, colors: { top: "#dba466" } });
const rod = (x, y, z0, z1, colour = "#d9a66c") => k.box({ at: [x - 1, y - 1, z0], size: [2, 2, z1 - z0], color: colour });
const quantum = k.group(
  { id: "qc", at: Q, off: true },
  k.shadow({ at: [-74, -60, 0.4], size: [150, 130], blur: 16, strength: 0.34, r: 60 }),
  k.cyl({ at: [0, 0, 0.8], r: 66, h: 14, n: 24, color: "#b4b5b8", colors: { top: "#c9cacd" }, cls: "metal" }),
  // inside: the gold plates that hang one under the other, each colder than the one above
  k.group(
    { id: "qc.in" },
    plate(232, 44), plate(190, 40), plate(150, 34), plate(114, 28),
    rod(-30, 0, 194, 232), rod(30, 0, 194, 232), rod(0, -30, 194, 232), rod(0, 30, 194, 232),
    rod(-24, 8, 154, 190), rod(24, -8, 154, 190), rod(8, 24, 154, 190), rod(-8, -24, 154, 190),
    rod(-16, 0, 118, 150), rod(16, 0, 118, 150), rod(0, 16, 118, 150),
    k.cyl({ at: [0, 0, 70], r: 9, h: 44, n: 10, color: "#aeb0b4" }),
    k.cyl({ at: [0, 0, 236], r: 5, h: 30, n: 8, color: "#b9bbbf" }),
  ),
  k.cyl({ id: "qc.shell", at: [0, 0, 14.8], r: 52, h: 252, n: 24, color: "#a3a4a8", colors: { top: "#8d8e91" }, cls: "metal" }),
  k.cyl({ at: [0, 0, 267], r: 64, h: 40, n: 24, color: "#b6b7ba", colors: { top: "#cbccd0" }, cls: "metal" }),
);

const title = (id, at, text, cls = "ink xl", off = false) => k.label({ id, at, text, cls, off });
const world = [
  s.floor({ w: 3200, d: 1500, at: [300, 0, 0] }),
  miner,
  car,
  camera,
  fp,
  quantum,
  title("t.asic", [-340, -60, 196], "Application Specific<br>Integrated Circuits", "ink long"),
  title("t.fpga", [280, -60, 204], "Field Programmable<br>Gate Arrays", "ink long", true),
  title("t.q1", [Q[0] - 150, 0, 140], "Quantum", "ink xl bold", true),
  title("t.q2", [Q[0] + 158, 0, 140], "Computer", "ink xl bold", true),
  k.label({ id: "no", at: [-10, 150, 2], text: "<s>Fetch</s> &nbsp; <s>Decode</s> &nbsp; <b>Execute</b>", cls: "no", off: true }),
  k.label({ id: "qubit", at: [Q[0] + 190, 60, 96], text: `<span class="a-arrow"></span>`, cls: "qubit", off: true }),
  k.label({ id: "t.qubit", at: [Q[0] + 190, 60, 28], text: "qubit", cls: "plate", off: true }),
].join("");

const hud = `<div class="a-note" data-id="note" data-off>Note: Cameras and Cars also use Processors and ASICs.</div>`;

const HB_UP = { at: [38, -95, 100], rot: [0, 0, 90] };
const HB_OUT = { at: [70, 60, 22], rot: [10, 0, 24] };
const IN_FROM = [0, 5, PANEL.z + PANEL.h + 10];
const IN_TO = [0, 5, PANEL.z + PANEL.h - 64];
const OUT_FROM = [0, 5, PANEL.z + 64];
const OUT_TO = [0, 5, PANEL.z - 4];

const steps = [
  { t: "23:47", head: "A world of microchips", cam: "miner", say: "Are there alternatives to Fetch, Decode, Execute? Yes. There is a world of different kinds of microchips. One kind is the <b>Application Specific Integrated Circuit</b>." },
  { t: "23:55", head: "ASIC", set: { "t.asic.text": { text: "ASIC" }, "t.asic": { cls: "xl" } }, flash: ["t.asic"], say: "Its short name is <b>ASIC</b>. This machine is a Bitcoin mining computer. It is built around ASIC chips." },
  { t: "23:57", head: "A board comes out", cam: "miner2", set: { hb: HB_UP, "t.asic": { at: [-340, -60, 252], cls: "xl" } }, say: "Open the miner. A green circuit board lifts out of the top of the case." },
  { t: "23:59", head: "The ASIC chips", cam: "board", set: { hb: HB_OUT }, say: "Turn the board to look at it. The rows of small black squares are the <b>ASIC microchips</b>. Every one is the same and does one calculation only." },
  { t: "24:00", head: "The second kind", cam: "pair", show: ["car", "cam", "t.fpga"], say: "The second alternative is the <b>Field Programmable Gate Array</b>. The video shows a car and a camera for it." },
  { t: "24:04", head: "FPGA", cam: "fpga", show: ["note"], set: { "t.fpga.text": { text: "FPGA" }, "t.fpga": { cls: "xl" }, "car.chip": { cls: "on" }, "cam.chip": { cls: "on" } }, flash: ["car.chip", "cam.chip"], say: "Its short name is <b>FPGA</b>. FPGAs are the main chips in a number of automotive computers and cameras. They glow inside the car and the camera." },
  { t: "24:09", head: "No Fetch, no Decode", cam: "mid", hide: ["note"], show: ["fp", "no"], say: "One chip flies to the middle. Both ASICs and FPGAs <b>don't use the Fetch and Decode steps</b>. They have no list of instructions to read." },
  { t: "24:13", head: "Inside the chip", hide: ["fp.cover"], say: "Open the chip. Inside is a <b>set pattern of logic gates</b> and execution units. The pattern is fixed: it is the one job of this chip." },
  { t: "24:16", head: "Data flows in", show: ["din", "fp.lit"], run: [{ id: "din", via: [IN_FROM, IN_TO], ms: 1400 }], say: "Data flows in at the top, as red streaks. It runs straight through the pattern of gates." },
  { t: "24:18", head: "Results flow out", show: ["dout"], run: [{ id: "dout", via: [OUT_FROM, OUT_TO], ms: 1400 }], say: "The results come out at the bottom, as green streaks. Nothing was fetched and nothing was decoded." },
  { t: "24:21", head: "Again and again", hide: ["no"], run: [{ id: "din", via: [IN_FROM, IN_TO], ms: 1200 }, { id: "dout", via: [OUT_FROM, OUT_TO], ms: 1200, delay: 500 }], say: "The chip repeats the same operation on new data, again and again. This makes ASICs and FPGAs <b>highly optimized, but very inflexible</b>." },
  { t: "24:25", head: "Even further away", cam: "quantum", show: ["qc", "t.q1", "t.q2"], say: "Even further from these chips is the <b>quantum computer</b>. In the video it is a tall metal cylinder." },
  { t: "24:27", head: "Inside the cylinder", hide: ["qc.shell"], say: "The cover fades away. Inside hang gold plates, one under the other, with thin pipes and wires between them." },
  { t: "24:30", head: "Qubits", cam: "qubit", hide: ["t.q1", "t.q2"], show: ["qubit", "t.qubit"], flash: ["qubit"], say: "Quantum computers are based on <b>qubits</b> and quantum circuits. The video draws a qubit as a ball with an arrow in it, and leaves the rest for future videos." },
];

const css = `${s.STUDIO_CSS}
.both{backface-visibility:visible;-webkit-backface-visibility:visible;pointer-events:none}
.a-slots{position:absolute;inset:0}
.a-slots i{position:absolute;top:14px;bottom:14px;width:5px;border-radius:2px;background:#2b2c2e;box-shadow:inset 0 0 0 1px #111}
.a-slots i:nth-child(1){left:18px}.a-slots i:nth-child(2){left:36px}.a-slots i:nth-child(3){left:54px}
.a-pcb{position:absolute;inset:0;background:linear-gradient(120deg,#1f8a42,#176e33)}
.holo>.f{background-image:repeating-linear-gradient(0deg,rgba(24,98,150,.62) 0 1.4px,rgba(60,140,190,.06) 1.4px 3.4px)!important;box-shadow:none}
.holo>.f.top::after{display:none}
.fchip>.f{transition:background-color .5s,box-shadow .5s}
.fchip.on>.f{background:#f6fcff!important;box-shadow:0 0 14px 7px rgba(150,205,255,1),0 0 34px 16px rgba(90,160,255,.6)}
.a-cover{position:absolute;inset:0;background:linear-gradient(135deg,#6a6b70,#4a4b4f)}
.a-cover span{position:absolute;left:9px;top:9px;width:8px;height:8px;border-radius:50%;background:#3a3b3e}
.a-dash{position:absolute;inset:0}
.a-dash i{position:absolute;width:1.8px;border-radius:1px}
.bill.ink.long .tag{font-size:21px;line-height:1.25;text-align:center;letter-spacing:.04em}
.bill.ink.long.xl .tag{font-size:40px;letter-spacing:.08em}
.bill.ink.bold .tag{font-weight:600;letter-spacing:.01em}
.bill.no .tag{background:rgba(255,255,255,.92);color:#1c1c1c;text-shadow:none;box-shadow:0 0 0 1px rgba(0,0,0,.18),0 2px 6px rgba(0,0,0,.18);font-size:16px;font-weight:600;padding:5px 12px}
.bill.no .tag s{color:#b33;text-decoration-thickness:2px}
.bill.no .tag b{color:#1d8a36}
.bill.qubit .tag{padding:0;width:104px;height:104px;border-radius:50%;background:radial-gradient(circle at 38% 32%,rgba(255,255,255,.95),rgba(205,210,222,.85) 38%,rgba(150,160,185,.8) 70%,rgba(70,90,190,.85) 100%);box-shadow:inset 0 0 0 3px rgba(214,60,90,.75),inset 0 0 0 6px rgba(60,80,200,.6),0 0 18px 2px rgba(90,110,220,.45)}
.a-arrow{position:absolute;left:50%;top:44%;width:13px;height:38px;margin-left:-6.5px;border-radius:3px 3px 0 0;background:linear-gradient(#dfe9ff,#7fa0ff);box-shadow:0 0 10px 2px rgba(120,150,255,.8)}
.a-arrow::after{content:"";position:absolute;left:50%;top:100%;margin-left:-14px;border:14px solid transparent;border-top:16px solid #7fa0ff;border-bottom:0}
.a-note{left:3%;bottom:5%;color:#1c1c1c;font-size:calc(16 * var(--u));font-weight:500;padding:calc(3 * var(--u)) calc(9 * var(--u));border-radius:calc(5 * var(--u));background:rgba(255,255,255,.7)}
.metal>.f.side{box-shadow:inset 0 7px 9px -5px rgba(255,255,255,.65),inset 0 -9px 10px -6px rgba(0,0,0,.35)}
`;

export default {
  id: "b14",
  part: "Part 14",
  title: "ASICs and FPGAs",
  world,
  hud,
  css,
  views: {
    miner: { at: [-330, -40, 124], dist: 900, pitch: 78, yaw: 0 },
    miner2: { at: [-330, -40, 150], dist: 1060, pitch: 78, yaw: 0 },
    board: { at: [-252, 46, 96], dist: 620, pitch: 80, yaw: 0 },
    pair: { at: [-25, 0, 124], dist: 1600, pitch: 78 },
    fpga: { at: [270, 0, 112], dist: 920, pitch: 76 },
    mid: { at: [-25, 30, 166], dist: 1340, pitch: 80, yaw: -3 },
    quantum: { at: [Q[0], 0, 158], dist: 1180, pitch: 80 },
    qubit: { at: [Q[0] + 80, 20, 156], dist: 1160, pitch: 80, yaw: -8 },
  },
  steps,
  note: "Redrawn in 3D from the video. The miner, its board and the pattern of gates carry the video's own pictures. Added: the car and the camera are simple glass shapes of the video's blue x-ray models, the plate that crosses out Fetch and Decode, the word qubit under the ball, and the split of the data flow into two clicks.",
};
