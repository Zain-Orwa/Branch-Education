// Build the 3D figures for "How do CPUs Work?".
//
//   node build.mjs              build every part in parts/
//   node build.mjs b11 b12      build only these
//   node build.mjs --install    also copy the pages and tex/ into the study kit
//
// Each parts/bNN.mjs has `export default` a scene (see ../kit3d/stage.mjs, page()).
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { page } from "../kit3d/stage.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "out");
const KIT = join(homedir(), "learning/handmade-mastery/courses/side-trips/how-cpus-work/anatomy");
const args = process.argv.slice(2);
const wanted = args.filter((arg) => !arg.startsWith("--"));
const files = readdirSync(join(HERE, "parts"))
  .filter((name) => /^b\d\d\.mjs$/.test(name))
  .filter((name) => !wanted.length || wanted.includes(name.slice(0, 3)))
  .sort();

function check(scene) {
  const problems = [];
  const html = `${scene.world}${scene.hud || ""}`;
  const ids = [...html.matchAll(/data-id="([^"]+)"/g)].map((match) => match[1]);
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(id)) problems.push(`id "${id}" is used twice`);
    seen.add(id);
  }
  scene.steps.forEach((step, i) => {
    const used = [...(step.show || []), ...(step.hide || []), ...(step.hi || []), ...(step.flash || []), ...Object.keys(step.set || {}), ...(step.run || []).map((run) => run.id)];
    for (const id of used) if (!seen.has(id)) problems.push(`step ${i + 1} uses unknown id "${id}"`);
    if (typeof step.cam === "string" && !scene.views[step.cam]) problems.push(`step ${i + 1} uses unknown view "${step.cam}"`);
    if (!step.say) problems.push(`step ${i + 1} has no "say"`);
  });
  return problems;
}

mkdirSync(OUT, { recursive: true });
let failed = false;
const built = [];
for (const name of files) {
  const scene = (await import(pathToFileURL(join(HERE, "parts", name)).href)).default;
  const problems = check(scene);
  if (problems.length) {
    failed = true;
    console.error(`${name}:\n  ${problems.join("\n  ")}`);
    continue;
  }
  const html = page(scene);
  writeFileSync(join(OUT, `${scene.id}.html`), html);
  built.push(`${scene.id}.html`);
  const faces = (html.match(/class="f[ "]/g) || []).length;
  console.log(`${scene.id}  ${scene.steps.length} steps  ${faces} faces  ${(html.length / 1024).toFixed(0)} KB`);
}
if (existsSync(join(HERE, "tex"))) cpSync(join(HERE, "tex"), join(OUT, "tex"), { recursive: true });
if (failed) process.exit(1);

if (args.includes("--install")) {
  mkdirSync(KIT, { recursive: true });
  // Only the pages built in this run, and the pictures they use.
  for (const name of built) cpSync(join(OUT, name), join(KIT, name));
  if (existsSync(join(HERE, "tex"))) cpSync(join(HERE, "tex"), join(KIT, "tex"), { recursive: true });
  console.log(`installed into ${KIT}`);
}
