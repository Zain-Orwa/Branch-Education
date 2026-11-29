// Part 17: Extrapolating to the M1 (video 31:09 to 33:36).
// First the real 6502: its die, the die as labelled blocks, and the analogy's objects landing
// on their blocks. Then the hall: 4528 transistors against 16 billion, the bigger table, the
// M1's sections, and one performance core with its caches, pipeline and branch predictor.
import * as k from "../../kit3d/stage.mjs";
import * as d from "../props.mjs";
import * as m from "../props-m1.mjs";

const T = m.T;

// ---------- the 6502: package, die and blocks ----------
// The die is 480 x 450, centred on the origin. Block places are fractions of the die,
// read from the video frame at 32:28.
const U = (u) => -240 + u * 480;
const V = (v) => -225 + v * 450;
const Z = 19.5; // top of the die
const BLOCKS = [
  // id, text, u0, u1, v0, v1, colour, solid box?, font size
  ["cir", "Current Instruction<br>Register CIR", 0.05, 0.245, 0.012, 0.092, T.teal, 1, 8.5],
  ["predec", "Predecoder<br>Logic", 0.26, 0.355, 0.03, 0.125, T.tan, 0, 6.5],
  ["branch", "Branch Control", 0.37, 0.545, 0.07, 0.245, T.purple, 1, 9.5],
  ["progctl", "Program<br>Control", 0.37, 0.455, 0.247, 0.305, T.purple, 0, 7],
  ["dbus", "Data Bus", 0.57, 0.97, 0.04, 0.1, T.blue, 1, 12],
  ["dbo", "Data Bus Output", 0.57, 0.965, 0.115, 0.17, T.blue, 1, 12],
  ["latch", "Input Data Latch", 0.6, 0.935, 0.19, 0.265, T.tan, 1, 13],
  ["pc", "Program Counter", 0.615, 0.92, 0.28, 0.365, T.teal, 1, 13],
  ["bust", "Bus Transfer", 0.6, 0.945, 0.38, 0.42, T.blue, 0, 9],
  ["acc", "Accumulator", 0.6, 0.95, 0.435, 0.53, T.teal, 1, 13],
  ["alu", "<span style='padding-right:40px'>Arithmetic<br>Logic Unit<br>ALU</span>", 0.6, 0.955, 0.548, 0.695, T.green, 1, 12],
  ["alua", "ALU A", 0.6, 0.745, 0.71, 0.775, T.green, 1, 12],
  ["alub", "ALU B", 0.79, 0.955, 0.71, 0.775, T.green, 1, 12],
  ["sp", "Stack Pointer", 0.6, 0.955, 0.79, 0.835, T.teal, 1, 10],
  ["xidx", "X Index Register", 0.6, 0.955, 0.85, 0.898, T.pink, 1, 10],
  ["yidx", "Y Index Register", 0.6, 0.955, 0.908, 0.955, T.pink, 1, 10],
  ["abus", "Address Bus", 0.55, 0.97, 0.965, 0.998, T.blue, 1, 9.5],
  ["dpc", "Data Path Controller", 0.49, 0.55, 0.28, 0.985, T.salmon, 1, 13],
  ["dec", "Decoder<br>Logic", 0.08, 0.245, 0.12, 0.895, T.lime, 1, 14],
  ["flags", "Flags<br>Setup", 0.26, 0.335, 0.17, 0.225, T.tan, 0, 6.5],
  ["timmw", "Timing<br>M-W", 0.26, 0.335, 0.235, 0.3, T.tan, 0, 6.5],
  ["timer", "Timer<br>Reset<br>Logic", 0.26, 0.335, 0.31, 0.39, T.tan, 0, 6.5],
  ["rw", "RW<br>Control", 0.26, 0.335, 0.41, 0.465, T.tan, 0, 7],
  ["adl", "ADL<br>Output", 0.26, 0.335, 0.48, 0.53, T.tan, 0, 6.5],
  ["rot", "Rotate<br>Carry<br>Control", 0.26, 0.335, 0.545, 0.665, T.tan, 0, 7],
  ["setint", "Set<br>Interrupt<br>Address", 0.26, 0.345, 0.83, 0.91, T.tan, 0, 6.5],
  ["timing", "Timing", 0.075, 0.19, 0.915, 0.975, T.tan, 0, 9],
  ["intc", "Interrupt<br>Control", 0.2, 0.34, 0.92, 0.985, T.tan, 0, 8],
  ["pcctl", "Program<br>Counter<br>Control<br>Logic", 0.365, 0.46, 0.325, 0.43, T.tan, 0, 6.5],
  ["accbus", "Accumulator<br>&amp;<br>BusLogic", 0.365, 0.46, 0.45, 0.545, T.tan, 0, 5.6],
  ["aluctl", "ALU<br>Control<br>Logic", 0.365, 0.46, 0.565, 0.725, T.tan, 0, 9],
  ["xys", "X/Y/S Control<br>Logic", 0.365, 0.46, 0.75, 0.81, T.tan, 0, 5],
  ["adh", "ADH Output", 0.365, 0.46, 0.825, 0.87, T.tan, 0, 6],
];
const gates = `<div class="b17-gates" data-id="dec.gates" data-off></div>`;
const blocks = BLOCKS.map(([id, text, u0, u1, v0, v1, , solid, fs]) => {
  const size = [(u1 - u0) * 480, (v1 - v0) * 450];
  if (!solid) return m.plate({ id: `b.${id}`, at: [U(u0), V(v0), Z + 3.5], size, text, fs });
  return m.block({ id: `b.${id}`, at: [U(u0), V(v0), Z + 0.5], size: [...size, 6], text, fs, label: id === "dpc" ? "up" : "", over: id === "dec" ? gates : "" });
});
const paint = (...ids) => Object.fromEntries(BLOCKS.filter(([id]) => !ids.length || ids.includes(id)).map(([id, , , , , , colour]) => [`b.${id}`, { css: { "--c": colour } }]));

const B = (x, y) => `${x + 1500},${y + 1100}`; // world to the board's own drawing
const traces = [-252, -234, -216, -198, -180, -162, -144, -126].map((y, i) => `<path d="M${B(504, y + 40 - i * 4)} h20 l22,${-40 + i * 4} H${1500 + 560 + (i % 4) * 66}" fill="none" stroke="${i % 3 ? "#1f3b33" : "#bfe6f5"}" stroke-width="3"/>`).join("");
const boardPrint = `<svg width="3000" height="2100" style="position:absolute;left:0;top:0"><defs><pattern id="b17-grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="rgba(230,255,230,.07)" stroke-width="1"/></pattern></defs><rect width="3000" height="2100" fill="url(#b17-grid)"/>
<text transform="translate(${B(-585, 245)}) rotate(-90)" font-size="150" font-weight="500" fill="#d5dbd7" letter-spacing="2">6502</text>
<g data-id="t.dram" data-off>${traces}<text x="${1500 + 556}" y="${1100 - 62}" font-size="46" font-weight="500" fill="#e4e9e6">DRAM Chips</text></g>
<text data-id="t.access" data-off x="${1500 + 556}" y="${1100 - 14}" font-size="34" fill="#e4e9e6">Access time: 150-200 ns</text>
<text data-id="t.clock" data-off x="${1500 - 420}" y="${1100 + 390}" font-size="38" fill="#e4e9e6">Clock Speed ≈ 980 ns</text></svg>`;

const dram = [0, 1, 2, 3].map((i) => [k.shadow({ at: [562 + i * 66, -264, 0.3], size: [56, 152], blur: 6 }), k.box({ at: [560 + i * 66, -270, 0.6], size: [52, 150, 22], color: "#4d4c4e", res: 2, top: `<div class="b17-chip"><i></i></div>` })]);

const chip6502 = [
  k.plane({ at: [-1500, -1100, 0], size: [3000, 2100], res: 1, bg: `radial-gradient(60% 60% at 45% 45%,#4b5f4c,${T.pcb} 55%,#2c392c)`, html: boardPrint }),
  k.shadow({ at: [-520, -300, 0.3], size: [1040, 632], blur: 16, strength: 0.45 }),
  k.box({ at: [-528, -315, 0.6], size: [1032, 630, 14], color: T.pkg, topStyle: "background:url(tex/b17-package.jpg) center/100% 100%;" }),
  k.box({ id: "die", at: [-240, -225, 14.5], size: [480, 450, 5], color: "#20242c", topStyle: k.tex("tex/b17-package.jpg", [384, 120, 640, 600], [1376, 840], [480, 450]), top: `<div class="b17-dim" data-id="die.dim" data-off></div>` }),
  k.group({ id: "blocks", off: true }, blocks),
  k.label({ id: "l.die", at: [0, -40, 30], text: "6502 Die", cls: "big", off: true }),
  // What stands around the chip.
  k.group({ id: "dram", off: true }, dram),
  k.group({ id: "apple", off: true }, k.shadow({ at: [-520, -360, 0.3], size: [372, 60], blur: 12 }), k.box({ at: [-520, -372, 0.6], size: [372, 7, 246], color: "#d9d2c4", sideRes: 2, front: `<div class="b17-photo"></div>` })),
  k.label({ id: "l.floppy", at: [-334, -366, 250], text: "Apple IIe · floppy drives = the bookshelves", stem: 14, off: true }),
  k.label({ id: "l.dram", at: [660, -200, 24], text: "DRAM chips = the cart", stem: 46, off: true }),
  k.group(
    { id: "cache", at: [-470, -70, 14.6], off: true },
    k.shadow({ at: [4, 6, 0.3], size: [122, 142], blur: 8 }),
    k.box({ at: [0, 0, 0.5], size: [120, 140, 10], color: T.cache, topStyle: "background:url(tex/b17-cache.jpg) center/100% 100%;" }),
    k.box({ at: [13.3, 74, 11], size: [46.7, 54.3, 5], color: "#6f8f66", topStyle: k.tex("tex/b17-cache.jpg", [40, 222, 140, 163], [360, 420], [46.7, 54.3]) }),
    k.box({ at: [64.3, 74, 11], size: [43, 54.3, 5], color: "#14161c", topStyle: k.tex("tex/b17-cache.jpg", [193, 222, 129, 163], [360, 420], [43, 54.3]) }),
  ),
  k.label({ id: "l.cache", at: [-410, -74, 26], text: "No cache in the 6502", stem: 34, cls: "card", off: true }),
  // The analogy's objects, waiting in front of the chip.
  m.miniDecoder({ id: "an.dec", at: [-330, 470, 0.6], text: "add&nbsp; Register [0] to Register[1]" }),
  m.miniCalc({ id: "an.calc", at: [-200, 345, 0.6] }),
  m.slip({ id: "slip.reg", kind: "reg", at: [60, 345, 0.6] }),
  m.slip({ id: "slip.pc", kind: "pc", at: [60, 497, 0.6] }),
  m.slip({ id: "slip.cir", kind: "cir", at: [60, 543, 0.6] }),
  k.label({ id: "l.analogy", at: [-60, 335, 0], text: "The analogy: decoder, calculator, sheet of paper", stem: 40 }),
  k.label({ id: "l.real", at: [0, -40, 30], text: "The real 6502", stem: 30, cls: "green" }),
  m.parcel({ id: "pkt", at: [640, -196, 34], text: "instruction", w: 84 }),
];

// ---------- the hall: 6502 against M1 ----------
const HX = 4200;
const sections = m.m1Sections({ file: "tex/b17-m1-sections.jpg", size: 760, at: [-380, -380, 8.4] });
const ids = (prefix) => m.M1_SECT.map(([id]) => `s.${id}`).filter((id) => id.startsWith(`s.${prefix}`));

// One performance core's diagram, as a board that lifts out of the core. Places are pixels of
// the rectified video frame (900 x 1060); the board is 420 x 495.
const CS = 420 / 900;
const on = (x0, y0, x1, y1, h = 7) => ({ at: [x0 * CS, (y0 - 1060) * CS, 6.4], size: [(x1 - x0) * CS, (y1 - y0) * CS, h] });
const tree = `<svg viewBox="0 0 220 146" width="100%" height="100%" style="position:absolute;inset:0"><rect width="220" height="146" fill="#050608"/>
<text x="8" y="14" font-size="8" font-style="italic" font-weight="700" fill="#e9eef5">Branch Prediction</text>
<g fill="none" stroke-width="2.6" stroke-linejoin="round"><path d="M116 22V44L92 62L70 82V140M92 62L112 82V140M116 44L150 74L176 98V140M150 74L128 96V140" stroke="#a9cbe8"/><path d="M121 22V42L156 73L133 96V140" stroke="#a6f08c"/></g>
<path d="M90 56L110 42" stroke="#f0625f" stroke-width="3.4"/><path d="M158 82L174 98" stroke="#f0625f" stroke-width="3.4"/>
<path d="M50 40H82L98 50" fill="none" stroke="#f0625f" stroke-width="1"/><text x="50" y="37" font-size="7.5" font-style="italic" font-weight="700" fill="#f3f5f8">Predictions</text>
<path d="M200 54H170L143 68" fill="none" stroke="#a9cbe8" stroke-width="1"/><text x="166" y="51" font-size="7.5" font-style="italic" font-weight="700" fill="#f3f5f8">Branches</text></svg>`;
const cells = `<div class="b17-cells">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<i>${n}</i>`).join("")}</div>`;
const core = k.group(
  { id: "core", off: true, at: [-260, 215, 27], scale: 0.217 },
  m.under({ at: [0, -495, 0], size: [420, 495] }),
  k.box({ at: [0, -495, 0.2], size: [420, 495, 6], color: "#16443c", res: 2, topStyle: "background:url(tex/b17-core.jpg) center/100% 100%;" }),
  m.block({ id: "c.l1d", off: true, ...on(138, 68, 730, 120), tone: "t-navy", fs: 16, text: "L1 Data Cache<small>64 KiB</small>" }),
  m.block({ id: "c.l1i", off: true, ...on(22, 950, 735, 1005), tone: "t-navy", fs: 16, text: "L1 Instruction Cache<small>64KiB</small>" }),
  m.block({ id: "c.if", off: true, ...on(332, 843, 728, 880), tone: "t-black", fs: 11, label: "edge", text: "Instruction Fetch" }),
  m.block({ id: "c.bp", off: true, ...on(125, 843, 280, 880), tone: "t-black", fs: 7.6, label: "edge", text: "Branch Predictor" }),
  k.group({ id: "c.pipe", off: true, at: [237 * CS, (958 - 1060) * CS, 14] }, k.box({ at: [0, 0, 0], size: [423 * CS, 36 * CS, 4], color: T.orange, top: cells, res: 3 })),
  k.box({ id: "c.tree", off: true, at: [-172, (690 - 1060) * CS, 6.4], size: [220, 146, 14], color: "#0b0d12", top: tree, res: 3 }),
);

const hall = k.group(
  { at: [HX, 0, 0] },
  k.plane({ at: [-2400, -1700, -0.5], size: [4800, 3300], res: 1, bg: `radial-gradient(50% 50% at 50% 45%,#a9a4ae,${T.floor} 60%,#6f6a74)` }),
  k.wall({ at: [-2400, -1700, 0], size: [4800, 820], bg: "#3a2318", style: "background:url(tex/b17-shelves.jpg) 0 0/auto 100% repeat-x;" }),
  // The analogy's table for the 6502, with the bare die above it.
  k.group(
    { at: [-720, 200, 0] },
    k.shadow({ at: [-84, -52, 0], size: [176, 122], blur: 14, strength: 0.3 }),
    ...[[-78, -53], [70, -53], [-78, 45], [70, 45]].map(([x, y]) => k.box({ at: [x, y, 0], size: [8, 8, 60], color: "#6b3a24" })),
    k.box({ at: [-84, -59, 60], size: [168, 118, 5], color: "#6b3a24" }),
    k.box({ at: [-80, -55, 65.2], size: [160, 110, 3], color: d.C.mat, res: 3, top: `<div class="b17-t65">6502</div><div class="b17-paper"></div>` }),
    m.miniCalc({ at: [-56, -40, 68.4], scale: 0.15, shadow: false }),
  ),
  k.group({ id: "die65", at: [-720, 200, 190], rot: [-62, 0, 0] }, m.under({ at: [-60, -56, -0.3], size: [120, 113] }), k.box({ id: "die65.box", at: [-60, -56, 0], size: [120, 113, 3], color: "#2a1c10", topStyle: "background:url(tex/b17-die-bare.jpg) center/100% 100%;" })),
  k.label({ id: "l.4528", at: [-600, 250, 110], text: "4528", cls: "big sky b17-num", off: true }),
  // The M1's table and die.
  k.group(
    { id: "m1table", at: [150, -500, 0], scale: 0.16, off: true },
    k.shadow({ at: [-500, -480, 0], size: [1040, 1020], blur: 30, strength: 0.3 }),
    k.box({ at: [-500, -500, 0], size: [20, 1000, 112], color: "#7d5d40" }),
    k.box({ at: [480, -500, 0], size: [20, 1000, 112], color: "#7d5d40" }),
    k.box({ at: [-500, -500, 112], size: [1000, 1000, 16], color: T.wood, res: 2, top: `<div class="b17-wood"></div><div class="b17-cpu">M1 CPU</div>` }),
  ),
  k.group(
    { id: "m1", at: [150, -580, 560], rot: [-56, 0, 0], off: true },
    m.under({ at: [-380, -380, -0.3], size: [760, 760], bg: "#0b0d12" }),
    k.box({ at: [-380, -380, 0], size: [760, 760, 8], color: "#0b0d12", res: 2, topStyle: "background:url(tex/b17-m1.jpg) center/100% 100%;", top: `<div class="b17-count" data-id="m1.count">16<br>Billion<br>Transistors</div>` }),
    sections,
    core,
  ),
);

// A point on the leaning core board, in world coordinates (for the camera).
const lean = 58;
const onBoard = (bx, by) => [HX + 150 - 260 + bx, -580 + 215 - by * Math.cos((lean * Math.PI) / 180), 128.5 + 38 + by * Math.sin((lean * Math.PI) / 180)];

const steps = [
  { t: "31:15", head: "Is the analogy too simple?", cam: "start", say: "Our analogy has only a few objects: a <b>decoder</b>, a <b>calculator</b> and a <b>sheet of paper</b>. You may think a real CPU must have more parts. Let's look inside a real one." },
  { t: "31:25", head: "The Apple IIe", cam: "apple", show: ["apple", "l.floppy"], hide: ["l.analogy"], say: "The analogy is pretty close to an <b>Apple IIe</b> computer. Its floppy drives are the bookshelves." },
  { t: "31:36", head: "DRAM chips", cam: "dram", show: ["dram", "t.dram", "l.dram"], hide: ["l.floppy"], say: "Open the computer. The <b>DRAM chips</b> are the cart. They sit next to the processor: the 6502." },
  { t: "31:41", head: "The 6502 die", cam: "die", show: ["l.die"], hide: ["l.dram", "l.real", "apple"], say: "Inside the 6502 processor is an integrated circuit, or <b>die</b>. This is the real chip." },
  { t: "31:50", head: "The die as a diagram", cam: "die", show: ["blocks", "die.dim"], hide: ["l.die"], say: "The sections of the die can be drawn as blocks. This is its <b>internal architecture diagram</b>. Now find the analogy's objects in it." },
  { t: "31:57", head: "Decoder → Decoder Logic", cam: "left", set: { "an.dec": { at: [U(0.1625), V(0.72), Z + 6.6], scale: 0.45 }, ...paint("dec") }, hi: ["b.dec"], say: "The analogy's decoder is the <b>Decoder Logic</b>: the tall block at the left." },
  { t: "31:59", head: "Calculator → ALU", cam: "alu", set: { "an.calc": { at: [176, 26, Z + 6.6], scale: 0.2 }, ...paint("alu", "alua", "alub") }, hi: ["b.alu"], say: "The calculator is the <b>Arithmetic Logic Unit</b>, the ALU. ALU A and ALU B hold its two inputs." },
  { t: "32:01", head: "PC → Program Counter", cam: "pc", set: { "slip.pc": { at: [248, -92, 15.2], scale: 0.7 }, ...paint("pc") }, hi: ["b.pc"], say: "The PC line on the sheet of paper is the <b>Program Counter</b> block." },
  { t: "32:03", head: "CIR → Current Instruction Register", cam: "cir", set: { "slip.cir": { at: [-262, -296, 15.2], scale: 0.7 }, ...paint("cir") }, hi: ["b.cir"], say: "The CIR box on the paper is the <b>Current Instruction Register</b>, at the top left." },
  { t: "32:04", head: "Registers → the other registers", cam: "regs", set: { "slip.reg": { at: [248, 118, 15.2], scale: 0.7 }, ...paint("xidx", "yidx", "acc") }, hi: ["b.xidx", "b.yidx", "b.acc"], say: "The register lines on the paper are the other registers: the <b>X and Y Index Registers</b>. The <b>Accumulator</b> has its own block too." },
  { t: "32:06", head: "Fetch happens here", cam: "right", set: paint(), hi: ["b.pc", "b.abus"], say: "Now every block has its colour. Here the <b>Program Counter</b> is used to fetch an instruction: its value goes out on the <b>Address Bus</b>." },
  { t: "32:12", head: "The data bus", cam: "bus", show: ["pkt"], hi: ["b.dbus", "b.dbo", "b.latch"], run: [{ id: "pkt", via: [[640, -196, 34], [292, -196, 34]], ms: 1700 }], say: "Here instructions and data from the DRAM chips are bussed in and out: the <b>Data Bus</b>." },
  { t: "32:17", head: "Decode happens here", cam: "left", hide: ["pkt", "an.dec"], show: ["dec.gates"], hi: ["b.dec"], say: "And here, in the Decoder Logic, the instructions are decoded and the <b>control signals</b> are generated. This is its real wiring." },
  { t: "32:24", head: "No cache", cam: "cache", show: ["cache", "l.cache", "an.dec"], hide: ["dec.gates"], say: "One note: there is <b>no cache</b> in the 6502. The red Cache box with the program books sits outside the chip." },
  { t: "32:30", head: "Why no cache?", cam: "wide", show: ["t.clock", "t.access"], hide: ["l.cache"], flash: ["t.clock", "t.access"], say: "The DRAM chips of the 1980s were just as fast as the instructions. So the 6502 did not need a cache." },
  { t: "32:36", head: "An even smaller table", cam: "small", say: "Without a cache, the table in the analogy is even smaller. Above it is the bare <b>6502</b> die." },
  { t: "32:39", head: "4528 transistors", cam: "small", show: ["l.4528"], flash: ["die65.box"], say: "The 6502 chip is made from <b>4528</b> transistors." },
  { t: "32:45", head: "16 billion transistors", cam: "both", show: ["m1"], say: "Now an <b>M1</b> chip. It has <b>16 billion</b> transistors. The small table at the left is the 6502." },
  { t: "32:51", head: "A much bigger table", cam: "table", show: ["m1table"], set: { m1table: { scale: 1 }, m1: { at: [150, -580, 128.5], rot: [0, 0, 0] } }, say: "To start, we have to make the table much, much bigger. This table is the <b>M1 CPU</b>." },
  { t: "32:56", head: "Performance and efficient cores", cam: "cpu", show: [...ids("perf"), ...ids("eff")], set: { "m1.count": { show: false } }, hi: [...ids("perf"), ...ids("eff")], say: "Next we section off areas. Four <b>performance cores</b> at the left. Four energy <b>efficient cores</b> in the middle." },
  { t: "33:02", head: "The GPU", cam: "gpu", show: [...ids("gpu"), "s.misc"], hi: [...ids("gpu"), "s.misc"], say: "The <b>GPU</b> takes the top: eight GPU cores, each with 128 EUs." },
  { t: "33:04", head: "And other areas", cam: "other", show: ["s.media", "s.neural", "s.memory"], hi: ["s.media", "s.neural", "s.memory"], say: "And other areas: the <b>Media Engine</b>, the 16 Core <b>Neural Engine</b> and the memory. Every box is a separate section of the big table." },
  { t: "33:05", head: "Focus on one performance core", cam: "core0", show: ["core"], hi: ["s.perf4"], say: "Focus on one <b>performance core</b>. On it lies the complex diagram from earlier." },
  { t: "33:08", head: "The diagram of one core", cam: "board", set: { core: { at: [-260, 215, 38], rot: [-lean, 0, 0], scale: 1 } }, say: "Lift the diagram up and make it bigger. Let's compare it with our analogy." },
  { t: "33:16", head: "Two caches", cam: "board", show: ["c.l1d", "c.l1i"], hi: ["c.l1d", "c.l1i"], say: "There is a separate set of caches: the <b>L1 Data Cache</b> at the top and the <b>L1 Instruction Cache</b> at the bottom. Each is 64 kilobytes." },
  { t: "33:22", head: "A pipeline", cam: "front", show: ["c.pipe", "c.if"], hi: ["c.if"], run: [{ id: "c.pipe", via: [[237 * CS, (958 - 1060) * CS, 14], [237 * CS, (760 - 1060) * CS, 14]], ms: 1800 }], say: "There is a <b>pipeline</b>. It queues <b>eight instructions</b> per clock cycle, from the instruction cache into the Decode Queue." },
  { t: "33:28", head: "The branch predictor", cam: "bp", show: ["c.bp", "c.tree"], hi: ["c.bp"], say: "At the start of the pipeline is the <b>Branch Predictor</b>. It guesses which path a conditional branch will take, so the pipeline runs smoothly." },
];

export default {
  id: "b17",
  part: "Part 17",
  title: "Extrapolating to the M1",
  world: [...chip6502, hall].flat(9).join(""),
  css:
    d.DESK_CSS +
    m.M1_CSS +
    `
.b17-dim{position:absolute;inset:0;background:rgba(22,26,36,.74)}
.b17-gates{position:absolute;inset:0;background:url(tex/b17-gates.jpg) center/100% 100%}
.b17-chip{position:absolute;inset:0;background:linear-gradient(90deg,#77767a,#5c5b5f);box-shadow:inset 0 0 0 1.5px #3b3a3d}
.b17-chip i{position:absolute;left:50%;bottom:-8px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:#2c2b2d}
.b17-chip::before{content:"";position:absolute;left:14px;top:26px;width:7px;height:84px;background:repeating-linear-gradient(0deg,rgba(255,255,255,.3) 0 3px,transparent 3px 6px)}
.b17-chip::after{content:"";position:absolute;left:30px;top:26px;width:7px;height:66px;background:repeating-linear-gradient(0deg,rgba(255,255,255,.3) 0 3px,transparent 3px 6px)}
.b17-photo{position:absolute;inset:7px;background:url(tex/b17-apple2e.jpg) center/cover;box-shadow:0 0 0 1px rgba(0,0,0,.35)}
.b17-t65{position:absolute;right:8px;bottom:5px;font-size:15px;font-weight:600;color:#eef3ee}
.b17-paper{position:absolute;left:92px;top:14px;width:40px;height:54px;background:#e4e2e0;box-shadow:1px 2px 3px rgba(0,0,0,.35)}
.b17-num .tag{font-size:40px}
.b17-wood{position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(60,35,15,.1) 0 2px,transparent 2px 46px),repeating-linear-gradient(0deg,rgba(255,235,200,.05) 0 60px,transparent 60px 120px)}
.b17-cpu{position:absolute;right:120px;bottom:60px;font-size:54px;font-weight:600;color:#a9f59a;text-shadow:0 0 14px rgba(120,255,110,.75)}
.b17-count{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;font-size:96px;line-height:1.1;font-weight:500;color:#f4f7fa;text-shadow:0 3px 10px rgba(0,0,0,.65)}
.b17-cells{position:absolute;inset:1px;display:grid;grid-template-columns:repeat(8,1fr);gap:1.5px;background:#1a48a8;padding:1.5px}
.b17-cells i{background:${T.orange};font:700 9px/13px ui-monospace,Menlo,monospace;font-style:normal;text-align:center;color:#3a2412}
`,
  views: {
    start: { at: [-40, 440, 0], dist: 1300, pitch: 46 },
    apple: { at: [-334, -330, 120], dist: 1100, pitch: 62 },
    dram: { at: [560, -150, 10], dist: 1250, pitch: 46 },
    die: { at: [0, 5, 20], dist: 1150, pitch: 38 },
    left: { at: [-150, 30, 24], dist: 800, pitch: 40 },
    alu: { at: [133, 45, 24], dist: 560, pitch: 36 },
    pc: { at: [190, -85, 24], dist: 620, pitch: 36 },
    cir: { at: [-185, -245, 22], dist: 600, pitch: 36 },
    regs: { at: [205, 120, 24], dist: 640, pitch: 36 },
    right: { at: [135, 15, 24], dist: 1000, pitch: 46 },
    bus: { at: [300, -150, 24], dist: 950, pitch: 40 },
    cache: { at: [-330, 0, 20], dist: 900, pitch: 42 },
    wide: { at: [240, 70, 0], dist: 2650, pitch: 48 },
    small: { at: [HX - 690, 205, 140], dist: 1000, pitch: 52 },
    both: { at: [HX - 200, -290, 390], dist: 3700, pitch: 58 },
    table: { at: [HX - 90, -330, 100], dist: 3300, pitch: 46 },
    cpu: { at: [HX + 30, -555, 150], dist: 1100, pitch: 36 },
    gpu: { at: [HX + 80, -790, 160], dist: 1100, pitch: 38 },
    other: { at: [HX + 220, -640, 160], dist: 1450, pitch: 40 },
    core0: { at: [HX - 65, -410, 160], dist: 520, pitch: 40 },
    board: { at: onBoard(210, 247), dist: 1750, pitch: lean },
    front: { at: onBoard(215, 105), dist: 800, pitch: lean },
    bp: { at: onBoard(-20, 105), dist: 760, pitch: lean },
  },
  steps,
  note: "Redrawn from the video with its own pictures, colours and words. Added: the analogy's decoder, calculator and paper start in a row in front of the chip and move onto their blocks one click at a time (the video fades them in on the blocks). Only the middle of the 6502 package is built, and the small table and the M1 table are not to scale. The M1 picture is the whole die from a later moment of the video (34:46). The numbers 1 to 8 on the pipeline strip are mine.",
};
