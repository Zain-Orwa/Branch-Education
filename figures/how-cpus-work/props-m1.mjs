// Shared pieces for parts 17, 18 and 20: the real chips (6502, M1, GPU) next to the analogy.
// Colours were sampled from the video's frames. Words are the video's own.
import * as k from "../kit3d/stage.mjs";
import { C } from "./props.mjs";

// Tones of the video's block diagrams.
export const T = {
  grey: "#e3e3e1", teal: "#8cd1b5", tan: "#c5b078", purple: "#8c8bd1", blue: "#a5c2c6",
  green: "#56b937", pink: "#b993c6", salmon: "#d38875", lime: "#9ece90",
  pkg: "#242227", pcb: "#3d4e3e", cache: "#f4817e", wood: "#94714f", floor: "#8f8a94",
  navy: "#052055", panel: "#0b2a6b", blk: "#1a48a8", glow: "#b0f2a0", black: "#06080d", orange: "#e8a26c",
};

const dark = (pct) => `color-mix(in srgb,var(--c) ${pct}%,#000)`;

// A labelled block of a diagram, as a real low box. Its colour is the CSS variable --c, so a
// step can change it: set: { id: { css: { "--c": "#56b937" } } }. `tone` is a class like "t-navy".
export function block({ id, at, size, text = "", fs = 9, tone = "", res = 3, ink = "", off, label = "", over = "" }) {
  const top = `<div class="m-lab${label ? ` ${label}` : ""}" style="font-size:${fs}px${ink ? `;color:${ink}` : ""}">${text}</div>${over}`;
  return k.box({ id, at, size, off, res, color: "var(--c)", colors: { front: dark(82), back: dark(66), left: dark(58), right: dark(72) }, cls: `m-blk${tone ? ` ${tone}` : ""}`, top });
}

// A small block as one thin plate (one face): for the many minor blocks of a diagram.
export function plate({ id, at, size, text = "", fs = 6, tone = "", off }) {
  return k.plane({ id, at, size, off, res: 3, cls: `m-plate${tone ? ` ${tone}` : ""}`, bg: "var(--c)", style: "box-shadow:0 1.6px 0 rgba(0,0,0,.55);", html: `<div class="m-lab" style="font-size:${fs}px">${text}</div>` });
}

// The analogy's decoder, lighter than the one in props.mjs (fewer faces) so it can travel.
export function miniDecoder({ id, at, scale = 1, text = "", code = "10000001", off }) {
  const bits = code.split("").map((bit, i) => `<b>${bit}</b>${i === 3 ? "<i></i>" : ""}`).join("");
  const top = `<div class="d-dec"><div class="d-decname">Decoder</div><div class="d-strip text"><span>${text}</span></div><div class="d-strip code">${bits}</div></div>`;
  return k.group(
    { id, at, scale, off },
    k.shadow({ at: [-80, -72, 0.4], size: [166, 162], blur: 12, r: 84 }),
    k.cyl({ at: [0, 0, 0.8], r: 80, h: 8, color: "#b9b6b0", n: 16 }),
    k.cyl({ at: [0, 0, 8.8], r: 76, h: 24, color: C.dec, n: 16, top, res: 3 }),
  );
}

// The analogy's calculator (the ALU), lighter than the one in props.mjs and without ids,
// so a scene can hold several. Natural size 190 x 285, like the big one.
export function miniCalc({ id, at, scale = 1, lcd = "", off, shadow = true }) {
  const key = (text, x, y, w, h, cls = "") => `<b class="d-key ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${text}</b>`;
  const small = (text, col, row, wide) => key(text, wide ? 104 : 104 + col * 38, 104 + row * 20, wide ? 72 : 34, 15, "light");
  const top = `<div class="d-calc"><div class="d-panel"><span class="d-alu">Arithmetic Logic Unit</span><div class="d-lcd"><span>${lcd}</span></div><span class="d-acc">Accumulator</span></div>
${key("1", 14, 104, 82, 32)}${key("0", 14, 142, 82, 32)}${key("R0", 14, 182, 38, 38)}${key("R1", 58, 182, 38, 38)}${key("R2", 14, 226, 38, 38)}${key("R3", 58, 226, 38, 38)}
${small("Compare", 0, 0, true)}${small("XOR/XNOR", 0, 1)}${small("Bitwise", 1, 1)}${small("AND/NAND", 0, 2)}${small("OR/NOR", 1, 2)}${small("&lt;&lt;", 0, 3)}${small("&gt;&gt;", 1, 3)}${small("+1", 0, 4)}${small("-1", 1, 4)}${small("x", 0, 5, true)}${small("−", 0, 6, true)}${small("+", 0, 7, true)}</div>`;
  return k.group({ id, at, scale, off }, shadow ? k.shadow({ at: [6, 10, 0.4], size: [196, 290], blur: 9 }) : "", k.box({ at: [0, 0, 0.8], size: [190, 285, 26], color: C.calc, r: 14, steps: 1, top, res: 3 }));
}

// A piece of the analogy's sheet of paper. kind: "reg" (the four registers), "pc" or "cir".
export const SLIP = { reg: [220, 150], pc: [220, 44], cir: [220, 80] };
export function slip({ id, at, scale = 1, kind, off }) {
  const print = {
    reg: `<div class="m-slip"><div class="d-title">Register</div>${[0, 1, 2, 3].map((i) => `<div class="d-reg"><i>R${i}:</i><b></b></div>`).join("")}</div>`,
    pc: `<div class="m-slip"><div class="d-pc" style="margin-top:0"><span>PC - Program Counter</span><b>001</b></div></div>`,
    cir: `<div class="m-slip"><div class="d-cirname" style="margin-top:0">Current Instruction Register - CIR</div><div class="d-cir"></div><div class="d-code">Machine code : </div></div>`,
  }[kind];
  const [w, d] = SLIP[kind];
  return k.group({ id, at, scale, off }, k.shadow({ at: [3, 4, 0.3], size: [w, d], blur: 5, strength: 0.3, r: 2 }), k.box({ at: [0, 0, 0.6], size: [w, d, 1.6], color: C.paper, top: print, res: 3 }));
}

// A small thing that travels along a path. Its text has the id "<id>.text".
export function parcel({ id, at, text = "", w = 76, color = "#f3efe6", off = true }) {
  return k.group({ id, at, off }, k.box({ at: [-w / 2, -10, 0], size: [w, 20, 6], color, res: 3, top: `<div class="d-pkt" style="line-height:20px" data-id="${id}.text">${text}</div>` }));
}

// The underside of a slab that is lifted and tilted (k.box has no bottom face).
export function under({ at, size, bg = "#17171a" }) {
  return k.face({ o: [at[0] + size[0], at[1], at[2]], u: [-1, 0, 0], v: [0, 1, 0], w: size[0], h: size[1], bg });
}

// The M1 die's sections as raised boxes. Each top is cut from the video's own labelled picture
// (rectified from the frame at 34:49, 900 x 972 px). The die is `size` wide; `at` is its
// back-left corner. ids: s.<name> (all start hidden). `tall` gives other heights: { gpu1: 60 }.
export const M1_SECT = [
  // id, footprint on the die picture [x0, y0, x1, y1], where its top is in the labelled picture, height, side colour
  ["perf1", [30, 265, 140, 395], [30, 308, 138, 440], 18, "#1c5873"],
  ["perf2", [142, 265, 250, 395], [140, 308, 246, 440], 18, "#2a6a8c"],
  ["perf3", [30, 575, 140, 705], [25, 622, 136, 758], 18, "#1c5873"],
  ["perf4", [142, 575, 250, 705], [138, 622, 248, 758], 18, "#23688a"],
  ["eff1", [468, 452, 534, 512], [470, 510, 535, 570], 13, "#1c8c86"],
  ["eff2", [536, 452, 602, 512], [537, 510, 602, 570], 13, "#1c8c86"],
  ["eff3", [418, 618, 484, 678], [416, 672, 482, 728], 13, "#1c8c86"],
  ["eff4", [486, 618, 552, 678], [484, 672, 550, 728], 13, "#1c8c86"],
  ["gpu1", [68, 62, 220, 160], [52, 68, 212, 165], 26, "#0b2c80"],
  ["gpu2", [225, 62, 377, 160], [214, 68, 372, 165], 26, "#0b2c80"],
  ["gpu3", [465, 62, 612, 160], [458, 66, 615, 165], 26, "#0b2c80"],
  ["gpu4", [68, 163, 220, 262], [52, 170, 214, 272], 26, "#0b2c80"],
  ["gpu5", [225, 163, 377, 262], [216, 170, 372, 272], 26, "#0b2c80"],
  ["gpu6", [478, 163, 628, 260], [470, 170, 630, 268], 26, "#0b2c80"],
  ["gpu7", [255, 265, 410, 362], [245, 272, 405, 380], 26, "#0b2c80"],
  ["gpu8", [480, 262, 632, 362], [478, 272, 638, 380], 26, "#0b2c80"],
  ["misc", [380, 62, 462, 262], [372, 60, 458, 270], 30, "#0e3a97"],
  ["media", [640, 62, 850, 392], [634, 52, 856, 400], 34, "#3fa857"],
  ["neural", [255, 468, 418, 690], [252, 510, 420, 742], 22, "#3d7921"],
  ["memory", [60, 12, 800, 58], [20, 0, 760, 42], 38, "#a8961c"],
];
export function m1Sections({ file, size, at, tall = {}, only }) {
  const px = size / 900;
  return M1_SECT.filter(([id]) => !only || only.includes(id)).map(([id, F, S, h, colour]) => {
    const top = [(F[2] - F[0]) * px, (F[3] - F[1]) * px];
    return k.box({ id: `s.${id}`, off: true, at: [at[0] + F[0] * px, at[1] + F[1] * px, at[2]], size: [...top, (tall[id] || h) * (size / 760)], color: colour, topStyle: k.tex(file, [S[0], S[1], S[2] - S[0], S[3] - S[1]], [900, 972], top) });
  });
}

export const M1_CSS = `
.k3-stage{background:radial-gradient(120% 90% at 50% 30%,#3b3d46 0%,#25262c 55%,#141519 100%)}
.m-blk,.m-plate{--c:${T.grey}}
.m-blk>.f,.m-plate .z{transition:opacity .45s,visibility .45s,background-color .5s}
.m-lab{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.1;font-weight:600;color:#1c2925;letter-spacing:.01em}
.m-lab small{font-size:.6em;font-weight:500;margin-left:.6em}
.m-lab.up{writing-mode:vertical-rl;transform:rotate(180deg)}
.m-lab.edge{box-shadow:inset 0 0 0 1.2px rgba(255,255,255,.75)}
.m-lab.thin{box-shadow:inset 0 0 0 .8px rgba(190,215,255,.7)}
.t-teal{--c:${T.teal}}.t-tan{--c:${T.tan}}.t-purple{--c:${T.purple}}.t-blue{--c:${T.blue}}.t-green{--c:${T.green}}.t-pink{--c:${T.pink}}.t-salmon{--c:${T.salmon}}.t-lime{--c:${T.lime}}
.t-navy{--c:${T.navy}}.t-panel{--c:${T.panel}}.t-blk{--c:${T.blk}}.t-black{--c:${T.black}}.t-orange{--c:${T.orange}}
.t-navy .m-lab,.t-panel .m-lab,.t-blk .m-lab,.t-black .m-lab{color:#f2f6ff}
.m-slip{position:absolute;inset:0;padding:9px 12px;color:#2a2a2a;font-size:10.5px}
.bill.sky .tag{background:none;box-shadow:none;color:#bfe3ff;font-weight:500;text-shadow:0 1px 6px rgba(0,0,0,.55),0 0 14px rgba(120,200,255,.5)}
`;
