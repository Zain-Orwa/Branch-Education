// Part 8: The Program Counter (video 12:34 to 13:33).
// The sheet of paper gets a new place, the PC. It counts 5, 6, 7, then a jump writes 42 into it.
// The book's page really turns, from page 1 to page 3, as in the video.
import * as k from "../../kit3d/stage.mjs";
import * as d from "../props.mjs";

const PAGE1 = [
  [1, "load", "Register[0]", "Address[161]"],
  [2, "increment+1", "Register[0]", ""],
  [3, "store", "Accumulator", "Address[161]"],
  [4, "load", "Register[1]", "Address[162]"],
  [5, "multiply", "Register[0]", "Register[1]"],
  [6, "store", "Accumulator", "integerValue[3]"],
  [7, "jump", "", "Address[42]"],
  [8, "store", "Register[0]", "Address[165]"],
  [9, "store", "Register[0]", "Address[163]"],
  [10, "load", "Register[0]", "Address[163]"],
  [11, "compare", "Register[0]", "integerValue[4]"],
  [12, "branch.less.or.equal", "", "Address[22]"],
  [13, "load", "Register[0]", "Address[169]"],
  [14, "add", "Register[0]", "integerValue[1]"],
  [15, "move", "Register[0]", "Accumulator"],
  [16, "store", "Register[0]", "Address[169]"],
];
const PAGE3 = [
  [33, "store", "integerValue[0]", "Address[191]"],
  [34, "load", "Register[0]", "Address[191]"],
  [35, "compare", "Register[0]", "integerValue[4]"],
  [36, "branch.less.or.equal", "", "Address[21]"],
  [37, "load", "Register[0]", "Address[188]"],
  [38, "add", "", "integerValue[1]"],
  [39, "move", "Register[0]", "Accumulator"],
  [40, "store", "Register[0]", "Address[188]"],
  [41, "load", "Register[0]", "Address[185]"],
  [42, "move", "Register[0]", "integerValue[7]"],
  [43, "load", "Register[0]", "Address[192]"],
  [44, "add", "Register[0]", "integerValue[1]"],
  [45, "move", "Register[0]", "Accumulator"],
  [46, "store", "Register[0]", "Address[163]"],
  [47, "jump", "", "Address[92]"],
  [48, "move", "Register[0]", "Accumulator"],
];
const PAGE2 = Array.from({ length: 16 }, (_, i) => [17 + i, "", "", ""]);
const COLS = ["Address", "Instruction", "Operand 1", "Operand 2"];
const WIDTHS = [0.8, 1.9, 1.9, 1.9];
const table = (id, rows, number) => d.tablePage({ id, cols: COLS, rows, widths: WIDTHS, number });

// The leaf that turns: page 1 on its front, page 2 on its back. It is hinged on the book's spine.
const BOOK = [100, -175, 0];
const SHEET = [-135, -160, 0];
const SPINE = [BOOK[0] + 250, BOOK[1] + 7, 11.4];
const leaf = k.group(
  { id: "leaf", at: SPINE, rot: [0, 0, 0] },
  k.plane({ at: [1, 0, 0.25], size: [242, 336], bg: "#e6e4e0", html: table("p1", PAGE1, "1"), res: 3 }),
  k.face({ o: [243, 0, -0.25], u: [-1, 0, 0], v: [0, 1, 0], w: 242, h: 336, bg: "#e6e4e0", html: table("p2", PAGE2, "2"), res: 2 }),
);

const world = [
  d.mat(),
  d.calculator(),
  d.sheet({ at: SHEET, values: ["174", "", "", ""], pc: "", cir: false }),
  d.pencil({ at: [-170, -90, 0] }),
  d.book({ at: BOOK, w: 500, d: 350, left: `<div class="d-page"></div>`, right: table("p3", PAGE3, "3") }),
  leaf,
  d.packet({ w: 40 }),
  k.label({ id: "seq", at: [350, -200, 12], cls: "card blue", off: true, text: "5 → 6 → <b>7 jump</b> → 42 → 43 → 44 …" }),
].join("");

const TURNED = { leaf: { rot: [0, -180, 0], ms: 1100 } };
const BACK = { leaf: { rot: [0, 0, 0], ms: 1100 } };

const steps = [
  { t: "12:23", head: "A long list", cam: "pair", hide: ["line.pc"], say: "The book holds the list of instructions. It goes on and on. The CPU needs to keep track of which instruction is the next one to be completed." },
  { t: "12:28", head: "A new place on the paper", cam: "sheet", show: ["line.pc"], hi: ["line.pc"], say: "For this it uses one of the special places on the sheet of paper: the <b>program counter</b>, or PC." },
  { t: "12:41", head: "Two other names", cam: "sheet", show: ["pc.names"], say: "It is also called the <b>instruction address register</b> or the <b>instruction pointer</b>. All three names mean the same place." },
  { t: "12:46", head: "PC = 005", cam: "sheet", hide: ["pc.names"], set: { pc: { text: "005" } }, hi: ["pc"], flash: ["pc"], say: "Right now the PC has the value <b>5</b>." },
  { t: "12:49", head: "Find instruction 5", cam: "book", hi: ["p1.5"], say: "So we find instruction 5 in the book: multiply Register[0] Register[1]. We complete it." },
  { t: "12:53", head: "PC + 1", cam: "sheet", set: { pc: { text: "006" } }, hi: ["pc"], flash: ["pc"], say: "Then the program counter increases by one. It now says <b>006</b>." },
  { t: "12:56", head: "Instruction 6 is next", cam: "book", hi: ["p1.6"], say: "Therefore the next instruction to be completed is instruction 6: store Accumulator integerValue[3]." },
  { t: "13:01", head: "What about line 42?", cam: "book", set: TURNED, hi: ["p3.42"], say: "But what if, after instruction 6, we want to jump directly to instruction 42? It is on another page of the book: page 3." },
  { t: "13:09", head: "A jump instruction", cam: "book", set: { ...BACK, pc: { text: "007" } }, hi: ["p1.7"], say: "To do this we use a <b>jump</b> instruction. It is at address 7, so the PC counts up to 007 as usual." },
  { t: "13:13", head: "The jump carries a number", cam: "pair", show: ["pkt"], set: { "pkt.text": { text: "42" } }, hi: ["p1.7.3"], run: [{ id: "pkt", via: [[556, -27, 16], [300, -10, 40], [58, 10, 5]], ms: 1500 }], say: "The jump says: Address[42]. That number does not go to the calculator. It goes straight to the program counter." },
  { t: "13:17", head: "PC = 042", cam: "sheet", hide: ["pkt"], set: { pc: { text: "042" } }, hi: ["pc"], flash: ["pc"], say: "The jump directly sets the value in the program counter to a new number. In this case it is <b>42</b>." },
  { t: "13:21", head: "Line 42, not line 8", cam: "book", set: TURNED, hi: ["p3.42"], say: "So the next instruction is line 42 on page 3, not line 8. The CPU has jumped." },
  { t: "13:24", head: "Then 43", cam: "pair", set: { pc: { text: "043" } }, hi: ["p3.43"], say: "After line 42 the program counter counts up by one again: 43." },
  { t: "13:28", head: "5, 6, 7, 42, 43, 44", cam: "pair", set: { pc: { text: "044" } }, show: ["seq"], hi: ["p3.44"], say: "As a result the sequence of instructions is 5, 6, 7, which is the jump, then 42, 43, 44, and so on." },
];

export default {
  id: "b08",
  part: "Part 8",
  title: "The Program Counter",
  world,
  css: `${d.DESK_CSS}
.d-page{font-size:9px;padding:12px 8px 0}
.d-trow{height:17.6px}
.d-trow.head{font-size:8px;height:19px}
.d-pageno{font-size:8px}`,
  views: {
    pair: { at: [232, 5, 0], dist: 1330, pitch: 36 },
    sheet: { at: [-25, -20, 0], dist: 720, pitch: 30 },
    book: { at: [350, 0, 0], dist: 900, pitch: 34 },
  },
  steps,
  note: "Redrawn from the video with its objects, words and numbers. Added: the small tile that carries 42 from the jump to the PC. Page 2 of the book is never shown in the video, so its lines are empty here.",
};
