// Screenshot steps of a built figure in headless Chrome and tile them into one picture.
//
//   node ../kit3d/shots.mjs out/b11.html all            every step, 3 across, small
//   node ../kit3d/shots.mjs out/b11.html 0,4,9 --cols 2 --cell 960
//   node ../kit3d/shots.mjs out/b11.html 3 --yaw 40 --pitch 10 --zoom 1.3   as if dragged
//
// Writes out/shots/<name>-sheet.jpg (and one PNG for each step) and prints console errors.
// Headless Chrome needs the sandbox off.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const DRIVE = resolve(HERE, "../../anatomy/scripts/drive.mjs");
const args = process.argv.slice(2);
const flag = (name, fallback) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : fallback);
const file = resolve(args[0]);
const name = basename(file, ".html");
const count = Number(readFileSync(file, "utf8").match(/data-id=|"steps":\[/) && JSON.parse(readFileSync(file, "utf8").match(/window\.STAGE=(.*?);<\/script>/s)[1]).steps.length);
const list = !args[1] || args[1] === "all" ? Array.from({ length: count }, (_, i) => i) : args[1].split(",").map(Number);
const cols = Number(flag("cols", 3));
const cell = Number(flag("cell", 640));
const dir = join(dirname(file), "shots");
mkdirSync(dir, { recursive: true });
const actions = [["wait", 400], ["eval", `(()=>{const u=window.__k3.user;u.yaw=${flag("yaw", 0)};u.pitch=${flag("pitch", 0)};u.zoom=${flag("zoom", 1)};return 1})()`]];
const pngs = [];
for (const n of list) {
  const png = join(dir, `${name}-${String(n).padStart(2, "0")}.png`);
  pngs.push(png);
  actions.push(["eval", `window.__k3.go(${n})`], ["wait", Number(flag("wait", 2400))], ["shot", png, ".k3-stage", cell > 700 ? 2 : 1]);
}
const json = join(dir, `${name}-actions.json`);
writeFileSync(json, JSON.stringify(actions));
const log = execFileSync("node", [DRIVE, file, "--actions", json, "--width", "1000", "--height", "800"], { encoding: "utf8" });
console.log(log.split("\n").filter((line) => line && !line.startsWith("shot ") && !line.startsWith("eval")).join("\n"));
const height = Math.round((cell * 9) / 16);
const inputs = pngs.flatMap((png) => ["-i", png]);
const sheet = join(dir, `${name}-sheet.jpg`);
if (pngs.length === 1) execFileSync("ffmpeg", ["-v", "error", "-y", "-i", pngs[0], "-vf", `scale=${cell}:${height}`, "-q:v", "3", sheet]);
else {
  const scale = pngs.map((_, i) => `[${i}:v]scale=${cell}:${height}[v${i}]`).join(";");
  const layout = pngs.map((_, i) => `${(i % cols) * cell}_${Math.floor(i / cols) * height}`).join("|");
  execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", `${scale};${pngs.map((_, i) => `[v${i}]`).join("")}xstack=inputs=${pngs.length}:layout=${layout}:fill=black`, "-q:v", "3", sheet]);
}
console.log(`steps ${list.join(",")} -> ${sheet}`);
