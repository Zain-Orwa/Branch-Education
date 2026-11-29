// Part 11: Fetch, Decode, Execute (video 17:07 to 21:14).
// The video's desk. It runs instruction 3 (add) one beat for each click, then the cycle
// again for instruction 5 (store), as the video does.
import * as k from "../../kit3d/stage.mjs";
import * as d from "../props.mjs";

const R = d.DESK.route;
const INSTRUCTIONS = [
  [1, "load", "Register[0]", "Address[161]"],
  [2, "load", "Register[1]", "Address[163]"],
  [3, "add", "Register[0]", "Register[1]"],
  [4, "store", "integerValue[0]", "Address[161]"],
  [5, "store", "Accumulator", "Address[21]"],
  [6, "add", "", "integerValue[1]"],
  [7, "move", "Register[0]", "Accumulator"],
  [8, "store", "Register[0]", "Address[188]"],
  [9, "load", "Register[0]", "Address[185]"],
  [10, "move", "Register[0]", "integerValue[7]"],
];
const DATA = [[20, ""], [21, ""], [22, ""], [160, ""], [161, "42"], [162, ""], [163, "68"], [164, ""], [185, ""], [188, ""]];

const card = (id, at, text) => k.label({ id, at, text, cls: "card", off: true });
const world = [
  d.mat(),
  d.bus(),
  d.board(),
  d.decoder({ gates: "background:url(tex/decoder-gates.jpg) center/cover;" }),
  d.clock(),
  d.calculator(),
  d.sheet({ values: ["42", "68", "", ""], pc: "003" }),
  d.pencil(),
  d.book({
    left: d.tablePage({ id: "mem", cols: ["Address", "Data"], rows: DATA, widths: [1, 2.2], number: "" }),
    right: d.tablePage({ id: "ins", cols: ["Address", "Instruction", "Operand 1", "Operand 2"], rows: INSTRUCTIONS, widths: [0.8, 1.3, 2.1, 2.1], number: "1" }),
  }),
  d.packet(),
  card("card.bit", [235, -110, 5], "First bit<br><b>1 = use the ALU</b><br><span class='dim'>0 = load, store or jump</span>"),
  card("card.fn", [245, -110, 5], "<b>000 = Add</b><br><span class='dim'>001 = Subtract<br>010 = Multiply<br>011 = +1 / -1<br>100 = Shift Left / Right<br>101 = Logical Operations<br>110 = Bitwise Comparisons<br>111 = Compare</span>"),
  card("card.reg", [235, -110, 5], "<b>00 = Register 0</b><br><b>01 = Register 1</b><br><span class='dim'>10 = Register 2<br>11 = Register 3</span>"),
].join("");

// Put a machine code and its words on the decoder.
const decoderShows = (text, code) => ({ "dec.text": { text }, ...Object.fromEntries(code.split("").map((bit, i) => [`dec.b${i}`, { text: bit }])) });
const phase = (name) => ({ "bd.fetch": { cls: name === "fetch" ? "on" : "" }, "bd.decode": { cls: name === "decode" ? "on" : "" }, "bd.execute": { cls: name === "execute" ? "on" : "" }, "clock.face": { cls: name } });
const tick = (n) => ({ "clock.hand": { css: { "--a": `${n * 40}deg` } } });

const steps = [
  { t: "17:07", head: "Three steps", cam: "all", say: "To complete one instruction there are always three steps: <b>Fetch</b>, <b>Decode</b> and <b>Execute</b>. They are written on the board at the back of the desk. Each click does one small thing." },
  { t: "17:11", head: "Fetch · look at the PC", cam: "sheet", set: { ...phase("fetch"), ...tick(1) }, show: ["bd.f1"], hi: ["pc"], say: "Fetch starts at the program counter on the sheet of paper. The PC holds <b>003</b>, so the next instruction is number 3." },
  { t: "17:15", head: "Fetch · find it in the book", cam: "book", hi: ["ins.3"], say: "The controller searches the pages of instructions in the book for address 3. It finds: <b>add Register[0] Register[1]</b>." },
  { t: "17:22", head: "Fetch · copy it", cam: "fetch", show: ["bd.f2", "pkt"], set: { "pkt.text": { text: "add R0 R1" } }, hi: ["ins.3"], run: [{ id: "pkt", via: R.bookToSheet, ms: 1500 }], say: "A copy of the instruction travels on the grey bus from the book to the sheet of paper." },
  { t: "17:27", head: "Fetch · into the CIR", cam: "sheet", hide: ["pkt"], set: { cir: { text: "add&nbsp; Register[0] to Register[1]" }, code: { text: "1000 0001" } }, hi: ["box.cir"], say: "The copy is written into a special place: the <b>Current Instruction Register</b>, or CIR. Under it is the same instruction as machine code: 1000 0001." },
  { t: "17:32", head: "Fetch · PC + 1", cam: "sheet", show: ["bd.f3"], set: { pc: { text: "004" } }, hi: ["pc"], flash: ["pc"], say: "At the same time the controller increases the program counter by one. It now says <b>004</b>. Fetch is finished." },
  { t: "17:37", head: "Decode · to the decoder", cam: "mid", set: { ...phase("decode"), ...tick(2), "pkt.text": { text: "1000 0001" } }, show: ["pkt", "bd.d1"], run: [{ id: "pkt", via: R.sheetToDecoder, ms: 1100 }], say: "The second step is Decode. The current instruction is fed into a circuit called the <b>instruction decoder</b>: the round white device." },
  { t: "17:45", head: "Decode · read it in", cam: "decoder", hide: ["pkt"], show: ["bd.d2"], set: decoderShows("add&nbsp; Register [0] to Register[1]", "10000001"), say: "The decoder is a key part of the controller. It reads in the instruction from the CIR. Its display shows the words and the eight bits." },
  { t: "18:05", head: "Decode · inside", cam: "inside", show: ["bd.d3"], set: { "dec.lid": { at: [0, -84, 86], rot: [-62, 0, 0] } }, say: "Lift the lid. Inside is an incredibly complex arrangement of <b>logic gates</b>. This circuit interprets what the machine code means." },
  { t: "18:39", head: "Decode · the first bit", cam: "bits", set: { "dec.lid": { at: [0, 0, 19], rot: [0, 0, 0] } }, show: ["card.bit"], hi: ["dec.b0"], say: "A simplified example. The first bit of 1000 0001 is <b>1</b>. That says: we want to use the ALU." },
  { t: "18:45", head: "Decode · the next three bits", cam: "bits", hide: ["card.bit"], show: ["card.fn"], hi: ["dec.b1", "dec.b2", "dec.b3"], say: "With the ALU selected, the next three bits choose its function. <b>000</b> means Add." },
  { t: "18:58", head: "Decode · the last four bits", cam: "bits", hide: ["card.fn"], show: ["card.reg"], hi: ["dec.b4", "dec.b5", "dec.b6", "dec.b7"], say: "The last four bits say which values go to the ALU. <b>00</b> is Register 0 and <b>01</b> is Register 1. So 1000 0001 means: ALU, add, Register 0, Register 1." },
  { t: "19:02", head: "Decode · control signals", cam: "mid", hide: ["card.reg"], show: ["bd.d4", "sig.left", "sig.down"], say: "From these bits the decoder produces the <b>control signals</b>. They leave on the orange ribbons, to the calculator and to the registers. Decode is finished." },
  { t: "19:10", head: "Execute · Register 0 first", cam: "alu", set: { ...phase("execute"), ...tick(3), "pkt.text": { text: "42" } }, show: ["pkt"], hi: ["row.r0"], run: [{ id: "pkt", via: R.sheetToCalc, ms: 1500 }], say: "The third step is Execute. The control signals and a timing signal send the value in <b>Register 0</b> to the ALU first: 42." },
  { t: "19:20", head: "Execute · then Register 1", cam: "alu", set: { "calc.lcd": { text: "42" }, ...tick(4), "pkt.text": { text: "68" } }, hi: ["row.r1", "calc.R0"], run: [{ id: "pkt", via: R.sheetToCalc, ms: 1500 }], say: "42 is in the ALU. A second timing signal sends the value in <b>Register 1</b>: 68. The timing signals leave time for electricity to travel and for the transistors to change." },
  { t: "19:44", head: "Execute · add", cam: "calc", hide: ["pkt"], set: { "calc.lcd": { text: "42 + 68" }, ...tick(5) }, hi: ["calc.add", "calc.R1"], say: "Both values are in. The ALU adds the two numbers together." },
  { t: "19:50", head: "Execute · save the result", cam: "calc", hide: ["sig.left", "sig.down"], set: { "calc.lcd": { text: "110" }, ...tick(6) }, flash: ["calc.lcd"], say: "A later timing signal saves the result, <b>110</b>, into the accumulator. Execute is finished, and so is instruction 3." },
  { t: "19:57", head: "A cycle", cam: "board", show: ["bd.loop"], set: phase(""), say: "Fetch, Decode and Execute complete a single instruction. Then the same three steps repeat, using the new value in the program counter. They form a <b>cycle</b>." },
  { head: "Instruction 4, in one click", cam: "book", set: { "mem.161.1": { text: "0" }, ...tick(9) }, hi: ["ins.4", "mem.161"], say: "The PC said 004, so instruction 4 runs next, in the same three steps: store integerValue[0] in Address[161]. It writes 0 into Address[161]. The video does not show this one." },
  { head: "Instruction 4 · the sheet", cam: "sheet", set: { pc: { text: "005" }, cir: { text: "store integerValue[0] in Address[161]" }, code: { text: "not shown" } }, hi: ["pc"], say: "During that instruction the CIR held instruction 4, and the program counter went up to <b>005</b>." },
  { t: "20:18", head: "Again · Fetch", cam: "book", set: { ...phase("fetch"), ...tick(10) }, hi: ["ins.5"], say: "Let's run through it again. Fetch: the PC says 005, so the controller finds instruction 5 in the book: store Accumulator Address[21]." },
  { t: "20:24", head: "Again · CIR and PC", cam: "sheet", set: { pc: { text: "006" }, cir: { text: "store&nbsp; Accumulator&nbsp; in&nbsp; Address[21]" }, code: { text: "0011 0101" } }, hi: ["box.cir"], flash: ["pc"], say: "The instruction is placed in the CIR, and the program counter increases by one to <b>006</b>." },
  { t: "20:31", head: "Again · Decode", cam: "decoder", set: { ...phase("decode"), ...tick(11), ...decoderShows("store Accumulator in Address [21]", "00110101") }, show: ["sig.left", "sig.right"], say: "Decode: the instruction's binary, 0011 0101, is fed into the decoder. Its logic gates generate the control signals for this instruction. The first bit is 0 now: not the ALU, but a store." },
  { t: "20:43", head: "Again · Execute", cam: "wide", set: { ...phase("execute"), ...tick(12), "pkt.text": { text: "110" } }, show: ["pkt"], hi: ["calc.lcd"], run: [{ id: "pkt", via: R.calcToBook, ms: 1800 }], say: "Execute: the control and timing signals send the value in the accumulator, 110, along the bus to the book." },
  { t: "20:56", head: "Again · written to memory", cam: "book", hide: ["pkt", "sig.left", "sig.right"], set: { "mem.21.1": { text: "110" } }, hi: ["mem.21"], flash: ["mem.21"], say: "The value is stored in a memory address: <b>Address[21]</b>. In the analogy, that is like writing the number from the calculator's display into a data place in the book." },
  { t: "21:04", head: "And again, and again", cam: "all", set: phase(""), say: "Then the Fetch, Decode, Execute cycle repeats with the next value in the program counter, 006, and so on. Press Start again to step through it once more." },
];

export default {
  id: "b11",
  part: "Part 11",
  title: "Fetch, Decode, Execute",
  world,
  css: d.DESK_CSS,
  views: {
    all: { at: [0, -40, 0], dist: 2250, pitch: 50 },
    wide: { at: [0, -30, 0], dist: 1750, pitch: 46 },
    mid: { at: [0, -60, 0], dist: 1150, pitch: 44 },
    fetch: { at: [215, 60, 0], dist: 1300, pitch: 40 },
    sheet: { at: [0, 165, 0], dist: 700, pitch: 30 },
    book: { at: [405, -20, 0], dist: 760, pitch: 34 },
    decoder: { at: [0, -160, 20], dist: 760, pitch: 44 },
    bits: { at: [95, -175, 30], dist: 900, pitch: 46 },
    inside: { at: [0, -180, 40], dist: 640, pitch: 50, yaw: -18 },
    alu: { at: [-230, 10, 0], dist: 1200, pitch: 44 },
    calc: { at: [-395, -30, 10], dist: 760, pitch: 36 },
    board: { at: [0, -330, 50], dist: 1150, pitch: 66 },
  },
  steps,
  note: "Redrawn from the video with its objects, colours, words and numbers. Added: the data page on the book's left side (the video shows that page empty), the values 42 and 68 in Address[161] and Address[163], and the one-click summary of instruction 4. The video shows no machine code for instruction 4.",
};
