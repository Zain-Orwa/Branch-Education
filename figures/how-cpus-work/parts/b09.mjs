// Part 9: Loops and Branches (video 13:33 to 16:01).
// The video's for loop and its 23 colour-coded instructions. The loop is then really run,
// pass by pass, with the compare flags on the calculator deciding when to leave.
import * as k from "../../kit3d/stage.mjs";
import * as d from "../props.mjs";

const COLOUR = { j: "#c98a55", k: "#bcbab6", i0: "#e9e6a0", test: "#d691d9", jpp: "#aee093", kmul: "#e58a8a", inc: "#a5d4e5", loop: "#e8b07a" };
const ROWS = [
  [1, "move", "Register[0]", "integerValue[3]", "j"],
  [2, "store", "Register[0]", "Address[168]", "j"],
  [3, "move", "Register[0]", "integerValue[4]", "k"],
  [4, "store", "Register[0]", "Address[164]", "k"],
  [5, "store", "integerValue[0]", "Address[160]", "i0"],
  [6, "load", "Register[0]", "Address[160]", "test"],
  [7, "compare", "Register[0]", "integerValue[4]", "test"],
  [8, "branch.greater.or.equal.to", "", "Address[23]", "test"],
  [9, "load", "Register[0]", "Address[168]", "jpp"],
  [10, "add", "Register[0]", "integerValue[1]", "jpp"],
  [11, "move", "Register[0]", "Accumulator", "jpp"],
  [12, "store", "", "Address[168]", "jpp"],
  [13, "load", "Register[0]", "Address[164]", "kmul"],
  [14, "move", "Register[1]", "integerValue[7]", "kmul"],
  [15, "multiply", "Register[0]", "Address[1]", "kmul"],
  [16, "move", "Register[0]", "Accumulator", "kmul"],
  [17, "store", "Register[0]", "Address[164]", "kmul"],
  [18, "load", "Register[0]", "Address[160]", "inc"],
  [19, "add", "Register[0]", "integerValue[1]", "inc"],
  [20, "move", "Register[0]", "Accumulator", "inc"],
  [21, "store", "Register[0]", "Address[160]", "inc"],
  [22, "jump", "", "Address[6]", "loop"],
  [23, "ret", "", "", ""],
];
const rowY = (n) => 29 + (n - 1) * 16 + 8;
const arrow = `<svg data-id="loop.arrow" data-off viewBox="0 0 242 406" style="position:absolute;left:0;top:0;width:242px;height:406px;overflow:visible"><path d="M236 ${rowY(22)}H247Q252 ${rowY(22)} 252 ${rowY(22) - 5}V${rowY(6) + 5}Q252 ${rowY(6)} 247 ${rowY(6)}H240" fill="none" stroke="#5fd06c" stroke-width="2.2"/><path d="M236 ${rowY(6)}l7 -4v8z" fill="#5fd06c"/></svg>`;
const table = d.tablePage({ id: "ins", cols: ["Address", "Instruction", "Operand 1", "Operand 2"], rows: ROWS.map((row) => row.slice(0, 4)), widths: [0.7, 2.5, 1.9, 1.9], tints: ROWS.map((row) => COLOUR[row[4]] || ""), extra: arrow });

const tok = (id, colour, text) => `<span class="tok" data-id="code.${id}" style="--c:${COLOUR[colour]}">${text}</span>`;
const line = (n, html) => `<div class="c-line"><i>${n}</i><span>${html}</span></div>`;
const codeLines = (ids) =>
  [
    line(1, ids ? tok("j", "j", "int j = 3 ;") : "int j = 3 ;"),
    line(2, ids ? tok("k", "k", "int k = 4 ;") : "int k = 4 ;"),
    line(3, ids ? `${tok("for", "loop", "for (")} ${tok("i0", "i0", "int i = 0 ;")} ${tok("test", "test", "i &lt; 4 ;")} ${tok("inc", "inc", "i++")} ${tok("open", "loop", ") {")}` : "for ( int i = 0 ; i &lt; 4 ; i++ ) {"),
    line(4, ids ? `    ${tok("jpp", "jpp", "j++ ;")}` : "    j++ ;"),
    line(5, ids ? `    ${tok("kmul", "kmul", "k=k*7 ;")}` : "    k=k*7 ;"),
    line(6, ids ? tok("close", "loop", "}") : "}"),
  ].join("");
const codePanel = (ids) => `<div class="c-panel"${ids ? ' data-id="code.panel"' : ""}><div class="c-tab">loop.cpp</div>${codeLines(ids)}</div>`;

const BOOK = [92, -215, 0];
const SHEET = [-170, 40, 0];
const vars = `<div class="v-card"><b>Pages of data</b><div><i>Address[160]</i><span>i</span><u data-id="var.i"></u></div><div><i>Address[164]</i><span>k</span><u data-id="var.k"></u></div><div><i>Address[168]</i><span>j</span><u data-id="var.j"></u></div></div>`;
const MACHINE = ["1010 0010", "1110 1000", "1100 1010", "0110 0000", "0110 1001", "1110 0101", "1111 1100", "1111 0000", "1100 0000", "0101 0000", "0100 1100", "1000 1101", "1010 1001", "1000 0101", "1010 0010"];

const world = [
  d.mat(),
  d.calculator(),
  d.flags(),
  d.sheet({ at: SHEET, values: ["", "", "", ""], pc: "001", cir: false }),
  d.pencil({ at: [62, 90, 0] }),
  d.book({ at: BOOK, w: 500, d: 420, left: `<div class="d-page"></div>`, right: table }),
  k.group({ at: [BOOK[0] + 24, BOOK[1] + 70, 10.8] }, k.shadow({ at: [3, 4, 0.2], size: [212, 152], blur: 5 }), k.box({ at: [0, 0, 0.4], size: [208, 148, 4], color: "#2f3136", r: 3, top: codePanel(true), res: 3 })),
  k.group({ id: "vars", at: [340, 225, 0], off: true }, k.shadow({ at: [3, 4, 0.4], size: [232, 104], blur: 5, strength: 0.3 }), k.box({ at: [0, 0, 0.8], size: [230, 100, 1.4], color: d.C.paper, top: vars, res: 3 })),
  d.packet({ w: 40 }),
  k.label({ id: "title", at: [340, -215, 40], cls: "green", text: "Sequence of Instructions With a<br>Conditional Branch", off: true }),
  k.label({ id: "times", at: [200, -150, 16], cls: "green", text: "repeats <b>4</b> times", stem: 14, off: true }),
  k.label({ id: "card.test", at: [215, 178, 14], scale: 0.72, cls: "card", off: true, text: "<b>i &lt; 4 ;</b> &nbsp;Instructions:<br>6. load Register[0] from Address[160]<br>7. compare Register[0] and integerValue[4]<br>8. branch.greater.or.equal.to &nbsp;Address[23]" }),
  k.label({ id: "pass", at: [-395, -190, 78], cls: "blue", off: true, text: "Pass 1" }),
  k.group(
    { id: "boards", at: [-300, -330, 0], off: true },
    k.box({ at: [0, 0, 20], size: [220, 8, 150], color: "#3a3d44", r: 2, front: codePanel(false), sideRes: 3 }),
    k.label({ at: [110, 4, 178], cls: "plain big", text: "C ++" }),
    k.label({ at: [262, 4, 86], cls: "plain big", text: "=" }),
    k.box({ at: [305, 0, 20], size: [120, 8, 250], color: "#0d0f0d", r: 2, front: `<div class="m-code">${MACHINE.join("<br>")}</div>`, sideRes: 3 }),
    k.label({ at: [365, 4, 278], cls: "plain big", text: "Machine Code" }),
    k.group(
      { id: "asm", at: [0, 0, 0], off: true },
      k.label({ at: [468, 4, 86], cls: "plain big", text: "=" }),
      k.box({ at: [510, 0, 20], size: [106, 8, 250], color: "#e8e8e6", r: 2, front: `<div style="position:absolute;inset:0;background:url(tex/b09-assembly.jpg) center/cover"></div>`, sideRes: 2 }),
      k.label({ at: [563, 4, 278], cls: "plain", text: "Assembly: Compiled using<br>ARM8-A Clang 19.1.0" }),
      k.label({ at: [652, 4, 86], cls: "plain big", text: "=" }),
      k.box({ at: [690, 0, 20], size: [170, 8, 250], color: "#e3e1dd", r: 2, front: `<div class="mini">${ROWS.map((row) => `<div style="background:${COLOUR[row[4]] || "transparent"}"><span>${row[1]}</span><span>${row[2]}</span><span>${row[3]}</span></div>`).join("")}</div>`, sideRes: 3 }),
      k.label({ at: [775, 4, 278], cls: "plain", text: "Semi-Readable<br>Assembly" }),
    ),
  ),
].join("");

const flag = (name) => ({
  "flag.lt": { cls: name === "lt" ? "on" : "" }, "flag.gt": { cls: name === "gt" ? "on" : "" }, "flag.eq": { cls: name === "eq" ? "on" : "" },
  "flag.lt.up": { show: name === "lt" }, "flag.gt.up": { show: name === "gt" }, "flag.eq.up": { show: name === "eq" },
});
const data = (i, j, kk) => ({ "var.i": { text: String(i) }, "var.j": { text: String(j) }, "var.k": { text: String(kk) } });
const ins = (...numbers) => numbers.map((n) => `ins.${n}`);
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, n) => `ins.${a + n}`);

// One pass of the loop after the first: the test, then the body and the jump back.
const pass = (n, i, after) => [
  { head: `Pass ${n} · the test`, cam: "desk", set: { r0: { text: String(i) }, "calc.lcd": { text: `COMPARE ${i} AND 4` }, pc: { text: "008" }, "pass.text": { text: `Pass ${n}` }, ...flag("lt") }, hide: ["loop.arrow"], hi: ["calc.cmp", "row.r0"], say: `Pass ${n}. Load gives Register 0 the value of i, which is now <b>${i}</b>. Compare: ${i} is less than 4, so only the less-than flag is on. The branch does nothing.` },
  { head: `Pass ${n} · the body and the jump`, cam: "bookwide", set: { ...data(...after), pc: { text: "006" } }, show: ["loop.arrow"], hi: [...range(9, 22)], flash: ["var.i", "var.j", "var.k"], say: `The contents of the loop run again: j becomes ${after[1]}, k becomes ${after[2]}, and i becomes <b>${after[0]}</b>. The jump at 22 sets the PC back to 6.` },
];

const steps = [
  { t: "13:33", head: "Conditional branch", cam: "bookwide", show: ["title"], say: "Another set of instructions is called a <b>conditional branch</b>. It is used for if statements, loops and other conditional code." },
  { t: "13:42", head: "A for loop", cam: "code", hide: ["title"], say: "The example is a for loop with a few simple lines of code inside it. It is in the file loop.cpp, lying on the book." },
  { t: "13:48", head: "Four times", cam: "code", show: ["times"], hi: ["code.for", "code.open", "code.close"], say: "Quite simply, this loop is used to repeat the code inside it <b>four times</b>." },
  { t: "14:00", head: "Colours", cam: "bookwide", hide: ["times"], set: { "code.panel": { cls: "tinted" }, "ins.page": { cls: "tinted" } }, say: "Now the instructions for this code. Each element of the code has a colour, and its instructions on the page have the same colour." },
  { t: "14:08", head: "j = 3 and k = 4", cam: "bookwide", show: ["vars"], set: data("", 3, 4), hi: ["code.j", "code.k", ...range(1, 4)], say: "The first two lines set j to 3 and k to 4. Each needs two instructions: move the number into Register 0, then store it in the pages of data." },
  { t: "14:17", head: "i = 0", cam: "bookwide", set: data(0, 3, 4), hi: ["code.i0", "ins.5"], flash: ["var.i"], say: "Here is where <b>i gets set to zero</b> and stored in an address in the pages of data: Address[160]." },
  { t: "14:24", head: "i++", cam: "bookwide", hi: ["code.inc", ...range(18, 21)], say: "Here is where i is loaded from that address and incremented by one. Instruction 20 moves the result from the accumulator into Register 0, and instruction 21 stores it back." },
  { t: "14:29", head: "The contents of the loop", cam: "bookwide", hi: ["code.jpp", "code.kmul", ...range(9, 17)], say: "And here are the contents of the loop: j++ in green and k = k*7 in red." },
  { t: "14:32", head: "The test at the top", cam: "bookwide", show: ["card.test"], hi: ["code.test", ...ins(6, 7, 8)], say: "At the top are three instructions: <b>load</b>, <b>compare</b>, and <b>branch greater than or equal to</b>. Together they are the test i &lt; 4." },
  { t: "14:40", head: "Pass 1 · load", cam: "desk", show: ["pkt", "pass"], set: { pc: { text: "006" }, "pkt.text": { text: "0" } }, hi: ["ins.6"], run: [{ id: "pkt", via: [[420, 262, 6], [150, 190, 40], [-88, 86, 5]], ms: 1500 }], say: "Run it. The load first grabs the value for i, which is 0, from Address[160]…" },
  { t: "14:43", head: "Pass 1 · into Register 0", cam: "desk", hide: ["pkt"], set: { r0: { text: "0" }, pc: { text: "007" } }, hi: ["row.r0"], say: "…and places it into <b>Register 0</b>." },
  { t: "14:46", head: "Pass 1 · compare", cam: "calc", set: { "calc.lcd": { text: "COMPARE 0 AND 4" }, pc: { text: "008" } }, hi: ["calc.cmp"], say: "Compare feeds i, stored in Register 0, and a value of 4 into the ALU and compares them." },
  { t: "14:52", head: "Pass 1 · the flags", cam: "calc", set: flag("lt"), say: "The comparison triggers the <b>comparison flags</b> on top of the calculator. 0 is less than 4, so the less-than flag goes up." },
  { t: "14:58", head: "Pass 1 · the branch", cam: "calc", set: { pc: { text: "009" } }, hi: ["flag.gt", "flag.eq"], say: "Next, branch greater than or equal to checks whether the <b>greater-than</b> flag or the <b>equals</b> flag is on. Neither is on. So nothing happens and the loop continues." },
  { t: "15:15", head: "Pass 1 · the body", cam: "bookwide", hide: ["card.test"], set: { ...data(1, 4, 28), pc: { text: "022" } }, hi: range(9, 21), flash: ["var.i", "var.j", "var.k"], say: "The contents of the loop run: j becomes 4, k becomes 28, and i becomes 1. Then the CPU hits the jump instruction at address 22." },
  { t: "15:26", head: "Pass 1 · jump back", cam: "bookwide", show: ["loop.arrow"], set: { pc: { text: "006" } }, hi: ins(22, 6), say: "The jump sets the program counter to <b>6</b>, which is the top of the for loop. The test comes again." },
  ...pass(2, 1, [2, 5, 196]),
  ...pass(3, 2, [3, 6, 1372]),
  ...pass(4, 3, [4, 7, 9604]),
  { head: "The fifth test", cam: "calc", hide: ["loop.arrow"], set: { r0: { text: "4" }, "calc.lcd": { text: "COMPARE 4 AND 4" }, pc: { text: "008" }, "pass.text": { text: "Test 5" }, ...flag("eq") }, hi: ["calc.cmp"], say: "Now i is <b>4</b>. Compare: 4 and 4 are equal. The less-than flag goes down and the <b>equals</b> flag goes up." },
  { t: "15:07", head: "The branch is taken", cam: "bookwide", set: { pc: { text: "023" } }, hi: ins(8, 23), flash: ["pc"], say: "This time the branch finds the equals flag on. It sets the program counter to <b>23</b>. That means: the loop is complete, and we leave it." },
  { t: "15:32", head: "Four times", cam: "all", hide: ["pass"], say: "As a result the loop repeated a total of four times: j went from 3 to 7, and k was multiplied by 7 four times." },
  { t: "15:37", head: "C++ and machine code", cam: "boards", show: ["boards"], say: "Note that the code on the left is in <b>C++</b>. The actual instructions completed by your CPU are in a binary language called <b>machine code</b>." },
  { t: "15:49", head: "Assembly", cam: "boards", show: ["asm"], say: "The semi-readable version of the instructions is called <b>assembly</b>. The video modified this assembly a little to make it more readable: that is the coloured table you have been reading." },
];

export default {
  id: "b09",
  part: "Part 9",
  title: "Loops and Branches",
  world,
  css: `${d.DESK_CSS}
.c-panel{position:absolute;inset:0;border-radius:3px;background:#2f3136;color:#ececec;font:8.6px/2 ui-monospace,"SF Mono",Menlo,monospace;overflow:hidden}
.c-tab{height:12px;width:64px;margin-bottom:6px;background:#3d8fc4;color:#eaf6ff;font-size:6.4px;line-height:12px;padding-left:6px}
.c-line{display:flex;gap:9px;padding-left:9px;white-space:pre}
.c-line i{font-style:normal;color:#a2a2a2;width:7px}
.tok{border-radius:2px;padding:1px 2px;transition:background-color .3s,color .3s}
.c-panel.tinted .tok{background:var(--c);color:#1b1b1b}
.f .tok.hi{outline:2px solid #fff;outline-offset:1px;box-shadow:0 0 9px 2px rgba(255,255,255,.75)}
.v-card{position:absolute;inset:0;padding:9px 12px;font-size:9px;color:#2a2a2a}
.v-card b{display:block;margin-bottom:5px;font-size:9.5px;font-weight:600}
.v-card div{display:flex;align-items:center;height:21px;border-top:1px solid #8c8c8c}
.v-card i{font-style:normal;width:84px}
.v-card span{width:26px;color:#555}
.v-card u{text-decoration:none;font:500 13px ui-monospace,"SF Mono",Menlo,monospace;letter-spacing:.08em}
.mini{position:absolute;inset:6px 5px;font:5.6px/1 "Avenir Next Condensed","Arial Narrow",Arial,sans-serif;color:#222}
.mini div{display:grid;grid-template-columns:2.4fr 1.8fr 1.8fr;height:10.3px;align-items:center;padding-left:3px;white-space:nowrap;overflow:hidden}
.d-page{font-size:8.3px;padding-top:13px}
.d-trow{height:16px}
.d-trow.head{font-size:7px}
.d-lcd{font-size:11.5px}
.m-code{position:absolute;inset:0;padding:10px 0;text-align:center;color:#9cf7a3;font:600 13px/1.14 ui-monospace,"SF Mono",Menlo,monospace;letter-spacing:.06em;text-shadow:0 0 6px rgba(120,255,140,.55)}
.bill.plain.big .tag{color:#b9ffc0;text-shadow:0 0 10px rgba(120,255,140,.7)}
.bill.plain .tag{color:#b9ffc0;text-align:center}`,
  views: {
    all: { at: [0, 0, 0], dist: 2350, pitch: 48 },
    bookwide: { at: [345, -5, 0], dist: 1040, pitch: 36 },
    code: { at: [222, -60, 0], dist: 620, pitch: 30 },
    desk: { at: [-40, 60, 0], dist: 1950, pitch: 44 },
    calc: { at: [-395, -85, 40], dist: 900, pitch: 42 },
    boards: { at: [-20, -330, 165], dist: 2000, pitch: 80 },
  },
  steps,
  note: "Redrawn from the video with its code, its 23 instructions and their colours, copied as shown (the video's line 15 really says Address[1]). Added: the small card \"Pages of data\" with the values of i, j and k, and the passes 2, 3 and 4 of the loop, which the video only describes in words. The video gives no machine code for this loop; the bits on the board are the ones the video shows at 15:46.",
};
