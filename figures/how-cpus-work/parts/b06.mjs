// Part 6: Explaining the CPU Analogy (video 7:10 to 9:47).
// What each object stands for in a real computer, then the functions of the ALU calculator
// with the video's own numbers, each one as clicks on the calculator.
import * as k from "../../kit3d/stage.mjs";
import * as d from "../props.mjs";
import * as L from "../props-library.mjs";

const PENCIL = [-205, 40, 0];

// ---------- the laptop's board, floating over the table ----------
const OUTLINE = "polygon(2.7% 11.9%,56.4% 11.9%,57.5% 4.4%,83.7% 0.7%,84.8% 8.9%,96.5% 11.9%,99.7% 41.5%,94.4% 51.9%,91.7% 84.4%,89% 96.3%,61.8% 99.3%,31.3% 98.5%,30.7% 84.4%,0.5% 82.2%,0.3% 63.7%,2.9% 34.1%)";
const mark = (id, x, y, w, h, cls) => `<i class="b-mark ${cls}" data-id="${id}" data-off style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></i>`;
const boardPrint = `<div class="b-board">${mark("bd.ssd1", 22.2, 19.5, 6.9, 14, "ssd")}${mark("bd.ssd2", 30.1, 19.5, 6.9, 14, "ssd")}${mark("bd.dram", 30.4, 44.6, 14.4, 7.6, "dram")}${mark("bd.cpu", 30.4, 52.2, 14.4, 21.4, "cpu")}</div>`;
const BW = 1500;
const BH = 542;
const board = k.group(
  { id: "board", at: [0, -470, 150], rot: [-80, 0, 0], off: true },
  k.plane({ at: [-BW / 2, -BH, 14], size: [BW, BH], html: boardPrint, res: 1, style: `clip-path:${OUTLINE};` }),
  k.plane({ at: [-BW / 2, -BH + 5, 0], size: [BW, BH], bg: "#101114", style: `clip-path:${OUTLINE};` }),
  k.face({ o: [BW / 2, -BH, -1], u: [-1, 0, 0], v: [0, 1, 0], w: BW, h: BH, bg: "#1b1d21", style: `clip-path:${OUTLINE};` }),
);

// ---------- pictures from the video, as cards lying over the desk ----------
const card = (id, at, size, file, lift = 18) =>
  k.group({ id, at, off: true }, k.box({ at: [0, 0, lift], size: [size[0], size[1], 4], color: "#20242c", topStyle: `background:url(${file}) center/100% 100%;` }));
const stripes = (id, at, size, a, b) => k.plane({ id, at, size, off: true, cls: "b-frame", style: `--a:${a};--b:${b};` });

// ---------- the glass plate with the sums ----------
const bits = (text, cls = "") => `<span class="b-bits ${cls}">${text.split("").map((c) => `<i>${c}</i>`).join("")}</span>`;
const page = (id, title, body) => `<div class="b-page" data-id="${id}" data-off><div class="lib-ptitle">${title}</div>${body}</div>`;
const row = (html, id) => `<div class="b-row"${id ? ` data-id="${id}" data-off` : ""}>${html}</div>`;
const rule = (id) => `<div class="b-rule" data-id="${id}" data-off></div>`;
const pages = [
  page("pg.inc", "Increment [+1]", row("0011 0101") + row("<u>+</u>1", "inc.op") + rule("inc.rule") + row("0011 0110", "inc.res")),
  page("pg.shl", "Left Bit Shift", row("0011 0101") + row('<u data-id="shl.x" data-off>x</u><span data-id="shl.sym">&lt;&lt;</span>', "shl.op") + rule("shl.rule") + row("0110 1010", "shl.res")),
  page(
    "pg.and",
    "Logical AND",
    `<div class="b-and" data-id="and.grid">${row(`R0=${bits("10111011")}`, "and.r0")}${row(`R1=${bits("00010110")}`, "and.r1")}${row('<span class="b-op">R0 AND R1</span>', "and.op")}${row(bits("00010010", "out"), "and.res")}</div>`,
  ),
  page("pg.cmp", "Comparison", row("R0=10101011", "cmp.r0") + row("R1=10101011", "cmp.r1")),
].join("");
const decimal = `<div class="b-page"><div class="lib-ptitle">Bit Shift</div>${row("6 358 040")}${row("<u>x</u>10")}<div class="b-rule"></div>${row("63 580 400")}</div>`;

const desk = k.group(
  { id: "desk" },
  d.mat(),
  L.tableLegs(),
  L.lamp(),
  L.cpuPlate({ off: true }),
  stripes("fr.calc", [-508, -172, 0.5], [226, 326], "#f1e59a", "#4a4f3a"),
  stripes("fr.book", [207, -168, 0.5], [400, 332], "#ffa697", "#fff3ee"),
  d.calculator(),
  k.group({ id: "flags", off: true }, d.flags()),
  k.group({ id: "pen" }, d.pencil({ at: PENCIL })),
  k.group({ id: "paper" }, d.sheet({ pc: false, cir: false })),
  d.book({ left: d.tablePage({ id: "ins", cols: L.INS_COLS, rows: L.PAGE10, widths: L.INS_WIDTHS, number: "10" }), right: d.tablePage({ id: "mem", cols: ["Address", "Data"], rows: L.PAGE11, widths: [1, 4.2], number: "11" }) }),
  k.group({ id: "die", at: [-130, -150, 0], off: true }, k.shadow({ at: [6, 9, 0.5], size: [320, 350], blur: 9, strength: 0.3 }), k.box({ at: [0, 0, 0.8], size: [320, 350, 8], color: "#3d4a3c", topStyle: "background:url(tex/b06-die.jpg) center/100% 100%;" }), k.plane({ id: "die.cache", at: [0, 0, 9.6], size: [320, 350], off: true, style: "background:url(tex/b06-cache.jpg) center/cover;" })),
  card("c.regs", [100, 165, 0], [470, 145], "tex/b06-regs.jpg"),
  card("c.alu", [-285, -150, 0], [360, 107], "tex/b06-alu.jpg", 30),
  L.plate({ id: "plate", at: [-286, -128, 0], size: [200, 150], html: pages, off: true }),
  L.plate({ id: "plate2", at: [-76, -128, 0], size: [200, 150], html: decimal, off: true, lift: 22 }),
);

const tag = (id, at, text, more = {}) => k.label({ id, at, text, off: true, scale: 3.2, stem: 14, ...more });
const world = [
  L.hall(),
  desk,
  L.cart(),
  L.robot({ rot: [0, 0, -18] }),
  board,
  tag("t.shelf", [1230, -1300, 150], "Bookshelves = <b>storage (SSD)</b>", { cls: "info" }),
  tag("t.ssd", [-307, -566, 690], "SSD chips", { cls: "plain b-purple", stem: 0 }),
  tag("t.cart", [L.LIB.cart[0] - 60, L.LIB.cart[1], 170], "Cart = <b>DRAM</b>", { cls: "info" }),
  tag("t.dram", [-186, -566, 690], "DRAM", { cls: "blue", stem: 8 }),
  tag("t.table", [300, 200, 20], "Table and its contents = <b>CPU</b>", { cls: "info" }),
  tag("t.cpu", [-186, -566, 690], "CPU", { cls: "green", stem: 8 }),
  k.label({ id: "t.cache", at: [407, -160, 8], text: "One open book = <b>cache memory</b>", cls: "info", off: true, scale: 1, stem: 14 }),
  k.label({ id: "t.cmem", at: [30, 30, 12], text: "Cache Memory", cls: "big plain", off: true }),
  k.label({ id: "t.regs", at: [0, 150, 4], text: "Sheet of paper = <b>registers</b>", cls: "info", off: true, scale: 0.85, stem: 10 }),
  k.label({ id: "t.pen", at: [-198, 150, 8], text: "Pencil: <b>write and erase</b>", cls: "info", off: true, scale: 0.6, stem: 22 }),
  k.label({ id: "t.alu", at: [-105, -30, 6], text: "Calculator = <b>Arithmetic Logic Unit (ALU)</b>", cls: "info", off: true, scale: 0.72, stem: 14 }),
  k.label({ id: "t.acc", at: [-185, -70, 5], text: "The display = <b>accumulator</b>", cls: "info", off: true, scale: 0.62, stem: 10 }),
].join("");

const hud = `
<div class="lib-note" data-id="n.simple" data-off>Note: We’re currently simplifying the CPU architecture<br>throughout this section, and we’ll remedy these simplifications later.</div>
<div class="lib-note" data-id="n.regs" data-off>Note: Modern CPU architectures have 16, 32 or more registers,<br>but we limited it to 4 for keeping the visual space manageable.</div>
<div class="lib-note" data-id="n.acc" data-off>Note: In many CPU Architectures, the accumulators<br>are the same as the general-purpose registers.</div>`;

const ROWS = ["row.r0", "row.r1", "row.r2", "row.r3"];
const lcd = (text, small) => ({ "calc.lcd": { text, css: { "font-size": small ? "9.4px" : "" } } });
const CLEAR = ["pg.inc", "pg.shl", "pg.and", "pg.cmp"];
const only = (name) => CLEAR.filter((id) => id !== name);

const steps = [
  { t: "7:06", head: "What does each part stand for?", cam: "hall", hide: ROWS, say: "All the parts of the analogy are here. Now the video says what each part stands for in a <b>real computer</b>." },
  { t: "7:11", head: "Bookshelves = SSD", cam: "board", show: ["board", "bd.ssd1", "bd.ssd2", "t.shelf", "t.ssd"], say: "The laptop's board floats over the table. The two purple chips are the <b>SSD</b>: the storage of the computer. The bookshelves stand for them." },
  { t: "7:18", head: "Cart = DRAM", cam: "board", hide: ["bd.ssd1", "bd.ssd2", "t.shelf", "t.ssd"], show: ["bd.dram", "t.cart", "t.dram"], say: "The cart stands for the <b>DRAM</b>. On this board the DRAM is the dark strip right next to the processor." },
  { t: "7:21", head: "Table = CPU", cam: "board", hide: ["bd.dram", "t.cart", "t.dram"], show: ["bd.cpu", "t.table", "t.cpu", "cpuplate"], say: "The table and everything on it stand for the <b>CPU</b>. From now on a small brass plate on the table says CPU." },
  { t: "7:25", head: "One open book = cache", cam: "cache", hide: ["board", "bd.cpu", "t.table", "t.cpu", "paper", "pen"], show: ["die", "fr.book", "t.cache"], say: "On the CPU table there is a small space for a <b>single open book</b>. It is like the cache memory inside the CPU itself: very limited capacity." },
  { t: "7:32", head: "The cache on the real chip", cam: "die", hide: ["t.cache"], show: ["die.cache", "t.cmem", "n.simple"], say: "The video zooms into the chip. The red blocks are the real <b>cache memory</b>. It is only a small part of the chip." },
  { t: "7:36", head: "Sheet of paper = registers", cam: "sheet", hide: ["die", "die.cache", "t.cmem", "n.simple", "fr.book"], show: ["paper", "pen", "c.regs", "t.regs"], say: "The single sheet of paper stands for the <b>registers</b>. They store the values that are being used right now. The picture from the video shows them in a real core: 32 general purpose registers and more." },
  { t: "7:46", head: "Four general-purpose registers", cam: "sheet2", hide: ["c.regs", "t.regs"], show: [...ROWS, "n.regs"], flash: ROWS, say: "On the paper are four general-purpose registers: <b>R0, R1, R2 and R3</b>. Real CPUs have 16, 32 or more. A few special places come later." },
  { t: "7:55", head: "The pencil", cam: "sheet2", hide: ["n.regs"], show: ["t.pen"], say: "The <b>pencil</b> is there to write and erase things, on the paper and in the books." },
  { t: "8:01", head: "Calculator = ALU", cam: "aluwide", hide: ["t.pen"], show: ["fr.calc", "c.alu", "t.alu"], say: "The calculator stands for the <b>arithmetic logic unit</b>, or ALU. The picture from the video shows two ALU boxes among the execution units of a real core." },
  { t: "8:07", head: "Only 0 and 1", cam: "alu", hide: ["fr.calc", "c.alu", "t.alu"], set: lcd("01"), hi: ["calc.k1", "calc.k0"], say: "This calculator works in <b>binary</b>. So it has only two digit keys: 0 and 1." },
  { t: "8:14", head: "Add, subtract, multiply", cam: "alu", set: lcd(""), hi: ["calc.add", "calc.sub", "calc.mul"], say: "It can do simple functions on two numbers: <b>add</b>, <b>subtract</b> or <b>multiply</b>. These are the three wide keys at the bottom." },
  { t: "8:20", head: "Many more functions", cam: "alu", hi: ["calc.cmp", "calc.xor", "calc.bit", "calc.and", "calc.or", "calc.shl", "calc.shr", "calc.inc", "calc.dec"], say: "The ALU has many more functions. Maybe you do not know them yet, but they are still rather simple. The next clicks try four of them." },
  { t: "8:27", head: "Increment · a number goes in", cam: "alu", show: ["plate", "pg.inc"], set: lcd("0011 0101"), say: "First: increase a number by 1. The number <b>0011 0101</b> is in the calculator. The glass plate shows the same sum." },
  { t: "8:29", head: "Increment · press +1", cam: "alu", show: ["inc.op"], set: lcd("0011 0101 +1"), hi: ["calc.inc"], say: "Press the <b>+1</b> key. The key next to it, -1, would decrease the number by 1." },
  { t: "8:31", head: "Increment · the result", cam: "alu", show: ["inc.rule", "inc.res"], set: lcd("0011 0110"), flash: ["calc.lcd"], say: "The display shows <b>0011 0110</b>. The number is one larger." },
  { t: "8:33", head: "Bit shift · a number goes in", cam: "alu", hide: only("pg.shl"), show: ["pg.shl"], set: lcd("0011 0101"), say: "Second: the bit shift. The same number, <b>0011 0101</b>, goes in again." },
  { t: "8:35", head: "Bit shift · press <<", cam: "alu", show: ["shl.op"], set: lcd("0011 0101<<"), hi: ["calc.shl"], say: "Press the <b>&lt;&lt;</b> key: shift left. A bit shift takes a number and adds a 0 to the end of it." },
  { t: "8:37", head: "Bit shift · the result", cam: "alu", show: ["shl.rule", "shl.res"], set: lcd("0110 1010"), flash: ["calc.lcd"], say: "The result is <b>0110 1010</b>. Every digit moved one place to the left and a 0 came in at the end." },
  { t: "8:39", head: "Bit shift · times 10, or times 2", cam: "plates", show: ["plate2", "shl.x"], set: { "shl.sym": { text: "2" } }, say: "In decimal, adding a 0 at the end multiplies by 10: 6 358 040 becomes 63 580 400. In binary it multiplies by <b>2</b>." },
  { t: "8:46", head: "Logic functions", cam: "alu", hide: ["plate2", "plate"], set: { ...lcd(""), "shl.sym": { text: "&lt;&lt;" } }, hi: ["calc.and", "calc.or", "calc.xor"], say: "The ALU can also do <b>logic functions</b> on two numbers: AND, OR, or exclusive OR (XOR)." },
  { t: "8:57", head: "Logical AND · two inputs", cam: "alu", hide: only("pg.and"), show: ["plate", "pg.and", "and.r0", "and.r1"], set: lcd("1011 1011"), hi: ["calc.R0", "calc.R1"], say: "Third: the logical AND. It takes two inputs. <b>R0 = 10111011</b> and <b>R1 = 00010110</b>." },
  { t: "9:00", head: "Logical AND · press AND", cam: "alu", show: ["and.op"], set: lcd("R0 AND R1"), hi: ["calc.and"], say: "Press the <b>AND/NAND</b> key." },
  { t: "9:03", head: "Logical AND · the result", cam: "alu", show: ["and.res"], set: lcd("0001 0010"), flash: ["calc.lcd"], say: "The output is <b>00010010</b>." },
  { t: "9:07", head: "Logical AND · place by place", cam: "plate", set: { "and.grid": { cls: "cols" } }, say: "The AND is done for each place on its own. The output has a 1 only where <b>both</b> inputs have a 1: the two green columns. Every red column gives 0." },
  { t: "9:09", head: "Comparison · two numbers go in", cam: "alu", hide: only("pg.cmp"), show: ["pg.cmp", "cmp.r0", "cmp.r1"], set: { ...lcd("1010 1011"), "and.grid": { cls: "" } }, hi: ["calc.R0", "calc.R1"], say: "Fourth, and more important: the ALU can <b>compare</b>. Two numbers go in. Here R0 and R1 are both 10101011." },
  { t: "9:15", head: "Comparison · press Compare", cam: "alu", set: lcd("COMPARE R0 AND R1", true), hi: ["calc.cmp"], say: "Press the <b>Compare</b> key. It tests if the two numbers are equal to one another." },
  { t: "9:22", head: "Comparison · the equals flag goes up", cam: "flags", show: ["flags", "flag.eq.up"], set: { "flag.lt": { cls: "on" }, "flag.gt": { cls: "on" }, "flag.eq": { cls: "on" } }, say: "They are equal. So the green <b>equals flag</b> goes up. The other flags, less than and greater than, stay down." },
  { t: "9:32", head: "The accumulator", cam: "alu", hide: ["plate", "flags", "flag.eq.up"], show: ["t.acc", "n.acc"], set: lcd("ACCUMULATOR"), hi: ["calc.lcd"], say: "The display that shows the result has a special name: the <b>accumulator</b>." },
  { t: "9:40", head: "How does it all work together?", cam: "hall", hide: ["t.acc", "n.acc"], set: lcd(""), say: "Bookshelves are the SSD, the cart is the DRAM, the table is the CPU. On it: the book is the cache, the paper is the registers, the calculator is the ALU. The next part makes them work together." },
];

export default {
  id: "b06",
  part: "Part 6",
  title: "Explaining the CPU Analogy",
  world,
  hud,
  css:
    d.DESK_CSS +
    L.LIB_CSS +
    `
.d-trow span{overflow:visible}
.d-title{opacity:0;transition:opacity .4s}
.d-sheet:has([data-id="row.r0"]:not(.off)) .d-title{opacity:1}
[data-id="flag.lt"] .d-flag,[data-id="flag.gt"] .d-flag{--c:#d24a4a!important}
[data-id="flag.eq"] .d-flag{--c:#3fae4e!important}
[data-id="flag.eq.up"] .f:not(:first-child){background:#3fae4e!important}
.b-board{position:absolute;inset:0;background:url(tex/b06-board.jpg) center/100% 100%}
.b-mark{position:absolute;border-radius:3px;transition:opacity .4s}
.b-mark.ssd{background:rgba(190,120,255,.82);box-shadow:0 0 22px 8px rgba(190,120,255,.8)}
.b-mark.dram{box-shadow:0 0 0 5px #5db8d6,0 0 24px 10px rgba(93,184,214,.9);background:rgba(93,184,214,.3)}
.b-mark.cpu{box-shadow:0 0 0 5px #8dff97,0 0 24px 10px rgba(141,255,151,.9);background:rgba(141,255,151,.14)}
.bill.b-purple .tag{color:#f0dcff;font-size:17px;text-shadow:0 0 10px rgba(190,120,255,1),0 0 3px #000}
.b-frame{border:11px solid;border-image:repeating-linear-gradient(-45deg,var(--a) 0 12px,var(--b) 12px 24px) 11;filter:drop-shadow(0 0 5px var(--a))}
.b-page{position:absolute;inset:0;padding:10px 16px;transition:opacity .4s}
.b-page .lib-ptitle{font-size:17px;text-align:right;margin-bottom:2px}
.b-row{text-align:right;font:500 19px/1.3 ui-rounded,"SF Pro Rounded",system-ui,sans-serif;letter-spacing:.02em;color:#f6fbfc;text-shadow:0 0 6px rgba(255,255,255,.55)}
.b-row u{text-decoration:none;float:left;margin-left:26px}
.b-rule{height:1.8px;margin:2px 0 2px 30px;background:#f6fbfc;box-shadow:0 0 5px #fff}
.b-bits i{display:inline-block;width:12.4px;text-align:center;font-style:normal;transition:box-shadow .4s}
.b-op{font-size:12.5px;color:#a9d6ff}
.b-and .b-row{font-size:18.5px;line-height:1.3}
.b-and.cols .b-bits i{box-shadow:inset 0 0 0 1.2px #e04848}
.b-and.cols .b-bits i:nth-child(4),.b-and.cols .b-bits i:nth-child(7){box-shadow:inset 0 0 0 1.4px #6cf08a}
`,
  views: {
    hall: { at: [0, -300, 60], dist: 6400, pitch: 83 },
    board: { at: [130, -300, 300], dist: 3900, pitch: 80 },
    cache: { at: [290, -70, 0], dist: 1020, pitch: 30 },
    die: { at: [40, 20, 0], dist: 900, pitch: 24 },
    sheet: { at: [230, 195, 0], dist: 1150, pitch: 26 },
    sheet2: { at: [-30, 150, 0], dist: 760, pitch: 26 },
    aluwide: { at: [-215, -62, 14], dist: 1100, pitch: 34 },
    alu: { at: [-292, -14, 10], dist: 800, pitch: 34 },
    plates: { at: [-85, -50, 16], dist: 760, pitch: 26 },
    plate: { at: [-186, -50, 16], dist: 520, pitch: 22 },
    flags: { at: [-320, -60, 30], dist: 800, pitch: 52 },
  },
  steps,
  note: "Redrawn from the video with its objects, colours, words and numbers. The board, the chip and the two core diagrams are pictures cut from the video. Added: the name plates with an equals sign, and one glass plate that changes its page instead of four plates.",
};
