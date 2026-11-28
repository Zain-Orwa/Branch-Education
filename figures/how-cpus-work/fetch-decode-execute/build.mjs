// Fig: the fetch, decode, execute desk from Branch Education's "How do CPUs Work?" (17:03-21:13),
// redrawn so it can be stepped. Same objects, colours, labels and numbers as the video.
// Build:  node build.mjs          → fde.html (dark card)
//         node build.mjs --light  → fde-light.html
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../../anatomy/kit/iso-kit.mjs";
import { kitScript } from "../../../anatomy/scripts/inline-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--light") ? "light" : "dark";

const WIDTH = 720;
const HEIGHT = 452;

// ── Truth: what the video shows ─────────────────────────────────────────────
// The book's instruction table (frame 17:24). The machine runs rows 1 to 5.
// Machine code is shown in the video only for row 3 (1000 0001) and row 5 (0011 0101).
const TABLE = [
  ["load", "Register[0]", "Address[161]"],
  ["load", "Register[1]", "Address[163]"],
  ["add", "Register[0]", "Register[1]"],
  ["store", "integerValue[0]", "Address[161]"],
  ["store", "Accumulator", "Address[21]"],
  ["add", "", "integerValue[1]"],
  ["move", "Register[0]", "Accumulator"],
  ["store", "Register[0]", "Address[188]"],
  ["load", "Register[0]", "Address[185]"],
  ["move", "Register[0]", "integerValue[7]"],
];
const PROGRAM = [
  { kind: "load", r: 0, addr: 161, cir: "load Address[161] to Register[0]", code: "" },
  { kind: "load", r: 1, addr: 163, cir: "load Address[163] to Register[1]", code: "" },
  { kind: "add", a: 0, b: 1, cir: "add  Register[0] to Register[1]", code: "10000001" },
  { kind: "storeValue", value: 0, addr: 161, cir: "store integerValue[0] in Address[161]", code: "" },
  { kind: "storeAcc", addr: 21, cir: "store Accumulator in Address[21]", code: "00110101" },
];
// The video shows R0 = 42 and R1 = 68; rows 1 and 2 say where they are loaded from.
const DATA = { 21: "", 161: "42", 163: "68" };
const DATA_ROWS = [[21, 120], [161, 138], [163, 156]];

// ── The video's colours (sampled from its frames) ───────────────────────────
const FETCH = "#5db8d6";
const DECODE = "#e08a4a";
const EXECUTE = "#4fc45e";
const INK = "#35353a";
const MATERIALS = {
  mat: { top: "#546b56", side: "#3d4f40", edge: "#2b382d" },
  wood: { top: "#7a4526", side: "#5a3018", edge: "#3a1d0d" },
  calc: { top: "#bcbcbf", side: "#919195", edge: "#5c5c60" },
  rim: { top: "#454448", side: "#2e2d30", edge: "#1c1b1e" },
  keyD: { top: "#5a585b", side: "#3e3c3f", edge: "#28272a" },
  keyL: { top: "#959296", side: "#6e6b70", edge: "#4d4b4f" },
  dec: { top: "#ece9e4", side: "#b9bab7", edge: "#8a8b88" },
  conn: { top: "#57545a", side: "#3a383c", edge: "#232225" },
  paper: { top: "#d9d7d8", side: "#b3b1b2", edge: "#959395" },
  cover: { top: "#8e956b", side: "#6a7050", edge: "#4b5038" },
  clock: { top: "#b4bab4", side: "#8a908a", edge: "#5c625c" },
  chrome: { top: "#d8dcd9", side: "#9ba29d", edge: "#6a706c" },
  pencil: { top: "#d9b76a", side: "#b08f48", edge: "#7a622e" },
  eraser: { top: "#cc5b68", side: "#9d3f4b", edge: "#6c2932" },
};

// ── Layout (world units; x to the right, y toward the viewer, z up) ─────────
const MAT = { x: 0, y: 0, w: 430, d: 296, r: 5 };
const BOARD = { x: 110, y: 6, w: 164, d: 50, r: 2 };
const DEC = [192, 92];
const DEC_R = 34;
const DEC_TOP = 9;
const CLK = [124, 78];
const CLK_R = 13;
const CLK_TOP = 8;
const CALC = { x: 14, y: 98, w: 84, d: 132, r: 5 };
const CALC_TOP = 8;
const KEY_H = 2.4;
const KEYS = [
  ["1", "1", 20, 148, 36, 15, "D", 9],
  ["0", "0", 20, 166, 36, 15, "D", 9],
  ["R0", "R0", 20, 184, 17, 18, "D", 7.4],
  ["R1", "R1", 39, 184, 17, 18, "D", 7.4],
  ["R2", "R2", 20, 205, 17, 18, "D", 7.4],
  ["R3", "R3", 39, 205, 17, 18, "D", 7.4],
  ["cmp", "Compare", 60, 148, 32, 11, "L", 2.6],
  ["xor", "XOR/XNOR", 60, 161, 15, 8, "L", 2],
  ["bit", "Bitwise", 77, 161, 15, 8, "L", 2],
  ["and", "AND/NAND", 60, 171, 15, 8, "L", 2],
  ["or", "OR/NOR", 77, 171, 15, 8, "L", 2],
  ["shl", "<<", 60, 181, 15, 8, "L", 4],
  ["shr", ">>", 77, 181, 15, 8, "L", 4],
  ["inc", "+1", 60, 191, 15, 8, "L", 4.4],
  ["dec", "-1", 77, 191, 15, 8, "L", 4.4],
  ["mul", "x", 60, 201, 32, 7, "L", 4.6],
  ["sub", "-", 60, 210, 32, 6.5, "L", 5],
  ["add", "+", 60, 218.5, 32, 6.5, "L", 5],
];
const SHEET = { x: 150, y: 166, w: 84, d: 116, r: 0.6 };
const SHEET_TOP = 0.5;
const REG_Y = [190.4, 201.4, 212.4, 223.4];
const BOOK = { x: 282, y: 98, w: 138, d: 140, r: 2 };
const PAGE_L = { x: 285, y: 101, w: 65, d: 134, r: 0.5 };
const PAGE_R = { x: 351, y: 101, w: 66, d: 134, r: 0.5 };
const PAGE_TOP = 3.4;
const ROW_Y = (index) => 120 + 10 * index;
const BIT_X = [0, 1, 2, 3, 5, 6, 7, 8].map((slot) => 176.4 + 3.9 * slot);

// Where a value travels: along the grey bus, between the connectors.
const ROUTES = {
  bookToSheet: [[276, 152], [198, 152], [198, 160]],
  sheetToDec: [[198, 160], [198, 129]],
  sheetToCalc: [[198, 160], [198, 152], [104, 152]],
  calcToBook: [[104, 152], [276, 152]],
  sheetToBook: [[198, 160], [198, 152], [276, 152]],
};

const P = k.fitProjection([...k.boxCorners(MAT, -3, 0), [BOARD.x, BOARD.y, 8], [BOARD.x + BOARD.w, BOARD.y, 8]], WIDTH, HEIGHT, { pad: 16, azimuth: 90, elevation: 60 });

// ── Helpers ─────────────────────────────────────────────────────────────────
const at = (point) => k.iso(point, P);
const S = (paths, material, style = {}) => k.solidSvg(paths, { className: "m-" + material, ...style });
const five = (value) => Math.round(value * 1e5) / 1e5;
const AX = k.axisVector(P, [1, 0, 0]);
const AY = k.axisVector(P, [0, 1, 0]);
const AZ = k.axisVector(P, [0, 0, 1]);
const O = at([0, 0, 0]);
// Everything flat (print on paper, ribbons, the grid) is drawn in plain x, y units inside one of these.
const planeMatrix = (z) => `matrix(${five(AX[0])} ${five(AX[1])} ${five(AY[0])} ${five(AY[1])} ${five(O[0] + AZ[0] * z)} ${five(O[1] + AZ[1] * z)})`;
const flat = (z, content) => `<g class="flat" transform="${planeMatrix(z)}">${content}</g>`;
const esc = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const text = (x, y, value, { size = 4, fill = INK, anchor = "start", weight = 400, part, fit, cls = "", spacing } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}"${part ? ` data-part="${part}"` : ""}${fit ? ` data-fit="${fit}"` : ""}${cls ? ` class="${cls}"` : ""}${spacing ? ` letter-spacing="${spacing}"` : ""}>${esc(value)}</text>`;
const rect = (x, y, w, h, style) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${style}/>`;
const rule = (x1, y1, x2, y2, style) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${style}/>`;
const mixHex = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

// ── The desk ────────────────────────────────────────────────────────────────
function mat() {
  const out = [`<path class="iso-halo" d="${k.haloOf(MAT, -3, 3, P)}"/>`];
  out.push(S(k.slabOf(MAT, -3, 3, P, 6, 0.8), "mat"));
  // The cutting-mat grid. Its glow takes the colour of the current step, as in the video.
  const lines = [];
  for (let x = 15; x < MAT.w; x += 20) lines.push(`M${x} 4V${MAT.d - 4}`);
  for (let y = 8; y < MAT.d; y += 20) lines.push(`M4 ${y}H${MAT.w - 4}`);
  const marks = [];
  for (let x = 15; x < MAT.w; x += 20) for (let y = 8; y < MAT.d; y += 20) marks.push(`M${x - 1.6} ${y}h3.2M${x} ${y - 1.6}v3.2`);
  out.push(flat(0, `<path class="fde-grid" d="${lines.join("")}"/><path class="fde-grid fde-grid-mark" d="${marks.join("")}"/>`));
  return out.join("");
}

function ribbons() {
  const out = [];
  const band = (d, colour, width) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round"/>`;
  const strand = (d, colour) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="1.5"/>`;
  const ORANGE = "#dc8f68", ORANGE_DARK = "#a9623f", GREY = "#bdb7b5", GREY_DARK = "#8a8583", RED = "#e06868";
  const turn = (i, side) => {
    const x = side < 0 ? 175 + 2.2 * i : 209 - 2.2 * i, y = 137 + 2.2 * i, r = 3 + 2.2 * i;
    return `M${x} 129V${y - r}Q${x} ${y} ${x + side * r} ${y}H${side < 0 ? 104 : 276}`;
  };
  // Control signals: orange, from the decoder to the calculator and to the book.
  for (const side of [-1, 1]) {
    out.push(band(`M${side < 0 ? 178.3 : 205.7} 129V134.3Q${side < 0 ? 178.3 : 205.7} 140.3 ${side < 0 ? 172.3 : 211.7} 140.3H${side < 0 ? 104 : 276}`, ORANGE_DARK, 8.4));
    for (let i = 0; i < 4; i++) out.push(strand(turn(i, side), ORANGE));
  }
  // The internal data, address and instruction bus: grey, with one red strand.
  out.push(band("M104 152H276", GREY_DARK, 10.4));
  for (let i = 0; i < 5; i++) out.push(strand(`M104 ${148 + 2.2 * i}H276`, GREY));
  out.push(strand("M104 158.6H276", RED));
  // Down the middle to the register sheet: orange, the red strand, then grey.
  out.push(band("M186.7 129V160", ORANGE_DARK, 6.2), band("M198 129V160", GREY_DARK, 10.6));
  for (let i = 0; i < 3; i++) out.push(strand(`M${184.5 + 2.2 * i} 129V160`, ORANGE));
  out.push(strand("M191.3 129V160", RED));
  for (let i = 0; i < 5; i++) out.push(strand(`M${193.6 + 2.2 * i} 129V160`, GREY));
  // Their names, written on the mat as in the video.
  out.push(text(146, 169, "Control Signals", { size: 4.6, fill: "#e6a37c", anchor: "end" }));
  out.push(text(238, 167.5, "Internal Data, Address,", { size: 3.5, fill: "#dfe3df" }), text(238, 172.4, "and Instruction Bus", { size: 3.5, fill: "#dfe3df" }));
  // Control signals switched on: the green arrows of the video.
  const glow = (name, d, head) => `<g data-part="ctl-${name}" opacity="0"><path class="fde-ctl" pathLength="1" d="${d}"/><path class="fde-ctl-head" d="${head}"/></g>`;
  out.push(glow("L", "M178.3 129V134.3Q178.3 140.3 172.3 140.3H109", "M105.4 140.3l5.2-3.4v6.8z"));
  out.push(glow("R", "M205.7 129V134.3Q205.7 140.3 211.7 140.3H271", "M274.6 140.3l-5.2-3.4v6.8z"));
  out.push(glow("D", "M186.7 129V155", "M186.7 158.8l-3.4-5.2h6.8z"));
  // The value on the move.
  const packet = (name) => `<g data-part="${name}" opacity="0"><rect class="fde-packet" x="-9" y="-4.2" width="18" height="8.4" rx="4.2"/>${text(0, 1.9, "", { size: 5, fill: "#16321c", anchor: "middle", weight: 600 })}</g>`;
  out.push(packet("pk0"), packet("pk1"));
  return flat(0.3, out.join(""));
}

function board() {
  const out = [S(k.slabOf(BOARD, 0, 6, P, 3, 0.6), "wood")];
  const row = 31, xs = [136, 192, 248], names = ["Fetch", "Decode", "Execute"], colours = [FETCH, DECODE, EXECUTE];
  const art = [rect(BOARD.x + 4, BOARD.y + 4, BOARD.w - 8, BOARD.d - 8, `rx="1.4" fill="#08080a"`)];
  art.push(`<defs><linearGradient id="fde-cycle" gradientUnits="userSpaceOnUse" x1="${xs[0]}" y1="0" x2="${xs[2]}" y2="0"><stop offset="0" stop-color="${FETCH}"/><stop offset=".5" stop-color="${DECODE}"/><stop offset="1" stop-color="${EXECUTE}"/></linearGradient></defs>`);
  art.push(`<path d="M${xs[0]} ${row}H${xs[2]}" stroke="url(#fde-cycle)" stroke-width="1.4" fill="none"/>`);
  art.push(`<path d="M${xs[2]} ${row + 5.5}V${row + 15}H${xs[0]}V${row + 9}" stroke="url(#fde-cycle)" stroke-width="1.4" fill="none" stroke-linejoin="round"/><path d="M${xs[0]} ${row + 6.4}l-3 4.6h6z" fill="${FETCH}"/>`);
  xs.forEach((x, index) => {
    art.push(`<circle data-part="step-${index}" cx="${x}" cy="${row}" r="4.6" fill="#08080a" stroke="${colours[index]}" stroke-width="1.6" style="--fde-on:${colours[index]}"/>`);
    art.push(text(x, row - 9, names[index], { size: 6.4, fill: colours[index], anchor: "middle", weight: 600 }));
  });
  out.push(flat(6, art.join("")));
  return out.join("");
}

function decoder() {
  const [x, y] = DEC;
  const out = [S(k.cylinder(x, y, DEC_R, 0, DEC_TOP, P, 72, 1), "dec")];
  const art = [text(x, y - 6, "Decoder", { size: 10, fill: "#3a3a3c", anchor: "middle", weight: 600 })];
  art.push(rect(x - 32, y - 1, 64, 9, `rx="1" fill="#2b2626"`), text(x, y + 5.3, "", { size: 3.9, fill: "#f2f2f2", anchor: "middle", part: "dec-text", fit: 60 }));
  art.push(rect(x - 20, y + 11, 40, 9, `rx="1" fill="#1d1a1a"`));
  // The bit-group frames the video draws around the machine code: 1 | 000 | 00 | 01.
  [[0, 0], [1, 3], [4, 5], [6, 7]].forEach(([from, to], index) =>
    art.push(rect(BIT_X[from] - 2.1, y + 12.1, BIT_X[to] - BIT_X[from] + 4.2, 6.8, `data-part="grp-${index}" rx=".8" fill="none" stroke="#ffffff" stroke-width=".6" opacity="0"`)));
  BIT_X.forEach((bx, index) => art.push(text(bx, y + 17.4, "", { size: 5.4, fill: "#f4f4f4", anchor: "middle", part: "bit-" + index, cls: "fde-mono" })));
  out.push(flat(DEC_TOP, art.join("")));
  // The connector where the ribbons leave.
  out.push(S(k.slabOf({ x: 172, y: 123, w: 40, d: 6, r: 1 }, 0, 4, P, 2, 0.3), "conn"));
  return out.join("");
}

function clock() {
  const [x, y] = CLK;
  const out = [S(k.cylinder(x, y, CLK_R, 0, CLK_TOP, P, 48, 0.8), "clock")];
  for (const dx of [-8, 8]) out.push(S(k.cylinder(x + dx, y - 9, 4.2, CLK_TOP, 3.4, P, 20, 0.4), "chrome"));
  const ticks = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ticks.push(`M${(x + Math.sin(a) * 8.6).toFixed(2)} ${(y - Math.cos(a) * 8.6).toFixed(2)}L${(x + Math.sin(a) * 10.2).toFixed(2)} ${(y - Math.cos(a) * 10.2).toFixed(2)}`);
  }
  const art = [`<circle class="fde-phase-fill" cx="${x}" cy="${y}" r="11"/>`, `<path d="${ticks.join("")}" stroke="#12301a" stroke-width=".7" fill="none"/>`];
  art.push(`<circle cx="${x}" cy="${y}" r="6.4" fill="#141414"/>`);
  // The square wave on its face: this is the clock signal.
  art.push(`<path class="fde-phase-line" d="M${x - 4} ${y + 2}h2.6v-4.2h3v4.2h2.6" fill="none" stroke-width="1.2" stroke-linejoin="round"/>`);
  art.push(`<line data-part="hand" x1="${x}" y1="${y - 6.8}" x2="${x}" y2="${y - 10.4}" stroke="#141414" stroke-width="1.3" stroke-linecap="round"/>`);
  out.push(flat(CLK_TOP, art.join("")));
  return out.join("");
}

const keyCap = (key, press) => {
  const [, , x, y, w, d, kind] = key;
  return k.solidSvg(k.slabOf({ x, y, w, d, r: kind === "D" ? 2 : 1.6 }, CALC_TOP, KEY_H - 1.7 * press, P, 3, 0.3), { className: "m-key" + kind });
};

function calculator() {
  const out = [];
  out.push(S(k.slabOf({ x: 20, y: 92, w: 72, d: 6, r: 1 }, 0, 5, P, 2, 0.3), "rim"));
  out.push(S(k.slabOf({ x: CALC.x - 2, y: CALC.y - 2, w: CALC.w + 4, d: CALC.d + 4, r: 6 }, 0, 2, P, 5), "rim"));
  out.push(S(k.slabOf(CALC, 2, CALC_TOP - 2, P, 5, 0.8), "calc"));
  const art = [rect(20, 104, 72, 38, `rx="3" fill="#232838"`)];
  art.push(text(56, 113.4, "Arithmetic Logic Unit", { size: 4.4, fill: "#f4f4f4", anchor: "middle", weight: 600 }));
  art.push(rect(27, 118, 58, 14, `data-part="lcd-glass" rx="1.5" fill="#8aa791" stroke="#dfe6e0" stroke-width=".8"`));
  art.push(text(82, 129.2, "", { size: 9, fill: "#1f3325", anchor: "end", part: "lcd", cls: "fde-mono", fit: 52 }));
  art.push(text(85, 138.6, "Accumulator", { size: 2.6, fill: "#f4f4f4", anchor: "end", weight: 600 }));
  out.push(flat(CALC_TOP, art.join("")));
  // Keys, back row first. Each key is a cap that can go down, with its label riding on it.
  [...KEYS].sort((a, b) => a[3] - b[3] || a[2] - b[2]).forEach((key) => {
    const [name, label, x, y, w, d, kind, size] = key;
    const mark = text(x + w / 2, y + d / 2 + size * 0.36, label, { size, fill: kind === "D" ? "#eeeeee" : "#f4f4f4", anchor: "middle", weight: kind === "D" ? 500 : 600 });
    out.push(`<g data-key="${name}"><g data-cap>${keyCap(key, 0)}</g><g class="flat" data-label transform="${planeMatrix(CALC_TOP + KEY_H)}">${mark}</g></g>`);
  });
  // The connector on its side, where the ribbons arrive.
  out.push(S(k.slabOf({ x: 98, y: 134, w: 6, d: 28, r: 1 }, 0, 4, P, 2, 0.3), "conn"));
  return out.join("");
}

function sheet() {
  const out = [S(k.slabOf({ x: 180, y: 160, w: 28, d: 6, r: 1 }, 0, 3, P, 2, 0.3), "conn")];
  out.push(S(k.slabOf(SHEET, 0, SHEET_TOP, P, 2), "paper", { crease: "none" }));
  const ink = `stroke="#5e5e62" stroke-width=".35"`;
  const art = [text(156, 178, "Register", { size: 6 })];
  [182, 193, 204, 215, 226].forEach((y) => art.push(rule(154, y, 230, y, ink)));
  art.push(rule(169, 182, 169, 226, ink));
  REG_Y.forEach((y, index) => {
    art.push(rect(169.4, y - 8.2, 60.4, 10.6, `data-part="reg-hl-${index}" class="fde-hl" opacity="0"`));
    art.push(text(156, y, `R${index}:`, { size: 4.2 }), text(173, y + 0.8, "", { size: 7.6, part: "reg-" + index, spacing: "1.2" }));
  });
  art.push(text(155, 243.4, "PC - Program Counter", { size: 5 }));
  art.push(rect(207, 235, 23, 12, `data-part="pc-box" fill="#e9eef3" stroke="#3b78b0" stroke-width=".8"`));
  art.push(text(218.5, 244.4, "001", { size: 7.2, anchor: "middle", part: "pc", spacing: ".5" }));
  art.push(text(155, 257, "Current Instruction Register - CIR", { size: 4.4, fit: 74 }));
  art.push(rect(154, 260, 76, 10, `data-part="cir-box" fill="none" stroke="#3f3f44" stroke-width=".5"`));
  art.push(text(156.4, 267.2, "", { size: 4.6, part: "cir", fit: 71 }));
  art.push(rect(154, 270, 50, 7.6, `fill="none" stroke="#3f3f44" stroke-width=".4"`));
  art.push(text(156, 275.5, "Machine code :", { size: 3.4 }), text(181, 275.5, "", { size: 3.8, part: "code", cls: "fde-mono" }));
  out.push(flat(SHEET_TOP, art.join("")));
  return out.join("");
}

function pencil() {
  const out = [flat(0, `<path d="M246 192L247.5 185.4L249 192z" fill="#e3c9a0"/><path d="M247 187.6L247.5 185.4L248 187.6z" fill="#2c2c2c"/>`)];
  out.push(S(k.slabOf({ x: 246, y: 192, w: 3, d: 56, r: 1.2 }, 0, 2.4, P, 2), "pencil"));
  out.push(S(k.slabOf({ x: 246, y: 248, w: 3, d: 3, r: 0.4 }, 0, 2.5, P, 2), "chrome"));
  out.push(S(k.slabOf({ x: 246, y: 251, w: 3, d: 6, r: 1.2 }, 0, 2.4, P, 2), "eraser"));
  return out.join("");
}

function book() {
  const out = [S(k.slabOf({ x: 276, y: 132, w: 6, d: 30, r: 1 }, 0, 4, P, 2, 0.3), "conn")];
  out.push(S(k.slabOf(BOOK, 0, 1.4, P, 3), "cover"));
  out.push(S(k.slabOf(PAGE_L, 1.4, PAGE_TOP - 1.4, P, 2), "paper", { crease: "none" }));
  out.push(S(k.slabOf(PAGE_R, 1.4, PAGE_TOP - 1.4, P, 2), "paper", { crease: "none" }));
  const ink = `stroke="#8d8b8c" stroke-width=".3"`;
  const art = [];
  // Left page: the pages of data.
  art.push(text(297, 111, "Address", { size: 3.2, weight: 700, anchor: "middle" }), text(312, 111, "Data", { size: 3.2, weight: 700 }));
  art.push(rule(307, 113, 307, 160, ink));
  DATA_ROWS.forEach(([addr, y]) => {
    art.push(rect(288, y - 6.4, 59, 8.6, `data-part="data-hl-${addr}" class="fde-hl" opacity="0"`));
    art.push(text(297, y, String(addr), { size: 4, anchor: "middle" }), text(312, y + 0.4, DATA[addr], { size: 5.2, part: "data-" + addr, spacing: ".6" }));
    art.push(rule(288, y + 2.2, 347, y + 2.2, ink));
  });
  art.push(text(297, 129.6, "⋮", { size: 4, anchor: "middle", fill: "#8d8b8c" }), text(297, 147.6, "⋮", { size: 4, anchor: "middle", fill: "#8d8b8c" }));
  art.push(text(317.5, 229, "10", { size: 2.8, anchor: "middle", fill: "#6d6b6c" }));
  // Right page: the instruction table, word for word.
  art.push(text(355.5, 111, "Address", { size: 2.6, weight: 700, anchor: "middle" }), text(361.6, 111, "Instruction", { size: 2.6, weight: 700 }), text(384.5, 111, "Operand 1", { size: 2.6, weight: 700, anchor: "middle" }), text(406.5, 111, "Operand 2", { size: 2.6, weight: 700, anchor: "middle" }));
  [360.6, 374, 395.6].forEach((x) => art.push(rule(x, 113, x, ROW_Y(TABLE.length - 1) + 3, ink)));
  TABLE.forEach(([name, one, two], index) => {
    const y = ROW_Y(index);
    art.push(rect(352, y - 6.6, 64, 9.2, `data-part="row-hl-${index}" class="fde-hl" opacity="0"`));
    art.push(`<g data-part="row-${index}">${text(355.5, y, String(index + 1), { size: 3.6, anchor: "middle" })}${text(361.6, y, name, { size: 3.4 })}${text(375, y, one, { size: 3.2, fit: 19.6 })}${text(396.4, y, two, { size: 3.2, fit: 19 })}</g>`);
    art.push(rule(352, y + 2.6, 416, y + 2.6, ink));
  });
  art.push(text(384, 229, "11", { size: 2.8, anchor: "middle", fill: "#6d6b6c" }));
  out.push(flat(PAGE_TOP, art.join("")));
  return out.join("");
}

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "The desk from the video, seen from above. On a green cutting mat: a calculator marked Arithmetic Logic Unit with an accumulator display; an alarm clock; a round white decoder; orange ribbons for control signals and a grey bus that join them to a sheet of paper with registers R0 to R3, the program counter and the current instruction register; a pencil; and an open book with a page of data and a page of instructions. A blackboard at the back shows the cycle: fetch, decode, execute.",
  body: [mat(), ribbons(), board(), decoder(), clock(), calculator(), sheet(), pencil(), book()],
});

// ── Camera: the views the figure moves between, as the video cuts between close-ups ──
const EDGE = (() => {
  const points = k.boxCorners(MAT, 0, 0).map(at), xs = points.map((point) => point[0]), ys = points.map((point) => point[1]);
  return [Math.min(...xs) + 3, Math.min(...ys) + 3, Math.max(...xs) - 3, Math.max(...ys) - 3];
})();
function viewOf([x0, y0, x1, y1], zTop = 10) {
  const points = [[x0, y0, 0], [x1, y0, 0], [x0, y1, 0], [x1, y1, 0], [x0, y0, zTop], [x1, y0, zTop]].map(at);
  const xs = points.map((point) => point[0]), ys = points.map((point) => point[1]);
  let w = Math.max(...xs) - Math.min(...xs) + 16, h = Math.max(...ys) - Math.min(...ys) + 16;
  if (w / h > WIDTH / HEIGHT) h = (w * HEIGHT) / WIDTH; else w = (h * WIDTH) / HEIGHT;
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  // Keep the view on the mat, so a close-up never shows the bare card beside it.
  const hold = (from, size, low, high) => (size >= high - low ? (low + high - size) / 2 : Math.min(Math.max(from, low), high - size));
  return [hold(cx - w / 2, w, EDGE[0], EDGE[2]), hold(cy - h / 2, h, EDGE[1], EDGE[3]), w, h].map((value) => Math.round(value * 10) / 10);
}
const VIEWS = {
  all: [0, 0, WIDTH, HEIGHT],
  sheet: viewOf([138, 150, 262, 286], 2),
  book: viewOf([274, 94, 424, 242], 4),
  decoder: viewOf([122, 48, 262, 212]),
  alu: viewOf([8, 88, 240, 234]),
  data: viewOf([142, 94, 424, 240], 4),
};

// ── Live behaviour ──────────────────────────────────────────────────────────
// The whole live script sits in one block, so its names cannot clash with the kit's.
const live = `
{
const P = ${JSON.stringify(P)};
const PROGRAM = ${JSON.stringify(PROGRAM)};
const DATA0 = ${JSON.stringify(DATA)};
const KEYS = ${JSON.stringify(KEYS)};
const ROUTES = ${JSON.stringify(ROUTES)};
const VIEWS = ${JSON.stringify(VIEWS)};
const CALC_TOP = ${CALC_TOP}, KEY_H = ${KEY_H}, CLOCK_AT = "${CLK[0]} ${CLK[1]}";
const PLANE = ${JSON.stringify({ ax: AX, ay: AY, az: AZ, o: O })};
const COLOURS = ["", "${FETCH}", "${DECODE}", "${EXECUTE}"];
const k = { slabOf, solidSvg };
const keyCap = ${keyCap.toString()};
const planeMatrix = (z) => "matrix(" + [PLANE.ax[0], PLANE.ax[1], PLANE.ay[0], PLANE.ay[1], PLANE.o[0] + PLANE.az[0] * z, PLANE.o[1] + PLANE.az[1] * z].map((v) => v.toFixed(5)).join(" ") + ")";

const stage = document.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const part = (name) => svg.querySelector('[data-part="' + name + '"]');
const readout = document.querySelector("[data-readout]");
const sayLine = document.querySelector("[data-say]");
const lists = [...document.querySelectorAll("[data-list]")];
const followButton = document.querySelector("[data-do=follow]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const el = {
  pc: part("pc"), pcBox: part("pc-box"), cir: part("cir"), cirBox: part("cir-box"), code: part("code"), lcd: part("lcd"), lcdGlass: part("lcd-glass"), hand: part("hand"),
  decText: part("dec-text"), bits: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => part("bit-" + i)), groups: [0, 1, 2, 3].map((i) => part("grp-" + i)),
  reg: [0, 1, 2, 3].map((i) => part("reg-" + i)), regHl: [0, 1, 2, 3].map((i) => part("reg-hl-" + i)),
  rows: PROGRAM.map((_, i) => part("row-" + i)), rowHl: PROGRAM.map((_, i) => part("row-hl-" + i)),
  data: Object.fromEntries(Object.keys(DATA0).map((a) => [a, part("data-" + a)])), dataHl: Object.fromEntries(Object.keys(DATA0).map((a) => [a, part("data-hl-" + a)])),
  steps: [0, 1, 2].map((i) => part("step-" + i)), ctl: { L: part("ctl-L"), R: part("ctl-R"), D: part("ctl-D") }, packets: [part("pk0"), part("pk1")],
  keys: Object.fromEntries(KEYS.map((key) => [key[0], svg.querySelector('[data-key="' + key[0] + '"]')])),
};
// Squeeze any print that is wider than its place on the page, as a typesetter would.
function fitText(node) {
  const max = Number(node.dataset.fit);
  node.removeAttribute("textLength"); node.removeAttribute("lengthAdjust");
  if (max && node.textContent && node.getComputedTextLength() > max) { node.setAttribute("textLength", String(max)); node.setAttribute("lengthAdjust", "spacingAndGlyphs"); }
}
svg.querySelectorAll("text[data-fit]").forEach(fitText);

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const seg = (t, from, to) => { const x = clamp01((t - from) / (to - from)); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + (b - a) * t;
const pulse = (t, from, to) => Math.sin(clamp01((t - from) / (to - from)) * Math.PI);
const pad3 = (n) => String(n).padStart(3, "0");
const spaced = (bits) => bits.slice(0, 4) + " " + bits.slice(4);
function along(points, t) {
  const lengths = points.slice(1).map((point, i) => Math.hypot(point[0] - points[i][0], point[1] - points[i][1]));
  let left = clamp01(t) * lengths.reduce((sum, length) => sum + length, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] || i === lengths.length - 1) { const share = lengths[i] ? clamp01(left / lengths[i]) : 0; return [mix(points[i][0], points[i + 1][0], share), mix(points[i][1], points[i + 1][1], share)]; }
    left -= lengths[i];
  }
  return points[0];
}

// The model: what the machine holds once the current step is complete.
const fresh = () => ({ pc: 1, cir: 0, reg: [null, null, null, null], acc: null, mem: Object.assign({}, DATA0), next: 1, done: false });
// The view: what the desk shows right now.
const firstView = () => ({
  phase: 0, name: "ready", view: "all", turns: 0, pc: "001", pcGlow: 0, cir: "", cirGlow: 0, code: "",
  row: -1, dec: "", bits: "", groups: 0, ctl: { L: 0, R: 0, D: 0 }, reg: ["", "", "", ""], regHl: -1, lcd: "", lcdGlow: 0,
  data: Object.assign({}, DATA0), dataHl: "", keys: {}, packets: [null, null],
});
let M = fresh(), V = firstView(), anim = null, follow = true;
const say = (text) => { if (sayLine.textContent !== text) sayLine.textContent = text; };
const packet = (route, label, t, from, to) => (t > from && t < to ? { at: along(ROUTES[route], seg(t, from, to)), label, fade: Math.min(1, (t - from) / 0.04, (to - t) / 0.04) } : null);

function begin() {
  if (anim) { anim.apply(1); anim = null; }
  if (M.done) { M = fresh(); V = Object.assign(firstView(), { turns: V.turns }); say("Back at the start: the program counter is 001 and the registers are empty."); return; }
  const turns0 = V.turns;
  const common = (t) => { V.turns = turns0 + seg(t, 0, 0.12) / 3; };
  let apply, seconds;
  if (M.next === 1) {
    const n = M.pc, line = PROGRAM[n - 1];
    M.cir = n; M.pc = n + 1; M.next = 2;
    V.phase = 1; V.name = "fetch";
    say("Fetch. The controller uses the value in the program counter, " + pad3(n) + ", to find instruction " + n + " in the book. It copies that instruction into the current instruction register, and the program counter goes up by one, to " + pad3(n + 1) + ".");
    apply = (t) => {
      common(t);
      V.ctl = { L: 0, R: 0, D: 0 }; V.groups = 0; V.regHl = -1; V.dataHl = ""; V.lcdGlow = 0; V.keys = {};
      V.view = t < 0.2 ? "sheet" : t < 0.52 ? "book" : "sheet";
      V.pcGlow = Math.max(pulse(t, 0.02, 0.26), pulse(t, 0.82, 1));
      V.row = t > 0.24 && t < 0.98 ? n - 1 : -1;
      V.packets = [packet("bookToSheet", line.cir.split(" ")[0], t, 0.4, 0.68), null];
      const typed = seg(t, 0.66, 0.82);
      if (t > 0.6) { V.cir = line.cir.slice(0, Math.round(line.cir.length * typed)); V.code = typed >= 1 ? (line.code ? spaced(line.code) : "not shown") : ""; }
      V.cirGlow = pulse(t, 0.62, 0.9);
      if (t > 0.3) { V.dec = ""; V.bits = ""; }
      V.pc = t < 0.88 ? pad3(n) : pad3(n + 1);
    };
    seconds = 5.2;
  } else if (M.next === 2) {
    const line = PROGRAM[M.cir - 1];
    M.next = 3;
    V.phase = 2; V.name = "decode";
    const targets = line.kind === "add" ? ["L", "D"] : line.kind === "load" ? ["R", "D"] : line.kind === "storeAcc" ? ["L", "R"] : ["R"];
    const meaning = line.kind === "add" ? "The first bit, 1, says: use the ALU. The next three bits, 000, say: add. The last four bits, 00 and 01, say: send register 0 and register 1 to the ALU."
      : line.kind === "storeAcc" ? "The video shows this code: " + spaced(line.code) + ". Its last five bits, 10101, are 21 in binary: the address."
      : "The video does not show the machine code of this instruction, so the display stays empty.";
    say("Decode. The instruction in the CIR is fed into the instruction decoder, a part of the controller. It reads what the machine code means and produces the control signals. " + meaning);
    apply = (t) => {
      common(t);
      V.view = "decoder"; V.row = -1; V.pcGlow = 0; V.cirGlow = pulse(t, 0, 0.3);
      V.packets = [packet("sheetToDec", line.code ? "code" : line.cir.split(" ")[0], t, 0.06, 0.3), null];
      if (t > 0.3) { V.dec = line.cir; V.bits = line.code; }
      V.groups = line.kind === "add" ? (t > 0.74 ? 4 : t > 0.6 ? 3 : t > 0.48 ? 2 : t > 0.36 ? 1 : 0) : 0;
      for (const name of ["L", "R", "D"]) V.ctl[name] = targets.includes(name) ? seg(t, 0.68, 0.96) : 0;
    };
    seconds = 4.2;
  } else {
    const line = PROGRAM[M.cir - 1];
    M.next = 1; M.done = M.cir === PROGRAM.length;
    V.phase = 3; V.name = "execute";
    const tail = M.done ? " The video stops here; the next tick starts again from instruction 1." : "";
    if (line.kind === "load") {
      const value = M.mem[line.addr];
      M.reg[line.r] = Number(value);
      say("Execute. The control signals and timing signals complete the load: the value at address " + line.addr + ", " + value + ", travels over the bus and is written into register " + line.r + ".");
      apply = (t) => {
        common(t);
        V.view = t < 0.34 ? "book" : "data";
        V.dataHl = t > 0.06 && t < 0.5 ? String(line.addr) : "";
        V.packets = [packet("bookToSheet", value, t, 0.34, 0.7), null];
        V.regHl = t > 0.66 && t < 0.98 ? line.r : -1;
        if (t > 0.72) V.reg[line.r] = value;
      };
      seconds = 4.6;
    } else if (line.kind === "add") {
      const a = M.reg[line.a], b = M.reg[line.b], sum = a + b;
      M.acc = sum;
      say("Execute. The control signals and timing signals send the value in register 0, " + a + ", to the ALU, and then the value in register 1, " + b + ". The ALU adds them, and a later timing signal saves the result, " + sum + ", in the accumulator.");
      apply = (t) => {
        common(t);
        V.view = "alu";
        V.regHl = t < 0.3 ? line.a : t > 0.36 && t < 0.66 ? line.b : -1;
        V.packets = [packet("sheetToCalc", String(a), t, 0.06, 0.3), packet("sheetToCalc", String(b), t, 0.4, 0.64)];
        V.keys = { R0: pulse(t, 0.28, 0.38), add: pulse(t, 0.36, 0.46), R1: pulse(t, 0.62, 0.72) };
        V.lcd = t < 0.3 ? "" : t < 0.4 ? String(a) : t < 0.66 ? a + " +" : t < 0.84 ? a + " + " + b : String(sum);
        V.lcdGlow = pulse(t, 0.8, 1);
      };
      seconds = 5.6;
    } else if (line.kind === "storeAcc") {
      const value = String(M.acc);
      M.mem[line.addr] = value;
      say("Execute. The value in the accumulator, " + value + ", is stored in a memory address. In the picture of the video: the number on the calculator display is written into the pages of data in the book, at address " + line.addr + "." + tail);
      apply = (t) => {
        common(t);
        V.view = t < 0.3 ? "alu" : "data";
        V.lcdGlow = pulse(t, 0.02, 0.36);
        V.packets = [packet("calcToBook", value, t, 0.24, 0.66), null];
        V.dataHl = t > 0.62 && t < 0.98 ? String(line.addr) : "";
        if (t > 0.7) V.data[line.addr] = value;
      };
      seconds = 5;
    } else {
      const value = String(line.value), was = V.data[line.addr];
      M.mem[line.addr] = value;
      say("Execute. The integer value " + value + " is part of the instruction itself. It travels over the bus and is stored at address " + line.addr + ", over the " + was + " that was there." + tail);
      apply = (t) => {
        common(t);
        V.view = "data";
        V.cirGlow = pulse(t, 0.02, 0.3);
        V.packets = [packet("sheetToBook", value, t, 0.2, 0.62), null];
        V.dataHl = t > 0.58 && t < 0.98 ? String(line.addr) : "";
        if (t > 0.68) V.data[line.addr] = value;
      };
      seconds = 4.6;
    }
    const inner = apply;
    apply = (t) => { inner(t); if (t >= 1) { V.ctl = { L: 0, R: 0, D: 0 }; V.groups = 0; V.keys = {}; } };
  }
  anim = { t: 0, seconds, apply };
  if (still.matches) { apply(1); anim = null; }
}

// Write the view to the page, touching only what changed.
const seen = new Map();
const put = (node, name, value) => {
  const known = seen.get(node) || seen.set(node, {}).get(node);
  if (known[name] === value) return;
  known[name] = value;
  if (value === null) node.removeAttribute(name); else node.setAttribute(name, value);
};
const write = (node, text) => { if (node.textContent !== text) { node.textContent = text; if (node.dataset.fit) fitText(node); } };
const glow = (node, amount) => { put(node, "data-glow", amount > 0.02 ? "" : null); node.style.setProperty("--glow", amount.toFixed(2)); };
const camera = VIEWS.all.slice();
function render(dt) {
  if (V.phase) svg.style.setProperty("--phase", COLOURS[V.phase]); else svg.style.removeProperty("--phase");
  el.steps.forEach((node, i) => put(node, "data-on", V.phase === i + 1 ? "" : null));
  lists.forEach((node, i) => { if (node.hasAttribute("data-now") !== (V.phase === i + 1)) node.toggleAttribute("data-now", V.phase === i + 1); });
  put(el.hand, "transform", "rotate(" + (V.turns * 360).toFixed(1) + " " + CLOCK_AT + ")");
  write(el.pc, V.pc); glow(el.pcBox, V.pcGlow);
  write(el.cir, V.cir); write(el.code, V.code); glow(el.cirBox, V.cirGlow);
  el.rows.forEach((node, i) => { put(node, "data-on", V.row === i ? "" : null); put(el.rowHl[i], "opacity", V.row === i ? "1" : "0"); });
  write(el.decText, V.dec);
  const digits = (V.bits || "").padEnd(8, " ");
  el.bits.forEach((node, i) => write(node, V.dec && !V.bits ? "-" : digits[i].trim()));
  el.groups.forEach((node, i) => put(node, "opacity", V.groups > i ? "1" : "0"));
  for (const name of ["L", "R", "D"]) {
    const amount = V.ctl[name];
    put(el.ctl[name], "opacity", amount > 0.01 ? "1" : "0");
    put(el.ctl[name].firstChild, "stroke-dashoffset", (1 - amount).toFixed(3));
    put(el.ctl[name].lastChild, "opacity", amount > 0.97 ? "1" : "0");
  }
  V.reg.forEach((value, i) => { write(el.reg[i], value); put(el.regHl[i], "opacity", V.regHl === i ? "1" : "0"); });
  write(el.lcd, V.lcd); glow(el.lcdGlass, V.lcdGlow);
  for (const addr in V.data) { write(el.data[addr], V.data[addr]); put(el.dataHl[addr], "opacity", V.dataHl === addr ? "1" : "0"); }
  KEYS.forEach((key) => {
    const press = String(Math.round((V.keys[key[0]] || 0) * 20) / 20), node = el.keys[key[0]];
    if ((node.dataset.at || "0") === press) return;
    node.dataset.at = press;
    node.querySelector("[data-cap]").innerHTML = keyCap(key, Number(press));
    node.querySelector("[data-label]").setAttribute("transform", planeMatrix(CALC_TOP + KEY_H - 1.7 * Number(press)));
    node.toggleAttribute("data-down", Number(press) > 0.3);
  });
  V.packets.forEach((item, i) => {
    const node = el.packets[i];
    if (!item) { put(node, "opacity", "0"); return; }
    node.setAttribute("transform", "translate(" + item.at[0].toFixed(2) + " " + item.at[1].toFixed(2) + ")");
    write(node.lastChild, String(item.label));
    put(node, "opacity", item.fade.toFixed(2));
  });
  // The camera eases toward the part of the desk where the step is happening.
  const target = VIEWS[follow ? V.view : "all"], ease = still.matches ? 1 : dt === undefined ? 0 : 1 - Math.exp(-dt / 0.32);
  let moving = false;
  for (let i = 0; i < 4; i++) {
    camera[i] = mix(camera[i], target[i], ease);
    if (Math.abs(target[i] - camera[i]) < 0.05) camera[i] = target[i]; else moving = true;
  }
  put(svg, "viewBox", camera.map((value) => value.toFixed(1)).join(" "));
  const text = V.name + " · PC " + V.pc + (V.lcd ? " · ACC " + V.lcd : "");
  if (readout.textContent !== text) readout.textContent = text;
  return moving;
}

let frame = 0, last = 0, visible = false, touring = !still.matches, rest = 0, idle = 0;
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  if (anim) {
    anim.t = Math.min(1, anim.t + dt / anim.seconds);
    anim.apply(anim.t);
    if (anim.t >= 1) { anim = null; rest = 0; }
  } else if (touring) {
    rest += dt;
    if (rest > 2.4) begin();
  }
  const moving = render(dt);
  frame = visible && (anim || touring || moving) ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
const quiet = () => { touring = false; clearTimeout(idle); idle = setTimeout(() => { touring = !still.matches; rest = 0; run(); }, 15000); };
const step = () => { quiet(); begin(); render(); run(); };
const reset = () => { quiet(); anim = null; M = fresh(); V = firstView(); say("Back at the start: the program counter is 001 and the registers are empty."); render(); run(); };
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
stage.addEventListener("click", step);
stage.addEventListener("keydown", (event) => {
  if (event.key === " " || event.key === "Enter" || event.key === "ArrowRight") { event.preventDefault(); step(); }
  if (event.key === "Home" || event.key === "Escape") { event.preventDefault(); reset(); }
});
document.querySelector("[data-do=step]").addEventListener("click", step);
document.querySelector("[data-do=reset]").addEventListener("click", reset);
followButton.addEventListener("click", () => { follow = !follow; followButton.setAttribute("aria-pressed", String(follow)); followButton.textContent = follow ? "Camera: follows the step" : "Camera: whole desk"; render(); run(); });

// Inside the study page the figure sits in a frame: fit the frame to the figure.
try {
  if (window.frameElement) {
    document.body.classList.add("fde-embed");
    // Follow the study page: a light page gets the light card, a dark page the dark one.
    const back = (node) => { for (; node; node = node.parentElement) { const c = getComputedStyle(node).backgroundColor.match(/[\\d.]+/g); if (c && (c.length < 4 || Number(c[3]) > 0.5)) return c; } return null; };
    const c = back(window.frameElement.parentElement);
    if (c) document.body.dataset.theme = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2] > 140 ? "light" : "dark";
    const fit = () => { window.frameElement.style.height = Math.ceil(document.body.getBoundingClientRect().height) + "px"; };
    new ResizeObserver(fit).observe(document.body);
    fit();
  }
} catch (error) {}
render();
}
`;

// ── The card and the page ───────────────────────────────────────────────────
const materialCss = Object.entries(MATERIALS)
  .map(([name, { top, side, edge }]) => {
    const pick = `.iso-solid.m-${name}>`;
    return (
      `${pick}.iso-fill{fill:${side}}${pick}.iso-top{fill:${top}}` +
      [0.34, 0.2, 0.08, 0].map((dark, shade) => `${pick}.iso-shade[data-shade="${shade}"]{fill:${mixHex(side, "#000000", dark)}}`).join("") +
      `${pick}.iso-edge{stroke:${edge}}${pick}.iso-crease,${pick}.iso-bevel{stroke:${mixHex(top, "#ffffff", 0.45)}}`
    );
  })
  .join("");

const CSS = `
${materialCss}
.iso-stage{cursor:pointer;outline:none;touch-action:pan-y;-webkit-tap-highlight-color:transparent}
.iso-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:6px}
.iso-stage .iso-svg{overflow:hidden;--phase:#9fc7b4}
.flat path,.flat line,.flat rect,.flat circle{vector-effect:none}
.flat text{font-family:"Avenir Next","Segoe UI",system-ui,-apple-system,sans-serif}
.flat text.fde-mono{font-family:ui-monospace,"SF Mono",Menlo,Consolas,monospace}
.fde-grid{fill:none;stroke:var(--phase);stroke-width:.45;opacity:.3;transition:stroke .5s}
.fde-grid-mark{stroke-width:.7;opacity:.75}
.fde-phase-fill{fill:var(--phase);transition:fill .5s}
.fde-phase-line{stroke:var(--phase);transition:stroke .5s}
.fde-ctl{fill:none;stroke:#8dff97;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1 1}
.fde-ctl-head{fill:#8dff97;transition:opacity .2s}
.fde-packet{fill:#f4fff5;stroke:var(--phase);stroke-width:1.1}
.fde-hl{fill:var(--phase);fill-opacity:.34;transition:opacity .3s}
[data-part^="row-"] text{transition:fill .3s}
[data-part^="row-"][data-on] text{fill:#b3471f}
[data-part^="grp-"]{transition:opacity .25s}
[data-part^="step-"]{transition:fill .35s}
[data-part^="step-"][data-on]{fill:var(--fde-on)}
[data-glow]{stroke:var(--phase);stroke-width:calc(.6px + var(--glow,0) * .7px)}
[data-key][data-down] .iso-top{filter:brightness(1.25)}
.fde-panel{display:grid;gap:14px;margin:16px 0 20px}
.fde-say{margin:0;min-height:6.4em;color:var(--anatomy-strong);font-size:15px;line-height:1.6}
.fde-row{display:flex;flex-wrap:wrap;gap:8px}
.fde-chip,.fde-button{font:inherit;font-size:12.5px;line-height:1;padding:8px 11px;border-radius:999px;border:1px solid var(--anatomy-lo);background:transparent;color:var(--anatomy-text);cursor:pointer}
.fde-chip:hover,.fde-chip:focus-visible{border-color:var(--anatomy-strong);color:var(--anatomy-strong);outline:none}
.fde-button{border-color:var(--anatomy-strong);color:var(--anatomy-strong)}
.fde-button:hover,.fde-button:focus-visible{background:var(--anatomy-strong);color:var(--anatomy-card);outline:none}
.fde-board{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.fde-list{margin:0;padding:10px 12px;border-radius:6px;background:#08080a;border:2px solid #5a3018;opacity:.5;transition:opacity .35s}
.fde-list[data-now]{opacity:1}
.fde-list h3{margin:0 0 6px;font-size:14px;font-weight:600;color:var(--c)}
.fde-list ul{margin:0;padding:0;list-style:none;font-size:12.5px;line-height:1.5;color:var(--c)}
.fde-list li::before{content:"▸ "}
.fde-legend{display:flex;flex-wrap:wrap;gap:6px 18px;color:var(--anatomy-muted);font-size:13px}
.fde-legend i{display:inline-block;width:18px;height:6px;border-radius:2px;margin-right:7px;vertical-align:middle}
body.fde-embed .iso-page{margin:0 auto;padding:4px 0 12px;width:min(760px,100% - 8px)}
body.fde-embed .iso-figure{margin-top:4px}
@media (max-width:560px){.fde-board{grid-template-columns:1fr}}
`;

const figure = k.plateHtml({
  fig: "Fig 1",
  title: "Fetch · decode · execute",
  hint: "Click, or press Space: one clock tick",
  readout: "ready · PC 001",
  caption:
    "Redrawn from the desk in Branch Education's \"How do CPUs Work?\" (17:03 to 21:13), with the same objects, colours and labels, so you can step it yourself. Instructions 1 to 5, the values 42, 68 and 110, and the machine codes 1000 0001 and 0011 0101 are the video's. Two things are added here: the video shows no machine code for instructions 1, 2 and 4, and its left page is blank at this moment; the page of data is drawn so you can see where 42 and 68 come from and where 110 goes.",
  body: `<div class="iso-stage" tabindex="0" role="button" aria-label="The fetch, decode, execute desk from the video. Press Space or Enter for one clock tick, Home to start again.">${svg}</div>`,
});

const panel = `<div class="fde-panel">
<p class="fde-say" data-say aria-live="polite">Each clock tick does one step: fetch, then decode, then execute. The desk runs by itself; click it, or press Space, to step it yourself.</p>
<div class="fde-row"><button type="button" class="fde-button" data-do="step">One tick</button><button type="button" class="fde-chip" data-do="reset">Start again</button><button type="button" class="fde-chip" data-do="follow" aria-pressed="true">Camera: follows the step</button></div>
<div class="fde-board" aria-label="The video's blackboard">
<div class="fde-list" data-list style="--c:${FETCH}"><h3>Fetch</h3><ul><li>Use PC to find Instruction</li><li>Copy Instruction into CIR</li><li>Increase PC by 1</li></ul></div>
<div class="fde-list" data-list style="--c:${DECODE}"><h3>Decode</h3><ul><li>Part of CPU Controller</li><li>Reads in Instruction from CIR</li><li>Interprets Machine Code</li><li>Produces the Control Signals</li></ul></div>
<div class="fde-list" data-list style="--c:${EXECUTE}"><h3>Execute</h3><ul><li>Control signals and timing signals complete the instruction</li></ul></div>
</div>
<div class="fde-legend"><span><i style="background:#dc8f68"></i>Control signals</span><span><i style="background:#bdb7b5"></i>Internal data, address and instruction bus</span><span><i style="background:#8dff97"></i>A control signal switched on</span></div>
</div>`;

const file = theme === "light" ? "fde-light.html" : "fde.html";
writeFileSync(
  join(HERE, file),
  k.pageHtml({ title: "Fetch, decode, execute", theme, width: 760, body: `<style>${CSS}</style>${figure.replace("<figcaption", panel + "<figcaption")}`, script: kitScript() + live }),
);
console.log("wrote", file);
