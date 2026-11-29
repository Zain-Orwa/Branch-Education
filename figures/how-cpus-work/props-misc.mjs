// The video's light grey studio, for the parts that leave the desk: 13, 14 and 16.
// Colours were sampled from the video's frames.
import * as k from "../kit3d/stage.mjs";

export const S = {
  bg: "#c5c4c0", // the studio backdrop
  ink: "#141414", // the video's thin black titles
  alu: "#a6a7ab", // MacBook aluminium
  slate: "#2a3139", // the dark backdrop of the RISC / CISC table
  risc: "#fcdec4",
  cisc: "#d3f7f2",
};

// A picture that fills its face.
export const img = (file, more = "") => `<div style="position:absolute;inset:0;background:url(${file}) center/100% 100% no-repeat;${more}"></div>`;
// A crop of a picture that fills a face of `size`. crop = [x, y, w, h] in the picture's pixels.
export const cut = (file, crop, full, size, more = "") => `<div style="position:absolute;inset:0;${k.tex(file, crop, full, size)}${more}"></div>`;

// The studio floor: a pale pool of light that fades into the backdrop, with the video's faint tiles.
export function floor({ w = 2400, d = 1500, at = [0, 0, 0], id, off } = {}) {
  const tiles = `<div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,.2) 0 1px,transparent 1px 120px),repeating-linear-gradient(0deg,rgba(255,255,255,.2) 0 1px,transparent 1px 120px);-webkit-mask-image:radial-gradient(closest-side,#000 20%,transparent 85%);mask-image:radial-gradient(closest-side,#000 20%,transparent 85%)"></div>`;
  return k.plane({ id, off, at: [at[0] - w / 2, at[1] - d / 2, at[2]], size: [w, d], res: 1, cls: "s-floor", bg: "radial-gradient(closest-side,rgba(226,225,221,.95) 0%,rgba(205,204,200,.7) 55%,rgba(197,196,192,0) 100%)", html: tiles });
}

// A laptop: a flat base with keys and a screen that leans back. `screen` is the HTML shown on it.
// `at` is the back-left corner of the base. ids: <id> (the whole laptop).
export function laptop({ id, at = [0, 0, 0], w = 120, d = 82, h = 5, screenH = 78, tilt = 12, color = S.alu, lid, keys = "#26262a", screen = "", off } = {}) {
  const deck = `<div class="s-keys" style="background-color:${keys}"></div><div class="s-pad"></div>`;
  return k.group(
    { id, at, off },
    k.shadow({ at: [-5, -8, 0.4], size: [w + 10, d + 14], blur: 9, strength: 0.3 }),
    k.box({ at: [0, 0, 0.8], size: [w, d, h], color, r: 4, top: deck, res: 2 }),
    k.group({ at: [0, 4, h + 0.8], rot: [tilt, 0, 0] }, k.box({ at: [0, -3, 0], size: [w, 3, screenH], color: lid || color, colors: { front: "#101012" }, front: `<div class="s-screen">${screen}</div>`, sideRes: 3 })),
  );
}

export const STUDIO_CSS = `
.k3-stage{background:radial-gradient(130% 100% at 50% 38%,#cfcecb 0%,${S.bg} 50%,#b3b2ae 100%)}
.s-floor{pointer-events:none}
.s-keys{position:absolute;left:7%;right:7%;top:9%;height:46%;border-radius:2px;background-image:repeating-linear-gradient(90deg,transparent 0 6.5px,rgba(255,255,255,.2) 6.5px 7.5px),repeating-linear-gradient(0deg,transparent 0 6.5px,rgba(255,255,255,.2) 6.5px 7.5px)}
.s-pad{position:absolute;left:33%;right:33%;top:62%;bottom:6%;border-radius:2px;box-shadow:inset 0 0 0 .7px rgba(0,0,0,.25);background:rgba(255,255,255,.08)}
.s-screen{position:absolute;inset:2.5px 2.5px 3.5px;border-radius:1.5px;overflow:hidden;background:#0b0b0d}
.s-screen>*{position:absolute;inset:0}
/* The video's thin black titles: ASIC, FPGA, ARM V8.4 … */
.bill.ink .tag{background:none;box-shadow:none;color:${S.ink};text-shadow:0 0 6px rgba(255,255,255,.55);font-family:"Avenir Next","Century Gothic","Segoe UI",system-ui,sans-serif;font-weight:400;font-size:26px;letter-spacing:.08em;padding:0 6px}
.bill.ink.sm .tag{font-size:15px;letter-spacing:.04em}
.bill.ink.xl .tag{font-size:40px}
/* White glowing titles, as over the compiler. */
.bill.glow .tag{background:none;box-shadow:none;color:#fff;font-family:"Avenir Next","Century Gothic","Segoe UI",system-ui,sans-serif;font-weight:500;font-size:17px;line-height:1.1;text-align:center;text-shadow:0 0 3px var(--g,#5a7fd0),0 0 9px var(--g,#5a7fd0),0 1px 2px rgba(30,40,80,.8)}
/* A name plate on the light backdrop. */
.bill.plate .tag{background:rgba(255,255,255,.9);color:#1c1c1c;text-shadow:none;box-shadow:0 0 0 1px rgba(0,0,0,.18),0 2px 6px rgba(0,0,0,.18);font-weight:600;font-size:14px}
.bill.plate .tag .stem{background:rgba(0,0,0,.55)}
`;
