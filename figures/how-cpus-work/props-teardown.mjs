// Shared pieces for the teardown parts (b03, b04, b19): the video's backdrops, its name
// plates, glass boxes that stand on a die, and small drawing helpers.
// Colours were sampled from the video's frames.
import * as k from "../kit3d/stage.mjs";

export const T = {
  light: "#bfbdb9", // the grey studio of the teardown
  dark: "#202834", // the dark blue backdrop of the chip shots
  alu: "#c6c7cb",
  key: "#1c1c1f",
  cell: "#48484a",
  pcb: "#2a2c28",
  pipe: "#686868",
  gold: "#d2b68b",
  cover: "#c5b8ad",
  interposer: "#6b8459",
  strip: "#eef0f2",
  dram: "#2d2d2c",
  glow: "#93cb7e",
};

// A name plate sized for the view it is read in: `dist` is that view's camera distance.
export function name({ id, at, text, dist = 1600, cls = "", stem = 0, off = true, size = 1 }) {
  return k.label({ id, at, text, cls, stem, off, scale: Math.round((dist / 1600) * 1.3 * size * 100) / 100 });
}

// The stage backdrop can change on a click: a step sets the class of the hud element "sky".
export const SKY_HUD = '<i data-id="sky" class="sky"></i>';
export const skyCss = (start, others) =>
  `.k3-stage{background:${start};transition:background-color .7s}.sky{display:none}${Object.entries(others)
    .map(([cls, colour]) => `.k3-stage:has(.sky.${cls}){background:${colour}}`)
    .join("")}`;

// Name plates in the video's two styles: thin black letters on the grey studio, and
// glowing green letters on the dark shots.
export const PLATE_CSS = `
.bill.ink .tag{background:rgba(232,231,227,.82);box-shadow:none;color:#151515;text-shadow:none;font-weight:500;font-size:20px;letter-spacing:.02em;padding:2px 12px 3px}
.bill.ink .tag .stem{background:rgba(20,20,20,.75)}
.bill.neon .tag{background:rgba(14,22,18,.72);box-shadow:0 0 0 1px rgba(147,203,126,.45);color:#d5ffc4;text-shadow:0 0 9px rgba(96,224,74,.9);font-weight:500;font-size:18px;letter-spacing:.02em}
.bill.neon .tag .stem{background:rgba(213,255,196,.85)}
.bill.sky .tag{background:rgba(14,20,30,.7);box-shadow:0 0 0 1px rgba(150,200,255,.35);color:#cfe6ff;text-shadow:0 0 9px rgba(110,180,255,.8);font-weight:500;font-size:18px}
.bill.sky .tag .stem{background:rgba(207,230,255,.85)}
`;

// A glass box: see-through walls and a tinted lid with a name on it, like the boxes the
// video stands on the die. `rgb` is "r,g,b".
export function glass({ id, at, size, rgb, text = "", font = 12, off = true, alpha = 0.34, color = "#fff" }) {
  const wall = `rgba(${rgb},${alpha})`;
  const lid = `rgba(${rgb},${alpha + 0.16})`;
  const print = text
    ? `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;color:${color};font-size:${font}px;line-height:1.05;font-weight:600;text-shadow:0 0 4px rgba(0,0,0,.55)">${text}</div>`
    : "";
  return k.box({ id, at, size, color: wall, colors: { top: lid, front: wall, back: wall, left: wall, right: wall }, top: print, cls: "glass", off });
}
export const GLASS_CSS = `
.glass > .f{box-shadow:inset 0 0 0 1px rgba(255,255,255,.35)}
.glass > .f.top::after{background:linear-gradient(140deg,rgba(255,255,255,.22),rgba(255,255,255,0) 50%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.5)}
`;

// Print that fills a face with a picture.
export const pic = (file, more = "") => `background:url(${file}) center/100% 100% no-repeat;${more}`;
export const fill = (style, attrs = "") => `<div ${attrs} style="position:absolute;inset:0;${style}"></div>`;
