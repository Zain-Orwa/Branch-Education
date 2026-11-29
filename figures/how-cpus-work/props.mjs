// The desk from the video, as 3D objects for the kit3d stage.
// Colours were sampled from the video's frames. Every text is the video's own.
//
// The desk is centred on the world origin: x from -600 to 600, y from -400 (back) to 400 (front),
// the green mat is at z = 0. DESK holds the standard place of each object, so the parts agree.
import * as k from "../kit3d/stage.mjs";

export const C = {
  slate: "#232936", mat: "#546b56", wood: "#7a4526",
  calc: "#bcbcbf", panel: "#232838", lcd: "#8aa791", keyD: "#5a585b", keyL: "#959296",
  dec: "#ece9e4", strip: "#2b2626", orange: "#dc8f68", bus: "#bdb7b5", red: "#e06868",
  paper: "#d9d7d8", pcBlue: "#3b78b0", cover: "#8e956b",
  fetch: "#5db8d6", decode: "#e08a4a", execute: "#4fc45e", glow: "#8dff97",
};

export const DESK = {
  board: [-350, -398, 0],
  decoder: [0, -170, 0],
  clock: [-172, -196, 0],
  calc: [-490, -150, 0],
  sheet: [-110, 20, 0],
  pencil: [132, 70, 0],
  book: [225, -150, 0],
  // Where a value travels (z = 3 keeps it just above the ribbon).
  route: {
    bookToSheet: [[184, -36, 3], [0, -36, 3], [0, 24, 3]],
    sheetToBook: [[0, 24, 3], [0, -36, 3], [184, -36, 3]],
    sheetToDecoder: [[0, 24, 3], [0, -74, 3]],
    decoderToSheet: [[0, -74, 3], [0, 24, 3]],
    sheetToCalc: [[0, 24, 3], [0, -36, 3], [-258, -36, 3]],
    calcToSheet: [[-258, -36, 3], [0, -36, 3], [0, 24, 3]],
    calcToBook: [[-258, -36, 3], [184, -36, 3]],
    bookToCalc: [[184, -36, 3], [-258, -36, 3]],
  },
};

// ---------- the table top ----------
// The wooden edge and the green cutting mat with its grid. `grid: false` leaves the mat plain.
export function mat({ w = 1200, d = 800, grid = true } = {}) {
  const lines = grid
    ? `<svg width="${w}" height="${d}" style="position:absolute;left:0;top:0"><defs><pattern id="mat-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="rgba(235,255,235,.16)" stroke-width="1"/><path d="M20 0V40M0 20H40" fill="none" stroke="rgba(235,255,235,.06)" stroke-width="1"/></pattern></defs><rect width="${w}" height="${d}" fill="url(#mat-grid)"/></svg>`
    : "";
  return [
    k.box({ at: [-w / 2 - 16, -d / 2 - 16, -24], size: [w + 32, d + 32, 22], color: C.wood, r: 10 }),
    k.plane({ at: [-w / 2, -d / 2, 0], size: [w, d], bg: `radial-gradient(90% 90% at 45% 40%, #5d765f, ${C.mat} 60%, #46594a)`, r: 4, html: lines, res: 1, cls: "d-mat" }),
  ].join("");
}

// ---------- the ribbons between the objects ----------
// Grey: the internal data, address and instruction bus. Orange: the control signals.
// Three green arrows can be shown on the control ribbons: sig.left (to the calculator),
// sig.right (to the book) and sig.down (to the sheet).
export function bus({ labels = true } = {}) {
  const X = 310; // the plane starts at world x = -310, y = -100
  const Y = 100;
  const p = (x, y) => `${x + X},${y + Y}`;
  const ribbon = (d, colour, width) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linejoin="round"/>`;
  const strands = (d, width) => [-1, 0, 1].map((i) => `<path d="${d}" fill="none" stroke="rgba(0,0,0,.16)" stroke-width="0.7" transform="translate(0,${(i * width) / 4})"/>`).join("");
  const grey = `M${p(-300, -36)} H${X + 225}`;
  const left = `M${p(-22, -96)} V${Y - 58} H${X - 300}`;
  const right = `M${p(22, -96)} V${Y - 58} H${X + 225}`;
  const arrow = (id, d) => `<g data-id="${id}" class="d-sig" data-off><path d="${d}" fill="none" stroke="${C.glow}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" marker-end="url(#d-head)"/></g>`;
  const svg = `<svg width="545" height="130" viewBox="0 0 545 130" style="position:absolute;left:0;top:0;overflow:visible">
<defs><marker id="d-head" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L10 5L0 10z" fill="${C.glow}"/></marker></defs>
${ribbon(grey, C.bus, 26)}${strands(grey, 26)}
<path d="M${p(-300, -22)} H${X + 225}" stroke="${C.red}" stroke-width="2"/>
${ribbon(`M${p(0, -96)} V${Y + 30}`, C.bus, 22)}
<path d="M${p(-10, -96)} V${Y + 30}" stroke="${C.red}" stroke-width="2"/>
${ribbon(left, C.orange, 9)}${ribbon(right, C.orange, 9)}
${ribbon(`M${p(-17, -22)} V${Y + 30}`, C.orange, 8)}${ribbon(`M${p(17, -22)} V${Y + 30}`, C.orange, 8)}
${arrow("sig.left", `M${p(-22, -90)} V${Y - 58} H${X - 286}`)}
${arrow("sig.right", `M${p(22, -90)} V${Y - 58} H${X + 212}`)}
${arrow("sig.down", `M${p(17, -40)} V${Y + 18}`)}
${labels ? `<text x="${X - 150}" y="${Y - 4}" fill="${C.orange}" font-size="10">Control Signals</text><text x="${X + 34}" y="${Y - 6}" fill="#e9eee9" font-size="8.5">Internal Data, Address,<tspan x="${X + 34}" dy="10">and Instruction Bus</tspan></text>` : ""}
</svg>`;
  return k.plane({ at: [-X, -Y, 0.6], size: [545, 130], html: svg, res: 2, cls: "d-bus" });
}

// A value on its way along the bus. `at` is its centre. Its text has the id "<id>.text".
export function packet({ id = "pkt", at = [0, 0, 3], text = "", w = 76, off = true } = {}) {
  return k.group({ id, at, off }, k.box({ at: [-w / 2, -11, 0], size: [w, 22, 7], color: "#f3efe6", r: 5, res: 3, top: `<div class="d-pkt" data-id="${id}.text">${text}</div>` }));
}

// ---------- the calculator: the ALU ----------
// ids: <id>.lcd (the display text), keys <id>.k1 .k0 .R0 .R1 .R2 .R3 .cmp .xor .bit .and .or .shl .shr .inc .dec .mul .sub .add
export function calculator({ id = "calc", at = DESK.calc, lcd = "" } = {}) {
  const key = (name, text, x, y, w, h, cls = "") => `<b class="d-key ${cls}" data-id="${id}.${name}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${text}</b>`;
  const small = (name, text, col, row, wide) => key(name, text, wide ? 104 : 104 + col * 38, 104 + row * 20, wide ? 72 : 34, 15, "light");
  const top = `<div class="d-calc">
<div class="d-panel"><span class="d-alu">Arithmetic Logic Unit</span><div class="d-lcd"><span data-id="${id}.lcd">${lcd}</span></div><span class="d-acc">Accumulator</span></div>
${key("k1", "1", 14, 104, 82, 32)}${key("k0", "0", 14, 142, 82, 32)}
${key("R0", "R0", 14, 182, 38, 38)}${key("R1", "R1", 58, 182, 38, 38)}${key("R2", "R2", 14, 226, 38, 38)}${key("R3", "R3", 58, 226, 38, 38)}
${small("cmp", "Compare", 0, 0, true)}${small("xor", "XOR/XNOR", 0, 1)}${small("bit", "Bitwise", 1, 1)}${small("and", "AND/NAND", 0, 2)}${small("or", "OR/NOR", 1, 2)}
${small("shl", "&lt;&lt;", 0, 3)}${small("shr", "&gt;&gt;", 1, 3)}${small("inc", "+1", 0, 4)}${small("dec", "-1", 1, 4)}
${small("mul", "x", 0, 5, true)}${small("sub", "−", 0, 6, true)}${small("add", "+", 0, 7, true)}
</div>`;
  return k.group(
    { id, at },
    k.shadow({ at: [6, 10, 0.4], size: [196, 290], blur: 9 }),
    k.box({ at: [0, 0, 0.8], size: [190, 285, 26], color: C.calc, r: 14, top, res: 3 }),
    k.box({ at: [10, -4, 0.8], size: [170, 16, 34], color: "#3a3a3d", r: 3 }),
  );
}

// The three comparison flags that stand on the back of the calculator in the video:
// less than, greater than, equals. ids: flag.lt, flag.gt, flag.eq (each lamp; the class "on"
// lights it), and the little flags that go up: flag.lt.up, flag.gt.up, flag.eq.up (hidden until shown).
export function flags({ at = [DESK.calc[0] + 26, DESK.calc[1] - 4, 35] } = {}) {
  const one = (name, sign, i, colour) =>
    k.group(
      { at: [i * 46, 0, 0] },
      k.box({ id: `flag.${name}`, at: [0, 0, 0], size: [42, 16, 20], color: "#2a2a2c", front: `<div class="d-flag" style="--c:${colour}">${sign}</div>`, top: `<div class="d-flag top" style="--c:${colour}">${sign}</div>`, sideRes: 3, res: 3 }),
      k.group({ id: `flag.${name}.up`, at: [21, 8, 20], off: true }, k.wall({ at: [0, 0, 0], size: [1.6, 46], bg: "#1c1c1c" }), k.wall({ at: [-30, 0, 26], size: [30, 20], bg: colour, r: 2 }), k.wall({ at: [0, 0.4, 26], size: [30, 20], dir: "back", bg: colour, r: 2 })),
    );
  return k.group({ at }, one("lt", "&lt;", 0, "#3fae4e"), one("gt", "&gt;", 1, "#d24a4a"), one("eq", "==", 2, "#d24a4a"));
}

// ---------- the sheet of paper: the registers ----------
// ids: r0 r1 r2 r3 (the values), pc, cir, code, the rows row.r0 … row.r3, box.cir, line.pc (the whole
// PC line) and pc.names (the PC's two other names from the video, hidden until shown).
// `cir: false` leaves out the current instruction register (the video adds it in part 11).
// `pc: false` leaves out the program counter too (the video adds it in part 8).
export function sheet({ at = DESK.sheet, values = ["", "", "", ""], pc = "001", cir = true, cirText = "", code = "", note = "" } = {}) {
  const rows = values.map((value, i) => `<div class="d-reg" data-id="row.r${i}"><i>R${i}:</i><b data-id="r${i}">${value}</b></div>`).join("");
  const top = `<div class="d-sheet">
<div class="d-note" data-id="sheet.note">${note}</div>
<div class="d-title">Register</div>${rows}
${pc === false ? "" : `<div class="d-pc" data-id="line.pc"><span>PC - Program Counter</span><b data-id="pc">${pc}</b></div><div class="d-alt" data-id="pc.names" data-off>Instruction Address Register<br>Instruction Pointer</div>`}
${cir && pc !== false ? `<div class="d-cirname">Current Instruction Register - CIR</div><div class="d-cir" data-id="box.cir"><span data-id="cir">${cirText}</span></div><div class="d-code">Machine code : <span data-id="code">${code}</span></div>` : ""}
</div>`;
  return k.group({ id: "sheet", at }, k.shadow({ at: [4, 6, 0.4], size: [222, 332], blur: 6, strength: 0.3, r: 2 }), k.box({ at: [0, 0, 0.8], size: [220, 330, 1.6], color: C.paper, top, res: 3 }));
}

export function pencil({ at = DESK.pencil } = {}) {
  return k.group({ at, rot: [0, 0, 4] }, k.shadow({ at: [1, 2, 0.4], size: [8, 176], blur: 3, strength: 0.3 }), k.box({ at: [0, 14, 0.8], size: [6, 150, 5], color: "#d6b06a", r: 2 }), k.box({ at: [0.5, 2, 0.8], size: [5, 12, 4], color: "#e6d2aa", r: 2 }), k.box({ at: [0, 164, 0.8], size: [6, 10, 5], color: "#c0504d", r: 2 }));
}

// ---------- the open book: the cache ----------
// A page of the book as a table. `cols` are the heads, `rows` are arrays of cells; the first cell
// is the address. Each row has the id "<id>.<address>" and each cell "<id>.<address>.<column number>".
export function tablePage({ id, cols, rows, widths, number = "", tints, extra = "" }) {
  // `tints`: one colour for each row (or ""), shown when the page has the class "tinted"
  // (set { "<id>.page": { cls: "tinted" } } in a step). `extra` is more HTML on the page.
  const grid = `grid-template-columns:${widths.map((w) => `${w}fr`).join(" ")}`;
  const head = `<div class="d-trow head" style="${grid}">${cols.map((c) => `<span>${c}</span>`).join("")}</div>`;
  const body = rows.map((row, r) => `<div class="d-trow" data-id="${id}.${row[0]}" style="${grid}${tints?.[r] ? `;--tint:${tints[r]}` : ""}">${row.map((cell, i) => `<span data-id="${id}.${row[0]}.${i}">${cell}</span>`).join("")}</div>`).join("");
  return `<div class="d-page" data-id="${id}.page">${head}${body}<div class="d-pageno">${number}</div>${extra}</div>`;
}
// `left` and `right` are the HTML of the two pages (use tablePage). id: book.
// `w` and `d` change the size of the open book (each page is (w - 16) / 2 wide).
export function book({ at = DESK.book, left = "", right = "", w = 364, d = 296 } = {}) {
  const page = (w - 16) / 2;
  return k.group(
    { id: "book", at },
    k.shadow({ at: [6, 8, 0.4], size: [w + 2, d + 4], blur: 8 }),
    k.box({ at: [0, 0, 0.8], size: [w, d, 5], color: C.cover, r: 3 }),
    k.box({ at: [7, 7, 5.8], size: [page, d - 14, 5], color: "#e3e1dd", top: left, res: 3 }),
    k.box({ at: [9 + page, 7, 5.8], size: [page, d - 14, 5], color: "#e3e1dd", top: right, res: 3 }),
  );
}

// ---------- the instruction decoder ----------
// ids: dec.text (the instruction in words), dec.b0 … dec.b7 (the eight bits), dec.lid (the group
// that lifts), dec.gates (what is under the lid). `gates` is CSS for the inside (a picture).
export function decoder({ at = DESK.decoder, text = "", code = "", gates = "background:#3a2618;" } = {}) {
  const bits = code.padEnd(8, " ").slice(0, 8).split("").map((bit, i) => `<b data-id="dec.b${i}">${bit === " " ? "" : bit}</b>${i === 3 ? "<i></i>" : ""}`).join("");
  const top = `<div class="d-dec"><div class="d-decname">Decoder</div><div class="d-strip text"><span data-id="dec.text">${text}</span></div><div class="d-strip code">${bits}</div></div>`;
  return k.group(
    { id: "dec", at },
    k.shadow({ at: [-80, -74, 0.4], size: [168, 164], blur: 12, r: 84 }),
    k.cyl({ at: [0, 0, 0.8], r: 80, h: 8, color: "#b9b6b0", n: 40 }),
    k.cyl({ at: [0, 0, 8.8], r: 76, h: 10, color: C.dec, n: 40, top: `<div data-id="dec.gates" class="d-gates" style="${gates}"></div>`, res: 2 }),
    k.group({ id: "dec.lid", at: [0, 0, 19] }, k.cyl({ at: [0, 0, 0], r: 76, h: 16, color: C.dec, n: 40, top, res: 3 })),
  );
}

// ---------- the alarm clock: the timing signal ----------
// ids: clock.face (give it the class fetch, decode or execute for the colour), clock.hand
// (turn it with css: { "--a": "90deg" }).
export function clock({ at = DESK.clock } = {}) {
  const face = `<div class="d-clock" data-id="clock.face"><svg viewBox="0 0 60 60"><path d="M16 36H24V24H36V36H44" fill="none" stroke="#10301a" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/></svg><i class="d-hand" data-id="clock.hand"></i></div>`;
  return k.group(
    { id: "clock", at },
    k.shadow({ at: [-30, -12, 0.4], size: [64, 40], blur: 7, r: 20 }),
    k.group({ at: [0, 0, 31], rot: [-64, 0, 0] }, k.cyl({ at: [0, 0, 0], r: 32, h: 16, color: "#c9cdc9", n: 26, top: face, res: 3 })),
    k.cyl({ at: [-18, -22, 52], r: 9, h: 7, color: "#b5b9b5", n: 12 }),
    k.cyl({ at: [18, -22, 52], r: 9, h: 7, color: "#b5b9b5", n: 12 }),
  );
}

// ---------- the board at the back of the table ----------
// The video's wooden board with Fetch, Decode, Execute and their bullet lines.
// ids: bd.fetch bd.decode bd.execute (the three round marks; class "on" lights one),
// bd.f1 bd.f2 bd.f3 and bd.d1 … bd.d4 (the lines, hidden until shown), bd.loop (the return arrow).
export function board({ at = DESK.board, extra = "" } = {}) {
  const line = (id, text) => `<li data-id="${id}" data-off>${text}</li>`;
  const front = `<div class="d-board">
<div class="d-rail"></div>
<div class="d-step fetch" data-id="bd.fetch" style="left:12%"><span>Fetch</span><i></i></div>
<div class="d-step decode" data-id="bd.decode" style="left:50%"><span>Decode</span><i></i></div>
<div class="d-step execute" data-id="bd.execute" style="left:88%"><span>Execute</span><i></i></div>
<svg class="d-loop" data-off data-id="bd.loop" viewBox="0 0 700 30" preserveAspectRatio="none"><path d="M616 4V14Q616 20 610 20H96" fill="none" stroke="#4fc45e" stroke-width="3"/><path d="M96 20H90Q84 20 84 14V10" fill="none" stroke="#5db8d6" stroke-width="3"/><path d="M78 12L84 3L90 12z" fill="#5db8d6"/></svg>
<ul class="d-list fetch" style="left:3%">${line("bd.f1", "Use PC to find Instruction")}${line("bd.f2", "Copy Instruction into CIR")}${line("bd.f3", "Increase PC by 1")}</ul>
<ul class="d-list decode" style="left:38%">${line("bd.d1", "Part of CPU Controller")}${line("bd.d2", "Reads in Instruction from CIR")}${line("bd.d3", "Interprets Machine Code")}${line("bd.d4", "Produces the Control Signals")}</ul>
${extra}
</div>`;
  return k.group({ id: "board", at }, k.box({ at: [0, 0, 0], size: [700, 18, 132], color: C.wood, r: 4, front, sideRes: 2 }));
}

// The CSS for everything above. Add it to the scene: css: DESK_CSS + "...".
export const DESK_CSS = `
.k3-stage{background:radial-gradient(120% 90% at 50% 30%,#39414f 0%,#232936 55%,#161a22 100%)}
.d-pkt{font:700 12.5px/22px ui-monospace,"SF Mono",Menlo,monospace;text-align:center;color:#1c1c1c;white-space:nowrap}
.d-calc{position:absolute;inset:0;font-family:inherit}
.d-panel{position:absolute;left:14px;top:14px;width:162px;height:76px;border-radius:9px;background:${C.panel};box-shadow:inset 0 0 0 1.5px #0d1018}
.d-alu{position:absolute;left:0;right:0;top:8px;text-align:center;color:#f2f2f2;font-size:7.5px;font-weight:650}
.d-lcd{position:absolute;left:11px;top:25px;width:140px;height:30px;border-radius:3px;background:${C.lcd};box-shadow:0 0 0 2px #e9e9e9,inset 0 2px 5px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:flex-end;padding:0 7px;color:#16301f;font:600 15px ui-monospace,"SF Mono",Menlo,monospace;letter-spacing:.04em;white-space:nowrap}
.d-acc{position:absolute;right:13px;top:60px;color:#d8d8d8;font-size:5px}
.d-key{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:5px;background:linear-gradient(#69676a,${C.keyD});color:#f1f1f1;font-size:17px;font-weight:500;font-style:italic;box-shadow:0 2px 0 #3c3b3d,0 3px 3px rgba(0,0,0,.35);transition:transform .15s,background-color .3s,box-shadow .3s}
.d-key.light{background:linear-gradient(#a3a0a4,${C.keyL});font-size:6px;white-space:nowrap;font-style:normal;border-radius:4px;box-shadow:0 1.5px 0 #6d6b6e,0 2px 2px rgba(0,0,0,.3)}
.f .d-key.hi{outline:2px solid ${C.glow};outline-offset:1px;background:#3f8f4b;box-shadow:0 0 10px 2px rgba(141,255,151,.8);transform:translateY(1.5px)}
.d-flag{position:absolute;inset:2px;border-radius:2px;background:#1b1b1c;color:var(--c);font:800 12px/16px ui-monospace,Menlo,monospace;text-align:center;transition:background-color .3s,color .3s}
.d-flag.top{line-height:12px}
.g.on .d-flag{background:var(--c);color:#fff}
.d-sheet{position:absolute;inset:0;padding:16px 15px;color:#2a2a2a;font-size:10.5px}
.d-note{position:absolute;left:15px;right:12px;top:4px;font-size:6.5px;color:#666}
.d-title{font-size:12px;margin:2px 0 7px 4px}
.d-reg{display:flex;align-items:center;height:21px;border-top:1px solid #8c8c8c;transition:background-color .3s}
.d-reg:last-of-type{border-bottom:1px solid #8c8c8c}
.d-reg i{font-style:normal;width:28px;font-size:8.5px;padding-left:5px;color:#444}
.d-reg b{flex:1;font:500 13px ui-monospace,"SF Mono",Menlo,monospace;letter-spacing:.14em;border-left:1px solid #8c8c8c;padding-left:7px;height:100%;display:flex;align-items:center}
.d-pc{display:flex;align-items:center;gap:8px;margin-top:22px;font-size:11.5px}
.d-pc b{font:500 13px ui-monospace,"SF Mono",Menlo,monospace;letter-spacing:.08em;border:1.6px solid ${C.pcBlue};padding:1px 7px;border-radius:1px;color:#1d3f66}
.d-alt{position:absolute;margin:5px 0 0 2px;font-size:7.5px;line-height:1.7;color:#8a8a8a}
.d-cirname{margin-top:20px;font-size:11px}
.d-cir{margin-top:6px;border:1.3px solid #555;height:19px;display:flex;align-items:center;padding:0 5px;font-size:9.6px;white-space:nowrap;overflow:hidden}
.d-code{display:inline-block;margin-top:2px;border:1px solid #777;padding:1px 5px;font-size:7px;min-width:96px}
.d-code span{font-family:ui-monospace,"SF Mono",Menlo,monospace;letter-spacing:.05em}
.f .d-reg.hi,.f .d-trow.hi{outline:2px solid ${C.glow};outline-offset:0;background:rgba(141,255,151,.38);box-shadow:none}
.d-page{position:absolute;inset:0;padding:12px 6px 0;color:#2a2a2a;font:6.6px "Avenir Next Condensed","Arial Narrow","Helvetica Neue",Arial,sans-serif}
.d-trow{display:grid;align-items:center;height:14.6px;border-bottom:.6px solid #a9a9a9;transition:background-color .3s}
.d-trow span{padding-left:3px;white-space:nowrap;overflow:hidden}
.d-trow span:first-child{text-align:center;padding:0;color:#444}
.d-page.tinted .d-trow{background:var(--tint,transparent)}
.d-trow.head{border-bottom:none;font-weight:700;font-size:6px;height:16px}
.d-pageno{position:absolute;left:0;right:0;bottom:8px;text-align:center;font-size:6px;color:#555}
.d-dec{position:absolute;inset:0;border-radius:50%;text-align:center;color:#3d3b39}
.d-decname{position:absolute;left:0;right:0;top:30px;font-size:22px;font-weight:500;letter-spacing:.03em}
.d-strip{position:absolute;background:${C.strip};color:#f4f4f4;border-radius:2px;box-shadow:0 1.5px 2px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;white-space:nowrap}
.d-strip.text{left:14px;right:14px;top:66px;height:15px;font-size:7.4px}
.d-strip.code{left:36px;right:36px;top:86px;height:19px;gap:1.5px;font:600 12.5px ui-monospace,"SF Mono",Menlo,monospace}
.d-strip.code b{display:inline-block;width:8px;text-align:center}
.d-strip.code i{width:6px}
.f .d-strip.code b.hi{outline:1.6px solid #ffa56a;outline-offset:0;color:#ffd0a8;box-shadow:0 0 7px 1px rgba(255,150,80,.9)}
.d-gates{position:absolute;inset:6px;border-radius:50%;box-shadow:inset 0 0 14px 5px rgba(0,0,0,.65)}
.d-clock{position:absolute;inset:5px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#9dffa8,#3fbf55);box-shadow:inset 0 0 0 3px #1f2a22,0 0 0 1.5px #8d918d;transition:background-color .3s}
.d-clock.fetch{background:radial-gradient(circle at 40% 35%,#b9ecff,${C.fetch})}
.d-clock.decode{background:radial-gradient(circle at 40% 35%,#ffd1ad,${C.decode})}
.d-clock.execute{background:radial-gradient(circle at 40% 35%,#9dffa8,${C.execute})}
.d-clock svg{position:absolute;inset:0}
.d-hand{position:absolute;left:50%;top:50%;width:2px;height:21px;margin:-21px 0 0 -1px;background:#10301a;border-radius:1px;transform-origin:50% 100%;transform:rotate(var(--a,0deg));transition:transform .5s cubic-bezier(.3,1.5,.5,1)}
.d-board{position:absolute;inset:7px;border-radius:3px;background:#0f1012;box-shadow:inset 0 0 0 1px #2c2c2e;color:#fff;font-size:10.5px;overflow:hidden}
.d-rail{position:absolute;left:12%;right:12%;top:33px;height:2.5px;background:linear-gradient(90deg,${C.fetch},${C.decode} 50%,${C.execute})}
.d-step{position:absolute;top:8px;width:0}
.d-step span{position:absolute;left:-60px;width:120px;text-align:center;font-size:13px;font-weight:700}
.d-step i{position:absolute;left:-8px;top:18px;width:16px;height:16px;border-radius:50%;border:3px solid currentColor;background:#0f1012;transition:background-color .3s,box-shadow .3s}
.d-step.fetch{color:${C.fetch}}.d-step.decode{color:${C.decode}}.d-step.execute{color:${C.execute}}
.d-step.on i{background:currentColor;box-shadow:0 0 12px 3px currentColor}
.d-loop{position:absolute;left:0;top:38px;width:100%;height:22px}
.d-list{position:absolute;top:60px;margin:0;padding:0;list-style:none;font-size:9.5px;line-height:1.38;white-space:nowrap}
.d-list li::before{content:"▶ ";font-size:7px}
.d-list.fetch{color:${C.fetch}}.d-list.decode{color:${C.decode}}.d-list.execute{color:${C.execute}}
.d-sig{transition:opacity .4s}
.d-sig.off{opacity:0}
.bill.card .tag{white-space:nowrap;text-align:left;font-size:13px;line-height:1.5;padding:7px 12px;background:rgba(40,22,10,.9);color:#ffd9bd;text-shadow:0 0 8px rgba(255,150,80,.7);box-shadow:0 0 0 1.5px rgba(255,160,100,.75)}
.bill.card .tag b{color:#fff}
.bill.card .tag .dim{opacity:.45}
.bill.green .tag{background:rgba(10,32,16,.9);color:#c9ffd0;text-shadow:0 0 8px rgba(120,255,140,.6);box-shadow:0 0 0 1.5px rgba(141,255,151,.7)}
.bill.blue .tag{background:rgba(8,26,36,.9);color:#cfefff;box-shadow:0 0 0 1.5px rgba(93,184,214,.8)}
`;
