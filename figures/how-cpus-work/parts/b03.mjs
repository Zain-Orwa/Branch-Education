// Part 3: Teardown of a Laptop (video 3:28 to 4:39).
// The MacBook Pro comes apart in layers, the motherboard is turned over to its chip side,
// the CPU and DRAM come off, and the CPU package opens into cover, die and interposer.
import * as k from "../../kit3d/stage.mjs";
import { T, name, SKY_HUD, skyCss, PLATE_CSS, pic, fill } from "../props-teardown.mjs";

// ---------- sizes ----------
const W = 900; // the laptop, x from -450 to 450
const D = 630; // y from -315 (hinge) to 315 (front)
const Z = { inner: 130, bat: 250, top: 380 }; // how high each layer floats when the laptop is open
const MB = [-50, -195]; // centre of the motherboard

// ---------- the laptop ----------
function keyboard() {
  const rows = [
    [22, Array(14).fill(50.1)],
    [46, [...Array(13).fill(48), 78]],
    [46, [78, ...Array(13).fill(48)]],
    [46, [92, ...Array(11).fill(48), 88]],
    [46, [119, ...Array(10).fill(48), 115]],
    [46, [48, 48, 48, 61, 262, 61, 48, 48, 48, 48]],
  ];
  let y = 0;
  let keys = "";
  for (const [h, widths] of rows) {
    let x = 0;
    for (const w of widths) {
      keys += `<rect x="${x.toFixed(1)}" y="${y}" width="${w}" height="${h}" rx="5" fill="${T.key}" stroke="#34343a" stroke-width="1"/>`;
      x += w + 6;
    }
    y += h + 6;
  }
  return `<svg width="${W}" height="${D}" viewBox="0 0 ${W} ${D}" style="position:absolute;left:0;top:0"><rect x="52" y="30" width="796" height="290" rx="10" fill="#a9aab0"/><g transform="translate(60,38)">${keys}</g><rect x="281" y="381" width="338" height="213" rx="10" fill="none" stroke="#9c9da3" stroke-width="2"/></svg>`;
}

const cellPrint = `<div style="position:absolute;left:18px;top:16px;font-size:9px;line-height:1.5;color:#9a9a9c;letter-spacing:.04em">Li-ion<br><span style="font-size:6px;color:#77777a">▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮<br>▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮<br>▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮</span></div>`;
const fanTop = `<svg width="156" height="156" viewBox="-78 -78 156 156" style="position:absolute;left:0;top:0"><circle r="77" fill="#2b2b2e"/><circle r="66" fill="none" stroke="#111113" stroke-width="20" stroke-dasharray="3 3.4"/><circle r="52" fill="#343437"/><circle r="50" fill="none" stroke="#4a4a4e" stroke-width="1"/><circle r="12" fill="#8d8d92"/><circle r="6" fill="#55555a"/></svg>`;
const grille = `<div style="position:absolute;inset:6px;border-radius:4px;background:radial-gradient(circle,#0c0c0d 1.1px,transparent 1.4px) 0 0/5px 5px"></div>`;

const laptop = k.group(
  { id: "lap" },
  // the grey studio floor with its faint grid
  k.plane({ at: [-1700, -1500, -1], size: [3400, 3000], res: 1, style: "background:linear-gradient(rgba(255,255,255,.55) 2px,transparent 2px) 0 0/250px 250px,linear-gradient(90deg,rgba(255,255,255,.55) 2px,transparent 2px) 0 0/250px 250px,radial-gradient(closest-side,rgba(255,255,255,.7),rgba(255,255,255,0));-webkit-mask-image:radial-gradient(closest-side,#000 35%,transparent 100%);mask-image:radial-gradient(closest-side,#000 35%,transparent 100%);" }),
  k.shadow({ at: [-470, -330, 0], size: [940, 690], blur: 26, strength: 0.3, r: 30 }),
  // bottom case
  k.box({ id: "bottom", at: [-W / 2, -D / 2, 0], size: [W, D, 8], color: T.alu, r: 26, top: `<div style="position:absolute;inset:14px;border-radius:16px;background:#b3b5ba;box-shadow:inset 0 0 0 2px #9d9fa5"></div>` }),
  // fan and speakers
  k.group(
    { id: "inner", at: [0, 0, 8] },
    k.cyl({ id: "fan", at: [300, -205, 0], r: 78, h: 14, color: "#2b2b2e", n: 18, top: fanTop }),
    k.box({ id: "spk.l", at: [-440, -40, 0], size: [52, 280, 14], color: "#2c2c2f", r: 6, steps: 1, top: grille }),
    k.box({ id: "spk.r", at: [388, -40, 0], size: [52, 280, 14], color: "#2c2c2f", r: 6, steps: 1, top: grille }),
  ),
  // battery cells
  k.group(
    { id: "bat", at: [0, 0, 8] },
    [-367, -117, 133].map((x, i) => k.box({ id: `cell.${i}`, at: [x, 60, 0], size: [235, 215, 16], color: T.cell, r: 8, steps: 1, top: cellPrint })),
  ),
  // top case with the keyboard, the touchpad and the screen
  k.group(
    { id: "top", at: [0, 0, 30] },
    k.box({ at: [-W / 2, -D / 2, 0], size: [W, D, 10], color: T.alu, r: 26, top: keyboard(), res: 1 }),
    k.box({ id: "tp", at: [-165, 70, 10.5], size: [330, 205, 3], color: "#c9cacf", r: 9, steps: 1 }),
    k.group(
      { id: "lid", at: [0, -315, 10], rot: [14, 0, 0] },
      k.box({ at: [-W / 2, -10, 0], size: [W, 10, 600], color: T.alu, sideRes: 1, front: `<div style="position:absolute;inset:0;background:#0d0d0f;border-radius:14px 14px 0 0"><div style="position:absolute;left:14px;right:14px;top:14px;bottom:28px;${pic("tex/b03-screen.jpg")}"></div></div>` }),
    ),
  ),
);

// ---------- the motherboard ----------
// Its group sits on the board's centre so it can turn over in place. Local z up is the chip side.
// Positions come from the video's top view at 4:02: `zx`, `zy` turn that frame's pixels into
// board units (the frame's top is the board's +x end, its left the board's -y edge).
const zx = (cy) => 126.5 - cy * 0.10735;
const zy = (cx) => -119.26 + cx * 0.11757;
const ZONE = "tex/b03-zone.jpg"; // the 4:02 frame turned clockwise, 1080 x 1740
const zoneTex = ([cx0, cy0, cx1, cy1], size) => k.tex(ZONE, [1080 - cy1, cx0 - 110, cy1 - cy0, cx1 - cx0], [1080, 1740], size);
// A flat box on the board that shows its own piece of the 4:02 frame.
function chip({ id, px, h, z, color }) {
  const [cx0, cy0, cx1, cy1] = px;
  const size = [zx(cy0) - zx(cy1), zy(cx1) - zy(cx0)];
  return k.box({ id, at: [zx(cy1), zy(cx0), z], size: [...size, h], color, topStyle: zoneTex(px, size) });
}
// A straight piece of the heat pipe from p to q.
function pipe(p, q, width, h, z) {
  const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
  const length = Math.hypot(q[0] - p[0], q[1] - p[1]) + 4;
  return k.box({ at: [p[0] + (width / 2) * Math.sin(a), p[1] - (width / 2) * Math.cos(a), z], size: [length, width, h], color: "#727274", rot: [0, 0, (a * 180) / Math.PI] });
}
const PKG = [600, 118, 1190, 915]; // interposer in the 4:02 frame
const pkgAt = [zx(PKG[3]), zy(PKG[0])];
const footprint = `<div style="position:absolute;inset:0;background:#3a3d35"><div style="position:absolute;inset:2px;background:radial-gradient(circle,#b9b29a .55px,transparent .8px) 0 0/2.2px 2.2px"></div></div>`;
const goldFrame = `<div style="position:absolute;inset:0;border:5.6px solid ${T.gold};border-radius:7px;box-shadow:inset 0 0 0 .6px #8a7448,0 0 0 .6px #8a7448"></div>${[[9, 9], [9, 78], [108, 9], [108, 78]].map(([x, y]) => `<i style="position:absolute;left:${x}px;top:${y}px;width:7px;height:7px;border-radius:50%;background:#17181a;box-shadow:0 0 0 2.4px ${T.gold}"></i>`).join("")}`;
// The zone fades out at both ends and in the corner where the video has its watermark.
const zoneMask = "linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent),radial-gradient(ellipse 24% 26% at 0% 100%,transparent 72%,#000 100%)";
const ZONE_MASK = `-webkit-mask-image:${zoneMask};mask-image:${zoneMask};-webkit-mask-composite:source-in;mask-composite:intersect;`;
const tailPatch = `<svg width="560" height="213" viewBox="-280 -106.5 560 213" style="position:absolute;left:0;top:0"><g style="filter:blur(2.5px)"><path d="M120 -22H166L213 8L284 90" fill="none" stroke="#2b2d28" stroke-width="40" stroke-linejoin="round"/><rect x="2" y="-68" width="134" height="102" rx="8" fill="#2b2d28"/></g><g fill="#6d6a5c"><circle cx="186" cy="-30" r="1.6"/><circle cx="204" cy="22" r="1.6"/><circle cx="236" cy="18" r="1.6"/><circle cx="252" cy="70" r="1.6"/><circle cx="150" cy="-40" r="1.6"/></g></svg>`;

const board = k.group(
  { id: "mb", at: [MB[0], MB[1], 26], rot: [180, 0, 0] },
  k.box({ at: [-280, -106.5, -3], size: [560, 213, 6], color: T.pcb, topStyle: pic("tex/b03-board.jpg"), res: 1 }),
  // the other side of the board, seen while the laptop is still in layers
  k.face({ o: [-280, 106.5, -3.4], u: [1, 0, 0], v: [0, -1, 0], w: 560, h: 213, style: pic("tex/b03-board-top.jpg") }),
  k.plane({ id: "mb.glow", at: [-280, -106.5, 3.3], size: [560, 213], style: pic("tex/b03-board-glow.jpg"), off: true }),
  k.plane({ at: [-280, -106.5, 3.6], size: [560, 213], html: tailPatch, res: 2 }),
  k.plane({ at: [zx(1110), zy(422), 3.75], size: [zx(-30) - zx(1110), zy(1265) - zy(422)], html: goldFrame, res: 3 }),
  k.plane({ at: [zx(1080), zy(110), 3.9], size: [zx(0) - zx(1080), zy(1850) - zy(110)], res: 1, style: `${pic(ZONE)}${ZONE_MASK}` }),
  k.plane({ at: [pkgAt[0], pkgAt[1], 4.2], size: [zx(PKG[1]) - zx(PKG[3]), zy(PKG[2]) - zy(PKG[0])], html: footprint, res: 3 }),
  // SSD storage chips
  chip({ id: "ssd.0", px: [1378, 128, 1648, 508], h: 2.4, z: 4.2, color: "#d6cdc7" }),
  k.box({ id: "ssd.1", at: [zx(85), zy(1378), 4.2], size: [zx(-300) - zx(85), zy(1648) - zy(1378), 2.4], color: "#d6cdc7", topStyle: zoneTex([1378, 128, 1648, 508], [zx(-300) - zx(85), zy(1648) - zy(1378)]) }),
  // the CPU package: interposer, cover, two DRAM chips
  k.group(
    { id: "cpu", at: [pkgAt[0], pkgAt[1], 4.5] },
    k.box({ at: [0, 0, 0], size: [zx(PKG[1]) - zx(PKG[3]), zy(PKG[2]) - zy(PKG[0]), 1.6], color: T.interposer }),
    k.group({ at: [-pkgAt[0], -pkgAt[1], 0] }, [
      chip({ id: "cpu.cover", px: [622, 118, 1018, 915], h: 3, z: 1.6, color: "#aea192" }),
      chip({ id: "dram.0", px: [1022, 145, 1185, 530], h: 2.6, z: 1.6, color: T.dram }),
      chip({ id: "dram.1", px: [1022, 535, 1185, 912], h: 2.6, z: 1.6, color: T.dram }),
    ]),
  ),
  // the heat pipe: a flat plate over the CPU and a pipe that runs to the fan
  k.group(
    { id: "hp", at: [0, 0, 9.4] },
    k.box({ at: [5, -65, 0], size: [128, 96, 2.6], color: "#646466", r: 7, steps: 1 }),
    pipe([-2, -21.5], [166, -21.5], 30, 5.6, 0.2),
    pipe([164, -22.5], [213, 8], 30, 5.6, 0.2),
    pipe([211, 6], [282, 88], 30, 5.6, 0.2),
  ),
);

// ---------- the CPU package, large, standing up as in the video ----------
const IW = 435;
const IH = 615;
const IX = -IW / 2;
const dots = (id, step, r, colour) => `<pattern id="${id}" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><circle cx="${step / 2}" cy="${step / 2}" r="${r}" fill="${colour}"/></pattern>`;
const caps = (list) => list.map(([x, y, n]) => Array.from({ length: n }, (_, i) => `<rect x="${x + i * 17}" y="${y}" width="13" height="9" rx="1.5" fill="#dbd0b9" stroke="#8d8468" stroke-width=".6"/>`).join("")).join("");
const interposerFront = `<svg width="${IW}" height="${IH}" viewBox="0 0 ${IW} ${IH}" style="position:absolute;left:0;top:0"><defs>${dots("ip-bga", 9.5, 2.3, "#93ab80")}${dots("ip-fine", 4.4, 1.05, "#a9bf99")}<linearGradient id="ip-sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs>
<rect width="${IW}" height="${IH}" fill="${T.interposer}"/>
<rect x="311" y="14" width="114" height="588" fill="url(#ip-bga)"/>
<rect x="50" y="180" width="196" height="236" fill="url(#ip-fine)"/><rect x="138" y="288" width="20" height="20" fill="#56704a"/>
<g fill="${T.strip}"><rect x="48" y="16" width="230" height="24" rx="12"/><rect x="10" y="50" width="15" height="518" rx="7.5"/><rect x="16" y="574" width="215" height="24" rx="12"/></g>
<path d="M176 78h22M178 78v18" stroke="#d9c58e" stroke-width="4" fill="none"/>
${caps([[52, 118, 3], [44, 134, 5], [150, 126, 4], [40, 444, 1], [78, 444, 7], [62, 461, 7], [62, 478, 3], [132, 478, 1]])}
<rect width="${IW}" height="${IH}" fill="url(#ip-sheen)"/></svg>`;
const interposerBack = `<svg width="${IW}" height="${IH}" viewBox="0 0 ${IW} ${IH}" style="position:absolute;left:0;top:0"><defs>${dots("ip-back", 11, 3, "#9db38a")}</defs><rect width="${IW}" height="${IH}" fill="#62794f"/><rect x="10" y="10" width="${IW - 20}" height="${IH - 20}" fill="url(#ip-back)"/></svg>${fill(pic("tex/b03-wires.jpg"), 'data-id="ip.wires" data-off')}`;
const metal = "background:linear-gradient(115deg,#d3c7bc,#c5b8ad 45%,#b6a89c);";
const coverFront = `${fill(`${metal}box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.35),inset 0 0 14px rgba(90,70,50,.25);`)}<i style="position:absolute;right:22px;top:36px;width:11px;height:11px;border-radius:50%;background:#2a2622"></i><div data-id="cov.text" style="position:absolute;left:16px;bottom:30px;font:400 17.5px/1.5 ui-monospace,Menlo,monospace;letter-spacing:.02em;color:#3c352e;white-space:pre">U03VM3Z1AL  2130\nAPL1102  339S00865 E</div>`;
const dramFront = (text) => `${fill("background:#262626 radial-gradient(circle,#5a5a5a .6px,transparent .9px) 0 0/3.3px 3.1px;")}<div style="position:absolute;left:6px;top:0;bottom:0;writing-mode:vertical-rl;text-align:center;font:400 9px ui-monospace,Menlo,monospace;letter-spacing:.18em;color:#8b8b8b">${text}</div>`;

const pkg = k.group(
  { id: "pk", off: true },
  k.box({ id: "ip", at: [IX, -7, 0], size: [IW, 14, IH], color: T.interposer, front: interposerFront, back: interposerBack, sideRes: 2 }),
  k.box({ id: "pk.dram0", at: [IX + 311, 7, 297], size: [120, 10, 297], color: T.dram, front: dramFront("H9HCNNNCRMMVGR-NEH"), sideRes: 2 }),
  k.box({ id: "pk.dram1", at: [IX + 311, 7, 2], size: [120, 10, 293], color: T.dram, front: dramFront("H9HCNNNCRMMVGR-NEH"), sideRes: 2 }),
  k.box({ id: "die", at: [IX + 48, 7, 197], size: [200, 8, 240], color: "#b3a596", front: `${fill("background:linear-gradient(120deg,#c4b7a8,#a99b8c);")}${fill(pic("tex/b03-die.jpg"), 'data-id="die.art" data-off')}${fill(pic("tex/b03-die-big.jpg"), 'data-id="die.big" data-off')}`, sideRes: 3 }),
  k.group(
    { id: "cov", at: [0, 7, 0] },
    k.box({ at: [IX + 16, 0, 0], size: [292, 4, IH], color: T.cover, front: fill(metal), sideRes: 1 }),
    k.box({ id: "cov.top", at: [IX + 57, 4, 58], size: [251, 13, 486], color: T.cover, front: coverFront, sideRes: 2 }),
  ),
);

// ---------- name plates ----------
const zi = Z.inner + 8;
const LIFT = 300; // height of the board's centre after it is turned over
const onBoard = (x, y, z = 10) => [MB[0] + x, MB[1] + y, LIFT + z];
const labels = [
  name({ id: "n.tp", at: [0, 172, Z.top + 75], text: "Touchpad", cls: "ink", dist: 2300, stem: 46 }),
  name({ id: "n.bat", at: [0, 167, Z.bat + 26], text: "Battery", cls: "ink", dist: 2300, stem: 46 }),
  name({ id: "n.spk", at: [414, 100, zi + 16], text: "Speaker", cls: "ink", dist: 2300, stem: 46 }),
  name({ id: "n.spk2", at: [-414, 100, zi + 16], text: "Speaker", cls: "ink", dist: 2300, stem: 46 }),
  name({ id: "n.fan", at: [300, -205, zi + 16], text: "Cooling Fan", cls: "ink", dist: 2300, stem: 46 }),
  name({ id: "n.mb", at: [MB[0] - 120, MB[1], zi + 24], text: "Motherboard", cls: "ink", dist: 2300, stem: 56, size: 1.25 }),
  name({ id: "n.ssd", at: onBoard(115, 112), text: "Solid State Drive", cls: "neon", dist: 520, stem: 18 }),
  name({ id: "n.chips", at: onBoard(-120, 118), text: "a range of other chips", cls: "neon", dist: 900, stem: 24 }),
  name({ id: "n.hp", at: onBoard(68, -64, 14), text: "Heat Pipe", cls: "neon", dist: 520, stem: 18 }),
  name({ id: "n.dram", at: onBoard(zx(530), zy(1185) + 2, 12), text: "DRAM", cls: "neon", dist: 400, stem: 14 }),
  name({ id: "n.cpu", at: onBoard(zx(516), zy(622) - 2, 12), text: "CPU", cls: "neon", dist: 400, stem: 14 }),
  name({ id: "n.cov", at: [-175 + IX - 85, 165, 420], text: "Cover", cls: "neon", dist: 2050, stem: 0, size: 1.3 }),
  name({ id: "n.ip", at: [IX + 120 + IW + 150, -120, 420], text: "Interposer", cls: "neon", dist: 2300, stem: 0, size: 1.3 }),
  name({ id: "n.ic", at: [IX + 120 + 190, -10, 446], text: "Integrated Circuit", cls: "neon", dist: 2000, stem: 22, size: 1.2 }),
].join("");

// ---------- steps ----------
const open = { inner: { at: [0, 0, Z.inner] }, bat: { at: [0, 0, Z.bat] }, top: { at: [0, 0, Z.top] }, mb: { at: [MB[0], MB[1], Z.inner + 18], rot: [180, 0, 0] } };
const IPX = IX + 120; // where the interposer stands when the package is open
const apart = { ip: { at: [IPX, -130, 0] }, die: { at: [IX + 48, 0, 197] }, cov: { at: [-175, 150, 0] } };

const steps = [
  { t: "3:28", head: "A MacBook Pro", cam: "lap", say: "We begin with a 3D teardown of this <b>MacBook Pro</b>. A teardown means: take it apart, piece by piece, to see what is inside." },
  { t: "3:32", head: "Open it up", cam: "stack", hide: ["lid"], set: { ...open, tp: { at: [-165, 70, 60] } }, say: "We open it up. Inside is a range of different components. Here they float in <b>layers</b>, one above the other." },
  { t: "3:36", head: "Touchpad", cam: "upper", show: ["n.tp"], hi: ["tp"], say: "On top, under your hand, is the <b>touchpad</b>. It sits in the same piece as the keyboard." },
  { t: "3:38", head: "Battery cells", cam: "upper", hide: ["top", "n.tp"], show: ["n.bat"], hi: ["cell.0", "cell.1", "cell.2"], say: "Under the touchpad are the <b>battery cells</b>. They store the energy for the whole laptop." },
  { t: "3:40", head: "Speakers", cam: "lower", hide: ["bat", "n.bat"], show: ["n.spk", "n.spk2"], hi: ["spk.l", "spk.r"], say: "Under the battery, at the left and right edges, are the two <b>speakers</b>." },
  { t: "3:41", head: "Cooling fan", cam: "lower", hide: ["n.spk", "n.spk2"], show: ["n.fan"], hi: ["fan"], say: "The <b>cooling fan</b> blows the heat of the chips out of the laptop." },
  { t: "3:43", head: "Motherboard", cam: "lower", hide: ["n.fan"], show: ["n.mb"], say: "And in the center is the <b>motherboard</b>: the long board that carries the chips. Everything else is power, cooling, input and output for it." },
  { t: "3:45", head: "Turn the board over", cam: "flip", hide: ["n.mb"], set: { mb: { at: [MB[0], MB[1], LIFT], rot: [0, 0, 0], ms: 1500 } }, say: "The video now goes around to the other side of the motherboard. Here the board lifts up and turns over. This is the side where the big chips are mounted." },
  { t: "3:47", head: "SSD storage chips", cam: "ssd", show: ["n.ssd"], hi: ["ssd.0", "ssd.1"], say: "Mounted to the motherboard are the two <b>solid state drive</b> (SSD) storage chips. This is where all your files are saved." },
  { t: "3:51", head: "A range of other chips", cam: "chips", hide: ["n.ssd"], show: ["mb.glow", "n.chips"], say: "The motherboard also carries <b>a range of other chips</b>. The video lights them up in green." },
  { t: "3:55", head: "Heat pipe", cam: "ssd", hide: ["mb.glow", "n.chips"], show: ["n.hp"], hi: ["hp"], say: "This grey plate with a pipe is the <b>heat pipe</b>. It carries heat from the hottest chip to the cooling fan." },
  { t: "3:57", head: "Under the heat pipe", cam: "cpu", show: ["n.dram", "n.cpu"], hide: ["n.hp", "hp"], set: { hp: { at: [0, 0, 70], ms: 1100 } }, hi: ["dram.0", "dram.1"], say: "Underneath the heat pipe we find the <b>DRAM</b>, the short-term working memory, and next to it the <b>central processing unit</b>: the CPU, under its silver cover." },
  { t: "4:01", head: "Desolder the DRAM and CPU", cam: "lift", hide: ["n.dram", "n.cpu"], set: { cpu: { at: [pkgAt[0], pkgAt[1], 46], ms: 1100 } }, say: "We <b>desolder</b> the DRAM and the CPU: we melt the solder that holds them. They come off the board together, as one piece." },
  { t: "4:05", head: "The piece we took off", cam: "pkg", hide: ["lap", "mb"], show: ["pk"], set: { sky: { cls: "dark" } }, say: "Here is that piece alone, much bigger. The two black <b>DRAM</b> chips sit beside the silver cover of the <b>CPU</b>, on one green board." },
  { t: "4:06", head: "Inside: three parts", cam: "parts", hide: ["pk.dram0", "pk.dram1"], set: apart, say: "Let's open it up. Inside we find <b>three parts</b>. Drag the picture to look between them." },
  { t: "4:09", head: "1 · The cover", cam: "cover", show: ["n.cov"], hi: ["cov.top"], say: "On the top is a protective <b>cover</b>. It protects the chip, and it conducts and dissipates heat: it leads the heat away." },
  { t: "4:13", head: "2 · The interposer", cam: "parts", hide: ["n.cov"], show: ["n.ip"], hi: ["ip"], say: "On the bottom is the green <b>interposer</b>. It connects the small chip to the big motherboard." },
  { t: "4:16", head: "Connection points and wires", cam: "back", hide: ["n.ip"], show: ["ip.wires"], say: "The interposer has <b>thousands of connection points</b> on either side, and wires running inside of it. This is its back side, with the wires glowing." },
  { t: "4:22", head: "3 · The integrated circuit", cam: "parts", hide: ["ip.wires"], show: ["die.art", "n.ic"], set: { die: { at: [IPX + 48, -116, 197] } }, hi: ["die"], say: "And soldered onto the interposer is the <b>integrated circuit</b>, or IC: the small square with the coloured pattern." },
  { t: "4:27", head: "IC = die", cam: "ic", set: { "n.ic.text": { text: "IC / Die" } }, hi: ["die"], say: "The integrated circuit is also called a <b>die</b>. It is the functional part of the CPU: this small square does all the computing." },
  { t: "4:30", head: "On the die", cam: "die", hide: ["n.ic", "cov", "ip"], show: ["die.big"], say: "On the die we can see the complex design of <b>billions of transistors and wires</b>, organized into different sections. The next part looks at these sections." },
];

export default {
  id: "b03",
  part: "Part 3",
  title: "Teardown of a Laptop",
  world: [laptop, board, pkg, labels].join(""),
  hud: SKY_HUD,
  css: `${skyCss(T.light, { dark: T.dark })}${PLATE_CSS}`,
  views: {
    lap: { at: [0, -60, 280], dist: 3100, pitch: 66, yaw: -22 },
    stack: { at: [0, 0, 230], dist: 2700, pitch: 64, yaw: -20 },
    upper: { at: [0, 60, 340], dist: 2300, pitch: 60, yaw: -18 },
    lower: { at: [0, -60, 140], dist: 2300, pitch: 52, yaw: -14 },
    flip: { at: [MB[0], MB[1], 260], dist: 1500, pitch: 56, yaw: -30 },
    ssd: { at: onBoard(86, 14, 0), dist: 520, pitch: 12, yaw: -90 },
    chips: { at: onBoard(-60, 0, 0), dist: 900, pitch: 12, yaw: -90 },
    cpu: { at: onBoard(68, -6, 0), dist: 400, pitch: 10, yaw: -90 },
    lift: { at: onBoard(68, -6, 20), dist: 520, pitch: 46, yaw: -62 },
    pkg: { at: [0, 0, 307], dist: 2100, pitch: 80, yaw: 26 },
    parts: { at: [10, 10, 320], dist: 2400, pitch: 80, yaw: 22 },
    cover: { at: [-190, 150, 320], dist: 2050, pitch: 80, yaw: 22 },
    back: { at: [120, -130, 307], dist: 2100, pitch: 82, yaw: 158 },
    ic: { at: [IX + 120 + 170, -110, 360], dist: 1500, pitch: 82, yaw: 16 },
    die: { at: [IX + 120 + 148, -108, 317], dist: 820, pitch: 86, yaw: 8 },
  },
  steps,
  note: "Rebuilt from the video's teardown with its colours, names and pictures. Added or changed: the layers are simple solids, the keyboard, battery print and the green interposer are redrawn, and the board visibly turns over where the video's camera flies under the laptop. The bare board under the heat pipe is a guess.",
};
