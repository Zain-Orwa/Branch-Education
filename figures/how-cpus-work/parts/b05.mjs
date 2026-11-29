// Part 5: Analogy of a CPU (video 5:59 to 7:10).
// The chip next to a calculator (only 20% right), then the video adds the missing parts one
// by one: the table, pencil and paper, the bookshelves, the cart, and the robot.
import * as k from "../../kit3d/stage.mjs";
import * as d from "../props.mjs";
import * as L from "../props-library.mjs";

const PENCIL = [-205, 40, 0];
const BOOK_ON_TABLE = [407, -2, 12];
const AT_SHELF = [1400, 560, L.LIB.floor];

// The meter of the video: a ring of twenty dots, four of them lit, a tick, and "20%".
const ring = Array.from({ length: 20 }, (_, i) => {
  const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
  return [180 + 132 * Math.cos(a), 262 + 132 * Math.sin(a)];
});
const dot = ([x, y], fill) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12" fill="${fill}" stroke="#f3fff4" stroke-width="2.6"/>`;
const meter = `<svg class="m-svg" viewBox="0 0 360 420" width="360" height="420">
<text data-id="m.pct" data-off x="180" y="72" text-anchor="middle" class="m-pct">20%</text>
${ring.map((p) => dot(p, "none")).join("")}
<g data-id="m.lit" data-off>${ring.slice(0, 4).map((p) => dot(p, "#b9ffc2")).join("")}</g>
<path d="M118 262L166 308L246 206" fill="none" stroke="#f3fff4" stroke-width="40" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M118 262L166 308L246 206" fill="none" stroke="#212a33" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/>
<path data-id="m.fill" data-off d="M118 262L166 308L176 295" fill="none" stroke="#63d977" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

const tilt = [-52, 0, 0];
const intro = k.group(
  { id: "intro" },
  k.group({ id: "die", at: [-470, 30, 60], rot: [-52, 0, -9] }, k.box({ at: [-160, -160, 0], size: [320, 320, 10], color: "#4c7a52", topStyle: "background:url(tex/b05-die.jpg) center/cover;" })),
  k.group({ at: [0, 30, 60], rot: tilt }, k.plane({ at: [-180, -230, 0], size: [360, 420], html: meter, res: 2 })),
  k.group({ id: "ti", at: [470, 30, 60], rot: [-52, 0, 10] }, k.box({ at: [-112, -240, 0], size: [224, 480, 24], color: "#5d5f62", r: 26, topStyle: "background:url(tex/b05-ti84.jpg) center/100% 100%;" })),
);

const desk = k.group(
  { id: "desk", off: true },
  d.mat(),
  L.tableLegs(),
  L.lamp(),
  d.calculator(),
  k.group({ id: "pen", off: true }, d.pencil({ at: PENCIL })),
  k.group({ id: "paper", off: true }, d.sheet({ pc: false, cir: false })),
  k.group({ id: "bk", off: true }, d.book({ left: d.tablePage({ id: "ins", cols: L.INS_COLS, rows: L.PAGE10, widths: L.INS_WIDTHS, number: "10" }), right: d.tablePage({ id: "mem", cols: ["Address", "Data"], rows: L.PAGE11, widths: [1, 4.2], number: "11" }) })),
);

const world = [
  intro,
  k.group({ id: "lib", off: true }, L.hall({ shelves: false })),
  desk,
  L.cart({ off: true }),
  L.robot({ off: true, rot: [0, 0, -18] }),
  L.closedBook({ id: "mv", at: L.LIB.shelfSpot, size: [182, 296, 24], off: true }),
  k.label({ id: "tag.ctrl", at: [L.LIB.robot[0], L.LIB.robot[1], 250], text: "Control unit (controller)", off: true, stem: 14, scale: 3.4 }),
  k.label({ id: "tag.cart", at: [L.LIB.cart[0], L.LIB.cart[1], 170], text: "Cart", off: true, stem: 14, scale: 3.4 }),
  k.label({ id: "tag.shelves", at: [0, -2600, 900], text: "Bookshelves", off: true, scale: 9 }),
  k.label({ id: "tag.table", at: [0, 0, 260], text: "Table", off: true, stem: 12, scale: 3.4 }),
].join("");

const HOME = L.LIB.robot;
const steps = [
  { t: "5:59", head: "A super powerful calculator?", cam: "intro", say: "You may have heard that CPUs are like <b>super powerful calculators</b>. Here is the chip next to a calculator. Is that a good picture of a CPU?" },
  { t: "6:02", head: "Only 20% right", cam: "intro", show: ["m.pct", "m.lit", "m.fill"], flash: ["m.pct"], say: "The meter stops at <b>20%</b>. The calculator picture is only about 20% complete. It is missing some critical parts, so the video adds them one by one." },
  { t: "6:12", head: "Add a table", cam: "void", hide: ["intro"], show: ["lib", "desk", "tag.table"], say: "First, a <b>table</b> for the calculator to sit on. This calculator has only a few keys: 1, 0, R0 to R3 and some functions. You will use it a lot." },
  { t: "6:16", head: "A pencil and a sheet of paper", cam: "top", hide: ["tag.table"], show: ["pen", "paper"], say: "Next to the calculator come a <b>pencil</b> and a <b>sheet of paper</b>. The paper is still empty." },
  { t: "6:18", head: "Rows and rows of bookshelves", cam: "hall", show: ["hall.shelves", "tag.shelves"], say: "Next come rows and rows of <b>bookshelves</b> with thousands of books. The table now stands in the middle of a huge library." },
  { t: "6:26", head: "A cart", cam: "cart", hide: ["tag.shelves"], show: ["cart", "tag.cart"], say: "A white <b>cart</b> floats beside the table. It can carry a small stack of books between the shelves and the table." },
  { t: "6:31", head: "The robot: the control unit", cam: "robot", hide: ["tag.cart"], show: ["robot", "tag.ctrl"], say: "Finally, an automated robot. The video calls it the <b>control unit</b>, or controller. It does all the work in this library." },
  { t: "6:38", head: "It grabs a book from the shelves", cam: "shelf", hide: ["tag.ctrl"], show: ["mv"], set: { robot: { at: AT_SHELF, rot: [0, 0, -100] } }, run: [{ id: "mv", via: [L.LIB.shelfSpot, [1380, -200, -60], [1200, -60, 40], L.LIB.cartSpot], ms: 1900, delay: 500 }], say: "The controller can grab books from the bookshelves and move them to the <b>cart</b>. Watch the book leave the shelf and land on the cart." },
  { t: "6:41", head: "From the cart onto the table", cam: "cart", set: { robot: { at: [1400, 560, L.LIB.floor], rot: [0, 0, 40] } }, run: [{ id: "mv", via: [L.LIB.cartSpot, [800, 0, 160], BOOK_ON_TABLE], ms: 1700, delay: 300 }], say: "Then it moves a book from the cart onto the <b>table</b>. It can also put books back: table to cart, cart to shelf." },
  { t: "6:44", head: "The book is opened", cam: "top", hide: ["mv"], show: ["bk"], set: { robot: { at: HOME, rot: [0, 0, -18] } }, say: "On the table the book lies open. There is room for only <b>one open book</b>. Its pages are tables of small words and numbers." },
  { t: "6:45", head: "It reads the books", cam: "book", hi: ["ins.152"], say: "The controller can <b>read</b> the contents of each book. Here it reads line 152: store Register[0] in Address[164]." },
  { t: "6:48", head: "It writes on the paper and in the books", cam: "sheet", set: { "sheet.note": { text: "store Register [0] to Address [164]", css: { top: "150px", "font-size": "10.5px", color: "#2a2a2a", "text-align": "center" } } }, flash: ["sheet.note"], say: "It can <b>write</b> on the paper and in the books. The video shows the line it just read, written on the sheet of paper." },
  { t: "6:52", head: "It uses the calculator", cam: "calc", set: { "calc.lcd": { text: "10" } }, hi: ["calc.k0"], say: "And it can <b>use the calculator</b>. It presses the keys itself. Here it has typed 1 and then 0." },
  { t: "6:54", head: "A super-fast human", cam: "robot", show: ["tag.ctrl"], say: "Think of the controller as a <b>super-fast human</b>. The makers of the video say they are bad at animating humans, so it is a robot instead." },
  { t: "7:03", head: "All the parts of the analogy", cam: "hall", hide: ["tag.ctrl"], say: "Now all the parts are here: calculator, table, pencil, paper, one open book, cart, bookshelves and the controller. The next part says what each one stands for in a real computer." },
];

export default {
  id: "b05",
  part: "Part 5",
  title: "Analogy of a CPU",
  world,
  css:
    d.DESK_CSS +
    L.LIB_CSS +
    `
.k3-stage:has([data-id="intro"]:not(.off)){background:radial-gradient(120% 90% at 50% 40%,#2b3540 0%,#212a33 60%,#171d24 100%)}
.d-title{opacity:0}
.d-trow span{overflow:visible}
.d-reg{border-color:transparent!important}
.d-reg i,.d-reg b{opacity:0;border-color:transparent}
.m-pct{font:500 66px ui-rounded,"SF Pro Rounded",system-ui,sans-serif;fill:#b9ffc2;letter-spacing:2px}
.m-svg{filter:drop-shadow(0 0 7px rgba(140,255,160,.55))}
`,
  views: {
    intro: { at: [0, 20, 200], dist: 2050, pitch: 52 },
    void: { at: [0, 0, -180], dist: 4300, pitch: 78 },
    top: { at: [50, 70, 0], dist: 2050, pitch: 20 },
    hall: { at: [0, -300, 60], dist: 6400, pitch: 83 },
    cart: { at: [560, -40, -200], dist: 3900, pitch: 78, yaw: -16 },
    robot: { at: [-420, -100, -120], dist: 3900, pitch: 78, yaw: 10 },
    shelf: { at: [1150, 0, -150], dist: 4000, pitch: 72, yaw: -30 },
    book: { at: [407, -10, 0], dist: 760, pitch: 30 },
    sheet: { at: [0, 185, 0], dist: 700, pitch: 28 },
    calc: { at: [-395, -30, 10], dist: 760, pitch: 36 },
  },
  steps,
  note: "Redrawn from the video with its objects, colours, words and numbers. The die, the calculator and the book spines are pictures cut from the video. Added: the name plates, and the short path the book flies along. The video's glass roof is left out so that you can look into the hall from above.",
};
