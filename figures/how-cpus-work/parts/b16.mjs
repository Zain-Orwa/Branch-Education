// Part 16: RISC vs CISC (video 28:02 to 30:09).
// Two machines in the video's studio. Left, RISC: the Snake game's C++ and the ARM instruction
// set go into the ARMV8 compiler, and a list of 676 assembly instructions comes out. Right, CISC:
// the same C++ with the x86-64 compiler gives 560. Then the video's table, row by row.
import * as k from "../../kit3d/stage.mjs";
import * as s from "../props-misc.mjs";

const esc = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const f2 = (n) => Math.round(n * 100) / 100;

// ---------- the video's little machine blocks ----------
// A white block with slanted sides. Its left side has a glowing window, its front has two
// displays: a number and a name. It is turned so that both show, as in the video.
function block({ id, at, glow, ink, num = "", name = "", nameSize = 13, off }) {
  const W = 64;
  const T = 44;
  const H = 50;
  const i = (W - T) / 2;
  const zb = 6;
  const zt = zb + H;
  const len = Math.hypot(i, H);
  const clip = `clip-path:polygon(${f2((i / W) * 100)}% 0,${f2(((W - i) / W) * 100)}% 0,100% 100%,0 100%);`;
  const shell = (f) => `background:linear-gradient(${k.shade("#eeeff1", f)},${k.shade("#cfd0d3", f)});`;
  const display = `<div class="r-disp" style="--c:${ink}"><b class="r-num" data-id="${id}.num">${num}</b><b class="r-name" data-id="${id}.name" style="font-size:${nameSize}px">${name}</b></div>`;
  const body = [
    k.box({ at: [-3, -3, 0.8], size: [W + 6, W + 6, 5.2], color: "#8f9196", r: 7 }),
    k.face({ o: [W, i, zt], u: [-1, 0, 0], v: [0, -i / len, -H / len], w: W, h: len, style: clip + shell(0.62) }),
    k.face({ o: [W - i, W, zt], u: [0, -1, 0], v: [i / len, 0, -H / len], w: W, h: len, style: clip + shell(0.7) }),
    k.face({ o: [i, 0, zt], u: [0, 1, 0], v: [-i / len, 0, -H / len], w: W, h: len, style: clip + shell(0.82), res: 2, html: `<div class="r-win" style="--g:${glow}"></div>` }),
    k.face({ o: [0, W - i, zt], u: [1, 0, 0], v: [0, i / len, -H / len], w: W, h: len, style: clip + shell(0.97), res: 3, html: display }),
    k.plane({ at: [i, i, zt], size: [T, T], bg: "#565a60", res: 2, html: `<div class="r-roof"></div>` }),
  ];
  return k.group({ id, at, rot: [0, 0, -35], off }, k.shadow({ at: [-42, -38, 0.4], size: [84, 84], blur: 9, strength: 0.3, r: 20 }), k.group({ at: [-W / 2, -W / 2, 0] }, body));
}

// The compiler: a glass screen on a foot, with the video's picture of it on the front.
const compiler = (id, file, glow, off) =>
  k.group(
    { id, at: [40, -6, 0], off },
    k.shadow({ at: [6, -14, 0.4], size: [84, 34], blur: 9, strength: 0.32 }),
    k.box({ at: [26, -10, 0.8], size: [44, 22, 5], color: "#3a3d44", r: 4 }),
    k.box({ at: [44, -2, 5.8], size: [8, 6, 8], color: "#4a4d55" }),
    k.box({ at: [0, -5, 13.8], size: [96, 10, 75], color: "#1d2129", front: `${s.img(file)}<div class="r-glass" style="--g:${glow}"></div>`, back: `<div class="r-glass back" style="--g:${glow}"></div>`, sideRes: 2 }),
  );

// White arrows on the floor: two into the compiler, one out of it.
const arrows = (id) => {
  const head = `r-head-${id}`;
  const line = (name, path) => `<g data-id="${id}.${name}" data-off class="r-arrow"><path d="${path}" stroke="rgba(40,50,70,.28)" stroke-width="7" transform="translate(0,2)"/><path d="${path}" stroke="#fff" stroke-width="4.2" marker-end="url(#${head})"/></g>`;
  return k.plane({
    at: [-110, -100, 0.7],
    size: [330, 200],
    res: 2,
    html: `<svg width="330" height="200" viewBox="0 0 330 200" fill="none" stroke-linecap="round" style="position:absolute;left:0;top:0;overflow:visible"><defs><marker id="${head}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker></defs>${line("a1", "M92 50C122 50 116 86 143 88")}${line("a2", "M92 150C122 150 116 106 143 104")}${line("a3", "M250 96H284")}</svg>`,
  });
};
const token = (id, at, colour) => k.label({ id, at, text: "", cls: "tok", off: true }).replace('class="f tag"', `class="f tag" data-c style="--c:${colour};`).replace('style="--c:' + colour + ';" style="', 'style="--c:' + colour + ";");
const TOK = { a1: [[-24, -50, 34], [10, -40, 34], [26, -14, 40], [48, -2, 46]], a2: [[-24, 50, 34], [10, 40, 34], [26, 14, 40], [48, 2, 46]], a3: [[136, 0, 46], [160, 0, 40], [190, 0, 34]] };

// ---------- the RISC machine ----------
const CODE = ["#include <ctime>", "#include <vector>", "using namespace std;", "#define WIDTH 31", "#define HEIGHT 15", "int AppleX = 0;", "int AppleY = 0;", "int SnakeX = WIDTH / 2;", "int SnakeY = HEIGHT / 2;", "char SnakeDir;", "int SnakeLen = 3;", "int SnakeVel = 1;", "int score;", "int frameRate = 20;", "void writeToConsole(const char* str)", "{", "    cout << str;", "}", "void writeToConsole(int val)", "{", "    cout << val;", "}"];
const ASM = ["adrp   x9, SnakeX", "ldr    w8, [x9, :lo12:SnakeX]", "subs   w10, w8, #2", "add    x8, sp, #20", "str    w10, [sp, #20]", "ldr    w10, [x9, :lo12:SnakeX]", "subs   w10, w10, #1", "str    w10, [sp, #24]", "ldr    w9, [x9, :lo12:SnakeX]", "str    w9, [sp, #28]", "str    x8, [sp, #32]", "mov    w8, #3", "str    x8, [sp, #40]", "add    x3, sp, #19", "mov    x8, x3", "stur   x8, [x29, #-32]"];
const snakeCover = () => {
  const cells = [[2, 5], [2, 6], [2, 7], [3, 7], [4, 7], [4, 6], [4, 5], [4, 4], [5, 4], [6, 4], [6, 5], [6, 6]];
  const squares = cells.map(([x, y]) => `<rect x="${6 + x * 9}" y="${22 + y * 9}" width="7.4" height="7.4" fill="#1b1d1b"/>`).join("");
  return `<svg viewBox="0 0 78 104" style="position:absolute;inset:0"><rect width="78" height="104" fill="#86b877"/><g fill="rgba(255,255,255,.2)">${Array.from({ length: 8 * 8 }, (_, n) => `<rect x="${6 + (n % 8) * 9}" y="${31 + Math.floor(n / 8) * 9}" width="7.4" height="7.4"/>`).join("")}</g><rect x="${6 + 9}" y="${22 + 4 * 9}" width="7.4" height="7.4" fill="#d5322c"/>${squares}<text x="39" y="19" text-anchor="middle" font-size="11" font-weight="800" font-family="Arial Black,Arial,sans-serif" fill="#141414">SNAKE.APP</text></svg>`;
};
const RX = -290;
const risc = k.group(
  { id: "rm", at: [RX, 0, 0] },
  s.laptop({ at: [-250, -36, 0], w: 120, d: 82, screenH: 80, screen: `<div data-id="scr.die" style="background:url(tex/b16-die.jpg) center/100% 100%"></div><div data-id="scr.snake" data-off style="background:url(tex/b16-snake.jpg) center/100% 100%"></div>` }),
  arrows("ra"),
  block({ id: "b.risc", at: [-63, 56, 0], glow: "#ffb37a", ink: "#ffb26b", off: true }),
  block({ id: "b.cpp", at: [-63, -56, 0], glow: "#7dff7a", ink: "#8dff7c", num: "145", name: "C++", nameSize: 15, off: true }),
  compiler("comp.arm", "tex/b16-compiler-arm.jpg", "#a9d4ff", true),
  block({ id: "b.out1", at: [222, 0, 0], glow: "#8fb4ff", ink: "#bcd6ff", num: "676", name: "Assembly", nameSize: 10, off: true }),
  token("tk.cpp", TOK.a1[0], "#62e85c"),
  token("tk.risc", TOK.a2[0], "#ff9a4d"),
  token("tk.out1", TOK.a3[0], "#7da8ff"),
  k.label({ id: "l.354", at: [-190, -34, 100], text: "<b>354</b><br>Instructions", cls: "glow count" }),
  k.label({ id: "l.arm", at: [-63, 56, 64], text: "ARM V8.4", cls: "ink", off: true }),
  k.label({ id: "l.risc", at: [-340, 30, 6], text: "<b>R</b>educed<br><b>I</b>nstruction<br><b>S</b>et<br><b>C</b>omputer", cls: "acro risc", off: true }),
  k.label({ id: "l.cpp", at: [-190, -34, 100], text: "<b>C++ Code</b><br>145 lines", cls: "ink sm two", off: true }),
  k.label({ id: "l.comp1", at: [88, -6, 92], text: "Compiler<br>ARMV8", cls: "glow", off: true }),
  k.wall({ id: "code", off: true, at: [-420, -30, 6], size: [158, 206], res: 3, html: `<pre class="r-code">${CODE.map(esc).join("\n")}</pre>` }),
  k.wall({ id: "asm", off: true, at: [262, -20, 6], size: [150, 156], res: 3, html: `<pre class="r-code asm">${ASM.map(esc).join("\n")}</pre>` }),
  k.group(
    { id: "app", at: [312, 6, 0], off: true },
    k.shadow({ at: [-44, -22, 0.4], size: [88, 36], blur: 8, strength: 0.32 }),
    k.group({ at: [0, 0, 0.8], rot: [12, 0, 0] }, k.box({ at: [-39, -9, 0], size: [78, 9, 104], color: "#e9e7e1", colors: { front: "#86b877", back: "#6fa262", left: "#5c8a52" }, front: snakeCover(), sideRes: 3 })),
  ),
);

// ---------- the CISC machine ----------
const CHIPS = "tex/b16-chips.jpg"; // 460 x 226, cut from the frame at 29:12
const chipCard = (x, crop) => k.box({ at: [x, -8, 96], size: [50, 5, 52], color: "#6c7078", front: s.cut(CHIPS, crop, [460, 226], [50, 52]), sideRes: 3 });
const CX = 290;
const cisc = k.group(
  { id: "cm", at: [CX, 0, 0], off: true },
  s.laptop({ at: [-250, -36, 0], w: 120, d: 82, screenH: 80, color: "#34476a", keys: "#1b2437", screen: `<div class="r-ia"><i></i><b>Intel</b><b>AMD</b></div>` }),
  chipCard(-246, [4, 2, 202, 222]),
  chipCard(-186, [242, 8, 216, 206]),
  arrows("ca"),
  block({ id: "b.cisc", at: [-63, 56, 0], glow: "#9ff5e6", ink: "#a5fff0", num: "5000+", name: "CISC", nameSize: 14, off: true }),
  block({ id: "b.cpp2", at: [-63, -56, 0], glow: "#7dff7a", ink: "#8dff7c", num: "145", name: "C++", nameSize: 15, off: true }),
  compiler("comp.x86", "tex/b16-compiler-x86.jpg", "#d9b3ff", true),
  block({ id: "b.out2", at: [222, 0, 0], glow: "#8fb4ff", ink: "#bcd6ff", num: "560", name: "Assembly", nameSize: 10, off: true }),
  token("tk.cpp2", TOK.a1[0], "#62e85c"),
  token("tk.cisc", TOK.a2[0], "#5fe6d2"),
  token("tk.out2", TOK.a3[0], "#7da8ff"),
  k.label({ id: "l.cisc", at: [-340, 30, 6], text: "<b>C</b>omplex<br><b>I</b>nstruction<br><b>S</b>et<br><b>C</b>omputer", cls: "acro cisc" }),
  k.label({ id: "l.comp2", at: [88, -6, 92], text: "Compiler<br>x86-64", cls: "glow x86", off: true }),
);

// ---------- the table ----------
const ROWS = [
  ["Small and Simple Instruction Length", "Large and Complex Instruction Length"],
  ["One Clock Cycle", "Two or More Cycles"],
  ["Software and Compiler Optimization", "Hardware and Microprogramming"],
  [`<svg class="r-leaf" viewBox="0 0 24 24"><path d="M4 21C3 11 9 3 21 3c0 12-7 18-15 16l8-9" fill="#49c452" stroke="#2c8f38" stroke-width="1.2" stroke-linejoin="round"/></svg>Energy Efficient`, "Not Energy Focused"],
  ["Easier to Design", "Harder to Design, due to Complex Decoder"],
  ["Fixed Format [Easy]", "Variable Format [Hard]"],
  ["Used in Embedded and Mobile Devices", "Used in Servers, Legacy Systems"],
  ["Larger:<br>(More Instructions For a Set Task)", "Smaller:<br>(Fewer instructions a set task)"],
];
const column = (side, n) => `<div class="r-col ${side}">${ROWS.map((row, i) => `<div data-id="${side[0]}${i + 1}" data-off>${row[n]}</div>`).join("")}</div>`;
const table = k.group(
  { id: "table", at: [0, 122, 0], off: true },
  k.box({ at: [-560, 0, 0.8], size: [1120, 336, 4], color: "#20262d", r: 10, res: 2, top: `<div class="r-table">${column("risc", 0)}${column("cisc", 1)}</div>` }),
);

const world = [
  s.floor({ id: "floor", w: 2600, d: 1500 }),
  k.plane({ id: "dark", off: true, at: [-1500, -900, 0.2], size: [3000, 1800], res: 1, bg: `radial-gradient(closest-side,#313943 0%,${s.S.slate} 45%,#1c2126 100%)` }),
  risc,
  cisc,
  table,
  k.label({ id: "T.risc", at: [RX, -150, 24], text: "RISC", cls: "big risc", off: true }),
  k.label({ id: "T.cisc", at: [CX, -150, 24], text: "CISC", cls: "big cisc", off: true }),
].join("");

const runTok = (id, path, delay = 0) => ({ id, via: TOK[path], ms: 1200, delay });
const rows = (...ids) => ids;

const steps = [
  { t: "28:02", head: "The M1's instructions", cam: "m1", say: "This is the die of the MacBook Pro's <b>M1 chip</b>, shown where the screen is. Earlier the video said it can complete <b>354</b> different instructions." },
  { t: "28:08", head: "ARMv8.4", cam: "arm", show: ["b.risc", "l.arm"], say: "This set of instructions has a name: <b>ARMv8.4</b>. The video draws the set as a small white block with an orange window." },
  { t: "28:13", head: "RISC", show: ["l.risc"], flash: ["l.risc"], say: "ARMv8.4 is a <b>RISC</b> architecture. RISC means Reduced Instruction Set Computer: a small set of simple instructions." },
  { t: "28:19", head: "A game of Snake", cam: "code", hide: ["l.risc", "l.354", "scr.die"], show: ["scr.snake", "code", "l.cpp"], say: "An example. Here is a simple game of <b>Snake</b>. It is written in <b>145 lines of C++ code</b>. The sheet shows the first lines." },
  { t: "28:26", head: "The compiler", cam: "rmach", hide: ["code", "l.cpp", "l.arm"], show: ["comp.arm", "l.comp1", "b.cpp"], set: { "b.risc.num": { text: "354" }, "b.risc.name": { text: "RISC" } }, say: "A <b>compiler</b> is a separate piece of software. Its job is to turn the code into instructions for one kind of chip. The two blocks are what it needs: <b>145</b> lines of C++ and the <b>354</b> RISC instructions." },
  { t: "28:31", head: "The code goes in", show: ["ra.a1", "tk.cpp"], hi: ["b.cpp"], run: [runTok("tk.cpp", "a1")], say: "First input: the compiler takes the <b>C++ code</b> of Snake." },
  { t: "28:33", head: "The instruction set goes in", hide: ["tk.cpp"], show: ["ra.a2", "tk.risc"], hi: ["b.risc"], run: [runTok("tk.risc", "a2")], say: "Second input: ARMv8.4's <b>354 RISC instructions</b>. The compiler may only use instructions from this set." },
  { t: "28:36", head: "676 instructions come out", cam: "rout", hide: ["tk.risc"], show: ["ra.a3", "b.out1", "tk.out1", "asm"], hi: ["b.out1"], run: [runTok("tk.out1", "a3")], say: "Out comes a list of <b>676 assembly instructions</b>. The sheet shows the first ones, like adrp, ldr and subs." },
  { t: "28:41", head: "snake.app", hide: ["asm", "tk.out1"], show: ["app"], flash: ["app"], say: "These are equivalent to the machine code instructions in a book, or program, named <b>snake.app</b>. That is the program the chip runs." },
  { t: "28:48", head: "The other architecture", cam: "intel", hide: ["app"], show: ["cm"], say: "The other common architecture is found in <b>Intel and AMD</b> chips. It is called <b>CISC</b>: Complex Instruction Set Computer." },
  { t: "28:56", head: "Thousands of instructions", cam: "cmach", hide: ["l.cisc"], show: ["b.cisc"], flash: ["b.cisc"], say: "CISC is composed of thousands of different possible instructions. The block says <b>5000+</b>. RISC had 354." },
  { t: "29:00", head: "The same Snake, compiled again", show: ["b.cpp2", "comp.x86", "l.comp2", "ca.a1", "ca.a2", "tk.cpp2", "tk.cisc"], run: [runTok("tk.cpp2", "a1"), runTok("tk.cisc", "a2", 500)], say: "Compile the same 145 lines of Snake for an Intel or AMD chip. Now the compiler is <b>x86-64</b>, and it uses the CISC instruction set." },
  { t: "29:10", head: "Only 560 instructions", hide: ["tk.cpp2", "tk.cisc"], show: ["ca.a3", "b.out2", "tk.out2"], hi: ["b.out2"], run: [runTok("tk.out2", "a3")], say: "Out come only <b>560</b> instructions. The same game needed 676 with RISC. One CISC instruction packs more work into it." },
  { t: "29:17", head: "Side by side", cam: "table", hide: ["floor", "tk.out2"], show: ["dark", "table", "T.risc", "T.cisc"], say: "Now the video puts <b>RISC</b> and <b>CISC</b> side by side on a dark background and lists the key differences. Each click adds a line." },
  { t: "29:19", head: "RISC · simple", show: rows("r1"), hi: ["r1"], say: "Each RISC instruction is relatively <b>simple</b> and small." },
  { t: "29:24", head: "RISC · one clock cycle", show: rows("r2"), hi: ["r2"], say: "It is executed at a consistently fast rate: <b>one clock cycle</b>." },
  { t: "29:28", head: "RISC · the compiler does the work", show: rows("r3"), hi: ["r3"], say: "The speed comes from <b>software and compiler optimization</b>. The narrator does not read this line out." },
  { t: "29:31", head: "RISC · energy efficient", show: rows("r4"), hi: ["r4"], say: "RISC architectures are more <b>energy efficient</b>. That is why they are used in all smartphones." },
  { t: "29:37", head: "CISC · complex", show: rows("c1"), hi: ["c1"], say: "CISC has thousands of different instructions and packs a lot more into a single one: <b>large and complex</b>." },
  { t: "29:42", head: "CISC · two or more cycles", show: rows("c2"), hi: ["c2"], say: "Instructions have a variable execution rate. Some take <b>multiple clock cycles</b> to execute." },
  { t: "29:46", head: "CISC · hardware does the work", show: rows("c3"), hi: ["c3"], say: "The work is done by <b>hardware and microprogramming</b>. So the CISC instruction decoder is much more complicated." },
  { t: "29:52", head: "More differences", cam: "rows", show: rows("c4", "r5", "c5", "r6", "c6"), hi: ["r5", "c5", "r6", "c6", "c4"], say: "More lines appear: CISC is not energy focused. RISC is easier to design, CISC is harder because of its complex decoder. RISC has a fixed format, CISC a variable one." },
  { t: "29:58", head: "The last lines", show: rows("r7", "c7", "r8", "c8"), hi: ["r7", "c7", "r8", "c8"], say: "Where they are used, and the size of a program: RISC needs <b>more</b> instructions for a set task, CISC <b>fewer</b>. There are more pros and cons, saved for another video." },
];

const FONT = `"Avenir Next","Century Gothic","Segoe UI",system-ui,sans-serif`;
const css = `${s.STUDIO_CSS}
.k3-stage:has([data-id="dark"]:not(.off)){background:radial-gradient(130% 100% at 50% 38%,#313943 0%,${s.S.slate} 50%,#1a1f23 100%)}
.r-win{position:absolute;left:24%;right:24%;top:16%;bottom:14%;clip-path:polygon(14% 0,86% 0,100% 100%,0 100%);background:linear-gradient(var(--g),#fff 45%,var(--g));box-shadow:inset 0 0 0 2.5px rgba(255,255,255,.9)}
.r-roof{position:absolute;inset:5px;border-radius:3px;background:repeating-linear-gradient(90deg,#3d4046 0 6px,#676b72 6px 8px)}
.r-disp{position:absolute;inset:0;font-family:${FONT};color:var(--c);text-align:center}
.r-disp b{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:2px;background:#15181c;box-shadow:0 0 0 1.5px #555a61,inset 0 0 6px rgba(0,0,0,.8);font-weight:600;white-space:nowrap;text-shadow:0 0 5px var(--c)}
.r-num{left:27%;right:27%;top:8%;height:27%;font-size:10.5px}
.r-name{left:12%;right:12%;top:43%;height:42%}
.g.hi .r-disp b{box-shadow:0 0 0 2px #8dff97,0 0 10px 3px rgba(141,255,151,.8)}
.r-glass{position:absolute;inset:0;border-radius:5px;box-shadow:inset 0 0 0 2px var(--g),inset 0 0 12px 2px var(--g)}
.r-glass.back{background:#1a1e25}
.r-arrow{transition:opacity .4s}
.r-arrow.off{opacity:0}
.bill.tok .tag{padding:0;width:18px;height:18px;border-radius:50%;transform:translate(-50%,-50%);background:radial-gradient(circle at 35% 30%,#fff,var(--c) 60%);box-shadow:0 0 0 1.5px rgba(255,255,255,.9),0 0 14px 5px var(--c)}
.bill.glow.count .tag{font-size:15px;--g:#6f8fd8;color:#eef4ff}
.bill.glow.count .tag b{font-size:40px;font-weight:400;line-height:1}
.bill.glow.x86 .tag{--g:#9a6fd0}
.bill.ink.two .tag{line-height:1.15;text-align:left;font-size:17px}
.bill.ink.two .tag b{font-weight:500;font-size:22px;color:#fff;text-shadow:0 0 3px #3c9a3a,0 0 9px #3c9a3a}
.bill.acro .tag{background:none;box-shadow:none;text-align:left;font-family:${FONT};font-weight:400;font-size:21px;line-height:1.32;color:${s.S.ink};text-shadow:0 0 6px rgba(255,255,255,.6)}
.bill.acro .tag b{font-size:34px;font-weight:500;color:#fff}
.bill.acro.risc .tag b{text-shadow:0 0 3px #d9844a,0 0 10px #e89a62,0 1px 2px #a65a22}
.bill.acro.cisc .tag b{text-shadow:0 0 3px #2fa79a,0 0 10px #4cc7b9,0 1px 2px #1c7a70}
.bill.big .tag{background:none;box-shadow:none;font-family:${FONT};font-weight:500;font-size:104px;line-height:1;letter-spacing:.02em;padding:0}
.bill.big.risc .tag{color:${s.S.risc};text-shadow:0 0 18px rgba(255,170,110,.75)}
.bill.big.cisc .tag{color:${s.S.cisc};text-shadow:0 0 18px rgba(110,235,220,.75)}
.r-code{position:absolute;inset:0;margin:0;padding:2px 0 0 3px;font:500 7.2px/9.2px ui-monospace,"SF Mono",Menlo,monospace;color:#2a2a2c;white-space:pre}
.r-code.asm{color:#f4f8ff;text-shadow:0 0 2px #3a5fb0,0 0 5px #3a5fb0,0 0 1px #20305a}
.r-ia{background:linear-gradient(112deg,#2b4f9c 0 49.5%,#b3261e 50.5% 100%);font-family:${FONT};color:#fff}
.r-ia i{position:absolute;inset:0;background:linear-gradient(rgba(0,0,0,0) 40%,rgba(0,0,0,.45))}
.r-ia b{position:absolute;top:36%;font-size:13px;font-weight:500}
.r-ia b:nth-of-type(1){left:13%}.r-ia b:nth-of-type(2){right:13%}
.r-table{position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;padding:8px 6px 0;font-family:${FONT}}
.r-col{text-align:center;font-size:22px;line-height:1.12;font-weight:500;white-space:nowrap}
.r-col>div{height:35px;display:flex;align-items:center;justify-content:center;border-radius:5px;margin:0 8px}
.r-col>div:last-child{height:60px;font-size:20px}
.r-col.risc{color:#ffc79c;text-shadow:0 0 10px rgba(255,150,80,.45)}
.r-col.cisc{color:#c4f6ef;text-shadow:0 0 10px rgba(90,225,210,.45)}
.r-leaf{width:24px;height:24px;margin-right:9px}
.f .r-col>div.hi{outline:2px solid rgba(141,255,151,.9);outline-offset:-2px;box-shadow:none;background:rgba(141,255,151,.1)}
`;

export default {
  id: "b16",
  part: "Part 16",
  title: "RISC vs CISC",
  world,
  css,
  views: {
    m1: { at: [RX - 190, -10, 56], dist: 700, pitch: 70 },
    arm: { at: [RX - 190, 10, 46], dist: 980, pitch: 66 },
    code: { at: [RX - 268, -10, 92], dist: 760, pitch: 78 },
    rmach: { at: [RX - 8, 6, 44], dist: 1020, pitch: 62 },
    rout: { at: [RX + 200, 0, 64], dist: 780, pitch: 70, yaw: -6 },
    intel: { at: [CX - 230, 0, 62], dist: 860, pitch: 70 },
    cmach: { at: [CX - 8, 6, 50], dist: 1020, pitch: 62 },
    table: { at: [0, 120, 30], dist: 1960, pitch: 42 },
    rows: { at: [0, 190, 20], dist: 1780, pitch: 36 },
  },
  steps,
  note: "Redrawn in 3D from the video with its objects, colours, words and numbers. The compiler screens, the chips, the die and the Snake screen are the video's own pictures. Added: the small coloured balls that travel along the arrows, the sheets that hold the first lines of the C++ code and of the assembly list, and the dark mat that carries the table. The video shows no list for the x86-64 side, so none is drawn.",
};
