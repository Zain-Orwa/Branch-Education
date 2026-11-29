// Part 12: CPU Clock and Fetch Decode Execute (video 21:14 to 22:53).
// The 6502's die on the Apple IIe, the M1's die on the MacBook, and the alarm clock between
// them. Each click is one tick of the clock; later each click is one cycle of the pipeline.
import * as k from "../../kit3d/stage.mjs";
import * as d from "../props.mjs";

const PHASE = [
  ["Fetch", d.C.fetch, "fetch"],
  ["Decode", d.C.decode, "decode"],
  ["Execute", d.C.execute, "execute"],
];

// ---------- the two machines ----------
const die = (id, file) => k.box({ id, at: [-150, -34, 46], size: [300, 14, 300], color: "#b5a676", r: 3, front: `<div style="position:absolute;inset:5px;border-radius:2px;background:url(${file}) center/cover;box-shadow:0 0 0 1px #6f6540"></div>`, sideRes: 2 });
const keys = (w, h, colour) => `<div style="position:absolute;left:8%;right:8%;top:14%;height:${h}%;border-radius:2px;background:repeating-linear-gradient(90deg,${colour} 0 6.2%,transparent 6.2% 7.7%),repeating-linear-gradient(0deg,${colour} 0 19%,transparent 19% 25%);background-blend-mode:multiply;opacity:.92"></div>`;
const apple = k.group(
  { id: "apple", at: [-400, 20, 0] },
  k.shadow({ at: [-150, -50, 0.4], size: [320, 250], blur: 16, strength: 0.4 }),
  k.box({ at: [-105, -60, 0.8], size: [210, 80, 46], color: "#d8ccb1", r: 4 }),
  k.box({ at: [-105, 20, 0.8], size: [210, 100, 22], color: "#d8ccb1", r: 4, top: keys(210, 62, "#6b6253") }),
  die("a2.die", "tex/b12-6502.jpg"),
  k.label({ id: "a2.name", at: [0, 150, 4], stem: 14, text: "6502 · Apple IIe" }),
);
const mac = k.group(
  { id: "mac", at: [400, 20, 0] },
  k.shadow({ at: [-160, -50, 0.4], size: [350, 250], blur: 16, strength: 0.4 }),
  k.box({ at: [-125, -50, 0.8], size: [250, 170, 8], color: "#c9ccd0", r: 6, top: `${keys(250, 44, "#33353a")}<div style="position:absolute;left:35%;right:35%;bottom:8%;height:26%;border-radius:2px;background:#b9bcc1;box-shadow:inset 0 0 0 .6px #9a9da2"></div>` }),
  k.box({ at: [-125, -56, 8], size: [250, 6, 160], color: "#b9bcc1", r: 3, front: `<div style="position:absolute;inset:5px;border-radius:2px;background:linear-gradient(135deg,#1c2a6b,#c4375a 55%,#f0a04a)"></div>`, sideRes: 1 }),
  k.group({ at: [-36, 0, 0] }, die("m1.die", "tex/b12-m1.jpg")),
  k.label({ id: "m1.name", at: [0, 150, 4], stem: 14, text: "M1 · MacBook Pro" }),
);

// ---------- the clock signal ----------
const PULSES = 9;
const pulse = (i) => {
  const x = 40 + i * 54;
  const [name, colour] = PHASE[i % 3];
  return `<g data-id="pulse.${i + 1}" data-off><path d="M${x} 78H${x + 14}V38H${x + 40}V78H${x + 54}" fill="none" stroke="${colour}" stroke-width="3.2" stroke-linejoin="round"/><text x="${x + 27}" y="27" fill="${colour}" font-size="10" text-anchor="middle">${name}</text></g>`;
};
const wave = `<svg viewBox="0 0 560 130" style="position:absolute;inset:0;width:100%;height:100%">
<text x="26" y="42" fill="#dfe6ee" font-size="10">1</text><text x="26" y="82" fill="#dfe6ee" font-size="10">0</text>
${Array.from({ length: PULSES }, (_, i) => pulse(i)).join("")}
<g data-id="span" data-off><path d="M94 88V98M148 88V98M94 93H148" fill="none" stroke="#dfe6ee" stroke-width="1.2"/><text x="121" y="113" fill="#dfe6ee" font-size="9.5" text-anchor="middle" data-id="span.text">1 microsecond</text></g>
</svg>`;
const waveBoard = k.group({ id: "wave", at: [-280, 110, 215], off: true }, k.wall({ at: [0, 0, 0], size: [560, 130], bg: "rgba(20,24,32,.6)", r: 6, html: wave, res: 3 }), k.wall({ at: [560, -0.6, 0], size: [560, 130], dir: "back", bg: "rgba(20,24,32,.6)", r: 6 }));

// ---------- the pipeline table ----------
const cell = (r, c) => {
  const s = c - r;
  if (s < 0 || s > 2) return `<td></td>`;
  return `<td><span data-id="cell.${r}.${c}" data-off style="color:${PHASE[s][1]}">${PHASE[s][0]}</span></td>`;
};
const grid = `<table class="pipe"><tr><th></th>${Array.from({ length: 9 }, (_, c) => `<th data-id="cyc.${c + 1}">Cycle ${c + 1}</th>`).join("")}</tr>${Array.from({ length: 7 }, (_, r) => `<tr><th>Instruction ${r + 1}</th>${Array.from({ length: 9 }, (_, c) => cell(r + 1, c + 1)).join("")}</tr>`).join("")}</table>`;
const pipeBoard = k.group({ id: "pipe", at: [-720, -60, 80], off: true }, k.box({ at: [0, 0, 0], size: [620, 10, 250], color: "#2a2f39", r: 4, front: grid, sideRes: 3 }));

const world = [
  k.plane({ at: [-1400, -900, 0], size: [2800, 1800], bg: "radial-gradient(50% 50% at 50% 55%, #6a7079, #4b5058 60%, #3b3f46)", res: 1 }),
  apple,
  mac,
  k.group({ at: [0, 70, 0], scale: 2.1 }, d.clock({ at: [0, 0, 0] })),
  waveBoard,
  pipeBoard,
  k.group({ id: "alu", at: [-70, 215, 0], off: true }, k.group({ at: [0, 0, 80], rot: [-55, 0, 0], scale: 0.62 }, d.calculator({ at: [-95, -140, 0] }))),
  k.label({ id: "mhz", at: [-150, 40, 150], cls: "plain big", text: "One Megahertz", off: true }),
  k.label({ id: "bits8", at: [-250, 240, 20], cls: "card blue", off: true, text: "<b>8 bits</b> wide<br>&nbsp; 0010 1010<br>+ 0100 0100<br>= 0110 1110" }),
  k.label({ id: "bits64", at: [300, 260, 10], cls: "card blue", off: true, text: "&nbsp; 0110101000100001 . . . <b>64 bits</b><br>+ 0101001000011101 . . . <b>64 bits</b><br>= 1011110000111110 . . . <b>64 bits</b>" }),
  k.label({ id: "ghz", at: [150, 40, 150], cls: "plain big", text: "3.2 GHz", off: true }),
].join("");

const hud = `<div class="rail"><i></i>${PHASE.map(([name, colour, key], i) => `<b data-id="hud.${key}" style="left:${[8, 50, 92][i]}%;color:${colour}"><span>${name}</span><u></u></b>`).join("")}</div>`;

const tickTo = (n) => {
  const [, , key] = PHASE[(n - 1) % 3];
  return { "clock.hand": { css: { "--a": `${n * 40}deg` } }, "clock.face": { cls: key }, "hud.fetch": { cls: key === "fetch" ? "on" : "" }, "hud.decode": { cls: key === "decode" ? "on" : "" }, "hud.execute": { cls: key === "execute" ? "on" : "" } };
};
const column = (c) => Array.from({ length: 7 }, (_, r) => r + 1).filter((r) => c - r >= 0 && c - r <= 2).map((r) => `cell.${r}.${c}`);
const cycleSay = [
  "Cycle 1: instruction 1 is fetched.",
  "Cycle 2: instruction 1 is decoded. At the same time instruction 2 is already fetched.",
  "Cycle 3: instruction 1 executes, instruction 2 is decoded, and instruction 3 is fetched. Three instructions are in work at the same time.",
  "Cycle 4: instruction 1 is finished. Instructions 2, 3 and 4 each move one step.",
  "Cycle 5: from now on one instruction finishes in every cycle.",
  "Cycle 6: instructions 4, 5 and 6 are in the pipeline.",
  "Cycle 7: the last instruction, number 7, is fetched.",
  "Cycle 8: instruction 6 executes and instruction 7 is decoded.",
  "Cycle 9: instruction 7 executes. All seven instructions are done.",
];

const steps = [
  { t: "21:13", head: "Every processor", cam: "all", say: "The Fetch, Decode, Execute cycle is used in every processor. It does not matter whether it is the <b>6502</b> in the Apple IIe or the <b>M1</b> in the MacBook Pro." },
  { t: "21:24", head: "Many differences", cam: "all", flash: ["a2.die", "m1.die"], say: "But of course there are many differences: the size of the cache, the registers, the functions on the ALU calculator, and much more. The video covers them a few minutes later." },
  { t: "21:36", head: "The clock", cam: "clock", say: "For now, one important detail: the cycle uses the computer's <b>clock</b> to regulate its pace. That is the alarm clock in the middle." },
  { t: "21:46", head: "One megahertz", cam: "left", show: ["mhz"], say: "The 6502 chip had a <b>1 MHz</b> clock. It ticked away a million times a second." },
  { t: "21:50", head: "Tick 1 · Fetch", cam: "wave", show: ["wave", "pulse.1"], set: tickTo(1), say: "This line is the clock signal. Each time it goes up and down is one tick, and each tick is one step of the cycle. Tick: <b>Fetch</b>." },
  { t: "21:52", head: "Tick 2 · Decode", cam: "wave", show: ["pulse.2"], set: tickTo(2), say: "Tick: <b>Decode</b>." },
  { t: "21:54", head: "Tick 3 · Execute", cam: "wave", show: ["pulse.3", "span"], set: tickTo(3), say: "Tick: <b>Execute</b>. On the 6502 each step took one microsecond: a millionth of a second." },
  { t: "21:56", head: "Three more ticks", cam: "wave", show: ["pulse.4", "pulse.5", "pulse.6"], set: tickTo(6), say: "Three more ticks complete the next instruction: fetch, decode, execute. Nothing in the processor moves without a tick." },
  { t: "21:58", head: "8 bits", cam: "left", hide: ["wave", "mhz"], show: ["alu", "bits8"], say: "Additionally, the 6502 was an <b>8-bit</b> processor. Its registers and the ALU's inputs and output were 8 bits wide. Here 42 + 68 = 110, written in 8 bits." },
  { t: "22:09", head: "64 bits", cam: "right", hide: ["bits8"], show: ["bits64"], set: { alu: { at: [70, 215, 0], ms: 1200 } }, say: "The M1 chip, on the other hand, is a <b>64-bit</b> processor. So it can handle much larger numbers in a single step." },
  { t: "22:15", head: "3.2 gigahertz", cam: "wave", hide: ["alu", "bits64"], show: ["wave", "pulse.7", "pulse.8", "pulse.9", "ghz"], set: { ...tickTo(9), "span.text": { text: "0.3125ns" } }, say: "And it uses a <b>3.2 GHz</b> clock: 3.2 billion ticks a second. Therefore each step takes a third of a nanosecond." },
  { t: "22:24", head: "Pipelining", cam: "pipe", hide: ["wave", "ghz", "apple"], show: ["pipe"], say: "Additionally, the M1, along with all modern chips, uses a technique called <b>pipelining</b>. Multiple instructions are queued up. Rows are instructions, columns are clock cycles." },
  ...cycleSay.map((say, i) => ({ t: i < 3 ? "22:30" : "22:36", head: `Cycle ${i + 1}`, cam: "pipe", show: column(i + 1), set: tickTo(i + 1), hi: [`cyc.${i + 1}`], say })),
  { t: "22:39", head: "At the same time", cam: "pipe", say: "Fetch, Decode and Execute for different instructions are completed at the same time. Seven instructions finish in <b>nine</b> cycles. One after another, they would need 21." },
  { t: "22:43", head: "Over and over", cam: "all", hide: ["pipe"], show: ["apple"], say: "There are many other optimizations in modern processors. But from the second you turn on your device to the second you shut it off, the processor is cycling through Fetch, Decode, Execute, over and over." },
];

export default {
  id: "b12",
  part: "Part 12",
  title: "CPU Clock and Fetch, Decode, Execute",
  world,
  hud,
  css: `${d.DESK_CSS}
.k3-stage{background:linear-gradient(#5d636c,#4b5058 45%,#3b3f46)}
.rail{left:22%;right:22%;top:5%;height:calc(40*var(--u))}
.rail i{position:absolute;left:8%;right:8%;top:calc(27*var(--u));height:calc(2.5*var(--u));background:linear-gradient(90deg,${d.C.fetch},${d.C.decode} 50%,${d.C.execute})}
.rail b{position:absolute;top:0;width:0;font-size:calc(14*var(--u));font-weight:700}
.rail b span{position:absolute;left:calc(-50*var(--u));width:calc(100*var(--u));text-align:center}
.rail b u{position:absolute;left:calc(-8*var(--u));top:calc(20*var(--u));width:calc(16*var(--u));height:calc(16*var(--u));box-sizing:border-box;border-radius:50%;border:calc(3*var(--u)) solid currentColor;background:#4b5058;transition:background-color .3s,box-shadow .3s}
.rail b.on u{background:currentColor;box-shadow:0 0 calc(12*var(--u)) calc(3*var(--u)) currentColor}
.pipe{position:absolute;inset:8px;width:calc(100% - 16px);height:calc(100% - 16px);border-collapse:collapse;color:#e6ebf2;font-size:10.5px;table-layout:fixed}
.pipe th,.pipe td{border:1px solid #76808f;text-align:center;font-weight:500;height:26px;padding:0}
.pipe tr th:first-child{width:92px;text-align:left;padding-left:7px;font-size:11px}
.pipe td span{font-weight:700;font-size:11px}
.f .pipe th.hi{outline:none;box-shadow:none;background:rgba(141,255,151,.28);color:#fff}
.bill.plain.big .tag{color:#f2f6fb;text-shadow:0 0 10px rgba(255,255,255,.5);font-weight:500}
.bill.card.blue .tag{font:600 13px/1.5 ui-monospace,"SF Mono",Menlo,monospace}`,
  views: {
    all: { at: [0, 30, 160], dist: 2050, pitch: 74 },
    clock: { at: [0, 70, 80], dist: 760, pitch: 70 },
    left: { at: [-250, 80, 165], dist: 1560, pitch: 72 },
    right: { at: [250, 80, 165], dist: 1560, pitch: 72 },
    wave: { at: [0, 100, 215], dist: 1080, pitch: 78 },
    pipe: { at: [-360, 0, 195], dist: 1320, pitch: 78 },
  },
  steps,
  note: "Redrawn from the video with its objects, words and numbers; the two chip pictures are cut from the video. Added: the 8-bit sum 42 + 68 = 110 (the video shows bits streaming into the calculator without readable numbers) and the label 3.2 GHz, which the video only says. The video fills the pipeline table in one go; here you fill it one clock cycle for each click.",
};
